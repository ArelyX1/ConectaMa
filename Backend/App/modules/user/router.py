"""Modulo de usuarios: CRUD generico + alta administrativa con contrasena."""

from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from modules.user.schemas import UserCreateRequest
from shared.casbin.engine import casbin_engine
from shared.config import settings
from shared.crud.router import build_crud_router
from shared.crud.specs import USER
from shared.database import get_db
from shared.deps import require_any_permission
from shared.errors import BadRequestError, ConflictError, NotFoundError
from shared.security import rust_crypto
from shared.security.supabase import supabase_auth

router: APIRouter = build_crud_router(
    USER,
    prefix="/users",
    enable_create=False,
    default_soft_delete=True,
)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Crear cuenta de usuario para una persona existente",
    description=(
        "La persona debe existir. La contrasena se cifra con Argon2id + AES-256-GCM "
        "en rust_services. Opcionalmente asigna roles por nombre."
    ),
)
async def create_user(
    payload: UserCreateRequest,
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_any_permission(("USER_ACCOUNT_CREATE", "ADMIN_USERS_MANAGE"))),
):
    person = (
        await session.execute(
            text('SELECT 1 FROM "S02PERSON" WHERE "uidperson" = CAST(:uid AS uuid)'),
            {"uid": payload.uiduser},
        )
    ).first()
    if person is None:
        raise NotFoundError("La persona indicada no existe")

    existing = (
        await session.execute(
            text(
                'SELECT 1 FROM "S02USER" '
                'WHERE "uiduser" = CAST(:uid AS uuid) '
                '   OR lower("cemail") = lower(:email) '
                '   OR lower("cusername") = lower(:username)'
            ),
            {
                "uid": payload.uiduser,
                "email": str(payload.cemail),
                "username": payload.cusername,
            },
        )
    ).first()
    if existing:
        raise ConflictError(
            "Ya existe una cuenta con ese UUID, correo electronico o nombre de usuario"
        )

    hashed, salt = rust_crypto.hash_password(payload.password)
    email = str(payload.cemail).strip().lower()

    # En modo GoTrue la cuenta tambien debe existir en el proveedor; si solo se
    # insertara en S02USER el usuario no podria iniciar sesion.
    created_in_gotrue = False
    if settings.supabase_enabled:
        try:
            await supabase_auth.admin_create_user(
                email=email,
                password=payload.password,
                metadata={"cusername": payload.cusername},
                email_confirm=payload.bemailverified,
                user_id=str(payload.uiduser),
            )
            created_in_gotrue = True
        except ConflictError as exc:
            raise ConflictError(
                "Ese correo ya existe en el proveedor de autenticacion"
            ) from exc

    try:
        row = (
            await session.execute(
                text(
                    'INSERT INTO "S02USER" '
                    '("uiduser", "cusername", "cemail", "tcreatedat", "bisactive", '
                    ' "chashedpassword", "csalt", "nidaccountprovider", "bemailverified", "cphotourl") '
                    'VALUES (CAST(:uid AS uuid), :cusername, :cemail, now(), true, :password, :salt, '
                    '        :provider, :verified, :photourl) '
                    'RETURNING "uiduser", "cusername", "cemail", "tlatestaccess", '
                    '          "tcreatedat", "bisactive", "nidaccountprovider", '
                    '          "cproviderid", "bemailverified", "cphotourl"'
                ),
                {
                    "uid": payload.uiduser,
                    "cusername": payload.cusername,
                    "cemail": email,
                    "password": hashed,
                    "salt": salt,
                    "provider": payload.nidaccountprovider,
                    "verified": payload.bemailverified,
                    "photourl": payload.cphotourl,
                },
            )
        ).first()
        if row is None:  # pragma: no cover - RETURNING siempre devuelve fila
            raise BadRequestError("No se pudo crear la cuenta de usuario")

        for role_name in payload.role_names:
            role = (
                await session.execute(
                    text(
                        'SELECT "nidrole" FROM "S02ROLE" '
                        'WHERE lower("cname") = lower(:name) AND "bisactive" = true'
                    ),
                    {"name": role_name},
                )
            ).first()
            if role is None:
                raise BadRequestError(f"El rol '{role_name}' no existe o esta inactivo")
            await session.execute(
                text(
                    'INSERT INTO "S02PERSON_ROLE" ("nidrole", "uidperson") '
                    'VALUES (:role, CAST(:uid AS uuid)) ON CONFLICT DO NOTHING'
                ),
                {"role": role.nidrole, "uid": payload.uiduser},
            )
        await session.commit()
    except Exception:
        await session.rollback()
        if created_in_gotrue:
            # Compensar: no dejar una cuenta huerfana en GoTrue.
            await supabase_auth.admin_delete_user(str(payload.uiduser))
        raise

    if payload.role_names:
        await casbin_engine.refresh(session)

    data = dict(row._mapping)
    data["uiduser"] = str(data["uiduser"])
    return data
