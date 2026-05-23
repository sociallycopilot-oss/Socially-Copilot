# Social Copilot — Phase-Driven Build Plan

> **How to use this document:** Work through each phase in order. Within each phase, implement chapters one at a time. After each chapter, run the chapter test. After each phase, run the phase gate test. **Do not advance until the gate passes.** Give Cursor this instruction with every chapter:
>
> *"Read @chapter-XX-name.md fully before coding. Follow the existing project structure. Do not create duplicate files or alternate workflows. Reuse existing components and helpers. Implement only this chapter. Run lint and build. Stop and report files changed, verification results, and any unresolved issues."*

---

## Phase overview

```
┌─────────────────────────────────────────────────────────────┐
│  PHASE 1: Foundation                                        │
│  Chapters 2 → 1 → 3 → 4                                    │
│  Result: Working app shell with auth + DB                   │
│  Human work: Clerk account, Neon account, env keys          │
│  ⏱ Estimated: 1–2 sessions                                  │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 1 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 2: Public Face                                       │
│  Chapter 5                                                  │
│  Result: Landing page + auth-conditional nav                │
│  Human work: None (uses existing Clerk)                     │
│  ⏱ Estimated: 1 session                                     │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 2 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 3: Core Platform                                     │
│  Chapters 6 → 7 → 8                                        │
│  Result: Connect Twitter, compose posts, publish/schedule   │
│  Human work: X Developer account, Gemini key, ImageKit      │
│              account, Inngest setup                         │
│  ⏱ Estimated: 2–3 sessions                                  │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 3 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 4: Content Management                                │
│  Chapters 9 → 10                                            │
│  Result: Calendar views, post list, polished UI             │
│  Human work: None                                           │
│  ⏱ Estimated: 1–2 sessions                                  │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 4 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 5: Premium Features                                  │
│  Chapters 11 → 12 → 13                                     │
│  Result: Image AI, auto-reply, billing/subscriptions        │
│  Human work: Clerk Billing setup, webhook events            │
│  ⏱ Estimated: 2–3 sessions                                  │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 5 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 6: Polish & Expand                                   │
│  Chapters 14 → 15 → 16 → 17                                │
│  Result: Real analytics, settings, QA pass, YouTube         │
│  Human work: GCP account for YouTube, Plunk (optional)      │
│  ⏱ Estimated: 2–3 sessions                                  │
├─────────────────────────────────────────────────────────────┤
│  ★ PHASE 6 GATE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│  PHASE 7: Ship It                                           │
│  Chapter 18                                                 │
│  Result: Live on Vercel + Inngest Cloud                     │
│  Human work: Vercel account, Inngest Cloud, URL updates     │
│  ⏱ Estimated: 1 session                                     │
├─────────────────────────────────────────────────────────────┤
│  ★ FINAL GATE TEST                                          │
└─────────────────────────────────────────────────────────────┘
```

---

---

## PHASE 1: Foundation

**Goal:** A working authenticated dashboard shell with database, theme toggle, and Clerk user sync.

### Before you start (human setup)

- [ ] Create a [Clerk](https://clerk.com) account and application
- [ ] Create a [Neon](https://neon.tech) account and database
- [ ] Copy API keys into `social-copilot/.env.local` (see chapter-03 for the full list)
- [ ] (Optional) Install [ngrok](https://ngrok.com) for local webhook testing

### Chapter sequence

#### [1] Chapter 2 — Project Setup
```
Prompt to Cursor:
"Implement @chapter-02-project-setup.md only. Create the Next.js project,
install all shadcn components, set Outfit font. Stop and report."
```

**Chapter test:**
- [ ] `npm run dev` serves app on localhost
- [ ] `src/components/ui/` has 40+ files
- [ ] Outfit font visible in browser
- [ ] `npm run lint` passes

---

#### [2] Chapter 1 — Dashboard Shell
```
Prompt to Cursor:
"Implement @chapter-01-dashboard-shell.md only. Build the dashboard layout,
sidebar, header, and all placeholder pages. Reuse existing shadcn components.
Do not install any backend dependencies. Stop and report."
```

**Chapter test:**
- [ ] All 8 routes render (`/dashboard`, `/dashboard/calendar`, etc.)
- [ ] Sidebar highlights active route
- [ ] Mobile hamburger menu works
- [ ] `/` redirects to `/dashboard`
- [ ] `npm run build` passes (all static)

---

#### [3] Chapter 3 — Auth & Database
```
Prompt to Cursor:
"Implement @chapter-03-auth-database.md only. Add Clerk auth, Drizzle + Neon,
sign-in/sign-up routes, middleware, and the Clerk webhook. Stop and report."
```

**Pause — human action required:**
- [ ] Fill `.env.local` with Clerk keys + Neon `DATABASE_URL`
- [ ] Run `npm run db:push` to create `users` table
- [ ] Set up Clerk webhook endpoint (use ngrok URL if local)
- [ ] Subscribe to `user.created`, `user.updated`, `user.deleted` events

**Chapter test:**
- [ ] `/sign-in` renders Clerk UI
- [ ] Unauthenticated `/dashboard` redirects to sign-in
- [ ] After sign-in, `/dashboard` loads
- [ ] User row appears in `npm run db:studio`
- [ ] `npm run build` passes

---

#### [4] Chapter 4 — Dashboard Layout Update
```
Prompt to Cursor:
"Implement @chapter-04-dashboard-layout.md only. Wire the theme toggle using
next-themes. Add ThemeProvider, update the header toggle button, verify dark
mode variables exist. Stop and report."
```

**Chapter test:**
- [ ] Theme toggle switches light ↔ dark
- [ ] Preference persists on refresh
- [ ] No hydration warnings in console
- [ ] `npm run build` passes

---

### ★ PHASE 1 GATE TEST

Run all of these. **Every item must pass before moving to Phase 2.**

```bash
cd social-copilot
npm run lint
npm run build
npm run db:push    # should say "nothing to push" or succeed
```

| # | Test | Pass? |
|---|------|-------|
| 1 | App starts with `npm run dev` | ☐ |
| 2 | Landing page redirects to `/dashboard` (will change in Phase 2) | ☐ |
| 3 | Unauthenticated user is redirected to `/sign-in` | ☐ |
| 4 | Sign-in works → user lands on `/dashboard` | ☐ |
| 5 | User row exists in Neon database | ☐ |
| 6 | All 8 sidebar routes load without errors | ☐ |
| 7 | Theme toggle works (light ↔ dark) | ☐ |
| 8 | Mobile sidebar overlay opens/closes | ☐ |
| 9 | `npm run lint` — zero errors | ☐ |
| 10 | `npm run build` — zero errors | ☐ |
| 11 | No console errors in browser dev tools | ☐ |

**Phase 1 complete. Commit your code.**

```bash
git add -A && git commit -m "Phase 1: Foundation — auth, database, dashboard shell, theme toggle"
```

---

---

## PHASE 2: Public Face

**Goal:** A marketing landing page that unauthenticated visitors see at `/`.

### Chapter sequence

#### [5] Chapter 5 — Landing Page
```
Prompt to Cursor:
"Implement @chapter-05-landing-page.md only. Build a public landing page at /.
Remove the redirect from next.config.ts. Add / to public routes in middleware.
Include hero, features, pricing preview, footer, and auth-conditional navbar
button. Stop and report."
```

**Chapter test:**
- [ ] `/` shows landing page (not a redirect)
- [ ] Hero, features, pricing, footer render
- [ ] "Sign In" button visible when not logged in
- [ ] After sign-in, button changes to "Dashboard"
- [ ] Responsive on mobile
- [ ] `npm run build` passes

---

### ★ PHASE 2 GATE TEST

| # | Test | Pass? |
|---|------|-------|
| 1 | Anonymous user sees landing page at `/` | ☐ |
| 2 | Clicking "Sign In" navigates to Clerk sign-in | ☐ |
| 3 | Signed-in user sees "Dashboard" button → goes to `/dashboard` | ☐ |
| 4 | Landing page looks good in light AND dark mode | ☐ |
| 5 | Mobile responsive layout works | ☐ |
| 6 | `npm run build` — zero errors | ☐ |

**Phase 2 complete. Commit.**

```bash
git add -A && git commit -m "Phase 2: Landing page with auth-conditional nav"
```

---

---

## PHASE 3: Core Platform

**Goal:** Users can connect Twitter, compose posts with AI captions and media, and publish or schedule them.

This is the biggest phase. Take it slow — one chapter at a time.

### Before you start (human setup)

- [ ] Create an [X Developer](https://developer.x.com) account and app (need at least Basic tier for posting — $100/mo)
- [ ] Create a [Google AI Studio](https://ai.google.dev/aistudio) API key (free)
- [ ] Create an [ImageKit](https://imagekit.io) account (free)
- [ ] Install Inngest CLI: `npm install -g inngest-cli` (or use `npx`)
- [ ] Add all new env vars to `.env.local` (see chapters 6, 7, 8)

### Chapter sequence

#### [6] Chapter 6 — Social Accounts (X/Twitter)
```
Prompt to Cursor:
"Implement @chapter-06-social-accounts.md only. Add the social_accounts table
(Drizzle schema), Twitter OAuth helper, API routes, and update the accounts
page to show real connection status. Use real Twitter API data, not mocks.
Stop and report."
```

**Pause — human action required:**
- [ ] Configure X Developer app: callback URL, permissions
- [ ] Add `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET`, `NEXT_PUBLIC_APP_URL` to `.env.local`
- [ ] Run `npm run db:push` to create `social_accounts` table
- [ ] Test: click Connect → authorize on Twitter → verify connection

**Chapter test:**
- [ ] Accounts page shows platform cards
- [ ] Twitter Connect → OAuth flow → redirected back → "Connected" with real profile
- [ ] `social_accounts` row has real name, avatar, tokens
- [ ] Disconnect removes the row
- [ ] `npm run build` passes

---

#### [7] Chapter 7 — Compose Post
```
Prompt to Cursor:
"Implement @chapter-07-compose-post.md only. Add posts, post_targets, media
tables (Drizzle schema). Create Gemini caption helper, ImageKit upload helper,
Inngest client/function skeleton, and the full compose page. Support loading
existing posts via ?postId= query param for editing. Stop and report."
```

**Pause — human action required:**
- [ ] Add `GEMINI_API_KEY`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` to `.env.local`
- [ ] Run `npm run db:push` to create new tables
- [ ] Add `ik.imagekit.io` to `images.domains` in `next.config.ts` (if Agent didn't)

**Chapter test:**
- [ ] Compose page shows connected platforms as selectable
- [ ] AI "Generate" button returns a caption from Gemini
- [ ] Image upload → preview thumbnail → stored in ImageKit
- [ ] "Save Draft" creates post in DB (check via `db:studio`)
- [ ] `npm run build` passes

---

#### [8] Chapter 8 — Schedule & Publish
```
Prompt to Cursor:
"Implement @chapter-08-schedule-posts.md only. Wire the Inngest publish-post
function with real Twitter API posting. Wire Post Now and Schedule Post buttons
to send Inngest events. Stop and report."
```

**Pause — human action required:**
- [ ] Add `INNGEST_DEV=1` to `.env.local`
- [ ] Start Inngest dev server: `npx inngest-cli@latest dev`
- [ ] Verify Inngest UI at `localhost:8288` shows "synced"

**Chapter test:**
- [ ] Inngest dev UI lists `publish-post` function
- [ ] "Post Now" → tweet appears on your Twitter account
- [ ] Post status changes to `published` in database
- [ ] "Schedule Post" → Inngest shows sleeping function
- [ ] `npm run build` passes

---

### ★ PHASE 3 GATE TEST

This is the most critical gate. The core product loop must work end-to-end.

```bash
npm run lint
npm run build
npm run db:push
```

| # | Test | Pass? |
|---|------|-------|
| 1 | Connect Twitter account via OAuth | ☐ |
| 2 | Connected account shows real profile name + avatar | ☐ |
| 3 | Compose page shows connected Twitter as selectable | ☐ |
| 4 | AI caption generation works (Gemini) | ☐ |
| 5 | Image upload works (ImageKit) | ☐ |
| 6 | "Save Draft" saves to database | ☐ |
| 7 | "Post Now" publishes tweet to Twitter | ☐ |
| 8 | "Schedule Post" creates scheduled post with correct time | ☐ |
| 9 | Scheduled post publishes at the right time (test with 2-min delay) | ☐ |
| 10 | Inngest dev UI shows all function executions | ☐ |
| 11 | Database has correct post + post_target + media rows | ☐ |
| 12 | Disconnect Twitter works | ☐ |
| 13 | `npm run lint` — zero errors | ☐ |
| 14 | `npm run build` — zero errors | ☐ |

**Phase 3 complete. This is a major milestone — the product works. Commit.**

```bash
git add -A && git commit -m "Phase 3: Twitter OAuth, compose, AI captions, media upload, publish/schedule via Inngest"
```

---

---

## PHASE 4: Content Management

**Goal:** Visual calendar, post list, and polished UI across the app.

### Chapter sequence

#### [9] Chapter 9 — Calendar & Post List
```
Prompt to Cursor:
"Implement @chapter-09-calendar.md only. Build a real calendar with month/week/day
views showing posts from the database. Add a post list tab with status filters.
Add a detail drawer on post click. Add drag-and-drop rescheduling for
scheduled posts. Stop and report."
```

**Chapter test:**
- [ ] Calendar shows posts on correct dates
- [ ] Month/week/day switching works
- [ ] Click post → detail drawer opens
- [ ] Drag scheduled post to new date → DB updates
- [ ] Post list tab shows all posts with filters
- [ ] `npm run build` passes

---

#### [10] Chapter 10 — UI Enhancements
```
Prompt to Cursor:
"Implement @chapter-10-ui-enhancements.md only. Polish the calendar and compose
pages for a premium SaaS look. Improve spacing, typography, platform color
coding, responsive layout. Do not change any logic or break any functionality.
Stop and report."
```

**Chapter test:**
- [ ] Calendar looks polished (proper colors, spacing, chips)
- [ ] Compose page has clean two-column layout
- [ ] All Phase 3 functionality still works (re-test core flow)
- [ ] `npm run build` passes

---

### ★ PHASE 4 GATE TEST

| # | Test | Pass? |
|---|------|-------|
| 1 | Calendar month view shows posts on correct days | ☐ |
| 2 | Week and day views show posts in time slots | ☐ |
| 3 | Post detail drawer opens with full info | ☐ |
| 4 | Drag-and-drop reschedule works | ☐ |
| 5 | Post list tab filters by status (all/draft/scheduled/published/failed) | ☐ |
| 6 | UI looks premium — no rough edges, good responsive behavior | ☐ |
| 7 | Compose → publish → appears on calendar (full loop) | ☐ |
| 8 | `npm run build` — zero errors | ☐ |

**Phase 4 complete. Commit.**

```bash
git add -A && git commit -m "Phase 4: Content calendar, post list, UI polish"
```

---

---

## PHASE 5: Premium Features

**Goal:** Image AI editing, auto-reply system, and paid subscription plans.

### Before you start (human setup)

- [ ] Enable Clerk Billing in Clerk dashboard
- [ ] Create Free and Pro plans with features and pricing
- [ ] Add `subscription.*` events to your Clerk webhook
- [ ] (Optional) Create [Plunk](https://useplunk.com) account for email

### Chapter sequence

#### [11] Chapter 11 — ImageKit AI Transforms
```
Prompt to Cursor:
"Implement @chapter-11-imagekit-transforms.md only. Add an image editor dialog
to the compose page. When user clicks edit on an uploaded image, show a dialog
with transformation options (remove background, retouch, upscale, resize).
Apply transforms via ImageKit URL parameters. Stop and report."
```

**Chapter test:**
- [ ] Edit icon appears on uploaded images
- [ ] Dialog opens with transform options
- [ ] Selecting a transform updates preview in real-time
- [ ] "Apply & Save" updates the image in the compose form
- [ ] `npm run build` passes

---

#### [12] Chapter 12 — Auto-Reply
```
Prompt to Cursor:
"Implement @chapter-12-auto-reply.md only. Add auto_reply_rules and
subscriptions tables. Build the auto-reply page with premium gating, rule
CRUD, and the Inngest comment-monitor cron function. For testing, I will
manually seed a subscription row. Stop and report."
```

**Pause — human action required:**
- [ ] Run `npm run db:push` for new tables
- [ ] Manually insert a `subscriptions` row via `db:studio` with your user ID and `plan: 'pro'` for testing
- [ ] Verify Inngest dev UI shows `comment-monitor` function

**Chapter test:**
- [ ] Without pro subscription → upgrade prompt shown
- [ ] With pro subscription → can create keyword rules
- [ ] Rules list shows all rules with toggle/edit/delete
- [ ] Inngest shows comment-monitor cron running
- [ ] `npm run build` passes

---

#### [13] Chapter 13 — Billing & Subscriptions
```
Prompt to Cursor:
"Implement @chapter-13-billing.md only. Build the billing page with current
plan display, Clerk PricingTable component, and plan enforcement across the
app. Update the webhook handler for subscription events. Stop and report."
```

**Pause — human action required:**
- [ ] Configure Clerk Billing plans in dashboard (if not done)
- [ ] Add subscription webhook events to Clerk endpoint
- [ ] Delete the manually seeded subscription row from Phase 5 / Ch 12
- [ ] Test checkout flow with Clerk test card

**Chapter test:**
- [ ] Billing page shows current plan
- [ ] Upgrade button opens Clerk pricing table
- [ ] Test card payment → user upgrades to Pro
- [ ] Subscription webhook updates database
- [ ] Free users blocked from auto-reply
- [ ] Free users see account/post limits
- [ ] `npm run build` passes

---

### ★ PHASE 5 GATE TEST

| # | Test | Pass? |
|---|------|-------|
| 1 | Image editor dialog opens on uploaded images | ☐ |
| 2 | Remove background transform works via ImageKit | ☐ |
| 3 | Auto-reply page gated behind Pro plan | ☐ |
| 4 | Can create, edit, toggle, delete auto-reply rules | ☐ |
| 5 | Comment monitor cron runs in Inngest | ☐ |
| 6 | Billing page shows correct plan | ☐ |
| 7 | Checkout upgrades user to Pro | ☐ |
| 8 | Plan limits enforced: accounts, posts, auto-reply, AI | ☐ |
| 9 | Downgrading/canceling reverts to Free | ☐ |
| 10 | `npm run build` — zero errors | ☐ |

**Phase 5 complete. Commit.**

```bash
git add -A && git commit -m "Phase 5: ImageKit AI transforms, auto-reply system, Clerk Billing"
```

---

---

## PHASE 6: Polish & Expand

**Goal:** Real analytics, settings page, full QA, and YouTube as a second platform.

### Before you start (human setup)

- [ ] Create a [GCP](https://console.cloud.google.com) project
- [ ] Enable YouTube Data API v3
- [ ] Create OAuth credentials (consent screen, client ID, redirect URI)
- [ ] Add test users to OAuth consent screen
- [ ] (Optional) Create Plunk account, add `PLUNK_API_KEY`

### Chapter sequence

#### [14] Chapter 14 — Analytics Dashboard
```
Prompt to Cursor:
"Implement @chapter-14-analytics.md only. Replace static dashboard stats with
real Drizzle queries. Add recharts line/bar charts for engagement and platform
breakdown. Add a date range picker. Show recent posts. Stop and report."
```

**Chapter test:**
- [ ] Stat cards show real counts from database
- [ ] Charts render with real data
- [ ] Date range picker filters results
- [ ] Recent posts list is accurate
- [ ] `npm run build` passes

---

#### [15] Chapter 15 — Settings Page
```
Prompt to Cursor:
"Implement @chapter-15-settings.md only. Build settings page with Clerk
UserProfile for profile management, notification preference toggles, and
app preferences (AI tone, timezone). Add preference columns to users table.
Stop and report."
```

**Chapter test:**
- [ ] Profile section renders Clerk UserProfile
- [ ] Notification toggles save to database
- [ ] AI tone and timezone preferences save
- [ ] `npm run build` passes

---

#### [16] Chapter 16 — Full QA Walkthrough
```
No Cursor prompt needed. This is manual testing.
Open @chapter-16-app-overview.md and go through every checkbox.
Fix any issues found before proceeding.
```

**Chapter test:** The entire checklist in `chapter-16-app-overview.md`.

---

#### [17] Chapter 17 — YouTube Connect
```
Prompt to Cursor:
"Implement @chapter-17-youtube-connect.md only. Add YouTube OAuth helper,
API routes, and wire the YouTube card on the accounts page. Follow the same
pattern as the Twitter OAuth from Chapter 6. Use real Google API data.
Stop and report."
```

**Pause — human action required:**
- [ ] Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env.local`
- [ ] Configure GCP OAuth consent screen and credentials
- [ ] Test: Connect → Google consent → authorize → verify connection

**Chapter test:**
- [ ] YouTube "Connect" → Google OAuth flow
- [ ] After auth, YouTube card shows "Connected" with channel name
- [ ] `social_accounts` row has `platform: 'youtube'` with real data
- [ ] `npm run build` passes

---

### ★ PHASE 6 GATE TEST

| # | Test | Pass? |
|---|------|-------|
| 1 | Dashboard shows real analytics with charts | ☐ |
| 2 | Date range picker filters analytics | ☐ |
| 3 | Settings page saves preferences | ☐ |
| 4 | AI tone preference affects caption generation | ☐ |
| 5 | YouTube account connects successfully | ☐ |
| 6 | Chapter 16 QA checklist — all items pass | ☐ |
| 7 | Both Twitter AND YouTube show as connected | ☐ |
| 8 | `npm run build` — zero errors | ☐ |

**Phase 6 complete. Commit.**

```bash
git add -A && git commit -m "Phase 6: Real analytics, settings, YouTube OAuth, full QA pass"
```

---

---

## PHASE 7: Ship It

**Goal:** Live production deployment.

### Before you start (human setup)

- [ ] Create a [Vercel](https://vercel.com) account
- [ ] Create a [GitHub](https://github.com) repository
- [ ] Create an [Inngest](https://inngest.com) cloud account

### Chapter sequence

#### [18] Chapter 18 — Deploy
```
Follow @chapter-18-deploy.md step by step. This is mostly human work —
Cursor helps fix build errors only.
```

**Human actions (in order):**
1. [ ] `npm run build` locally — fix ALL errors
2. [ ] Push to GitHub
3. [ ] Import to Vercel, add all env vars
4. [ ] Deploy and get production URL
5. [ ] Connect Inngest Cloud to Vercel
6. [ ] Remove `INNGEST_DEV` from Vercel env vars
7. [ ] Update `NEXT_PUBLIC_APP_URL` to production domain
8. [ ] Update Twitter callback URL in X Developer Portal
9. [ ] Update YouTube redirect URI in GCP console
10. [ ] Update Clerk webhook URL to production
11. [ ] Redeploy on Vercel

---

### ★ FINAL GATE TEST

The product is live. Test everything against production.

| # | Test | Pass? |
|---|------|-------|
| 1 | Landing page loads at production URL | ☐ |
| 2 | Sign in / sign up works | ☐ |
| 3 | Dashboard loads with real data | ☐ |
| 4 | Twitter OAuth connects in production | ☐ |
| 5 | YouTube OAuth connects in production | ☐ |
| 6 | Compose + Post Now → tweet published | ☐ |
| 7 | Schedule post → publishes at correct time | ☐ |
| 8 | Calendar shows posts correctly | ☐ |
| 9 | Auto-reply rules work (pro users) | ☐ |
| 10 | Billing checkout works (Stripe test mode) | ☐ |
| 11 | Plan limits enforced | ☐ |
| 12 | Inngest Cloud shows function executions | ☐ |
| 13 | Settings save and persist | ☐ |
| 14 | Light/dark theme works | ☐ |
| 15 | Mobile responsive on all pages | ☐ |
| 16 | No console errors | ☐ |
| 17 | `INNGEST_DEV` is NOT in production env | ☐ |

**If all 17 items pass: Social Copilot is live.**

```bash
git add -A && git commit -m "Phase 7: Production deployment on Vercel + Inngest Cloud"
```

---

---

## Summary

| Phase | Chapters | What you get | Human setup needed |
|-------|----------|-------------|-------------------|
| 1 | 2 → 1 → 3 → 4 | Auth dashboard with DB + theme | Clerk, Neon accounts |
| 2 | 5 | Public landing page | None |
| 3 | 6 → 7 → 8 | Connect + compose + publish | X API, Gemini, ImageKit, Inngest |
| 4 | 9 → 10 | Calendar + UI polish | None |
| 5 | 11 → 12 → 13 | Image AI + auto-reply + billing | Clerk Billing |
| 6 | 14 → 15 → 16 → 17 | Analytics + settings + QA + YouTube | GCP, Plunk |
| 7 | 18 | Deploy to production | Vercel, GitHub, Inngest Cloud |

**Total: 7 phases, 18 chapters, 7 gate tests, ~10–15 working sessions.**

---

## Completion reports

Cursor is configured (via `.cursor/rules/testing-reports.mdc`) to produce a **structured completion report** after every chapter. The report includes:

- Files changed
- Dependencies added
- Database changes
- New env vars
- Lint + build results
- Acceptance criteria checklist
- Issues found
- Ready for next chapter? (yes/no)

**Read the report carefully before moving on.** If it says "NO — not ready," fix the issue before starting the next chapter.

### Phase gate reports

After passing a phase gate test, write a short summary in the `docs/reports/` folder:

```
docs/reports/
├── phase-1-foundation.md
├── phase-2-landing.md
├── phase-3-core.md
├── phase-4-content.md
├── phase-5-premium.md
├── phase-6-polish.md
└── phase-7-deploy.md
```

Each phase report should contain:
1. Date completed
2. All chapter completion reports (copy from Cursor output)
3. Phase gate test results (all items checked)
4. Any notes or deviations from the plan
5. Confirmation: "Phase X complete. Ready for Phase Y."

This gives you a **full audit trail** of the build.

---

## Cursor rules installed

The project has 4 cursor rules in `.cursor/rules/` that automatically enforce discipline:

| Rule file | What it enforces |
|-----------|-----------------|
| `project-discipline.mdc` | One chapter at a time, no scope creep, no duplicates, report format |
| `tech-stack.mdc` | Only approved technologies (no Firebase, no Prisma, no OpenAI, etc.) |
| `code-quality.mdc` | TypeScript strictness, naming conventions, no dead code |
| `testing-reports.mdc` | Mandatory completion report format after every chapter |

These rules are **always active** — Cursor reads them automatically on every interaction.

---

## Rules for every session

1. **One chapter at a time.** Never ask Cursor to do two chapters at once.
2. **Run lint + build after every chapter.** Fix before moving on.
3. **Run `db:push` after any schema change.** Chapters 3, 6, 7, 12, 15.
4. **Completion report after every chapter.** Review it before proceeding.
5. **Phase gate test after every phase.** Every item must pass.
6. **Phase report after every gate.** Write it in `docs/reports/`.
7. **Commit after every phase gate.** Not after every chapter — after every *phase*.
8. **Do human setup before the chapter that needs it.** Don't skip env vars.
9. **If something breaks, fix it before moving on.** Don't accumulate debt.
10. **Use the exact Cursor prompt format** from the top of this document.
