"""Esquemas del modulo de usuarios (creacion administrativa con contrasena)."""

from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from shared.security.password_policy import (
    MAX_PASSWORD_LENGTH,
    ensure_password_fits_column,
)


class UserCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    uiduser: UUID = Field(..., description="UUID de la persona existente (S02PERSON.uidperson)")
    cusername: str = Field(..., max_length=20)
    cemail: EmailStr
    password: str = Field(..., min_length=8, max_length=MAX_PASSWORD_LENGTH)
    nidaccountprovider: int | None = None
    cphotourl: str | None = None
    bemailverified: bool = False
    role_names: list[str] = Field(default_factory=list)

    @field_validator("password")
    @classmethod
    def _password_bytes(cls, value: str) -> str:
        return ensure_password_fits_column(value)
