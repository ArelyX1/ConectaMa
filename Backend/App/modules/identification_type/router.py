from shared.crud.router import build_crud_router
from shared.crud.specs import IDENTIFICATION_TYPE

router = build_crud_router(IDENTIFICATION_TYPE, prefix="/identification-types")
