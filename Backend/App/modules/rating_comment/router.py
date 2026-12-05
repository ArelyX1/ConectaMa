"""Comentarios de calificacion.

Ademas del CRUD generico, al crear se valida que la calificacion referenciada
pertenezca al usuario (evaluador o evaluado). Sin esta comprobacion cualquier
usuario con RATING_COMMENT_CREATE podia comentar calificaciones ajenas.
"""

from __future__ import annotations

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from shared.crud.repository import GenericService
from shared.crud.router import build_crud_router
from shared.crud.specs import RATING, RATING_COMMENT
from shared.errors import BadRequestError, NotFoundError


async def _ensure_own_rating(
    session: AsyncSession, claims: dict, data: dict[str, Any]
) -> dict[str, Any]:
    rating_id = data.get("uidrating")
    if rating_id is None:
        raise BadRequestError("El campo 'uidrating' es obligatorio")
    rating_service = GenericService(RATING)
    if not await rating_service.is_owned(
        session, {"uidrating": rating_id}, str(claims["sub"])
    ):
        raise NotFoundError("Calificacion no encontrada")
    return data


router = build_crud_router(
    RATING_COMMENT, prefix="/rating-comments", before_create=_ensure_own_rating
)
