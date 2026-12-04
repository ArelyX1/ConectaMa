"""Esquemas de entrada/salida del modulo de autenticacion."""

from __future__ import annotations

from datetime import date
from typing import Any

from pydantic import AliasChoices, BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    # Persona
    cname: str = Field(..., max_length=50)
    cmiddlename: str | None = Field(None, max_length=50)
    cmaternalsurname: str = Field(..., max_length=50)
    cpaternalsurname: str | None = Field(None, max_length=50)
    dbirthdate: date | None = None
    nididentificationtype: int
    cididentificationnumber: str = Field(..., max_length=20)
    nbirthplacegadm: int | None = None
    nresidenceplacegadm: int | None = None

    # Cuenta
    cusername: str = Field(..., max_length=20)
    cemail: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    nidaccountprovider: int | None = None
    cphotourl: str | None = None

    # Rol inicial (por defecto USER)
    role_name: str = "USER"


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    identifier: str = Field(
        ...,
        validation_alias=AliasChoices("identifier", "username", "email", "username_or_email"),
        description="Nombre de usuario o correo electronico",
        min_length=1,
        max_length=100,
    )
    password: str = Field(..., min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)


class LogoutRequest(BaseModel):
    refresh_token: str | None = None


class VerifyTokenRequest(BaseModel):
    token: str = Field(..., min_length=10)


class ForgotPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    email: EmailStr
    redirect_to: str | None = Field(
        None,
        description="URL del frontend a la que Supabase redirige con el token de recuperacion",
    )


class ResetPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    access_token: str = Field(
        ...,
        min_length=10,
        description="Access token temporal entregado por Supabase en el enlace del correo",
    )
    new_password: str = Field(..., min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)


class TokenPairResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    access_token_expires_at: str
    refresh_token_expires_at: str


class SessionResponse(TokenPairResponse):
    user: dict[str, Any]
    roles: list[str]
    permissions: list[str]


class VerifyResponse(BaseModel):
    valid: bool
    claims: dict[str, Any] | None = None
