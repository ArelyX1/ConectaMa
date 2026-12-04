from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import ROLE_PERMISSION


async def _reload(session) -> None:
    await casbin_engine.reload(session)


router = build_crud_router(ROLE_PERMISSION, prefix="/role-permissions", after_change=_reload)
