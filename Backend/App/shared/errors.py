"""Errores de aplicacion y handlers HTTP comunes."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DBAPIError, IntegrityError

from shared.config import settings

logger = logging.getLogger(__name__)


class AppError(Exception):
    def __init__(self, status_code: int, code: str, detail: str, extra: dict[str, Any] | None = None):
        super().__init__(detail)
        self.status_code = status_code
        self.code = code
        self.detail = detail
        self.extra = extra or {}


class NotFoundError(AppError):
    def __init__(self, detail: str = "Recurso no encontrado"):
        super().__init__(status.HTTP_404_NOT_FOUND, "not_found", detail)


class ConflictError(AppError):
    def __init__(self, detail: str = "El recurso ya existe o viola una restriccion"):
        super().__init__(status.HTTP_409_CONFLICT, "conflict", detail)


class UnauthorizedError(AppError):
    def __init__(self, detail: str = "No autenticado"):
        super().__init__(status.HTTP_401_UNAUTHORIZED, "unauthorized", detail)


class ForbiddenError(AppError):
    def __init__(self, detail: str = "No tienes permiso para esta operacion"):
        super().__init__(status.HTTP_403_FORBIDDEN, "forbidden", detail)


class BadRequestError(AppError):
    def __init__(self, detail: str = "Solicitud invalida", code: str = "bad_request"):
        super().__init__(status.HTTP_400_BAD_REQUEST, code, detail)


def _db_message(exc: DBAPIError) -> str:
    orig = getattr(exc, "orig", None)
    if orig is None:
        return str(exc)
    return str(orig).strip()


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def _app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": {"code": exc.code, "message": exc.detail, **exc.extra}},
        )

    @app.exception_handler(RequestValidationError)
    async def _validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"error": {"code": "validation_error", "message": "Datos invalidos", "details": exc.errors()}},
        )

    def _safe_db_detail(exc: DBAPIError, default: str) -> str:
        # En produccion no se expone el mensaje crudo de PostgreSQL (puede
        # incluir SQL, nombres de columnas o valores). Se sigue registrando en
        # el log para diagnostico.
        return default if settings.is_production else _db_message(exc)

    @app.exception_handler(IntegrityError)
    async def _integrity_error(_: Request, exc: IntegrityError) -> JSONResponse:
        logger.warning("IntegrityError: %s", _db_message(exc))
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={
                "error": {
                    "code": "integrity_error",
                    "message": _safe_db_detail(
                        exc,
                        "El recurso entra en conflicto con una restriccion de la base de datos",
                    ),
                }
            },
        )

    @app.exception_handler(DBAPIError)
    async def _db_error(_: Request, exc: DBAPIError) -> JSONResponse:
        logger.exception("DBAPIError")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "error": {
                    "code": "database_error",
                    "message": _safe_db_detail(exc, "Solicitud invalida para la base de datos"),
                }
            },
        )

    @app.exception_handler(Exception)
    async def _unhandled(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Error no controlado")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": {"code": "internal_error", "message": "Error interno del servidor"}},
        )
