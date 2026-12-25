#!/usr/bin/env bash
# Aplica las migraciones en una base VACÍA de PostgreSQL y corre la prueba de humo. Usa las variables PGHOST, PGPORT, PGUSER, PGPASSWORD y PGDATABASE.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in supabase/shim/shim.sql supabase/migrations/*.sql tests/humo-postgres.sql; do psql -v ON_ERROR_STOP=1 -qAt -f "$f"; done
