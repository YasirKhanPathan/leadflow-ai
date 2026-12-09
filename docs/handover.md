# LeadFlow AI — Handover

Welcome. This document is for you and your team: what you have, how to use it day to day, and how to keep it running. Plain language on purpose — for the technical underpinnings, see the repo's [README](../README.md).

## What you're getting

Everything below was delivered. Checked against the client plan's "What's included" list:

| Client plan item | Status |
|---|---|
| 1. **Your own secure account** — every company sees only its own leads, never another account's | ✅ Built and proven: two-organization isolation test plus a final side-by-side acceptance run on the live app |
| 2. **Lead management** — add, edit, delete leads with contact details, company, budget, source, and the original inquiry text | ✅ |
| 3. **Pipeline board** — drag leads through New → Contacted → Qualified → Proposal Sent → Won / Lost | ✅ |
| 4. **AI assistant** — one click summarizes a lead's inquiry and drafts a suggested reply | ✅ |
| 5. **You stay in control of the AI** — no invented facts, every draft reviewed and approved by you, nothing sent automatically | ✅ |
| 6. **Follow-up tasks** — due dates with overdue items highlighted | ✅ |
| 7. **Dashboard with real numbers** — totals, conversion rate, overdue follow-ups from your actual data | ✅ |
| 8. **Works everywhere** — phone, tablet, desktop; preloaded demo account with realistic sample data | ✅ |

## Login

- **Production app:** <https://leadflow-ai-gamma-rouge.vercel.app>
- **Demo account:** email `demo@leadflow.ai`, password `Demo1234!`
- The login page has a **one-click demo sign-in card** — click it and you're in the demo organization.
- Your own organization: register at /register. Each organization is a separate workspace; the demo organization and yours never share data.

## Daily workflow

1. **Add a lead** — Leads page → "Add Lead". Fill in name, email, and the inquiry text; budget, company, source and notes are optional.
2. **Run the AI analysis** — open the lead, click the AI analyze button. You get a short summary (service, budget, timeline, priority with reasoning) and a suggested draft reply.
3. **Review the summary** — if the AI got something wrong or missed something, correct the fields directly. The summary is yours to edit; it is not gospel.
4. **Review the draft reply** — read it, edit freely, use it as-is or rewrite it.
5. **Send it yourself** — copy the approved reply into your email client. The app never sends email on its own (see "Not in this version").
6. **Schedule a follow-up** — from the lead, add a follow-up task with a due date. Overdue tasks are highlighted in red so nothing slips.
7. **Move the pipeline** — drag the lead card between stages on the Pipeline board (or use the list view). Marking a lead Won or Lost stamps the date automatically.
8. **Watch the dashboard** — totals, conversion rate, and overdue counts update from your real data.

## The three AI safety rules

1. **It never invents facts.** The AI is instructed to state only what is in the inquiry. If it gets something wrong, correct it — the fields are editable.
2. **You approve every reply.** A draft is not usable until you explicitly approve it. Until then it is just text in a box.
3. **Nothing is sent automatically.** "Sending" always means you copy the approved text into your own email client.

## Data & accounts

- Every organization sees only its own leads, follow-ups, and AI output. This is enforced on every database query and verified by a two-account test (our tenancy test) and by the final acceptance run on the live app.
- The demo organization (`demo@leadflow.ai`) is a completely separate workspace with its own sample data — safe to experiment in; it will never touch your organization's data.

## Operations

**Where things live:**
- **App:** Vercel project `leadflow-ai` (production URL above).
- **Database:** Neon Postgres — schema and data.
- **Source code:** GitHub repository `YasirKhanPathan/leadflow-ai` (the deployed code is whatever `main` currently points to).

**Rotating keys:**
- **GROQ_API_KEY** (AI): generate a new key in the Groq console, replace the value in the Vercel project's environment variables, and redeploy. Old key: revoke it in the Groq console. The app keeps working without it — the AI shows a friendly "AI unavailable" message and the rest of the app is fully functional.
- **AUTH_SECRET** (session signing): generate a new one with `openssl rand -base64 32`, put it in Vercel's environment variables, redeploy. Note: rotating it signs everyone out of the app, and users must log back in.

**When the AI errors:** if Groq is down or your quota runs out, the AI button shows a friendly error (missing key / quota limit / timeout / general) and nothing else in the app is affected — leads, pipeline, follow-ups, and the dashboard all work without AI. Top up or fix the key and it recovers on the next click.

**If the AI suddenly errors (model rotation):** Groq retires model IDs from time to time — when that happens the AI button starts showing errors even though the key and quota are fine. This actually happened to us during acceptance (2026-12-07: our original default model ID started returning 404). The fix takes minutes and needs no code or database changes:

1. Check Groq's current model list and deprecation notes at <https://console.groq.com/docs/deprecations> and pick a currently active model.
2. Set (or update) the `GROQ_MODEL` environment variable in the Vercel project — both Production and Preview — to the new model ID (the app ships with `openai/gpt-oss-120b` as its default, which was current at release).
3. Redeploy. The app recovers on the next click; until then it degrades gracefully (friendly "AI unavailable" message, everything else fully functional).

**Restoring demo data:** the demo data can be re-created at any time by re-running the seed (`npx prisma db seed`). It rebuilds the demo organization's 24 leads and 12 follow-ups and never touches any other organization's rows.

**Backups:** Neon manages its own backups, point-in-time restore, and PITR window depending on your plan — use Neon's built-in restore features for recovery. We do not run a separate backup pipeline; check Neon's current limits for your plan tier if you need a longer retention window.

**Free-tier heads-up:** Vercel's free Hobby plan and Neon's free plan have usage limits (bandwidth, storage, connection counts). Both are comfortable for a small agency, but as your traffic or data grows, upgrade either service — both have simple paid tiers.

## A decision that is open: registration

Sign-up is currently **open** to anyone with the app URL. Before you go live publicly, decide: keep it open, make it invite-only, or turn registration off after your team is onboarded (accounts created for you instead). This is a product choice, not a bug.

## Not in this version

- **Sending real emails from inside the app** — you copy the approved reply into your email client instead.
- **Capturing leads automatically from your website contact form.**
- **Team member accounts / multiple seats per company.**
- **CSV import or export.**
- **Anything not listed under "What's included."**

Need one of these? Each is a scoped change request with its own timeline and cost — never silent scope creep.

## Known limitations (full list)

See [known-limitations.md](known-limitations.md): UTC day boundaries, the headless-browser quirks that only affect automated testing tools, and the security items deliberately deferred past the MVP.
