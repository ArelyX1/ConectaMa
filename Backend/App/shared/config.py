"""Configuracion central de la API.

Todo lo que cambia entre local, Docker y Kubernetes se resuelve por variables
de entorno. Las URLs de PostgreSQL y Valkey se construyen dinamicamente a
partir de HOST/PORT/USER/PASSWORD, pero tambien aceptan una URL completa.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from urllib.parse import quote

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "ConectaMa API"
    app_env: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "*"
    log_level: str = "INFO"

    # PostgreSQL -------------------------------------------------------------
    database_url: str | None = None
    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str = "conectama"
    db_user: str = "arelyxl"
    db_password: str = ""
    db_pool_size: int = 10
    db_max_overflow: int = 20

    # Valkey -----------------------------------------------------------------
    valkey_url: str | None = None
    valkey_host: str = "localhost"
    valkey_port: int = 6379
    valkey_db: int = 0
    valkey_password: str = ""
    valkey_ssl: bool = False

    # JWT / sesiones ---------------------------------------------------------
    jwt_secret_key: str = "cambia-esta-clave-en-produccion"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7
    permission_cache_ttl_minutes: int = 15
    login_max_attempts: int = 10
    login_window_seconds: int = 300

    # Registro ---------------------------------------------------------------
    default_role_name: str = "USER"
    default_account_provider: str = "LOCAL"

    # SMTP recuperacion ------------------------------------------------------
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_starttls: bool = True
    recovery_code_ttl_seconds: int = 600

    # Supabase GoTrue (sesiones JWT + recuperacion de contrasena) ------------
    # No usa el esquema de negocio: solo autenticacion. Si `auth_provider=local`
    # se conserva el login propio (util para desarrollo y pruebas).
    auth_provider: str = "supabase"
    supabase_url: str = ""
    supabase_auth_prefix: str = "/auth/v1"
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_admin_token: str = ""
    supabase_admin_role: str = "service_role"
    supabase_jwt_secret: str = ""
    supabase_jwt_aud: str = "authenticated"
    supabase_jwt_issuer: str = ""
    supabase_jwks_url: str = ""
    supabase_recovery_redirect_url: str = ""
    supabase_timeout_seconds: float = 15.0

    # MongoDB opcional -------------------------------------------------------
    mongo_url: str = ""
    mongo_db: str = "conectama"

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() in {"production", "prod", "k8s"}

    @property
    def supabase_enabled(self) -> bool:
        return (self.auth_provider or "").strip().lower() == "supabase"

    @property
    def supabase_base_url(self) -> str:
        return (self.supabase_url or "").rstrip("/")

    @property
    def supabase_prefix(self) -> str:
        """Prefijo de los endpoints. Supabase Cloud usa /auth/v1; GoTrue directo usa ''."""
        raw = (self.supabase_auth_prefix or "").strip()
        if raw in {"", "/"}:
            return ""
        return "/" + raw.strip("/")

    @property
    def supabase_jwks_url_resolved(self) -> str:
        if (self.supabase_jwks_url or "").strip():
            return self.supabase_jwks_url.strip()
        base = self.supabase_base_url
        return f"{base}{self.supabase_prefix}/.well-known/jwks.json" if base else ""

    @property
    def supabase_issuer(self) -> str:
        """Issuer esperado. Vacio = no se valida (compatible con GoTrue self-hosted)."""
        return (self.supabase_jwt_issuer or "").strip()

    @property
    def cors_origin_list(self) -> list[str]:
        raw = (self.cors_origins or "*").strip()
        if raw == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @property
    def sqlalchemy_database_url(self) -> str:
        """URL para SQLAlchemy con driver asyncpg."""
        raw = (self.database_url or "").strip()
        if not raw:
            user = quote(self.db_user, safe="")
            password = quote(self.db_password, safe="")
            auth = f"{user}:{password}" if password else user
            if self.db_host.startswith("/"):
                # Socket Unix (desarrollo local con autenticacion peer).
                raw = (
                    f"postgresql://{auth}@/{self.db_name}"
                    f"?host={quote(self.db_host, safe='')}&port={self.db_port}"
                )
            else:
                raw = f"postgresql://{auth}@{self.db_host}:{self.db_port}/{self.db_name}"
        if raw.startswith("postgresql+asyncpg://"):
            return raw
        if raw.startswith("postgres://"):
            return raw.replace("postgres://", "postgresql+asyncpg://", 1)
        return raw.replace("postgresql://", "postgresql+asyncpg://", 1)

    @property
    def valkey_url_resolved(self) -> str:
        """URL para el cliente redis-asyncio apuntando a Valkey."""
        raw = (self.valkey_url or "").strip()
        if raw:
            return raw
        scheme = "rediss" if self.valkey_ssl else "redis"
        auth = ""
        if self.valkey_password:
            auth = f":{quote(self.valkey_password, safe='')}@"
        return f"{scheme}://{auth}{self.valkey_host}:{self.valkey_port}/{self.valkey_db}"

    @property
    def smtp_from_resolved(self) -> str:
        return self.smtp_from or self.smtp_username


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
