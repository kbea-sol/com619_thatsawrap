#!/usr/bin/env bash
set -e

#Toggle on environment variable existing.
if [ "$RUNNING_IN_CONTAINER" = "true" ]; then
# Recreate the database schema
psql -v ON_ERROR_STOP=1 -h db -U postgres -d thatsawrap \
    < /workspace/db/init/01_create_tables.sql

# Populate the database
psql -v ON_ERROR_STOP=1 -h db -U postgres -d thatsawrap \
    < /workspace/db/init/02_populate_tables.sql

else
# Recreate the database schema
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/01_create_tables.sql


# Populate the database
docker compose -f compose.dev.yaml exec -T db \
    psql -v ON_ERROR_STOP=1 -U postgres -d thatsawrap \
    < db/init/02_populate_tables.sql
fi

echo "Database reset complete."