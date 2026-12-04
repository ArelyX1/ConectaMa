from shared.crud.router import build_crud_router
from shared.crud.specs import PAYMENT_METHOD

router = build_crud_router(PAYMENT_METHOD, prefix="/payment-methods", default_soft_delete=True)
