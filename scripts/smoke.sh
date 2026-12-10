#!/usr/bin/env bash
set -euo pipefail
mkdir -p qa-results
export NODE_ENV=production
node apps/api/dist/index.js >qa-results/api.log 2>&1 &
api_pid=$!
node apps/api/dist/worker.js >qa-results/worker.log 2>&1 &
worker_pid=$!
(cd apps/web && exec node node_modules/next/dist/bin/next start -p 3000) >qa-results/web.log 2>&1 &
web_pid=$!
trap 'kill "$api_pid" "$worker_pid" "$web_pid" 2>/dev/null || true; wait || true' EXIT
ready=false
for i in {1..60}; do
  kill -0 "$api_pid"
  kill -0 "$worker_pid"
  kill -0 "$web_pid"
  if curl -fsS http://localhost:8000/ready >/dev/null && curl -fsS http://localhost:3000/login >/dev/null && grep -q 'outbox.heartbeat' qa-results/worker.log; then ready=true; break; fi
  sleep 1
done
if [[ "$ready" != true ]]; then
  echo "Release services failed readiness checks. Inspect qa-results." >&2
  exit 1
fi
node apps/web/qa/smoke.mjs "${QA_CHROME:-}"
