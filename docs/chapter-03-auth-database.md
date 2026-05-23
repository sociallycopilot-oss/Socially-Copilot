# Chapter 3 — Authentication & Database

**Reference:** `Reference Chapters/Chapter 3.txt`  
**Depends on:** Chapters 1–2  
**Produces:** Working sign-in/sign-up, route protection, PostgreSQL database, and user sync via webhook

---

## Goal

Add real **identity** and **persistence** to the shell. After this chapter, unauthenticated users are blocked from `/dashboard/*`, signed-in users see their name, and every sign-up creates a row in your database.

---

## What gets built

### Dependencies to install

```bash
npm install @clerk/nextjs svix
npm install drizzle-orm @neondatabase/serverless
npm install -D drizzle-kit dotenv
```

### New files

| File | Purpose |
|------|---------|
| `src/app/layout.tsx` | Wrap children with `<ClerkProvider>` |
| `src/middleware.ts` | Protect `/dashboard/*`; allow `/sign-in`, `/sign-up`, `/api/webhooks/*` |
| `src/app/sign-in/[[...sign-in]]/page.tsx` | Clerk `<SignIn />` component |
| `src/app/sign-up/[[...sign-up]]/page.tsx` | Clerk `<SignUp />` component |
| `src/db/schema.ts` | Drizzle `users` table |
| `src/db/index.ts` | Drizzle client (`neon()` driver) |
| `drizzle.config.ts` | Points to `DATABASE_URL` |
| `src/app/api/webhooks/clerk/route.ts` | `POST` handler: verify Svix signature, upsert/delete user |
| `.env.example` | Template for all required keys |

### Database schema (`users`)

```sql
CREATE TABLE users (
  id            TEXT PRIMARY KEY,       -- Clerk user ID
  email         TEXT NOT NULL,
  first_name    TEXT,
  last_name     TEXT,
  image_url     TEXT,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);
```

### Middleware behavior

```
Request → clerkMiddleware
  ├─ /sign-in, /sign-up, /api/webhooks/*  → pass through (public)
  └─ everything else (/dashboard/*)       → auth.protect() → redirect to sign-in if no session
```

---

## Current repo status

**✅ Code is in place.** Developer must configure external services and `.env.local` to activate.

Files present: `middleware.ts`, sign-in/sign-up pages, `db/schema.ts`, `db/index.ts`, `drizzle.config.ts`, webhook route, `.env.example`.

---

## External setup required (manual steps)

### 1. Clerk

1. Go to [clerk.com](https://clerk.com) → create application → copy **Publishable Key** and **Secret Key**.
2. Under **Configuration → Webhooks** → Add endpoint:
   - URL: `https://<your-public-url>/api/webhooks/clerk`
   - Events: `user.created`, `user.updated`, `user.deleted`
   - Copy the **Signing Secret** → `CLERK_WEBHOOK_SECRET`
3. For local dev, run `ngrok http 3000` and use the ngrok URL.
4. If using ngrok, add domain to `NGROK_DOMAIN` in `.env.local` (auto-added to `allowedDevOrigins` in `next.config.ts`).

### 2. Neon

1. Go to [neon.tech](https://neon.tech) → create project → create database "social-copilot".
2. Copy connection string → `DATABASE_URL`.
3. Run `npm run db:push` to create the `users` table.

### 3. Environment

Create `social-copilot/.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

DATABASE_URL=postgresql://...

# Optional: for ngrok webhook testing
# NGROK_DOMAIN=your-sub.ngrok-free.app
```

---

## Implementation tasks

1. Install dependencies (see above).
2. Add `<ClerkProvider>` wrapping children in `src/app/layout.tsx` with sign-in/up URL props.
3. Create `src/middleware.ts` with `clerkMiddleware` — public routes: `/sign-in(.*)`, `/sign-up(.*)`, `/api/webhooks(.*)`.
4. Create catch-all sign-in page: `src/app/sign-in/[[...sign-in]]/page.tsx` rendering `<SignIn />`.
5. Create catch-all sign-up page: `src/app/sign-up/[[...sign-up]]/page.tsx` rendering `<SignUp />`.
6. Create `src/db/schema.ts` with `users` table (see schema above).
7. Create `src/db/index.ts` — initialize `neon(DATABASE_URL)` and export Drizzle instance.
8. Create `drizzle.config.ts` — schema path, Neon driver, `DATABASE_URL` from env.
9. Create `src/app/api/webhooks/clerk/route.ts`:
   - Verify Svix signature using `CLERK_WEBHOOK_SECRET`.
   - On `user.created` / `user.updated`: upsert into `users`.
   - On `user.deleted`: delete from `users`.
10. Add npm scripts: `db:push`, `db:generate`, `db:migrate`, `db:studio`.
11. Update sidebar "Manage Account" to use Clerk `<UserButton />`.
12. Create `.env.example` with all keys (no values).
13. Run `npm run db:push` and verify tables in `npm run db:studio`.

---

## Known gaps in reference

- **Drizzle sometimes reads `.env` instead of `.env.local`** — the video mentions this bug. If `db:push` fails with "connection URL required," ensure `DATABASE_URL` is also in `.env` or that `drizzle.config.ts` uses `dotenv/config`.
- The video creates the webhook endpoint but **doesn't show the full Svix verification code** — make sure your route actually calls `new Webhook(secret).verify(body, headers)`.
- The video's Traycer.ai planning tool is optional — these docs replace it for Cursor workflows.
- After this chapter, `/` still redirects to `/dashboard` (which now requires auth). This is fine until Chapter 5 adds a public landing page.

---

## Acceptance criteria

- [ ] `/sign-in` renders Clerk sign-in UI
- [ ] `/sign-up` renders Clerk sign-up UI
- [ ] Unauthenticated visit to `/dashboard` redirects to `/sign-in`
- [ ] After sign-in, user lands on `/dashboard`
- [ ] New user appears in `users` table (check via `npm run db:studio`)
- [ ] Updating Clerk profile triggers `user.updated` webhook → DB row updates
- [ ] `npm run lint` passes
- [ ] `npm run build` passes

---

## Package.json scripts after this chapter

```json
{
  "dev": "next dev --turbopack",
  "build": "next build",
  "lint": "eslint",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:push": "drizzle-kit push",
  "db:studio": "drizzle-kit studio"
}
```

---

**Next → [Chapter 4: Dashboard Layout Update](./chapter-04-dashboard-layout.md)**
