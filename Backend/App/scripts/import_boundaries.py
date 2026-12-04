#!/usr/bin/env python3
"""Importa las fronteras GADM a public."S01BOUNDARIE".

Fuente: FileGDB GADM 4.1 (capa `gadm`, ~356k features, niveles 0 a 5).

Ejemplo local (Peru completo):
    .venv/bin/python scripts/import_boundaries.py \
        --gdb-path /home/arelyxl/Downloads/Repos/Geo/gadm_410-gdb/gadm_410.gdb \
        --dsn "dbname=conectama user=arelyxl host=/var/run/postgresql" \
        --countries PER --truncate --fast

Todos los paises (niveles 0-2):
    .venv/bin/python scripts/import_boundaries.py --max-level 2 --fast

Carga incremental de niveles 3-5 (sin borrar lo existente):
    .venv/bin/python scripts/import_boundaries.py --min-level 3 --max-level 3 --upsert --fast
    .venv/bin/python scripts/import_boundaries.py --min-level 4 --max-level 4 --upsert --fast
    .venv/bin/python scripts/import_boundaries.py --min-level 5 --max-level 5 --upsert --fast

El modo --fast carga primero a una tabla UNLOGGED con COPY y luego hace un
INSERT ... SELECT con ST_GeomFromWKB, desactivando fsync por sesion y
recreando los indices al final (incluso si falla).
"""

from __future__ import annotations

import argparse
import csv
import io
import logging
import os
import sys
import time
from dataclasses import dataclass
from typing import Any, Iterable, Iterator

import fiona
import psycopg2
from shapely import wkb
from shapely.geometry import shape

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("import_boundaries")

COLUMNS = [
    "nuidgadm",
    "cgid0", "cname0", "cvarname0",
    "cgid1", "cname1", "cvarname1", "cnlname1", "ciso1", "chasc1", "ccc1",
    "ctype1", "cengtype1", "cvalidfr1",
    "cgid2", "cname2", "cvarname2", "cnlname2", "chasc2", "ccc2",
    "ctype2", "cengtype2", "cvalidfr2",
    "cgid3", "cname3", "cvarname3", "cnlname3", "chasc3", "ccc3",
    "ctype3", "cengtype3", "cvalidfr3",
    "cgid4", "cname4", "ctype4", "cengtype4",
    "cgid5", "cname5", "ctype5", "cengtype5",
    "csovereign", "cgovernedby", "cdisputedby", "cregion", "ccontinent",
    "ccountry", "nshapelength", "nshapearea",
]

PROPERTY_MAP = {
    "nuidgadm": "UID",
    "cgid0": "GID_0", "cname0": "NAME_0", "cvarname0": "VARNAME_0",
    "cgid1": "GID_1", "cname1": "NAME_1", "cvarname1": "VARNAME_1",
    "cnlname1": "NL_NAME_1", "ciso1": "ISO_1", "chasc1": "HASC_1",
    "ccc1": "CC_1", "ctype1": "TYPE_1", "cengtype1": "ENGTYPE_1",
    "cvalidfr1": "VALIDFR_1",
    "cgid2": "GID_2", "cname2": "NAME_2", "cvarname2": "VARNAME_2",
    "cnlname2": "NL_NAME_2", "chasc2": "HASC_2", "ccc2": "CC_2",
    "ctype2": "TYPE_2", "cengtype2": "ENGTYPE_2", "cvalidfr2": "VALIDFR_2",
    "cgid3": "GID_3", "cname3": "NAME_3", "cvarname3": "VARNAME_3",
    "cnlname3": "NL_NAME_3", "chasc3": "HASC_3", "ccc3": "CC_3",
    "ctype3": "TYPE_3", "cengtype3": "ENGTYPE_3", "cvalidfr3": "VALIDFR_3",
    "cgid4": "GID_4", "cname4": "NAME_4", "ctype4": "TYPE_4",
    "cengtype4": "ENGTYPE_4",
    "cgid5": "GID_5", "cname5": "NAME_5", "ctype5": "TYPE_5",
    "cengtype5": "ENGTYPE_5",
    "csovereign": "SOVEREIGN", "cgovernedby": "GOVERNEDBY",
    "cdisputedby": "DISPUTEDBY", "cregion": "REGION",
    "ccontinent": "CONTINENT", "ccountry": "COUNTRY",
    "nshapelength": "Shape_Length", "nshapearea": "Shape_Area",
}

INDEXES = [
    ("idx_s01boundarie_country", '"ccountry"'),
    ("idx_s01boundarie_name0", '"cname0"'),
    ("idx_s01boundarie_name1", '"cname1"'),
    ("idx_s01boundarie_name2", '"cname2"'),
    ("idx_s01boundarie_name3", '"cname3"'),
    ("idx_s01boundarie_uid", '"nuidgadm"'),
]
STAGING = "_gadm_staging"


@dataclass
class DbConfig:
    dsn: str | None = None

    def connect(self):
        if self.dsn:
            return psycopg2.connect(self.dsn)
        kwargs: dict[str, Any] = {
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


def _clean(value: Any) -> Any:
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return value


def _feature_level(props: dict[str, Any]) -> int:
    level = 0
    for index in range(6):
        if props.get(f"GID_{index}"):
            level = index
    return level


def _row(feature: dict[str, Any]) -> list[Any]:
    props = feature["properties"]
    values = [_clean(props.get(PROPERTY_MAP[column])) for column in COLUMNS]
    geometry = feature.get("geometry")
    if geometry is None:
        values.append(None)
    else:
        values.append(wkb.dumps(shape(geometry), hex=True))
    return values


def _iter_rows(
    gdb_path: str,
    layer: str,
    countries: set[str],
    min_level: int,
    max_level: int,
    limit: int,
) -> Iterator[list[Any]]:
    count = 0
    with fiona.open(gdb_path, layer=layer) as src:
        for feature in src:
            props = feature["properties"]
            iso = str(props.get("GID_0") or "").upper()
            if countries and iso not in countries:
                continue
            level = _feature_level(props)
            if level < min_level or level > max_level:
                continue
            yield _row(feature)
            count += 1
            if limit and count >= limit:
                return


def _chunks(iterator: Iterable[list[Any]], size: int) -> Iterator[list[list[Any]]]:
    chunk: list[list[Any]] = []
    for item in iterator:
        chunk.append(item)
        if len(chunk) >= size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk


def _drop_indexes(cur) -> None:
    for name, _column in INDEXES:
        cur.execute(f'DROP INDEX IF EXISTS "{name}"')
    cur.execute('DROP INDEX IF EXISTS "idx_s01boundarie_ggeom"')


def _create_indexes(cur) -> None:
    for name, column in INDEXES:
        cur.execute(f'CREATE INDEX IF NOT EXISTS "{name}" ON "S01BOUNDARIE" ({column})')
    cur.execute(
        'CREATE INDEX IF NOT EXISTS "idx_s01boundarie_ggeom" '
        'ON "S01BOUNDARIE" USING GIST ("ggeom")'
    )


def run_import(args, conn, cur) -> int:
    countries = {c.strip().upper() for c in args.countries.split(",") if c.strip()}

    if args.fast:
        cur.execute("SET synchronous_commit = off")
        cur.execute("SET maintenance_work_mem = '1GB'")
        cur.execute("SET work_mem = '256MB'")
        logger.info("Indices desactivados temporalmente (--fast)")
        _drop_indexes(cur)
        conn.commit()

    if args.truncate:
        logger.info("Vaciando S01BOUNDARIE")
        try:
            cur.execute('DELETE FROM "S01BOUNDARIE"')
        except psycopg2.errors.ForeignKeyViolation:
            conn.rollback()
            logger.error(
                "No se puede vaciar S01BOUNDARIE porque hay personas que la referencian. "
                "Usa --upsert / --min-level en su lugar."
            )
            return 2
        conn.commit()

    logger.info("Preparando staging %s", STAGING)
    cur.execute(f'DROP TABLE IF EXISTS "{STAGING}"')
    quoted_columns = ", ".join(f'"{name}"' for name in COLUMNS)
    cur.execute(
        f'CREATE UNLOGGED TABLE "{STAGING}" AS '
        f'SELECT {quoted_columns} FROM "S01BOUNDARIE" WITH NO DATA'
    )
    cur.execute(f'ALTER TABLE "{STAGING}" ADD COLUMN "ggeom_hex" text')
    conn.commit()

    logger.info(
        "Importando %s (paises=%s, niveles=%s-%s)",
        args.gdb_path,
        ",".join(sorted(countries)) or "TODOS",
        args.min_level,
        args.max_level,
    )
    started = time.time()
    total = 0
    staging_columns = ", ".join(f'"{name}"' for name in [*COLUMNS, "ggeom_hex"])
    copy_sql = (
        f'COPY "{STAGING}" ({staging_columns}) FROM STDIN '
        f"WITH (FORMAT CSV, NULL '\\N')"
    )

    rows = _iter_rows(
        args.gdb_path, args.layer, countries, args.min_level, args.max_level, args.limit
    )
    for chunk in _chunks(rows, args.batch_size):
        buffer = io.StringIO()
        writer = csv.writer(buffer, lineterminator="\n")
        for row in chunk:
            writer.writerow(["\\N" if value is None else value for value in row])
        buffer.seek(0)
        cur.copy_expert(copy_sql, buffer)
        conn.commit()
        total += len(chunk)
        elapsed = time.time() - started
        rate = total / elapsed if elapsed else 0
        logger.info("Copiadas %s filas (%.1f filas/s)", total, rate)

    logger.info("Insertando en S01BOUNDARIE desde staging")
    insert_columns = ", ".join(f'"{name}"' for name in COLUMNS)
    select_columns = ", ".join(f'"{name}"' for name in COLUMNS)
    geometry_expr = "ST_Multi(ST_GeomFromWKB(decode(\"ggeom_hex\", 'hex'), 4326))"

    if args.upsert:
        updates = ", ".join(
            f'"{name}" = EXCLUDED."{name}"' for name in COLUMNS if name != "nuidgadm"
        )
        sql = (
            f'INSERT INTO "S01BOUNDARIE" ({insert_columns}, "ggeom") '
            f'SELECT {select_columns}, {geometry_expr} FROM "{STAGING}" '
            f'WHERE "ggeom_hex" IS NOT NULL '
            f'ON CONFLICT ("nuidgadm") DO UPDATE SET {updates}, '
            f'"ggeom" = EXCLUDED."ggeom"'
        )
    else:
        sql = (
            f'INSERT INTO "S01BOUNDARIE" ({insert_columns}, "ggeom") '
            f'SELECT {select_columns}, {geometry_expr} FROM "{STAGING}" '
            f'WHERE "ggeom_hex" IS NOT NULL'
        )
    cur.execute(sql)
    conn.commit()
    logger.info("Insertadas %s filas desde staging", total)

    cur.execute('ANALYZE "S01BOUNDARIE"')
    conn.commit()
    elapsed = time.time() - started
    logger.info("Importacion lista: %s filas en %.1f segundos", total, elapsed)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Importar GADM a S01BOUNDARIE")
    parser.add_argument(
        "--gdb-path",
        default=os.getenv(
            "GADM_GDB_PATH",
            "/home/arelyxl/Downloads/Repos/Geo/gadm_410-gdb/gadm_410.gdb",
        ),
    )
    parser.add_argument("--layer", default="gadm")
    parser.add_argument("--dsn", default=os.getenv("DATABASE_URL_PSYCOPG") or os.getenv("DATABASE_URL"))
    parser.add_argument("--batch-size", type=int, default=5000, help="Filas por COPY")
    parser.add_argument("--countries", default="", help="ISO separados por coma (ej. PER,COL)")
    parser.add_argument("--min-level", type=int, default=0, choices=range(0, 6))
    parser.add_argument("--max-level", type=int, default=5, choices=range(0, 6))
    parser.add_argument("--truncate", action="store_true", help="Vaciar S01BOUNDARIE antes de importar")
    parser.add_argument("--upsert", action="store_true", help="Actualizar filas existentes por nuidgadm")
    parser.add_argument("--fast", action="store_true", help="Desactivar fsync y recrear indices")
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    conn = DbConfig(dsn=args.dsn).connect()
    conn.autocommit = False
    cur = conn.cursor()

    exit_code = 1
    try:
        exit_code = run_import(args, conn, cur)
    except Exception:
        conn.rollback()
        logger.exception("Fallo la importacion; se restauran indices")
        exit_code = 1
    finally:
        try:
            conn.rollback()
        except Exception:
            pass
        try:
            cur.execute(f'DROP TABLE IF EXISTS "{STAGING}"')
            conn.commit()
        except Exception:
            logger.warning("No se pudo eliminar el staging")
        if args.fast:
            try:
                _create_indexes(cur)
                conn.commit()
                logger.info("Indices recreados")
            except Exception:
                logger.exception("No se pudieron recrear los indices; ejecuta CREATE INDEX manualmente")
        cur.close()
        conn.close()
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
