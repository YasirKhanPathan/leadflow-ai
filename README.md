# LeadFlow AI

## What it is

LeadFlow AI is a multi-tenant SaaS for small agencies to manage sales leads end-to-end: log the lead and its inquiry, move it through a drag-and-drop sales pipeline, and use an AI assistant to summarize the inquiry and draft a reply you approve before use. Follow-up tasks and a dashboard keep you on top of who needs attention. Every organization sees only its own data.

**Phase 10 adds:** one-click "Approve & Send" for AI-drafted replies (via Resend), an optional `autoSend` toggle for fully automatic replies, and an inbound email webhook (`/api/inbound`) that auto-creates leads from forwarded emails with AI extraction and optional auto-reply.

## Stack

- **Frontend / app:** Next.js App Router (React 19) with TypeScript strict, Tailwind CSS + shadcn/ui, Recharts, dnd-kit (kanban drag-and-drop).
- **Database:** PostgreSQL hosted on Neon, accessed via Prisma ORM; multi-tenant schema scoped per organization.
- **Auth:** Auth.js v5 (credentials provider, bcrypt password hashes, JWT sessions).
- **AI:** Groq API (`openai/gpt-oss-120b` by default), called only from server actions; output is re-validated with Zod before use.
- **Tests:** vitest (unit tests + a scripted two-organization tenant-isolation test).
- **Hosting:** Vercel (app) + Neon (database).

## Local setup

Prerequisites: Node.js 20+, a Neon Postgres project (or any Postgres 15+ instance with a pooled and a direct connection string).

```bash
# 1. Install dependencies (also runs `prisma generate` via postinstall)
npm install

# 2. Create your environment file
copy .env.example .env.local   # Windows; `cp .env.example .env.local` on macOS/Linux
#    Fill in DATABASE_URL, DIRECT_URL, AUTH_SECRET, GROQ_API_KEY (see table below)

# 3. Apply database migrations (uses DIRECT_URL)
npx prisma migrate dev

# 4. Seed realistic demo data + a demo account (npx prisma db seed)
npx prisma db seed

# 5. Start the dev server
npm run dev
```

Open http://localhost:3000. The one-click demo sign-in on the login page uses the seeded account `demo@leadflow.ai`.

## Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `DATABASE_URL` | SERVER-ONLY | Pooled Neon connection used by the app at runtime (Prisma client). |
| `DIRECT_URL` | SERVER-ONLY | Unpooled (direct) Neon connection used by the Prisma CLI for migrations and seeding. |
| `AUTH_SECRET` | SERVER-ONLY | Auth.js JWT signing secret — sessions are useless without it. |
| `GROQ_API_KEY` | SERVER-ONLY | Groq API key. Read in `src/lib/ai.ts` only; guarded by a `server-only` import so it can never reach the client bundle. |
| `GROQ_MODEL` | SERVER-ONLY | Model name; defaults to `openai/gpt-oss-120b`. Groq rotates models — if AI calls return model-not-found/404, check Groq's current model list and update this value. |
| `RESEND_API_KEY` | SERVER-ONLY | Resend API key for sending emails. Get from https://resend.com/api-keys. |
| `RESEND_FROM` | SERVER-ONLY | Verified sender address for outbound emails (e.g., `LeadFlow AI <noreply@yourdomain.com>`). Must be a domain verified in Resend. |
| `INBOUND_TARGET_EMAIL` | SERVER-ONLY | Inbound email forwarding target. When using Resend email forwarding, forward incoming emails to this address, which maps to a user in your org. That user's organization receives the leads. |

Pooled vs direct Neon URLs: the pooled connection (`DATABASE_URL`) is for the running app's query traffic; Prisma migrations need a direct, unpooled connection (`DIRECT_URL`) to take the lock their schema changes require — Neon's pool cannot grant it.

## Scripts

| Script | Command | What it does |
|---|---|---|
| `dev` | `next dev` | Start the local dev server (port 3000). |
| `build` | `next build` | Production build. |
| `start` | `next start` | Serve the production build locally. |
| `lint` | `eslint` | Lint the codebase. |
| `test` | `vitest run` | Run the full test suite (unit + tenant-isolation). |
| `postinstall` | `prisma generate` | Regenerate the Prisma client after install (runs automatically). |
| `prisma.seed` | `tsx prisma/seed.ts` | Demo seed script, invoked by `npx prisma db seed`. |

## Tests

```bash
npm test
```

53 tests across 7 files: unit tests for validation schemas, tenant-scoped query helpers, and the AI response parser, plus a scripted two-organization **tenant-isolation test** that creates two organizations with their own users and data against the real development database and verifies that every read, update, and delete path is scoped — organization A can never touch organization B's rows. It is self-cleaning (deletes only the two organizations it creates) and never touches the demo organization.

What it deliberately does **not** cover: no end-to-end browser tests, no CI pipeline, no adversarial-input fuzzing, no security hardening checks like CSP or rate limiting. See [docs/known-limitations.md](docs/known-limitations.md).

## Deployment

Production runs on **Vercel** (app) + **Neon** (PostgreSQL). To deploy:

1. Import the repo in Vercel; the framework preset is Next.js.
2. Set the environment variables `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `GROQ_API_KEY` in the Vercel project (all server-only; never use `NEXT_PUBLIC_` prefixes).
3. Database schema changes are applied with `npx prisma migrate deploy` (or `migrate dev` in development) against `DIRECT_URL`.
4. Optional: `npx prisma db seed` to (re)create the demo organization and its realistic sample data.

The production app serves four security headers from `next.config.ts`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` (camera/microphone/geolocation disabled).

## Known limitations

See [docs/known-limitations.md](docs/known-limitations.md) for the full, honest list — UTC day boundaries, no in-app email sending, open registration, deferred post-MVP security work, and AI model limits.
