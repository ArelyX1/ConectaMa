"""Fabrica de routers CRUD a partir de un TableSpec.

Cada modulo importa esta fabrica y expone un unico APIRouter. El resultado es
el mismo contrato REST para todas las tablas:

  GET    /                 lista con filtros, busqueda, paginacion y orden
  GET    /{pk...}          detalle
  POST   /                 crear
  PATCH  /{pk...}          actualizar
  DELETE /{pk...}          eliminar (o desactivar con ?soft=true)

Los permisos se validan con Casbin usando los codigos declarados en el spec.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from shared.crud.repository import GenericService
from shared.crud.schemas import create_model_for, update_model_for
from shared.crud.table_spec import ColumnSpec, TableSpec
from shared.database import get_db
from shared.deps import get_current_user, require_any_permission
from shared.errors import BadRequestError

AfterChange = Callable[[AsyncSession], Awaitable[None]]


def _coerce(column: ColumnSpec, raw: Any) -> Any:
    if raw is None:
        return None
    if isinstance(raw, str):
        raw = raw.strip()
        if raw == "":
            return None
    if column.type == "bool":
        if isinstance(raw, bool):
            return raw
        return str(raw).lower() in {"1", "true", "t", "yes", "y", "si"}
    if column.type == "int":
        try:
            return int(raw)
        except (TypeError, ValueError) as exc:
            raise BadRequestError(f"El filtro '{column.name}' debe ser entero") from exc
    if column.type in {"decimal", "float"}:
        try:
            return Decimal(str(raw))
        except Exception as exc:
            raise BadRequestError(f"El filtro '{column.name}' debe ser numerico") from exc
    if column.type == "date":
        try:
            return date.fromisoformat(str(raw))
        except ValueError as exc:
            raise BadRequestError(f"El filtro '{column.name}' debe ser fecha ISO (YYYY-MM-DD)") from exc
    if column.type == "datetime":
        try:
            return datetime.fromisoformat(str(raw).replace("Z", "+00:00"))
        except ValueError as exc:
            raise BadRequestError(
                f"El filtro '{column.name}' debe ser fecha-hora ISO (YYYY-MM-DDTHH:MM:SS)"
            ) from exc
    return str(raw)


def _pk_from_request(spec: TableSpec, request: Request) -> dict[str, Any]:
    pk: dict[str, Any] = {}
    for name in spec.primary_key:
        raw = request.path_params.get(name)
        if raw is None:
            raise BadRequestError(f"Falta la llave primaria '{name}'")
        pk[name] = _coerce(spec.column(name), raw)
    return pk


def build_crud_router(
    spec: TableSpec,
    *,
    prefix: str,
    tags: list[str] | None = None,
    enable_create: bool = True,
    default_soft_delete: bool = False,
    after_change: AfterChange | None = None,
) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=tags or [spec.label])
    service = GenericService(spec)
    CreateModel = create_model_for(spec.name)
    UpdateModel = update_model_for(spec.name)

    pk_path = "".join(f"/{{{name}}}" for name in spec.primary_key)
    filter_help = ", ".join(f"{c.name} ({c.type})" for c in spec.filterable_columns) or "ninguno"
    date_help = ", ".join(f"{c}_from / {c}_to" for c in spec.date_filters) or "ninguno"

    # ---------------------------------------------------------------- list
    async def list_items(
        request: Request,
        q: str | None = Query(None, description="Busqueda de texto (ILIKE)"),
        page: int = Query(1, ge=1),
        page_size: int = Query(20, ge=1, le=200),
        sort: str | None = Query(None, description="Columna de orden"),
        order: str = Query("desc", pattern="^(asc|desc|ASC|DESC)$"),
        include_geometry: bool = Query(False, description="Incluir GeoJSON (solo tablas con geometria)"),
        session: AsyncSession = Depends(get_db),
        _: dict = Depends(require_any_permission(spec.view_permissions)),
    ) -> dict[str, Any]:
        filters: dict[str, Any] = {}
        for column in spec.filterable_columns:
            if column.name in request.query_params:
                filters[column.name] = _coerce(column, request.query_params.get(column.name))

        date_ranges: dict[str, tuple[Any, Any]] = {}
        for name in spec.date_filters:
            start_raw = request.query_params.get(f"{name}_from")
            end_raw = request.query_params.get(f"{name}_to")
            if start_raw is None and end_raw is None:
                continue
            column = spec.column(name)
            date_ranges[name] = (
                _coerce(column, start_raw) if start_raw else None,
                _coerce(column, end_raw) if end_raw else None,
            )

        return await service.list(
            session,
            filters=filters,
            q=q,
            date_ranges=date_ranges,
            page=page,
            page_size=page_size,
            sort=sort,
            order=order,
            include_geometry=include_geometry,
        )

    list_items.__doc__ = (
        f"Lista {spec.label}. Filtros disponibles: {filter_help}. "
        f"Rangos de fecha: {date_help}."
    )
    router.add_api_route(
        "",
        list_items,
        methods=["GET"],
        name=f"list_{spec.name.lower()}",
        summary=f"Listar {spec.label}",
        description=list_items.__doc__,
    )

    # --------------------------------------------------------------- detail
    async def get_item(
        request: Request,
        include_geometry: bool = Query(False),
        session: AsyncSession = Depends(get_db),
        _: dict = Depends(require_any_permission(spec.view_permissions)),
    ) -> dict[str, Any]:
        return await service.get(
            session, _pk_from_request(spec, request), include_geometry=include_geometry
        )

    router.add_api_route(
        pk_path,
        get_item,
        methods=["GET"],
        name=f"get_{spec.name.lower()}",
        summary=f"Obtener {spec.label}",
    )

    # --------------------------------------------------------------- create
    if enable_create:
        async def create_item(
            request: Request,
            body: Any = ...,
            session: AsyncSession = Depends(get_db),
            _: dict = Depends(require_any_permission(spec.create_permissions)),
        ) -> dict[str, Any]:
            data = CreateModel.model_validate(body).model_dump(exclude_unset=True)
            created = await service.create(session, data)
            if after_change is not None:
                await after_change(session)
            return created

        create_item.__annotations__["body"] = CreateModel
        router.add_api_route(
            "",
            create_item,
            methods=["POST"],
            name=f"create_{spec.name.lower()}",
            summary=f"Crear {spec.label}",
            status_code=status.HTTP_201_CREATED,
        )

    # --------------------------------------------------------------- update
    async def update_item(
        request: Request,
        body: Any = ...,
        session: AsyncSession = Depends(get_db),
        _: dict = Depends(require_any_permission(spec.update_permissions)),
    ) -> dict[str, Any]:
        data = UpdateModel.model_validate(body).model_dump(exclude_unset=True)
        updated = await service.update(session, _pk_from_request(spec, request), data)
        if after_change is not None:
            await after_change(session)
        return updated

    update_item.__annotations__["body"] = UpdateModel
    router.add_api_route(
        pk_path,
        update_item,
        methods=["PATCH"],
        name=f"update_{spec.name.lower()}",
        summary=f"Actualizar {spec.label}",
    )

    # --------------------------------------------------------------- delete
    async def delete_item(
        request: Request,
        soft: bool = Query(default_soft_delete, description="Desactivar en lugar de borrar"),
        session: AsyncSession = Depends(get_db),
        _: dict = Depends(require_any_permission(spec.delete_permissions)),
    ) -> dict[str, Any]:
        return await service.delete(
            session, _pk_from_request(spec, request), soft=soft
        )

    router.add_api_route(
        pk_path,
        delete_item,
        methods=["DELETE"],
        name=f"delete_{spec.name.lower()}",
        summary=f"Eliminar {spec.label}",
    )

    return router
