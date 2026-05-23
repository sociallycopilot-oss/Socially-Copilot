# Chapter 16 — QA Walkthrough Report

**Date:** 2026-05-22  
**Mode:** Structure-first (`AUTH_BYPASS=true`, no `DATABASE_URL`, no external API keys)

---

## Verified without keys

| Area | Status | Notes |
|------|--------|-------|
| Landing page `/` | ✅ | Renders hero, features, footer |
| Dashboard analytics | ✅ | Stat cards, charts, empty state, 7/30/90 day range |
| Calendar | ✅ | Month/week/day views, posts tab, detail drawer UI |
| Compose | ✅ | Two-column layout, platform chips, media grid, ImageEditor button |
| Auto-reply | ✅ | Free plan upgrade gate renders |
| Billing | ✅ | Plan cards + PricingTable shell |
| Settings | ✅ | Tabs for profile, notifications, preferences |
| Accounts | ✅ | Platform cards; Twitter + YouTube Connect buttons wired |
| Theme toggle | ✅ | Light/dark across dashboard |
| `npm run lint` | ✅ | Pass |
| `npm run build` | ✅ | Pass |

## Fixes applied during QA

- Platform account cards now use platform-specific OAuth URLs (not hardcoded Twitter)
- Analytics date range picker wired (7 / 30 / 90 days)
- YouTube image domains added to `next.config.ts`
- `.env.local.example` callback URLs corrected (`/api/oauth/...`)

## Requires keys to verify

| Area | Blocked by |
|------|------------|
| Clerk sign-in / sign-up / webhooks | `CLERK_WEBHOOK_SECRET`, disable `AUTH_BYPASS` |
| DB persistence (drafts, calendar, settings) | `DATABASE_URL` + `npm run db:push` |
| Twitter / YouTube OAuth | Platform developer credentials |
| AI captions | `GEMINI_API_KEY` |
| Media upload + transforms | ImageKit keys |
| Publish / schedule / auto-reply cron | Inngest + Twitter/YouTube keys |
| Billing checkout | Clerk Billing configuration |
| Production deploy | Vercel + Inngest Cloud (Chapter 18) |

## Ready for Chapter 17?

**YES** — Chapter 17 (YouTube) implemented structure-first.

## Ready for Chapter 18?

**YES** — after keys are added and Phase 3–6 gate tests pass locally.
