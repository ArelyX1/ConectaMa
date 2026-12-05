"""Ensamblado de la aplicacion FastAPI.

Cada modulo expone su propio APIRouter y se registra aqui bajo /api/v1. La
configuracion de hosts (PostgreSQL, Valkey, SMTP) viene de variables de entorno
para que el mismo binario funcione en local y en Kubernetes.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from modules.account_provider.router import router as account_provider_router
from modules.admin.router import router as admin_router
from modules.auth.router import router as auth_router
from modules.boundaries.router import router as boundaries_router
from modules.data_browser.router import router as data_browser_router
from modules.identification_type.router import router as identification_type_router
from modules.payment.router import router as payment_router
from modules.payment_method.router import router as payment_method_router
from modules.permission.router import router as permission_router
from modules.person.router import router as person_router
from modules.rating.router import router as rating_router
from modules.rating_comment.router import router as rating_comment_router
from modules.request.router import router as request_router
from modules.request_log.router import router as request_log_router
from modules.request_offer.router import router as request_offer_router
from modules.role.router import router as role_router
from modules.role_permission.router import router as role_permission_router
from modules.user.router import router as user_router
from modules.user_role.router import router as user_role_router
from shared.config import settings
from shared.database import close_db, ping_db
from shared.errors import register_exception_handlers
from shared.security.supabase import supabase_auth
from shared.security.valkey import valkey

logger = logging.getLogger(__name__)


def _validate_runtime_security() -> None:
    """Evita arrancar produccion con credenciales por defecto."""
    if not settings.is_production:
        return
    if settings.auth_provider.strip().lower() == "local":
        if settings.jwt_secret_key == "cambia-esta-clave-en-produccion":
            raise RuntimeError(
                "JWT_SECRET_KEY no configurado: en produccion no se permite el "
                "secreto por defecto"
            )
        logger.warning(
            "AUTH_PROVIDER=local en produccion: no hay proveedor externo de "
            "sesiones ni recuperacion de contrasena"
        )
    else:
        if not settings.supabase_base_url:
            raise RuntimeError("SUPABASE_URL es obligatorio con AUTH_PROVIDER=supabase")
        service_key = (settings.supabase_service_role_key or "").strip()
        admin_ready = bool(
            (settings.supabase_admin_token or "").strip()
            or (service_key and supabase_auth._looks_like_jwt(service_key))
            or (settings.supabase_jwt_secret or "").strip()
        )
        if not admin_ready:
            raise RuntimeError(
                "GoTrue requiere SUPABASE_ADMIN_TOKEN, SUPABASE_SERVICE_ROLE_KEY "
                "o SUPABASE_JWT_SECRET para crear/administrar usuarios"
            )
    if settings.cors_origin_list == ["*"]:
        logger.warning("CORS_ORIGINS=* en produccion: restringe los origenes permitidos")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logging.basicConfig(
        level=getattr(logging, settings.log_level.upper(), logging.INFO),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    _validate_runtime_security()
    logger.info("Iniciando %s (%s)", settings.app_name, settings.app_env)
    await valkey.connect()
    if settings.supabase_enabled:
        await supabase_auth.connect()
    if not await ping_db():
        logger.warning("PostgreSQL no respondio al iniciar; se reintentara por peticion")
    yield
    await close_db()
    await supabase_auth.close()
    await valkey.close()
    logger.info("Aplicacion detenida")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description=(
            "Backend hexagonal de ConectaMa sobre PostgreSQL. Autenticacion JWT, "
            "permisos Casbin, cache Valkey y criptografia Argon2id + AES-256-GCM en Rust."
        ),
        lifespan=lifespan,
    )

    origins = settings.cors_origin_list
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=origins != ["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    api_prefix = "/api/v1"
    routers = [
        auth_router,
        account_provider_router,
        identification_type_router,
        boundaries_router,
        permission_router,
        role_router,
        role_permission_router,
        person_router,
        user_router,
        user_role_router,
        payment_method_router,
        payment_router,
        request_router,
        request_log_router,
        request_offer_router,
        rating_router,
        rating_comment_router,
        data_browser_router,
        admin_router,
    ]
    for router in routers:
        app.include_router(router, prefix=api_prefix)

    @app.get("/", tags=["Meta"], summary="Informacion de la API")
    async def root() -> dict:
        return {
            "name": settings.app_name,
            "version": "1.0.0",
            "environment": settings.app_env,
            "docs": "/docs",
            "api": api_prefix,
        }

    @app.get("/health/live", tags=["Health"], summary="Liveness probe")
    async def live() -> dict:
        return {"status": "ok"}

    @app.get("/health/ready", tags=["Health"], summary="Readiness probe")
    async def ready() -> JSONResponse:
        db_ok = await ping_db()
        cache_ok = await valkey.ping()
        status_code = 200 if db_ok else 503
        return JSONResponse(
            status_code=status_code,
            content={
                "status": "ok" if db_ok and cache_ok else "degraded",
                "database": "ok" if db_ok else "down",
                "valkey": "ok" if cache_ok else "memory-fallback",
            },
        )

    @app.get("/health", tags=["Health"], summary="Estado general")
    async def health() -> JSONResponse:
        return await ready()

    return app


app = create_app()
