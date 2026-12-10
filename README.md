<div align="center">
  <img src="./apps/web/public/riven-logo.png" alt="Riven logo" width="80" />

  # Riven

  **A modern, self-hostable form builder for creating, publishing, and managing beautiful forms.**

  [![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg?style=for-the-badge)](https://rivenforms.in)

  🌐 [Live App](https://rivenforms.in) · ⚙️ [Live API](https://api.rivenforms.in) · 📖 [API Docs](https://api.rivenforms.in/docs)

  [Features](#features) · [Tech Stack](#technology) · [Getting Started](#getting-started) · [Architecture](#architecture)
</div>

---

Riven is a full-stack form platform built for a refined creation and response experience. Create forms with a visual editor, publish a shareable public link, collect submissions, and manage responses from a single, powerful dashboard.

## ✨ Features

### 🤖 AI-Powered Capabilities (Submission Intelligence)
- **AI Form Generation:** Instantly generate complete forms using natural language prompts.
- **AI Form Editing:** Modify existing forms dynamically via text instructions.
- **Submission Analysis:** Automatically extract structured insights and sentiment breakdown from responses.
- **Query Submissions:** Ask natural language questions about your collected data and get instant answers.
- **Smart Fallback System:** Dual AI provider support (Groq & Gemini) ensuring zero downtime.

### 🎨 Form Creation & Publishing
- **Visual Editor:** Intuitive drag-and-drop canvas with a live preview.
- **Rich Field Types:** 14 field types including file upload, rating, date/time, choices, and more.
- **Advanced Logic Engine:** Visual routing with AND/OR conditions, 10+ comparison operators, and loop detection.
- **Multiple Modes:** Toggle between conversational (step-by-step) and classic scrolling layouts.
- **Beautiful Themes:** 9 distinct visual themes (Neo-Brutalist, Editorial Dark, Terminal, etc.) with custom brand coloring.
- **Publishing:** Shareable public URLs, custom success screens, and downloadable PNG/SVG QR codes.

### 📊 Responses & Operations
- **Google Sheets Integration (Real-time Sync):** Connect forms to Google Sheets via OAuth 2.0. Automatically create spreadsheets, map form fields, and append new submissions instantly as rows.
- **Real-time Dashboard:** Advanced filtering, search, and response analytics UI.
- **Data Export:** Direct JSON, standard CSV, and Excel (.xlsx) downloads.
- **Secure File Handling:** ImageKit-backed attachments with automatic cleanup on submission deletion.
- **Security:** Strict input validation, loop prevention, CORS config, API rate limiting, and prompt injection detection.

### 💻 Developer Experience & Platform
- **Clean Embeds:** Lightweight, auto-resizing iframe embeds without heavy third-party scripts.
- **Native Tracking:** Emits native `postMessage` events (`RIVEN_SUBMIT`) for seamless integrations with React, Next.js, and Webflow.
- **Typed API:** Full tRPC API accompanied by auto-generated OpenAPI documentation.
- **Authentication:** Email/password, email verification, social sign-in, and transactional emails via Resend.

## 💻 Technology

| Area | Stack |
| --- | --- |
| **Web Application** | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui |
| **API** | Express 5, tRPC 11, OpenAPI |
| **Data** | PostgreSQL, Drizzle ORM |
| **Authentication** | Better Auth |
| **Forms & Validation** | React Hook Form, Zod |
| **Visual Builder** | dnd-kit, React Flow |
| **Email & Uploads** | Resend, ImageKit |
| **Tooling** | TypeScript, pnpm, Turborepo |

## 🏗️ Architecture

```text
apps/
├── web/                 Next.js dashboard, editor, public forms, and marketing pages
└── api/                 Express API, tRPC adapter, OpenAPI docs, and rate limiting

packages/
├── auth/                Better Auth configuration
├── database/            Drizzle schema, migrations, and PostgreSQL connection
├── email/               Resend client and transactional email templates
├── logger/              Shared logging
├── services/            Form, field, submission, and storage business logic
├── trpc/                Shared routers, context, and schemas
├── eslint-config/       Shared ESLint presets
└── typescript-config/   Shared TypeScript presets
```

## Getting started locally

Use the Node version in `.node-version` (24.22.3), pnpm 9.0.0 and Docker with its engine running. You can also use a local PostgreSQL 15 or newer server.

From the repository root, install dependencies and prepare local configuration.

```sh
pnpm install --frozen-lockfile
bash setup.sh
docker compose --env-file .env.example up -d --wait postgresdb
```

On a new checkout, setup creates a private `.env` using the loopback database defaults and a generated authentication secret. Setup preserves an existing file. If the checkout already has an `.env` for a hosted environment, back it up under an ignored name such as `.env.saved` and run setup again before migrating. Check that the effective `DATABASE_URL` names your local database. Keep local and hosted provider config separate. The Docker service uses the development database `dev` and binds port 5432 to loopback.

```sh
pnpm db:migrate:local
pnpm dev
```

Open [Riven](http://localhost:3000). The [API readiness check](http://localhost:8000/ready) should return `{"ready":true}`. Local email/password signup and form editing work without ImageKit, Resend, social OAuth, Sheets, analytics or AI credentials. Upload, email delivery, provider sign-in and AI generation need their respective providers.

For background work, build once and start the worker from the repository root, using the same local database settings.

```sh
pnpm build
pnpm worker
```

The worker handles Sheets delivery, queued AI analysis and attachment cleanup. For a disposable test environment that excludes existing dotenv files and uses synthetic credentials, see [isolated staging](DEPLOYMENT.md#disposable-local-staging).

## 📜 Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the web app and API in development mode |
| `pnpm build` | Build all applications and packages |
| `pnpm lint` | Run workspace linting |
| `pnpm check-types` | Run workspace type checks |
| `pnpm db:generate` | Generate a Drizzle migration from schema changes |
| `pnpm db:migrate:local` | Apply migrations to the loopback development database |
| `pnpm db:migrate` | Apply pending Drizzle migrations to the explicitly configured deployment database |

## 🌍 Live Deployment

- **Frontend App**: [https://rivenforms.in](https://rivenforms.in)
- **Backend API**: [https://api.rivenforms.in](https://api.rivenforms.in)
- **API Documentation**: [https://api.rivenforms.in/docs](https://api.rivenforms.in/docs)

### Deployment Notes
- Set production URLs (`NEXT_PUBLIC_APP_URL`, `CLIENT_URL`, `BASE_URL`, and `BETTER_AUTH_URL`) to their public HTTPS endpoints.
- Use a managed PostgreSQL database or persist the Docker volume for non-development environments.
- Configure Resend and ImageKit only when email delivery and file uploads are needed.
- The API permits the configured application URL, localhost during development, and the currently configured production domain. Update the allowed-origin configuration before deploying under a new domain.

## 🤝 Business Inquiries & Acquisition

Riven is under active development. See the [deployment runbook](DEPLOYMENT.md#release-and-rollback) before planning a release. 

**Acquisition & Licensing:** 
If you are interested in acquiring the Riven IP, source code, and domain, or if you would like to purchase a commercial license to self-host Riven for your organization, please reach out for business inquiries.

> **Note:** Riven is proprietary software. The source code, design, and associated assets may not be copied, redistributed, or used without the owner’s written permission unless a commercial license has been explicitly granted.
