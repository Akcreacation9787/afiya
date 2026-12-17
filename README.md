# Aafiya Snacks — Spin & Win Game

A mobile-first promotional Spin & Win website for **Aafiya Snacks**, Sayalgudi Main Bazaar (Inside Flower Market).

- **Tagline:** Fresh & Tasty
- **Instagram:** [@aafiyasnacks](https://www.instagram.com/aafiyasnacks/)
- **Phone:** +91 84280 91003
- **Theme:** Premium forest green, red, gold, and cream

Customers enter their mobile number, accept the rules, spin a colorful animated wheel, and win a unique reward coupon. They show the coupon at the store, where staff verify it and mark it redeemed.

---

## Features

### Customer game
- Welcome page with Aafiya Snacks branding and a mobile-first game card.
- Animated 8-segment wheel built with SVG and Framer Motion.
- Confetti celebration popup for winning spins.
- Unique coupon code, expiry date, store address, directions, and call button.
- Tamil + English mixed content.
- Clear game terms and prize redemption conditions shown before playing.
- One spin per mobile number, enforced by the database and the server.

### Backend-controlled prizes
- The browser sends **only** the mobile number and rule acceptance.
- The server picks the prize with a secure weighted random draw (`crypto.randomInt`).
- The browser cannot send or change a prize result.
- Default prize weights add up to 100%:

| Segment | Default weight |
| --- | ---: |
| ₹20 Discount | 14% |
| ₹50 Discount | 3% |
| 5% Discount | 22% |
| 10% Discount | 10% |
| Free Snack | 5% |
| Buy 1 Get 1 | 4% |
| Surprise Gift | 2% |
| Better Luck Next Time | 40% (no coupon) |

### Admin dashboard
- Secure login with a hashed password and an HttpOnly JWT session cookie.
- Dashboard: customers, spins, wins, redemptions, daily statistics, last 7 days chart, prize mix, recent spins.
- Customers list with search and CSV export.
- Spin history with prize, coupon, and redemption status.
- Rewards page: verify a coupon, redeem it after a confirmation, view active/redeemed/expired coupons.
- Prizes page: edit prize names, descriptions, icons, active state, coupon behaviour, and winning weights. Shows the actual chance for each prize.
- Game settings: pause/resume the game and set coupon validity in days.
- QR page: live game QR code with PNG and SVG downloads.

### Rules and codes
- One spin per customer, enforced with a unique customer spin index and a `SELECT … FOR UPDATE` row lock.
- Coupon codes use the format `AFY-XXXX-XXXX` and are unique.
- Coupons expire automatically when their expiry time passes.
- Redeemed and expired coupons cannot be used again.
- Staff redemption is final and cannot be undone from the UI.

### Optional OTP
OTP verification is **not enabled** in this build. It requires an SMS provider account and credentials, which are not included. The current flow identifies a customer by their mobile number and verifies rewards at the store counter. OTP can be added later as an extra step before the spin API call.

---

## Tech stack

- Next.js 16 (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui-style components on Radix UI primitives
- Framer Motion for the wheel spin
- canvas-confetti for celebration
- MySQL 8 + Drizzle ORM (`mysql2` driver)
- jose for signed admin sessions, bcryptjs for password hashing
- qrcode for server-side QR generation
- Zod for request validation

---

## Quick start (local)

### 1. Install packages

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in the values:

```env
DATABASE_URL=mysql://user:password@127.0.0.1:3306/aafiya_snacks
ADMIN_EMAIL=admin@aafiyasnacks.in
ADMIN_PASSWORD=use-a-strong-password-here
ADMIN_SESSION_SECRET=use-a-long-random-string-at-least-32-characters
# Optional. Leave empty to let the QR page use the live site address.
# NEXT_PUBLIC_APP_URL=https://your-domain.example
```

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Create tables and seed

```bash
npm run db:setup
```

This runs `drizzle-kit push --force` and then seeds:

- one admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- the 8 default prize segments and weights
- default settings (`game_enabled=true`, `redemption_days=7`)

Seeding is safe to run again. It does not overwrite existing prizes, settings, or the admin password.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin login is at `/admin/login`.

Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values from your `.env.local`.

---

## Local test database

This workspace does not assume a system MySQL install. `npm run db:local` starts an ephemeral MySQL 8.4 server using `mysql-memory-server` and downloads the MySQL binary on first use.

```bash
npm run db:local     # terminal 1: prints READY and stays running
npm run db:setup     # terminal 2
npm run dev          # terminal 2
```

`.env.local` in this workspace points to that server on port `3307` with an empty root password. This is for local development and testing only. Use a managed MySQL service or your own MySQL server for production.

If port `3307` is already in use, change the port in `DATABASE_URL` and start the local server on the same port. The script reads the port and database name from `DATABASE_URL`.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL connection URL. Add `?ssl=true` if your host requires SSL. |
| `ADMIN_EMAIL` | Yes (seed) | Email for the seeded admin account. |
| `ADMIN_PASSWORD` | Yes (seed) | Password for the seeded admin account (8+ characters). |
| `ADMIN_SESSION_SECRET` | Yes | Signs admin session tokens. Use at least 32 random characters. |
| `NEXT_PUBLIC_APP_URL` | No | Public game address used by the QR generator. Leave empty to use the browser's live address instead. |

Never commit `.env.local`. It is ignored by git.

---

## QR code and live URL

Open **Admin → QR Code** (`/admin/qr`).

- The QR code is generated on the server as a real QR image in PNG (1200 × 1200) and SVG.
- Both files include **SCAN & PLAY** in the downloadable poster preview.
- The QR target is the live site address:
  - If `NEXT_PUBLIC_APP_URL` is set, that address is used.
  - Otherwise the page uses the address in the browser (`window.location.origin`).
- Downloads use `/api/qr?format=png|svg&url=…&download=1`.
- Always test the QR with a phone camera before printing. A localhost QR only works on the same computer.

**Deployment status:** this project has not been deployed to a public host from this workspace. There is no public URL yet. After you deploy it and set `NEXT_PUBLIC_APP_URL` (or open `/admin/qr` on the public domain), the QR code will point to that real deployed URL.

---

## Deploying

You need two things: a public Node.js host for Next.js and a MySQL database.

1. Create a managed MySQL database (for example on your hosting provider or a MySQL cloud service). Copy its connection URL into `DATABASE_URL`.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `NEXT_PUBLIC_APP_URL` on the host. Use your public HTTPS URL for `NEXT_PUBLIC_APP_URL`.
3. Run the schema setup and seed once against the production database:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   For a strict production workflow, generate and review SQL migrations with `npm run db:generate` and apply them with your migration runner instead of using push.
4. Build and start:
   ```bash
   npm run build
   npm start
   ```
   On Vercel or similar platforms, connect the repository and add the environment variables; the platform runs the build and start commands.
5. Open `/admin/login`, sign in, then open `/admin/qr`. Confirm the address shown is your public domain.
6. Change the admin password before going live by updating the admin record with a new bcrypt hash, or by seeding a fresh database with your final credentials.

Security notes:

- Use HTTPS in production; the session cookie is marked `Secure` in production.
- Use a unique 32+ character `ADMIN_SESSION_SECRET`.
- The admin login and spin endpoints have in-memory rate limits. With many server instances, replace them with a shared store such as Redis.
- The admin write endpoints require a valid session and a same-origin `Origin` header.
- Do not reuse the local test database or local admin password in production.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server. |
| `npm run build` | Create the production build. |
| `npm run start` | Start the production server after a build. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript checks without emitting files. |
| `npm run db:local` | Start an ephemeral local MySQL 8.4 server from `DATABASE_URL`. |
| `npm run db:push` | Apply the Drizzle schema to MySQL (`drizzle-kit push --force`). |
| `npm run db:generate` | Generate SQL migrations from the schema. |
| `npm run db:seed` | Seed admin, prizes, and default settings. |
| `npm run db:setup` | Run `db:push` then `db:seed`. |
| `npm run test:smoke` | Run the end-to-end API smoke test (needs the app and MySQL running). |

---

## Smoke test

With MySQL and the dev or production server running:

```bash
npm run test:smoke
```

The test covers 60 checks:

- home page and public prize config
- strict input validation and rejection of client-supplied prize fields
- QR PNG/SVG endpoints and URL validation
- admin login, cookie session, and unauthorized access guards
- winning spin, unique coupon format, 7-day expiry, one-spin rule
- two simultaneous requests for the same mobile (race safety)
- staff verification, redemption, double-redemption prevention, expiry
- CSV export
- losing spin with no coupon
- pausing/resuming the game and changing coupon validity
- restoring the original prizes and settings

Test customers are removed automatically, and prize weights/settings are restored in a `finally` block. Set `SMOKE_BASE_URL` if the server is not at `http://127.0.0.1:3000`.

---

## Project structure

```text
src/
  app/
    page.tsx                       Landing page + game
    layout.tsx                     Fonts, metadata, toaster
    globals.css                    Theme, animations, utility styles
    admin/
      login/page.tsx               Public admin login
      (protected)/
        layout.tsx                 Auth guard + admin shell
        page.tsx                   Dashboard
        customers/page.tsx         Customer records + CSV link
        spins/page.tsx             Spin history
        rewards/page.tsx           Verify + redeem rewards
        prizes/page.tsx            Prize + game settings editor
        qr/page.tsx                QR code downloads
    api/
      prizes/route.ts              Public prize config
      spin/route.ts                Spin endpoint (server-selected prize)
      qr/route.ts                  QR PNG/SVG generator
      admin/
        login/route.ts             Admin login
        logout/route.ts            Admin logout
        prizes/[id]/route.ts       Update a prize
        settings/route.ts          Update game settings
        rewards/verify/route.ts    Staff code lookup
        rewards/redeem/route.ts    Staff redemption
        export/customers/route.ts  CSV export
  components/
    game/                          spin-wheel, game-client, win-dialog
    admin/                         admin-shell, login-form, rewards-manager, prize-manager, qr-panel
    site/                          site-header, site-footer
    ui/                            shadcn/ui-style primitives
    brand-logo.tsx, icons.tsx
  db/
    schema.ts                      Drizzle MySQL schema
    index.ts                       Pool + Drizzle client
    seed.ts                        Idempotent seed logic
  lib/
    game.ts                        Server-side game transaction + prize draw
    redeem.ts                      Verify/redeem workflow
    admin-data.ts                  Dashboard and list queries
    auth.ts                        Admin JWT cookie helpers + origin guard
    format.ts, prizes.ts, brand.ts
scripts/
  local-mysql.ts                   Ephemeral MySQL for local dev
  seed.ts                          Seed entry point
  smoke-test.ts                    End-to-end API smoke test
```

---

## How the spin works

1. Customer enters a 10-digit mobile number and accepts the rules.
2. Browser sends `POST /api/spin` with `{ mobile, acceptedRules: true }` only.
3. The server locks the customer row, checks for an existing spin, and returns it if found.
4. If there is no spin, the server picks a prize using the active weights and creates the spin.
5. A winning prize creates a unique coupon with an expiry date; “Better Luck Next Time” creates no coupon.
6. The browser receives the result and animates the wheel to the matching segment. The wheel never decides the prize.
7. Staff verify the code on the Rewards page. Redemption marks the coupon as redeemed; an expired coupon is marked expired and cannot be used.

---

## Brand details

- **Name:** Aafiya Snacks
- **Tagline:** Fresh & Tasty
- **Location:** Sayalgudi Main Bazaar, Inside Flower Market
- **Phone:** +91 84280 91003
- **Instagram:** @aafiyasnacks
