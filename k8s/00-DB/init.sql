CREATE EXTENSION postgis;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


CREATE TABLE public."S01BOUNDARIE" (
	nUidGadm 		INTEGER 			PRIMARY KEY,
	cGid0 			VARCHAR(5),
	cName0 			VARCHAR(100),
	cVarname0 		VARCHAR(150),
    cGid1 			VARCHAR(20),
	cName1 			VARCHAR(100),
    cVarname1 		TEXT,
	cNlName1 		VARCHAR(150),
    cIso1 			VARCHAR(20),
    cHasc1 			VARCHAR(20),
    cCc1 			VARCHAR(20),
    cType1 			VARCHAR(50),
    cEngtype1 		VARCHAR(50),
    cValidfr1 		VARCHAR(20),
    cGid2 			VARCHAR(20),
    cName2 			VARCHAR(100),
    cVarname2 		TEXT,
    cNlName2 		VARCHAR(150),
    cHasc2 			VARCHAR(20),
    cCc2 			VARCHAR(20),
    cType2 			VARCHAR(50),
    cEngtype2 		VARCHAR(50),
    cValidfr2 		VARCHAR(20),
    cGid3 			VARCHAR(20),
    cName3 			VARCHAR(100),
    cVarname3 		TEXT,
    cNlName3 		VARCHAR(150),
    cHasc3 			VARCHAR(20),
    cCc3 			VARCHAR(20),
    cType3 			VARCHAR(50),
    cEngtype3 		VARCHAR(50),
    cValidfr3 		VARCHAR(20),
    cGid4 			VARCHAR(20),
    cName4 			VARCHAR(100),
    cType4 			VARCHAR(50),
    cEngtype4 		VARCHAR(50),
    cGid5 			VARCHAR(20),
    cName5 			VARCHAR(100),
    cType5 			VARCHAR(50),
    cEngtype5 		VARCHAR(50),
    cSovereign 		VARCHAR(100),
    cGovernedby 	VARCHAR(100),
    cDisputedby 	TEXT,
    cRegion 		VARCHAR(100),
    cContinent 		VARCHAR(50),
    cCountry 		VARCHAR(100),
    nShapeLength 	DOUBLE 				PRECISION,
    nShapeArea 		DOUBLE 				PRECISION,
    gGeom 		GEOMETRY(MultiPolygon, 4326)
);

CREATE INDEX idx_s01boundarie_name0 ON "S01BOUNDARIE"(cName0);
CREATE INDEX idx_s01boundarie_name1 ON "S01BOUNDARIE"(cName1);
CREATE INDEX idx_s01boundarie_name2 ON "S01BOUNDARIE"(cName2);
CREATE INDEX idx_s01boundarie_name3 ON "S01BOUNDARIE"(cName3);
CREATE INDEX idx_s01boundarie_country ON "S01BOUNDARIE"(cCountry);
CREATE INDEX idx_s01boundarie_uid ON "S01BOUNDARIE"(nUidGadm);
CREATE INDEX idx_s01boundarie_ggeom ON "S01BOUNDARIE" USING GIST (gGeom);


-- =============================================================================
--  FUNCION: fn_validate_country_iso
--  TRIGGER: tr_validate_country_before_insert
--  TABLA  : S01IDENTIFICATION_TYPE
--  MOMENTO: BEFORE INSERT OR UPDATE
-- -----------------------------------------------------------------------------
--  DESCRIPCION: Valida que el codigo de pais (NEW.ccountryiso) exista en la
--  tabla S01BOUNDARIE (columna cgid0). Si no existe, lanza una excepcion con
--  el codigo invalido y se cancela la operacion INSERT/UPDATE.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.fn_validate_country_iso()
 RETURNS trigger
 LANGUAGE plpgsql
 AS $function$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM "S01BOUNDARIE" WHERE cgid0 = NEW.ccountryiso LIMIT 1) THEN
        RAISE EXCEPTION 'El codigo de pais % no existe en la tabla de fronteras', NEW.ccountryiso;
    END IF;
    RETURN NEW;
END;
$function$;



CREATE TABLE public."S01ACCOUNT_PROVIDER" (
	nidaccountprovider  SERIAL			PRIMARY KEY,
	cname				VARCHAR(50)		NOT NULL,
	bisactive			BOOL			DEFAULT TRUE
);


CREATE TABLE public."S01IDENTIFICATION_TYPE" (
	nididentificationtype	SERIAL			PRIMARY KEY,
	ccountryiso				CHAR(3)			NOT NULL	DEFAULT 'PE',
	ccode					VARCHAR(5),
	cname					VARCHAR(100)	NOT NULL,
	nminlength				INTEGER			NOT NULL	DEFAULT 1,
	nmaxlength				INTEGER,
	bisnumeric				BOOL			DEFAULT TRUE,
	cregex					VARCHAR(100),
	bisactive				BOOL			DEFAULT TRUE,
	tcreatedat				TIMESTAMPTZ		DEFAULT NOW(),

	CONSTRAINT uq_country_code          UNIQUE (ccountryiso, ccode),
	CONSTRAINT uq_country_document_name UNIQUE (ccountryiso, cname)
);



-- =============================================================================
--  FUNCION: fn_validate_person_document
--  TRIGGER: tr_validate_person_document_before_upsert
--  TABLA  : S02PERSON
--  MOMENTO: BEFORE INSERT OR UPDATE
-- -----------------------------------------------------------------------------
--  DESCRIPCION: Valida el numero de documento (NEW.cididentificationnumber) de
--  la persona. Obtiene el patron cregex y el nombre del tipo de identificacion
--  (S01IDENTIFICATION_TYPE) segun NEW.nididentificationtype; si el documento
--  no cumple el patron (expresion regular), lanza una excepcion mostrando el
--  tipo y el patron esperado, y se cancela la operacion.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.fn_validate_person_document()
 RETURNS trigger
 LANGUAGE plpgsql
 AS $function$
DECLARE
    v_regex VARCHAR(100);
    v_name VARCHAR(100);
BEGIN
    SELECT cregex, cname
    INTO v_regex, v_name
    FROM "S01IDENTIFICATION_TYPE"
    WHERE nididentificationtype = NEW.nididentificationtype;

    IF NEW.cididentificationnumber !~ v_regex THEN
        RAISE EXCEPTION 'El numero de documento % no es valido para el tipo %. Debe cumplir el patron: %',
            NEW.cididentificationnumber, v_name, v_regex;
    END IF;

    RETURN NEW;
END;
$function$;




CREATE TABLE public."S02PERSON" (
	uidperson				UUID			PRIMARY KEY DEFAULT gen_random_uuid(),
	cname					VARCHAR(50)		NOT NULL,
	cmiddlename				VARCHAR(50),
	cmaternalsurname		VARCHAR(50)		NOT NULL,
	cpaternalsurname		VARCHAR(50),
	dBirthDate              DATE            CHECK (dBirthDate <= CURRENT_DATE),
	nididentificationtype	INTEGER			NOT NULL	REFERENCES "S01IDENTIFICATION_TYPE"(nididentificationtype),
	cididentificationnumber	VARCHAR(20)		NOT NULL,
	tcreatedat				TIMESTAMPTZ		DEFAULT NOW(),
	tmodifiedat				TIMESTAMPTZ,
	nbirthplacegadm			INTEGER			REFERENCES "S01BOUNDARIE"(nuidgadm),
	nresidenceplacegadm		INTEGER			REFERENCES "S01BOUNDARIE"(nuidgadm),
	bisactive				BOOL			DEFAULT TRUE,

	CONSTRAINT uq_person_identification UNIQUE (nididentificationtype, cididentificationnumber)
);

CREATE TABLE public."S02USER" (
	uiduser				UUID			PRIMARY KEY DEFAULT gen_random_uuid()
										REFERENCES "S02PERSON"(uidperson),
	cusername			VARCHAR(20)		NOT NULL,
	cemail				VARCHAR(100)	NOT NULL,
	tlatestaccess		TIMESTAMPTZ,
	tcreatedat			TIMESTAMPTZ		DEFAULT NOW(),
	bisactive			BOOL			DEFAULT TRUE,
	chashedpassword		VARCHAR(256)	NOT NULL,
	csalt				VARCHAR,
	nidaccountprovider	INTEGER			REFERENCES "S01ACCOUNT_PROVIDER"(nidaccountprovider),
	cproviderid			VARCHAR(255),
	bemailverified		BOOL			DEFAULT FALSE,
	cphotourl			VARCHAR,

	CONSTRAINT uq_user_email UNIQUE (cemail)
);

CREATE TABLE public."S02ROLE" (
	nidrole			SERIAL			PRIMARY KEY,
	cname			VARCHAR(50)		NOT NULL,
	cdescription	TEXT,
	bissystemrole	BOOL			DEFAULT FALSE,
	bisactive		BOOL			DEFAULT TRUE,
	tcreatedat		TIMESTAMPTZ		DEFAULT NOW(),

	CONSTRAINT uq_role_name UNIQUE (cname)
);


CREATE TABLE public."S02PERSON_ROLE" (
	nidrole			INTEGER			NOT NULL	REFERENCES "S02ROLE"(nidrole) ON DELETE CASCADE,
	uidperson		UUID			NOT NULL	REFERENCES "S02PERSON"(uidperson) ON DELETE CASCADE,
	tcreatedat		TIMESTAMPTZ		DEFAULT NOW(),

	CONSTRAINT "S02PERSON_ROLE_pkey" PRIMARY KEY (nidrole, uidperson)
);


-- =============================================================================
--  FUNCION: fn_prevent_last_role_delete
--  TRIGGER: trg_prevent_last_role_delete
--  TABLA  : S02PERSON_ROLE
--  MOMENTO: BEFORE DELETE
-- -----------------------------------------------------------------------------
--  DESCRIPCION: Impide que se elimine el ultimo rol de una persona.
--  Cuenta cuantos roles tiene la persona (OLD.nidperson) en S02PERSON_ROLE;
--  si quedan 1 o menos, lanza una excepcion y se cancela el DELETE.
--  Garantiza que toda persona mantenga siempre al menos un rol.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.fn_prevent_last_role_delete()
 RETURNS trigger
 LANGUAGE plpgsql
 AS $function$
DECLARE
    role_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO role_count
    FROM "S02PERSON_ROLE"
    WHERE uidperson = OLD.uidperson;

    IF role_count <= 1 THEN
        RAISE EXCEPTION 'No se puede eliminar el ultimo rol de una persona. Cada persona debe tener al menos un rol.';
    END IF;

    RETURN OLD;
END;
$function$;

CREATE TABLE public."S02PERMISSION" (
	nidpermission	SERIAL			PRIMARY KEY,
	ccode			VARCHAR(50)		NOT NULL,
	cname			VARCHAR(100)	NOT NULL,
	cdescription	TEXT,
	cmodule			VARCHAR(50),
	bisactive		BOOL			DEFAULT TRUE,
	tcreatedat		TIMESTAMPTZ		DEFAULT NOW(),

	CONSTRAINT uq_permission_code UNIQUE (ccode)
);


CREATE TABLE public."S02ROLE_PERMISSION" (
	nidrole			INTEGER			NOT NULL	REFERENCES "S02ROLE"(nidrole) ON DELETE CASCADE,
	nidpermission	INTEGER			NOT NULL	REFERENCES "S02PERMISSION"(nidpermission) ON DELETE CASCADE,
	tcreatedat		TIMESTAMPTZ		DEFAULT NOW(),

	CONSTRAINT "S02ROLE_PERMISSION_pkey" PRIMARY KEY (nidrole, nidpermission)
);


CREATE TRIGGER tr_validate_country_before_insert BEFORE INSERT OR UPDATE ON public."S01IDENTIFICATION_TYPE" FOR EACH ROW EXECUTE FUNCTION fn_validate_country_iso();

CREATE TRIGGER tr_validate_person_document_before_upsert BEFORE INSERT OR UPDATE ON public."S02PERSON" FOR EACH ROW EXECUTE FUNCTION fn_validate_person_document();

CREATE TRIGGER trg_prevent_last_role_delete BEFORE DELETE ON public."S02PERSON_ROLE" FOR EACH ROW EXECUTE FUNCTION fn_prevent_last_role_delete();


CREATE TABLE public."S03PAYMENT_METHOD"(
	nIdPaymentMethod SERIAL PRIMARY KEY,
    
    -- Tipo general (CASH, BANK, GATEWAY, E-WALLET)
    cType VARCHAR(50) NOT NULL, 
    
    -- C├│digo est├índar (Sugerido usar c├│digos SUNAT o ISO) Especificar el pais
    cCountryiso VARCHAR(20) NOT NULL UNIQUE, 
    
    cName VARCHAR(100) NOT NULL,
    
    -- L├│gica de procesamiento
    bIsGateway BOOLEAN DEFAULT TRUE,
    cGatewayProvider VARCHAR(100), -- 'STRIPE', 'CULQI', 'NIUBIZ'
    
    -- Configuraci├│n din├ímica (Credenciales, Endpoints, etc.)
    jConfig JSONB DEFAULT '{}'::JSONB, 
    
    bIsActive BOOLEAN DEFAULT TRUE,
    tCreatedAt TIMESTAMPTZ DEFAULT NOW(),
    tModifiedAt TIMESTAMPTZ
);

CREATE TRIGGER tr_validate_country_before_insert BEFORE INSERT OR UPDATE ON public."S03PAYMENT_METHOD" FOR EACH ROW EXECUTE FUNCTION fn_validate_country_iso();


CREATE TABLE public."S03PAYMENT"(
	nIdPayment 			UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Multitenancy y Origen (Crucial para reportes r├ípidos)
    uIdUserSend 		UUID NOT NULL REFERENCES public."S02USER"(uIdUser),
    uIdUserRecv 		UUID NOT NULL REFERENCES public."S02USER"(uIdUser),
    CONSTRAINT chk_different_users CHECK (uIdUserSend <> uIdUserRecv),
    -- Relaciones
    nIdPaymentMethod 	INTEGER NOT NULL REFERENCES public."S03PAYMENT_METHOD"(nIdPaymentMethod),
    
    
    -- Seguridad Financiera
    cIdempotencyKey 	VARCHAR(64) NOT NULL UNIQUE,
    cPaymentNumber 		VARCHAR(20) NOT NULL UNIQUE, -- Ej: 'PAY-2026-00001'
    
    -- Montos (Usamos NUMERIC para evitar errores de redondeo de punto flotante)
    nTotalAmount 		NUMERIC(14,2) NOT NULL CHECK (nTotalAmount > 0), -- Lo que paga el emisor (Ej: 100.00)
    nPlatformFee 		NUMERIC(14,2) NOT NULL DEFAULT 0.00,             -- Tu 10% (Ej: 10.00)
    nReceiverAmount 	NUMERIC(14,2) NOT NULL DEFAULT 0.00,          -- El 90% para el receptor (Ej: 90.00)
    nGatewayFee 		NUMERIC(14,2) NOT NULL DEFAULT 0.00,              -- Comisi├│n que te cobra Mercado Pago
    cCurrency 			VARCHAR(3) DEFAULT 'PEN',                          -- ISO 4217 (PEN, USD)
    
    -- Estado
    cStatus 			VARCHAR(50) NOT NULL DEFAULT 'PENDING'
        CHECK (cStatus IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED')),
    
    -- Metadata del Gateway (Tokens de transacci├│n, IDs de Culqi/Stripe, Errores)
    jGatewayData 		JSONB DEFAULT '{}'::JSONB,
    
    -- Tiempos
    tProcessedAt 		TIMESTAMPTZ,
    tCreatedAt 			TIMESTAMPTZ DEFAULT NOW(),
    tModifiedAt 		TIMESTAMPTZ
);

-- Para buscar r├ípidamente los pagos emitidos o recibidos por un usuario (Historiales / Dashboard)
CREATE INDEX idx_payment_user_send ON public."S03PAYMENT"(uIdUserSend);
CREATE INDEX idx_payment_user_recv ON public."S03PAYMENT"(uIdUserRecv);

-- Para auditor├¡as y webhooks de Mercado Pago (buscar por ID de transacci├│n externo dentro del JSON o por n├║mero)
CREATE INDEX idx_payment_status ON public."S03PAYMENT"(cStatus);

-- ├ìndice GIN para consultar con velocidad dentro de la data cruda del Gateway (ej. buscar por preference_id de MP)
CREATE INDEX idx_payment_gateway_data_gin ON public."S03PAYMENT" USING gin (jGatewayData);



CREATE TABLE public."S04REQUEST"(
    uIdRequest          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    cName               VARCHAR(50)     NOT NULL, -- Ampliado un poco por si acaso (ej. "Instalaci├│n de red el├®ctrica")
    cDescription        TEXT            NOT NULL,
    uIduser             UUID            NOT NULL REFERENCES public."S02USER"(uIduser),
    
    nPrice              NUMERIC(14,2)   NOT NULL CHECK (nPrice >= 0),
    
    bIsActive           BOOLEAN         DEFAULT TRUE,
    tCreatedAt          TIMESTAMPTZ     DEFAULT NOW(),
    tModifiedAt         TIMESTAMPTZ
);

CREATE TABLE public."S04REQUEST_LOG"(
    uIdRequestLog       UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    uIdRequest          UUID            NOT NULL REFERENCES public."S04REQUEST"(uIdRequest) ON DELETE CASCADE,
    
    cStatus             VARCHAR(20)     NOT NULL DEFAULT 'PENDIENTE'
        CHECK (cStatus IN ('PENDIENTE', 'ACEPTADO', 'CANCELADO', 'TERMINADO', 'EN DISPUTA')),
        
    nAgreedPrice        NUMERIC(14,2)   CHECK (nAgreedPrice >= 0),
    
    tCreatedAt          TIMESTAMPTZ     DEFAULT NOW()
);

-- ├ìndice clave para que el log y las b├║squedas por tarea vuelen
CREATE INDEX idx_request_log_task ON public."S04REQUEST_LOG"(uIdRequest);


CREATE TABLE public."S04REQUEST_OFFER"(
    uIdRequestOffer     UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    uIdRequest          UUID            NOT NULL REFERENCES public."S04REQUEST"(uIdRequest) ON DELETE CASCADE,
    uIdUser             UUID            NOT NULL REFERENCES public."S02USER"(uIduser) ON DELETE CASCADE,
    
    -- El precio que propone este usuario espec├¡fico (permite la reoferta)
    nProposedPrice      NUMERIC(14,2)   NOT NULL CHECK (nProposedPrice >= 0),
    cMessage            TEXT,           -- Nota o mensaje opcional del postulante (ej. "Tengo experiencia en esto, lo hago hoy")
    
    cStatus             VARCHAR(20)     NOT NULL DEFAULT 'PENDIENTE'
        CHECK (cStatus IN ('PENDIENTE', 'ACEPTADO', 'RECHAZADO', 'CANCELADO')),
        
    tCreatedAt          TIMESTAMPTZ     DEFAULT NOW(),
    tModifiedAt         TIMESTAMPTZ,
    
    -- Restricci├│n opcional: Un usuario solo puede tener una oferta activa por solicitud a la vez
    CONSTRAINT uq_request_user_offer UNIQUE (uIdRequest, uIdUser)
);

-- ├ìndices clave para consultas r├ípidas de feed y notificaciones
CREATE INDEX idx_request_offer_request ON public."S04REQUEST_OFFER"(uIdRequest);
CREATE INDEX idx_request_offer_user ON public."S04REQUEST_OFFER"(uIdUser);


-- 1. Tabla principal de Calificaci├│n (Vinculada a la tarea para seguridad y al usuario evaluado)
CREATE TABLE public."S04RATING" (
    uIdRating           UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    uIdRequest          UUID            NOT NULL REFERENCES public."S04REQUEST"(uIdRequest) ON DELETE CASCADE,
    
    uIdUserEvaluator    UUID            NOT NULL REFERENCES public."S02USER"(uIduser),
    uIdUserEvaluated    UUID            NOT NULL REFERENCES public."S02USER"(uIduser),
    
    nScore              SMALLINT        NOT NULL CHECK (nScore BETWEEN 1 AND 5),
    tCreatedAt          TIMESTAMPTZ     DEFAULT NOW(),
    
    CONSTRAINT unique_user_rating_per_task UNIQUE (uIdRequest, uIdUserEvaluator)
);

-- 2. Tabla independiente para el Comentario / Rese├▒a (Relaci├│n 1 a 1 o 1 a N con el rating)
CREATE TABLE public."S04RATING_COMMENT" (
    uIdComment          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    uIdRating           UUID            NOT NULL UNIQUE REFERENCES public."S04RATING"(uIdRating) ON DELETE CASCADE,
    
    cComment            TEXT            NOT NULL CHECK (length(cComment) <= 500), -- L├¡mite sano para rese├▒as
    tCreatedAt          TIMESTAMPTZ     DEFAULT NOW(),
    tModifiedAt         TIMESTAMPTZ
);

-- ├ìndices clave para rendimiento
CREATE INDEX idx_rating_evaluated_user ON public."S04RATING"(uIdUserEvaluated);
CREATE INDEX idx_comment_rating ON public."S04RATING_COMMENT"(uIdRating);



