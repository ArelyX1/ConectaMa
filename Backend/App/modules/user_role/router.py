from shared.casbin.engine import casbin_engine
from shared.crud.router import build_crud_router
from shared.crud.specs import PERSON_ROLE


async def _refresh(session) -> None:
    await casbin_engine.refresh(session)


router = build_crud_router(
    PERSON_ROLE,
    prefix="/person-roles",
    enable_update=False,
    after_change=_refresh,
)
