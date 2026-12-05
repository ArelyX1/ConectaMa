"""Explorador de metadatos: tablas registradas y conteo de filas."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from shared.crud.specs import ALL_SPECS, SPECS_BY_NAME
from shared.database import get_db
from shared.deps import require_any_permission

router = APIRouter(prefix="/data", tags=["Data browser"])


@router.get("/tables", summary="Listar tablas del esquema y su conteo de filas")
async def list_tables(
    session: AsyncSession = Depends(get_db),
    _: dict = Depends(require_any_permission(("CATALOG_VIEW", "CONFIG_VIEW"))),
) -> list[dict[str, Any]]:
    result: list[dict[str, Any]] = []
    for spec in ALL_SPECS:
        try:
            total = int(
                (
                    await session.execute(
                        text(f'SELECT count(*) FROM "{spec.name}"')
                    )
                ).scalar_one()
            )
        except Exception:
            # Si una tabla falla, la transaccion de PostgreSQL queda abortada y
            # el resto de conteos fallarian tambien. Se limpia para continuar.
            await session.rollback()
            total = -1
        result.append(
            {
                "table": spec.name,
                "label": spec.label,
                "description": spec.description,
                "read_only": spec.read_only,
                "catalog": spec.catalog,
                "rows": total,
                "primary_key": list(spec.primary_key),
            }
        )
    return result


@router.get("/tables/{table_name}", summary="Columnas y metadatos de una tabla")
async def describe_table(
    table_name: str,
    _: dict = Depends(require_any_permission(("CATALOG_VIEW", "CONFIG_VIEW"))),
) -> dict[str, Any]:
    spec = SPECS_BY_NAME.get(table_name)
    if spec is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tabla no registrada: {table_name}",
        )
    return {
        "table": spec.name,
        "label": spec.label,
        "description": spec.description,
        "read_only": spec.read_only,
        "primary_key": list(spec.primary_key),
        "permissions": {
            "view": list(spec.view_permissions),
            "create": list(spec.create_permissions),
            "update": list(spec.update_permissions),
            "delete": list(spec.delete_permissions),
        },
        "columns": [
            {
                "name": column.name,
                "type": column.type,
                "nullable": column.nullable,
                "has_default": column.has_default,
                "max_length": column.max_length,
                "enum": list(column.enum) if column.enum else None,
                "filterable": column.filterable,
                "searchable": column.searchable,
                "writable": column.writable,
            }
            for column in spec.columns
        ],
    }
