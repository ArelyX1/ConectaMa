"""Motor Casbin RBAC respaldado por S02ROLE_PERMISSION / S02PERSON_ROLE.

Politicas:
  p, <rol>, <codigo_permiso>, access
  g, <uidperson>, <rol>

La comprobacion se hace con `enforce(uid, permiso, "access")`. Las politicas se
recargan periodicamente (TTL corto) y tambien mediante el endpoint de recarga,
de modo que los cambios de roles/permisos se reflejan sin reiniciar.
"""

from __future__ import annotations

import asyncio
import logging
import time
from pathlib import Path

import casbin
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from shared.security.valkey import valkey

logger = logging.getLogger(__name__)

MODEL_PATH = Path(__file__).with_name("model.conf")


class CasbinEngine:
    def __init__(self, ttl_seconds: int = 60) -> None:
        self._enforcer: casbin.Enforcer | None = None
        self._loaded_at = 0.0
        self._ttl = ttl_seconds
        self._lock = asyncio.Lock()

    async def ensure_loaded(self, session: AsyncSession, *, force: bool = False) -> None:
        if (
            not force
            and self._enforcer is not None
            and (time.monotonic() - self._loaded_at) < self._ttl
        ):
            return
        async with self._lock:
            if (
                not force
                and self._enforcer is not None
                and (time.monotonic() - self._loaded_at) < self._ttl
            ):
                return
            await self._load(session)

    async def _load(self, session: AsyncSession) -> None:
        enforcer = casbin.Enforcer(str(MODEL_PATH))

        policies = (
            await session.execute(
                text(
                    'SELECT r."cname" AS role, p."ccode" AS permission '
                    'FROM "S02ROLE_PERMISSION" rp '
                    'JOIN "S02ROLE" r ON r."nidrole" = rp."nidrole" '
                    'JOIN "S02PERMISSION" p ON p."nidpermission" = rp."nidpermission" '
                    'WHERE r."bisactive" = true AND p."bisactive" = true'
                )
            )
        ).all()
        for row in policies:
            enforcer.add_policy(row.role, row.permission, "access")

        groupings = (
            await session.execute(
                text(
                    'SELECT pr."uidperson"::text AS uidperson, r."cname" AS role '
                    'FROM "S02PERSON_ROLE" pr '
                    'JOIN "S02ROLE" r ON r."nidrole" = pr."nidrole" '
                    'WHERE r."bisactive" = true'
                )
            )
        ).all()
        for row in groupings:
            enforcer.add_grouping_policy(row.uidperson, row.role)

        self._enforcer = enforcer
        self._loaded_at = time.monotonic()
        logger.info(
            "Casbin recargado: %s permisos de rol, %s asignaciones de rol",
            len(policies),
            len(groupings),
        )

    async def reload(self, session: AsyncSession) -> None:
        await self.ensure_loaded(session, force=True)

    async def refresh(self, session: AsyncSession) -> None:
        """Recarga politicas y descarta la cache de permisos por usuario.

        `reload` solo actualiza el enforcer; las respuestas de /auth/me y
        /auth/login leen `auth:permissions:{uid}` desde Valkey, por lo que sin
        este borrado seguian mostrando permisos viejos hasta 15 minutos.
        """
        await self.reload(session)
        await valkey.delete_prefix("auth:permissions:")

    async def enforce(self, session: AsyncSession, user_id: str, permission: str) -> bool:
        await self.ensure_loaded(session)
        if self._enforcer is None:
            return False
        try:
            return bool(self._enforcer.enforce(str(user_id), permission, "access"))
        except Exception:
            logger.exception("Casbin enforce fallo")
            return False

    async def permissions_for(self, session: AsyncSession, user_id: str) -> list[str]:
        await self.ensure_loaded(session)
        if self._enforcer is None:
            return []
        roles = [str(role) for role in self._enforcer.get_roles_for_user(str(user_id))]
        permissions: set[str] = set()
        for role in roles:
            for policy in self._enforcer.get_filtered_policy(0, role):
                if len(policy) >= 2:
                    permissions.add(policy[1])
        return sorted(permissions)


casbin_engine = CasbinEngine()
