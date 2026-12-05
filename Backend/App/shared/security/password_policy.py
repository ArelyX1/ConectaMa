"""Limites de contrasena compartidos por los modulos de autenticacion.

`S02USER.chashedpassword` es varchar(256) y el cifrado de `rust_services`
produce 2 * (12 bytes de nonce + n bytes + 16 bytes de tag) caracteres hex.
Con n=100 el hash ocupa exactamente 256 caracteres; con mas, PostgreSQL
rechaza la insercion. El limite se aplica sobre los bytes UTF-8, no sobre los
caracteres, porque una contrasena con acentos o emojis ocupa mas de un byte.
"""

from __future__ import annotations

MAX_PASSWORD_LENGTH = 100
MIN_PASSWORD_LENGTH = 8


def ensure_password_fits_column(value: str) -> str:
    """Valida que el hash de la contrasena quepa en varchar(256)."""
    if len(value.encode("utf-8")) > MAX_PASSWORD_LENGTH:
        raise ValueError(
            f"La contrasena no puede superar {MAX_PASSWORD_LENGTH} bytes en UTF-8"
        )
    return value
