from shared.crud.router import build_crud_router
from shared.crud.specs import RATING

router = build_crud_router(RATING, prefix="/ratings")
