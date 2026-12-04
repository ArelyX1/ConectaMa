# Base de Datos PostgreSQL — ConectaMa

Diccionario de datos de la base de datos relacional **`conectama`** disponible en esta PC, extraído directamente con `psql` el **2026-12-04**.

> Documento complementario: [`DATABASE-legacy.md`](./DATABASE-legacy.md) describe la etapa Firebase (Firestore / Realtime Database). Este archivo documenta el esquema PostgreSQL actual.

## 1. Ficha técnica

| Dato | Valor |
|---|---|
| Motor | PostgreSQL 17.10 (Ubuntu 17.10-0ubuntu0.25.10.1) |
| Base de datos | `conectama` |
| Esquema | `public` |
| Dueño | `arelyxl` |
| Tamaño | 16 MB |
| Extensiones | `postgis` 3.5.3, `uuid-ossp` 1.1, `plpgsql` 1.0 |
| Tablas de negocio | 16 |
| Tablas de PostGIS | `spatial_ref_sys` |
| Vistas de PostGIS | `geography_columns`, `geometry_columns` |
| Script de creación | `k8s/00-DB/init.sql` |

### Estado de datos

Todas las tablas de negocio están **vacías (0 filas)** al momento de generar este documento. Por eso los catálogos deben cargarse antes de operar la aplicación.

| Tabla | Filas | Propósito |
|---|---:|---|
| `S01ACCOUNT_PROVIDER` | 0 | Catálogo de proveedores de autenticación |
| `S01BOUNDARIE` | 0 | Fronteras / divisiones administrativas GADM |
| `S01IDENTIFICATION_TYPE` | 0 | Tipos de documento de identidad por país |
| `S02PERMISSION` | 0 | Catálogo de permisos |
| `S02PERSON` | 0 | Personas |
| `S02PERSON_ROLE` | 0 | Relación persona–rol |
| `S02ROLE` | 0 | Catálogo de roles |
| `S02ROLE_PERMISSION` | 0 | Relación rol–permiso |
| `S02USER` | 0 | Cuentas de usuario |
| `S03PAYMENT` | 0 | Pagos entre usuarios |
| `S03PAYMENT_METHOD` | 0 | Métodos de pago |
| `S04RATING` | 0 | Calificaciones de solicitudes |
| `S04RATING_COMMENT` | 0 | Comentarios de calificaciones |
| `S04REQUEST` | 0 | Solicitudes de servicio |
| `S04REQUEST_LOG` | 0 | Historial de estados de solicitudes |
| `S04REQUEST_OFFER` | 0 | Ofertas de colaboradores |

## 2. Convenciones del esquema

- Las tablas y columnas usan **mayúsculas y minúsculas mezcladas** y fueron creadas entre comillas, por lo que son *case-sensitive*. En SQL siempre deben ir entre comillas dobles: `"S02USER"`, `"uiduser"`. Sin comillas, PostgreSQL pliega el nombre a minúsculas y no encuentra la tabla o columna.
- Prefijos de tablas:
  - `S01` → geografía y catálogos base.
  - `S02` → personas, cuentas, roles y permisos.
  - `S03` → pagos y métodos de pago.
  - `S04` → solicitudes, ofertas, historial y calificaciones.
- Prefijos de columnas:
  - `n` → numérico / entero.
  - `c` → carácter, varchar o text.
  - `u` → UUID.
  - `b` → booleano.
  - `t` → timestamp.
  - `d` → date.
  - `j` → JSONB.
  - `g` → geometría.
- Los identificadores principales son `UUID` generados con `gen_random_uuid()`; los catálogos usan enteros `SERIAL`.
- Los campos `tmodifiedat` **no se actualizan automáticamente**; la aplicación debe asignarlos en cada `UPDATE`.

## 3. Modelo relacional

```mermaid
erDiagram
    S01BOUNDARIE ||--o{ S02PERSON : "nacimiento / residencia"
    S01IDENTIFICATION_TYPE ||--o{ S02PERSON : "tipo de documento"
    S01ACCOUNT_PROVIDER ||--o{ S02USER : "proveedor de cuenta"
    S02PERSON ||--o{ S02USER : "persona -> cuenta"
    S02PERSON ||--o{ S02PERSON_ROLE : "tiene roles"
    S02ROLE ||--o{ S02PERSON_ROLE : "asignado a personas"
    S02ROLE ||--o{ S02ROLE_PERMISSION : "tiene permisos"
    S02PERMISSION ||--o{ S02ROLE_PERMISSION : "concedido a roles"
    S02USER ||--o{ S03PAYMENT : "envia pago"
    S02USER ||--o{ S03PAYMENT : "recibe pago"
    S03PAYMENT_METHOD ||--o{ S03PAYMENT : "metodo de pago"
    S02USER ||--o{ S04REQUEST : "crea solicitud"
    S04REQUEST ||--o{ S04REQUEST_LOG : "historial de estado"
    S04REQUEST ||--o{ S04REQUEST_OFFER : "recibe ofertas"
    S02USER ||--o{ S04REQUEST_OFFER : "presenta oferta"
    S04REQUEST ||--o{ S04RATING : "calificaciones"
    S02USER ||--o{ S04RATING : "evaluador"
    S02USER ||--o{ S04RATING : "evaluado"
    S04RATING ||--o| S04RATING_COMMENT : "comentario"
```

Flujo funcional principal:

1. Una **persona** (`S02PERSON`) tiene una o más **cuentas** (`S02USER`) y uno o más **roles** (`S02PERSON_ROLE`).
2. Un usuario crea una **solicitud** (`S04REQUEST`).
3. Otros usuarios presentan **ofertas** (`S04REQUEST_OFFER`).
4. Cada cambio de estado de la solicitud queda en **`S04REQUEST_LOG`**.
5. Al finalizar, las partes se **califican** (`S04RATING`) y opcionalmente dejan un **comentario** (`S04RATING_COMMENT`).
6. Los pagos entre usuarios se registran en **`S03PAYMENT`**.

## 4. Diccionario de datos

Las columnas `Nulo` indican si el campo acepta `NULL`. `Default` muestra el valor definido en la base. En `Descripción / restricciones` se marcan las claves: `PK` (primaria), `FK` (foránea) y `UQ` (única).

### 4.1 `S01ACCOUNT_PROVIDER`

Catálogo de proveedores de autenticación (por ejemplo, credenciales locales o un proveedor externo).

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidaccountprovider` | integer | No | `nextval(...)` | **PK**. Identificador autoincremental. |
| `cname` | varchar(50) | No | — | Nombre del proveedor. |
| `bisactive` | boolean | Sí | `true` | Indica si el proveedor está activo. |

### 4.2 `S01BOUNDARIE`

Datos de fronteras y divisiones administrativas del proyecto **GADM** (niveles 0 a 5), con geometría PostGIS.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nuidgadm` | integer | No | — | **PK**. Identificador único GADM. |
| `cgid0` | varchar(5) | Sí | — | Código GADM nivel 0 (país). Usado por triggers como código ISO. |
| `cname0` | varchar(100) | Sí | — | Nombre del país (nivel 0). |
| `cvarname0` | varchar(150) | Sí | — | Variante del nombre del país. |
| `cgid1` | varchar(20) | Sí | — | Código GADM nivel 1. |
| `cname1` | varchar(100) | Sí | — | Nombre de la división nivel 1. |
| `cvarname1` | text | Sí | — | Variante del nombre nivel 1. |
| `cnlname1` | varchar(150) | Sí | — | Nombre alternativo nivel 1. |
| `ciso1` | varchar(20) | Sí | — | Código ISO de la división nivel 1. |
| `chasc1` | varchar(20) | Sí | — | Código HASC nivel 1. |
| `ccc1` | varchar(20) | Sí | — | Código de país nivel 1. |
| `ctype1` | varchar(50) | Sí | — | Tipo de división nivel 1. |
| `cengtype1` | varchar(50) | Sí | — | Tipo de división nivel 1 en inglés. |
| `cvalidfr1` | varchar(20) | Sí | — | Vigencia desde nivel 1. |
| `cgid2` | varchar(20) | Sí | — | Código GADM nivel 2. |
| `cname2` | varchar(100) | Sí | — | Nombre de la división nivel 2. |
| `cvarname2` | text | Sí | — | Variante del nombre nivel 2. |
| `cnlname2` | varchar(150) | Sí | — | Nombre alternativo nivel 2. |
| `chasc2` | varchar(20) | Sí | — | Código HASC nivel 2. |
| `ccc2` | varchar(20) | Sí | — | Código de país nivel 2. |
| `ctype2` | varchar(50) | Sí | — | Tipo de división nivel 2. |
| `cengtype2` | varchar(50) | Sí | — | Tipo de división nivel 2 en inglés. |
| `cvalidfr2` | varchar(20) | Sí | — | Vigencia desde nivel 2. |
| `cgid3` | varchar(20) | Sí | — | Código GADM nivel 3. |
| `cname3` | varchar(100) | Sí | — | Nombre de la división nivel 3. |
| `cvarname3` | text | Sí | — | Variante del nombre nivel 3. |
| `cnlname3` | varchar(150) | Sí | — | Nombre alternativo nivel 3. |
| `chasc3` | varchar(20) | Sí | — | Código HASC nivel 3. |
| `ccc3` | varchar(20) | Sí | — | Código de país nivel 3. |
| `ctype3` | varchar(50) | Sí | — | Tipo de división nivel 3. |
| `cengtype3` | varchar(50) | Sí | — | Tipo de división nivel 3 en inglés. |
| `cvalidfr3` | varchar(20) | Sí | — | Vigencia desde nivel 3. |
| `cgid4` | varchar(20) | Sí | — | Código GADM nivel 4. |
| `cname4` | varchar(100) | Sí | — | Nombre de la división nivel 4. |
| `ctype4` | varchar(50) | Sí | — | Tipo de división nivel 4. |
| `cengtype4` | varchar(50) | Sí | — | Tipo de división nivel 4 en inglés. |
| `cgid5` | varchar(20) | Sí | — | Código GADM nivel 5. |
| `cname5` | varchar(100) | Sí | — | Nombre de la división nivel 5. |
| `ctype5` | varchar(50) | Sí | — | Tipo de división nivel 5. |
| `cengtype5` | varchar(50) | Sí | — | Tipo de división nivel 5 en inglés. |
| `csovereign` | varchar(100) | Sí | — | Soberanía del territorio. |
| `cgovernedby` | varchar(100) | Sí | — | Entidad que gobierna el territorio. |
| `cdisputedby` | text | Sí | — | Entidades que disputan el territorio. |
| `cregion` | varchar(100) | Sí | — | Región. |
| `ccontinent` | varchar(50) | Sí | — | Continente. |
| `ccountry` | varchar(100) | Sí | — | Nombre del país. |
| `nshapelength` | double precision | Sí | — | Longitud del contorno. |
| `nshapearea` | double precision | Sí | — | Área de la geometría. |
| `ggeom` | geometry(MultiPolygon,4326) | Sí | — | Geometría del límite en SRID 4326. Tiene índice GIST. |

### 4.3 `S01IDENTIFICATION_TYPE`

Catálogo de tipos de documento de identidad. Cada tipo define longitud y patrón de validación para `S02PERSON.cididentificationnumber`.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nididentificationtype` | integer | No | `nextval(...)` | **PK**. Identificador autoincremental. |
| `ccountryiso` | char(3) | No | `'PE'` | Código ISO del país. Debe existir en `S01BOUNDARIE.cgid0` (trigger). |
| `ccode` | varchar(5) | Sí | — | Código corto del documento. **UQ** junto con `ccountryiso`. |
| `cname` | varchar(100) | No | — | Nombre del documento. **UQ** junto con `ccountryiso`. |
| `nminlength` | integer | No | `1` | Longitud mínima del número. |
| `nmaxlength` | integer | Sí | — | Longitud máxima del número. |
| `bisnumeric` | boolean | Sí | `true` | Indica si el documento debe ser numérico. |
| `cregex` | varchar(100) | Sí | — | Expresión regular usada por el trigger de validación. |
| `bisactive` | boolean | Sí | `true` | Indica si el tipo está activo. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |

### 4.4 `S02PERMISSION`

Catálogo de permisos del sistema.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidpermission` | integer | No | `nextval(...)` | **PK**. Identificador autoincremental. |
| `ccode` | varchar(50) | No | — | Código único del permiso. **UQ**. |
| `cname` | varchar(100) | No | — | Nombre del permiso. |
| `cdescription` | text | Sí | — | Descripción. |
| `cmodule` | varchar(50) | Sí | — | Módulo al que pertenece. |
| `bisactive` | boolean | Sí | `true` | Indica si el permiso está activo. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |

### 4.5 `S02PERSON`

Personas naturales registradas en el sistema.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidperson` | uuid | No | `gen_random_uuid()` | **PK**. Identificador de la persona. |
| `cname` | varchar(50) | No | — | Nombres. |
| `cmiddlename` | varchar(50) | Sí | — | Segundo nombre. |
| `cmaternalsurname` | varchar(50) | No | — | Apellido materno. |
| `cpaternalsurname` | varchar(50) | Sí | — | Apellido paterno. |
| `dbirthdate` | date | Sí | — | Fecha de nacimiento. `CHECK (dbirthdate <= CURRENT_DATE)`. |
| `nididentificationtype` | integer | No | — | **FK** → `S01IDENTIFICATION_TYPE.nididentificationtype`. |
| `cididentificationnumber` | varchar(20) | No | — | Número de documento. **UQ** junto con `nididentificationtype`; validado por trigger contra `cregex`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación (la app debe actualizarla). |
| `nbirthplacegadm` | integer | Sí | — | **FK** → `S01BOUNDARIE.nuidgadm`. Lugar de nacimiento. |
| `nresidenceplacegadm` | integer | Sí | — | **FK** → `S01BOUNDARIE.nuidgadm`. Lugar de residencia. |
| `bisactive` | boolean | Sí | `true` | Indica si la persona está activa. |

### 4.6 `S02PERSON_ROLE`

Tabla puente entre personas y roles.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidrole` | integer | No | — | **PK** compuesta. **FK** → `S02ROLE.nidrole` `ON DELETE CASCADE`. |
| `uidperson` | uuid | No | — | **PK** compuesta. **FK** → `S02PERSON.uidperson` `ON DELETE CASCADE`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de asignación. |

- Clave primaria: `(nidrole, uidperson)`.
- Trigger `trg_prevent_last_role_delete`: impide eliminar el último rol de una persona.

### 4.7 `S02ROLE`

Catálogo de roles.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidrole` | integer | No | `nextval(...)` | **PK**. Identificador autoincremental. |
| `cname` | varchar(50) | No | — | Nombre único del rol. **UQ**. |
| `cdescription` | text | Sí | — | Descripción. |
| `bissystemrole` | boolean | Sí | `false` | Indica si es un rol del sistema (no editable por usuarios). |
| `bisactive` | boolean | Sí | `true` | Indica si el rol está activo. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |

### 4.8 `S02ROLE_PERMISSION`

Tabla puente entre roles y permisos.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidrole` | integer | No | — | **PK** compuesta. **FK** → `S02ROLE.nidrole` `ON DELETE CASCADE`. |
| `nidpermission` | integer | No | — | **PK** compuesta. **FK** → `S02PERMISSION.nidpermission` `ON DELETE CASCADE`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de asignación. |

- Clave primaria: `(nidrole, nidpermission)`.

### 4.9 `S02USER`

Cuentas de usuario asociadas a una persona.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uiduser` | uuid | No | `gen_random_uuid()` | **PK**. **FK** → `S02PERSON.uidperson`: la cuenta comparte el identificador de la persona. |
| `cusername` | varchar(20) | No | — | Nombre de usuario. Sin restricción de unicidad en la base. |
| `cemail` | varchar(100) | No | — | Correo electrónico. **UQ**. |
| `tlatestaccess` | timestamptz | Sí | — | Último acceso. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `bisactive` | boolean | Sí | `true` | Indica si la cuenta está activa. |
| `chashedpassword` | varchar(256) | No | — | Hash de la contraseña. |
| `csalt` | varchar | Sí | — | Sal usada para el hash. |
| `nidaccountprovider` | integer | Sí | — | **FK** → `S01ACCOUNT_PROVIDER.nidaccountprovider`. |
| `cproviderid` | varchar(255) | Sí | — | Identificador del usuario en el proveedor externo. |
| `bemailverified` | boolean | Sí | `false` | Indica si el correo fue verificado. |
| `cphotourl` | varchar | Sí | — | URL de la foto de perfil. |

### 4.10 `S03PAYMENT`

Registro de pagos entre usuarios.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidpayment` | uuid | No | `gen_random_uuid()` | **PK**. Identificador del pago. |
| `uidusersend` | uuid | No | — | **FK** → `S02USER.uiduser`. Usuario que paga. |
| `uiduserrecv` | uuid | No | — | **FK** → `S02USER.uiduser`. Usuario que recibe. |
| `nidpaymentmethod` | integer | No | — | **FK** → `S03PAYMENT_METHOD.nidpaymentmethod`. |
| `cidempotencykey` | varchar(64) | No | — | Clave de idempotencia. **UQ**. |
| `cpaymentnumber` | varchar(20) | No | — | Número de pago, por ejemplo `PAY-2026-00001`. **UQ**. |
| `ntotalamount` | numeric(14,2) | No | — | Monto total pagado. `CHECK (ntotalamount > 0)`. |
| `nplatformfee` | numeric(14,2) | No | `0.00` | Comisión de la plataforma. |
| `nreceiveramount` | numeric(14,2) | No | `0.00` | Monto neto para el receptor. |
| `ngatewayfee` | numeric(14,2) | No | `0.00` | Comisión cobrada por la pasarela. |
| `ccurrency` | varchar(3) | Sí | `'PEN'` | Moneda ISO 4217 (por ejemplo `PEN`, `USD`). |
| `cstatus` | varchar(50) | No | `'PENDING'` | Estado del pago. Valores permitidos en la sección 5. |
| `jgatewaydata` | jsonb | Sí | `'{}'` | Datos crudos de la pasarela (tokens, IDs externos, errores). |
| `tprocessedat` | timestamptz | Sí | — | Fecha de procesamiento. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación. |

- `CHECK (uidusersend <> uiduserrecv)`: una persona no puede pagarse a sí misma.
- Índice GIN sobre `jgatewaydata` para búsquedas por IDs de pasarela.

### 4.11 `S03PAYMENT_METHOD`

Catálogo de métodos de pago.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `nidpaymentmethod` | integer | No | `nextval(...)` | **PK**. Identificador autoincremental. |
| `ctype` | varchar(50) | No | — | Tipo general. El script de creación sugiere `CASH`, `BANK`, `GATEWAY`, `E-WALLET`; no hay `CHECK`. |
| `ccountryiso` | varchar(20) | No | — | Código de país. **UQ** (un método por país). Debe existir en `S01BOUNDARIE.cgid0` (trigger). |
| `cname` | varchar(100) | No | — | Nombre del método. |
| `bisgateway` | boolean | Sí | `true` | Indica si se procesa mediante pasarela. |
| `cgatewayprovider` | varchar(100) | Sí | — | Proveedor: `STRIPE`, `CULQI`, `NIUBIZ`, etc. |
| `jconfig` | jsonb | Sí | `'{}'` | Configuración dinámica (credenciales, endpoints). |
| `bisactive` | boolean | Sí | `true` | Indica si el método está activo. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación. |

### 4.12 `S04RATING`

Calificación de una solicitud por parte de un usuario.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidrating` | uuid | No | `gen_random_uuid()` | **PK**. Identificador de la calificación. |
| `uidrequest` | uuid | No | — | **FK** → `S04REQUEST.uidrequest` `ON DELETE CASCADE`. |
| `uiduserevaluator` | uuid | No | — | **FK** → `S02USER.uiduser`. Usuario que califica. |
| `uiduserevaluated` | uuid | No | — | **FK** → `S02USER.uiduser`. Usuario calificado. |
| `nscore` | smallint | No | — | Puntaje. `CHECK (nscore BETWEEN 1 AND 5)`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |

- Restricción única `unique_user_rating_per_task (uidrequest, uiduserevaluator)`: un usuario solo puede calificar una vez la misma solicitud.

### 4.13 `S04RATING_COMMENT`

Comentario asociado a una calificación (relación 1 a 1).

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidcomment` | uuid | No | `gen_random_uuid()` | **PK**. Identificador del comentario. |
| `uidrating` | uuid | No | — | **FK** → `S04RATING.uidrating` `ON DELETE CASCADE`. **UQ**: un comentario por calificación. |
| `ccomment` | text | No | — | Texto del comentario. `CHECK (length(ccomment) <= 500)`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación. |

### 4.14 `S04REQUEST`

Solicitudes de servicio publicadas por un usuario.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidrequest` | uuid | No | `gen_random_uuid()` | **PK**. Identificador de la solicitud. |
| `cname` | varchar(50) | No | — | Título de la solicitud. |
| `cdescription` | text | No | — | Descripción del trabajo requerido. |
| `uiduser` | uuid | No | — | **FK** → `S02USER.uiduser`. Usuario que publica. |
| `nprice` | numeric(14,2) | No | — | Precio base. `CHECK (nprice >= 0)`. |
| `bisactive` | boolean | Sí | `true` | Indica si la solicitud está activa. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación. |

### 4.15 `S04REQUEST_LOG`

Historial de estados de una solicitud.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidrequestlog` | uuid | No | `gen_random_uuid()` | **PK**. Identificador del registro de historial. |
| `uidrequest` | uuid | No | — | **FK** → `S04REQUEST.uidrequest` `ON DELETE CASCADE`. |
| `cstatus` | varchar(20) | No | `'PENDIENTE'` | Estado registrado. Valores permitidos en la sección 5. |
| `nagreedprice` | numeric(14,2) | Sí | — | Precio acordado al momento del cambio. `CHECK (nagreedprice >= 0)`. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha del registro. |

### 4.16 `S04REQUEST_OFFER`

Ofertas realizadas por colaboradores sobre una solicitud.

| Columna | Tipo | Nulo | Default | Descripción / restricciones |
|---|---|---|---|---|
| `uidrequestoffer` | uuid | No | `gen_random_uuid()` | **PK**. Identificador de la oferta. |
| `uidrequest` | uuid | No | — | **FK** → `S04REQUEST.uidrequest` `ON DELETE CASCADE`. |
| `uiduser` | uuid | No | — | **FK** → `S02USER.uiduser` `ON DELETE CASCADE`. Usuario que oferta. |
| `nproposedprice` | numeric(14,2) | No | — | Precio propuesto. `CHECK (nproposedprice >= 0)`. |
| `cmessage` | text | Sí | — | Mensaje o nota del postulante. |
| `cstatus` | varchar(20) | No | `'PENDIENTE'` | Estado de la oferta. Valores permitidos en la sección 5. |
| `tcreatedat` | timestamptz | Sí | `now()` | Fecha de creación. |
| `tmodifiedat` | timestamptz | Sí | — | Fecha de modificación. |

- Restricción única `uq_request_user_offer (uidrequest, uiduser)`: un usuario solo puede tener una oferta por solicitud.

## 5. Catálogos y valores permitidos

| Tabla | Columna | Valores permitidos / comportamiento | Default |
|---|---|---|---|
| `S03PAYMENT` | `cstatus` | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`, `REFUNDED` | `PENDING` |
| `S04REQUEST_LOG` | `cstatus` | `PENDIENTE`, `ACEPTADO`, `CANCELADO`, `TERMINADO`, `EN DISPUTA` | `PENDIENTE` |
| `S04REQUEST_OFFER` | `cstatus` | `PENDIENTE`, `ACEPTADO`, `RECHAZADO`, `CANCELADO` | `PENDIENTE` |
| `S03PAYMENT` | `ccurrency` | ISO 4217 esperado (`PEN`, `USD`, etc.). Sin `CHECK`. | `PEN` |
| `S03PAYMENT_METHOD` | `ctype` | `CASH`, `BANK`, `GATEWAY`, `E-WALLET` sugeridos. Sin `CHECK`. | — |
| `S02ROLE` | `cname` | Catálogo libre, nombre único. | — |
| `S02PERMISSION` | `ccode` | Catálogo libre, código único. | — |
| `S01ACCOUNT_PROVIDER` | `cname` | Catálogo libre. | — |
| `S01IDENTIFICATION_TYPE` | `ccode` / `cname` | Catálogo por país. | — |

> Cuidado: el estado `EN DISPUTA` contiene un espacio. Debe enviarse exactamente así.

## 6. Restricciones `CHECK`

| Tabla | Restricción | Regla |
|---|---|---|
| `S02PERSON` | `S02PERSON_dbirthdate_check` | `dbirthdate <= CURRENT_DATE` |
| `S03PAYMENT` | `S03PAYMENT_cstatus_check` | Estado dentro del catálogo de pagos |
| `S03PAYMENT` | `S03PAYMENT_ntotalamount_check` | `ntotalamount > 0` |
| `S03PAYMENT` | `chk_different_users` | `uidusersend <> uiduserrecv` |
| `S04REQUEST` | `S04REQUEST_nprice_check` | `nprice >= 0` |
| `S04REQUEST_LOG` | `S04REQUEST_LOG_cstatus_check` | Estado dentro del catálogo de solicitudes |
| `S04REQUEST_LOG` | `S04REQUEST_LOG_nagreedprice_check` | `nagreedprice >= 0` |
| `S04REQUEST_OFFER` | `S04REQUEST_OFFER_cstatus_check` | Estado dentro del catálogo de ofertas |
| `S04REQUEST_OFFER` | `S04REQUEST_OFFER_nproposedprice_check` | `nproposedprice >= 0` |
| `S04RATING` | `S04RATING_nscore_check` | `nscore BETWEEN 1 AND 5` |
| `S04RATING_COMMENT` | `S04RATING_COMMENT_ccomment_check` | `length(ccomment) <= 500` |

## 7. Claves foráneas

| Tabla origen | Columna | Tabla destino | Columna destino | Al borrar |
|---|---|---|---|---|
| `S02PERSON` | `nididentificationtype` | `S01IDENTIFICATION_TYPE` | `nididentificationtype` | Restringido |
| `S02PERSON` | `nbirthplacegadm` | `S01BOUNDARIE` | `nuidgadm` | Restringido |
| `S02PERSON` | `nresidenceplacegadm` | `S01BOUNDARIE` | `nuidgadm` | Restringido |
| `S02USER` | `uiduser` | `S02PERSON` | `uidperson` | Restringido |
| `S02USER` | `nidaccountprovider` | `S01ACCOUNT_PROVIDER` | `nidaccountprovider` | Restringido |
| `S02PERSON_ROLE` | `nidrole` | `S02ROLE` | `nidrole` | `CASCADE` |
| `S02PERSON_ROLE` | `uidperson` | `S02PERSON` | `uidperson` | `CASCADE` |
| `S02ROLE_PERMISSION` | `nidrole` | `S02ROLE` | `nidrole` | `CASCADE` |
| `S02ROLE_PERMISSION` | `nidpermission` | `S02PERMISSION` | `nidpermission` | `CASCADE` |
| `S03PAYMENT` | `uidusersend` | `S02USER` | `uiduser` | Restringido |
| `S03PAYMENT` | `uiduserrecv` | `S02USER` | `uiduser` | Restringido |
| `S03PAYMENT` | `nidpaymentmethod` | `S03PAYMENT_METHOD` | `nidpaymentmethod` | Restringido |
| `S04REQUEST` | `uiduser` | `S02USER` | `uiduser` | Restringido |
| `S04REQUEST_LOG` | `uidrequest` | `S04REQUEST` | `uidrequest` | `CASCADE` |
| `S04REQUEST_OFFER` | `uidrequest` | `S04REQUEST` | `uidrequest` | `CASCADE` |
| `S04REQUEST_OFFER` | `uiduser` | `S02USER` | `uiduser` | `CASCADE` |
| `S04RATING` | `uidrequest` | `S04REQUEST` | `uidrequest` | `CASCADE` |
| `S04RATING` | `uiduserevaluator` | `S02USER` | `uiduser` | Restringido |
| `S04RATING` | `uiduserevaluated` | `S02USER` | `uiduser` | Restringido |
| `S04RATING_COMMENT` | `uidrating` | `S04RATING` | `uidrating` | `CASCADE` |

## 8. Índices y restricciones únicas

No se listan los índices de clave primaria, porque ya se indican en cada diccionario.

| Tabla | Índice | Tipo | Columnas | Propósito |
|---|---|---|---|---|
| `S01BOUNDARIE` | `idx_s01boundarie_country` | btree | `ccountry` | Búsqueda por país |
| `S01BOUNDARIE` | `idx_s01boundarie_ggeom` | GIST | `ggeom` | Búsquedas geoespaciales |
| `S01BOUNDARIE` | `idx_s01boundarie_name0` | btree | `cname0` | Búsqueda por nombre nivel 0 |
| `S01BOUNDARIE` | `idx_s01boundarie_name1` | btree | `cname1` | Búsqueda por nombre nivel 1 |
| `S01BOUNDARIE` | `idx_s01boundarie_name2` | btree | `cname2` | Búsqueda por nombre nivel 2 |
| `S01BOUNDARIE` | `idx_s01boundarie_name3` | btree | `cname3` | Búsqueda por nombre nivel 3 |
| `S01BOUNDARIE` | `idx_s01boundarie_uid` | btree | `nuidgadm` | Duplica la PK |
| `S01IDENTIFICATION_TYPE` | `uq_country_code` | único | `ccountryiso`, `ccode` | Código de documento único por país |
| `S01IDENTIFICATION_TYPE` | `uq_country_document_name` | único | `ccountryiso`, `cname` | Nombre de documento único por país |
| `S02PERMISSION` | `uq_permission_code` | único | `ccode` | Código de permiso único |
| `S02PERSON` | `uq_person_identification` | único | `nididentificationtype`, `cididentificationnumber` | Documento único por tipo |
| `S02ROLE` | `uq_role_name` | único | `cname` | Nombre de rol único |
| `S02USER` | `uq_user_email` | único | `cemail` | Correo único |
| `S03PAYMENT` | `S03PAYMENT_cidempotencykey_key` | único | `cidempotencykey` | Evita pagos duplicados |
| `S03PAYMENT` | `S03PAYMENT_cpaymentnumber_key` | único | `cpaymentnumber` | Número de pago único |
| `S03PAYMENT` | `idx_payment_gateway_data_gin` | GIN | `jgatewaydata` | Búsqueda dentro del JSON de pasarela |
| `S03PAYMENT` | `idx_payment_status` | btree | `cstatus` | Filtro por estado |
| `S03PAYMENT` | `idx_payment_user_recv` | btree | `uiduserrecv` | Historial de pagos recibidos |
| `S03PAYMENT` | `idx_payment_user_send` | btree | `uidusersend` | Historial de pagos enviados |
| `S03PAYMENT_METHOD` | `S03PAYMENT_METHOD_ccountryiso_key` | único | `ccountryiso` | Un método por país |
| `S04RATING` | `unique_user_rating_per_task` | único | `uidrequest`, `uiduserevaluator` | Una calificación por evaluador y solicitud |
| `S04RATING` | `idx_rating_evaluated_user` | btree | `uiduserevaluated` | Historial de calificaciones recibidas |
| `S04RATING_COMMENT` | `S04RATING_COMMENT_uidrating_key` | único | `uidrating` | Un comentario por calificación |
| `S04RATING_COMMENT` | `idx_comment_rating` | btree | `uidrating` | Búsqueda de comentario por calificación |
| `S04REQUEST_LOG` | `idx_request_log_task` | btree | `uidrequest` | Historial por solicitud |
| `S04REQUEST_OFFER` | `uq_request_user_offer` | único | `uidrequest`, `uiduser` | Una oferta por usuario y solicitud |
| `S04REQUEST_OFFER` | `idx_request_offer_request` | btree | `uidrequest` | Ofertas por solicitud |
| `S04REQUEST_OFFER` | `idx_request_offer_user` | btree | `uiduser` | Ofertas por usuario |

## 9. Triggers y funciones

| Tabla | Trigger | Momento | Función | Regla |
|---|---|---|---|---|
| `S01IDENTIFICATION_TYPE` | `tr_validate_country_before_insert` | `BEFORE INSERT OR UPDATE` | `fn_validate_country_iso()` | `ccountryiso` debe existir en `S01BOUNDARIE.cgid0`. |
| `S02PERSON` | `tr_validate_person_document_before_upsert` | `BEFORE INSERT OR UPDATE` | `fn_validate_person_document()` | `cididentificationnumber` debe cumplir el `cregex` del tipo de documento. |
| `S02PERSON_ROLE` | `trg_prevent_last_role_delete` | `BEFORE DELETE` | `fn_prevent_last_role_delete()` | No se puede eliminar el último rol de una persona. |
| `S03PAYMENT_METHOD` | `tr_validate_country_before_insert` | `BEFORE INSERT OR UPDATE` | `fn_validate_country_iso()` | `ccountryiso` debe existir en `S01BOUNDARIE.cgid0`. |

> Importante: como `S01BOUNDARIE` está vacía, **no se podrán insertar** registros en `S01IDENTIFICATION_TYPE` ni en `S03PAYMENT_METHOD` hasta cargar las fronteras. Cargar primero `S01BOUNDARIE`.

## 10. Orden recomendado de carga de catálogos

1. `S01BOUNDARIE` (fronteras GADM).
2. `S01IDENTIFICATION_TYPE` (depende de fronteras por trigger).
3. `S01ACCOUNT_PROVIDER`.
4. `S03PAYMENT_METHOD` (depende de fronteras por trigger).
5. `S02ROLE`.
6. `S02PERMISSION`.
7. `S02ROLE_PERMISSION`.
8. Datos de negocio: `S02PERSON` → `S02USER` → `S02PERSON_ROLE` → `S04REQUEST` → `S04REQUEST_OFFER` → `S04REQUEST_LOG` → `S03PAYMENT` → `S04RATING` → `S04RATING_COMMENT`.

## 11. Observaciones de integridad

- **Base vacía:** no hay datos de catálogo ni de negocio. Las validaciones por trigger fallarán hasta cargar `S01BOUNDARIE`.
- **Nombres en mayúsculas:** cualquier consulta debe usar comillas dobles. `select * from S02USER;` falla porque PostgreSQL lo interpreta como `s02user`; usar `select * from "S02USER";`.
- **`S02USER.uiduser` es FK a `S02PERSON.uidperson`:** la cuenta y la persona comparten UUID. No existe una restricción única que impida varias cuentas para una misma persona.
- **`S02USER.cusername` no es único:** solo `cemail` tiene restricción única.
- **`S03PAYMENT_METHOD.ccountryiso` es único:** el esquema actual permite un solo método de pago por país, aunque exista `ctype`. Si se necesitan varios métodos por país, habría que cambiar la restricción a `(ccountryiso, ctype, cname)` o similar.
- **Montos de pago:** no hay `CHECK` que garantice `ntotalamount = nplatformfee + nreceiveramount + ngatewayfee`; la consistencia debe validarla la aplicación.
- **Calificaciones:** no se valida que `uiduserevaluator <> uiduserevaluated`; la aplicación debe impedir la autoevaluación.
- **`tmodifiedat`:** no hay trigger de actualización automática.
- **`S01BOUNDARIE.cgid0` no es único:** el trigger solo verifica que exista al menos una fila con ese código.
- **`S02PERSON_ROLE`:** el trigger protege el borrado del último rol, pero no obliga a insertar un rol al crear la persona.
- **Modelos del Backend:** algunos repositorios ORM usan columnas como `nidperson`, `niduser` o `nidparticipant` que no existen en este esquema. Revisar la capa de persistencia antes de ejecutar esas consultas contra `conectama`.

## 12. Consultas útiles

```sql
-- Conectarse
-- psql -d conectama

-- Listar tablas
\dt public.*

-- Ver estructura de una tabla
\d+ "S02USER"

-- Columnas de todas las tablas de negocio
SELECT table_name, ordinal_position, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name NOT IN ('spatial_ref_sys')
ORDER BY table_name, ordinal_position;

-- Claves foráneas
SELECT conrelid::regclass AS tabla,
       conname,
       pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
  AND contype = 'f'
ORDER BY 1, 2;

-- Restricciones CHECK
SELECT conrelid::regclass AS tabla,
       conname,
       pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
  AND contype = 'c'
ORDER BY 1, 2;

-- Conteo de filas por tabla
SELECT 'S02USER' AS tabla, count(*) FROM "S02USER"
UNION ALL SELECT 'S04REQUEST', count(*) FROM "S04REQUEST";

-- Respaldo solo del esquema
-- pg_dump -d conectama --schema-only -f conectama_schema.sql
```

## 13. Fuente y vigencia

- Esquema inspeccionado directamente en la base local `conectama` con PostgreSQL 17.10.
- Fecha de extracción: **2026-12-04**.
- Script base del repositorio: `k8s/00-DB/init.sql`.
- Documento legacy de Firebase: `doc/DATABASE-legacy.md`.

Si se modifican tablas, columnas, restricciones o triggers, actualizar este documento junto con el cambio.
