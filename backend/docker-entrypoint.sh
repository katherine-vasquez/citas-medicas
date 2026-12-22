#!/bin/sh
# Backend container startup:
# 1. Applies the migrations, retrying until MySQL accepts connections.
# 2. Loads the sample data (only if the database is empty).
# 3. Starts the API.
set -e

MAX_RETRIES=${DB_MAX_RETRIES:-10}
DELAY=${DB_RETRY_DELAY_SECONDS:-3}
i=1

until npx prisma migrate deploy; do
  if [ "$i" -ge "$MAX_RETRIES" ]; then
    echo "[entrypoint] The database did not respond after $MAX_RETRIES attempts."
    exit 1
  fi
  echo "[entrypoint] Database not available (attempt $i/$MAX_RETRIES). Retrying in ${DELAY}s..."
  i=$((i + 1))
  sleep "$DELAY"
done

if [ "${SEED_ON_START:-true}" = "true" ]; then
  node prisma/seed.js
fi

exec node src/server.js
