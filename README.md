# Arunika Capital — Prop Firm Web App

A complete, real web application for the prop firm **Arunika Capital**: a public
marketing website plus a working server-side account system (register, log in,
log out) and a trader dashboard where users start challenges and request
payouts. Checkout is **simulated** — no real payments are taken.

## What's inside

- **Public landing page** — hero, live-style market ticker, three challenge
  programs (Sprint Path 1-step, Dual Path 2-step, Summit Path instant funding),
  6 account sizes each ($5,000–$200,000), 9 trading rules, biggest-payouts
  table, payout calculator, steps to join, FAQ.
- **Real auth** — passwords hashed with scrypt (Node crypto), sessions stored
  server-side in SQLite behind an HMAC-signed, httpOnly cookie.
- **Trader dashboard** — Overview (KPIs, equity chart, account health meters,
  recent payouts), My Accounts, Challenges (program picker with order summary
  and the LAUNCH25 launch discount applied automatically), Rules, Payouts
  (request form for funded/Summit accounts), Settings.
- **Database** — SQLite via Node's built-in `node:sqlite`. No native modules,
  no build step. Data file: `data/arunika.db` (created automatically).

## Run it locally

You need Node.js **22.5 or newer** (24 recommended).

```bash
cd arunika-capital
npm install
cp .env.example .env        # then edit .env and set a real SESSION_SECRET
npm start                   # or: node server.js
```

Open http://localhost:3000 — register a test account and explore the dashboard.

Generate a good session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Deploy it publicly (free)

The app is a single Node service, so any host that runs a Node web service
works. Two easy free options:

### Option A — Render (recommended, simplest)

1. Push this folder to a GitHub repository (do **not** commit `.env` or
   `data/` — they are already in `.gitignore`).
2. Go to https://dashboard.render.com → **New → Web Service** → connect the
   repository.
3. Settings: Runtime **Node**, Build Command `npm install`, Start Command
   `npm start`. Pick the **Free** instance type.
4. Add environment variables (Render → your service → **Environment**):
   - `SESSION_SECRET` = the long random string you generated
   - `NODE_ENV` = `production`
   (`PORT` is set by Render automatically — the app already reads it.)
5. Click **Create Web Service**. After the first deploy finishes, your site is
   live at `https://<your-service>.onrender.com`, openable by anyone.
6. **Important caveat:** on Render's free tier the disk is wiped on every
   redeploy/restart, so registered users and accounts will reset. For a
   permanent database, either upgrade to a paid instance with a persistent
   disk, or move the data layer to a free hosted Postgres later. For demos and
   early testing the free tier is fine.

### Option B — Railway / Fly.io / any Node host

Same pattern everywhere: connect the repo, build `npm install`, start
`npm start`, set `SESSION_SECRET` (and `NODE_ENV=production`) as environment
variables, and make sure the platform's `PORT` is passed through (it is, by
default). Fly.io keeps a persistent volume if you mount one at `/app/data`.

### Custom domain (optional, later)

On Render: service → **Settings → Custom Domains** → add your domain and
create the CNAME record it shows you at your domain registrar. HTTPS is
automatic.

## Project layout

```
server.js          Express app: routes, auth flow, dashboard, checkout
src/db.js          SQLite schema (users, sessions, accounts, payout_requests)
src/auth.js        scrypt password hashing + signed-cookie sessions + CSRF
src/programs.js    Program catalogue, rules, payouts table, FAQ (single source)
src/views.js       Server-rendered HTML for every page
public/style.css   Gradient/3D theme for site + dashboard
public/app.js      Size chips, payout calculator, order-summary updater
data/              SQLite database file (auto-created, git-ignored)
```

## Security notes

- Passwords are never stored in plain text (scrypt + per-user salt).
- Session cookies are httpOnly, SameSite=Lax, and signed; logout revokes the
  session server-side. Dashboard POST forms carry a CSRF token.
- Set a strong `SESSION_SECRET` in production and keep `NODE_ENV=production`
  so cookies are only sent over HTTPS.
