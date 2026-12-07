# LeadFlow AI — 15-minute client demo script

A click-by-click walk-through of the live app. Aim: ~15 minutes. Run it on the production URL with the demo account so nothing of the client's is touched.

**App:** <https://leadflow-ai-gamma-rouge.vercel.app> · **Demo login:** the one-click demo card on the login page (account `demo@leadflow.ai`).

> **If the AI is slow or errors during the demo:** don't panic — it's expected to take a few seconds. If it errors, say out loud: "The AI service is unavailable right now — that's exactly what the app is designed to do: show a friendly message, and every other part of the app keeps working." Continue the demo without AI (steps 5–6 become optional), and the client can see the app degrade gracefully instead of going down. After the demo, check the Groq console: missing key, quota, or a transient timeout.

## 1. Login (1 min)

1. Open the app URL. You land on the login page with a **demo sign-in card**.
2. Click the one-click demo button.

**Expected:** you're in the dashboard of the "Bright Pixel Studio" demo organization, top nav shows Dashboard · Leads · Pipeline · Follow-ups, and the Follow-ups nav item carries a red count badge (overdue + due-today follow-ups).

## 2. Dashboard KPIs (1 min)

3. Read the KPI cards: **Total leads**, **New leads**, **Won**, **Conversion rate**, **Overdue follow-ups**, **Due today**.
4. Change the date range control (e.g. "All time" → "Last 30 days").

**Expected:** every number is computed from the demo database, not canned. "Total leads" stays 24 (all time) while "New leads" changes with the range. Conversion rate is Won / (Won + Lost) and shows "—" only if the denominator is 0 (never a broken value).

## 3. Leads list + filters (2 min)

5. Click **Leads**. Use the search box (try "bloom" → Sarah Miller / Bloom Cafe appears).
6. Apply a filter (e.g. status **Won**, or source **Website**). Clear it.

**Expected:** results update instantly; the list is paginated 10 rows per page; each row shows name, email, company, budget, source, status, priority, created date, and row actions (Open / Edit / Delete).

## 4. Add a lead (2 min)

7. Click **Add Lead**. Fill in: name **Demo Acme**, email `demo@acme.test`, company **Acme Inc**, budget **2500**, source **Website**, and paste a short inquiry: *"Hi, we need a small portfolio site with a contact form. Budget $2,500, we'd like it live in June."*
8. Submit.

**Expected:** "Lead created" toast; the new row appears in the list.

## 5. AI analysis + summary + draft (2 min)

9. Open the new lead (click its name).
10. In the AI panel, click **Analyze with AI**.

**Expected:** a grounded summary appears — service (portfolio site + contact form), budget (~$2,500), timeline (June), priority + reasoning. Only facts from the inquiry; anything unknown stays blank. **Point this out: the AI never invents facts.**

11. Click **Draft reply**, wait for the text.
12. **Deliberately show the edit path:** if the draft is imperfect, fix a word in the editor — then **Save draft**.

**Expected:** the draft is editable text, not gospel. "Draft saved" toast.

## 6. Approve + copy-to-email (1 min)

13. Click **Approve** on the draft.
14. Click **Copy to clipboard**.

**Expected:** "Approved …" status with a timestamp on the panel; "Draft copied to clipboard" toast. Say: "This is where you paste it into your email — **nothing in this app ever sends a message by itself**."

## 7. Pipeline drag (1.5 min)

15. Click **Pipeline** in the nav. Drag the **Demo Acme** card from **New** to **Contacted**.
16. Refresh the page.

**Expected:** the card moved; the move persists after reload (it's saved, not just screen state). Each column counts its leads.

## 8. Follow-up + overdue badge (1.5 min)

17. Back in the lead, use **Add follow-up**: title *"Send the portfolio-site quote"*, due date = yesterday (to show overdue), optional message.

**Expected:** "Follow-up created" toast; it appears on the **Follow-ups** page under the **Overdue** tab in red, and the red badge count in the top nav goes up by one.

## 9. Mark won → dashboard reflects it (1 min)

18. On **Pipeline**, drag **Demo Acme** to the **Won** column.
19. Open **Dashboard**.

**Expected:** "Won" KPI up by one, conversion rate recomputed, and the activity chart updated — all from the database, not placeholders.

## 10. Cleanup (1 min)

21. Open **Demo Acme** → **Delete** (confirm in the dialog).
22. Check the Follow-ups page: the demo follow-up was tied to the lead — it's gone.

**Expected:** dashboard back to its pristine demo numbers (24 leads, the original KPI values). Say: "You're free to register your own organization — everything you create lives only in your account, separated from this demo and from every other company."

## 11. Close (30 s)

23. Recast the three AI safety rules in one breath: it never states facts not in the inquiry; you approve every draft before it's usable; nothing is ever sent automatically. Offer the client the demo account to poke at themselves.
