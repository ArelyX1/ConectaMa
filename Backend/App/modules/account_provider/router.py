from shared.crud.router import build_crud_router
from shared.crud.specs import ACCOUNT_PROVIDER

router = build_crud_router(ACCOUNT_PROVIDER, prefix="/account-providers")
