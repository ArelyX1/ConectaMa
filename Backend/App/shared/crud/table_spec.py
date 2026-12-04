"""Descripcion declarativa de tablas y columnas.

El motor CRUD generico usa estos metadatos para construir SQL parametrizado,
modelos Pydantic y la documentacion OpenAPI. Ninguna consulta concatena
valores del usuario: solo se interpolan nombres de columnas que ya estan
declarados en el spec.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


PYTHON_TYPES: dict[str, type] = {
    "str": str,
    "int": int,
    "bool": bool,
    "float": float,
    "decimal": float,
    "uuid": str,
    "date": str,
    "datetime": str,
    "json": Any,
    "geometry": str,
}


@dataclass(frozen=True)
class ColumnSpec:
    name: str
    type: str
    nullable: bool = True
    has_default: bool = False
    max_length: int | None = None
    enum: tuple[str, ...] | None = None
    read_only: bool = False
    # Valores que el cliente nunca debe enviar (se generan en el servidor).
    server_generated: bool = False
    # Metadatos de listado.
    filterable: bool = False
    searchable: bool = False
    orderable: bool = True
    description: str | None = None
    example: Any | None = None

    @property
    def required_on_create(self) -> bool:
        return not self.nullable and not self.has_default and not self.server_generated

    @property
    def writable(self) -> bool:
        return not self.read_only and not self.server_generated


@dataclass(frozen=True)
class TableSpec:
    name: str
    columns: tuple[ColumnSpec, ...]
    primary_key: tuple[str, ...]
    label: str
    description: str = ""
    catalog: bool = False
    read_only: bool = False
    # Permisos por operacion. Si una lista tiene varios, basta con uno.
    view_permissions: tuple[str, ...] = ("CATALOG_VIEW",)
    create_permissions: tuple[str, ...] = ()
    update_permissions: tuple[str, ...] = ()
    delete_permissions: tuple[str, ...] = ()
    # Columnas de fecha para filtros from/to.
    date_filters: tuple[str, ...] = ()
    default_sort: tuple[str, str] = ("tcreatedat", "desc")

    @property
    def column_map(self) -> dict[str, ColumnSpec]:
        return {column.name: column for column in self.columns}

    def column(self, name: str) -> ColumnSpec:
        return self.column_map[name]

    @property
    def writable_columns(self) -> list[ColumnSpec]:
        return [column for column in self.columns if column.writable]

    @property
    def searchable_columns(self) -> list[ColumnSpec]:
        return [column for column in self.columns if column.searchable]

    @property
    def filterable_columns(self) -> list[ColumnSpec]:
        return [column for column in self.columns if column.filterable]

    @property
    def orderable_columns(self) -> list[ColumnSpec]:
        return [column for column in self.columns if column.orderable]


def col(
    name: str,
    type: str = "str",
    *,
    nullable: bool = True,
    has_default: bool = False,
    max_length: int | None = None,
    enum: tuple[str, ...] | None = None,
    read_only: bool = False,
    server_generated: bool = False,
    filterable: bool = False,
    searchable: bool = False,
    orderable: bool = True,
    description: str | None = None,
    example: Any | None = None,
) -> ColumnSpec:
    return ColumnSpec(
        name=name,
        type=type,
        nullable=nullable,
        has_default=has_default,
        max_length=max_length,
        enum=enum,
        read_only=read_only,
        server_generated=server_generated,
        filterable=filterable,
        searchable=searchable,
        orderable=orderable,
        description=description,
        example=example,
    )


def created_at() -> ColumnSpec:
    return col(
        "tcreatedat",
        "datetime",
        nullable=True,
        has_default=True,
        read_only=True,
        orderable=True,
        description="Fecha de creacion (generada por la base)",
    )


def modified_at() -> ColumnSpec:
    return col(
        "tmodifiedat",
        "datetime",
        nullable=True,
        has_default=True,
        description="Fecha de ultima modificacion (la asigna la aplicacion)",
    )


def uuid_pk(name: str) -> ColumnSpec:
    return col(
        name,
        "uuid",
        nullable=False,
        has_default=True,
        server_generated=True,
        orderable=True,
        description="Identificador UUID generado por la base",
    )


def serial_pk(name: str) -> ColumnSpec:
    return col(
        name,
        "int",
        nullable=False,
        has_default=True,
        server_generated=True,
        orderable=True,
        description="Identificador entero autoincremental",
    )


def active_flag() -> ColumnSpec:
    return col(
        "bisactive",
        "bool",
        nullable=True,
        has_default=True,
        filterable=True,
        description="Registro activo",
    )
