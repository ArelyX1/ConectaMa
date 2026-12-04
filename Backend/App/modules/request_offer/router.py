from shared.crud.router import build_crud_router
from shared.crud.specs import REQUEST_OFFER

router = build_crud_router(REQUEST_OFFER, prefix="/request-offers")
