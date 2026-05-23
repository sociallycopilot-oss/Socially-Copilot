# Social Copilot — Developer Documentation

> **Read this first.** This folder is your single source of truth for building Social Copilot in Cursor. Each chapter doc maps 1-to-1 with a reference transcript in `Reference Chapters/` and tells you exactly what to build, what the current repo state is, and where the reference material has gaps you must fill.

---

## What is Social Copilot?

Social Copilot is a **multi-platform social media management SaaS**. A single dashboard where users can:

- **Authenticate** via Clerk (email, Google, social sign-on)
- **Connect social accounts** — X/Twitter, YouTube, LinkedIn, Instagram, TikTok, Facebook
- **Compose posts** with an AI caption generator (Google Gemini) and media uploads (ImageKit)
- **Schedule or publish immediately** using background jobs (Inngest)
- **View a content calendar** with month/week/day views and drag-and-drop rescheduling
- **Set up auto-reply rules** — keyword triggers or full AI-assisted replies on comments
- **Subscribe to plans** — free tier with limits, pro tier via Clerk Billing (Stripe under the hood)
- **See analytics** — post counts, engagement charts, platform breakdown
- **Manage settings** — profile, notification preferences, AI tone, timezone

---

## Architecture at a glance

```
┌──────────────────────────────────────────────────────────┐
│                      BROWSER                             │
│  Landing Page (public)  ←→  Dashboard (auth-protected)   │
└────────────────────────────┬─────────────────────────────┘
                             │ Next.js App Router
┌────────────────────────────┴─────────────────────────────┐
│                    NEXT.JS SERVER                         │
│                                                          │
│  Middleware (Clerk)     API Routes:                       │
│  ├─ protect /dashboard/*   ├─ /api/webhooks/clerk        │
│  └─ public: /, /sign-*     ├─ /api/oauth/[platform]/*   │
│                             ├─ /api/posts/*              │
│                             ├─ /api/inngest              │
│                             └─ /api/auto-reply/*         │
└──────┬──────────┬──────────┬──────────┬─────────────────┘
       │          │          │          │
  ┌────┴───┐ ┌───┴────┐ ┌──┴───┐ ┌───┴──────┐
  │ Clerk  │ │  Neon   │ │Inngest│ │ ImageKit │
  │ Auth + │ │Postgres │ │ Jobs  │ │  Media   │
  │Billing │ │(Drizzle)│ │       │ │+ AI Xform│
  └────────┘ └────────┘ └───────┘ └──────────┘
                                        │
                              ┌─────────┴──────────┐
                              │   Google Gemini AI  │
                              │  (caption generation│
                              │   + AI replies)     │
                              └────────────────────┘
```

### Tech stack

| Layer | Technology | Free tier? |
|-------|-----------|------------|
| Framework | Next.js 16 App Router, TypeScript, Tailwind v4 | Yes |
| UI | shadcn/ui (full install), lucide-react, Outfit font | Yes |
| Auth | Clerk (`@clerk/nextjs`) | Yes (50k MAU) |
| Billing | Clerk Billing (Stripe) | Yes (test mode) |
| Database | Neon serverless PostgreSQL + Drizzle ORM | Yes |
| Webhooks | Svix (Clerk webhook verification) | Included |
| AI | Google Gemini (`@google/generative-ai`) | Yes |
| Media | ImageKit (upload + URL-based AI transforms) | Yes |
| Background jobs | Inngest (publish scheduler + comment monitor) | Yes |
| Email (optional) | Plunk | Yes |
| Deploy | Vercel + Inngest Cloud | Yes (hobby) |

### Database tables (final schema)

These are added progressively across chapters. By chapter 14 you should have:

| Table | Added in | Purpose |
|-------|----------|---------|
| `users` | Ch 3 | Synced from Clerk webhooks |
| `social_accounts` | Ch 6 | OAuth tokens per platform per user |
| `posts` | Ch 7 | Post content, status (draft/scheduled/published/failed) |
| `post_targets` | Ch 7 | Which platforms a post targets |
| `media` | Ch 7 | Uploaded media linked to posts |
| `subscriptions` | Ch 12-13 | User plan (free/pro), synced via Clerk billing webhook |
| `auto_reply_rules` | Ch 12 | Keyword/AI trigger rules per account |

### Environment variables (cumulative)

```env
# --- Chapter 3: Auth & Database ---
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
DATABASE_URL=

# --- Chapter 6: Social Account OAuth ---
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=           # ngrok URL in dev, real domain in prod

# --- Chapter 7: Compose Post ---
GEMINI_API_KEY=
IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

# --- Chapter 8: Inngest ---
INNGEST_DEV=1                  # local only; remove in production

# --- Chapter 13: Billing ---
# (uses existing CLERK_SECRET_KEY; add billing webhook events in Clerk dashboard)

# --- Chapter 15: Settings / Email ---
PLUNK_API_KEY=

# --- Chapter 17: YouTube ---
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# --- Chapter 18: Deploy ---
# Vercel auto-injects INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY
# Update NEXT_PUBLIC_APP_URL to production domain
# Remove INNGEST_DEV
```

---

## Repository layout

```
Socail AI Bot/
├── docs/                        ← YOU ARE HERE — build spec for each chapter
│   ├── README.md                ← this file
│   ├── chapter-01-dashboard-shell.md
│   ├── chapter-02-project-setup.md
│   ├── chapter-03-auth-database.md
│   ├── ...
│   └── chapter-18-deploy.md
├── Reference Chapters/          ← raw video transcripts (read-only context)
│   ├── chapter1.txt ... Chapter 18.txt
├── social-copilot/              ← the Next.js application
│   ├── src/
│   │   ├── app/                 ← routes and layouts
│   │   ├── components/          ← dashboard + ui components
│   │   ├── db/                  ← Drizzle schema + client
│   │   ├── lib/                 ← helpers (nav, oauth, inngest, etc.)
│   │   └── middleware.ts        ← Clerk route protection
│   ├── .env.example
│   ├── drizzle.config.ts
│   ├── next.config.ts
│   └── package.json
└── package.json                 ← workspace root (delegates to social-copilot/)
```

---

## Chapter index

| # | Doc file | What it builds | Key services |
|---|----------|---------------|--------------|
| 1 | [chapter-01-dashboard-shell.md](./chapter-01-dashboard-shell.md) | UI shell, routes, placeholder pages | — |
| 2 | [chapter-02-project-setup.md](./chapter-02-project-setup.md) | create-next-app, shadcn/ui, Outfit font | — |
| 3 | [chapter-03-auth-database.md](./chapter-03-auth-database.md) | Clerk auth, Neon DB, Drizzle, webhook | Clerk, Neon |
| 4 | [chapter-04-dashboard-layout.md](./chapter-04-dashboard-layout.md) | Theme toggle, sidebar CTA polish | — |
| 5 | [chapter-05-landing-page.md](./chapter-05-landing-page.md) | Public marketing landing page | — |
| 6 | [chapter-06-social-accounts.md](./chapter-06-social-accounts.md) | OAuth connections (X/Twitter first) | X API |
| 7 | [chapter-07-compose-post.md](./chapter-07-compose-post.md) | Post editor, AI captions, media upload | Gemini, ImageKit |
| 8 | [chapter-08-schedule-posts.md](./chapter-08-schedule-posts.md) | Inngest publish flow, immediate + scheduled | Inngest |
| 9 | [chapter-09-calendar.md](./chapter-09-calendar.md) | Content calendar, post list, detail drawer | — |
| 10 | [chapter-10-ui-enhancements.md](./chapter-10-ui-enhancements.md) | Visual polish pass on calendar + compose | — |
| 11 | [chapter-11-imagekit-transforms.md](./chapter-11-imagekit-transforms.md) | AI image editing (remove bg, upscale, etc.) | ImageKit AI |
| 12 | [chapter-12-auto-reply.md](./chapter-12-auto-reply.md) | Auto-reply rules + comment monitor cron | Inngest, Gemini |
| 13 | [chapter-13-billing.md](./chapter-13-billing.md) | Clerk Billing, plan limits, pricing table | Clerk Billing |
| 14 | [chapter-14-analytics.md](./chapter-14-analytics.md) | Real analytics dashboard with charts | — |
| 15 | [chapter-15-settings.md](./chapter-15-settings.md) | Settings page, Plunk email, preferences | Plunk |
| 16 | [chapter-16-app-overview.md](./chapter-16-app-overview.md) | Full QA walkthrough — no new code | — |
| 17 | [chapter-17-youtube-connect.md](./chapter-17-youtube-connect.md) | YouTube OAuth via GCP | Google APIs |
| 18 | [chapter-18-deploy.md](./chapter-18-deploy.md) | Vercel deploy + Inngest Cloud + prod URLs | Vercel, Inngest |

---

## Build order

**See [BUILD-PLAN.md](./BUILD-PLAN.md) for the complete phase-driven plan with testing checkpoints.**

The 18 chapters are organized into **7 phases**, each with a gate test that must pass before advancing. Key ordering notes:

- Chapters 1 and 2 overlap — **do Chapter 2 first** (project setup), then Chapter 1 (shell).
- Chapters 12 and 13 have a circular dependency — **do Chapter 12 first**, manually seed a subscription row for testing, then Chapter 13 replaces it with real billing.
- All other chapters follow strict sequential order.

---

## How to use these docs with Cursor Agent

### Recommended workflow per chapter

1. **Read the full chapter doc yourself** to understand scope and external setup (API keys, etc.).
2. **Do the "External setup" steps manually** — create Clerk apps, Neon databases, get API keys. The Agent can't do this for you.
3. **Feed the chapter to Cursor Agent.** Open the doc file in Cursor, then in the Agent chat say:

   > Implement the tasks in @chapter-07-compose-post.md. The current repo status and implementation tasks sections describe exactly what to build. Follow the acceptance criteria at the end.

4. **Review the Agent's output** — check it against the "Known gaps" section. The gaps describe mistakes the video's AI made; Cursor may make the same ones.
5. **Run verification:** `npm run lint`, `npm run build`, `npm run db:push` if schema changed. Walk through the acceptance criteria checkboxes.
6. **Move to the next chapter.**

### What the Agent CAN do
- Read the doc and implement all code tasks
- Create files, routes, components, API handlers
- Add Drizzle schema definitions and run migrations
- Install npm packages
- Fix lint and build errors

### What the Agent CANNOT do (you must do manually)
- Create accounts on Clerk, Neon, ImageKit, Inngest, X Developer Portal, GCP
- Copy API keys into `.env.local`
- Configure webhooks in Clerk dashboard
- Set up OAuth apps in platform developer portals
- Run ngrok for local webhook testing
- Test OAuth flows in the browser (click Connect, authorize, etc.)
- Pay for X API access (required for posting)

### Getting the current user in API routes

Throughout these docs, API routes need to identify the logged-in user. With Clerk + Next.js App Router:

```ts
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });
  // ... use userId to query DB
}
```

This pattern is used in almost every API route from Chapter 6 onward. The Agent should know this from Clerk's docs, but if it doesn't, point it here.

---

## Important: Drizzle schema, not raw SQL

The docs show database schemas in SQL for clarity, but **the actual codebase uses Drizzle ORM TypeScript definitions** in `src/db/schema.ts`. When implementing, the Agent should write Drizzle code like:

```ts
import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const socialAccounts = pgTable("social_accounts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  // ... etc
});
```

**Not** raw SQL `CREATE TABLE` statements. The SQL in the docs is for human understanding; Drizzle handles the actual DDL via `npm run db:push`.

---

## Other guidelines

1. **Check "Known gaps."** Each chapter calls out where the reference material is incomplete or uses mocks — you must fill those.
2. **Run verification** at the end of each chapter before moving on.
3. **Keep `.env.local` and the Drizzle schema in sync** — run `npm run db:push` after any schema change.
4. **Keep `.env.example` updated** — when a chapter adds new env vars, add them (without values) to `.env.example` so future developers know what's needed.

---

## Quick start

```bash
cd social-copilot
cp .env.example .env.local     # fill in keys per chapter-03 doc
npm install
npm run dev                     # starts on localhost:3000
```

After Chapter 3+:
```bash
npm run db:push                 # sync schema to Neon
npm run db:studio               # inspect data in browser
```

After Chapter 8+:
```bash
npx inngest-cli@latest dev      # local Inngest dev server on :8288
```
