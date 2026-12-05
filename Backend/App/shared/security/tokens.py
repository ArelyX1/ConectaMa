"""Verificacion y revocacion de access tokens.

Soporta dos modos:
  - supabase: valida el JWT emitido por GoTrue (HS256 o JWKS) y usa Valkey para
    revocar tokens antes de su expiracion.
  - local: valida el JWT propio emitido por `JwtService` (desarrollo/pruebas).

El modo se elige con `AUTH_PROVIDER`.
"""

from __future__ import annotations

import time

from shared.config import settings
from shared.errors import UnauthorizedError
from shared.security.jwt_service import jwt_service
from shared.security.supabase import supabase_auth
from shared.security.valkey import valkey


def token_jti(payload: dict) -> str | None:
    jti = payload.get("jti")
    return str(jti) if jti else None


async def is_revoked(token: str, payload: dict) -> bool:
    if payload.get("jti") and await valkey.get(f"auth:blacklist:jti:{payload['jti']}"):
        return True
    key = supabase_auth.token_cache_key(token)
    return bool(await valkey.get(key))


async def verify_access_token(token: str) -> dict:
    if settings.supabase_enabled:
        payload = await supabase_auth.verify_jwt(token)
        # La anon key y la service role key de GoTrue son JWT validos por firma
        # pero no representan a un usuario. Sin `sub` no hay identidad a la que
        # aplicar permisos (antes esto terminaba en un KeyError -> HTTP 500).
        if not payload.get("sub"):
            raise UnauthorizedError("El token no corresponde a un usuario")
    else:
        payload = jwt_service.decode_token(token, expected_type="access")

    if await is_revoked(token, payload):
        raise UnauthorizedError("El token fue revocado")
    return payload


async def revoke_access_token(token: str, payload: dict) -> None:
    now = int(time.time())
    ttl = max(1, int(payload.get("exp", now)) - now)
    if payload.get("jti"):
        await valkey.setex(f"auth:blacklist:jti:{payload['jti']}", ttl, "revoked")
    await valkey.setex(supabase_auth.token_cache_key(token), ttl, "revoked")
