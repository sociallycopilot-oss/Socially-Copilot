# Chapter 14 — Analytics Dashboard

**Reference:** `Reference Chapters/Chapter 14.txt`  
**Depends on:** Chapters 7–8 (posts must exist in DB with real publish data)  
**Produces:** Real analytics overview with engagement charts, platform breakdown, recent posts

---

## Goal

Replace the static placeholder stats on `/dashboard` with **real data** from the database: how many posts published, scheduled, failed; engagement over time chart; platform distribution; and a recent posts list.

---

## What gets built

### Dashboard overview (`/dashboard`) — now data-driven

| Section | Data source |
|---------|-------------|
| **Stat cards** | Query `posts` table: count by status (published, scheduled, draft, failed) |
| **Engagement Over Time** | Line/bar chart: posts published per day over the last 30 days (from `posts.published_at`) |
| **Platform Distribution** | Pie/donut chart or bar: count of `post_targets` grouped by platform |
| **Recent Posts** | Last 5–10 posts with: content preview, platform icons, status badge, date |
| **Date range picker** | Filter all stats by selected date range |

### Charts

Use `recharts` (already installed in the repo) for:
- **Line chart:** daily published posts over 30 days
- **Bar chart:** posts per platform
- **Optional:** engagement metrics (likes, comments, impressions) — if you've implemented fetching these from platform APIs

### API / data fetching

| Route or function | Purpose |
|-------------------|---------|
| Server component query | Fetch stats directly in the page server component using Drizzle |
| `GET /api/analytics?from=...&to=...` | Alternative: API route for client-side date range filtering |

Example Drizzle queries:
```ts
// Count posts by status
const stats = await db
  .select({ status: posts.status, count: sql<number>`count(*)` })
  .from(posts)
  .where(eq(posts.userId, userId))
  .groupBy(posts.status);

// Posts per day (last 30 days)
const daily = await db
  .select({
    date: sql<string>`DATE(published_at)`,
    count: sql<number>`count(*)`
  })
  .from(posts)
  .where(and(
    eq(posts.userId, userId),
    gte(posts.publishedAt, thirtyDaysAgo)
  ))
  .groupBy(sql`DATE(published_at)`);

// Platform breakdown
const platforms = await db
  .select({ platform: postTargets.platform, count: sql<number>`count(*)` })
  .from(postTargets)
  .innerJoin(posts, eq(postTargets.postId, posts.id))
  .where(eq(posts.userId, userId))
  .groupBy(postTargets.platform);
```

---

## Current repo status

**✅ Complete.** `AnalyticsDashboard.tsx` with real DB queries via `/api/analytics`, recharts line/bar charts, and live stat cards.

---

## Implementation tasks

1. **Replace stat cards** — in `/dashboard/page.tsx`, query `posts` table for real counts by status. Pass to `StatCard` components.

2. **Build engagement chart:**
   - Query daily post counts for the last 30 days
   - Use `recharts` `LineChart` or `BarChart`
   - X-axis: dates, Y-axis: post count
   - Tooltip on hover with exact count

3. **Build platform distribution:**
   - Query `post_targets` grouped by platform
   - Use `recharts` `PieChart` or horizontal `BarChart`
   - Color-coded by platform

4. **Build recent posts list:**
   - Query last 10 posts ordered by `created_at` desc
   - Show: content preview (truncated), platform icons, status badge, timestamp
   - Click navigates to post detail or compose edit

5. **Add date range picker:**
   - Use shadcn `Calendar` + `Popover` for a date range selector
   - Default: last 30 days
   - Changing range re-fetches all analytics

6. **Handle empty state** — if no posts exist, show a friendly message: "No posts yet. Create your first post!" with a link to compose.

7. **Optimize queries** — add database indexes on `posts.user_id`, `posts.status`, `posts.published_at` if not already present.

---

## Known gaps in reference

- **Real engagement metrics (likes, comments, impressions) are NOT implemented.** The video says this is "a task for you" — fetching real engagement data requires calling each platform's API per post. This is a significant additional feature.
- **The video's chart shows only a single data point** because only one day of posts exists. The chart only looks good with multiple days of data. Test with seeded data.
- **Date range filtering** is shown briefly but the implementation detail is glossed over. Build it as a client-side state that triggers a re-fetch or server component re-render.
- **The "Refresh" button** from Chapter 1's placeholder should now actually re-fetch data.

---

## Acceptance criteria

- [ ] Stat cards show real counts from the database
- [ ] Engagement chart renders with real daily data
- [ ] Platform distribution chart shows correct breakdown
- [ ] Recent posts list shows actual posts with correct metadata
- [ ] Date range picker filters all analytics
- [ ] Empty state shown when no posts exist
- [ ] Page loads reasonably fast (< 2s for typical data set)
- [ ] Charts are responsive on mobile (stacked, not squished)
- [ ] `npm run build` passes

---

**Next → [Chapter 15: Settings Page](./chapter-15-settings.md)**
