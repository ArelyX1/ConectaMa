# ConectaMa API

Backend de ConectaMa construido con **FastAPI + SQLAlchemy async + PostgreSQL/PostGIS**,
criptografia en **Rust (PyO3)** y permisos **Casbin RBAC**. El diseno es hexagonal y
modular: cada tabla/agregado expone su propio `APIRouter` y comparte un motor CRUD
generico, por lo que se puede desplegar como monolito modular o separar modulos mas
adelante sin reescribir la logica.

```
gateway/            ensamblado FastAPI, health checks
modules/<dominio>/  un router por modulo (auth, person, user, role, ...)
shared/
  config.py         variables de entorno (local y k8s)
  database.py       engine/sesion async
  crud/             specs de tablas + repositorio + router generico
  casbin/           politicas RBAC desde S02ROLE_PERMISSION / S02PERSON_ROLE
  security/         rust_services, JWT, Valkey
rust_services/      crate PyO3: Argon2id + AES-256-GCM
scripts/            importacion GADM y catalogos
k8s/                ConfigMap, Secret, Deployment, Service, Valkey
tests/              pytest (cripto, specs, OpenAPI)
```

## Requisitos

- Python 3.13
- PostgreSQL con PostGIS (base `conectama`)
- Valkey (o Redis compatible para desarrollo)
- Rust + `maturin` para compilar `rust_services`

## Puesta en marcha local

```bash
cd Backend/App
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Compilar e instalar el modulo Rust en el venv
cd rust_services && ../.venv/bin/maturin develop --release && cd ..

cp .env.example .env
# Ajusta DB_HOST, VALKEY_HOST, JWT_SECRET_KEY, etc.

# (Opcional) datos base
.venv/bin/python scripts/import_boundaries.py \
  --dsn "dbname=conectama user=$USER host=/var/run/postgresql" --truncate --fast --max-level 2
.venv/bin/python scripts/seed_catalogs.py \
  --dsn "dbname=conectama user=$USER host=/var/run/postgresql"

.venv/bin/uvicorn gateway.app:app --host 127.0.0.1 --port 8000
```

Documentacion interactiva: <http://127.0.0.1:8000/docs>

La configuracion local usa el socket Unix de PostgreSQL (`DB_HOST=/var/run/postgresql`,
autenticacion peer). En Docker/Kubernetes se usa un host TCP y credenciales.

## Variables de entorno

Todo se configura por entorno; no hay hosts fijos en el codigo.

| Variable | Descripcion |
| --- | --- |
| `APP_ENV`, `APP_NAME`, `API_HOST`, `API_PORT`, `LOG_LEVEL` | Aplicacion |
| `CORS_ORIGINS` | Lista separada por comas o `*` |
| `DATABASE_URL` | URL completa (tiene prioridad sobre `DB_*`) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL |
| `DB_POOL_SIZE`, `DB_MAX_OVERFLOW` | Pool de conexiones |
| `VALKEY_URL` | URL completa (tiene prioridad sobre `VALKEY_*`) |
| `VALKEY_HOST`, `VALKEY_PORT`, `VALKEY_DB`, `VALKEY_PASSWORD`, `VALKEY_SSL` | Valkey |
| `JWT_SECRET_KEY`, `JWT_ALGORITHM` | Firma de tokens (usa una clave larga en produccion) |
| `ACCESS_TOKEN_EXPIRE_MINUTES`, `REFRESH_TOKEN_EXPIRE_DAYS` | Duracion de tokens |
| `PERMISSION_CACHE_TTL_MINUTES` | Cache de permisos en Valkey |
| `LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_SECONDS` | Limite de intentos |
| `DEFAULT_ROLE_NAME`, `DEFAULT_ACCOUNT_PROVIDER` | Registro |
| `AUTH_PROVIDER` | `supabase` (GoTrue) o `local` |
| `SUPABASE_URL`, `SUPABASE_AUTH_PREFIX` | GoTrue self-hosted (prefijo vacio) o gateway Cloud (`/auth/v1`) |
| `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Claves de GoTrue (la service role solo en el servidor) |
| `SUPABASE_JWT_SECRET`, `SUPABASE_JWT_AUD`, `SUPABASE_JWT_ISSUER` | Validacion HS256 del JWT |
| `SUPABASE_JWKS_URL` | Alternativa para JWT asimetricos |
| `SUPABASE_RECOVERY_REDIRECT_URL` | URL del frontend para el enlace de recuperacion |
| `MONGO_URL`, `MONGO_DB` | Opcional |

## Autenticacion

Las sesiones y la recuperacion de contrasena las gestiona **GoTrue self-hosted**
(Supabase Auth). Esta API solo llama a sus endpoints HTTP; **no** migra ni modifica el
esquema de la base de negocio. Valkey se mantiene para cache de permisos y revocacion
de tokens.

- `POST /api/v1/auth/register`: crea el usuario en GoTrue (service role, correo
  confirmado), luego inserta **`S02PERSON` y `S02USER` con el UUID de GoTrue**, asigna el
  rol por defecto (`USER`) y devuelve la sesion de GoTrue.
- `POST /api/v1/auth/login`: acepta `identifier` = nombre de usuario **o** correo.
  Resuelve el correo en la base local y autentica contra GoTrue.
- `POST /api/v1/auth/refresh`: rota el refresh token en GoTrue.
- `POST /api/v1/auth/logout`: cierra la sesion en GoTrue y revoca el access token en
  Valkey hasta su expiracion.
- `GET  /api/v1/auth/me`: perfil, roles y permisos.
- `POST /api/v1/auth/change-password`: actualiza la contrasena en GoTrue y el hash local.
- `POST /api/v1/auth/forgot-password`: llama a `POST /recover` de GoTrue; GoTrue envia
  el correo con su SMTP. La respuesta es generica.
- `POST /api/v1/auth/reset-password`: recibe el access token temporal del enlace y la
  nueva contrasena; actualiza GoTrue y el hash local.
- `POST /api/v1/auth/verify`: valida un access token de GoTrue (usado por otros servicios).

La API valida los JWT de GoTrue con `SUPABASE_JWT_SECRET` (HS256) o con el JWKS
(`SUPABASE_JWKS_URL`, claves asimetricas). El `sub` del token es el UUID compartido entre
GoTrue, `S02PERSON` y `S02USER`.

`AUTH_PROVIDER=local` conserva el login propio con Argon2id + AES-256-GCM para desarrollo
y pruebas; en produccion usar `AUTH_PROVIDER=supabase`. Las contrasenas locales se siguen
guardando en `chashedpassword`/`csalt` para que el esquema no cambie.

Todos los endpoints de datos exigen `Authorization: Bearer <access_token>` y un permiso
Casbin (`S02PERMISSION.ccode`). Las politicas se leen de la base y se recargan cada 60 s;
tambien se puede forzar con `POST /api/v1/admin/casbin/reload` (permiso `CONFIG_UPDATE`).

## API de datos

Contrato uniforme para cada tabla registrada:

```text
GET    /api/v1/<recurso>          lista + filtros + q + paginacion + orden
GET    /api/v1/<recurso>/{pk}     detalle
POST   /api/v1/<recurso>          crear
PATCH  /api/v1/<recurso>/{pk}     actualizar
DELETE /api/v1/<recurso>/{pk}     eliminar (?soft=true desactiva)
```

Recursos: `persons`, `users`, `roles`, `permissions`, `person-roles`, `role-permissions`,
`account-providers`, `identification-types`, `payment-methods`, `payments`, `requests`,
`request-logs`, `request-offers`, `ratings`, `rating-comments`.

`GET /api/v1/boundaries` es **solo lectura** (GADM), con filtros `cgid0..cgid5`,
`ccountry`, `ccontinent`, `q`, `include_geometry`; `GET /api/v1/boundaries/countries`
lista paises. `GET /api/v1/data/tables` y `/data/tables/{tabla}` exponen metadatos.

Los filtros disponibles y los rangos de fecha (`<columna>_from` / `<columna>_to`) se
documentan en la descripcion de cada `GET` y en `/docs`.

## Base de datos

- Nombres de tabla/columna son **case-sensitive** y se citan en SQL.
- `S01BOUNDARIE` debe poblarse antes de `S01IDENTIFICATION_TYPE` y `S03PAYMENT_METHOD`
  (los triggers validan `ccountryiso` contra `cgid0`).
- `S02USER.uiduser` es PK y FK a `S02PERSON.uidperson`.
- `tmodifiedat` no tiene trigger: el repositorio la actualiza en cada `PATCH`.

Importacion GADM por etapas (recomendado en equipos con poca RAM):

```bash
.venv/bin/python scripts/import_boundaries.py --max-level 0 --fast --batch-size 1000
.venv/bin/python scripts/import_boundaries.py --min-level 1 --max-level 2 --upsert --fast
# niveles 3-5 solo si se necesitan ciudades/cantones
.venv/bin/python scripts/import_boundaries.py --min-level 3 --max-level 3 --upsert --fast
```

## Docker

```bash
cd Backend/App
docker build -t conectama-api:latest .
docker run --rm -p 8000:8000 --env-file .env conectama-api:latest
```

La imagen compila `rust_services` en una etapa Rust y lo instala en la imagen Python.

## Kubernetes

Los manifiestos de Kubernetes viven en la raiz del repo, en `k8s/backend/`
(ver `k8s/backend/README.md`): `configmap.yaml`, `secret.yaml` (rellenar valores),
`deployment.yaml` (2 replicas, probes `/health/live` y `/health/ready`, non-root)
y `valkey.yaml`.

> **Namespace:** todos los manifiestos declaran `metadata.namespace: conectama`.
> Si el cluster no tiene ese namespace, `kubectl apply` falla con
> `namespaces "conectama" not found`. Antes de aplicar:
> - crear el namespace: `kubectl create namespace conectama`, o
> - cambiar `namespace:` en los 4 archivos (`configmap.yaml`, `secret.yaml`,
>   `deployment.yaml`, `valkey.yaml`) por uno existente.
> Si GoTrue corre en otro namespace que el servicio SMTP (`nervyai`), debe usar
> `opensmtpd.nervyai.svc.cluster.local` como `GOTRUE_SMTP_HOST`.

```bash
# desde la raiz del repositorio
kubectl apply -f k8s/backend/configmap.yaml -f k8s/backend/secret.yaml \
  -f k8s/backend/valkey.yaml -f k8s/backend/deployment.yaml
```

Ajusta `DB_HOST`/`VALKEY_HOST` a los Services reales del cluster. La API no se conecta a
la base durante el build ni asume `localhost`.

## Pruebas

```bash
.venv/bin/python -m pytest -q
```

## Recuperacion de contrasena

La gestiona GoTrue self-hosted. Configura en GoTrue su SMTP

```text
GOTRUE_SMTP_HOST / GOTRUE_SMTP_PORT / GOTRUE_SMTP_USER / GOTRUE_SMTP_PASS
GOTRUE_SMTP_ADMIN_EMAIL / GOTRUE_SITE_URL
GOTRUE_MAILER_AUTOCONFIRM=false
```

y en esta API:

```text
AUTH_PROVIDER=supabase
SUPABASE_URL=http://gotrue:9999
SUPABASE_AUTH_PREFIX=
SUPABASE_JWT_SECRET=<GOTRUE_JWT_SECRET>
SUPABASE_RECOVERY_REDIRECT_URL=https://tu-frontend/reset-password
SUPABASE_SERVICE_ROLE_KEY=<service role key>
```

El flujo es: `POST /auth/forgot-password` → GoTrue envia el correo → el frontend recibe
el token en el enlace → `POST /auth/reset-password`. No se guardan credenciales SMTP en
esta API.
