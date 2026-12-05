# OpenSMTPD (relay de salida) — módulo externo de nervyai

> Historial completo de la implementación, problemas y guía de renombrado:
> [`HISTORIAL.md`](./HISTORIAL.md)

Servicio de correo que **nervyai** provee a **ConectaMa**. Envía correos como
`noreply@nervyai.xyz` (recuperación de contraseña, avisos) reenviándolos a un
smarthost SMTP. Solo envío: no recibe correo de Internet.

| Quién | Responsabilidad |
|---|---|
| **nervyai** | Dueño del servicio: imagen, Deployment, Service, Secret, smarthost. Namespace `nervyai`. |
| **ConectaMa** | Consumidor: GoTrue envía por SMTP a `opensmtpd:25`. Namespace `conectama`. |

## Imagen

`arelyxl/nervyai-smtpd:latest` en Docker Hub (amd64; el nodo del cluster es amd64).

```bash
# Reconstruir y subir solo si cambia Dockerfile/entrypoint.sh:
docker buildx build -t arelyxl/nervyai-smtpd:latest --platform linux/amd64 --push k8s/OPENSMTPD
```

## Despliegue en el cluster

```bash
# 1. Secret con las credenciales del smarthost (Brevo).
#    RELAY_USER = login SMTP del proveedor (NO el remitente).
#    RELAY_PASSWORD = SMTP key tal cual te la da el proveedor (sin base64).
kubectl -n nervyai create secret generic opensmtpd-relay \
  --from-literal=RELAY_USER='c6d1ec001@smtp-brevo.com' \
  --from-literal=RELAY_PASSWORD='xsmtpsib-...'

# 2. ConfigMap + Deployment + Service
kubectl apply -f k8s/OPENSMTPD/opensmtpd.yaml

# 3. Verificar
kubectl -n nervyai rollout status deploy/opensmtpd
```

## Cómo probar el envío

La vía que usa GoTrue es SMTP al puerto 25, sin autenticar. Para probar el
nombre visible y el asunto, se ponen en los headers `From:` y `Subject:`.

**Comando probado y funcional** (desde tu máquina, por SSH al servidor del
cluster). Cambia la dirección de destino si quieres:

```bash
ssh -i /home/arelyxl/Downloads/Repos/marcelos-serv.key ubuntu@148.116.107.41 \
  'kubectl -n nervyai exec -i deploy/opensmtpd -- su -s /bin/sh smtpq -c "cat | /usr/sbin/sendmail -f noreply@nervyai.xyz andrycaceres2006@gmail.com"' <<'MAIL'
Subject: Prueba ConectaMa
From: ConectaMa-noReply <noreply@nervyai.xyz>
To: andrycaceres2006@gmail.com

Hola, este es un correo de prueba.
MAIL
```

> `GOTRUE_SMTP_SENDER_NAME` solo lo usa GoTrue al enviar el correo de
> recuperación; `sendmail` no lee variables `GOTRUE_*`. En la prueba manual el
> nombre visible sale del header `From:`. La línea en blanco después de los
> headers es obligatoria.

Resultado esperado en `kubectl -n nervyai logs deploy/opensmtpd`:

```
mta delivery ... result="Ok" stat="250 2.0.0 OK: queued as <...>"
```

## Diagnóstico y lecciones aprendidas

1. **`sendmail: this program must be setgid smtpq`**
   - `/usr/sbin/sendmail` es un symlink a `/usr/sbin/smtpctl`.
   - El binario exige el bit setgid del grupo `smtpq` **y** ejecutarse como el
     usuario `smtpq`. Ejecutarlo como root falla aunque los permisos sean correctos.
   - Correcto: `-rwxr-sr-x root smtpq /usr/sbin/smtpctl` (modo 2755) y ejecutar con
     `su -s /bin/sh smtpq -c ...`.
   - GoTrue no usa `sendmail`: envía por SMTP al puerto 25, así que esto no afecta
     al correo de recuperación.
2. **`502 5.7.0 Please authenticate first`** (Brevo): el relay exige AUTH. Debe
   existir `relaycreds` con `relay <usuario>:<password>` y la acción
   `relay host "smtp+tls://relay@smtp-relay.brevo.com:587" auth <relaycreds>`.
3. **`535 5.7.8 Authentication failed`**: `RELAY_USER` era el remitente
   (`noreply@nervyai.xyz`) y el password estaba guardado en base64. Debe ser el
   login SMTP del proveedor y el token original.
4. **ConfigMap inválido** (`unknown field "metadata.RELAY_HOST"`): las variables
   van en `data`, nunca en `metadata`.

## Variables del ConfigMap

| Variable | Valor actual | Uso |
|---|---|---|
| `SMTP_HOSTNAME` | `mail.nervyai.xyz` | Banner/HELO |
| `RELAY_HOST` | `smtp-relay.brevo.com` | Smarthost |
| `RELAY_PORT` | `587` | Puerto STARTTLS |
| `RELAY_SCHEME` | `smtp+tls` | `smtp+tls`, `smtps` o `smtp+notls` |
| `RELAY_USER` | `c6d1ec001@smtp-brevo.com` | Login SMTP (secreto la password) |
| `ADMIN_EMAIL` | `noreply@nervyai.xyz` | Remitente por defecto y bounces |
| `MAX_MESSAGE_SIZE` | `10M` | Límite por mensaje |
| `MAX_DEFERRED` | `20` | Correos diferidos por host |
| `QUEUE_TTL` | `1d` | Vida de la cola |

## GoTrue (consumidor)

```env
GOTRUE_SMTP_HOST=opensmtpd
GOTRUE_SMTP_PORT=25
GOTRUE_SMTP_ADMIN_EMAIL=noreply@nervyai.xyz
GOTRUE_SMTP_SENDER_NAME=ConectaMa-noReply
GOTRUE_MAILER_AUTOCONFIRM=false
```

Sin `GOTRUE_SMTP_USER/PASS`: OpenSMTPD acepta correo desde redes privadas del
cluster (10/8, 172.16/12, 192.168/16). Fuera del namespace `nervyai` usa
`opensmtpd.nervyai.svc.cluster.local`.

## Recursos

- RAM: request 16Mi / limit 64Mi (uso real ~11Mi). Si hay `OOMKilled`, subir a 96Mi.
- Cola: `emptyDir` 128Mi; si el pod se recrea se pierden los correos pendientes
  (GoTrue reintenta la recuperación).
- Puerto 25/587 solo dentro del cluster (ClusterIP).


kubectl -n nervyai exec -i deploy/opensmtpd -- \
  su -s /bin/sh smtpq -c "cat | /usr/sbin/sendmail -f noreply@nervyai.xyz andrycaceres2006@gmail.com" <<'MAIL'
Subject: Prueba ConectaMa
From: ConectaMa-noReply <noreply@nervyai.xyz>
To: andrycaceres2006@gmail.com

hola papu
MAIL
