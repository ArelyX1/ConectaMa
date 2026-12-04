"""Puente Python -> rust_services (Argon2id + AES-256-GCM).

El formato almacenado es:
  - csalt: 16 bytes aleatorios en hexadecimal (32 caracteres)
  - chashedpassword: [nonce(12) || ciphertext || tag(16)] en hexadecimal

La verificacion vuelve a derivar la llave con el salt y descifra el contenido.
"""

from __future__ import annotations

import logging
from functools import lru_cache

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _rust() -> object:
    try:
        import rust_services  # type: ignore

        logger.info("rust_services cargado: Argon2id + AES-256-GCM")
        return rust_services
    except Exception as exc:  # pragma: no cover - depende del build
        raise RuntimeError(
            "El modulo rust_services no esta compilado. "
            "Ejecuta: cd rust_services && maturin develop --release"
        ) from exc


def hash_password(plain_password: str) -> tuple[str, str]:
    """Devuelve (chashedpassword_hex, csalt_hex)."""
    encrypted, salt = _rust().register(plain_password)
    return bytes(encrypted).hex(), salt


def verify_password(encrypted_hex: str, salt: str, plain_password: str) -> bool:
    if not encrypted_hex or not salt:
        return False
    try:
        encrypted = bytes.fromhex(encrypted_hex)
    except ValueError:
        logger.warning("chashedpassword no es hexadecimal valido")
        return False
    try:
        return bool(_rust().ok_password(encrypted, salt, plain_password))
    except Exception:
        logger.exception("Error verificando contrasena")
        return False


def generate_recovery_code() -> str:
    return str(_rust().generate_recovery_code())


def rehash_password(plain_password: str) -> tuple[str, str]:
    return hash_password(plain_password)
