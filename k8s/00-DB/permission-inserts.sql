-- ============================================================================
-- ConectaMa - Permisos y roles base
-- Ejecutar despues de k8s/00-DB/init.sql y de cargar los catalogos requeridos.
--
-- Fuentes:
--   - PostgreSQL: doc/DATABASE.md
--       S01ACCOUNT_PROVIDER, S01IDENTIFICATION_TYPE, S01BOUNDARIE,
--       S02PERSON, S02USER, S02ROLE, S02PERMISSION, S02ROLE_PERMISSION,
--       S03PAYMENT, S03PAYMENT_METHOD,
--       S04REQUEST, S04REQUEST_LOG, S04REQUEST_OFFER,
--       S04RATING, S04RATING_COMMENT.
--   - MongoDB: k8s/00-DB/playground-1.mongodb.js
--       S01CHAT, S01MEDIA_ATTACHMENT.
--
-- Contenido:
--   1) Permisos (S02PERMISSION), agrupados por modulo
--   2) Roles base ADMIN y USER (S02ROLE)
--   3) Asignacion rol-permiso (S02ROLE_PERMISSION)
--
-- Idempotente: usa ON CONFLICT para actualizar registros existentes.
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 1) Permisos
--    Modulos:
--      ACCESS            -> acceso a apps y autenticacion
--      ADMIN_DASHBOARD   -> panel administrativo
--      ADMIN_USERS       -> administracion de usuarios
--      ADMIN_ROLES       -> administracion de roles y permisos
--      CONFIG            -> configuracion general y catalogos del sistema
--      CATALOGS          -> lectura de catalogos desde la app
--      PERSONS           -> personas (S02PERSON)
--      USER_ACCOUNT      -> cuentas (S02USER) y asignacion de roles
--      REQUESTS          -> solicitudes (S04REQUEST / S04REQUEST_LOG)
--      OFFERS            -> ofertas (S04REQUEST_OFFER)
--      RATINGS           -> calificaciones (S04RATING / S04RATING_COMMENT)
--      PAYMENTS          -> pagos y metodos de pago (S03*)
--      PROFILE           -> perfil propio o ajeno
--      MEDIA             -> MongoDB S01MEDIA_ATTACHMENT / feed
--      CHAT              -> MongoDB S01CHAT
-- ---------------------------------------------------------------------------
INSERT INTO public."S02PERMISSION" (ccode, cname, cdescription, cmodule, bisactive)
VALUES
  -- ACCESS ------------------------------------------------------------------
  ('ACCESS_ADMIN_APP',          'Acceso a admin app',             'Permite acceder a la aplicacion administrativa.', 'ACCESS', TRUE),
  ('ACCESS_USER_APP',           'Acceso a app de usuario',        'Permite acceder a la aplicacion de usuarios.',     'ACCESS', TRUE),
  ('AUTH_LOGIN',                'Iniciar sesion',                 'Permite autenticarse con proveedor de cuenta.',   'ACCESS', TRUE),
  ('AUTH_LOGOUT',               'Cerrar sesion',                  'Permite cerrar la sesion activa.',                'ACCESS', TRUE),
  ('AUTH_REFRESH_TOKEN',        'Renovar token',                  'Permite refrescar el token de acceso.',           'ACCESS', TRUE),

  -- ADMIN_DASHBOARD ---------------------------------------------------------
  ('ADMIN_DASHBOARD_VIEW',      'Ver dashboard admin',            'Permite acceder al panel administrativo y ver metricas generales.', 'ADMIN_DASHBOARD', TRUE),
  ('ADMIN_DASHBOARD_MANAGE',    'Gestionar dashboard admin',      'Permite configurar widgets, filtros y parametros del dashboard.',    'ADMIN_DASHBOARD', TRUE),

  -- ADMIN_USERS -------------------------------------------------------------
  ('ADMIN_USERS_VIEW',          'Ver usuarios',                   'Permite consultar usuarios y perfiles desde administracion.',        'ADMIN_USERS', TRUE),
  ('ADMIN_USERS_MANAGE',        'Gestionar usuarios',             'Permite activar, desactivar o modificar estado de usuarios.',        'ADMIN_USERS', TRUE),

  -- ADMIN_ROLES -------------------------------------------------------------
  ('ADMIN_ROLES_VIEW',          'Ver roles y permisos',           'Permite consultar roles y permisos del sistema.',                    'ADMIN_ROLES', TRUE),
  ('ADMIN_ROLES_MANAGE',        'Gestionar roles y permisos',     'Permite crear/editar roles y asignar permisos.',                    'ADMIN_ROLES', TRUE),

  -- CONFIG: configuracion general -------------------------------------------
  ('CONFIG_VIEW',               'Ver configuracion',              'Permite consultar la configuracion general del sistema.',           'CONFIG', TRUE),
  ('CONFIG_UPDATE',             'Actualizar configuracion',       'Permite modificar la configuracion general del sistema.',           'CONFIG', TRUE),

  -- CONFIG: proveedores de cuenta (S01ACCOUNT_PROVIDER) --------------------
  ('ACCOUNT_PROVIDER_VIEW',     'Ver proveedores de cuenta',      'Permite consultar proveedores de autenticacion.',                   'CONFIG_ACCOUNT_PROVIDER', TRUE),
  ('ACCOUNT_PROVIDER_CREATE',   'Agregar proveedor de cuenta',    'Permite crear proveedores de autenticacion.',                       'CONFIG_ACCOUNT_PROVIDER', TRUE),
  ('ACCOUNT_PROVIDER_UPDATE',   'Editar proveedor de cuenta',     'Permite editar proveedores de autenticacion.',                      'CONFIG_ACCOUNT_PROVIDER', TRUE),
  ('ACCOUNT_PROVIDER_DEACTIVATE','Desactivar proveedor de cuenta','Permite desactivar proveedores de autenticacion.',                   'CONFIG_ACCOUNT_PROVIDER', TRUE),

  -- CONFIG: tipos de documento (S01IDENTIFICATION_TYPE) --------------------
  ('DOCUMENT_TYPE_VIEW',        'Ver tipos de documento',         'Permite consultar tipos de documento de identidad.',                 'CONFIG_DOCUMENT', TRUE),
  ('DOCUMENT_TYPE_CREATE',      'Agregar tipo de documento',      'Permite crear tipos de documento con longitud y regex.',             'CONFIG_DOCUMENT', TRUE),
  ('DOCUMENT_TYPE_UPDATE',      'Editar tipo de documento',       'Permite editar tipos de documento de identidad.',                    'CONFIG_DOCUMENT', TRUE),
  ('DOCUMENT_TYPE_DEACTIVATE',  'Desactivar tipo de documento',   'Permite desactivar tipos de documento de identidad.',                 'CONFIG_DOCUMENT', TRUE),

  -- CONFIG: metodos de pago (S03PAYMENT_METHOD) ----------------------------
  ('PAYMENT_METHOD_CONFIG_VIEW','Ver metodos de pago (config)',   'Permite consultar metodos de pago desde configuracion.',             'CONFIG_PAYMENT_METHOD', TRUE),
  ('PAYMENT_METHOD_CREATE',     'Agregar metodo de pago',         'Permite crear metodos de pago y su configuracion JSON.',             'CONFIG_PAYMENT_METHOD', TRUE),
  ('PAYMENT_METHOD_UPDATE',     'Editar metodo de pago',          'Permite editar metodos de pago, pasarela y credenciales.',           'CONFIG_PAYMENT_METHOD', TRUE),
  ('PAYMENT_METHOD_DEACTIVATE', 'Desactivar metodo de pago',      'Permite desactivar metodos de pago.',                               'CONFIG_PAYMENT_METHOD', TRUE),

  -- CONFIG: fronteras geograficas (S01BOUNDARIE) ---------------------------
  ('BOUNDARIE_VIEW',            'Ver fronteras',                  'Permite consultar divisiones administrativas GADM.',                  'CONFIG_BOUNDARIE', TRUE),
  ('BOUNDARIE_IMPORT',          'Importar fronteras',             'Permite cargar o actualizar datos geograficos GADM.',                 'CONFIG_BOUNDARIE', TRUE),

  -- CATALOGS: lectura desde la app -----------------------------------------
  ('CATALOG_VIEW',              'Ver catalogos',                  'Permite consultar catalogos activos: documentos, fronteras y metodos de pago.', 'CATALOGS', TRUE),

  -- PERSONS (S02PERSON) -----------------------------------------------------
  ('PERSON_VIEW',               'Ver personas',                   'Permite consultar datos de personas.',                               'PERSONS', TRUE),
  ('PERSON_CREATE',             'Crear persona',                  'Permite registrar una persona.',                                     'PERSONS', TRUE),
  ('PERSON_UPDATE',             'Editar persona',                 'Permite actualizar datos de una persona.',                           'PERSONS', TRUE),

  -- USER_ACCOUNT (S02USER / S02PERSON_ROLE) --------------------------------
  ('USER_ACCOUNT_VIEW',         'Ver cuentas de usuario',         'Permite consultar cuentas y estado de usuarios.',                     'USER_ACCOUNT', TRUE),
  ('USER_ACCOUNT_CREATE',       'Crear cuenta de usuario',        'Permite crear cuentas de usuario.',                                  'USER_ACCOUNT', TRUE),
  ('USER_ACCOUNT_UPDATE',       'Editar cuenta de usuario',       'Permite editar datos de la cuenta de usuario.',                      'USER_ACCOUNT', TRUE),
  ('USER_ACCOUNT_STATUS_MANAGE','Gestionar estado de cuenta',     'Permite activar o desactivar cuentas de usuario.',                    'USER_ACCOUNT', TRUE),
  ('USER_ROLE_ASSIGN',          'Asignar rol a usuario',          'Permite asignar roles a una persona.',                               'USER_ACCOUNT', TRUE),
  ('USER_ROLE_REMOVE',          'Quitar rol a usuario',           'Permite quitar roles a una persona.',                                'USER_ACCOUNT', TRUE),

  -- REQUESTS (S04REQUEST / S04REQUEST_LOG) ---------------------------------
  ('REQUEST_VIEW',              'Ver solicitudes',                'Permite ver solicitudes publicadas en la app.',                      'REQUESTS', TRUE),
  ('REQUEST_VIEW_ALL',          'Ver todas las solicitudes',      'Permite revisar todas las solicitudes desde administracion.',        'REQUESTS', TRUE),
  ('REQUEST_CREATE',            'Publicar solicitud',             'Permite crear/publicar una solicitud de servicio.',                  'REQUESTS', TRUE),
  ('REQUEST_EDIT_OWN',          'Editar solicitud propia',        'Permite editar solicitudes creadas por el mismo usuario.',           'REQUESTS', TRUE),
  ('REQUEST_EDIT_ANY',          'Editar cualquier solicitud',     'Permite editar solicitudes de cualquier usuario desde administracion.', 'REQUESTS', TRUE),
  ('REQUEST_CANCEL_OWN',        'Cancelar solicitud propia',      'Permite cancelar solicitudes creadas por el mismo usuario.',         'REQUESTS', TRUE),
  ('REQUEST_STATUS_MANAGE',     'Gestionar estado de solicitud',  'Permite cambiar el estado de una solicitud.',                        'REQUESTS', TRUE),
  ('REQUEST_LOG_VIEW',          'Ver historial de solicitud',     'Permite consultar el historial de estados de una solicitud.',         'REQUESTS', TRUE),
  ('REQUEST_LOG_VIEW_ALL',      'Ver todo el historial',          'Permite consultar el historial completo desde administracion.',       'REQUESTS', TRUE),

  -- OFFERS (S04REQUEST_OFFER) -----------------------------------------------
  ('REQUEST_OFFER_VIEW',        'Ver ofertas',                    'Permite ver ofertas asociadas a solicitudes.',                       'OFFERS', TRUE),
  ('REQUEST_OFFER_VIEW_ALL',    'Ver todas las ofertas',          'Permite consultar todas las ofertas desde administracion.',           'OFFERS', TRUE),
  ('REQUEST_OFFER_CREATE',      'Enviar oferta',                  'Permite enviar una oferta para aceptar/atender una solicitud.',      'OFFERS', TRUE),
  ('REQUEST_OFFER_ACCEPT',      'Aceptar oferta',                 'Permite aceptar una oferta recibida en una solicitud propia.',       'OFFERS', TRUE),
  ('REQUEST_OFFER_REJECT',      'Rechazar oferta',                'Permite rechazar una oferta recibida en una solicitud propia.',      'OFFERS', TRUE),
  ('REQUEST_OFFER_CANCEL_OWN',  'Cancelar oferta propia',         'Permite cancelar una oferta enviada por el mismo usuario.',          'OFFERS', TRUE),

  -- RATINGS (S04RATING / S04RATING_COMMENT) --------------------------------
  ('RATING_CREATE',             'Crear calificacion',             'Permite calificar una solicitud finalizada.',                        'RATINGS', TRUE),
  ('RATING_VIEW',               'Ver calificaciones',             'Permite consultar calificaciones relacionadas al usuario.',           'RATINGS', TRUE),
  ('RATING_VIEW_ALL',           'Ver todas las calificaciones',   'Permite consultar todas las calificaciones desde administracion.',    'RATINGS', TRUE),
  ('RATING_COMMENT_CREATE',     'Comentar calificacion',          'Permite crear el comentario de una calificacion.',                   'RATINGS', TRUE),
  ('RATING_COMMENT_EDIT_OWN',   'Editar comentario propio',       'Permite editar el comentario propio de una calificacion.',           'RATINGS', TRUE),
  ('RATING_MANAGE',             'Gestionar calificaciones',       'Permite moderar calificaciones y comentarios.',                      'RATINGS', TRUE),

  -- PAYMENTS (S03PAYMENT / S03PAYMENT_METHOD) ------------------------------
  ('PAYMENT_METHOD_VIEW',       'Ver metodos de pago activos',    'Permite consultar metodos de pago activos desde la app.',            'PAYMENTS', TRUE),
  ('PAYMENT_VIEW_OWN',          'Ver mis pagos',                  'Permite consultar pagos enviados o recibidos por el usuario.',       'PAYMENTS', TRUE),
  ('PAYMENT_VIEW_ALL',          'Ver todos los pagos',            'Permite consultar todos los pagos desde administracion.',            'PAYMENTS', TRUE),
  ('PAYMENT_CREATE',            'Crear pago',                     'Permite iniciar un pago entre usuarios.',                            'PAYMENTS', TRUE),
  ('PAYMENT_PROCESS',           'Procesar pago',                  'Permite procesar o confirmar un pago con la pasarela.',               'PAYMENTS', TRUE),
  ('PAYMENT_CANCEL',            'Cancelar pago',                  'Permite cancelar un pago pendiente o en proceso.',                   'PAYMENTS', TRUE),
  ('PAYMENT_REFUND',            'Reembolsar pago',                'Permite marcar un pago como reembolsado.',                           'PAYMENTS', TRUE),

  -- PROFILE -----------------------------------------------------------------
  ('PROFILE_VIEW_OWN',          'Ver perfil propio',              'Permite consultar el perfil propio.',                                'PROFILE', TRUE),
  ('PROFILE_EDIT_OWN',          'Editar perfil propio',           'Permite actualizar datos y foto del perfil propio.',                  'PROFILE', TRUE),
  ('PROFILE_VIEW_ANY',          'Ver cualquier perfil',           'Permite consultar perfiles de otros usuarios desde administracion.',  'PROFILE', TRUE),

  -- MEDIA: MongoDB S01MEDIA_ATTACHMENT / feed ------------------------------
  ('MEDIA_FEED_VIEW',           'Ver feed de media',              'Permite consultar media publica o asociada a una solicitud.',         'MEDIA', TRUE),
  ('MEDIA_VIEW_OWN',            'Ver mi media',                   'Permite consultar archivos subidos por el mismo usuario.',            'MEDIA', TRUE),
  ('MEDIA_VIEW_ALL',            'Ver toda la media',              'Permite consultar todos los archivos desde administracion.',          'MEDIA', TRUE),
  ('MEDIA_UPLOAD',              'Subir media',                    'Permite subir imagenes, videos, audios o documentos.',                'MEDIA', TRUE),
  ('MEDIA_EDIT_OWN',            'Editar mi media',                'Permite editar caption, path o visibilidad de sus archivos.',         'MEDIA', TRUE),
  ('MEDIA_DELETE_OWN',          'Eliminar mi media',              'Permite eliminar logicamente sus archivos.',                         'MEDIA', TRUE),
  ('MEDIA_MODERATE',            'Moderar media',                  'Permite editar, ocultar o eliminar cualquier archivo.',               'MEDIA', TRUE),

  -- CHAT: MongoDB S01CHAT ---------------------------------------------------
  ('CHAT_VIEW_OWN',             'Ver mis chats',                  'Permite consultar chats donde el usuario es participante.',           'CHAT', TRUE),
  ('CHAT_CREATE',               'Crear chat',                     'Permite iniciar un chat de 2 personas.',                             'CHAT', TRUE),
  ('CHAT_SEND_MESSAGE',         'Enviar mensaje',                 'Permite enviar mensajes de texto en el chat.',                       'CHAT', TRUE),
  ('CHAT_ATTACH_MEDIA',         'Adjuntar media al chat',         'Permite enviar archivos media dentro de un mensaje.',                 'CHAT', TRUE),
  ('CHAT_EDIT_OWN_MESSAGE',     'Editar mensaje propio',          'Permite editar mensajes enviados por el mismo usuario.',             'CHAT', TRUE),
  ('CHAT_DELETE_OWN',           'Eliminar chat propio',           'Permite cerrar/eliminar un chat propio.',                           'CHAT', TRUE),
  ('CHAT_MODERATE',             'Moderar chats',                  'Permite revisar o eliminar chats por administracion.',                'CHAT', TRUE)
ON CONFLICT (ccode) DO UPDATE
SET
  cname        = EXCLUDED.cname,
  cdescription = EXCLUDED.cdescription,
  cmodule      = EXCLUDED.cmodule,
  bisactive    = EXCLUDED.bisactive;

-- ---------------------------------------------------------------------------
-- 2) Roles base
-- ---------------------------------------------------------------------------
INSERT INTO public."S02ROLE" (cname, cdescription, bissystemrole, bisactive)
VALUES
  ('ADMIN', 'Administrador: dashboard, configuracion, catalogos, usuarios, moderacion y reportes.', TRUE, TRUE),
  ('USER',  'Usuario de app: publica y acepta requests, gestiona ofertas, pagos, media y chats.', TRUE, TRUE)
ON CONFLICT (cname) DO UPDATE
SET
  cdescription  = EXCLUDED.cdescription,
  bissystemrole = EXCLUDED.bissystemrole,
  bisactive     = EXCLUDED.bisactive;

-- ---------------------------------------------------------------------------
-- 3) Asignacion rol-permiso
--    Agrupado por rol y modulo. SELECT DISTINCT evita duplicados si un permiso
--    se lista mas de una vez (por ejemplo ACCESS_USER_APP para ADMIN y USER).
--    Tambien revoca asignaciones obsoletas de ADMIN/USER que no esten en esta matriz.
-- ---------------------------------------------------------------------------
CREATE TEMP TABLE tmp_conectama_role_permissions (
  role_name       text,
  permission_code text
) ON COMMIT DROP;

INSERT INTO tmp_conectama_role_permissions (role_name, permission_code)
VALUES
  -- ACCESO COMUN: admin y usuario -------------------------------------------
  ('ADMIN', 'ACCESS_USER_APP'),
  ('USER',  'ACCESS_USER_APP'),
  ('ADMIN', 'AUTH_LOGIN'),
  ('USER',  'AUTH_LOGIN'),
  ('ADMIN', 'AUTH_LOGOUT'),
  ('USER',  'AUTH_LOGOUT'),
  ('ADMIN', 'AUTH_REFRESH_TOKEN'),
  ('USER',  'AUTH_REFRESH_TOKEN'),

  -- ADMIN: acceso al dashboard administrativo -------------------------------
  ('ADMIN', 'ACCESS_ADMIN_APP'),
  ('ADMIN', 'ADMIN_DASHBOARD_VIEW'),
  ('ADMIN', 'ADMIN_DASHBOARD_MANAGE'),

  -- ADMIN: usuarios, roles y permisos ---------------------------------------
  ('ADMIN', 'ADMIN_USERS_VIEW'),
  ('ADMIN', 'ADMIN_USERS_MANAGE'),
  ('ADMIN', 'ADMIN_ROLES_VIEW'),
  ('ADMIN', 'ADMIN_ROLES_MANAGE'),
  ('ADMIN', 'PERSON_VIEW'),
  ('ADMIN', 'PERSON_CREATE'),
  ('ADMIN', 'PERSON_UPDATE'),
  ('ADMIN', 'USER_ACCOUNT_VIEW'),
  ('ADMIN', 'USER_ACCOUNT_CREATE'),
  ('ADMIN', 'USER_ACCOUNT_UPDATE'),
  ('ADMIN', 'USER_ACCOUNT_STATUS_MANAGE'),
  ('ADMIN', 'USER_ROLE_ASSIGN'),
  ('ADMIN', 'USER_ROLE_REMOVE'),

  -- ADMIN: configuracion y catalogos ----------------------------------------
  ('ADMIN', 'CONFIG_VIEW'),
  ('ADMIN', 'CONFIG_UPDATE'),
  ('ADMIN', 'ACCOUNT_PROVIDER_VIEW'),
  ('ADMIN', 'ACCOUNT_PROVIDER_CREATE'),
  ('ADMIN', 'ACCOUNT_PROVIDER_UPDATE'),
  ('ADMIN', 'ACCOUNT_PROVIDER_DEACTIVATE'),
  ('ADMIN', 'DOCUMENT_TYPE_VIEW'),
  ('ADMIN', 'DOCUMENT_TYPE_CREATE'),
  ('ADMIN', 'DOCUMENT_TYPE_UPDATE'),
  ('ADMIN', 'DOCUMENT_TYPE_DEACTIVATE'),
  ('ADMIN', 'PAYMENT_METHOD_CONFIG_VIEW'),
  ('ADMIN', 'PAYMENT_METHOD_CREATE'),
  ('ADMIN', 'PAYMENT_METHOD_UPDATE'),
  ('ADMIN', 'PAYMENT_METHOD_DEACTIVATE'),
  ('ADMIN', 'BOUNDARIE_VIEW'),
  ('ADMIN', 'BOUNDARIE_IMPORT'),
  ('ADMIN', 'CATALOG_VIEW'),

  -- ADMIN: solicitudes, ofertas, pagos y calificaciones ---------------------
  ('ADMIN', 'REQUEST_VIEW_ALL'),
  ('ADMIN', 'REQUEST_EDIT_ANY'),
  ('ADMIN', 'REQUEST_STATUS_MANAGE'),
  ('ADMIN', 'REQUEST_LOG_VIEW_ALL'),
  ('ADMIN', 'REQUEST_OFFER_VIEW_ALL'),
  ('ADMIN', 'PAYMENT_VIEW_ALL'),
  ('ADMIN', 'PAYMENT_PROCESS'),
  ('ADMIN', 'PAYMENT_CANCEL'),
  ('ADMIN', 'PAYMENT_REFUND'),
  ('ADMIN', 'RATING_VIEW_ALL'),
  ('ADMIN', 'RATING_MANAGE'),

  -- ADMIN: perfil, media y chat ---------------------------------------------
  ('ADMIN', 'PROFILE_VIEW_OWN'),
  ('ADMIN', 'PROFILE_EDIT_OWN'),
  ('ADMIN', 'PROFILE_VIEW_ANY'),
  ('ADMIN', 'MEDIA_FEED_VIEW'),
  ('ADMIN', 'MEDIA_VIEW_ALL'),
  ('ADMIN', 'MEDIA_UPLOAD'),
  ('ADMIN', 'MEDIA_MODERATE'),
  ('ADMIN', 'CHAT_VIEW_OWN'),
  ('ADMIN', 'CHAT_CREATE'),
  ('ADMIN', 'CHAT_SEND_MESSAGE'),
  ('ADMIN', 'CHAT_ATTACH_MEDIA'),
  ('ADMIN', 'CHAT_MODERATE'),

  -- USER: catalogos y perfil ------------------------------------------------
  ('USER', 'CATALOG_VIEW'),
  ('USER', 'PROFILE_VIEW_OWN'),
  ('USER', 'PROFILE_EDIT_OWN'),

  -- USER: solicitudes -------------------------------------------------------
  ('USER', 'REQUEST_VIEW'),
  ('USER', 'REQUEST_CREATE'),
  ('USER', 'REQUEST_EDIT_OWN'),
  ('USER', 'REQUEST_CANCEL_OWN'),
  ('USER', 'REQUEST_LOG_VIEW'),

  -- USER: ofertas / aceptar requests ----------------------------------------
  ('USER', 'REQUEST_OFFER_VIEW'),
  ('USER', 'REQUEST_OFFER_CREATE'),
  ('USER', 'REQUEST_OFFER_ACCEPT'),
  ('USER', 'REQUEST_OFFER_REJECT'),
  ('USER', 'REQUEST_OFFER_CANCEL_OWN'),

  -- USER: pagos y calificaciones --------------------------------------------
  ('USER', 'PAYMENT_METHOD_VIEW'),
  ('USER', 'PAYMENT_VIEW_OWN'),
  ('USER', 'PAYMENT_CREATE'),
  ('USER', 'RATING_CREATE'),
  ('USER', 'RATING_VIEW'),
  ('USER', 'RATING_COMMENT_CREATE'),
  ('USER', 'RATING_COMMENT_EDIT_OWN'),

  -- USER: media y chat (MongoDB) --------------------------------------------
  ('USER', 'MEDIA_FEED_VIEW'),
  ('USER', 'MEDIA_VIEW_OWN'),
  ('USER', 'MEDIA_UPLOAD'),
  ('USER', 'MEDIA_EDIT_OWN'),
  ('USER', 'MEDIA_DELETE_OWN'),
  ('USER', 'CHAT_VIEW_OWN'),
  ('USER', 'CHAT_CREATE'),
  ('USER', 'CHAT_SEND_MESSAGE'),
  ('USER', 'CHAT_ATTACH_MEDIA'),
  ('USER', 'CHAT_EDIT_OWN_MESSAGE'),
  ('USER', 'CHAT_DELETE_OWN');

-- Revocar permisos obsoletos de los roles base (no toca roles personalizados).
DELETE FROM public."S02ROLE_PERMISSION" rp
USING public."S02ROLE" r, public."S02PERMISSION" p
WHERE rp.nidrole = r.nidrole
  AND rp.nidpermission = p.nidpermission
  AND r.cname IN ('ADMIN', 'USER')
  AND NOT EXISTS (
    SELECT 1
    FROM tmp_conectama_role_permissions t
    WHERE t.role_name = r.cname
      AND t.permission_code = p.ccode
  );

-- Limpiar alias obsoletos de versiones anteriores de este seed, si ya no estan asignados.
DELETE FROM public."S02PERMISSION" p
WHERE p.ccode IN ('ADMIN_REQUESTS_VIEW', 'ADMIN_REQUESTS_MANAGE')
  AND NOT EXISTS (
    SELECT 1
    FROM public."S02ROLE_PERMISSION" rp
    WHERE rp.nidpermission = p.nidpermission
  );

-- Insertar la matriz deseada.
INSERT INTO public."S02ROLE_PERMISSION" (nidrole, nidpermission)
SELECT DISTINCT r.nidrole, p.nidpermission
FROM tmp_conectama_role_permissions t
JOIN public."S02ROLE" r
  ON r.cname = t.role_name
JOIN public."S02PERMISSION" p
  ON p.ccode = t.permission_code
ON CONFLICT (nidrole, nidpermission) DO NOTHING;

DROP TABLE tmp_conectama_role_permissions;

COMMIT;

-- ---------------------------------------------------------------------------
-- Verificacion rapida (opcional)
-- ---------------------------------------------------------------------------
-- SELECT p.cmodule, count(*) AS permisos
-- FROM "S02PERMISSION" p
-- GROUP BY p.cmodule
-- ORDER BY p.cmodule;
--
-- SELECT r.cname, count(*) AS permisos
-- FROM "S02ROLE_PERMISSION" rp
-- JOIN "S02ROLE" r ON r.nidrole = rp.nidrole
-- GROUP BY r.cname
-- ORDER BY r.cname;
--
-- SELECT r.cname, p.cmodule, p.ccode
-- FROM "S02ROLE_PERMISSION" rp
-- JOIN "S02ROLE" r ON r.nidrole = rp.nidrole
-- JOIN "S02PERMISSION" p ON p.nidpermission = rp.nidpermission
-- ORDER BY r.cname, p.cmodule, p.ccode;
