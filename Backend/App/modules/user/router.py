"""Modulo de usuarios: CRUD generico + alta administrativa con contrasena."""

from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from modules.user.schemas import UserCreateRequest
from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import USER
from shared.database import get_db
from shared.deps import require_any_permission
from shared.errors import BadRequestError, ConflictError, NotFoundError
from shared.security import rust_crypto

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
            text('SELECT 1 FROM "S02USER" WHERE "uiduser" = CAST(:uid AS uuid) OR lower("cemail") = lower(:email)'),
            {"uid": payload.uiduser, "email": str(payload.cemail)},
        )
    ).first()
    if existing:
        raise ConflictError("Ya existe una cuenta con ese UUID o correo electronico")

    hashed, salt = rust_crypto.hash_password(payload.password)

    try:
        row = (
            await session.execute(
                text(
                    'INSERT INTO "S02USER" '
                    '("uiduser", "cusername", "cemail", "tcreatedat", "bisactive", '
                    ' "chashedpassword", "csalt", "nidaccountprovider", "bemailverified", "cphotourl") '
                    'VALUES (CAST(:uid AS uuid), :cusername, :cemail, now(), true, :password, :salt, '
                    '        :provider, :verified, :photourl) RETURNING *'
                ),
                {
                    "uid": payload.uiduser,
                    "cusername": payload.cusername,
                    "cemail": str(payload.cemail),
                    "password": hashed,
                    "salt": salt,
                    "provider": payload.nidaccountprovider,
                    "verified": payload.bemailverified,
                    "photourl": payload.cphotourl,
                },
            )
        ).first()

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
        raise

    if payload.role_names:
        await casbin_engine.reload(session)

    data = dict(row._mapping)
    data.pop("chashedpassword", None)
    data.pop("csalt", None)
    data["uiduser"] = str(data["uiduser"])
    return data
