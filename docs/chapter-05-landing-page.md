# Chapter 5 — Landing Page

**Reference:** `Reference Chapters/Chapter5.txt`  
**Depends on:** Chapters 1–4 (especially Chapter 3 for Clerk auth checks)  
**Produces:** A public marketing page at `/` with hero, features, pricing preview, and footer

---

## Goal

Replace the bare `/` → `/dashboard` redirect with a real **public landing page**. This is the first thing unauthenticated visitors see. Signed-in users see a "Dashboard" button instead of "Sign In."

---

## What gets built

### Page sections

| Section | Content |
|---------|---------|
| **Navbar** | Logo, nav links, Sign In button (or "Dashboard" if already logged in), theme toggle |
| **Hero** | Big headline, subtitle about the product, "Get Started" CTA, gradient background |
| **Supported Platforms** | Logo strip: X, Instagram, YouTube, TikTok, LinkedIn, Facebook |
| **Features** | 4–6 feature cards (multi-platform posting, AI captions, scheduling, analytics, auto-reply, billing) |
| **Pricing preview** | Free vs Pro tier highlights (full pricing in Ch 13) |
| **Footer** | Links, copyright |

### Conditional auth button (navbar)

```tsx
"use client";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";

// If signed in → show "Dashboard" linking to /dashboard
// If not → show "Sign In" linking to /sign-in
```

This requires the navbar component to be a **client component** (or extract just the auth button as a client component).

---

## Current repo status

**✅ Complete.** Public landing page at `/` with hero, platform strip, features, pricing preview, footer, and auth-conditional navbar. Redirect removed from `next.config.ts`. `/` added to public middleware routes.

| Item | Status | Notes |
|------|--------|-------|
| Landing page at `/` | ✅ | `src/app/page.tsx` composes all sections |
| Redirect removed | ✅ | No `/` → `/dashboard` redirect |
| Public route in middleware | ✅ | `/` in `isPublicRoute` matcher |
| Auth-conditional navbar | ✅ | `LandingAuthButton` uses Clerk `useUser()` |
| Theme toggle on landing | ✅ | In `LandingNavbar.tsx` |
| SEO metadata | ✅ | Title, description, OG tags in `page.tsx` |
| Auth bypass support | ✅ | Shows Dashboard when `AUTH_BYPASS=true` |

---

## Implementation tasks

1. **Remove or update the redirect** — in `next.config.ts`, remove the `/` → `/dashboard` redirect. The landing page itself will be at `/`.

2. **Update middleware** — add `/` to public routes so unauthenticated users can see the landing page:
   ```ts
   const isPublicRoute = createRouteMatcher([
     "/",
     "/sign-in(.*)",
     "/sign-up(.*)",
     "/api/webhooks(.*)",
   ]);
   ```

3. **Create landing page components** — suggested structure:
   ```
   src/app/page.tsx                          ← server component, composes sections
   src/components/landing/
   ├── LandingNavbar.tsx                     ← client component (useUser)
   ├── HeroSection.tsx
   ├── PlatformStrip.tsx
   ├── FeaturesSection.tsx
   ├── PricingPreview.tsx
   └── Footer.tsx
   ```

4. **Build `src/app/page.tsx`** — import and stack all sections.

5. **Build `LandingNavbar.tsx`:**
   - Logo + "Social Copilot"
   - Navigation links (Features, Pricing anchors)
   - Theme toggle (reuse from Ch 4)
   - Auth-conditional button using `useUser()` from `@clerk/nextjs`

6. **Build `HeroSection.tsx`:**
   - Large headline: "Manage All Your Social Media in One Place" (or similar)
   - Subtitle explaining the product
   - "Get Started" button → `/sign-up`
   - Gradient or purple-accent background

7. **Build remaining sections** with clean card layouts.

8. **Make it responsive** — stacks vertically on mobile; hamburger menu for navbar.

9. **Light/dark theme support** — ensure the landing page respects the theme toggle from Chapter 4.

---

## Known gaps in reference

- **The video shows AI-generated landing page** — the exact design varies every time. Don't try to pixel-match the video; focus on the sections listed above.
- **No code is provided** in the transcript — it just says "paste the ticket into the AI agent." You must design and build this yourself.
- The video adds the auth-conditional button **after** the initial generation by manually editing the navbar component. Make sure to include this from the start.
- **Missing from transcript:** SEO metadata for the landing page (title, description, OG tags). Add them in `page.tsx` or `layout.tsx`.

---

## Acceptance criteria

- [ ] Visiting `/` (not signed in) shows the landing page — not a redirect
- [ ] Hero, features, pricing, and footer sections all render
- [ ] "Sign In" button navigates to `/sign-in`
- [ ] If already signed in, "Sign In" changes to "Dashboard" → `/dashboard`
- [ ] Page is fully responsive (check mobile view in dev tools)
- [ ] No hydration errors in console
- [ ] Light and dark themes both look good
- [ ] `npm run build` passes

---

## Design guidance

- Use a **gradient hero** (purple to indigo or similar) to establish brand
- Keep the same Outfit font and purple accent from the dashboard
- Use shadcn `Button`, `Card` components for consistency
- Platform logos can be SVGs or use an icon library like `hugeicons` (video mentions this) or simple text badges

---

**Next → [Chapter 6: Social Accounts](./chapter-06-social-accounts.md)**
