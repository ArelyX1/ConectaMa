"""Emision y validacion de JWT (access + refresh) con jti revocable."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import uuid4

import jwt
from fastapi import status

from shared.config import settings
from shared.errors import UnauthorizedError


class JwtService:
    def __init__(
        self,
        secret_key: str | None = None,
        algorithm: str | None = None,
        access_expire_minutes: int | None = None,
        refresh_expire_days: int | None = None,
    ):
        self.secret_key = secret_key or settings.jwt_secret_key
        self.algorithm = algorithm or settings.jwt_algorithm
        self.access_expire_minutes = access_expire_minutes or settings.access_token_expire_minutes
        self.refresh_expire_days = refresh_expire_days or settings.refresh_token_expire_days

    def _encode(self, payload: dict[str, Any]) -> str:
        return jwt.encode(payload, self.secret_key, algorithm=self.algorithm)

    def create_access_token(self, user_id: str, roles: list[str]) -> tuple[str, dict[str, Any]]:
        now = datetime.now(timezone.utc)
        expires = now + timedelta(minutes=self.access_expire_minutes)
        payload = {
            "sub": str(user_id),
            "roles": roles,
            "type": "access",
            "jti": uuid4().hex,
            "iat": int(now.timestamp()),
            "exp": int(expires.timestamp()),
        }
        return self._encode(payload), payload

    def create_refresh_token(self, user_id: str) -> tuple[str, dict[str, Any]]:
        now = datetime.now(timezone.utc)
        expires = now + timedelta(days=self.refresh_expire_days)
        payload = {
            "sub": str(user_id),
            "type": "refresh",
            "jti": uuid4().hex,
            "iat": int(now.timestamp()),
            "exp": int(expires.timestamp()),
        }
        return self._encode(payload), payload

    def create_token_pair(self, user_id: str, roles: list[str]) -> dict[str, Any]:
        access_token, access_payload = self.create_access_token(user_id, roles)
        refresh_token, refresh_payload = self.create_refresh_token(user_id)
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": self.access_expire_minutes * 60,
            "access_token_expires_at": datetime.fromtimestamp(
                access_payload["exp"], tz=timezone.utc
            ).isoformat(),
            "refresh_token_expires_at": datetime.fromtimestamp(
                refresh_payload["exp"], tz=timezone.utc
            ).isoformat(),
            "access_jti": access_payload["jti"],
            "refresh_jti": refresh_payload["jti"],
            "access_exp": access_payload["exp"],
            "refresh_exp": refresh_payload["exp"],
        }

    def decode_token(self, token: str, *, expected_type: str | None = None) -> dict[str, Any]:
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
        except jwt.ExpiredSignatureError as exc:
            raise UnauthorizedError("El token expiro") from exc
        except jwt.InvalidTokenError as exc:
            raise UnauthorizedError("Token invalido") from exc

        if expected_type and payload.get("type") != expected_type:
            raise UnauthorizedError("Tipo de token incorrecto")
        if not payload.get("sub"):
            raise UnauthorizedError("Token sin sujeto")
        return payload


jwt_service = JwtService()
