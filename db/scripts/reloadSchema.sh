#!/usr/bin/env bash
set -e

# Define the database types
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/00_drop_all.sql

# Define the database types
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/01_create_types.sql


# Recreate the database schema
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/02_create_tables.sql

# Populate the database
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/03_populate_tables.sql

echo "Database reset complete."