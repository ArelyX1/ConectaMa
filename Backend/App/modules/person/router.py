from shared.crud.router import build_crud_router
from shared.crud.specs import PERSON

router = build_crud_router(PERSON, prefix="/persons", default_soft_delete=True)
