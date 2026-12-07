# LeadFlow AI — Development Plan

> Provenance note: this is the working plan reconstructed on 2026-12-07 from the project record (requirements breakdown, phase prompt packs, and build history). Planned scope and wording are authoritative; the "Actual date" column is filled by the agent from git history during Phase 9 Task 7.

**Project:** LeadFlow AI — intelligent lead management & follow-up system (multi-tenant SaaS)
**Stack:** Next.js 15 App Router · TypeScript strict · Tailwind + shadcn/ui · Prisma + PostgreSQL (Neon) · Auth.js v5 · Groq (openai/gpt-oss-120b via `GROQ_MODEL` — originally llama-3.3-70b-versatile; switched 2026-12-07 during acceptance when the old ID 404'd on the production Groq key) · dnd-kit · Recharts · vitest
**Planned duration:** 18 working days (Phases 0–9)

## Ground rules (apply to every phase — see AGENTS.md for the full 8 hard rules)

1. **TENANCY:** every server action starts with `requireAuth()`; every query filters by `organizationId` taken from the session, never from formData; updates/deletes use `updateMany`/`deleteMany` with count checks.
2. **VALIDATION:** all input validated server-side with Zod; optional text `""` → `null`; invalid filters degrade silently.
3. **SECRETS:** AI keys live server-side only (`server-only` import guard); never in the client bundle.
4. **AI HONESTY:** the AI may never state information that is not in the inquiry; its output is re-validated as untrusted input; every draft reply requires explicit human approval.
5. **NO AUTO-SEND:** in the MVP, "sending" = human reviews, then manually copies the approved reply into their email client. Nothing is ever transmitted automatically.
6. **UX STATES:** every view handles loading, empty, error, and success.
7. **RESPONSIVE:** desktop and mobile are both first-class.
8. **DEMO:** realistic demo data plus a usable demo account with one-click login; seed is idempotent and destructive deletes are limited to the demo organization.

## Phase overview

| Phase | Scope | Planned | Status | Actual date |
|---|---|---|---|---|
| 0 | **Project scaffold** — Next.js 15 + TS strict + Tailwind + shadcn/ui; Prisma + Neon with `DATABASE_URL` (pooled, runtime) and `DIRECT_URL` (unpooled, migrations); full schema migrated in one shot (4 models, 5 enums); env validation; AGENTS.md created | Day 1 | Complete | _(fill from git)_ |
| 1 | **Auth & tenancy foundation** — Auth.js v5 (`next-auth@beta`) credentials provider, bcryptjs (12 rounds), JWT session carrying `organizationId` (jwt + session callbacks), edge-safe `auth.config.ts` split from `auth.ts`, middleware route protection | Days 2–3 | Complete | _(fill from git)_ |
| 2 | **Leads CRUD + list** — server actions, Zod schemas (`z.nativeEnum` for Prisma enums, optional-text contract), paginated list (PAGE_SIZE 10), filters, all four UX states | Days 4–6 | Complete | _(fill from git)_ |
| 3 | **Pipeline kanban** — dnd-kit (PointerSensor distance 8, TouchSensor 200 ms delay), `useOptimistic` drag with rollback on failure, stage transitions incl. `wonAt`/`lostAt` timestamps | Days 7–8 | Complete | _(fill from git)_ |
| 4 | **AI integration** — Groq JSON mode (temp 0.2–0.4), anti-hallucination system prompt, summary + draft reply persisted to the lead, approval gate (`aiReplyApprovedAt`), parse-failure retry, friendly error mapping (missing key / 429 / timeout / generic) | Days 9–11 | Complete | _(fill from git)_ |
| 5 | **Follow-ups + dashboard** — follow-up CRUD with due dates and overdue visibility; dashboard reflects real DB state (conversion = won / (won + lost), "—" when denominator is 0, never NaN); Recharts with fixed-height container | Days 12–14 | Complete | _(fill from git)_ |
| 6 | **UX polish & demo data** — four states everywhere, responsive down to phone widths, idempotent demo seed with dates relative to run time, demo account + one-click demo login, toast feedback | Days 15–16 | Complete | _(fill from git)_ |
| 7 | **Production deploy** — Vercel + Neon, env vars configured, security headers, production smoke test | Day 16 | Complete | _(fill from git)_ |
| 8 | **Tests & hardening** — vitest suite (53 tests / 7 files), scripted tenant-isolation test against the live dev DB (self-cleaning, org-scoped), npm audit triage, security-header verification in prod | Days 17–18 | Complete (2026-12-07, deploy `9008fd0`) | 2026-12-07 |
| 9 | **Documentation, handover & final acceptance** — README, `.env.example`, known-limitations, client handover doc, demo script, formal acceptance run on production, release tag `v1.0.0` | Day 18 | In progress | — |

## Risk register

| Risk | Mitigation | State |
|---|---|---|
| AI invents facts not present in the inquiry | Grounded system prompt, JSON-mode output re-validated as untrusted input, mandatory human approval before a draft is usable | Built & tested |
| Cross-tenant data leak | `organizationId` scoping on every query, `updateMany`/`deleteMany` with count checks, scripted two-organization isolation test | Built & tested |
| Groq quota exhaustion or downtime | Friendly error mapping (missing key / 429 / timeout / generic); core lead workflow works without AI | Built |
| Groq model retirement (models rotate — the original default ID 404'd on the production key during acceptance, 2026-12-07) | Model ID configurable via `GROQ_MODEL` with a current default; graceful degradation keeps the core workflow usable; model-update procedure documented in the handover doc | Built & exercised |
| Scope creep | Out-of-scope list in the client plan; additions require a signed change request with its own estimate | Enforced via client plan |
| Dependency security advisories | Security patches applied promptly (cross-spawn, body-parser, Next.js 16.4.x line); advisories blocked behind Prisma 7 (`deepmerge-ts`, `effect`) documented as accepted risk | Ongoing; Dec 15, 2026 Next.js security release booked as follow-up |
| Vercel / Neon free-tier limits | Usage notes and upgrade path documented in the handover doc | Documented in Phase 9 |

## Definition of done (MVP acceptance criteria — verified on production)

1. Registration and login work; each organization sees only its own data.
2. Leads can be created, edited, and deleted; data round-trips correctly.
3. Pipeline stages change via drag-and-drop and persist after reload.
4. AI produces a grounded inquiry summary and a draft reply; the draft requires explicit approval; nothing is sent automatically.
5. Follow-up tasks can be scheduled and overdue ones are visible at a glance.
6. The dashboard reflects real database state, not placeholder numbers.
7. The app is deployed and functioning online without errors, verified with two side-by-side accounts.
