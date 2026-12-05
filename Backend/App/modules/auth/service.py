"""Servicio de autenticacion generico (usuario o correo + contrasena).

No depende de otros modulos: consulta directamente las tablas compartidas y usa
los servicios de infraestructura (Rust, JWT, Valkey, Casbin).
"""

from __future__ import annotations

import logging
import time
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from modules.auth.schemas import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    SessionResponse,
)
from shared.casbin.engine import casbin_engine
from shared.config import settings
from shared.errors import AppError, BadRequestError, ConflictError, NotFoundError, UnauthorizedError
from shared.security import rust_crypto
from shared.security.jwt_service import jwt_service
from shared.security.supabase import supabase_auth
from shared.security.tokens import revoke_access_token, verify_access_token
from shared.security.valkey import valkey

logger = logging.getLogger(__name__)

_PUBLIC_TOKEN_KEYS = {"access_token", "refresh_token", "token_type", "expires_in",
                      "access_token_expires_at", "refresh_token_expires_at"}


def _public_tokens(tokens: dict[str, Any]) -> dict[str, Any]:
    return {key: tokens[key] for key in _PUBLIC_TOKEN_KEYS if key in tokens}


class AuthService:
    # ------------------------------------------------------------- queries
    async def _user_by_identifier(self, session: AsyncSession, identifier: str) -> dict[str, Any] | None:
        row = (
            await session.execute(
                text(
                    'SELECT u.*, p."cname" AS person_cname, p."cmiddlename" AS person_middlename, '
                    'p."cmaternalsurname" AS person_maternalsurname, '
                    'p."cpaternalsurname" AS person_paternalsurname, '
                    'p."dbirthdate" AS person_birthdate, '
                    'p."nididentificationtype" AS person_identification_type, '
                    'p."cididentificationnumber" AS person_identification_number, '
                    'p."bisactive" AS person_active '
                    'FROM "S02USER" u JOIN "S02PERSON" p ON p."uidperson" = u."uiduser" '
                    'WHERE lower(u."cemail") = lower(:identifier) '
                    '   OR lower(u."cusername") = lower(:identifier) '
                    # Si un username coincide con el correo de otra cuenta,
                    # priorizar siempre la coincidencia por correo.
                    'ORDER BY (lower(u."cemail") = lower(:identifier)) DESC, '
                    '         u."tcreatedat" ASC LIMIT 1'
                ),
                {"identifier": identifier},
            )
        ).first()
        return dict(row._mapping) if row else None

    async def _user_by_id(self, session: AsyncSession, uid: str) -> dict[str, Any] | None:
        row = (
            await session.execute(
                text(
                    'SELECT u.*, p."cname" AS person_cname, p."cmiddlename" AS person_middlename, '
                    'p."cmaternalsurname" AS person_maternalsurname, '
                    'p."cpaternalsurname" AS person_paternalsurname, '
                    'p."dbirthdate" AS person_birthdate, '
                    'p."nididentificationtype" AS person_identification_type, '
                    'p."cididentificationnumber" AS person_identification_number, '
                    'p."bisactive" AS person_active '
                    'FROM "S02USER" u JOIN "S02PERSON" p ON p."uidperson" = u."uiduser" '
                    'WHERE u."uiduser" = CAST(:uid AS uuid)'
                ),
                {"uid": uid},
            )
        ).first()
        return dict(row._mapping) if row else None

    async def _roles(self, session: AsyncSession, uid: str) -> list[str]:
        rows = (
            await session.execute(
                text(
                    'SELECT r."cname" FROM "S02PERSON_ROLE" pr '
                    'JOIN "S02ROLE" r ON r."nidrole" = pr."nidrole" '
                    'WHERE pr."uidperson" = CAST(:uid AS uuid) AND r."bisactive" = true '
                    'ORDER BY r."cname"'
                ),
                {"uid": uid},
            )
        ).all()
        return [row.cname for row in rows]

    async def _permissions(self, session: AsyncSession, uid: str) -> list[str]:
        cache_key = f"auth:permissions:{uid}"
        cached = await valkey.get_json(cache_key)
        if isinstance(cached, list):
            return [str(item) for item in cached]
        permissions = await casbin_engine.permissions_for(session, uid)
        await valkey.set_json(
            cache_key, permissions, settings.permission_cache_ttl_minutes * 60
        )
        return permissions

    @staticmethod
    def _user_payload(row: dict[str, Any]) -> dict[str, Any]:
        return {
            "uiduser": str(row["uiduser"]),
            "cusername": row["cusername"],
            "cemail": row["cemail"],
            "bisactive": row["bisactive"],
            "bemailverified": row.get("bemailverified"),
            "tlatestaccess": row.get("tlatestaccess"),
            "tcreatedat": row.get("tcreatedat"),
            "cphotourl": row.get("cphotourl"),
            "nidaccountprovider": row.get("nidaccountprovider"),
            "person": {
                "uidperson": str(row["uiduser"]),
                "cname": row.get("person_cname"),
                "cmiddlename": row.get("person_middlename"),
                "cmaternalsurname": row.get("person_maternalsurname"),
                "cpaternalsurname": row.get("person_paternalsurname"),
                "dbirthdate": row.get("person_birthdate"),
                "nididentificationtype": row.get("person_identification_type"),
                "cididentificationnumber": row.get("person_identification_number"),
                "bisactive": row.get("person_active"),
            },
        }

    # ------------------------------------------------------------- helpers
    async def _ensure_username_available(
        self, session: AsyncSession, username: str
    ) -> None:
        """`cusername` no es unico en la base, pero el login lo usa como
        identificador. Se impide crear duplicados por aplicacion para que el
        inicio de sesion por usuario no sea ambiguo.
        """
        row = (
            await session.execute(
                text(
                    'SELECT 1 FROM "S02USER" '
                    'WHERE lower("cusername") = lower(:username) LIMIT 1'
                ),
                {"username": username},
            )
        ).first()
        if row is not None:
            raise ConflictError(
                f"El nombre de usuario '{username}' ya esta en uso"
            )

    async def _resolve_role(self, session: AsyncSession, role_name: str) -> int:
        row = (
            await session.execute(
                text(
                    'SELECT "nidrole" FROM "S02ROLE" '
                    'WHERE lower("cname") = lower(:name) AND "bisactive" = true'
                ),
                {"name": role_name},
            )
        ).first()
        if row is None:
            raise BadRequestError(f"El rol '{role_name}' no existe o esta inactivo")
        return int(row.nidrole)

    async def _resolve_account_provider(
        self, session: AsyncSession, provider_id: int | None
    ) -> int | None:
        if provider_id is not None:
            row = (
                await session.execute(
                    text(
                        'SELECT "nidaccountprovider" FROM "S01ACCOUNT_PROVIDER" '
                        'WHERE "nidaccountprovider" = :id AND "bisactive" = true'
                    ),
                    {"id": provider_id},
                )
            ).first()
            if row is None:
                raise BadRequestError("El proveedor de cuenta no existe o esta inactivo")
            return int(row.nidaccountprovider)

        row = (
            await session.execute(
                text(
                    'SELECT "nidaccountprovider" FROM "S01ACCOUNT_PROVIDER" '
                    'WHERE lower("cname") = lower(:name) AND "bisactive" = true LIMIT 1'
                ),
                {"name": settings.default_account_provider or "LOCAL"},
            )
        ).first()
        return int(row.nidaccountprovider) if row else None

    async def _issue_tokens(self, uid: str, roles: list[str]) -> dict[str, Any]:
        tokens = jwt_service.create_token_pair(uid, roles)
        await valkey.setex(
            f"auth:refresh:jti:{tokens['refresh_jti']}",
            int(tokens["refresh_exp"] - time.time()),
            uid,
        )
        return tokens

    # ------------------------------------------------- Supabase GoTrue bridge
    @staticmethod
    def _supabase_uid(auth_response: dict[str, Any]) -> str:
        user = auth_response.get("user") or {}
        uid = str(user.get("id") or auth_response.get("id") or "")
        if not uid:
            raise UnauthorizedError("GoTrue no devolvio el identificador del usuario")
        return uid

    def _supabase_tokens(self, auth_response: dict[str, Any]) -> dict[str, Any]:
        access_token = auth_response.get("access_token")
        refresh_token = auth_response.get("refresh_token")
        if not access_token or not refresh_token:
            raise UnauthorizedError("GoTrue no devolvio una sesion valida")
        now = int(time.time())
        expires_in = int(auth_response.get("expires_in") or settings.access_token_expire_minutes * 60)
        access_exp = int(auth_response.get("expires_at") or (now + expires_in))
        refresh_exp = now + settings.refresh_token_expire_days * 86400
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": auth_response.get("token_type") or "bearer",
            "expires_in": max(1, access_exp - now),
            "access_token_expires_at": datetime.fromtimestamp(access_exp, tz=timezone.utc).isoformat(),
            "refresh_token_expires_at": datetime.fromtimestamp(refresh_exp, tz=timezone.utc).isoformat(),
        }

    async def _supabase_session(
        self, session: AsyncSession, auth_response: dict[str, Any], *, uid: str | None = None
    ) -> SessionResponse:
        uid = uid or self._supabase_uid(auth_response)
        user = await self._user_by_id(session, uid)
        if user is None:
            raise UnauthorizedError(
                "La cuenta existe en GoTrue pero no esta registrada en ConectaMa"
            )
        if not user.get("bisactive", True):
            raise UnauthorizedError("La cuenta esta inactiva")
        if not user.get("person_active", True):
            raise UnauthorizedError("La persona esta inactiva")
        roles = await self._roles(session, uid)
        permissions = await self._permissions(session, uid)
        return SessionResponse(
            **self._supabase_tokens(auth_response),
            user=self._user_payload(user),
            roles=roles,
            permissions=permissions,
        )

    async def _register_supabase(
        self, session: AsyncSession, data: RegisterRequest
    ) -> SessionResponse:
        existing = (
            await session.execute(
                text('SELECT 1 FROM "S02USER" WHERE lower("cemail") = lower(:email)'),
                {"email": data.cemail},
            )
        ).first()
        if existing:
            raise ConflictError("El correo electronico ya esta registrado")

        await self._ensure_username_available(session, data.cusername)

        existing_doc = (
            await session.execute(
                text(
                    'SELECT 1 FROM "S02PERSON" WHERE "nididentificationtype" = :type '
                    'AND "cididentificationnumber" = :number'
                ),
                {"type": data.nididentificationtype, "number": data.cididentificationnumber},
            )
        ).first()
        if existing_doc:
            raise ConflictError("Ya existe una persona con ese documento de identidad")

        role_id = await self._resolve_role(session, settings.default_role_name)
        provider_id = await self._resolve_account_provider(session, data.nidaccountprovider)
        hashed_password, salt = rust_crypto.hash_password(data.password)

        created_in_gotrue = False
        auth_response: dict[str, Any] | None = None
        # uq_user_email es sensible a mayusculas; se normaliza para que
        # "Ana@X.com" y "ana@x.com" no creen dos cuentas distintas.
        email = str(data.cemail).strip().lower()
        try:
            auth_user = await supabase_auth.admin_create_user(
                email=email,
                password=data.password,
                metadata={"cusername": data.cusername},
                email_confirm=True,
            )
            created_in_gotrue = True
        except ConflictError:
            # El correo ya existe en GoTrue. Solo continuamos si la contrasena
            # coincide; de lo contrario seria un intento de apropiacion.
            auth_response = await supabase_auth.sign_in(email, data.password)
            auth_user = auth_response.get("user") or {}

        uid = str(auth_user.get("id") or "")
        if not uid:
            raise UnauthorizedError("GoTrue no devolvio el identificador del usuario")

        try:
            person_row = (
                await session.execute(
                    text(
                        'INSERT INTO "S02PERSON" '
                        '("uidperson", "cname", "cmiddlename", "cmaternalsurname", "cpaternalsurname", '
                        ' "dbirthdate", "nididentificationtype", "cididentificationnumber", '
                        ' "nbirthplacegadm", "nresidenceplacegadm", "tcreatedat", "bisactive") '
                        'VALUES (CAST(:uid AS uuid), :cname, :cmiddlename, :cmaternalsurname, :cpaternalsurname, '
                        '        :dbirthdate, :nididentificationtype, :cididentificationnumber, '
                        '        :nbirthplacegadm, :nresidenceplacegadm, now(), true) '
                        'RETURNING "uidperson"'
                    ),
                    {
                        "uid": uid,
                        "cname": data.cname,
                        "cmiddlename": data.cmiddlename,
                        "cmaternalsurname": data.cmaternalsurname,
                        "cpaternalsurname": data.cpaternalsurname,
                        "dbirthdate": data.dbirthdate,
                        "nididentificationtype": data.nididentificationtype,
                        "cididentificationnumber": data.cididentificationnumber,
                        "nbirthplacegadm": data.nbirthplacegadm,
                        "nresidenceplacegadm": data.nresidenceplacegadm,
                    },
                )
            ).first()
            if person_row is None:
                raise BadRequestError("No se pudo crear la persona")

            await session.execute(
                text(
                    'INSERT INTO "S02USER" '
                    '("uiduser", "cusername", "cemail", "tcreatedat", "bisactive", '
                    ' "chashedpassword", "csalt", "nidaccountprovider", "bemailverified", "cphotourl") '
                    'VALUES (CAST(:uid AS uuid), :cusername, :cemail, now(), true, '
                    '        :password, :salt, :provider, :verified, :photourl)'
                ),
                {
                    "uid": uid,
                    "cusername": data.cusername,
                    "cemail": email,
                    "password": hashed_password,
                    "salt": salt,
                    "provider": provider_id,
                    "verified": bool(
                        auth_user.get("email_confirmed_at")
                        or auth_user.get("confirmed_at")
                        or created_in_gotrue
                    ),
                    "photourl": data.cphotourl,
                },
            )

            await session.execute(
                text(
                    'INSERT INTO "S02PERSON_ROLE" ("nidrole", "uidperson", "tcreatedat") '
                    'VALUES (:role, CAST(:uid AS uuid), now())'
                ),
                {"role": role_id, "uid": uid},
            )
            await session.commit()
        except Exception:
            await session.rollback()
            if created_in_gotrue:
                await supabase_auth.admin_delete_user(uid)
            raise

        await casbin_engine.reload(session)

        if auth_response is None:
            auth_response = await supabase_auth.sign_in(email, data.password)
        return await self._supabase_session(session, auth_response, uid=uid)

    # ------------------------------------------------------------ register
    async def register(self, session: AsyncSession, data: RegisterRequest) -> SessionResponse:
        if settings.supabase_enabled:
            return await self._register_supabase(session, data)
        existing = (
            await session.execute(
                text('SELECT 1 FROM "S02USER" WHERE lower("cemail") = lower(:email)'),
                {"email": data.cemail},
            )
        ).first()
        if existing:
            raise ConflictError("El correo electronico ya esta registrado")

        await self._ensure_username_available(session, data.cusername)

        existing_doc = (
            await session.execute(
                text(
                    'SELECT 1 FROM "S02PERSON" WHERE "nididentificationtype" = :type '
                    'AND "cididentificationnumber" = :number'
                ),
                {
                    "type": data.nididentificationtype,
                    "number": data.cididentificationnumber,
                },
            )
        ).first()
        if existing_doc:
            raise ConflictError("Ya existe una persona con ese documento de identidad")

        # El autorregistro siempre usa el rol por defecto: nunca permitimos que
        # el cliente elija un rol (evita escalada de privilegios a ADMIN).
        role_id = await self._resolve_role(session, settings.default_role_name)
        provider_id = await self._resolve_account_provider(session, data.nidaccountprovider)

        hashed_password, salt = rust_crypto.hash_password(data.password)

        try:
            person_row = (
                await session.execute(
                    text(
                        'INSERT INTO "S02PERSON" '
                        '("cname", "cmiddlename", "cmaternalsurname", "cpaternalsurname", '
                        ' "dbirthdate", "nididentificationtype", "cididentificationnumber", '
                        ' "nbirthplacegadm", "nresidenceplacegadm", "tcreatedat", "bisactive") '
                        'VALUES (:cname, :cmiddlename, :cmaternalsurname, :cpaternalsurname, '
                        '        :dbirthdate, :nididentificationtype, :cididentificationnumber, '
                        '        :nbirthplacegadm, :nresidenceplacegadm, now(), true) '
                        'RETURNING "uidperson"'
                    ),
                    {
                        "cname": data.cname,
                        "cmiddlename": data.cmiddlename,
                        "cmaternalsurname": data.cmaternalsurname,
                        "cpaternalsurname": data.cpaternalsurname,
                        "dbirthdate": data.dbirthdate,
                        "nididentificationtype": data.nididentificationtype,
                        "cididentificationnumber": data.cididentificationnumber,
                        "nbirthplacegadm": data.nbirthplacegadm,
                        "nresidenceplacegadm": data.nresidenceplacegadm,
                    },
                )
            ).first()
            if person_row is None:
                raise BadRequestError("No se pudo crear la persona")
            uid = str(person_row.uidperson)

            await session.execute(
                text(
                    'INSERT INTO "S02USER" '
                    '("uiduser", "cusername", "cemail", "tcreatedat", "bisactive", '
                    ' "chashedpassword", "csalt", "nidaccountprovider", "bemailverified", "cphotourl") '
                    'VALUES (CAST(:uid AS uuid), :cusername, :cemail, now(), true, '
                    '        :password, :salt, :provider, false, :photourl)'
                ),
                {
                    "uid": uid,
                    "cusername": data.cusername,
                    "cemail": str(data.cemail).strip().lower(),
                    "password": hashed_password,
                    "salt": salt,
                    "provider": provider_id,
                    "photourl": data.cphotourl,
                },
            )

            await session.execute(
                text(
                    'INSERT INTO "S02PERSON_ROLE" ("nidrole", "uidperson", "tcreatedat") '
                    'VALUES (:role, CAST(:uid AS uuid), now())'
                ),
                {"role": role_id, "uid": uid},
            )
            await session.commit()
        except Exception:
            await session.rollback()
            raise

        # Refrescar Casbin para que el nuevo usuario tenga su rol de inmediato.
        await casbin_engine.reload(session)

        user = await self._user_by_id(session, uid)
        if user is None:  # pragma: no cover
            raise NotFoundError("Usuario recien creado no encontrado")
        roles = await self._roles(session, uid)
        permissions = await casbin_engine.permissions_for(session, uid)
        tokens = await self._issue_tokens(uid, roles)
        return SessionResponse(
            **_public_tokens(tokens),
            user=self._user_payload(user),
            roles=roles,
            permissions=permissions,
        )

    # --------------------------------------------------------------- login
    async def _login_supabase(
        self, session: AsyncSession, data: LoginRequest
    ) -> SessionResponse:
        user = await self._user_by_identifier(session, data.identifier)
        if user is None:
            raise UnauthorizedError("Credenciales invalidas")
        if not user.get("bisactive", True):
            raise UnauthorizedError("La cuenta esta inactiva")

        auth_response = await supabase_auth.sign_in(str(user["cemail"]), data.password)
        uid = self._supabase_uid(auth_response)
        if uid != str(user["uiduser"]):
            raise UnauthorizedError("La cuenta de autenticacion no coincide con la persona")

        await session.execute(
            text('UPDATE "S02USER" SET "tlatestaccess" = now() WHERE "uiduser" = CAST(:uid AS uuid)'),
            {"uid": uid},
        )
        await session.commit()
        return await self._supabase_session(session, auth_response, uid=uid)

    async def login(self, session: AsyncSession, data: LoginRequest) -> SessionResponse:
        if settings.supabase_enabled:
            return await self._login_supabase(session, data)
        attempt_key = f"auth:login:attempts:{data.identifier.lower()}"
        attempts = await valkey.incr(attempt_key)
        if attempts == 1:
            await valkey.expire(attempt_key, settings.login_window_seconds)
        if attempts > settings.login_max_attempts:
            raise AppError(
                429,
                "too_many_attempts",
                "Demasiados intentos de inicio de sesion. Intenta mas tarde.",
            )

        user = await self._user_by_identifier(session, data.identifier)
        if user is None or not user.get("chashedpassword") or not user.get("csalt"):
            raise UnauthorizedError("Credenciales invalidas")
        if not user.get("bisactive", True):
            raise UnauthorizedError("La cuenta esta inactiva")

        if not rust_crypto.verify_password(
            str(user["chashedpassword"]), str(user["csalt"]), data.password
        ):
            raise UnauthorizedError("Credenciales invalidas")

        uid = str(user["uiduser"])
        await valkey.delete(attempt_key)

        await session.execute(
            text('UPDATE "S02USER" SET "tlatestaccess" = now() WHERE "uiduser" = CAST(:uid AS uuid)'),
            {"uid": uid},
        )
        await session.commit()

        roles = await self._roles(session, uid)
        permissions = await self._permissions(session, uid)
        tokens = await self._issue_tokens(uid, roles)
        return SessionResponse(
            **_public_tokens(tokens),
            user=self._user_payload(user),
            roles=roles,
            permissions=permissions,
        )

    # ------------------------------------------------------------- refresh
    async def _refresh_supabase(
        self, session: AsyncSession, refresh_token: str
    ) -> SessionResponse:
        auth_response = await supabase_auth.refresh(refresh_token)
        return await self._supabase_session(session, auth_response)

    async def refresh(self, session: AsyncSession, refresh_token: str) -> SessionResponse:
        if settings.supabase_enabled:
            return await self._refresh_supabase(session, refresh_token)
        payload = jwt_service.decode_token(refresh_token, expected_type="refresh")
        uid = str(payload["sub"])
        jti = str(payload["jti"])
        stored = await valkey.get(f"auth:refresh:jti:{jti}")
        if stored != uid:
            raise UnauthorizedError("Token de refresco revocado o invalido")

        user = await self._user_by_id(session, uid)
        if user is None or not user.get("bisactive", True):
            raise UnauthorizedError("La cuenta esta inactiva")
        if not user.get("person_active", True):
            raise UnauthorizedError("La persona esta inactiva")

        await valkey.delete(f"auth:refresh:jti:{jti}")
        roles = await self._roles(session, uid)
        permissions = await self._permissions(session, uid)
        tokens = await self._issue_tokens(uid, roles)
        return SessionResponse(
            **_public_tokens(tokens),
            user=self._user_payload(user),
            roles=roles,
            permissions=permissions,
        )

    # -------------------------------------------------------------- logout
    async def _logout_supabase(self, claims: dict, refresh_token: str | None) -> dict:
        uid = str(claims["sub"])
        token = claims.get("_access_token")
        if token:
            await supabase_auth.logout(str(token))
            await revoke_access_token(str(token), claims)
        if claims.get("jti"):
            now = int(time.time())
            ttl = max(1, int(claims.get("exp", now)) - now)
            await valkey.setex(f"auth:blacklist:jti:{claims['jti']}", ttl, uid)
        await valkey.delete(f"auth:permissions:{uid}")
        return {"success": True}

    async def logout(self, session: AsyncSession, claims: dict, refresh_token: str | None) -> dict:
        if settings.supabase_enabled:
            return await self._logout_supabase(claims, refresh_token)
        uid = str(claims["sub"])
        now = int(time.time())

        access_jti = claims.get("jti")
        if access_jti:
            ttl = max(1, int(claims.get("exp", now)) - now)
            await valkey.setex(f"auth:blacklist:jti:{access_jti}", ttl, uid)

        if refresh_token:
            try:
                refresh_payload = jwt_service.decode_token(refresh_token, expected_type="refresh")
                refresh_jti = str(refresh_payload["jti"])
                refresh_ttl = max(1, int(refresh_payload.get("exp", now)) - now)
                await valkey.delete(f"auth:refresh:jti:{refresh_jti}")
                await valkey.setex(f"auth:blacklist:jti:{refresh_jti}", refresh_ttl, uid)
            except UnauthorizedError:
                pass

        await valkey.delete(f"auth:permissions:{uid}")
        return {"success": True}

    # ------------------------------------------------------------------ me
    async def me(self, session: AsyncSession, uid: str) -> dict:
        user = await self._user_by_id(session, uid)
        if user is None:
            raise NotFoundError("Usuario no encontrado")
        roles = await self._roles(session, uid)
        permissions = await self._permissions(session, uid)
        return {
            "user": self._user_payload(user),
            "roles": roles,
            "permissions": permissions,
        }

    # ------------------------------------------------------- change password
    async def change_password(
        self, session: AsyncSession, claims: dict, data: ChangePasswordRequest
    ) -> dict:
        uid = str(claims["sub"])
        user = await self._user_by_id(session, uid)
        if user is None:
            raise NotFoundError("Usuario no encontrado")

        if settings.supabase_enabled:
            token = claims.get("_access_token")
            if not token:
                raise UnauthorizedError("Falta el access token de GoTrue")
            # El esquema exige current_password; no basta con poseer el access
            # token. Se valida contra GoTrue (fuente autoritativa) antes de
            # cambiarla.
            await supabase_auth.sign_in(str(user["cemail"]), data.current_password)
            await supabase_auth.update_password(str(token), data.new_password)
        else:
            if not rust_crypto.verify_password(
                str(user["chashedpassword"]), str(user["csalt"]), data.current_password
            ):
                raise UnauthorizedError("La contrasena actual no es correcta")

        # Mantener el hash local coherente aunque la sesion la gestione GoTrue.
        hashed, salt = rust_crypto.hash_password(data.new_password)
        await session.execute(
            text(
                'UPDATE "S02USER" SET "chashedpassword" = :password, "csalt" = :salt '
                'WHERE "uiduser" = CAST(:uid AS uuid)'
            ),
            {"password": hashed, "salt": salt, "uid": uid},
        )
        await session.commit()
        return {"success": True}

    # ----------------------------------------------------- password recovery
    async def forgot_password(
        self, session: AsyncSession, data: ForgotPasswordRequest
    ) -> dict:
        if not supabase_auth.enabled:
            raise BadRequestError(
                "La recuperacion de contrasena requiere AUTH_PROVIDER=supabase y SUPABASE_URL configurados (GoTrue)"
            )
        row = (
            await session.execute(
                text('SELECT "cemail" FROM "S02USER" WHERE lower("cemail") = lower(:email)'),
                {"email": str(data.email)},
            )
        ).first()
        # Respuesta generica para no revelar si el correo existe.
        if row is not None:
            await supabase_auth.recover(str(row.cemail), data.redirect_to)
        return {"success": True, "message": "Si el correo existe, recibiras un enlace"}

    async def reset_password(
        self, session: AsyncSession, data: ResetPasswordRequest
    ) -> dict:
        if not supabase_auth.enabled:
            raise BadRequestError(
                "El restablecimiento de contrasena requiere AUTH_PROVIDER=supabase y SUPABASE_URL configurados (GoTrue)"
            )
        updated = await supabase_auth.update_password(
            data.access_token, data.new_password
        )
        uid = str((updated or {}).get("id") or "")
        if not uid:
            current = await supabase_auth.get_user(data.access_token)
            uid = str((current or {}).get("id") or "")
        if uid:
            hashed, salt = rust_crypto.hash_password(data.new_password)
            await session.execute(
                text(
                    'UPDATE "S02USER" SET "chashedpassword" = :password, "csalt" = :salt '
                    'WHERE "uiduser" = CAST(:uid AS uuid)'
                ),
                {"password": hashed, "salt": salt, "uid": uid},
            )
            await session.commit()
        return {"success": True}

    # -------------------------------------------------------------- verify
    async def verify(self, token: str) -> dict:
        try:
            payload = await verify_access_token(token)
        except UnauthorizedError:
            return {"valid": False, "claims": None}
        payload.pop("_access_token", None)
        return {"valid": True, "claims": payload}


auth_service = AuthService()
