#!/usr/bin/env python3
"""Carga catalogos minimos despues de importar S01BOUNDARIE.

- S01ACCOUNT_PROVIDER: LOCAL, GOOGLE, APPLE
- S01IDENTIFICATION_TYPE: tipos por pais (DNI/PASAPORTE en PER, genericos)
- S03PAYMENT_METHOD: un metodo por pais (el esquema lo exige unico por pais)

Es idempotente: se puede ejecutar varias veces.
"""

from __future__ import annotations

import argparse
import logging
import os
import sys

import psycopg2

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("seed_catalogs")


def connect(dsn: str | None):
    if dsn:
        return psycopg2.connect(dsn)
    kwargs = {
        "dbname": os.getenv("DB_NAME", "conectama"),
        "user": os.getenv("DB_USER", "arelyxl"),
        "password": os.getenv("DB_PASSWORD", ""),
        "host": os.getenv("DB_HOST", "localhost"),
        "port": os.getenv("DB_PORT", "5432"),
    }
    try:
        return psycopg2.connect(**kwargs)
    except psycopg2.OperationalError:
        kwargs["host"] = "/var/run/postgresql"
        return psycopg2.connect(**kwargs)


def seed_providers(cur) -> None:
    for name in ("LOCAL", "GOOGLE", "APPLE"):
        cur.execute(
            'INSERT INTO "S01ACCOUNT_PROVIDER" ("cname", "bisactive") '
            'SELECT %s, true WHERE NOT EXISTS '
            '(SELECT 1 FROM "S01ACCOUNT_PROVIDER" WHERE lower("cname") = lower(%s))',
            (name, name),
        )
    logger.info("Proveedores de cuenta cargados")


def seed_identification_types(cur) -> None:
    cur.execute(
        'SELECT DISTINCT "cgid0", "cname0" FROM "S01BOUNDARIE" '
        'WHERE "cgid0" IS NOT NULL ORDER BY "cgid0"'
    )
    countries = cur.fetchall()
    if not countries:
        logger.warning("S01BOUNDARIE esta vacia: importa fronteras primero")
        return

    for iso, _name in countries:
        iso = (iso or "").strip().upper()
        if not iso:
            continue
        if iso == "PER":
            rows = [
                ("DNI", "Documento Nacional de Identidad", 8, 8, True, r"^[0-9]{8}$"),
                ("PAS", "Pasaporte", 9, 12, False, r"^[A-Za-z0-9]{9,12}$"),
                ("CE", "Carnet de Extranjeria", 9, 12, True, r"^[0-9]{9,12}$"),
            ]
        else:
            rows = [
                ("NID", "Documento Nacional de Identidad", 1, 30, False, None),
                ("PAS", "Pasaporte", 5, 20, False, None),
            ]
        for code, name, min_len, max_len, numeric, regex in rows:
            cur.execute(
                'INSERT INTO "S01IDENTIFICATION_TYPE" '
                '("ccountryiso", "ccode", "cname", "nminlength", "nmaxlength", '
                ' "bisnumeric", "cregex", "bisactive", "tcreatedat") '
                'VALUES (%s, %s, %s, %s, %s, %s, %s, true, now()) '
                'ON CONFLICT ("ccountryiso", "ccode") DO NOTHING',
                (iso, code, name, min_len, max_len, numeric, regex),
            )
    logger.info("Tipos de documento cargados para %s paises", len(countries))


def seed_payment_methods(cur) -> None:
    cur.execute(
        'SELECT DISTINCT "cgid0", "cname0" FROM "S01BOUNDARIE" '
        'WHERE "cgid0" IS NOT NULL ORDER BY "cgid0"'
    )
    countries = cur.fetchall()
    for iso, _name in countries:
        iso = (iso or "").strip().upper()
        if not iso:
            continue
        cur.execute(
            'INSERT INTO "S03PAYMENT_METHOD" '
            '("ctype", "ccountryiso", "cname", "bisgateway", "cgatewayprovider", '
            ' "jconfig", "bisactive", "tcreatedat") '
            "VALUES ('CASH', %s, 'Efectivo', false, NULL, '{}'::jsonb, true, now()) "
            'ON CONFLICT ("ccountryiso") DO NOTHING',
            (iso,),
        )
    logger.info("Metodos de pago cargados para %s paises", len(countries))


def main() -> int:
    parser = argparse.ArgumentParser(description="Cargar catalogos base de ConectaMa")
    parser.add_argument("--dsn", default=os.getenv("DATABASE_URL_PSYCOPG") or os.getenv("DATABASE_URL"))
    args = parser.parse_args()

    conn = connect(args.dsn)
    try:
        with conn.cursor() as cur:
            seed_providers(cur)
            seed_identification_types(cur)
            seed_payment_methods(cur)
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    logger.info("Catalogos cargados")
    return 0


if __name__ == "__main__":
    sys.exit(main())
