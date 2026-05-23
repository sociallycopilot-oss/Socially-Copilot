# Chapter 9 — Content Calendar & Post List

**Reference:** `Reference Chapters/Chapter 9.txt`  
**Depends on:** Chapters 7–8 (posts must exist in DB)  
**Produces:** Visual calendar with month/week/day views, post list tab, detail drawer, drag-and-drop rescheduling

---

## Goal

Give users a **visual overview of their content schedule**. Show posts on a calendar by date, allow switching between month/week/day views, let users click a post to see details in a drawer, and support drag-and-drop rescheduling.

---

## What gets built

### Calendar page (`/dashboard/calendar`)

| Feature | Detail |
|---------|--------|
| **View switcher** | Tabs or buttons: Month / Week / Day |
| **Month view** | Grid of days; each day cell shows post dots/chips color-coded by platform |
| **Week view** | 7-column layout with time slots; posts appear in their scheduled time |
| **Day view** | Single-day timeline with posts in time slots |
| **Post chips** | Colored by platform (e.g., blue for Twitter, red for YouTube); show truncated title |
| **Click on post** | Opens a **detail drawer** (side panel) showing full post content, platform, status, media preview |
| **Drawer actions** | "Publish Now" button, "Edit" link (navigates to compose), close |
| **Drag and drop** | Drag a post chip to a different day/time → reschedules (updates `scheduled_at` in DB) |
| **Navigation** | Previous/next month (or week/day), "Today" button |

### Post list tab

The video adds a second tab alongside the calendar:

| Tab | Content |
|-----|---------|
| Calendar | The visual calendar described above |
| Posts | Filterable list of all posts (All / Draft / Scheduled / Published / Failed) with status badges |

### API

| Route | Purpose |
|-------|---------|
| `GET /api/posts?month=2026-05&userId=...` | Fetch posts for calendar range |
| `PATCH /api/posts/[id]` | Update `scheduled_at` when dragged |

---

## Current repo status

**✅ Complete.** Calendar with month/week/day views, post list tab, detail drawer, drag-and-drop reschedule.

| Item | Status | Notes |
|------|--------|-------|
| Month / week / day views | ✅ | `CalendarBoard.tsx` |
| Calendar + Posts tabs | ✅ | Status filters on Posts tab |
| Post detail drawer | ✅ | `PostDetailSheet.tsx` with Publish Now + Edit |
| Drag-and-drop reschedule | ✅ | Native HTML DnD → `PATCH /api/posts/[id]` |
| Platform color chips | ✅ | `PLATFORM_COLORS` in `platforms.ts` |
| Edit from calendar | ✅ | Links to `/dashboard/new-post?postId=` |
| Empty states | ✅ | Shown when no posts match filter |

---

## Implementation tasks

1. **Fetch posts from DB** — server component or client-side fetch: get all posts for the current user within the visible date range.

2. **Build calendar grid:**
   - Use a date utility library (`date-fns` is already installed in the repo).
   - Month view: calculate days in month, fill grid, place post chips on matching days.
   - Week view: 7 columns × 24 hour rows (or condensed), place posts at their scheduled time.
   - Day view: single column timeline.

3. **Color-code by platform** — define a platform → color map:
   ```ts
   const platformColors = {
     twitter: "bg-blue-500",
     youtube: "bg-red-500",
     linkedin: "bg-sky-700",
     instagram: "bg-pink-500",
     tiktok: "bg-black",
     facebook: "bg-blue-600",
   };
   ```

4. **Build detail drawer** — use shadcn `Sheet` or `Drawer` component:
   - Shows post content, selected platforms, media thumbnails, status badge
   - "Publish Now" triggers Inngest event
   - "Edit" navigates to compose page with post data pre-filled

5. **Implement drag and drop:**
   - Can use native HTML drag-and-drop or a library like `@dnd-kit/core`
   - On drop: PATCH the post's `scheduled_at` to the new date/time
   - Only allow rescheduling of `draft` and `scheduled` posts (not already published)

6. **Build post list tab:**
   - Tab switcher: Calendar | Posts
   - Posts tab: table or card list with columns: content preview, platforms, status, scheduled date
   - Filter by status: All / Draft / Scheduled / Published / Failed

7. **Handle empty states** — "No posts scheduled for this period" message.

---

## Known gaps in reference

- **No library specified for drag-and-drop** — the video shows it working but doesn't specify how. `@dnd-kit` is a solid choice for React; alternatively, use native drag events for simplicity.
- **Edit button in drawer** — the video admits "edit is not working properly." Make sure the edit link passes the post ID to the compose page, and the compose page can **load an existing post** for editing (not just create new).
- **Published posts can't be moved** — the video mentions this but the constraint isn't always enforced. Add a check: if `post.status === 'published'`, disable drag.
- **The post list tab is added as an afterthought** in the video ("maybe we can add a new option called post"). Design it as a first-class feature.
- **Performance:** If a user has hundreds of posts, loading all for a month view could be slow. Paginate or limit the query to the visible date range.

---

## Acceptance criteria

- [ ] Calendar page shows current month with post indicators on the correct days
- [ ] Switching to week/day views works and shows posts in time slots
- [ ] Clicking a post opens a detail drawer with full information
- [ ] Drawer "Publish Now" triggers publishing flow
- [ ] Dragging a scheduled post to a new date updates `scheduled_at` in DB
- [ ] Post list tab shows all posts with status filters
- [ ] Navigation between months/weeks/days works
- [ ] Platform colors distinguish different social accounts
- [ ] Empty state message shown when no posts exist
- [ ] `npm run build` passes

---

**Next → [Chapter 10: UI Enhancements](./chapter-10-ui-enhancements.md)**
