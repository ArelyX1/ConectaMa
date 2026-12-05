"""Pruebas de las protecciones del CRUD generico."""

from shared.crud.repository import GenericRepository
from shared.crud.router import _is_own_scope, _sanitize_own_update
from shared.crud.schemas import update_model_for
from shared.crud.specs import (
    PAYMENT,
    PERSON,
    RATING,
    RATING_COMMENT,
    REQUEST,
    REQUEST_LOG,
    REQUEST_OFFER,
    USER,
)


def test_password_hash_columns_never_leave_the_api():
    columns = GenericRepository(USER)._select_columns()
    assert '"chashedpassword"' not in columns
    assert '"csalt"' not in columns
    assert '"uiduser"' in columns


def test_returning_columns_exclude_sensitive_and_geometry():
    columns = GenericRepository(USER)._returning_columns()
    assert "chashedpassword" not in columns
    assert "csalt" not in columns
    assert "uiduser" in columns


def test_own_scoped_tables_declare_owner_rules():
    for spec in (
        USER,
        PERSON,
        PAYMENT,
        REQUEST,
        REQUEST_LOG,
        REQUEST_OFFER,
        RATING,
        RATING_COMMENT,
    ):
        assert spec.owner_where, f"{spec.name}: sin regla de propiedad"
        assert spec.own_permissions, f"{spec.name}: sin permisos propios"


def test_owner_filter_is_added_to_list_queries():
    clauses, params = GenericRepository(REQUEST)._build_where(owner_uid="uid-1")
    assert params["owner_uid"] == "uid-1"
    assert any('"uiduser" = CAST(:owner_uid AS uuid)' in clause for clause in clauses)


def test_owner_filter_not_added_without_owner_uid():
    clauses, params = GenericRepository(REQUEST)._build_where()
    assert "owner_uid" not in params
    assert not any("owner_uid" in clause for clause in clauses)


def test_own_scope_detection_uses_matched_permission():
    assert _is_own_scope(REQUEST, {"_matched_permission": "REQUEST_EDIT_OWN"})
    assert not _is_own_scope(REQUEST, {"_matched_permission": "REQUEST_EDIT_ANY"})


def test_own_update_cannot_reassign_owner_or_admin_fields():
    cleaned = _sanitize_own_update(
        REQUEST,
        {"cname": "Nuevo", "uiduser": "otro-usuario", "cdescription": "x"},
    )
    assert cleaned == {"cname": "Nuevo", "cdescription": "x"}

    user_cleaned = _sanitize_own_update(
        USER, {"cusername": "ana", "bemailverified": True, "cemail": "x@y.com"}
    )
    # bemailverified y cemail son solo para administradores.
    assert user_cleaned == {"cusername": "ana"}


def test_pk_parameters_are_cast_to_uuid():
    where_sql, params = GenericRepository(PERSON)._pk_where(
        {"uidperson": "00000000-0000-0000-0000-000000000000"}
    )
    assert "CAST(:pk_uidperson AS uuid)" in where_sql
    assert "pk_uidperson" in params


def test_user_email_and_status_are_not_editable_by_generic_patch():
    fields = update_model_for(USER.name).model_fields
    assert "cemail" not in fields
    assert "chashedpassword" not in fields
    # bisactive sigue existiendo para administradores, pero el router lo
    # descarta cuando el permiso es *_OWN (ver test de active_flag).
    assert "cusername" in fields
    assert "cphotourl" in fields


def test_owner_can_view_own_person():
    assert "PROFILE_VIEW_OWN" in PERSON.view_permissions
    assert _is_own_scope(PERSON, {"_matched_permission": "PROFILE_VIEW_OWN"})


def test_active_flag_cannot_be_changed_with_own_scope():
    cleaned = _sanitize_own_update(REQUEST, {"cname": "x", "bisactive": False})
    assert cleaned == {"cname": "x"}
