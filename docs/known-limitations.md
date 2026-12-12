# Known limitations — LeadFlow AI v1.0.0

Honest, itemized list of what this version deliberately does not do or where it has known constraints. No spin. Items labeled **Client decision** need a decision before post-MVP work; items in the deferred list are out of scope for v1.0.0.

## Day boundaries are UTC

Overdue detection and dashboard day-bucketing (activity chart, "last N days" ranges) use **UTC** midnight, not the user's local timezone. A follow-up due at 09:00 local time in UTC+8 is "due today" from UTC midnight onward, which can look a day early/late to users far from UTC. This matches the app's current behavior across all views.

## "Sending" a reply — now supported via Resend (Phase 10)

As of Phase 10, the app supports **real email sending** via Resend:

- After approving a draft, the user clicks **Send reply** to send the email from the app.
- A `SentEmail` record is created (organization-scoped, linked to lead/follow-up) with provider message ID, sentAt, and body excerpt.
- Optional `autoSend` toggle (per user, default OFF): when enabled, approved drafts are sent automatically without the manual click.
- Inbound email webhook (`/api/inbound`) receives forwarded emails from Resend, creates/updates leads with AI extraction, and optionally auto-replies if `autoSend` is enabled.

Configuration requires: `RESEND_API_KEY`, `RESEND_FROM` (verified sender domain), and `INBOUND_TARGET_EMAIL` (the email address that receives forwarded inbound mail).

The original "copy to clipboard" workflow still works if email is not configured.

## Registration is open — client decision

Anyone who can reach the app can register an organization and start adding leads. Options for the client to choose: **keep open**, **invite-only** (restrict registration after launch), or **disable registration after onboarding** (support-created accounts only). No code has been changed; the choice is open.

## Roles exist without an admin UI

The schema supports `OWNER` and `MEMBER` roles per organization, but the MVP ships a **single-account-per-organization** experience: there is no team-seat admin UI to invite, promote, or remove members (this is on the client plan's "Not in this version" list — "Team member accounts / multiple seats per company"). The OWNER role is what the seeded demo account uses.

## Security items deliberately deferred post-MVP

The following were consciously left out of the MVP to ship on schedule; each is a known gap:

- **End-to-end (browser) tests** — the vitest suite covers unit logic and a scripted two-organization tenant-isolation test against a real DB, but no headless-browser E2E suite exists.
- **CI pipeline** — no automated test/build gate on push; quality gates were run manually per phase.
- **Content-Security-Policy** — the app serves four hardening headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`); a full CSP is not yet configured.
- **Rate limiting** — no per-IP or per-account throttling on login, AI calls, or API endpoints.
- **Adversarial input fuzzing** — input is validated with Zod schemas, but no fuzz campaign has been run against the parser/validator boundary.

## Dependency audit advisories — accepted risk until Prisma 7

`npm audit` output captured **2026-12-07** (commit `7b3e5d5`):

```
# npm audit report

deepmerge-ts  <8.0.0
Severity: high
DeepmergeTS has stack exhaustion when merging recursive object graphs - https://github.com/advisories/GHSA-ggr8-5vv4-36mx
fix available via `npm audit fix --force`
Will install prisma@7.10.1, which is a breaking change

effect  <=3.22.0
Severity: high
Effect: ReDoS in Schema.TemplateLiteral compiled regex - https://github.com/advisories/GHSA-7589-6fvf-x4pw
fix available via `npm audit fix --force`
Will install prisma@7.10.1, which is a breaking change

4 high severity vulnerabilities
```

Both advisories live in Prisma's transitive dependencies (`deepmerge-ts`, `effect` via `@prisma/config`). The only available fix is upgrading to Prisma 7, which is a breaking change the project is deliberately **not** taking at v1.0.0. This is a documented, accepted risk: the vulnerable code paths (config merging, schema-template regex) are not user-input reachable through the web app, and both libraries are in the CLI/tooling layer. Re-audit when Prisma 7 lands.

## Next.js patch history

- Upgraded Next.js from 16.4.0 to **16.4.6 on 2026-12-07** (commit `7b3e5d5`) per the Oct/Nov 2026 security advisories; `eslint-config-next` upgraded in lockstep. Full test suite (53 tests), `tsc --noEmit`, and production build all passed at the time of the upgrade.
- A Next.js **16.5.x security release is scheduled for 2026-12-15** — booked as a follow-up: apply the patch, run the Phase 8 suite, and redeploy.

## AI assistant limits

- **Single-turn drafts.** The AI analyzes the inquiry once and produces a summary + draft reply; there is no conversation history or follow-up turns with the model.
- **Hosted third-party model can be retired by Groq.** Model IDs are subject to Groq's deprecation cycle (e.g. `llama-3.3-70b-versatile`, our original default, was retired 2026-08-16, which is why the app now ships `openai/gpt-oss-120b`). Until the `GROQ_MODEL` environment variable is updated to a current ID, the app degrades gracefully (friendly "AI unavailable" error; the whole non-AI workflow stays usable) — the model is swappable via `GROQ_MODEL` with no code change; procedure in [handover.md](handover.md).
- **Grounded only in the inquiry text.** The system prompt forbids stating facts not present in the inquiry, and the output is re-validated with Zod as untrusted input — unknown fields come back as `null`. The model can still be *incomplete* (miss something it did not surface); a human reviews every draft before use.
- **English-centric.** Prompts and expected quality are tuned for English-language inquiries; results on other languages are best-effort and unreviewed.
- **Human approval is mandatory.** A draft is only usable after explicit approval (`aiReplyApprovedAt`); nothing is sent automatically.

## Headless-browser quirks (automation artifacts, not product bugs)

- Next.js streams resolved Suspense boundaries as a hidden `<div id="S:0">` with a swap script that queues `$RV($RB)` through `requestAnimationFrame`. Browsers throttle rAF in backgrounded/headless tabs, so an automated browser can appear "stuck" on the skeleton even though the app is healthy. Running `$RV($RB)` manually in the page fully mounts it. Real, foreground users never hit this.
- `@base-ui/react` dialog triggers (Add Lead, Delete Lead confirms, etc.) respond to **trusted pointer events** only — synthetic `element.click()` in automation cannot open them; a real mouse click or CDP trusted input works. The app itself is fine; this only affects script-driven test tooling.

## Pagination

Lead lists show **10 rows per page** (`PAGE_SIZE = 10` in `src/lib/queries/leads.ts`). Datasets beyond one page page forward; nothing is hidden.

## Roadmap (out of scope for this version — not "coming soon")

These items exist in the client plan's out-of-scope list and would be scoped as separate change requests if wanted: **real email sending from the app (now implemented in Phase 10)**, website contact-form lead capture, team seats / member accounts, CSV import/export. The deferred security items above (E2E, CI, CSP, rate limiting, fuzzing, Prisma 7 upgrade, Next.js 16.5.x patch) are engineering follow-ups, not client-facing features.
