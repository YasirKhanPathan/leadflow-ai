# LeadFlow AI — Formal Acceptance Report (v1.0.0)

**Run dates:** initial run 2026-12-07; fixes + retest + remaining criteria 2026-12-09
**App:** <https://leadflow-ai-gamma-rouge.vercel.app>
**Deployed app commit at the acceptance runs:** `85d3dac` (last app-code commit; the release tag `v1.0.0` sits on `main` HEAD after this report was committed, a docs-only delta over `85d3dac`)
**Framework:** Next.js 16.4.6
**Accounts used:** throwaway organization `Throwaway Org 20261207` (`accept20261207@example.com`, registered for this acceptance, data cleaned up afterwards) and the demo organization (`demo@leadflow.ai`)
**Checklist source:** [client-plan.md](client-plan.md) — "How we both know it's done"; one row per item, word-for-word

## Result: 7/7 PASS

| # | Acceptance criterion (client plan wording) | Result | Date | Commit | URL | Next.js |
|---|---|---|---|---|---|---|
| 1 | You can register and log in securely. | PASS | 2026-12-07 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 2 | You can add, edit, and manage your leads. | PASS | 2026-12-07 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 3 | You can move leads through the pipeline by dragging them between stages. | PASS | 2026-12-07 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 4 | AI summarizes an inquiry and drafts a reply — you review and approve before using it, and nothing is sent automatically. | PASS (initially FAIL, fixed and retested — full trail below) | 2026-12-07 → 2026-12-09 | `a1010c4` → `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 5 | You can schedule follow-ups and see overdue ones at a glance. | PASS | 2026-12-09 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 6 | The dashboard shows real numbers from your data. | PASS | 2026-12-09 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |
| 7 | Each account sees only its own leads — verified by testing two accounts side by side — and the app is live online without errors. | PASS | 2026-12-09 | `85d3dac` | <https://leadflow-ai-gamma-rouge.vercel.app> | 16.4.6 |

## Evidence by criterion

### 1. Register and log in securely

2026-12-07, throwaway account: `/register` created `Throwaway Org 20261207` + `accept20261207@example.com`; login returned the dashboard with the organization name displayed. The demo one-click card ("Sign in to the demo account") and the standard email/password form both re-verified on 2026-12-09 (demo dashboard "Bright Pixel Studio"). Credentials are hashed (bcryptjs, 12 rounds); sessions are signed JWTs; route protection redirects unauthenticated users to `/login`.

### 2. Add, edit, and manage leads

2026-12-07, throwaway account: created lead **"Acme Test Lead"** (id `cmxd8478l0001lf07a6izk02x`, company "Acme Industries", budget $4,000, source "Marketing website"); edited it in place (budget, notes "Acceptance-test lead — edited") and the round-trip persisted after reload. Deletion was exercised during cleanup on 2026-12-09: row Delete → confirm dialog → "Lead deleted" toast, list returned to the empty state ("No leads yet").

### 3. Pipeline drag-and-drop

2026-12-07, throwaway account: dragged "Acme Test Lead" from **New → Contacted** on the Pipeline board. The move persisted after reload (lead list showed Status "Contacted"; the row's budget/notes from step 2 were intact, confirming the DB write: status `CONTACTED`).

### 4. AI summary + draft, review/approve gate, nothing sent automatically

**Full trail — this criterion initially FAILed and was fixed, not recorded as FAIL:**

1. **Initial FAIL (2026-12-07).** Production `GROQ_MODEL` was unset, so the code fell back to its then-default `llama-3.3-70b-versatile`; that model ID returned **404 model_not_found** on the production Groq key (confirmed by direct probe: `openai/gpt-oss-120b` → 200, 700 tokens, 1088 ms, valid JSON; `llama-3.3-70b-versatile` → 404). In the UI the failure surfaced as a friendly sub-second error ("AI unavailable") with no crash and no DB write — the app degraded gracefully, but the acceptance behavior (AI summarizes + drafts) was not demonstrated.
2. **Fix 1 — commit `a1010c4` (2026-12-07).** Default model changed to `openai/gpt-oss-120b`; `.env.example`, README, and `docs/plan.md` (stack line + risk register) updated to match. Gates green (53 tests, `tsc --noEmit`, build), pushed, deployed.
3. **Second blocker (2026-12-09).** After redeploy, analyze worked but draft/suggestion returned **400**: Groq's `json_object` response format requires the word "json" somewhere in the messages. The ANALYSIS prompt already said "JSON" (which is why it worked); the DRAFT and SUGGESTION prompts did not. Verified locally before committing.
4. **Fix 2 — commit `85d3dac` (2026-12-09).** Both prompts now end "Respond only with a valid JSON object: …" plus a contract comment at the `response_format: { type: "json_object" }` call site. No new test file (user instruction — the two production degradation runs above are the evidence). Gates green, pushed, deployed. **`85d3dac` is the released commit.**
5. **Retest PASS (2026-12-09), demo lead Liam Brooks (Oasis Car Wash):** "Analyze with AI" → "Analyzed Dec 9, 2026, 10:56 AM" with a grounded summary and honest `null`s for anything not stated in the inquiry (budget "—"), "Suggested: Low" priority. "Draft reply" → grounded draft generated, no invented facts. Draft edited in the textarea and saved ("Draft saved" toast). **Approval gate:** "Approve draft" → "Approved Dec 9, 2026" badge; only then did "Copy draft" become enabled. Reload persisted the badge and the edited draft. No auto-send anywhere — the only output path is the manual copy button.
6. **Suggestion path (the third AI surface, "Suggest with AI" in the Add follow-up dialog):** live code (`create-follow-up-dialog.tsx` → `suggestFollowUpMessage`), not dead code. UI fill was aborted twice by a background-tab streaming quirk (POST completed 200, RSC swap aborted — see Notes), so it was proven server-side with a direct probe: OK, 2053 ms, valid JSON, grounded message.
7. **Graceful degradation demonstrated twice:** both the 404 (wrong model) and 400 (keyword contract) failures produced the friendly error state with null AI fields and no crash — core lead workflow remained fully usable.

### 5. Schedule follow-ups; overdue at a glance

2026-12-09, throwaway account: "Add follow-up" on "Acme Test Lead" → title "Acceptance overdue follow-up", due **2026-12-01** (past) → "Follow-up created" toast. `/follow-ups?tab=overdue` showed the **"Overdue 1"** tab and the entry under "Acme Test Lead" with Complete / Reschedule / Cancel actions. The nav attention badge incremented to **"Follow-ups 1"** rendered in the destructive (red) variant (`Badge variant="destructive"` in `src/app/(app)/layout.tsx`) — that is the "at a glance" overdue indicator.

### 6. Dashboard shows real numbers

2026-12-09: throwaway dashboard displayed "Organization: Throwaway Org 20261207", **Total leads 1**, Overdue 0 (before the follow-up) → 1 (after), Due today 0 — all derived from that org's rows. Demo dashboard (re-confirmed post-cleanup): **24 / 10 / 0** with nav badge "Follow-ups 10", matching the seeded demo organization exactly. No placeholder or sample statistics: conversion shows "—" when the denominator is 0 (won + lost = 0), never NaN.

### 7. Two accounts, side by side; live without errors

2026-12-09, demo account against throwaway data:
- `/leads?q="Acme Test Lead"` → **"No leads match your filters"**
- `/leads?q="acme.test"` → **"No leads match your filters"**
- Direct URL `/leads/cmxd8478l0001lf07a6izk02x` (the throwaway lead) → **404 "This page could not be found."** (a11y-tree snapshot of a fresh focused tab; no cross-tenant content rendered — the guard in `src/app/(app)/leads/[id]/page.tsx` calls `notFound()` for another org's lead)
- Throughout, no "Acme" content appeared anywhere in the demo account's UI; the demo org's data stayed pristine (24/10/0).
- Live-online: the production URL served 200 with the four hardening headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) and both demo-login paths (one-click card and form) succeeded.

## Cleanup after acceptance

- **Demo lead restored:** Liam Brooks's 9 `ai*` fields (summary, service, budget, timeline, priority, reason, draft, analyzed/approved timestamps) were nulled by a one-off local Prisma script (`DATABASE_URL` from the dev `.env`, never committed); script deleted after the run. His lead page now shows the pristine empty AI panel ("Analyze with AI" / "Draft reply" / "No draft yet").
- **Throwaway data deleted:** the "Acceptance overdue follow-up" follow-up and "Acme Test Lead" were removed through the app's own UI (delete lead, cascade confirmed in the schema: `FollowUp.lead onDelete: Cascade`). Throwaway org now shows 0 leads and no follow-up badge.
- **Remaining footprint — resolved 2026-12-09: all dev/test orgs purged; the production database contains only the demo organization.** The throwaway acceptance rows ("Throwaway Org 20261207" + its user) were purged 2026-12-09; the two Phase-7 smoke-test orgs ("Control Agency" with its 1 lead + 1 follow-up, and "Fresh Agency") followed on 2026-12-10. Each purge used the same dry-run-first one-off local Prisma script protocol (script never committed, deleted after the run): assert the target orgs' exact shape, assert the demo fingerprint (24 leads / 10 overdue / 0 due today), delete in FK-safe order, and confirm `organization.count() == 1` afterwards.
- **Demo data pristine:** 24 leads / 10 overdue / 0 due today, badge "Follow-ups 10" — verified after every mutation in this report.

## Notes (honesty items)

- The plan.md stack line (default Groq model `openai/gpt-oss-120b` via `GROQ_MODEL`) and the risk-register model-retirement row were already updated in commit `a1010c4`; no further plan.md changes were needed for this run.
- **RSC streaming quirk:** in backgrounded/automated tabs, Next.js Suspense swaps (`$RV($RB)` via rAF) can be throttled, so streamed content (incl. the 404 boundary) may not paint and POST-driven navigation can report `ERR_ABORTED` even after the request completed 200. This is a test-harness artifact documented in [known-limitations.md](known-limitations.md) ("Headless-browser quirks"); real users in focused tabs never see it. Where paint could not be confirmed, the accessibility-tree snapshot of a fresh focused tab was used as the authoritative read.
- **WAF bursts:** Vercel's WAF rate-limits rapid request bursts (~75–90 s cooldown), which briefly suppressed some automated sign-ins during the run; cooldowns were respected and every criterion was re-verified on a clean attempt.
