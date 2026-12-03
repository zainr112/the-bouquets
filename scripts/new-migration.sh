#!/usr/bin/env bash
# Create a D1 migration from your edits to prisma/schema.prisma.
#
#   npm run db:migration:new add_gift_wrap_option
#
# It brings the local D1 database up to date, diffs it against the schema with
# Prisma, and writes the SQL into a new migrations/NNNN_<name>.sql file.
set -euo pipefail
name="${1:?usage: npm run db:migration:new <name_of_change>}"
DB=the-bouquets

npx wrangler d1 migrations apply "$DB" --local >/dev/null
local_db=$(ls .wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite | grep -v metadata.sqlite | head -1)

sql=$(npx prisma migrate diff --from-url "file:$local_db" --to-schema-datamodel prisma/schema.prisma --script)
if ! grep -qvE '^\s*(--.*)?$' <<<"$sql"; then
  echo "No schema changes found. Nothing to do."
  exit 0
fi

out=$(npx wrangler d1 migrations create "$DB" "$name" | grep -oE 'migrations/[0-9]+_[^ ]+\.sql' | head -1)
printf '%s\n' "$sql" > "$out"
echo "Wrote $out. Review it, then:"
echo "  npm run db:migrate:local    # apply locally"
echo "  npm run db:migrate:remote   # apply to the live database"
