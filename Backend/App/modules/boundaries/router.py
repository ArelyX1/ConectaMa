"""API de solo lectura para S01BOUNDARIE (fronteras GADM)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from shared.crud.repository import GenericService
from shared.crud.specs import BOUNDARIE
from shared.database import get_db
from shared.deps import require_any_permission

router = APIRouter(prefix="/boundaries", tags=["Boundaries"])
service = GenericService(BOUNDARIE)


@router.get("/countries", summary="Paises disponibles en S01BOUNDARIE")
async def list_countries(
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_any_permission(("BOUNDARIE_VIEW", "CATALOG_VIEW"))),
) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            text(
                'SELECT "cgid0" AS iso, min("cname0") AS name, min("ccountry") AS country, '
                'min("ccontinent") AS continent, count(*)::int AS rows '
                'FROM "S01BOUNDARIE" WHERE "cgid0" IS NOT NULL '
                'GROUP BY "cgid0" ORDER BY "cgid0"'
            )
        )
    ).all()
    return [dict(row._mapping) for row in rows]


@router.get("", summary="Listar fronteras con filtros geograficos")
async def list_boundaries(
    q: str | None = Query(None, description="Busqueda por nombre de pais/provincia/canton"),
    cgid0: str | None = Query(None, description="Codigo GADM nivel 0 (pais)"),
    cgid1: str | None = Query(None),
    cgid2: str | None = Query(None),
    cgid3: str | None = Query(None),
    ccountry: str | None = Query(None),
    ccontinent: str | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=200),
    sort: str | None = Query(None),
    order: str = Query("asc", pattern="^(asc|desc|ASC|DESC)$"),
    include_geometry: bool = Query(False, description="Incluir GeoJSON de la geometria"),
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_any_permission(("BOUNDARIE_VIEW", "CATALOG_VIEW"))),
) -> dict[str, Any]:
    filters = {
        "cgid0": cgid0,
        "cgid1": cgid1,
        "cgid2": cgid2,
        "cgid3": cgid3,
        "ccountry": ccountry,
        "ccontinent": ccontinent,
    }
    return await service.list(
        session,
        filters={key: value for key, value in filters.items() if value is not None},
        q=q,
        page=page,
        page_size=page_size,
        sort=sort,
        order=order,
        include_geometry=include_geometry,
    )


@router.get("/{nuidgadm}", summary="Detalle de una frontera")
async def get_boundary(
    nuidgadm: int,
    include_geometry: bool = Query(True, description="Incluir GeoJSON de la geometria"),
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_any_permission(("BOUNDARIE_VIEW", "CATALOG_VIEW"))),
) -> dict[str, Any]:
    return await service.get(
        session, {"nuidgadm": nuidgadm}, include_geometry=include_geometry
    )
