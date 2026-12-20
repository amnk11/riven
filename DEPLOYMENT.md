# Deploying Riven

Riven runs as a Next.js web app, an Express API, a persistent pg-boss worker and PostgreSQL. Host the web app on Vercel or alongside the API. Run the API and worker as supervised processes on a persistent container or VM. Start with one worker and a managed PostgreSQL service. The API needs a host that supports its configured raw upload body and timeout.

## Build and startup

Install Node 24.22.3 and pnpm 9.0.0. Build and promote the same immutable revision for all processes.

    pnpm install --frozen-lockfile
    pnpm check-types
    pnpm lint
    pnpm test
    pnpm build

| Process | Command |
|---|---|
| Web | pnpm --filter web start |
| API | pnpm --filter @repo/api start |
| Worker | pnpm --filter @repo/api worker |
| Controlled migration | pnpm --filter @repo/database db:migrate |

For Vercel web, configure the Next.js project with apps/web as its root and enable workspace dependency access. The Express Vercel config remains available. Its routing, body limits and duration need staging verification before use. Keep the persistent worker separate from Vercel request invocations.

## Riven production domains

The apex redirects to `https://www.rivenforms.in`. Set `NEXT_PUBLIC_APP_URL`, `CLIENT_URL` and `BETTER_AUTH_URL` to that exact origin on web and API. Set `NEXT_PUBLIC_API_URL=https://api.rivenforms.in` and `COOKIE_DOMAIN=rivenforms.in` on both. Set `NEXT_PUBLIC_APP_URL_R=https://www.rivenforms.in` on web and `BASE_URL=https://api.rivenforms.in` on the API. Configure Google to accept the www callback URLs before switching the variables. Rebuild web after changing public URLs.

Check an OPTIONS preflight to `/trpc/form.createForm?batch=1` with the www origin and requested POST method. Expect 204, the exact origin and allowed credentials. A successful readiness check alone does not verify browser access.

## Environment variables

Maintain separate staging, preview and production settings. Inject secrets through the hosting platform. See [.env.example](.env.example). Configure HTTPS on sibling subdomains with an explicit cookie domain, or use same-host API ingress. Register /api/auth/callback/<provider> at the web origin with enabled social providers. Enable Sheets and Drive APIs and register /api/integrations/google/callback separately.

| Variables | Purpose |
|---|---|
| DATABASE_URL | Runtime or migration role connection string. Require TLS for remote connections. |
| DB_POOL_MAX | Optional per-process limit, default five. Budget an additional three connections for pg-boss. |
| BETTER_AUTH_SECRET, BETTER_AUTH_URL | Stable environment-specific secret and web origin. Web and API must share the secret within an environment. |
| NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_API_URL, NEXT_PUBLIC_APP_URL_R | Browser-visible URLs. Use the web URL for the last value unless an alternate embed host exists. |
| CLIENT_URL, BASE_URL, COOKIE_DOMAIN | Web origin for API CORS, API origin for docs, parent cookie domain for sibling hosts. |
| TRUSTED_PROXY_CIDRS, FRAME_ANCESTORS, PORT | Trusted ingress CIDRs, permitted public embed hosts and API listen port. |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Google sign-in credentials. |
| GOOGLE_INTEGRATION_CLIENT_ID, GOOGLE_INTEGRATION_CLIENT_SECRET, INTEGRATION_ENCRYPTION_KEY | Sheets registration and stable 64-character hex key shared by web and worker. Web env validation checks this config. |
| RESEND_API_KEY, EMAIL_FROM | Verified sender and key for password recovery and response copies. |
| IMAGEKIT_PRIVATE_KEY | Server-side upload and cleanup. Use a separate account per environment. Older public key and endpoint settings remain for compatibility. |
| GROQ_API_KEY, GEMINI_API_KEY | Optional provider credentials for AI features. |
| DEFAULT_AI_PROVIDER, GROQ_MODEL, GEMINI_MODEL, AI_REQUEST_TIMEOUT_MS, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS | Optional AI provider and deadline settings. |
| ENABLE_VERCEL_ANALYTICS | Set to `true` on web only after enabling Web Analytics in Vercel, then rebuild. Speed Insights is separate. |
| NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, NEXT_PUBLIC_POSTHOG_HOST, LOGGER_LEVEL | Optional analytics and log settings. |
| NODE_ENV, VERCEL, SKIP_ENV_VALIDATION | Runtime and platform settings. Leave validation active for releases. |
| JWT_SECRET, CRON_SECRET | Legacy settings without an established active consumer. |

## CI and staging

Require the Release gates workflow on main in GitHub branch protection. Its Postgres and secrets are ephemeral and need no repository secret. Use hosting-side protected staging and production environments. Restrict release operators and automatic deploys, require review where available and promote only revisions with passing checks. Connect preview environments to an isolated database if they need one. Use different domains, credentials and OAuth clients for production and previews.

1. Back up the target DB and rehearse an upgrade on an isolated representative copy. For databases predating migration 0011, verify uniqueness of submission/integration pairs before running the migration.
2. Run migrations once with a schema owner. Give app roles only runtime grants and reserve pg-boss schema initialization permissions for the worker.
3. Deploy API and worker with the same schema-compatible revision, then web. Check GET /health, GET /ready and the worker heartbeat.
4. Exercise password reset, signup, anonymous upload, private previews, publish, embedded forms, Sheets authorization and retry, and an export beyond 50 records against staging.
5. Roll back web, API and worker to the prior compatible artifacts together. Keep additive schema changes during app rollback. If schema compatibility is broken, stop writes and use the incident restore procedure.

## Recovery and monitoring

Alert for two minutes of readiness failures, API errors above 1% for five minutes, a missing heartbeat for three minutes or deliveries pending for ten minutes. Watch PostgreSQL connections and provider spend. Track failed and reauthorization-required deliveries separately. Use a controlled operator process for replays. Compare the submission ID against column A before retrying an ambiguous Sheets write. A timeout can leave the external result unknown.

Use encrypted backups with point-in-time recovery when available. Rehearse a logical restore using scoped libpq settings and separate connections.

    pg_dump --format=custom --no-owner --no-acl --file=riven.dump
    # Switch to isolated target credentials here.
    pg_restore --exit-on-error --no-owner --no-acl --dbname=riven_restore riven.dump

Check row counts, tenant isolation, schema version, worker startup and smoke behavior after restoring. Record the recovery time and data loss window. A stopped physical backup was restored into a second same-version loopback PostgreSQL instance. The migration count, form count, response count, delivery count and response checksum matched. Logical restore, managed point-in-time recovery and production rollback remain unverified.

Keep the current integration key available until credentials are re-encrypted or affected users reconnect. Reconnect Google after credential revocation. A form deletion cascades to affected responses. The worker cleans up tracked uploads after deletion. Use a separately reviewed provider inventory for legacy uploads with no ownership records.


## Verify the staging providers

Use a dedicated staging domain and provider accounts. Publish a test form and submit synthetic data containing a PDF, an Office file and an archive from the browser. Check ownership, then delete the form and confirm the staging worker removes the tracked objects. Use a controlled recipient to verify response mail and password recovery. Connect a disposable Sheet and confirm retries converge on the submission ID in column A. Use synthetic provider credentials only in local integration runs.

Enable the separate submission-AI worker schedule by starting the same worker artifact after migration 0015. Monitor pending job age and failed jobs. Verify progress across a worker restart and check quota consumption during a retry. A provider call interrupted before local commit may be billed again. Use a staging-only PostgreSQL restore target for the managed backup rehearsal.

## Disposable local staging

Install Node 24.22.3, pnpm 9.0.0, Chromium or Chrome, PostgreSQL server tools, OpenSSL, rsync and unzip. Install the Playwright browser with the repository's Playwright version if system Chrome is unavailable. Run from the repository root.

    RIVEN_PG_BIN=/absolute/path/to/postgresql/bin bash scripts/staging-local.sh

Set QA_CHROME to an absolute browser executable path to use system Chrome. The runner uses ports 3000, 8000, 8800, 55449 and 55450 by default. RIVEN_STAGING_PG_PORT changes the database port and its adjacent restore port. It copies source into a private temporary directory, excludes env files and clears inherited environment variables before running the application. It generates ephemeral secrets, rehearses the 0015-to-0016 upgrade with a pre-existing upload, and runs the migration command, build checks, public artifact canary scan, browser tests and production dependency audit. The OAuth smoke stops at the consent redirect and simulates a denial locally. It verifies the everyday pnpm dev command without analytics or Sheets credentials, checks the built API during a deliberate PostgreSQL outage, then restores the physical archive into a separate instance and compares fingerprints. It stops both instances on exit and retains the private directory for inspection.

## Live staging access required

Provide secret-store references or inject variables into the staging runner. Keep raw values out of the chat. Use only synthetic form data and disposable staging destinations.

| Check | Exact access needed |
|---|---|
| Staging web and API | Staging HTTPS URLs for the web and API, permission to run smoke requests and create a disposable Better Auth user, and read-only access to API and worker logs. To apply the current build, access to the staging-only release mechanism for web, API and worker. |
| ImageKit | A dedicated staging ImageKit account or isolated service credential. Inject IMAGEKIT_PRIVATE_KEY for upload and deletion and provide the staging delivery URL and folder or namespace. Permission to list or inspect only the test objects is needed to verify cleanup. |
| Resend | A staging-only send key injected as RESEND_API_KEY, a verified EMAIL_FROM address, and a test recipient inbox or authorized access to delivery events. Authorize delivery of synthetic signup, response-copy and reset messages to that inbox only. |
| Google Sheets and OAuth | A staging Google OAuth client with Sheets and Drive enabled and the exact staging callback registered. Inject GOOGLE_INTEGRATION_CLIENT_ID, GOOGLE_INTEGRATION_CLIENT_SECRET and a staging-only INTEGRATION_ENCRYPTION_KEY. Provide a consent-capable Google test account with edit access to one disposable spreadsheet. |
| AI | A staging provider key with a bounded spend limit for an enabled model. Permission to run synthetic analysis and inspect resulting usage or request metadata. |
| Database recovery | A read-only staging source or existing synthetic backup reference, access to inspect its schema/version, and a separate empty staging restore target or permission to create one. Inject scoped source and target connection references and provide provider backup/restore permissions limited to that staging project. Read-only access to the restored database is needed for post-restore validation. |

The local physical restore and mocked provider checks require none of the live access above. Managed restore, provider billing and delivery behavior remain staging checks.
