import pytest
from pydantic import ValidationError

from modules.auth.schemas import (
    ChangePasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
)
from modules.user.schemas import UserCreateRequest

PASSWORD_101 = "a" * 101


def _register_payload(password: str) -> dict:
    return {
        "cname": "Ana",
        "cmaternalsurname": "Perez",
        "nididentificationtype": 1,
        "cididentificationnumber": "12345678",
        "cusername": "ana",
        "cemail": "ana@example.com",
        "password": password,
    }


def test_register_rejects_password_that_does_not_fit_hash_column():
    # 101 caracteres -> 258 hex > varchar(256) de chashedpassword.
    with pytest.raises(ValidationError):
        RegisterRequest(**_register_payload(PASSWORD_101))


def test_register_accepts_100_character_password():
    model = RegisterRequest(**_register_payload("a" * 100))
    assert len(model.password) == 100


def test_register_rejects_multibyte_password_over_byte_limit():
    # 51 caracteres 'ñ' = 102 bytes UTF-8, aunque max_length (caracteres) lo
    # permitiria. El hash resultante no cabria en varchar(256).
    with pytest.raises(ValidationError):
        RegisterRequest(**_register_payload("ñ" * 51))


def test_register_accepts_multibyte_password_within_byte_limit():
    model = RegisterRequest(**_register_payload("ñ" * 50))
    assert len(model.password) == 50


def test_other_password_schemas_use_same_limit():
    for factory in (
        lambda: LoginRequest(identifier="ana", password=PASSWORD_101),
        lambda: ChangePasswordRequest(
            current_password="actual", new_password=PASSWORD_101
        ),
        lambda: ResetPasswordRequest(
            access_token="token-de-prueba", new_password=PASSWORD_101
        ),
        lambda: UserCreateRequest(
            uiduser="00000000-0000-0000-0000-000000000000",
            cusername="ana",
            cemail="ana@example.com",
            password=PASSWORD_101,
        ),
    ):
        with pytest.raises(ValidationError):
            factory()
