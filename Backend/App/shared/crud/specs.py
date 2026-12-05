"""Registro de todas las tablas de negocio de la base `conectama`.

Cada tabla declara sus columnas, su llave primaria, que campos se pueden
filtrar/buscar/ordenar y que permisos (codigos de S02PERMISSION) protegen cada
operacion. Los nombres son case-sensitive tal como existen en PostgreSQL.
"""

from __future__ import annotations

from shared.crud.table_spec import (
    TableSpec,
    active_flag,
    col,
    created_at,
    modified_at,
    serial_pk,
    uuid_pk,
)

PAYMENT_STATUS = ("PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED", "REFUNDED")
REQUEST_STATUS = ("PENDIENTE", "ACEPTADO", "CANCELADO", "TERMINADO", "EN DISPUTA")
OFFER_STATUS = ("PENDIENTE", "ACEPTADO", "RECHAZADO", "CANCELADO")
PAYMENT_TYPES = ("CASH", "BANK", "GATEWAY", "E-WALLET")


ACCOUNT_PROVIDER = TableSpec(
    name="S01ACCOUNT_PROVIDER",
    label="Proveedor de cuenta",
    description="Catalogo de proveedores de autenticacion (LOCAL, GOOGLE, etc.).",
    catalog=True,
    primary_key=("nidaccountprovider",),
    columns=(
        serial_pk("nidaccountprovider"),
        col("cname", nullable=False, max_length=50, searchable=True, filterable=True),
        active_flag(),
    ),
    view_permissions=("ACCOUNT_PROVIDER_VIEW", "CATALOG_VIEW"),
    create_permissions=("ACCOUNT_PROVIDER_CREATE",),
    update_permissions=("ACCOUNT_PROVIDER_UPDATE",),
    delete_permissions=("ACCOUNT_PROVIDER_DEACTIVATE",),
    default_sort=("nidaccountprovider", "asc"),
)


BOUNDARIE = TableSpec(
    name="S01BOUNDARIE",
    label="Frontera GADM",
    description="Divisiones administrativas GADM (niveles 0 a 5) con geometria PostGIS. Solo lectura.",
    read_only=True,
    catalog=True,
    primary_key=("nuidgadm",),
    columns=(
        col("nuidgadm", "int", nullable=False, orderable=True),
        col("cgid0", max_length=5, searchable=True, filterable=True),
        col("cname0", max_length=100, searchable=True, filterable=True),
        col("cvarname0", max_length=150, searchable=True),
        col("cgid1", max_length=20, searchable=True, filterable=True),
        col("cname1", max_length=100, searchable=True, filterable=True),
        col("cvarname1", searchable=True),
        col("cnlname1", max_length=150, searchable=True),
        col("ciso1", max_length=20, filterable=True),
        col("chasc1", max_length=20),
        col("ccc1", max_length=20),
        col("ctype1", max_length=50, filterable=True),
        col("cengtype1", max_length=50),
        col("cvalidfr1", max_length=20),
        col("cgid2", max_length=20, searchable=True, filterable=True),
        col("cname2", max_length=100, searchable=True, filterable=True),
        col("cvarname2", searchable=True),
        col("cnlname2", max_length=150, searchable=True),
        col("chasc2", max_length=20),
        col("ccc2", max_length=20),
        col("ctype2", max_length=50, filterable=True),
        col("cengtype2", max_length=50),
        col("cvalidfr2", max_length=20),
        col("cgid3", max_length=20, searchable=True, filterable=True),
        col("cname3", max_length=100, searchable=True, filterable=True),
        col("cvarname3", searchable=True),
        col("cnlname3", max_length=150, searchable=True),
        col("chasc3", max_length=20),
        col("ccc3", max_length=20),
        col("ctype3", max_length=50, filterable=True),
        col("cengtype3", max_length=50),
        col("cvalidfr3", max_length=20),
        col("cgid4", max_length=20, searchable=True, filterable=True),
        col("cname4", max_length=100, searchable=True, filterable=True),
        col("ctype4", max_length=50, filterable=True),
        col("cengtype4", max_length=50),
        col("cgid5", max_length=20, searchable=True, filterable=True),
        col("cname5", max_length=100, searchable=True, filterable=True),
        col("ctype5", max_length=50, filterable=True),
        col("cengtype5", max_length=50),
        col("csovereign", max_length=100, searchable=True),
        col("cgovernedby", max_length=100, searchable=True),
        col("cdisputedby", searchable=True),
        col("cregion", max_length=100, searchable=True, filterable=True),
        col("ccontinent", max_length=50, searchable=True, filterable=True),
        col("ccountry", max_length=100, searchable=True, filterable=True),
        col("nshapelength", "float", orderable=False),
        col("nshapearea", "float", orderable=False),
        col("ggeom", "geometry", orderable=False),
    ),
    view_permissions=("BOUNDARIE_VIEW", "CATALOG_VIEW"),
    default_sort=("nuidgadm", "asc"),
)


IDENTIFICATION_TYPE = TableSpec(
    name="S01IDENTIFICATION_TYPE",
    label="Tipo de documento",
    description="Catalogo de documentos de identidad por pais.",
    catalog=True,
    primary_key=("nididentificationtype",),
    columns=(
        serial_pk("nididentificationtype"),
        col("ccountryiso", nullable=False, max_length=3, filterable=True, searchable=True, example="PE"),
        col("ccode", max_length=5, filterable=True, searchable=True),
        col("cname", nullable=False, max_length=100, searchable=True, filterable=True),
        col("nminlength", "int", nullable=False, has_default=True, filterable=True),
        col("nmaxlength", "int", filterable=True),
        col("bisnumeric", "bool", nullable=True, has_default=True, filterable=True),
        col("cregex", max_length=100),
        active_flag(),
        created_at(),
    ),
    view_permissions=("DOCUMENT_TYPE_VIEW", "CATALOG_VIEW"),
    create_permissions=("DOCUMENT_TYPE_CREATE",),
    update_permissions=("DOCUMENT_TYPE_UPDATE",),
    delete_permissions=("DOCUMENT_TYPE_DEACTIVATE",),
    date_filters=("tcreatedat",),
    default_sort=("nididentificationtype", "asc"),
)


PERMISSION = TableSpec(
    name="S02PERMISSION",
    label="Permiso",
    description="Catalogo de permisos del sistema.",
    catalog=True,
    primary_key=("nidpermission",),
    columns=(
        serial_pk("nidpermission"),
        col("ccode", nullable=False, max_length=50, searchable=True, filterable=True),
        col("cname", nullable=False, max_length=100, searchable=True, filterable=True),
        col("cdescription"),
        col("cmodule", max_length=50, searchable=True, filterable=True),
        active_flag(),
        created_at(),
    ),
    view_permissions=("ADMIN_ROLES_VIEW", "CATALOG_VIEW"),
    create_permissions=("ADMIN_ROLES_MANAGE",),
    update_permissions=("ADMIN_ROLES_MANAGE",),
    delete_permissions=("ADMIN_ROLES_MANAGE",),
    date_filters=("tcreatedat",),
    default_sort=("ccode", "asc"),
)


PERSON = TableSpec(
    name="S02PERSON",
    label="Persona",
    description="Personas naturales registradas en el sistema.",
    primary_key=("uidperson",),
    columns=(
        uuid_pk("uidperson"),
        col("cname", nullable=False, max_length=50, searchable=True, filterable=True),
        col("cmiddlename", max_length=50, searchable=True),
        col("cmaternalsurname", nullable=False, max_length=50, searchable=True),
        col("cpaternalsurname", max_length=50, searchable=True),
        col("dbirthdate", "date", filterable=True, orderable=True),
        col("nididentificationtype", "int", nullable=False, filterable=True),
        col("cididentificationnumber", nullable=False, max_length=20, searchable=True, filterable=True),
        created_at(),
        modified_at(),
        col("nbirthplacegadm", "int", filterable=True),
        col("nresidenceplacegadm", "int", filterable=True),
        active_flag(),
    ),
    view_permissions=("PERSON_VIEW", "PROFILE_VIEW_ANY", "ADMIN_USERS_VIEW", "PROFILE_VIEW_OWN"),
    create_permissions=("PERSON_CREATE", "USER_ACCOUNT_CREATE"),
    update_permissions=("PERSON_UPDATE", "ADMIN_USERS_MANAGE", "PROFILE_EDIT_OWN"),
    delete_permissions=("PERSON_UPDATE", "ADMIN_USERS_MANAGE"),
    date_filters=("tcreatedat", "tmodifiedat"),
    default_sort=("tcreatedat", "desc"),
    owner_where=('"uidperson" = CAST(:owner_uid AS uuid)',),
    own_permissions=("PROFILE_VIEW_OWN", "PROFILE_EDIT_OWN"),
)


PERSON_ROLE = TableSpec(
    name="S02PERSON_ROLE",
    label="Rol de persona",
    description="Tabla puente persona-rol.",
    primary_key=("nidrole", "uidperson"),
    columns=(
        col("nidrole", "int", nullable=False, filterable=True),
        col("uidperson", "uuid", nullable=False, filterable=True),
        created_at(),
    ),
    view_permissions=("ADMIN_USERS_VIEW", "ADMIN_ROLES_VIEW"),
    create_permissions=("USER_ROLE_ASSIGN",),
    update_permissions=("USER_ROLE_ASSIGN",),
    delete_permissions=("USER_ROLE_REMOVE",),
    date_filters=("tcreatedat",),
    default_sort=("tcreatedat", "desc"),
)


ROLE = TableSpec(
    name="S02ROLE",
    label="Rol",
    description="Catalogo de roles.",
    catalog=True,
    primary_key=("nidrole",),
    columns=(
        serial_pk("nidrole"),
        col("cname", nullable=False, max_length=50, searchable=True, filterable=True),
        col("cdescription"),
        col("bissystemrole", "bool", nullable=True, has_default=True, filterable=True),
        active_flag(),
        created_at(),
    ),
    view_permissions=("ADMIN_ROLES_VIEW", "CATALOG_VIEW"),
    create_permissions=("ADMIN_ROLES_MANAGE",),
    update_permissions=("ADMIN_ROLES_MANAGE",),
    delete_permissions=("ADMIN_ROLES_MANAGE",),
    date_filters=("tcreatedat",),
    default_sort=("nidrole", "asc"),
)


ROLE_PERMISSION = TableSpec(
    name="S02ROLE_PERMISSION",
    label="Permiso de rol",
    description="Tabla puente rol-permiso.",
    primary_key=("nidrole", "nidpermission"),
    columns=(
        col("nidrole", "int", nullable=False, filterable=True),
        col("nidpermission", "int", nullable=False, filterable=True),
        created_at(),
    ),
    view_permissions=("ADMIN_ROLES_VIEW",),
    create_permissions=("ADMIN_ROLES_MANAGE",),
    update_permissions=("ADMIN_ROLES_MANAGE",),
    delete_permissions=("ADMIN_ROLES_MANAGE",),
    date_filters=("tcreatedat",),
    default_sort=("nidrole", "asc"),
)


USER = TableSpec(
    name="S02USER",
    label="Usuario",
    description="Cuentas de usuario asociadas a una persona (comparten UUID).",
    primary_key=("uiduser",),
    columns=(
        uuid_pk("uiduser"),
        col("cusername", nullable=False, max_length=20, searchable=True, filterable=True),
        # El correo es la identidad en GoTrue. Cambiarlo solo desde el CRUD
        # dejaria el proveedor desincronizado y romperia el login; se administra
        # por los flujos de alta/recuperacion, no por PATCH generico.
        col("cemail", nullable=False, max_length=100, searchable=True, filterable=True, read_only=True, admin_only=True),
        col("tlatestaccess", "datetime", filterable=True, orderable=True, admin_only=True),
        created_at(),
        active_flag(),
        col("chashedpassword", nullable=False, max_length=256, read_only=True, sensitive=True, orderable=False),
        col("csalt", read_only=True, sensitive=True, orderable=False),
        col("nidaccountprovider", "int", filterable=True, admin_only=True),
        col("cproviderid", max_length=255, searchable=True, admin_only=True),
        col("bemailverified", "bool", nullable=True, has_default=True, filterable=True, admin_only=True),
        col("cphotourl"),
    ),
    view_permissions=("USER_ACCOUNT_VIEW", "ADMIN_USERS_VIEW", "PROFILE_VIEW_OWN"),
    create_permissions=("USER_ACCOUNT_CREATE", "ADMIN_USERS_MANAGE"),
    update_permissions=("USER_ACCOUNT_UPDATE", "PROFILE_EDIT_OWN", "ADMIN_USERS_MANAGE"),
    delete_permissions=("USER_ACCOUNT_STATUS_MANAGE", "ADMIN_USERS_MANAGE"),
    date_filters=("tcreatedat", "tlatestaccess"),
    default_sort=("tcreatedat", "desc"),
    owner_where=('"uiduser" = CAST(:owner_uid AS uuid)',),
    own_permissions=("PROFILE_VIEW_OWN", "PROFILE_EDIT_OWN"),
)


PAYMENT = TableSpec(
    name="S03PAYMENT",
    label="Pago",
    description="Pagos entre usuarios.",
    primary_key=("nidpayment",),
    columns=(
        uuid_pk("nidpayment"),
        col("uidusersend", "uuid", nullable=False, filterable=True),
        col("uiduserrecv", "uuid", nullable=False, filterable=True),
        col("nidpaymentmethod", "int", nullable=False, filterable=True),
        col("cidempotencykey", nullable=False, max_length=64, searchable=True, filterable=True),
        col("cpaymentnumber", nullable=False, max_length=20, searchable=True, filterable=True),
        col("ntotalamount", "decimal", nullable=False, filterable=True),
        col("nplatformfee", "decimal", nullable=True, has_default=True, admin_only=True),
        col("nreceiveramount", "decimal", nullable=True, has_default=True, admin_only=True),
        col("ngatewayfee", "decimal", nullable=True, has_default=True, admin_only=True),
        col("ccurrency", max_length=3, nullable=True, has_default=True, filterable=True, example="PEN"),
        col("cstatus", nullable=False, has_default=True, enum=PAYMENT_STATUS, filterable=True, admin_only=True),
        col("jgatewaydata", "json", nullable=True, has_default=True, admin_only=True),
        col("tprocessedat", "datetime", filterable=True, orderable=True, admin_only=True),
        created_at(),
        modified_at(),
    ),
    view_permissions=("PAYMENT_VIEW_ALL", "PAYMENT_VIEW_OWN"),
    create_permissions=("PAYMENT_CREATE",),
    update_permissions=("PAYMENT_PROCESS",),
    delete_permissions=("PAYMENT_CANCEL", "PAYMENT_REFUND"),
    date_filters=("tcreatedat", "tmodifiedat", "tprocessedat"),
    default_sort=("tcreatedat", "desc"),
    owner_where=(
        '"uidusersend" = CAST(:owner_uid AS uuid)',
        '"uiduserrecv" = CAST(:owner_uid AS uuid)',
    ),
    own_permissions=("PAYMENT_VIEW_OWN", "PAYMENT_CREATE"),
    owner_create_columns=("uidusersend",),
)


PAYMENT_METHOD = TableSpec(
    name="S03PAYMENT_METHOD",
    label="Metodo de pago",
    description="Catalogo de metodos de pago por pais.",
    catalog=True,
    primary_key=("nidpaymentmethod",),
    columns=(
        serial_pk("nidpaymentmethod"),
        col("ctype", nullable=False, max_length=50, filterable=True, enum=PAYMENT_TYPES),
        col("ccountryiso", nullable=False, max_length=20, filterable=True, searchable=True),
        col("cname", nullable=False, max_length=100, searchable=True, filterable=True),
        col("bisgateway", "bool", nullable=True, has_default=True, filterable=True),
        col("cgatewayprovider", max_length=100, searchable=True, filterable=True),
        col("jconfig", "json", nullable=True, has_default=True),
        active_flag(),
        created_at(),
        modified_at(),
    ),
    view_permissions=("PAYMENT_METHOD_VIEW", "PAYMENT_METHOD_CONFIG_VIEW", "CATALOG_VIEW"),
    create_permissions=("PAYMENT_METHOD_CREATE",),
    update_permissions=("PAYMENT_METHOD_UPDATE",),
    delete_permissions=("PAYMENT_METHOD_DEACTIVATE",),
    date_filters=("tcreatedat", "tmodifiedat"),
    default_sort=("nidpaymentmethod", "asc"),
)


RATING = TableSpec(
    name="S04RATING",
    label="Calificacion",
    description="Calificacion de una solicitud por un usuario.",
    primary_key=("uidrating",),
    columns=(
        uuid_pk("uidrating"),
        col("uidrequest", "uuid", nullable=False, filterable=True),
        col("uiduserevaluator", "uuid", nullable=False, filterable=True),
        col("uiduserevaluated", "uuid", nullable=False, filterable=True),
        col("nscore", "int", nullable=False, filterable=True),
        created_at(),
    ),
    view_permissions=("RATING_VIEW_ALL", "RATING_VIEW"),
    create_permissions=("RATING_CREATE",),
    update_permissions=("RATING_MANAGE",),
    delete_permissions=("RATING_MANAGE",),
    date_filters=("tcreatedat",),
    default_sort=("tcreatedat", "desc"),
    owner_where=(
        '"uiduserevaluator" = CAST(:owner_uid AS uuid)',
        '"uiduserevaluated" = CAST(:owner_uid AS uuid)',
    ),
    own_permissions=("RATING_VIEW", "RATING_CREATE"),
    owner_create_columns=("uiduserevaluator",),
)


RATING_COMMENT = TableSpec(
    name="S04RATING_COMMENT",
    label="Comentario de calificacion",
    description="Comentario asociado a una calificacion (1 a 1).",
    primary_key=("uidcomment",),
    columns=(
        uuid_pk("uidcomment"),
        col("uidrating", "uuid", nullable=False, filterable=True),
        col("ccomment", nullable=False, max_length=500, searchable=True),
        created_at(),
        modified_at(),
    ),
    view_permissions=("RATING_VIEW_ALL", "RATING_VIEW"),
    create_permissions=("RATING_COMMENT_CREATE",),
    update_permissions=("RATING_COMMENT_EDIT_OWN",),
    delete_permissions=("RATING_MANAGE",),
    date_filters=("tcreatedat", "tmodifiedat"),
    default_sort=("tcreatedat", "desc"),
    owner_where=(
        'EXISTS (SELECT 1 FROM "S04RATING" r '
        'WHERE r."uidrating" = "S04RATING_COMMENT"."uidrating" '
        'AND (r."uiduserevaluator" = CAST(:owner_uid AS uuid) '
        '     OR r."uiduserevaluated" = CAST(:owner_uid AS uuid)))',
    ),
    own_permissions=("RATING_VIEW", "RATING_COMMENT_CREATE", "RATING_COMMENT_EDIT_OWN"),
    owner_immutable_columns=("uidrating",),
)


REQUEST = TableSpec(
    name="S04REQUEST",
    label="Solicitud",
    description="Solicitudes de servicio publicadas por un usuario.",
    primary_key=("uidrequest",),
    columns=(
        uuid_pk("uidrequest"),
        col("cname", nullable=False, max_length=50, searchable=True, filterable=True),
        col("cdescription", nullable=False, searchable=True),
        col("uiduser", "uuid", nullable=False, filterable=True),
        col("nprice", "decimal", nullable=False, filterable=True),
        active_flag(),
        created_at(),
        modified_at(),
    ),
    view_permissions=("REQUEST_VIEW_ALL", "REQUEST_VIEW"),
    create_permissions=("REQUEST_CREATE",),
    update_permissions=("REQUEST_EDIT_ANY", "REQUEST_EDIT_OWN", "REQUEST_STATUS_MANAGE"),
    delete_permissions=("REQUEST_EDIT_ANY", "REQUEST_CANCEL_OWN", "REQUEST_STATUS_MANAGE"),
    date_filters=("tcreatedat", "tmodifiedat"),
    default_sort=("tcreatedat", "desc"),
    owner_where=('"uiduser" = CAST(:owner_uid AS uuid)',),
    own_permissions=(
        "REQUEST_VIEW",
        "REQUEST_CREATE",
        "REQUEST_EDIT_OWN",
        "REQUEST_CANCEL_OWN",
    ),
    owner_create_columns=("uiduser",),
    owner_immutable_columns=("uiduser",),
)


REQUEST_LOG = TableSpec(
    name="S04REQUEST_LOG",
    label="Historial de solicitud",
    description="Historial de estados de una solicitud.",
    primary_key=("uidrequestlog",),
    columns=(
        uuid_pk("uidrequestlog"),
        col("uidrequest", "uuid", nullable=False, filterable=True),
        col("cstatus", nullable=False, has_default=True, enum=REQUEST_STATUS, filterable=True),
        col("nagreedprice", "decimal", nullable=True, filterable=True),
        created_at(),
    ),
    view_permissions=("REQUEST_LOG_VIEW_ALL", "REQUEST_LOG_VIEW"),
    create_permissions=("REQUEST_STATUS_MANAGE",),
    update_permissions=("REQUEST_STATUS_MANAGE",),
    delete_permissions=("REQUEST_STATUS_MANAGE",),
    date_filters=("tcreatedat",),
    default_sort=("tcreatedat", "desc"),
    owner_where=(
        'EXISTS (SELECT 1 FROM "S04REQUEST" r '
        'WHERE r."uidrequest" = "S04REQUEST_LOG"."uidrequest" '
        'AND r."uiduser" = CAST(:owner_uid AS uuid))',
    ),
    own_permissions=("REQUEST_LOG_VIEW",),
)


REQUEST_OFFER = TableSpec(
    name="S04REQUEST_OFFER",
    label="Oferta de solicitud",
    description="Ofertas realizadas por colaboradores sobre una solicitud.",
    primary_key=("uidrequestoffer",),
    columns=(
        uuid_pk("uidrequestoffer"),
        col("uidrequest", "uuid", nullable=False, filterable=True),
        col("uiduser", "uuid", nullable=False, filterable=True),
        col("nproposedprice", "decimal", nullable=False, filterable=True),
        col("cmessage", nullable=True, searchable=True),
        col("cstatus", nullable=False, has_default=True, enum=OFFER_STATUS, filterable=True),
        created_at(),
        modified_at(),
    ),
    view_permissions=("REQUEST_OFFER_VIEW_ALL", "REQUEST_OFFER_VIEW"),
    create_permissions=("REQUEST_OFFER_CREATE",),
    update_permissions=("REQUEST_OFFER_ACCEPT", "REQUEST_OFFER_REJECT", "REQUEST_OFFER_CANCEL_OWN"),
    delete_permissions=("REQUEST_OFFER_CANCEL_OWN", "REQUEST_STATUS_MANAGE"),
    date_filters=("tcreatedat", "tmodifiedat"),
    default_sort=("tcreatedat", "desc"),
    # Propia oferta o cualquier oferta sobre una solicitud propia (para
    # aceptar/rechazar ofertas el dueno de la solicitud tambien califica).
    owner_where=(
        '"uiduser" = CAST(:owner_uid AS uuid)',
        'EXISTS (SELECT 1 FROM "S04REQUEST" r '
        'WHERE r."uidrequest" = "S04REQUEST_OFFER"."uidrequest" '
        'AND r."uiduser" = CAST(:owner_uid AS uuid))',
    ),
    own_permissions=(
        "REQUEST_OFFER_VIEW",
        "REQUEST_OFFER_CREATE",
        "REQUEST_OFFER_ACCEPT",
        "REQUEST_OFFER_REJECT",
        "REQUEST_OFFER_CANCEL_OWN",
    ),
    owner_create_columns=("uiduser",),
    owner_immutable_columns=("uidrequest", "uiduser"),
)


ALL_SPECS: tuple[TableSpec, ...] = (
    ACCOUNT_PROVIDER,
    BOUNDARIE,
    IDENTIFICATION_TYPE,
    PERMISSION,
    PERSON,
    PERSON_ROLE,
    ROLE,
    ROLE_PERMISSION,
    USER,
    PAYMENT,
    PAYMENT_METHOD,
    RATING,
    RATING_COMMENT,
    REQUEST,
    REQUEST_LOG,
    REQUEST_OFFER,
)

SPECS_BY_NAME: dict[str, TableSpec] = {spec.name: spec for spec in ALL_SPECS}


def get_spec(name: str) -> TableSpec:
    try:
        return SPECS_BY_NAME[name]
    except KeyError as exc:
        raise KeyError(f"Tabla no registrada: {name}") from exc
