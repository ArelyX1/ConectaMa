from shared.security import rust_crypto


def test_password_roundtrip():
    encrypted, salt = rust_crypto.hash_password("SuperSecreta123")
    assert isinstance(encrypted, str)
    assert isinstance(salt, str)
    assert len(salt) == 32
    assert rust_crypto.verify_password(encrypted, salt, "SuperSecreta123") is True
    assert rust_crypto.verify_password(encrypted, salt, "otra") is False


def test_recovery_code_is_six_digits():
    code = rust_crypto.generate_recovery_code()
    assert len(code) == 6
    assert code.isdigit()


def test_verify_invalid_hex():
    assert rust_crypto.verify_password("zz", "abc", "x") is False
