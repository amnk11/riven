#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
: "${RIVEN_PG_BIN:?Set RIVEN_PG_BIN to a PostgreSQL bin directory containing initdb and pg_ctl}"
pg_bin=$(cd "$RIVEN_PG_BIN" && pwd)
port=${RIVEN_STAGING_PG_PORT:-55449}
[[ "$port" =~ ^[1-9][0-9]{3,4}$ ]] && (( port < 65535 )) || { echo "Invalid staging DB port" >&2; exit 2; }
umask 077
work=$(mktemp -d "${TMPDIR:-/tmp}/riven-staging.XXXXXX")
printf 'Isolated staging artifacts: %s\n' "$work"
mkdir "$work/source" "$work/socket" "$work/restored"
rsync -a --exclude='.git' --exclude='.env*' --exclude='node_modules' --exclude='.next' --exclude='dist' --exclude='.turbo' --exclude='qa-results' "$root/" "$work/source/"
openssl rand -hex 32 > "$work/pg-password"
pg_ctl() { env -i PATH="$PATH" HOME="$HOME" "$pg_bin/pg_ctl" "$@"; }
stop() {
  if [[ -n "${readiness_pid:-}" ]]; then kill "$readiness_pid" 2>/dev/null || true; fi
  pg_ctl -D "$work/data" -m fast -w stop >/dev/null 2>&1 || true
  pg_ctl -D "$work/restored" -m fast -w stop >/dev/null 2>&1 || true
}
trap stop EXIT
env -i PATH="$PATH" HOME="$HOME" "$pg_bin/initdb"   -D "$work/data" -U riven_ci --auth=scram-sha-256 --pwfile="$work/pg-password" > "$work/initdb.log"
pg_ctl -D "$work/data" -l "$work/postgres.log"   -o "-h 127.0.0.1 -p $port -k $work/socket" -w start

cd "$work/source"
env -i PATH="$PATH" HOME="$HOME" TERM="${TERM:-dumb}" QA_CHROME="${QA_CHROME:-}"   DATABASE_URL="postgresql://riven_ci:$(cat "$work/pg-password")@127.0.0.1:$port/riven_ci"   BETTER_AUTH_SECRET="$(openssl rand -hex 32)" INTEGRATION_ENCRYPTION_KEY="$(openssl rand -hex 32)"   GOOGLE_INTEGRATION_CLIENT_ID=local-only GOOGLE_INTEGRATION_CLIENT_SECRET=local-only   NEXT_PUBLIC_APP_URL=http://localhost:3000 NEXT_PUBLIC_APP_URL_R=http://localhost:3000   NEXT_PUBLIC_API_URL=http://localhost:8000 NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1   bash -euo pipefail -c '
    pnpm install --frozen-lockfile
    node scripts/staging-db.cjs
    node scripts/staging-upgrade.cjs
    pnpm --filter @repo/database db:migrate
    pnpm check-types
    pnpm lint
    pnpm test
    pnpm --filter @repo/services test:integration
    pnpm build
    node scripts/check-public-artifact.cjs
    bash scripts/smoke.sh
    env -u GOOGLE_INTEGRATION_CLIENT_ID -u GOOGLE_INTEGRATION_CLIENT_SECRET -u INTEGRATION_ENCRYPTION_KEY node scripts/check-dev-start.cjs
    pnpm audit --prod --json > qa-results/production-audit.json || test "$?" -eq 1
    node scripts/check-production-audit.mjs qa-results/production-audit.json
  ' > "$work/gates.log" 2>&1
fingerprint() {
  env -i PATH="$PATH" HOME="$HOME"     DATABASE_URL="postgresql://riven_ci:$(cat "$work/pg-password")@127.0.0.1:$1/riven_ci"     node scripts/staging-db.cjs --fingerprint
}
fingerprint "$port" > "$work/source-fingerprint.json"
# Exercise the availability contract with the actual built API and an isolated DB outage.
env -i PATH="$PATH" HOME="$HOME" NODE_ENV=production PORT=8800   DATABASE_URL="postgresql://riven_ci:$(cat "$work/pg-password")@127.0.0.1:$port/riven_ci"   BETTER_AUTH_SECRET="$(openssl rand -hex 32)" NEXT_PUBLIC_APP_URL=http://localhost:3000   node apps/api/dist/index.js > "$work/readiness-api.log" 2>&1 &
readiness_pid=$!
for attempt in {1..20}; do
  kill -0 "$readiness_pid"
  if curl -fsS --max-time 3 http://localhost:8800/ready > "$work/ready-before.json" 2>/dev/null; then break; fi
  sleep 1
done
kill -0 "$readiness_pid"
grep -q '"ready":true' "$work/ready-before.json"
pg_ctl -D "$work/data" -m fast -w stop
test "$(curl -sS --max-time 3 -o "$work/ready-outage.json" -w '%{http_code}' http://localhost:8800/ready)" = 503
curl -fsS --max-time 3 http://localhost:8800/health > "$work/health-outage.json"
kill "$readiness_pid"
wait "$readiness_pid"
readiness_pid=
tar -C "$work/data" -cf "$work/physical-backup.tar" .
tar -C "$work/restored" -xf "$work/physical-backup.tar"
chmod 700 "$work/restored"
restore_port=$((port + 1))
pg_ctl -D "$work/restored" -l "$work/restored.log"   -o "-h 127.0.0.1 -p $restore_port -k $work/socket" -w start
fingerprint "$restore_port" > "$work/restore-fingerprint.json"
cmp "$work/source-fingerprint.json" "$work/restore-fingerprint.json"
printf 'Staging verification passed. Logs: %s\n' "$work/gates.log"
