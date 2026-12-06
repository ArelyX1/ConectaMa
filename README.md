# ConectaMa

Sistema para ConectaMa: backend en **FastAPI + PostgreSQL** y app móvil/web en
**Expo (React Native)**.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `Backend/App` | API FastAPI (auth, permisos, catálogos). |
| `conectaMa-App/frontnew` | Frontend nuevo en Expo/React Native. |
| `k8s/00-DB` | Esquema SQL y seeds de la base. |
| `k8s` | Manifiestos de Kubernetes. |

## Backend con Docker

Requisitos: Docker Desktop.

```powershell
cd Backend/App
docker compose up -d --build
docker compose ps
```

Servicios que levanta `docker-compose.yaml`:

| Servicio | Imagen | Puerto |
| --- | --- | --- |
| `db` | `postgis/postgis:15-3.4` | `5432` |
| `valkey` | `valkey/valkey:8-alpine` | `6379` |
| `backend` | build local (FastAPI) | `8000` |

La API queda en `http://localhost:8000`, con prefijo `/api/v1`.

```powershell
Invoke-RestMethod http://localhost:8000/health
Invoke-RestMethod http://localhost:8000/health/ready
```

Al crear el volumen por primera vez, PostgreSQL ejecuta:

1. `k8s/00-DB/init.sql` — esquema.
2. `k8s/00-DB/permission-inserts.sql` — permisos.
3. `k8s/00-DB/seed-frontnew.sql` — catálogos mínimos (DNI, Pasaporte, LOCAL, Perú).

Si el volumen ya existía, esos scripts no se vuelven a ejecutar. Para
recrearlo (borra los datos):

```powershell
docker compose down -v
docker compose up -d --build
```

Logs:

```powershell
docker compose logs -f backend
```

Detener:

```powershell
docker compose down
```

## Frontend con Expo

```powershell
cd conectaMa-App
npm install
npx expo start -c
```

- `w`: abrir en el navegador.
- `a`: abrir en el emulador de Android.
- Celular físico: escanear el QR con Expo Go.

La URL del backend se detecta automáticamente en `conectaMa-App/frontnew/api/client.ts`.
Para forzarla, crea `conectaMa-App/.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api/v1
```

Cambia la IP por la de tu PC. El celular y la PC deben estar en la misma red y
el puerto `8000` debe estar permitido en el firewall.

## Usuario de prueba

El backend acepta correo o nombre de usuario en `POST /api/v1/auth/login`.

| Campo | Valor |
| --- | --- |
| Usuario | `admin` |
| Correo | `arelyx1@conectama.pe` |
| Contraseña | definida localmente (no se versiona) |

> Las credenciales de prueba son solo para desarrollo local. Cámbialas antes de
> publicar el repositorio o desplegar a producción.

## Variables de entorno

- Backend: copia `Backend/App/.env.example` a `Backend/App/.env` y ajusta los
  valores. El archivo `.env` está ignorado por git.
- Frontend: copia `conectaMa-App/.env.example` a `conectaMa-App/.env` si
  necesitas fijar `EXPO_PUBLIC_API_URL`.

Nunca subas `.env`, claves de Firebase, tokens de Cloudflare ni certificados.

## Seguridad

Este repositorio no debe contener credenciales reales. Antes de publicarlo,
revisa:

- `.env` y variantes (excepto `.env.example`).
- `*firebase-adminsdk*.json` (clave privada de Firebase Admin).
- `google-services.json` y `GoogleService-Info.plist`.
- `k8s/**/secret.yaml` (usa `secret.example.yaml` como plantilla).
- Certificados: `*.pem`, `*.key`, `*.p12`, `*.jks`, `*.keystore`.

Si alguna credencial ya fue publicada, rótala y límpiala del historial de git.
