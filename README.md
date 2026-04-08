# Convvert — Data Mapper SaaS

A complete monorepo SaaS platform for mapping, transforming, and converting data between formats (CSV, JSON, XML, PDF).

## Architecture

```
convvert/
├── apps/
│   ├── api/         — NestJS REST API (port 3000)
│   ├── worker/      — BullMQ background job processor
│   └── frontend/    — React + Vite + Tailwind CSS (port 5173)
├── packages/
│   └── shared/      — Shared TypeScript types, Zod validators, enums
├── docker-compose.yml
└── package.json     — pnpm workspaces root
```

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Router |
| API | NestJS, TypeScript, Prisma ORM, Passport JWT, Swagger |
| Worker | NestJS, BullMQ, Prisma |
| Database | PostgreSQL 15 |
| Queue | Redis 7 |
| Shared | Zod, TypeScript |

## Features

- **Schema Builder** — define typed target schemas with field validation rules
- **Visual Mapping Editor** — connect source fields to target fields with expression support (copy, cast, concat, constant)
- **File Conversion** — convert CSV, JSON, XML, PDF with validation and error reporting
- **Multi-tenant** — full tenant isolation with role-based access (owner, admin, editor, operator, viewer)
- **API Keys** — programmatic access via `x-api-key` header
- **Job Queue** — async conversion processing with BullMQ + Redis
- **Billing Pages** — plan management UI (Free, Pro, Enterprise)

## Quick Start

### With Docker Compose

```bash
cp .env.example .env
docker-compose up -d
```

Services:
- Frontend: http://localhost:5173
- API: http://localhost:3000
- API Docs: http://localhost:3000/api/docs

### Local Development

**Prerequisites:** Node.js 20+, pnpm 8+, PostgreSQL 15, Redis 7

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env
# Edit .env with your database and Redis credentials

# Run database migrations
pnpm db:migrate

# Start all services in parallel
pnpm dev:api      # Terminal 1
pnpm dev:worker   # Terminal 2
pnpm dev:frontend # Terminal 3
```

## API Overview

Base URL: `http://localhost:3000/api/v1`

| Resource | Endpoint |
|----------|----------|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Document Types | `GET/POST /document-types`, `GET/PATCH/DELETE /document-types/:id` |
| Schema Fields | `GET/PUT /document-types/:id/fields` |
| Mapping Templates | `GET/POST /mapping-templates`, `GET/PATCH/DELETE /mapping-templates/:id` |
| Conversions | `GET/POST /conversions`, `GET /conversions/:id/download` |
| Files | `POST /files/preview` |
| API Keys | `GET/POST /api-keys`, `PATCH /api-keys/:id/revoke` |
| Billing | `GET /billing/plans`, `GET /billing/subscription` |
| Public API | `POST /public/convert` (API key auth) |

## Transform Engine

The transform engine supports four expression types:

```typescript
{ type: 'copy' }                                    // direct field copy
{ type: 'constant', value: 'hello' }                // constant value
{ type: 'concat', fields: ['a', 'b'], separator: ' ' } // concatenate fields
{ type: 'cast', targetType: 'integer' }             // type casting
```

## Environment Variables

See `.env.example` for all required variables.

## License

MIT
