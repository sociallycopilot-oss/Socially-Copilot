# Chapter 16 — App Overview & QA Walkthrough

**Reference:** `Reference Chapters/Chapter16.txt`  
**Depends on:** All previous chapters (1–15)  
**Produces:** No new code — this is a **verification and quality assurance checkpoint**

---

## Goal

Pause feature development and **walk through the entire application** end to end. Verify every feature works, find and fix bugs, and confirm the app is coherent before adding more platform connections and deploying.

---

## What to verify

This chapter is your QA checklist. Go through each feature below, test it manually, and fix anything broken.

### Authentication

- [ ] Landing page loads for unauthenticated users
- [ ] "Sign In" → Clerk sign-in page → successful login → redirects to `/dashboard`
- [ ] "Sign Up" → creates account → webhook syncs user to DB
- [ ] Sign out works (via Clerk UserButton)
- [ ] Unauthenticated access to `/dashboard/*` redirects to sign-in

### Dashboard

- [ ] Stat cards show real data (or zeros if no posts yet)
- [ ] Chart renders (or shows empty state)
- [ ] Recent posts list is accurate
- [ ] Date range picker filters data correctly

### Compose / New Post

- [ ] Platform selector shows only connected accounts
- [ ] Caption text area works with character count
- [ ] AI caption generation (Gemini) returns a result
- [ ] Image upload to ImageKit works
- [ ] Image preview shows correctly
- [ ] "Save Draft" creates draft in DB
- [ ] "Schedule Post" creates scheduled post with correct time
- [ ] "Post Now" publishes to connected platform (verify on Twitter)

### Calendar

- [ ] Calendar shows posts on correct dates
- [ ] Month/week/day view switching works
- [ ] Click on post opens detail drawer
- [ ] Drag-and-drop rescheduling updates DB (for scheduled posts only)

### Auto-Reply

- [ ] Free users see upgrade prompt
- [ ] Pro users can create keyword-based rules
- [ ] Rules list shows all rules with correct data
- [ ] Active toggle works
- [ ] Comment monitor Inngest function runs on schedule
- [ ] AI-assisted replies work (if Gemini is configured)

### Accounts

- [ ] All platform cards display
- [ ] Twitter "Connect" initiates OAuth and completes successfully
- [ ] Connected accounts show real profile name and avatar
- [ ] "Disconnect" removes the connection

### Billing

- [ ] Current plan displays correctly
- [ ] Upgrade flow works (test card)
- [ ] After upgrade, plan updates in DB and UI
- [ ] Plan limits are enforced across the app

### Settings

- [ ] Profile section (Clerk UserProfile) renders
- [ ] Notification preferences save
- [ ] App preferences (AI tone, timezone) save and affect behavior

### General

- [ ] Light/dark theme toggle works across all pages
- [ ] Mobile responsive layout works on all pages
- [ ] No console errors in browser dev tools
- [ ] `npm run lint` passes
- [ ] `npm run build` passes

---

## Common bugs to check for

| Bug | How to detect | Fix |
|-----|--------------|-----|
| Hydration mismatch | Console warning on page load | Add `suppressHydrationWarning` to `<html>`, ensure `"use client"` on theme-dependent components |
| Image domain not whitelisted | Next.js error when rendering platform avatars or ImageKit images | Add domains to `images.domains` in `next.config.ts` |
| DB schema out of sync | "column does not exist" errors | Run `npm run db:push` |
| Inngest not syncing | Dev UI shows "not synced" | Check `INNGEST_DEV=1` in `.env.local`, verify `/api/inngest` route |
| Clerk webhook not firing | User not appearing in DB after signup | Check webhook URL and subscribed events in Clerk dashboard |
| Token expired | Social account operations fail | Check `token_expires_at`, prompt user to reconnect |
| Gemini model deprecated | Caption generation returns error | Update model name in code (check AI Studio for latest) |

---

## After QA

Once all checks pass:
1. Commit your working state
2. Move to Chapter 17 (YouTube) to add another platform
3. Then Chapter 18 (Deploy) to go live

---

**Next → [Chapter 17: YouTube Connect](./chapter-17-youtube-connect.md)**
