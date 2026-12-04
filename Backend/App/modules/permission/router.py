from shared.crud.router import build_crud_router
from shared.crud.specs import PERMISSION

router = build_crud_router(PERMISSION, prefix="/permissions")
