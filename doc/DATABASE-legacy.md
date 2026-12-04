# Estructura de Base de Datos - ConectaMa

ConectaMa usa **Firebase** con dos motores de datos:

- **Cloud Firestore** (documentos/colecciones) — datos persistentes.
- **Realtime Database** (árbol JSON) — datos en tiempo real (encargos, alertas, chats).
- **Cloud Storage** — imágenes (perfil y feed).

Proyecto Firebase: `conectama-77417`
- `databaseURL`: `https://conectama-77417-default-rtdb.firebaseio.com`
- `projectId`: `conectama-77417`
- `storageBucket`: `conectama-77417.firebasestorage.app`

Auth: email/contraseña (Firebase Authentication). El `uid` de Auth es la clave de `Users/{uid}`.

---

## 1. Cloud Firestore

### 1.1 Colección `Users` (con `u` mayúscula)

Documento: `Users/{uid}`

| Campo | Tipo | Descripción | Fuente |
|---|---|---|---|
| `nombres` | string | Nombres del usuario | RegisterService |
| `apellidos` | string | Apellidos | RegisterService |
| `correo` | string | Correo electrónico | RegisterService |
| `email` | string | Correo (usado en registerUser de UserContext) | UserContext |
| `direccion` | string | Dirección | RegisterService |
| `pais` | string | País | RegisterService |
| `ciudad` | string | Ciudad | RegisterService |
| `dispositivos` | array | Lista de tokens de dispositivo | RegisterService |
| `dispositivo` | string | Token push actual del dispositivo | LoginService, UserContext |
| `profileImage` | string | URL de la foto (Storage) | RegisterService, ProfileImageService |
| `ubicacion` | string/object | `{latitude, longitude}` o '' | RegisterService, UserContext |
| `distancia` | number | Radio de búsqueda (default `20`) | RegisterService |
| `serviciosAnfitrion` | array\<string\> | IDs de servicios como anfitrión | RegisterService, Encargo/AlertaService |
| `serviciosColaborador` | array\<string\> | IDs de servicios como colaborador | RegisterService |
| `valoracionAnfitrion` | string | Valoración (legacy) | RegisterService |
| `valoracionColaborador` | string | Valoración (legacy) | RegisterService |
| `enServicio` | boolean | Rol activo (true = en servicio) | RegisterService, ProfileService.cambiarRol |
| `nroValoracionesAnfitrion` | number | N.º de valoraciones como anfitrión | RegisterService |
| `nroValoracionesColaborador` | number | N.º de valoraciones como colaborador | RegisterService |
| `cantidadValoracionesAnfitrion` | number | Contador usado al calcular promedio | Encargo/AlertaService |
| `cantidadValoracionesColaborador` | number | Contador usado al calcular promedio | Encargo/AlertaService |
| `promedioValoracionAnfitrion` | number | Promedio de valoración como anfitrión | Encargo/AlertaService |
| `promedioValoracionColaborador` | number | Promedio de valoración como colaborador | Encargo/AlertaService |

> Nota: existe inconsistencia entre `nroValoracionesX` (escritura inicial) y `cantidadValoracionesX` / `promedioValoracionX` (usados al valorar). Además `ProfileService` usa `users` en minúscula mientras el resto usa `Users` (mayúscula).

### 1.2 Colección `Feed`

Documento: `Feed/{publicacionId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `...publicacionData` | object | Datos variables de la publicación (autor, texto, imagen, etc.) |
| `likes` | number | Contador de likes (inicia en 0) |
| `likedBy` | array\<uid\> | UIDs de usuarios que dieron like |
| `reportes` | array\<object\> | `{ reporterId, reason, fechaReporte }` |
| `fechaCreacion` | timestamp | `serverTimestamp()` |

Subcolección: `Feed/{publicacionId}/comments/{commentId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `...commentData` | object | `{ userId, userName, text, ... }` |
| `fechaCreacion` | timestamp | `serverTimestamp()` |

### 1.3 Colección `Services`

Documento: `Services/{serviceId}` (el ID = `encargoId` o `alertaId` original)

| Campo | Tipo | Descripción |
|---|---|---|
| `...encargoData` / `...alertaData` | object | Copia del nodo de Realtime Database al finalizar |
| `contraofertaAceptada` | object | Datos de la contraoferta aceptada (incluye `id`) |

---

## 2. Realtime Database

### 2.1 `encargos/{encargoId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `uidUsuario` | string | UID del anfitrión |
| `ubicacion` | object | Ubicación del encargo |
| `estado` | string | `pendiente` \| `en curso` \| `cancelado` |
| `dispositivo` | string | Token push del anfitrión |
| `fechaEncargo` | string | Fecha del encargo |
| `nombreUsuario` | string | Nombre del anfitrión |
| `endAnfitrion` | boolean | Marcado por el anfitrión al terminar |
| `imgUrlUsuario` | string | Imagen del anfitrión |
| `descripcion` | string | Descripción del encargo |
| `oferta` | string/number | Oferta del anfitrión |
| `contraofertas` | object | Mapa de contraofertas |
| `chat` | string | ID del chat (al aceptar contraoferta) |

`encargos/{encargoId}/contraofertas/{contraofertaId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `uidUsuario` | string | UID del colaborador |
| `nombreUsuario` | string | Nombre del colaborador |
| `oferta` | string/number | Oferta del colaborador |
| `dispositivo` | string | Token push del colaborador |
| `estado` | string | `pendiente` \| `aceptada` \| `cancelado` |
| `descripcion` | string | Descripción |
| `fechaEncargo` | string | Fecha |
| `endColaborador` | boolean | Marcado por el colaborador al terminar |
| `encargoId` | string | Referencia al encargo |
| `chat` | string | ID del chat |

### 2.2 `alertas/{alertaId}`

Misma estructura que `encargos`, con diferencias menores:

- En `alertas` la contraoferta guarda `imgUrl` (en `encargos` no se guarda imagen de contraoferta).
- La referencia interna de la contraoferta se llama `alertaId` (en `encargos` es `encargoId`).

`alertas/{alertaId}/contraofertas/{contraofertaId}`

| Campo | Tipo |
|---|---|
| `uidUsuario` | string |
| `nombreUsuario` | string |
| `dispositivo` | string |
| `oferta` | string/number |
| `imgUrl` | string |
| `estado` | string |
| `descripcion` | string |
| `fechaEncargo` | string |
| `endColaborador` | boolean |
| `alertaId` | string |
| `chat` | string |

### 2.3 `chats/{chatId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `encargoId` | string | Encargo o alerta asociado |
| `contraofertaId` | string | Contraoferta aceptada asociada |
| `dispositivoAnfitrion` | string | Token push del anfitrión |
| `dispositivoColaborador` | string | Token push del colaborador |
| `uidAnfitrion` | string | UID del anfitrión |
| `uidColaborador` | string | UID del colaborador |
| `messages` | object | Mapa de mensajes |

`chats/{chatId}/messages/{messageId}`

| Campo | Tipo | Descripción |
|---|---|---|
| `senderId` | string | UID del emisor |
| `text` | string | Texto del mensaje |
| `timestamp` | number | `Date.now()` |

> `AlertaChatService` crea chats con estructura reducida (solo `encargoId`, `contraofertaId`, `messages`).

---

## 3. Cloud Storage

| Ruta | Uso |
|---|---|
| `profileImage/{userId}` | Foto de perfil |
| `feed/{Date.now()}` | Imágenes de publicaciones del feed |

---

## 4. Flujo de datos (resumen)

1. **Registro/Login** → Auth + `Users/{uid}` en Firestore.
2. **Anfitrión crea encargo/alerta** → `encargos/` o `alertas/` en Realtime DB.
3. **Colaborador hace contraoferta** → nodo `contraofertas/` del encargo/alerta.
4. **Anfitrión acepta contraoferta** → crea `chats/{chatId}`, marca estado `en curso`.
5. **Ambas partes terminan** (`endAnfitrion` + `endColaborador`) → copia a `Services/{id}` en Firestore, agrega ID a `Users.serviciosAnfitrion`, borra chat y nodo de Realtime DB.
6. **Feed** → publicaciones, likes, comentarios y reportes en Firestore (`Feed`).

## 5. Notas / inconsistencias detectadas

- `ProfileService.js` escribe/lee `users` (minúscula); el resto usa `Users` (mayúscula).
- Campos de valoración duplicados y con nombres distintos (`valoracionX` vs `promedioValoracionX` vs `cantidadValoracionesX` vs `nroValoracionesX`).
- `FeedService` y `RegisterService`/`ProfileImageService` importan `db` directamente en algunos casos y crean su propia instancia con `getFirestore(app)` en otros.
