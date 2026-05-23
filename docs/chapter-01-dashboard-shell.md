# Chapter 1 — Dashboard Shell

**Reference:** `Reference Chapters/chapter1.txt`  
**Depends on:** Chapter 2 (project must exist first). If building from scratch, do Chapter 2 → then Chapter 1.  
**Produces:** A fully navigable UI shell with placeholder pages — zero backend

---

## Goal

Build the visual foundation of Social Copilot: a polished SaaS dashboard layout with sidebar navigation, header, and placeholder content for every feature area. **No real logic** — no auth, no database, no AI, no social APIs. This is pure structure so every later chapter has a place to plug in.

---

## What gets built

### Layout

| Element | Details |
|---------|---------|
| Left sidebar (fixed, desktop) | Brand "Social Copilot" + sparkle icon, "+ Add New Post" button, nav links, "Manage Account" footer |
| Top header | Page title (dynamic), "+ New Post" shortcut, theme placeholder (Moon icon), notification bell placeholder |
| Main content area | Scrollable, fills remaining space |
| Mobile | Sidebar collapses to overlay triggered by hamburger menu |

### Design tokens

- Light theme by default
- Purple/violet primary accent (`--primary`)
- Soft white background, subtle gray surfaces
- Rounded cards, premium spacing, no clutter

### Routes (all under `/dashboard`)

| Route | Page title | Placeholder content |
|-------|-----------|-------------------|
| `/dashboard` | Analytics | Stat cards (Total Posts: 10, Published: 8, Scheduled: 0, Failed: 1) + "Engagement Over Time" chart placeholder |
| `/dashboard/calendar` | Content Calendar | Month/Week/Day view pills + grid placeholder |
| `/dashboard/auto-reply` | Auto-Reply Rules | Keyword match + any-comment trigger cards |
| `/dashboard/accounts` | Connected Accounts | Platform cards: X/Twitter, Instagram, YouTube, TikTok, Facebook |
| `/dashboard/billing` | Billing | Free + Premium plan cards |
| `/dashboard/settings` | Settings | Profile, Notifications, Preferences sections |
| `/dashboard/new-post` | Create New Post | Platform selector, caption area, media upload zone, preview card, Save Draft / Schedule / Publish buttons |
| `/` | — | Redirects to `/dashboard` via `next.config.ts` |

### Components

```
src/components/dashboard/
├── DashboardShell.tsx       ← sidebar + header + main wrapper
├── DashboardSidebar.tsx     ← nav, brand, CTA
├── DashboardHeader.tsx      ← title, actions
├── StatCard.tsx             ← analytics number cards
├── PlaceholderCard.tsx      ← generic placeholder container
├── ChartPlaceholder.tsx     ← fake chart area
└── PageSection.tsx          ← title + description + children
```

```
src/lib/dashboard-nav.ts     ← nav items array + isNavItemActive()
```

---

## Current repo status

**✅ Complete.** All routes, components, and layout exist and render. `npm run lint` and `npm run build` pass.

---

## Implementation tasks (for reference / rebuilding)

1. Create the Next.js project (see Chapter 2 for the exact setup command).
2. Install shadcn/ui, lucide-react (Chapter 2).
3. Create `src/lib/dashboard-nav.ts` with nav items: Dashboard, Calendar, Auto-Reply, Accounts, Billing, Settings.
4. Create `DashboardSidebar.tsx` — brand, "+ Add New Post" link to `/dashboard/new-post`, nav loop with active highlight, Manage Account footer.
5. Create `DashboardHeader.tsx` — dynamic page title from pathname, "+ New Post" button, Moon icon, Bell icon.
6. Create `DashboardShell.tsx` — flex layout: sidebar (hidden mobile) + main area; mobile overlay state.
7. Create `src/app/dashboard/layout.tsx` using `DashboardShell`.
8. Create each page file with `PageSection` + `PlaceholderCard` content.
9. Add redirect from `/` to `/dashboard` in `next.config.ts`.
10. Verify all sidebar links navigate correctly.

---

## Known gaps in reference

- **`chapter1.txt` is actually a detailed build prompt**, not a video transcript. It is the most precise spec for the shell and is worth re-reading if you need to rebuild.
- The "Manage Account" area mentions a generic avatar — in later chapters this becomes Clerk's `UserButton`.
- Theme toggle and notifications are visual placeholders only; they get wired in Chapters 4+ and 15.

---

## Acceptance criteria

- [ ] All 8 routes render without errors
- [ ] Sidebar highlights the active route in purple
- [ ] Mobile hamburger opens/closes sidebar overlay
- [ ] `/` redirects to `/dashboard`
- [ ] No backend dependencies installed (no Clerk, Drizzle, etc.)
- [ ] `npm run lint` passes
- [ ] `npm run build` passes (all routes static)

---

## Key files

| File | Role |
|------|------|
| `src/app/dashboard/layout.tsx` | Shared dashboard layout |
| `src/app/dashboard/page.tsx` | Analytics overview |
| `src/app/globals.css` | Theme tokens (purple primary) |
| `src/app/layout.tsx` | Root layout, Outfit font, metadata |
| `next.config.ts` | Turbopack root + `/` → `/dashboard` redirect |

---

**Next → [Chapter 2: Project Setup](./chapter-02-project-setup.md)**
