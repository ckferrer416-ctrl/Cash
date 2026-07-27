# Cash Collection System — modernized

A Next.js rewrite of a legacy Visual FoxPro cash-collection system (internally
versioned CASHV3 → CASHV5) used by the Maritime Industry Authority (MARINA) to
record Official Receipts for regulatory fees — vessel inspections, franchising,
shipyard registration, seafarer services, and related charges across MARINA's
operating offices.

This was reverse-engineered from the original `.DBF` tables, the `.PJX`
project file, and strings extracted from the compiled `.EXE`, then confirmed
against screenshots of the running application. It is a from-scratch rewrite,
not a wrapper around the old files.

## What's real and what isn't

**Kept exactly as found:** the office list, the consolidated particulars/fee
catalog (with both current UACS account codes and the pre-UACS legacy codes),
application types, OR-booklet series numbers, the bank remittance data, and
every report title and validation message (e.g. "The user name or password is
incorrect. Please try again.") — all pulled directly from the legacy files.

**Deliberately not carried forward:** the legacy `login.dbf` table stored real
staff names and **plain-text passwords**. None of that is in this repo. The
four demo accounts below use invented names and are hashed with `scrypt`.
Sampled collection records also have invented payor names in place of the
real companies/individuals in the original data — the amounts, dates, offices,
and fee codes are real, but who paid is not.

## Demo accounts

All four sign in with the password `demo1234`.

| Username | Role |
|---|---|
| `admin` | IT Administrator (also sees the Users page) |
| `cashier1` | Cashier |
| `collector1` | Collecting Officer |
| `collector2` | Special Collecting Officer |

Change these before using this anywhere real — see "Going to production."

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Reading and adding collections both work
out of the box — new records are written to `data/db.json`.

## Deploying to Vercel

1. Push this folder to a GitHub repo.
2. Import the repo at vercel.com/new.
3. Add a `SESSION_SECRET` environment variable (Project Settings → Environment
   Variables). Generate one with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Deploy. No other configuration is needed.

**Important:** on Vercel, the deployed filesystem is read-only. Browsing,
searching, and reports all work normally because they only read
`data/db.json`. Adding a new collection will fail there with a clear error,
because writes need a real database in production — see the next section.

## Going to production (persistent writes)

`lib/store.js` is the only file that touches data storage — every page and
API route calls its functions instead of reading `data/db.json` directly.
To move to a real database:

1. Create a Postgres database (Vercel Postgres, Neon, and Supabase all work).
2. Run `schema.sql` against it — it's the same shape as `data/db.json`,
   already normalized (e.g. the old fixed `CODE100..CODE400`/`AMOUNT1..AMOUNT4`
   columns become one `collection_line_items` table).
3. Load the arrays from `data/db.json` into the matching tables.
4. Rewrite the functions in `lib/store.js` to run SQL queries instead of
   reading/writing the JSON file. Nothing outside that file needs to change.

## What changed from the original system, on purpose

- **One collection-entry form instead of four.** The legacy menu had separate
  entry screens per office context (Shipping, MDO, OSA, Training
  Center/Manning Agency). This rewrite uses a single office-aware form —
  same coverage, one workflow to maintain.
- **No more manual Reindex/Backup/Restore/Upload-to-server.** Those existed
  because each office ran its own disconnected copy of the file-based
  database and had to periodically consolidate. A shared web app removes
  the entire category of problem: everyone reads and writes the same live
  data immediately.
- **Search replaces the Inquiry menu.** "By O.R. Number" / "By Payor" / "List
  starting from…" are now one search box that matches either, as a
  substring rather than only a prefix.
- **Auth doesn't live in middleware.** Next.js 16 renamed `middleware.ts` to
  `proxy.ts` and explicitly narrowed it to routing concerns (rewrites/
  redirects) after a real vulnerability (CVE-2025-29927) showed
  middleware-based auth could be bypassed. Session checks here happen in
  the protected layout (`app/(app)/layout.js`) and independently in every
  API route — each request is checked where it's handled, not by a single
  gatekeeper file.
- **Passwords are hashed.** Node's built-in `scrypt` (no extra dependency),
  replacing the legacy system's plain-text `PASSWORD` column.

## Not rebuilt (yet)

- The Documentary Stamp Tax report (`1f` in the legacy menu) — no dedicated
  table for it turned up in the uploaded files.
- A dedicated "Authorized Collector" maintenance screen — bond number and
  validity are shown on the Users page instead, which covers the same
  information without a separate CRUD form.
- Per-office-context entry quirks from the four original entry screens
  beyond the office picker itself.

Any of these are straightforward to add on top of the existing data layer —
ask and we can build them out.

## Project layout

```
app/                 Next.js App Router pages and API routes
  (app)/              Protected pages (auth-gated layout)
  api/                 Route handlers (login, logout, collections, export)
components/           UI components
lib/
  store.js             Data access layer — swap this to move to a real DB
  auth.js, session.js  Password hashing + signed session cookies
data/db.json           Seed data (sanitized, see above)
schema.sql             Reference schema for a production database
```
