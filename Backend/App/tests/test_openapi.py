from gateway.app import app


EXPECTED_PATHS = {
    "/api/v1/auth/register",
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
    "/api/v1/auth/logout",
    "/api/v1/auth/me",
    "/api/v1/auth/verify",
    "/api/v1/auth/change-password",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/reset-password",
    "/api/v1/persons",
    "/api/v1/users",
    "/api/v1/boundaries",
    "/api/v1/roles",
    "/api/v1/permissions",
    "/api/v1/person-roles",
    "/api/v1/role-permissions",
    "/api/v1/requests",
    "/api/v1/request-offers",
    "/api/v1/request-logs",
    "/api/v1/payments",
    "/api/v1/payment-methods",
    "/api/v1/ratings",
    "/api/v1/rating-comments",
    "/api/v1/identification-types",
    "/api/v1/account-providers",
    "/api/v1/data/tables",
}


def test_openapi_contains_all_modules():
    schema = app.openapi()
    paths = set(schema["paths"])
    missing = EXPECTED_PATHS - paths
    assert not missing, f"Rutas faltantes: {missing}"


def test_health_endpoints_exist():
    paths = set(app.openapi()["paths"])
    assert "/health" in paths
    assert "/health/live" in paths
    assert "/health/ready" in paths
