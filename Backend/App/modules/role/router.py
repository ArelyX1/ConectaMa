from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import ROLE


async def _refresh(session) -> None:
    await casbin_engine.refresh(session)


router = build_crud_router(ROLE, prefix="/roles", after_change=_refresh)
