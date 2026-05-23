# Chapter 4 — Dashboard Layout Update

**Reference:** `Reference Chapters/chapter4.txt`  
**Depends on:** Chapters 1–3  
**Produces:** Working light/dark theme toggle and polished sidebar CTA

---

## Goal

Two small but important UX upgrades before moving to feature work:

1. The sidebar's "+ Add New Post" button is prominent and linked.
2. Users can switch between **light and dark theme** (default: light).

This is a short chapter — no new services, no database changes.

---

## What gets built

| Feature | Detail |
|---------|--------|
| Sidebar CTA | Purple "+ Add New Post" button below logo, links to `/dashboard/new-post` |
| Header CTA | Duplicate "+ New Post" in header (desktop only) |
| Theme toggle | Moon/Sun icon in header that switches the entire app between light and dark |
| Theme persistence | Uses `next-themes` to store preference in localStorage and apply `class="dark"` on `<html>` |

---

## Current repo status

| Item | Status | Notes |
|------|--------|-------|
| Sidebar "+ Add New Post" | ✅ | Links to `/dashboard/new-post` |
| Header "+ New Post" | ✅ | Desktop only |
| `next-themes` installed | ✅ | In `package.json` |
| `ThemeProvider` wired | ✅ | Wraps app in `layout.tsx` |
| Theme toggle functional | ✅ | Sun/Moon toggle in `DashboardHeader.tsx` |
| Dark CSS variables | ✅ | `.dark` tokens in `globals.css` |
| `suppressHydrationWarning` | ✅ | On `<html>` in `layout.tsx` |

---

## Implementation tasks

1. **Create `src/components/theme-provider.tsx`:**

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

2. **Wrap app in provider** — in `src/app/layout.tsx`, inside `<ClerkProvider>`, wrap `<body>` children:

```tsx
<ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
  {children}
</ThemeProvider>
```

3. **Wire the header toggle** — in `DashboardHeader.tsx`:
   - Import `useTheme` from `next-themes`.
   - Replace the static Moon button with a toggle that calls `setTheme(theme === "dark" ? "light" : "dark")`.
   - Show `Sun` icon in dark mode, `Moon` in light mode.

4. **Verify dark variables** — ensure `globals.css` has a `.dark` section with appropriate color tokens (shadcn generates these during init, but confirm they exist).

---

## Known gaps in reference

- **Chapter 4 is very short** (15 lines of transcript). It basically says "tell the AI agent to add these two things." The actual implementation detail is left to you.
- The video uses the AI agent in a different IDE to do this — in Cursor, just implement the 4 tasks above.
- No mention of `suppressHydrationWarning` on `<html>` — you should add it to prevent React hydration mismatch with `next-themes`.

---

## Acceptance criteria

- [ ] Clicking the theme icon toggles between light and dark mode
- [ ] Theme preference persists across page refreshes
- [ ] Sidebar, header, and all pages respect the active theme
- [ ] No hydration mismatch warnings in browser console
- [ ] Default theme is light on first visit
- [ ] `npm run build` passes

---

**Next → [Chapter 5: Landing Page](./chapter-05-landing-page.md)**
