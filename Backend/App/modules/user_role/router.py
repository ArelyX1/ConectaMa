from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import PERSON_ROLE


async def _reload(session) -> None:
    await casbin_engine.reload(session)


router = build_crud_router(PERSON_ROLE, prefix="/person-roles", after_change=_reload)
