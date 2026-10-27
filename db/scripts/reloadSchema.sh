#!/usr/bin/env bash
set -e

# Recreate the database schema
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/01_create_tables.sql

# Populate the database
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/02_populate_tables.sql

echo "Database reset complete."