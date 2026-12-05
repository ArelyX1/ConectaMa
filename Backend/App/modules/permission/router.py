from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import PERMISSION


async def _refresh(session) -> None:
    # Borrar un permiso puede borrar en cascada filas de S02ROLE_PERMISSION,
    # por eso tambien se recarga Casbin al crear/actualizar/eliminar.
    await casbin_engine.refresh(session)


router = build_crud_router(PERMISSION, prefix="/permissions", after_change=_refresh)
