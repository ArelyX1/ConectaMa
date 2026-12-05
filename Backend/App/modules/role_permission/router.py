from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import ROLE_PERMISSION


async def _refresh(session) -> None:
    await casbin_engine.refresh(session)


router = build_crud_router(
    ROLE_PERMISSION,
    prefix="/role-permissions",
    # Tabla puente pura: solo tiene columnas de la llave primaria, no hay nada
    # que actualizar (PATCH siempre respondia 400). Se recrea con POST/DELETE.
    enable_update=False,
    after_change=_refresh,
)
