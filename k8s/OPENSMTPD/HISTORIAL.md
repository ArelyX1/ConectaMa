# Historial de la implementación del relay SMTP (OpenSMTPD)

Registro de todo lo hecho para que ConectaMa pueda enviar correos como
`noreply@nervyai.xyz`. El servicio es propiedad de **nervyai** (namespace
`nervyai`) y **ConectaMa** lo consume.

## Objetivo

Enviar correos de recuperación de contraseña (y avisos) desde GoTrue sin que
Oracle Cloud bloquee el envío. Oracle Cloud bloquea el puerto **25 saliente**,
por eso OpenSMTPD reenvía todo a un smarthost (Brevo) por el puerto 587.

## Arquitectura final

```
GoTrue (conectama) --SMTP :25--> opensmtpd (nervyai) --587 TLS+AUTH--> Brevo --> Gmail
```

| Recurso (namespace `nervyai`) | Nombre |
|---|---|
| Deployment | `opensmtpd` |
| Service (ClusterIP 25/587) | `opensmtpd` |
| ConfigMap | `opensmtpd-config` |
| Secret | `opensmtpd-relay` |
| Imagen | `arelyxl/nervyai-smtpd:v1.0` (Docker Hub) |

## Archivos del repositorio

Creados en `k8s/OPENSMTPD/`:

| Archivo | Contenido |
|---|---|
| `Dockerfile` | Alpine 3.21 + paquete `opensmtpd`; imagen mínima (~10 MB) |
| `entrypoint.sh` | Genera `smtpd.conf` y permisos de cola en runtime desde variables de entorno |
| `opensmtpd.yaml` | ConfigMap + Deployment + Service |
| `README.md` | Guía de despliegue, diagnóstico y variables |

Modificados:

| Archivo | Cambio |
|---|---|
| `Backend/App/.env` | `GOTRUE_SMTP_HOST=opensmtpd`, `GOTRUE_SMTP_PORT=25`, remitente `ConectaMa-noReply` |
| `Backend/App/.env.example` | Mismo bloque documentado |
| `k8s/backend/configmap.yaml` | Claves `GOTRUE_SMTP_*` para GoTrue (movido desde `Backend/App/k8s/`) |

Reorganización posterior: todos los manifiestos del backend se movieron de
`Backend/App/k8s/` a `k8s/backend/` (configmap, deployment, secret, valkey), y las
rutas se actualizaron en `Backend/App/README.md` y en esta documentación.

## Configuración aplicada

### OpenSMTPD (ConfigMap)

| Variable | Valor |
|---|---|
| `SMTP_HOSTNAME` | `mail.nervyai.xyz` |
| `RELAY_HOST` | `smtp-relay.brevo.com` |
| `RELAY_PORT` | `587` |
| `RELAY_SCHEME` | `smtp+tls` |
| `RELAY_USER` | `c6d1ec001@smtp-brevo.com` (login SMTP de Brevo) |
| `ADMIN_EMAIL` | `noreply@nervyai.xyz` |
| `MAX_MESSAGE_SIZE` | `10M` |
| `MAX_DEFERRED` | `20` |
| `QUEUE_TTL` | `1d` |

### Secret `opensmtpd-relay`

- `RELAY_USER`: login SMTP de Brevo.
- `RELAY_PASSWORD`: SMTP key de Brevo (`xsmtpsib-...`), **en crudo** (sin base64).

### Recursos del contenedor

- requests: cpu 10m, memoria 16Mi, efímero 16Mi
- limits: cpu 200m, memoria 64Mi, efímero 256Mi
- Cola: `emptyDir` de 128Mi
- Uso real medido: ~11Mi de RAM

### DNS (Cloudflare, zona `nervyai.xyz`)

```
TXT  nervyai.xyz            v=spf1 include:spf.brevo.com include:_spf.mx.cloudflare.net ~all
TXT  brevo-code...          (código de verificación de Brevo, intacto)
CNAME brevo1._domainkey     b1.nervyai-xyz.dkim.brevo.com
CNAME brevo2._domainkey     b2.nervyai-xyz.dkim.brevo.com
TXT  _dmarc                v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com
```

### GoTrue (consumidor)

```env
GOTRUE_SMTP_HOST=opensmtpd
GOTRUE_SMTP_PORT=25
GOTRUE_SMTP_ADMIN_EMAIL=noreply@nervyai.xyz
GOTRUE_SMTP_SENDER_NAME=ConectaMa-noReply
GOTRUE_MAILER_AUTOCONFIRM=false
```

Sin usuario/password: OpenSMTPD acepta correo desde redes privadas del cluster
(10/8, 172.16/12, 192.168/16).

## Problemas encontrados y solución

| Síntoma | Causa | Solución |
|---|---|---|
| `unknown field "metadata.RELAY_HOST"` | Variables dentro de `metadata` del ConfigMap | Moverlas a `data` |
| `sendmail: this program must be setgid smtpq` | `sendmail` es symlink de `smtpctl`; exige setgid del grupo `smtpq` y ejecutarse como usuario `smtpq` | `chown root:smtpq && chmod 2755` y ejecutar con `su -s /bin/sh smtpq -c ...` (GoTrue no usa sendmail, manda por SMTP:25) |
| `502 5.7.0 Please authenticate first` | Brevo exige AUTH | Tabla `relaycreds` + `auth <relaycreds>` en la acción relay |
| `535 5.7.8 Authentication failed` | `RELAY_USER` era el remitente y el password estaba en base64 | Usar el login SMTP de Brevo y el token original |
| Correo aceptado pero no llegaba a Primary | SPF no autorizaba a Brevo | `include:spf.brevo.com` en el SPF |

## Prueba final

```bash
kubectl -n nervyai exec -i deploy/opensmtpd -- \
  su -s /bin/sh smtpq -c "cat | /usr/sbin/sendmail -f noreply@nervyai.xyz destino@example.com"
```

Log esperado:

```
mta delivery ... result="Ok" stat="250 2.0.0 OK: queued as <...>"
```

## Cómo cambiar el nombre (ConectaMa → otro nombre)

No se ejecutó nada de esto; es la guía. Hay que distinguir qué se renombra:

### A) Solo el nombre visible del remitente (lo más simple)

1. `k8s/backend/configmap.yaml` y `Backend/App/.env`: cambiar
   `GOTRUE_SMTP_SENDER_NAME: "ConectaMa-noReply"` por el nuevo nombre.
2. `k8s/OPENSMTPD/README.md`: actualizar la mención del consumidor.
3. `kubectl -n conectama rollout restart deploy/<gotrue>` (GoTrue debe leer la nueva variable).

### B) Nombre de la aplicación/estudios en las anotaciones del módulo SMTP

En `k8s/OPENSMTPD/opensmtpd.yaml`:

- `nervyai.io/dependent-application: conectama` → nuevo nombre
- `nervyai.io/dependent-application: conectama-api` → nuevo nombre
- `nervyai.io/description: "... ConectaMa ..."` → texto nuevo

Luego `kubectl apply -f k8s/OPENSMTPD/opensmtpd.yaml`.

### C) Nombre del proyecto/plataforma completo (mayor alcance)

Hay que tocar, en orden:

1. **Namespace del consumidor**: los manifiestos de `k8s/backend/` usan
   `namespace: conectama`. Si se renombra el namespace:
   `kubectl create namespace <nuevo>` y migrar recursos antes de cambiar los YAML.
2. **App**: `APP_NAME` en `.env`, `configmap.yaml` y el título del README.
3. **Dominio/DNS**: `SUPABASE_RECOVERY_REDIRECT_URL` y el host del tunnel
   (`mail.nervyai.xyz`, `app.conectama...`) en Cloudflare.
4. **Repositorio GitHub**: renombrar en GitHub (`ArelyX1/ConectaMa`) y actualizar
   `git remote set-url origin <nueva-url>`.
5. **Imagen Docker del consumidor**: si existe, renombrar el repositorio en Docker Hub
   y actualizar `image:` en su Deployment.
6. **Este módulo SMTP**: la imagen ya se llama `nervyai-smtpd`; solo cambiarían
   anotaciones/descripciones (sección B).

Orden recomendado: primero App y anotaciones (A/B), después namespace y dominio
(C), y al final el repositorio.
