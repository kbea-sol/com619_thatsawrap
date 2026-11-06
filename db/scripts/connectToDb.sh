#!/usr/bin/env bash

docker compose -f compose.dev.yaml exec db psql -U postgres -d thatsawrap