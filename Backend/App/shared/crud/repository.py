"""Repositorio generico parametrizado por TableSpec.

Construye SQL con identificadores citados (los nombres vienen del registro de
tablas, nunca del usuario) y valores siempre como parametros enlazados.
"""

from __future__ import annotations

import json
import math
from datetime import date, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from shared.crud.table_spec import ColumnSpec, TableSpec
from shared.errors import BadRequestError, NotFoundError


def qident(name: str) -> str:
    return '"' + name.replace('"', '""') + '"'


def _json_value(value: Any) -> Any:
    if isinstance(value, dict):
        return json.dumps(value)
    if isinstance(value, (list, tuple)):
        return json.dumps(value)
    return value


def _row_to_dict(row: Any) -> dict[str, Any]:
    return {key: _jsonable(value) for key, value in row._mapping.items()}


def _jsonable(value: Any) -> Any:
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, memoryview):
        return value.tobytes().hex()
    if isinstance(value, bytes):
        return value.hex()
    return value


class GenericRepository:
    def __init__(self, spec: TableSpec):
        self.spec = spec

    # ------------------------------------------------------------------ read
    def _select_columns(self, *, include_geometry: bool = False) -> list[str]:
        columns: list[str] = []
        for column in self.spec.columns:
            if column.sensitive:
                # Nunca se devuelven hashes/sales por la API.
                continue
            quoted = qident(column.name)
            if column.type == "geometry":
                if include_geometry:
                    columns.append(f"ST_AsGeoJSON({quoted})::json AS {quoted}")
                continue
            columns.append(quoted)
        return columns

    def _returning_columns(self) -> str:
        """Columnas devueltas por INSERT/UPDATE/DELETE (sin datos sensibles)."""
        columns = [
            qident(column.name)
            for column in self.spec.columns
            if not column.sensitive and column.type != "geometry"
        ]
        return ", ".join(columns) if columns else "*"

    def _build_where(
        self,
        *,
        filters: dict[str, Any] | None = None,
        q: str | None = None,
        date_ranges: dict[str, tuple[Any, Any]] | None = None,
        owner_uid: str | None = None,
    ) -> tuple[list[str], dict[str, Any]]:
        clauses: list[str] = []
        params: dict[str, Any] = {}

        if owner_uid and self.spec.owner_where:
            clauses.append("(" + " OR ".join(self.spec.owner_where) + ")")
            params["owner_uid"] = owner_uid

        for name, value in (filters or {}).items():
            column = self.spec.column_map.get(name)
            if column is None or not column.filterable:
                continue
            if value is None:
                continue
            key = f"f_{name}"
            clauses.append(
                f"{qident(name)} = {self._column_placeholder(column, key)}"
            )
            params[key] = _json_value(value)

        if q:
            searchable = self.spec.searchable_columns
            if searchable:
                key = "q_search"
                params[key] = f"%{q.strip()}%"
                parts = [f"{qident(column.name)} ILIKE :{key}" for column in searchable]
                clauses.append("(" + " OR ".join(parts) + ")")

        for name, (start, end) in (date_ranges or {}).items():
            column = self.spec.column_map.get(name)
            if column is None or column.type not in {"datetime", "date"}:
                continue
            if start is not None:
                key = f"d_{name}_from"
                clauses.append(
                    f"{qident(name)} >= {self._column_placeholder(column, key)}"
                )
                params[key] = start
            if end is not None:
                key = f"d_{name}_to"
                clauses.append(
                    f"{qident(name)} <= {self._column_placeholder(column, key)}"
                )
                params[key] = end

        return clauses, params

    async def list(
        self,
        session: AsyncSession,
        *,
        filters: dict[str, Any] | None = None,
        q: str | None = None,
        date_ranges: dict[str, tuple[Any, Any]] | None = None,
        page: int = 1,
        page_size: int = 20,
        sort: str | None = None,
        order: str = "desc",
        include_geometry: bool = False,
        owner_uid: str | None = None,
    ) -> dict[str, Any]:
        page = max(1, page)
        page_size = min(max(1, page_size), 200)

        clauses, params = self._build_where(
            filters=filters, q=q, date_ranges=date_ranges, owner_uid=owner_uid
        )
        where_sql = (" WHERE " + " AND ".join(clauses)) if clauses else ""

        table = qident(self.spec.name)
        count_sql = f"SELECT count(*) AS total FROM {table}{where_sql}"
        total = int((await session.execute(text(count_sql), params)).scalar_one())

        sort_column = sort or self.spec.default_sort[0]
        if sort_column not in self.spec.column_map or not self.spec.column_map[sort_column].orderable:
            sort_column = self.spec.default_sort[0]
        direction = "ASC" if str(order).lower() == "asc" else "DESC"

        offset = (page - 1) * page_size
        select_sql = (
            f"SELECT {', '.join(self._select_columns(include_geometry=include_geometry))} "
            f"FROM {table}{where_sql} "
            f"ORDER BY {qident(sort_column)} {direction} NULLS LAST "
            f"LIMIT :limit OFFSET :offset"
        )
        query_params = {**params, "limit": page_size, "offset": offset}
        rows = (await session.execute(text(select_sql), query_params)).all()

        return {
            "items": [_row_to_dict(row) for row in rows],
            "total": total,
            "page": page,
            "page_size": page_size,
            "pages": math.ceil(total / page_size) if page_size else 0,
        }

    def _pk_where(self, pk: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        clauses: list[str] = []
        params: dict[str, Any] = {}
        for name in self.spec.primary_key:
            if name not in pk or pk[name] is None:
                raise BadRequestError(f"Falta la llave primaria '{name}'")
            key = f"pk_{name}"
            column = self.spec.column_map[name]
            # Igual que en escrituras, se castea el parametro para que asyncpg
            # reciba el tipo correcto (uuid/date/timestamptz) sin ambiguedad.
            clauses.append(
                f"{qident(name)} = {self._column_placeholder(column, key)}"
            )
            params[key] = _json_value(pk[name])
        return " AND ".join(clauses), params

    async def is_owned(
        self, session: AsyncSession, pk: dict[str, Any], owner_uid: str
    ) -> bool:
        """True si la fila existe y pertenece al usuario segun el spec."""
        if not self.spec.owner_where:
            return True
        where_sql, params = self._pk_where(pk)
        params["owner_uid"] = owner_uid
        sql = (
            f"SELECT 1 FROM {qident(self.spec.name)} WHERE {where_sql} "
            f"AND ({' OR '.join(self.spec.owner_where)}) LIMIT 1"
        )
        return (await session.execute(text(sql), params)).first() is not None

    async def get(
        self,
        session: AsyncSession,
        pk: dict[str, Any],
        *,
        include_geometry: bool = False,
    ) -> dict[str, Any]:
        where_sql, params = self._pk_where(pk)
        sql = (
            f"SELECT {', '.join(self._select_columns(include_geometry=include_geometry))} "
            f"FROM {qident(self.spec.name)} WHERE {where_sql}"
        )
        row = (await session.execute(text(sql), params)).first()
        if row is None:
            raise NotFoundError(f"{self.spec.label} no encontrado")
        return _row_to_dict(row)

    # ----------------------------------------------------------------- write
    def _prepare_values(self, data: dict[str, Any], *, for_update: bool) -> tuple[list[str], dict[str, Any]]:
        columns: list[str] = []
        params: dict[str, Any] = {}
        for name, value in data.items():
            column = self.spec.column_map.get(name)
            if column is None or not column.writable:
                continue
            if for_update and name in self.spec.primary_key:
                continue
            if value is not None and column.max_length and isinstance(value, str) and len(value) > column.max_length:
                raise BadRequestError(
                    f"El campo '{name}' supera la longitud maxima de {column.max_length} caracteres"
                )
            if value is None and not column.nullable:
                raise BadRequestError(f"El campo '{name}' no puede ser nulo")
            columns.append(name)
            params[f"p_{name}"] = _json_value(value)
        return columns, params

    @staticmethod
    def _column_placeholder(column: ColumnSpec, key: str) -> str:
        if column.type == "json":
            return f"CAST(:{key} AS jsonb)"
        if column.type == "uuid":
            return f"CAST(:{key} AS uuid)"
        if column.type == "date":
            return f"CAST(:{key} AS date)"
        if column.type == "datetime":
            return f"CAST(:{key} AS timestamptz)"
        return f":{key}"

    async def create(self, session: AsyncSession, data: dict[str, Any]) -> dict[str, Any]:
        columns, params = self._prepare_values(data, for_update=False)
        if not columns:
            raise BadRequestError("No se enviaron campos para crear el registro")

        column_names = ", ".join(qident(name) for name in columns)
        placeholders = ", ".join(
            self._column_placeholder(self.spec.column_map[name], f"p_{name}") for name in columns
        )
        sql = (
            f"INSERT INTO {qident(self.spec.name)} ({column_names}) "
            f"VALUES ({placeholders}) RETURNING {self._returning_columns()}"
        )
        row = (await session.execute(text(sql), params)).first()
        await session.commit()
        if row is None:  # pragma: no cover - RETURNING siempre devuelve fila
            raise BadRequestError("No se pudo crear el registro")
        return _row_to_dict(row)

    async def update(self, session: AsyncSession, pk: dict[str, Any], data: dict[str, Any]) -> dict[str, Any]:
        where_sql, pk_params = self._pk_where(pk)
        columns, params = self._prepare_values(data, for_update=True)
        if not columns:
            raise BadRequestError("No se enviaron campos para actualizar")

        assignments = [
            f"{qident(name)} = {self._column_placeholder(self.spec.column_map[name], f'p_{name}')}"
            for name in columns
        ]
        if "tmodifiedat" in self.spec.column_map and "tmodifiedat" not in columns:
            assignments.append(f'{qident("tmodifiedat")} = now()')

        sql = (
            f"UPDATE {qident(self.spec.name)} SET {', '.join(assignments)} "
            f"WHERE {where_sql} RETURNING {self._returning_columns()}"
        )
        row = (await session.execute(text(sql), {**params, **pk_params})).first()
        await session.commit()
        if row is None:
            raise NotFoundError(f"{self.spec.label} no encontrado")
        return _row_to_dict(row)

    async def delete(
        self,
        session: AsyncSession,
        pk: dict[str, Any],
        *,
        soft: bool = False,
    ) -> dict[str, Any]:
        where_sql, params = self._pk_where(pk)
        table = qident(self.spec.name)

        if soft and "bisactive" in self.spec.column_map:
            assignments = [f'{qident("bisactive")} = false']
            if "tmodifiedat" in self.spec.column_map:
                assignments.append(f'{qident("tmodifiedat")} = now()')
            sql = (
                f"UPDATE {table} SET {', '.join(assignments)} "
                f"WHERE {where_sql} RETURNING {self._returning_columns()}"
            )
        else:
            sql = (
                f"DELETE FROM {table} WHERE {where_sql} "
                f"RETURNING {self._returning_columns()}"
            )

        row = (await session.execute(text(sql), params)).first()
        await session.commit()
        if row is None:
            raise NotFoundError(f"{self.spec.label} no encontrado")
        return _row_to_dict(row)


class GenericService:
    """Fachada de dominio usada por los routers de cada modulo."""

    def __init__(self, spec: TableSpec):
        self.spec = spec
        self.repository = GenericRepository(spec)

    async def list(self, session: AsyncSession, **kwargs: Any) -> dict[str, Any]:
        return await self.repository.list(session, **kwargs)

    async def get(self, session: AsyncSession, pk: dict[str, Any], **kwargs: Any) -> dict[str, Any]:
        return await self.repository.get(session, pk, **kwargs)

    async def is_owned(
        self, session: AsyncSession, pk: dict[str, Any], owner_uid: str
    ) -> bool:
        return await self.repository.is_owned(session, pk, owner_uid)

    async def create(self, session: AsyncSession, data: dict[str, Any]) -> dict[str, Any]:
        return await self.repository.create(session, data)

    async def update(self, session: AsyncSession, pk: dict[str, Any], data: dict[str, Any]) -> dict[str, Any]:
        return await self.repository.update(session, pk, data)

    async def delete(self, session: AsyncSession, pk: dict[str, Any], *, soft: bool = False) -> dict[str, Any]:
        return await self.repository.delete(session, pk, soft=soft)
