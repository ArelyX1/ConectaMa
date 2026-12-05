"""Pruebas de endurecimiento en la validacion de JWT de GoTrue."""

import asyncio
import base64
import json

import pytest

from shared.config import settings
from shared.errors import UnauthorizedError
from shared.security.supabase import supabase_auth


def _b64(payload: dict) -> str:
    raw = json.dumps(payload).encode("utf-8")
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _unsigned_token(algorithm: str = "none") -> str:
    header = _b64({"alg": algorithm, "typ": "JWT"})
    body = _b64({"sub": "00000000-0000-0000-0000-000000000000"})
    return f"{header}.{body}."


def test_alg_none_is_rejected_with_shared_secret():
    original = settings.supabase_jwt_secret
    settings.supabase_jwt_secret = "secreto-de-prueba"
    try:
        with pytest.raises(UnauthorizedError):
            asyncio.run(supabase_auth.verify_jwt(_unsigned_token("none")))
    finally:
        settings.supabase_jwt_secret = original


def test_hmac_token_is_rejected_when_no_shared_secret():
    original = settings.supabase_jwt_secret
    settings.supabase_jwt_secret = ""
    try:
        # Sin secreto compartido no se permite HS256 (solo asimetrico/JWKS).
        with pytest.raises(UnauthorizedError):
            asyncio.run(supabase_auth.verify_jwt(_unsigned_token("HS256")))
    finally:
        settings.supabase_jwt_secret = original
