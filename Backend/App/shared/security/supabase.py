"""Cliente de Supabase GoTrue para sesiones JWT y recuperacion de contrasena.

Solo se usan los endpoints de autenticacion de Supabase (auth/v1). El esquema de
negocio de ConectaMa (personas, usuarios, roles, etc.) sigue viviendo en la base
PostgreSQL propia y no se migra ni se modifica.

Endpoints usados:
  POST /auth/v1/admin/users            crear usuario (service role, email confirmado)
  DELETE /auth/v1/admin/users/{id}     revertir alta si falla la insercion local
  POST /auth/v1/token?grant_type=...   login / refresh
  POST /auth/v1/logout                 cerrar sesion
  POST /auth/v1/recover                enviar correo de recuperacion
  PUT  /auth/v1/user                   cambiar contrasena con el access token
  GET  /auth/v1/.well-known/jwks.json  claves para verificar JWT asimetricos

El JWT puede venir firmado con el secreto compartido (HS256) o con claves
asimetricas (RS256/ES256). Se soportan ambos.
"""

from __future__ import annotations

import hashlib
import logging
import time
from typing import Any

import httpx
import jwt

from shared.config import settings
from shared.errors import AppError, BadRequestError, ConflictError, UnauthorizedError

logger = logging.getLogger(__name__)

_JWKS_TTL_SECONDS = 300


class SupabaseAuthClient:
    def __init__(self) -> None:
        self._client: httpx.AsyncClient | None = None
        self._jwks: dict[str, Any] | None = None
        self._jwks_at = 0.0

    # ------------------------------------------------------------- lifecycle
    @property
    def enabled(self) -> bool:
        return bool(settings.supabase_enabled and settings.supabase_base_url)

    async def connect(self) -> bool:
        if not self.enabled:
            logger.warning(
                "Supabase GoTrue no configurado (AUTH_PROVIDER=%s, SUPABASE_URL vacio)",
                settings.auth_provider,
            )
            return False
        if self._client is None:
            self._client = httpx.AsyncClient(
                base_url=settings.supabase_base_url,
                timeout=settings.supabase_timeout_seconds,
            )
        return True

    def _path(self, suffix: str) -> str:
        prefix = settings.supabase_prefix
        return f"{prefix}{suffix}" if prefix else suffix

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None

    def _http(self) -> httpx.AsyncClient:
        if self._client is None:
            raise AppError(
                503,
                "auth_provider_unavailable",
                "El proveedor de autenticacion (Supabase GoTrue) no esta configurado",
            )
        return self._client

    # ---------------------------------------------------------------- helpers
    @staticmethod
    def _looks_like_jwt(value: str) -> bool:
        parts = (value or "").split(".")
        return len(parts) == 3 and parts[0].startswith("ey")

    def _admin_token(self) -> str:
        """Token con rol de administrador para GoTrue.

        - `SUPABASE_ADMIN_TOKEN` si se define.
        - `SUPABASE_SERVICE_ROLE_KEY` si ya es un JWT.
        - Si no, se firma uno HS256 con `SUPABASE_JWT_SECRET` y el rol
          `SUPABASE_ADMIN_ROLE` (GoTrue self-hosted valida `service_role`).
        """
        if (settings.supabase_admin_token or "").strip():
            return settings.supabase_admin_token.strip()
        key = (settings.supabase_service_role_key or "").strip()
        if self._looks_like_jwt(key):
            return key
        secret = (settings.supabase_jwt_secret or "").strip()
        if not secret:
            raise AppError(
                503,
                "auth_provider_unavailable",
                "Falta SUPABASE_ADMIN_TOKEN, SUPABASE_SERVICE_ROLE_KEY o SUPABASE_JWT_SECRET",
            )
        now = int(time.time())
        claims: dict[str, Any] = {
            "role": settings.supabase_admin_role or "service_role",
            "iat": now,
            "exp": now + 3600,
        }
        if settings.supabase_jwt_aud:
            claims["aud"] = settings.supabase_jwt_aud
        if settings.supabase_issuer:
            claims["iss"] = settings.supabase_issuer
        return jwt.encode(claims, secret, algorithm="HS256")

    def _headers(
        self,
        *,
        service_role: bool = False,
        access_token: str | None = None,
    ) -> dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if service_role:
            token = self._admin_token()
            headers["Authorization"] = f"Bearer {token}"
        else:
            anon = (settings.supabase_anon_key or "").strip()
            if anon:
                headers["apikey"] = anon
        if access_token:
            headers["Authorization"] = f"Bearer {access_token}"
            anon = (settings.supabase_anon_key or "").strip()
            if anon:
                headers["apikey"] = anon
        return headers

    @staticmethod
    def _error_detail(response: httpx.Response) -> str:
        try:
            payload = response.json()
        except Exception:
            return response.text[:300]
        for key in ("msg", "message", "error_description", "error"):
            value = payload.get(key) if isinstance(payload, dict) else None
            if value:
                return str(value)
        return response.text[:300]

    async def _request(
        self,
        method: str,
        path: str,
        *,
        json: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        service_role: bool = False,
        access_token: str | None = None,
    ) -> Any:
        client = self._http()
        headers = self._headers(service_role=service_role, access_token=access_token)
        try:
            response = await client.request(
                method, path, json=json, params=params, headers=headers
            )
        except httpx.HTTPError as exc:
            logger.warning("Supabase GoTrue no responde: %s", exc)
            raise AppError(
                503,
                "auth_provider_unavailable",
                "No se pudo contactar al proveedor de autenticacion",
            ) from exc

        if response.status_code >= 400:
            detail = self._error_detail(response)
            logger.warning(
                "Supabase GoTrue %s %s -> %s: %s",
                method,
                path,
                response.status_code,
                detail,
            )
            if response.status_code in (400, 401, 403):
                raise UnauthorizedError(detail or "Credenciales invalidas")
            if response.status_code == 422:
                raise ConflictError(detail or "El usuario ya existe en el proveedor")
            if response.status_code == 429:
                raise AppError(
                    429,
                    "too_many_attempts",
                    "Demasiados intentos. Intenta mas tarde.",
                )
            raise AppError(
                502,
                "auth_provider_error",
                f"Error del proveedor de autenticacion: {detail}",
            )

        if response.status_code == 204 or not response.content:
            return None
        try:
            return response.json()
        except ValueError:
            return None

    # --------------------------------------------------------------- accounts
    async def admin_create_user(
        self,
        *,
        email: str,
        password: str,
        metadata: dict[str, Any] | None = None,
        email_confirm: bool = True,
        user_id: str | None = None,
    ) -> dict[str, Any]:
        """Crea el usuario en GoTrue con service role.

        GoTrue permite fijar el `id` (UUID v4) para que coincida con
        `S02PERSON.uidperson` / `S02USER.uiduser`, que es la invariante de esta
        aplicacion. Sin `id`, GoTrue genera otro UUID y el login falla porque
        `_login_supabase` exige que ambos coincidan.
        """
        body: dict[str, Any] = {
            "email": email,
            "password": password,
            "email_confirm": email_confirm,
            "user_metadata": metadata or {},
        }
        if user_id:
            body["id"] = user_id
        return await self._request(
            "POST",
            self._path("/admin/users"),
            json=body,
            service_role=True,
        )

    async def admin_delete_user(self, user_id: str) -> None:
        try:
            await self._request(
                "DELETE", self._path(f"/admin/users/{user_id}"), service_role=True
            )
        except Exception:  # la compensacion no debe ocultar el error original
            logger.exception("No se pudo eliminar el usuario %s en GoTrue", user_id)

    async def sign_in(self, email: str, password: str) -> dict[str, Any]:
        return await self._request(
            "POST",
            self._path("/token"),
            params={"grant_type": "password"},
            json={"email": email, "password": password},
        )

    async def refresh(self, refresh_token: str) -> dict[str, Any]:
        return await self._request(
            "POST",
            self._path("/token"),
            params={"grant_type": "refresh_token"},
            json={"refresh_token": refresh_token},
        )

    async def logout(self, access_token: str) -> None:
        try:
            await self._request(
                "POST", self._path("/logout"), access_token=access_token
            )
        except UnauthorizedError:
            # El token ya estaba vencido/revocado: el logout local igual aplica.
            logger.info("GoTrue indica token ya invalido durante logout")

    async def get_user(self, access_token: str) -> dict[str, Any]:
        return await self._request("GET", self._path("/user"), access_token=access_token)

    async def update_password(self, access_token: str, new_password: str) -> dict[str, Any]:
        return await self._request(
            "PUT",
            self._path("/user"),
            json={"password": new_password},
            access_token=access_token,
        )

    async def recover(
        self, email: str, redirect_to: str | None = None
    ) -> None:
        body: dict[str, Any] = {"email": email}
        target = (redirect_to or settings.supabase_recovery_redirect_url or "").strip()
        if target:
            body["redirect_to"] = target
        await self._request("POST", self._path("/recover"), json=body)

    # ------------------------------------------------------------------- JWT
    async def _fetch_jwks(self, *, force: bool = False) -> dict[str, Any]:
        if (
            not force
            and self._jwks is not None
            and (time.monotonic() - self._jwks_at) < _JWKS_TTL_SECONDS
        ):
            return self._jwks
        url = settings.supabase_jwks_url_resolved
        if not url:
            raise UnauthorizedError(
                "Supabase no tiene SUPABASE_URL ni SUPABASE_JWKS_URL configurados"
            )
        try:
            async with httpx.AsyncClient(timeout=settings.supabase_timeout_seconds) as client:
                response = await client.get(
                    url, headers={"apikey": settings.supabase_anon_key}
                )
            response.raise_for_status()
            self._jwks = response.json()
            self._jwks_at = time.monotonic()
        except Exception as exc:
            logger.warning("No se pudo obtener JWKS de Supabase: %s", exc)
            raise UnauthorizedError("No se pudo validar el token de Supabase") from exc
        return self._jwks

    @staticmethod
    def _decode_with_key(token: str, key: Any, algorithm: str) -> dict[str, Any]:
        issuer = settings.supabase_issuer or None
        options = {
            "verify_aud": bool(settings.supabase_jwt_aud),
            "verify_iss": bool(issuer),
        }
        try:
            return jwt.decode(
                token,
                key,
                algorithms=[algorithm],
                audience=settings.supabase_jwt_aud or None,
                issuer=issuer,
                options=options,
            )
        except jwt.ExpiredSignatureError as exc:
            raise UnauthorizedError("El token expiro") from exc
        except jwt.InvalidTokenError as exc:
            raise UnauthorizedError("Token invalido") from exc

    _HMAC_ALGORITHMS = {"HS256", "HS384", "HS512"}
    _ASYMMETRIC_ALGORITHMS = {
        "RS256",
        "RS384",
        "RS512",
        "ES256",
        "ES384",
        "ES512",
        "PS256",
        "PS384",
        "PS512",
        "EdDSA",
    }

    async def verify_jwt(self, token: str) -> dict[str, Any]:
        """Valida un access token de Supabase (HS256 o JWKS asimetrico)."""
        try:
            header = jwt.get_unverified_header(token)
        except jwt.InvalidTokenError as exc:
            raise UnauthorizedError("Token invalido") from exc
        algorithm = str(header.get("alg") or "")

        # No se acepta cualquier algoritmo declarado por el token. Si hay
        # secreto compartido solo se permiten HMAC; si no, solo asimetricos
        # (evita confusion de algoritmos / alg=none).
        if settings.supabase_jwt_secret:
            if algorithm not in self._HMAC_ALGORITHMS:
                raise UnauthorizedError("Algoritmo de token no permitido")
            return self._decode_with_key(token, settings.supabase_jwt_secret, algorithm)

        if algorithm not in self._ASYMMETRIC_ALGORITHMS:
            raise UnauthorizedError("Algoritmo de token no permitido")

        jwks = await self._fetch_jwks()
        kid = header.get("kid")
        keys = jwks.get("keys", []) if isinstance(jwks, dict) else []
        candidates = [key for key in keys if not kid or key.get("kid") == kid]
        if not candidates:
            jwks = await self._fetch_jwks(force=True)
            keys = jwks.get("keys", []) if isinstance(jwks, dict) else []
            candidates = [key for key in keys if not kid or key.get("kid") == kid]
        if not candidates:
            raise UnauthorizedError("El token no coincide con ninguna clave de Supabase")

        last_error: Exception | None = None
        for jwk in candidates:
            try:
                key = jwt.PyJWK(jwk).key
                return self._decode_with_key(token, key, algorithm)
            except Exception as exc:
                last_error = exc
        raise UnauthorizedError("No se pudo validar la firma del token") from last_error

    @staticmethod
    def token_cache_key(token: str) -> str:
        digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
        return f"auth:blacklist:token:{digest}"


supabase_auth = SupabaseAuthClient()
