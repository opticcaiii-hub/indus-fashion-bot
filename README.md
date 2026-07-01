# Indus Fashion — WhatsApp AI Assistant (Demo)

A pixel-accurate WhatsApp UI (phone-frame mockup) showing how a 24/7 AI
assistant would work for Indus Fashion — plus a live admin panel. Now backed
by real Neon Postgres, so conversations survive refreshes and work across
devices (not just one browser).

## What it does
- Full WhatsApp look: header, ticks, typing indicator, wallpaper, quick-reply chips
- AI brain: Groq (primary) → Gemini (fallback), same pattern as your other bots
- FAQs (delivery, returns, sizes, payment) answered from hardcoded brand data — no hallucinated policies
- Order tracking: type an order number like `IF1042` and the bot pulls live status
- Complaints: auto-raises a ticket (TKT-####) and shows it in the admin panel instantly
- Admin panel (`/admin`): see every conversation, all complaint tickets, resolve tickets, and send follow-up messages that land in the customer's chat within ~4 seconds (both tabs poll the database)
- Orders route to your site: **https://shamlal.pythonanywhere.com/**
- **Data now lives in Neon Postgres**, not the browser — refresh-proof, works across devices/laptops

## 1. Set up the Neon database
1. Create a free project at https://neon.tech (no card needed).
2. Copy the connection string (starts with `postgres://...`).
3. In the Neon SQL editor, paste and run everything in `db/schema.sql` — this creates the `conversations`, `messages`, and `tickets` tables and seeds 2 demo conversations so the admin panel isn't empty on first load.

## 2. Run locally
```bash
npm install
cp .env.example .env.local
# fill in GROQ_API_KEY, GEMINI_API_KEY, DATABASE_URL
npm run dev
```
Open `http://localhost:3000` for the customer chat, `http://localhost:3000/admin` for the admin panel — open both side by side to demo the live follow-up feature.

## 3. Deploy (same flow as your other bots)
1. Push this folder to a new GitHub repo.
2. Import the repo in Vercel → New Project.
3. In Vercel → Settings → Environment Variables, add:
   - `GROQ_API_KEY`
   - `GEMINI_API_KEY`
   - `DATABASE_URL`
4. Deploy. Free tier throughout (Neon + Vercel + Groq), no card needed.

## Demo test order numbers
- `IF1042` — Shipped
- `IF1051` — Confirmed
- `IF1039` — Delivered

## What's still mocked (fine for a demo, swap for real client builds)
- Product/order data lives in `lib/mockData.js` — same pattern as your Haveli/Tyso bots, replace with real inventory data for a paying client.
- "Follow-up" sends in the admin panel write straight to the database and the customer's chat picks it up on its next poll (~4s) — in a live client build this same button would also call the Meta WhatsApp Cloud API so it actually delivers on real WhatsApp, not just this demo UI.
