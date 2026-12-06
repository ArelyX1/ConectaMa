-- ============================================================================
-- ConectaMa - catálogos mínimos para probar el registro desde frontnew.
--
-- Se ejecuta después de init.sql y permission-inserts.sql cuando el volumen
-- de PostgreSQL se inicializa por primera vez.
--
-- IDs usados por la app:
--   S01BOUNDARIE.nuidgadm                  = 1  (Perú)
--   S01ACCOUNT_PROVIDER.nidaccountprovider = 1  (LOCAL)
--   S01IDENTIFICATION_TYPE:
--     1 = DNI        (8 dígitos)
--     2 = Pasaporte  (6 a 12 caracteres alfanuméricos)
-- ============================================================================

BEGIN;

INSERT INTO public."S01BOUNDARIE" ("nuidgadm", "cgid0", "cname0")
VALUES (1, 'PE', 'Perú')
ON CONFLICT DO NOTHING;

INSERT INTO public."S01ACCOUNT_PROVIDER" ("nidaccountprovider", "cname", "bisactive")
VALUES (1, 'LOCAL', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public."S01IDENTIFICATION_TYPE"
    ("nididentificationtype", "ccountryiso", "ccode", "cname",
     "nminlength", "nmaxlength", "bisnumeric", "cregex", "bisactive")
VALUES
    (1, 'PE', 'DNI', 'DNI', 8, 8, TRUE, '^[0-9]{8}$', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public."S01IDENTIFICATION_TYPE"
    ("nididentificationtype", "ccountryiso", "ccode", "cname",
     "nminlength", "nmaxlength", "bisnumeric", "cregex", "bisactive")
VALUES
    (2, 'PE', 'PAS', 'Pasaporte', 6, 12, FALSE, '^[A-Za-z0-9]{6,12}$', TRUE)
ON CONFLICT DO NOTHING;

SELECT setval(
    pg_get_serial_sequence('public."S01ACCOUNT_PROVIDER"', 'nidaccountprovider'),
    (SELECT MAX("nidaccountprovider") FROM public."S01ACCOUNT_PROVIDER"),
    TRUE
);

SELECT setval(
    pg_get_serial_sequence('public."S01IDENTIFICATION_TYPE"', 'nididentificationtype'),
    (SELECT MAX("nididentificationtype") FROM public."S01IDENTIFICATION_TYPE"),
    TRUE
);

COMMIT;
