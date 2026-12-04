"""Modelos Pydantic generados a partir del registro de tablas."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from functools import lru_cache
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, create_model

from shared.crud.table_spec import ColumnSpec, TableSpec
from shared.crud.specs import SPECS_BY_NAME


def _annotation(column: ColumnSpec, *, for_update: bool) -> Any:
    if column.enum:
        base: Any = Literal[column.enum]
    else:
        base = {
            "str": str,
            "int": int,
            "bool": bool,
            "float": float,
            "decimal": Decimal,
            "uuid": UUID,
            "date": date,
            "datetime": datetime,
            "json": Any,
            "geometry": str,
        }.get(column.type, Any)

    if for_update or column.nullable or column.has_default:
        return base | None
    return base


def _field(column: ColumnSpec, *, for_update: bool) -> tuple[Any, Any]:
    annotation = _annotation(column, for_update=for_update)
    constraints: dict[str, Any] = {}
    if column.max_length and (column.type == "str"):
        constraints["max_length"] = column.max_length
    if column.name == "nscore":
        constraints["ge"] = 1
        constraints["le"] = 5
    if column.name in {"nminlength", "nmaxlength", "nplatformfee", "nreceiveramount", "ngatewayfee"}:
        constraints["ge"] = 0
    if column.name in {"ntotalamount", "nprice", "nproposedprice", "nagreedprice"}:
        constraints["ge"] = 0

    required = column.required_on_create and not for_update
    default = ... if required else None
    return annotation, Field(default, description=column.description, json_schema_extra={"example": column.example} if column.example is not None else None, **constraints)


def _build(spec: TableSpec, *, for_update: bool, suffix: str) -> type[BaseModel]:
    fields: dict[str, tuple[Any, Any]] = {}
    for column in spec.columns:
        if not column.writable:
            continue
        if column.type == "geometry":
            continue
        fields[column.name] = _field(column, for_update=for_update)
    name = "".join(part.capitalize() for part in spec.name.lower().split("_")) + suffix
    return create_model(
        name,
        __config__=ConfigDict(extra="forbid", str_strip_whitespace=True),
        **fields,
    )


@lru_cache(maxsize=None)
def create_model_for(table_name: str) -> type[BaseModel]:
    spec = SPECS_BY_NAME[table_name]
    return _build(spec, for_update=False, suffix="Create")


@lru_cache(maxsize=None)
def update_model_for(table_name: str) -> type[BaseModel]:
    spec = SPECS_BY_NAME[table_name]
    return _build(spec, for_update=True, suffix="Update")
