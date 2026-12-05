"""Operaciones administrativas de bajo nivel."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from shared.casbin.engine import casbin_engine
from shared.database import get_db
from shared.deps import require_permission

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post(
    "/casbin/reload",
    summary="Recargar politicas Casbin desde la base de datos",
    description="Util tras modificar roles, permisos o asignaciones fuera de la API.",
)
async def reload_casbin(
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_permission("CONFIG_UPDATE")),
) -> dict:
    await casbin_engine.refresh(session)
    return {"success": True}
