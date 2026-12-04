"""Punto de entrada local.

En Kubernetes se recomienda ejecutar:
    uvicorn gateway.app:app --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import uvicorn

from shared.config import settings


def main() -> None:
    uvicorn.run(
        "gateway.app:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=not settings.is_production,
        log_level=settings.log_level.lower(),
    )


if __name__ == "__main__":
    main()
