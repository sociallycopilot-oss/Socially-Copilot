# Chapter 18 — Deploy to Production

**Reference:** `Reference Chapters/Chapter 18.txt`  
**Depends on:** All previous chapters  
**Produces:** Live production deployment on Vercel with Inngest Cloud, all redirect URLs updated

---

## Goal

Ship the app to the internet. Deploy to **Vercel**, connect **Inngest Cloud** for background jobs, update all OAuth redirect URLs and webhook endpoints to point at your production domain, and verify everything works live.

---

## What gets built

No new features — this is an **ops and deployment** chapter.

### Deployment pipeline

```
Local code
  → git push to GitHub
    → Vercel auto-deploys on push
      → Inngest Cloud syncs with Vercel deployment
        → App is live at your-domain.vercel.app (or custom domain)
```

---

## Pre-deployment checklist

Before deploying, fix any issues:

### 1. Build locally

```bash
cd social-copilot
npm run build
```

Fix ALL build errors before deploying. Common issues:
- Missing type annotations
- Unused imports
- Server/client component boundary violations
- Missing environment variables at build time (public vars must be set)

### 2. Review environment variables

Every env var from Chapters 3–17 must be set in Vercel. Here's the full list:

```env
# Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Database
DATABASE_URL=

# App URL (production domain!)
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Social OAuth
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AI
GEMINI_API_KEY=

# Media
IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

# Email (optional)
PLUNK_API_KEY=

# DO NOT SET: INNGEST_DEV (remove this for production)
# Vercel + Inngest integration auto-sets: INNGEST_EVENT_KEY, INNGEST_SIGNING_KEY
```

### 3. Check for hardcoded localhost URLs

Search your codebase for `localhost:3000` or `127.0.0.1` — any hardcoded local URLs will break in production. Use `NEXT_PUBLIC_APP_URL` everywhere.

---

## Deployment steps

### Step 1: Push to GitHub

```bash
cd social-copilot
git init                           # if not already a repo
git remote add origin https://github.com/your-user/social-copilot.git
git add .
git commit -m "Initial commit"
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → Add New Project → Import your GitHub repo.
2. Vercel auto-detects Next.js. Keep default settings.
3. **Add environment variables:** paste all env vars from the list above.
4. Click **Deploy**.
5. Wait for build to succeed. If it fails, read the build log — fix and push again.

### Step 3: Get your production URL

After deployment, Vercel gives you a URL like `your-project.vercel.app`. Optionally add a custom domain in Vercel settings → Domains.

### Step 4: Connect Inngest Cloud

1. Go to [inngest.com](https://inngest.com) → sign in → click **Sync New App**.
2. Option A: Click "Sync with Vercel" → find your project → enable.
3. Option B: Manual sync → enter your app URL: `https://your-domain.vercel.app/api/inngest`.
4. If Vercel has deployment protection enabled:
   - Vercel Settings → Deployment Protection → Add bypass
   - Copy the bypass key → paste in Inngest configuration
5. Vercel integration auto-adds `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` to your env vars.
6. **Redeploy** after Inngest adds the env vars (Vercel may auto-redeploy).
7. Verify: Inngest dashboard should show your app and list your functions (`publish-post`, `comment-monitor`).

### Step 5: Remove INNGEST_DEV

In Vercel environment variables, make sure `INNGEST_DEV` is **not set**. It's only for local development.

### Step 6: Update NEXT_PUBLIC_APP_URL

Set `NEXT_PUBLIC_APP_URL` to your production domain (e.g., `https://your-domain.vercel.app`). Redeploy.

### Step 7: Update OAuth redirect URLs

Every platform that uses OAuth needs its redirect URL updated to production:

**X/Twitter Developer Portal:**
- Edit your app → User authentication settings
- Update Callback URL: `https://your-domain.vercel.app/api/oauth/twitter/callback`
- Update Website URL: `https://your-domain.vercel.app`

**Google Cloud Platform (YouTube):**
- APIs & Services → Credentials → edit your OAuth client
- Add authorized JavaScript origin: `https://your-domain.vercel.app`
- Add authorized redirect URI: `https://your-domain.vercel.app/api/oauth/youtube/callback`
- Update OAuth consent screen authorized domains

**Any other platforms** — update their callback URLs the same way.

### Step 8: Update Clerk webhook

- Clerk dashboard → Configuration → Webhooks → edit endpoint
- Update URL: `https://your-domain.vercel.app/api/webhooks/clerk`
- Verify subscribed events include user + subscription events

### Step 9: Verify production

Test every feature against production:
- [ ] Landing page loads
- [ ] Sign in/up works
- [ ] Dashboard shows data
- [ ] OAuth connects (Twitter, YouTube)
- [ ] Compose + publish a test post
- [ ] Inngest shows function execution in cloud dashboard
- [ ] Billing checkout works (Stripe test mode)
- [ ] Auto-reply cron is running

---

## Known gaps in reference

- **Build errors:** The video encounters build errors and fixes them by pasting the error into the AI agent. Do this locally (`npm run build`) before pushing to save time.
- **Inngest sync issues:** The video struggles with Inngest-Vercel integration. The key things: (1) deployment protection bypass, (2) correct API URL path (`/api/inngest`), (3) Vercel must redeploy after Inngest adds env vars.
- **Domain changes:** If you change your Vercel domain (e.g., add a custom domain), you must update ALL OAuth redirect URLs, webhook URLs, and `NEXT_PUBLIC_APP_URL`. Easy to miss.
- **Google OAuth verification:** For YouTube in production (beyond test users), Google requires app verification. This involves submitting your app for review, providing a privacy policy, and potentially a security assessment. This process can take days/weeks.
- **X/Twitter paid API:** Posting via X API requires at least the Basic tier ($100/month). The free tier only allows reading. This is a cost your users or you must absorb.
- **HTTPS requirement:** All OAuth callbacks and webhooks require HTTPS. Vercel provides this by default.
- **Neon database** stays on the same connection string — no migration needed for deployment. It's already cloud-hosted.

---

## Post-deployment tasks

After your initial deploy works:

1. **Set up monitoring** — add error tracking (Sentry, LogRocket, or Vercel Analytics).
2. **Enable Vercel Analytics** — free basic analytics in Vercel dashboard.
3. **Automatic deployments** — every `git push` to `main` triggers a new deploy.
4. **Preview deployments** — PRs get their own preview URLs on Vercel.
5. **Environment variable management** — use Vercel's env var UI for production secrets; never commit `.env.local`.
6. **Database backups** — Neon has point-in-time recovery on paid plans.
7. **Rate limiting** — consider adding rate limiting to API routes to prevent abuse.
8. **Content Security Policy** — harden headers for production.

---

## Acceptance criteria

- [ ] App is live at a public URL
- [ ] Landing page loads for anonymous visitors
- [ ] Sign in/up works in production
- [ ] OAuth flows complete successfully with production URLs
- [ ] Posts publish to connected platforms
- [ ] Inngest functions execute in Inngest Cloud (not local)
- [ ] Clerk webhooks fire and update the production database
- [ ] Billing checkout works (even in test mode)
- [ ] `INNGEST_DEV` is NOT set in production env
- [ ] All redirect/callback URLs point to production domain

---

## Congratulations

If all acceptance criteria pass, Social Copilot is live. From here you can:
- Add more platforms (Instagram, TikTok, Facebook, LinkedIn) using the Chapter 17 template
- Fetch real engagement analytics from platform APIs (Chapter 14 extension)
- Implement real email notifications via Plunk (Chapter 15 extension)
- Add team/multi-user support
- Improve the AI with better prompts and more Gemini features
- Add a blog/content section for SEO

---

**End of build guide.**
