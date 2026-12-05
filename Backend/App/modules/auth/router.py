"""Endpoints HTTP del modulo de autenticacion."""

from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from modules.auth.schemas import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    SessionResponse,
    VerifyResponse,
    VerifyTokenRequest,
)
from modules.auth.service import auth_service
from shared.database import get_db
from shared.deps import get_current_claims

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/register",
    response_model=SessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar persona + usuario",
    description=(
        "Crea primero S02PERSON y luego S02USER con el mismo UUID, asigna siempre "
        "el rol por defecto configurado (DEFAULT_ROLE_NAME, normalmente USER) e "
        "ignora cualquier rol enviado por el cliente. Devuelve tokens de sesion."
    ),
)
async def register(payload: RegisterRequest, session: AsyncSession = Depends(get_db)):
    return await auth_service.register(session, payload)


@router.post(
    "/login",
    response_model=SessionResponse,
    summary="Iniciar sesion",
    description="Acepta nombre de usuario o correo electronico + contrasena.",
)
async def login(payload: LoginRequest, session: AsyncSession = Depends(get_db)):
    return await auth_service.login(session, payload)


@router.post(
    "/refresh",
    response_model=SessionResponse,
    summary="Refrescar tokens",
    description="Rota el refresh token (el anterior queda revocado).",
)
async def refresh(payload: RefreshRequest, session: AsyncSession = Depends(get_db)):
    return await auth_service.refresh(session, payload.refresh_token)


@router.post("/logout", summary="Cerrar sesion y revocar tokens")
async def logout(
    payload: LogoutRequest | None = None,
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_db),
):
    return await auth_service.logout(session, claims, payload.refresh_token if payload else None)


@router.get("/me", summary="Perfil, roles y permisos del usuario autenticado")
async def me(
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_db),
):
    return await auth_service.me(session, str(claims["sub"]))


@router.post(
    "/change-password",
    summary="Cambiar la contrasena del usuario autenticado",
    description=(
        "Con GoTrue la contrasena se actualiza en el proveedor y se mantiene el hash "
        "local de S02USER para compatibilidad."
    ),
)
async def change_password(
    payload: ChangePasswordRequest,
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_db),
):
    return await auth_service.change_password(session, claims, payload)


@router.post(
    "/forgot-password",
    summary="Solicitar recuperacion de contrasena por correo",
    description=(
        "Usa el endpoint /recover de GoTrue (self-hosted). GoTrue envia el correo con "
        "SMTP propio. La respuesta es generica para no revelar si el correo existe."
    ),
)
async def forgot_password(
    payload: ForgotPasswordRequest,
    session: AsyncSession = Depends(get_db),
):
    return await auth_service.forgot_password(session, payload)


@router.post(
    "/reset-password",
    summary="Restablecer contrasena con el token de GoTrue",
    description=(
        "El frontend recibe un access token temporal en el enlace del correo y lo envia "
        "junto con la nueva contrasena."
    ),
)
async def reset_password(
    payload: ResetPasswordRequest,
    session: AsyncSession = Depends(get_db),
):
    return await auth_service.reset_password(session, payload)


@router.post(
    "/verify",
    response_model=VerifyResponse,
    summary="Verificar un access token",
    description="Devuelve si el token es valido y no fue revocado, junto con sus claims.",
)
async def verify(payload: VerifyTokenRequest):
    return await auth_service.verify(payload.token)
