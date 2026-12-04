from shared.crud.router import build_crud_router
from shared.crud.specs import PAYMENT

router = build_crud_router(PAYMENT, prefix="/payments")
