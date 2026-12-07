AGENTS.md — LeadFlow AI

## Project
Multi-tenant SaaS for small agencies: lead management + AI assistant. Built in phases.

## Stack (do not change without asking)
Next.js App Router + TypeScript strict + Tailwind + shadcn/ui · PostgreSQL (Neon) + Prisma ·
Auth.js v5 (Phase 1) · Zod · Groq API server-side only (Phase 4) · Recharts · dnd-kit · Vercel.

## Hard rules
- TENANCY: every DB query MUST be scoped by organizationId. Every server action must call
  requireAuth() first. Never derive tenant or user identity from client input.
- VALIDATION: every mutating server action validates input with Zod before touching the DB.
- SECRETS: env vars only, server-side only. Never log secrets. Never use NEXT_PUBLIC_ for keys.
- AI: server actions only. Treat model output as untrusted — re-validate with Zod. Output null
  for anything not explicitly stated in the inquiry. Nothing is ever sent automatically.
- UX STATES: every async surface gets loading, empty, error, and success states.
- SCOPE: build ONLY the current phase. No extra features, pages, or dependencies.
- CODE: TypeScript strict, no any, no dead code, no TODO stubs. Server components by default.
- GIT: small, descriptive commits per logical unit. Never commit .env.

## Current phase
Phase 9 — Documentation, Handover & Final Acceptance.
Hard rules unchanged. Code changes in this phase are limited to docs/, README,
.env.example, and release tooling.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
