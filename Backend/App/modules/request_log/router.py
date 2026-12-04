from shared.crud.router import build_crud_router
from shared.crud.specs import REQUEST_LOG

router = build_crud_router(REQUEST_LOG, prefix="/request-logs")
