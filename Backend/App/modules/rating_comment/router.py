from shared.crud.router import build_crud_router
from shared.crud.specs import RATING_COMMENT

router = build_crud_router(RATING_COMMENT, prefix="/rating-comments")
