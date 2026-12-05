# Manifiestos del backend ConectaMa (`k8s/backend`)

Contenido movido desde `Backend/App/k8s/` para centralizar todo Kubernetes en `k8s/`.

| Archivo | Recursos | Estado en el cluster |
|---|---|---|
| `configmap.yaml` | ConfigMap `conectama-api-config` | ✅ Aplicado (namespace `conectama`) |
| `secret.yaml` | Secret `conectama-api-secret` | ✅ Aplicado (con valores de ejemplo) |
| `valkey.yaml` | Deployment + Service `valkey` / `valkey-service` | ✅ Aplicado y `Running` |
| `deployment.yaml` | Deployment + Service `conectama-api` | ⏳ Pendiente: la imagen no existe |

## Namespace

Todos los manifiestos usan `metadata.namespace: conectama`. El namespace debe
existir antes de aplicar:

```bash
kubectl create namespace conectama
```

Si el namespace `conectama` no existe, `kubectl apply` falla con
`namespaces "conectama" not found`. Alternativa: cambiar `namespace:` en los 4
archivos por uno existente.

## Orden de despliegue

```bash
# desde la raiz del repositorio

# 1. Namespace (si no existe)
kubectl create namespace conectama

# 2. Configuracion y secretos (editar antes los valores reales)
kubectl apply -f k8s/backend/configmap.yaml
kubectl apply -f k8s/backend/secret.yaml

# 3. Dependencias
kubectl apply -f k8s/backend/valkey.yaml

# 4. API (requiere la imagen disponible)
kubectl apply -f k8s/backend/deployment.yaml
```

## Prerrequisitos que faltan para la API

1. **Imagen `conectama-api:latest`**: no está en el nodo ni en un registry. Debe
   construirse (`docker build -t conectama-api:latest Backend/App`) y subirse a un
   registry accesible, o cargarse en el nodo. Si no, el pod queda en
   `ImagePullBackOff`.
2. **PostgreSQL `conectama-db-service`**: el ConfigMap apunta a ese Service y no
   existe en el cluster.
3. **Secretos reales**: `k8s/backend/secret.yaml` trae valores de ejemplo
   (`cambia-esta-password`). Reemplazarlos por los reales antes del despliegue.
4. **GoTrue**: si corre en otro namespace, usar
   `opensmtpd.nervyai.svc.cluster.local` como `GOTRUE_SMTP_HOST`.

## Verificación

```bash
kubectl -n conectama get all,configmap,secret
kubectl -n conectama rollout status deploy/valkey
kubectl -n conectama rollout status deploy/conectama-api   # cuando exista la imagen
```

## Estado al documentar

- Namespace `conectama`: creado.
- `configmap/conectama-api-config`: aplicado (36 claves).
- `secret/conectama-api-secret`: aplicado (7 claves, valores de ejemplo).
- `deployment/valkey`: 1/1 Running; `service/valkey-service` ClusterIP 6379.
- `deployment/conectama-api`: **no aplicado** (imagen y base de datos pendientes).

## Notas

- `GOTRUE_SMTP_SENDER_NAME=ConectaMa-noReply` está en el ConfigMap. Solo lo lee
  GoTrue al enviar el correo de recuperación; el comando de prueba con `sendmail`
  no lo usa.
- El relay SMTP corre en `nervyai`: `opensmtpd:25` (ver `k8s/OPENSMTPD/README.md`).
- Recuerda `kubectl -n conectama rollout restart deploy/...` después de cambiar
  ConfigMap o Secret.
