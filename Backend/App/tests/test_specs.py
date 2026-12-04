from shared.crud.schemas import create_model_for, update_model_for
from shared.crud.specs import ALL_SPECS


def test_all_specs_are_consistent():
    names = {spec.name for spec in ALL_SPECS}
    assert len(names) == len(ALL_SPECS) == 16
    for spec in ALL_SPECS:
        assert spec.primary_key
        for pk in spec.primary_key:
            assert pk in spec.column_map, f"{spec.name}: PK {pk} no declarada"
        assert spec.view_permissions, f"{spec.name}: sin permisos de lectura"


def test_dynamic_models_build():
    for spec in ALL_SPECS:
        create_model = create_model_for(spec.name)
        update_model = update_model_for(spec.name)
        assert create_model.model_json_schema()
        assert update_model.model_json_schema()


def test_update_model_fields_are_optional():
    model = update_model_for("S04REQUEST")
    for field in model.model_fields.values():
        assert field.is_required() is False
