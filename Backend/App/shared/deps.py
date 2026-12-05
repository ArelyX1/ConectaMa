"""Dependencias de autenticacion y autorizacion para FastAPI."""

from __future__ import annotations

from collections.abc import Callable

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from shared.casbin.engine import casbin_engine
from shared.database import get_db
from shared.errors import ForbiddenError, UnauthorizedError
from shared.security.tokens import verify_access_token

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_claims(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    if credentials is None or not credentials.credentials:
        raise UnauthorizedError("Falta el token Bearer")
    token = credentials.credentials
    payload = await verify_access_token(token)
    # Token crudo solo para operaciones de cierre de sesion (no se devuelve).
    payload["_access_token"] = token
    return payload


async def get_current_user(claims: dict = Depends(get_current_claims)) -> dict:
    return {
        "uiduser": str(claims["sub"]),
        "roles": list(claims.get("roles", [])),
        "jti": claims.get("jti"),
        "exp": claims.get("exp"),
    }


def require_any_permission(permissions: tuple[str, ...] | list[str] | str) -> Callable:
    if isinstance(permissions, str):
        codes = (permissions,)
    else:
        codes = tuple(permissions)

    async def dependency(
        claims: dict = Depends(get_current_claims),
        session: AsyncSession = Depends(get_db),
    ) -> dict:
        if not codes:
            return claims
        user_id = str(claims["sub"])
        for code in codes:
            if await casbin_engine.enforce(session, user_id, code):
                # El router necesita saber que permiso se aplico para decidir
                # si el alcance es propio (*_OWN) o global.
                claims["_matched_permission"] = code
                return claims
        raise ForbiddenError(
            "No tienes ninguno de los permisos requeridos: " + ", ".join(codes)
        )

    return dependency


def require_permission(permission: str) -> Callable:
    return require_any_permission((permission,))
