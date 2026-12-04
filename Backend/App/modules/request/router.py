from shared.crud.router import build_crud_router
from shared.crud.specs import REQUEST

router = build_crud_router(REQUEST, prefix="/requests", default_soft_delete=True)
