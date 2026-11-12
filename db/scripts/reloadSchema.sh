#!/usr/bin/env bash
set -e

#Toggle on environment variable existing.
if [ "$RUNNING_IN_CONTAINER" = "true" ]; then
    DB_COMMAND=(
        psql
        -v ON_ERROR_STOP=1
        -h db
        -U postgres
        -d thatsawrap
    )
    INIT_PATH="/workspace/db/init"
else
    DB_COMMAND=(
        docker compose -f compose.dev.yaml exec -T db
        psql
        -v ON_ERROR_STOP=1
        -U postgres
        -d thatsawrap
    )
    INIT_PATH="db/init"
fi

# Cleanup
"${DB_COMMAND[@]}" < "${INIT_PATH}/00_drop_all.sql"

# Define the database types
"${DB_COMMAND[@]}" < "${INIT_PATH}/01_create_types.sql"

# Recreate the database schema
"${DB_COMMAND[@]}" < "${INIT_PATH}/02_create_tables.sql"

# Create the views
"${DB_COMMAND[@]}" < "${INIT_PATH}/03_create_views.sql"

# Populate the database
"${DB_COMMAND[@]}" < "${INIT_PATH}/04_populate_tables.sql"

echo "Database reset complete."
