#!/usr/bin/env bash
set -euo pipefail

# Always create an isolated database. Never migrate a caller's DATABASE_URL.
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(node -p "require('node:crypto').randomBytes(24).toString('hex')")
container=$(docker run --rm -d -e POSTGRES_PASSWORD -p 127.0.0.1::5432 postgres:17-alpine)
trap 'docker stop -t 2 "$container" >/dev/null' EXIT
address=$(docker port "$container" 5432/tcp)
export DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@${address}/postgres"
unset POSTGRES_PASSWORD
for attempt in {1..30}; do
  if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres -q; then break; fi
  sleep 1
done
docker exec "$container" pg_isready -h 127.0.0.1 -U postgres
prisma migrate deploy
prisma migrate status
if [[ ${1:-} == demo ]]; then
  node tests/local-demo.mjs
  exit 0
fi
if [[ ${1:-} == browser ]]; then
  node tests/workspace.mjs
  exit 0
fi
DEVBLUEPRINT_TEST_DB="$DATABASE_URL" vitest run tests/persistence.test.ts
