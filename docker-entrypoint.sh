#!/bin/sh
set -e

export npm_config_cache=/tmp/.npm
export HOME=/tmp

echo "Run prisma migrate deploy"
npx prisma@6.6.0 migrate deploy

echo "Run seend integrations"
# npx tsx scripts/seed-integrations.ts

# echo "Run prisma db seed"
# npx prisma@4.10.0 db seed

exec "$@"
