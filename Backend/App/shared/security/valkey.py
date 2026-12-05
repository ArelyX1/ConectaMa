"""Cliente Valkey (compatible con Redis) para sesiones y cache.

La URL se resuelve desde variables de entorno, por lo que el mismo codigo
funciona con `localhost` en desarrollo y con un Service de Kubernetes en
produccion (VALKEY_HOST=valkey-service, VALKEY_PORT=6379, ...).

Si Valkey no esta disponible se usa un almacen en memoria como respaldo para
desarrollo. En produccion debe estar disponible: la revocacion de tokens entre
replicas depende de el.
"""

from __future__ import annotations

import asyncio
import json
import logging
import time
from typing import Any

import redis.asyncio as redis

from shared.config import settings

logger = logging.getLogger(__name__)


class _MemoryStore:
    def __init__(self) -> None:
        self._data: dict[str, tuple[str, float | None]] = {}
        self._lock = asyncio.Lock()

    def _purge(self) -> None:
        now = time.monotonic()
        for key, (_, expires_at) in list(self._data.items()):
            if expires_at is not None and expires_at <= now:
                self._data.pop(key, None)

    async def get(self, key: str) -> str | None:
        async with self._lock:
            self._purge()
            item = self._data.get(key)
            return item[0] if item else None

    async def set(self, key: str, value: str, ex: int | None = None) -> None:
        async with self._lock:
            expires_at = time.monotonic() + ex if ex else None
            self._data[key] = (value, expires_at)

    async def delete(self, *keys: str) -> None:
        async with self._lock:
            for key in keys:
                self._data.pop(key, None)

    async def incr(self, key: str) -> int:
        async with self._lock:
            self._purge()
            item = self._data.get(key)
            value = int(item[0]) + 1 if item else 1
            expires_at = item[1] if item else None
            self._data[key] = (str(value), expires_at)
            return value

    async def expire(self, key: str, seconds: int) -> None:
        async with self._lock:
            item = self._data.get(key)
            if item:
                self._data[key] = (item[0], time.monotonic() + seconds)

    async def keys(self, pattern: str) -> list[str]:
        import fnmatch

        async with self._lock:
            self._purge()
            return [key for key in self._data if fnmatch.fnmatch(key, pattern)]


class ValkeyClient:
    def __init__(self) -> None:
        self._client: redis.Redis | None = None
        self._memory = _MemoryStore()
        self._using_memory = False
        self._lock = asyncio.Lock()

    @property
    def using_memory(self) -> bool:
        return self._using_memory

    async def connect(self) -> bool:
        async with self._lock:
            if self._client is not None:
                return not self._using_memory
            try:
                client = redis.from_url(
                    settings.valkey_url_resolved,
                    encoding="utf-8",
                    decode_responses=True,
                    socket_connect_timeout=3,
                    socket_timeout=3,
                    health_check_interval=30,
                )
                await client.ping()
                self._client = client
                self._using_memory = False
                logger.info("Valkey conectado en %s:%s", settings.valkey_host, settings.valkey_port)
                return True
            except Exception as exc:
                self._using_memory = True
                logger.warning(
                    "Valkey no disponible (%s). Usando almacen en memoria (solo desarrollo).",
                    exc,
                )
                return False

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None

    def _redis(self) -> redis.Redis:
        if self._client is None:
            raise RuntimeError("Valkey no inicializado")
        return self._client

    async def get(self, key: str) -> str | None:
        if self._client is None or self._using_memory:
            return await self._memory.get(key)
        try:
            return await self._redis().get(key)
        except Exception as exc:
            logger.warning("Valkey GET fallo: %s", exc)
            return await self._memory.get(key)

    async def setex(self, key: str, seconds: int, value: str) -> None:
        if self._client is None or self._using_memory:
            await self._memory.set(key, value, ex=seconds)
            return
        try:
            await self._redis().setex(key, seconds, value)
        except Exception as exc:
            logger.warning("Valkey SETEX fallo: %s", exc)
            await self._memory.set(key, value, ex=seconds)

    async def delete(self, *keys: str) -> None:
        if self._client is None or self._using_memory:
            await self._memory.delete(*keys)
            return
        try:
            await self._redis().delete(*keys)
        except Exception as exc:
            logger.warning("Valkey DEL fallo: %s", exc)
            await self._memory.delete(*keys)

    async def delete_prefix(self, prefix: str) -> int:
        """Borra todas las claves que empiezan con `prefix` (memoria y Valkey)."""
        pattern = f"{prefix}*"
        memory_keys = await self._memory.keys(pattern)
        removed = 0
        if memory_keys:
            await self._memory.delete(*memory_keys)
            removed += len(memory_keys)
        if self._client is not None and not self._using_memory:
            try:
                keys = [key async for key in self._redis().scan_iter(match=pattern)]
                if keys:
                    removed += int(await self._redis().delete(*keys))
            except Exception as exc:
                logger.warning("Valkey SCAN/DEL por prefijo fallo: %s", exc)
        return removed

    async def incr(self, key: str) -> int:
        if self._client is None or self._using_memory:
            return await self._memory.incr(key)
        try:
            return int(await self._redis().incr(key))
        except Exception as exc:
            logger.warning("Valkey INCR fallo: %s", exc)
            return await self._memory.incr(key)

    async def expire(self, key: str, seconds: int) -> None:
        if self._client is None or self._using_memory:
            await self._memory.expire(key, seconds)
            return
        try:
            await self._redis().expire(key, seconds)
        except Exception as exc:
            logger.warning("Valkey EXPIRE fallo: %s", exc)
            await self._memory.expire(key, seconds)

    async def ping(self) -> bool:
        if self._client is None or self._using_memory:
            return not self._using_memory
        try:
            return bool(await self._redis().ping())
        except Exception:
            return False

    async def get_json(self, key: str) -> Any | None:
        raw = await self.get(key)
        if raw is None:
            return None
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return None

    async def set_json(self, key: str, value: Any, seconds: int) -> None:
        await self.setex(key, seconds, json.dumps(value, default=str))


valkey = ValkeyClient()
