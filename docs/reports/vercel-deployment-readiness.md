# Vercel Deployment Readiness Report

Generated: 2026-05-22

## 1. Current build status

| Check | Result | Notes |
|-------|--------|-------|
| `npm run lint` | **PASS** | ESLint — no errors |
| `npm run typecheck` | **PASS** | `tsc --noEmit` — no errors |
| `npm run build` | **PASS** | Next.js 16.2.6 production build succeeded |

**Build warning (non-blocking):** Next.js 16 deprecates the `middleware` file convention in favor of `proxy`. Current Clerk middleware still works; no change required for initial deploy.

**First build attempt note:** If `next build` reports "Another next build process is already running", wait for the other process or retry — not a code issue.

---

## 2. Files changed (deployment readiness pass)

| File | Change |
|------|--------|
| `social-copilot/src/lib/app-url.ts` | **Created** — shared `getAppUrl()`; requires `NEXT_PUBLIC_APP_URL` in production, falls back to `http://localhost:3000` in dev |
| `social-copilot/src/lib/auth-config.ts` | **Updated** — `AUTH_BYPASS=true` ignored in production unless `AUTH_BYPASS_ALLOW_PRODUCTION=true` |
| `social-copilot/src/lib/oauth/twitter.ts` | **Updated** — redirect URI uses `getAppUrl()` |
| `social-copilot/src/lib/oauth/youtube.ts` | **Updated** — redirect URI uses `getAppUrl()` |
| `social-copilot/src/app/api/oauth/twitter/route.ts` | **Updated** — error redirects use `getAppUrl()` |
| `social-copilot/src/app/api/oauth/twitter/callback/route.ts` | **Updated** — redirects use `getAppUrl()` |
| `social-copilot/src/app/api/oauth/youtube/route.ts` | **Updated** — error redirects use `getAppUrl()` |
| `social-copilot/src/app/api/oauth/youtube/callback/route.ts` | **Updated** — redirects use `getAppUrl()` |
| `social-copilot/.env.example` | **Updated** — complete production env var list |
| `docs/reports/vercel-deployment-readiness.md` | **Created** — this file |

---

## 3. Required Vercel environment variables

Set in **Vercel → Project → Settings → Environment Variables**.

### Required for a working production app

| Variable | Required at deploy? | Notes |
|----------|---------------------|-------|
| `NEXT_PUBLIC_APP_URL` | **Yes** | Set after first deploy to your Vercel URL (no trailing slash) |
| `AUTH_BYPASS` | **Yes** | Must be `false` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | **Yes** | Clerk production or test keys |
| `CLERK_SECRET_KEY` | **Yes** | Clerk secret |
| `DATABASE_URL` | **Yes** | Neon PostgreSQL connection string |

### Required for OAuth / publishing (add after deploy URL is known)

| Variable | Notes |
|----------|-------|
| `TWITTER_CLIENT_ID` | X Developer Console OAuth 2.0 |
| `TWITTER_CLIENT_SECRET` | X Developer Console |
| `GOOGLE_CLIENT_ID` | YouTube OAuth |
| `GOOGLE_CLIENT_SECRET` | YouTube OAuth |
| `CLERK_WEBHOOK_SECRET` | Clerk webhook signing secret |

### Required for full feature set

| Variable | Notes |
|----------|-------|
| `GEMINI_API_KEY` | AI caption generation |
| `IMAGEKIT_PUBLIC_KEY` | Media upload |
| `IMAGEKIT_PRIVATE_KEY` | Media upload |
| `IMAGEKIT_URL_ENDPOINT` | e.g. `https://ik.imagekit.io/your_id` |
| `INNGEST_EVENT_KEY` | From Inngest Cloud |
| `INNGEST_SIGNING_KEY` | From Inngest Cloud |

### Optional

| Variable | Notes |
|----------|-------|
| `PLUNK_API_KEY` | Email notifications |
| `INNGEST_DEV` | **Do not set in Vercel production** — local dev only |

### Clerk URL vars (defaults work if unset)

- `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard`

---

## 4. Vercel project root recommendation

| Setting | Value |
|---------|-------|
| **Root Directory** | `social-copilot` |
| **Framework Preset** | Next.js (auto-detected) |
| **Build Command** | `npm run build` (default) |
| **Output Directory** | `.next` (default — do not override) |
| **Install Command** | `npm install` (default) |
| **Node.js Version** | 20.x recommended |

**Important:** The workspace root (`Socail AI Bot/`) is a thin wrapper that delegates scripts via `--prefix social-copilot`. Vercel must point at **`social-copilot/`** as the project root, not the monorepo root.

**Dependency note:** Root `package.json` contains a few packages (`framer-motion`, `inngest`, etc.) that are duplicates of `social-copilot/package.json`. These are not used when Vercel root is `social-copilot`. No action needed for deploy.

---

## 5. Post-deploy setup checklist

After Vercel gives you a production URL (e.g. `https://social-copilot-abc123.vercel.app`):

- [ ] Set `NEXT_PUBLIC_APP_URL=https://your-vercel-url.vercel.app` in Vercel env vars
- [ ] Redeploy (env change requires redeploy for `NEXT_PUBLIC_*` vars)
- [ ] Set `AUTH_BYPASS=false` in Vercel
- [ ] Add `DATABASE_URL` (Neon) if not already set
- [ ] Run `npm run db:push` locally against production `DATABASE_URL` to create tables
- [ ] Add Clerk keys; configure Clerk allowed origins for your Vercel domain
- [ ] Add Clerk webhook (see section 7)
- [ ] Add X/Twitter callback URL (see section 6)
- [ ] Add Google OAuth redirect URI for YouTube
- [ ] Connect Inngest Cloud to `/api/inngest` (see section 8)
- [ ] Add remaining keys (Gemini, ImageKit) when ready to test those features
- [ ] Sign in via Clerk → connect Twitter → compose → publish smoke test

---

## 6. X / Twitter callback URL (after deployment)

In **X Developer Console → User authentication settings → OAuth 2.0**:

| Field | Value |
|-------|-------|
| **Callback URL** | `https://your-vercel-url.vercel.app/api/oauth/twitter/callback` |
| **Website URL** | `https://your-vercel-url.vercel.app` |
| **Type** | Web App, Confidential client |
| **Scopes** | `tweet.read`, `tweet.write`, `users.read`, `offline.access` |

Replace `your-vercel-url.vercel.app` with your actual Vercel domain. Must match `NEXT_PUBLIC_APP_URL` exactly (no trailing slash on base URL).

---

## 7. Clerk webhook URL (after deployment)

In **Clerk Dashboard → Webhooks → Add endpoint**:

| Field | Value |
|-------|-------|
| **Endpoint URL** | `https://your-vercel-url.vercel.app/api/webhooks/clerk` |
| **Events** | `user.created`, `user.updated`, `user.deleted`, subscription events as configured |

Copy the **Signing Secret** into Vercel as `CLERK_WEBHOOK_SECRET`.

---

## 8. Inngest Cloud setup notes

1. Create an app in [Inngest Cloud](https://www.inngest.com/)
2. Set **App URL** / sync URL to: `https://your-vercel-url.vercel.app/api/inngest`
3. Copy **Event Key** → `INNGEST_EVENT_KEY` in Vercel
4. Copy **Signing Key** → `INNGEST_SIGNING_KEY` in Vercel
5. Do **not** set `INNGEST_DEV` in Vercel production
6. Registered functions: `publish-post`, `comment-monitor` (cron every 15 min)

Scheduled publishing and auto-reply monitoring require Inngest to be connected.

---

## 9. Known blockers remaining after deployment

| Blocker | Impact | Resolution |
|---------|--------|------------|
| `DATABASE_URL` empty locally | OAuth callback fails when saving accounts | Add Neon URL; run `npm run db:push` from `social-copilot/` |
| External keys incomplete | AI, uploads, email won't work | Add keys in Vercel as you test each feature |
| X Basic API tier | Posting to X may fail on free tier | Upgrade X API to Basic (~$100/mo) for write access |
| Token refresh not implemented | Long-lived X sessions may expire | Future enhancement — reconnect account if publish fails |
| LinkedIn, Instagram, TikTok, Facebook | Placeholder only | Not in current scope |
| First deploy without `DATABASE_URL` | App builds but DB routes fail at runtime | **Deploy first** to get URL, then add `DATABASE_URL` + `db:push` before testing features |

---

## Project structure verification

| Item | Status |
|------|--------|
| App folder | `social-copilot/` ✓ |
| Next.js app `package.json` | `social-copilot/package.json` ✓ |
| Build script | `next build` ✓ |
| Next config | `social-copilot/next.config.ts` ✓ |
| TypeScript config | `social-copilot/tsconfig.json` ✓ |
| Drizzle schema | `social-copilot/src/db/schema.ts` ✓ |
| DB push command | `npm run db:push` (uses `drizzle-kit push`) ✓ |
| Migration folder | `drizzle/` configured but empty — project uses **push**, not migrate ✓ |
| OAuth callbacks | Derived from `NEXT_PUBLIC_APP_URL` ✓ |
| Hardcoded production URLs | None in source ✓ |

---

## Auth bypass safety

**Before:** `AUTH_BYPASS=true` enabled bypass whenever set — risky if accidentally set in Vercel.

**After:** Bypass only works when:
- `AUTH_BYPASS=true`, **and**
- `NODE_ENV !== "production"` (local dev)

In production, bypass requires an explicit second flag: `AUTH_BYPASS_ALLOW_PRODUCTION=true` (never set this in Vercel).

**Vercel production:** Set `AUTH_BYPASS=false`.

---

## URL derivation reference

All external URLs are built from `NEXT_PUBLIC_APP_URL`:

| Purpose | Path |
|---------|------|
| Twitter/X OAuth callback | `/api/oauth/twitter/callback` |
| YouTube OAuth callback | `/api/oauth/youtube/callback` |
| Clerk webhook | `/api/webhooks/clerk` |
| Inngest serve endpoint | `/api/inngest` |

No Vercel URL is hard-coded in source.
