#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
if [ ! -e .env ]; then
  awk -v secret="$(openssl rand -hex 32)" '
    /^BETTER_AUTH_SECRET=/ { print "BETTER_AUTH_SECRET=" secret; next }
    { print }
  ' .env.example > .env
  echo "Created .env with a generated local Better Auth secret."
else
  echo "Kept the existing .env. Confirm DATABASE_URL targets your local database before migrating."
fi
chmod 600 .env
