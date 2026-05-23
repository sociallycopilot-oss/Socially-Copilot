# Chapter 7 — Compose Post

**Reference:** `Reference Chapters/Chapter 7.txt`  
**Depends on:** Chapters 1–6 (needs connected accounts, database, auth)  
**Produces:** Full post composition page with AI captions, media upload, platform selection, and scheduling UI

---

## Goal

Build the **core content creation experience**: a compose page where users select platforms, write or AI-generate captions, upload media via ImageKit, preview the post per platform, and choose to save as draft, schedule, or publish immediately. This is the most feature-rich single page in the app.

---

## What gets built

### New dependencies

```bash
npm install @google/generative-ai imagekitio-next inngest
```

### Database: new tables (Drizzle schema)

Add all three to `src/db/schema.ts`:

```ts
export const posts = pgTable("posts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"), // draft | scheduled | published | failed
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const postTargets = pgTable("post_targets", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  postId: text("post_id").notNull().references(() => posts.id),
  platform: text("platform").notNull(),
  accountId: text("account_id").notNull().references(() => socialAccounts.id),
  platformPostId: text("platform_post_id"),
  status: text("status").default("pending"), // pending | published | failed
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const media = pgTable("media", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  postId: text("post_id").references(() => posts.id),
  url: text("url").notNull(),
  fileId: text("file_id"),
  type: text("type").default("image"), // image | video
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

Don't forget to export types if needed:
```ts
export type Post = typeof posts.$inferSelect;
export type PostTarget = typeof postTargets.$inferSelect;
export type Media = typeof media.$inferSelect;
```

### Compose page UI (`/dashboard/new-post`)

> **Route decision:** The video uses `/dashboard/compose`, but **the repo already uses `/dashboard/new-post`** and the sidebar nav points there. **Keep `/dashboard/new-post`** to avoid breaking existing navigation. If you prefer `/dashboard/compose`, update `src/lib/dashboard-nav.ts`, `DashboardSidebar.tsx`, and `DashboardHeader.tsx` to match.

| Section | Detail |
|---------|--------|
| **Platform selector** | Checkboxes/toggles for each connected account; shows platform icon + account name; disabled if not connected |
| **Caption editor** | Textarea with character count (per-platform limits: Twitter 280, LinkedIn 3000, etc.) |
| **AI caption generator** | Input field + "Generate" button → calls Gemini API → populates caption |
| **AI post creator** | Dialog/modal: describe what you want → Gemini writes full post content |
| **Media upload** | Drag-and-drop or click-to-upload → uploads to ImageKit → shows preview thumbnails |
| **Post preview** | Right-side panel showing how the post will look on each selected platform |
| **Schedule toggle** | Enable scheduling → date picker + time picker |
| **Action buttons** | "Save Draft" / "Schedule Post" / "Post Now" |

### API routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/posts` | POST | Create post (save to DB) |
| `/api/posts/[id]` | GET, PUT, DELETE | Read/update/delete a post |
| `/api/ai/generate-caption` | POST | Send prompt to Gemini → return caption |
| `/api/upload` | POST | Upload media to ImageKit server-side |

### Inngest setup (foundation for Chapter 8)

```
src/lib/inngest/
├── client.ts         ← Inngest client initialization
└── functions.ts      ← publish-post function (event-driven)

src/app/api/inngest/route.ts  ← serves Inngest API endpoint
```

---

## New environment variables

```env
GEMINI_API_KEY=                  # from ai.google.dev/aistudio
IMAGEKIT_PUBLIC_KEY=             # from imagekit.io dashboard
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=           # e.g. https://ik.imagekit.io/your_id
```

---

## Current repo status

**✅ Complete.** Full compose page at `/dashboard/new-post` with AI captions, ImageKit upload, scheduling UI, and Inngest foundation.

| Item | Status | Notes |
|------|--------|-------|
| `posts`, `post_targets`, `media` tables | ✅ | In `src/db/schema.ts` — run `npm run db:push` |
| Gemini helper | ✅ | `src/lib/ai/gemini.ts` using `gemini-2.0-flash` |
| ImageKit upload | ✅ | `src/lib/imagekit.ts` + `/api/upload` |
| Post API routes | ✅ | `POST/GET /api/posts`, `GET/PUT/DELETE /api/posts/[id]` |
| AI caption route | ✅ | `POST /api/ai/generate-caption` |
| Inngest foundation | ✅ | Client, skeleton publish function, `/api/inngest` |
| Compose UI | ✅ | `ComposePostForm.tsx` with preview, media delete, `?postId=` edit |
| Dependencies | ✅ | `@google/generative-ai`, `imagekitio-next`, `inngest` in `social-copilot/package.json` |

---

## External setup required

### Google Gemini API

1. Go to [ai.google.dev/aistudio](https://ai.google.dev/aistudio) → API Keys → Create.
2. Copy key → `GEMINI_API_KEY`.
3. **Model selection:** Use `gemini-2.0-flash` or the latest low-cost model. The video's original model was deprecated. Always check current available models.

### ImageKit

1. Go to [imagekit.io](https://imagekit.io) → create account → Dashboard → Developer Options.
2. Copy **Public Key**, **Private Key**, **URL Endpoint**.
3. Add to `.env.local`.

---

## Implementation tasks

1. **Add tables** to `src/db/schema.ts`: `posts`, `post_targets`, `media`.
2. **Run `npm run db:push`** to create tables.
3. **Create Gemini helper** — `src/lib/ai/gemini.ts`:
   - Initialize `GoogleGenerativeAI` with `GEMINI_API_KEY`
   - Export `generateCaption(prompt)` → returns AI-generated text
4. **Create ImageKit upload helper** — `src/lib/imagekit.ts`:
   - Server-side upload using ImageKit SDK
   - Return URL + file ID
5. **Create API routes** for posts and AI generation.
6. **Create Inngest client** — `src/lib/inngest/client.ts`.
7. **Create Inngest publish function** — `src/lib/inngest/functions.ts` (skeleton; full logic in Ch 8).
8. **Create `/api/inngest/route.ts`** — serves the Inngest endpoint.
9. **Build the compose page:**
   - Fetch user's connected accounts → populate platform selector
   - Caption textarea with per-platform character limits
   - "Generate" button calling `/api/ai/generate-caption`
   - Media upload zone calling `/api/upload`
   - Preview panel on the right (shows mock platform preview per selection)
   - Schedule toggle → date/time picker
   - "Save Draft" → POST `/api/posts` with status `draft`
   - "Schedule Post" → POST with status `scheduled` + `scheduled_at`
   - "Post Now" → triggers Inngest publish event immediately
10. **Update `next.config.ts`** — add `ik.imagekit.io` and any platform image hosts to `images.domains`.
11. **Update sidebar nav** — ensure the "+ Add New Post" and header button both link to the compose route.

---

## Known gaps in reference

- **Gemini model deprecation:** The video uses an old model name that no longer works. The fix is shown in-video: go to AI Studio, pick the latest model, and update the model string in code. **Always use the current model name.**
- **ImageKit upload initially fails** in the video due to incorrect SDK usage. The video fixes it on-the-fly. Make sure you test upload immediately after wiring.
- **Route location:** The video creates `/compose` at the app root, then realizes it should be under `/dashboard/compose` and manually drags the folder. Plan your route correctly from the start.
- **Character limits:** The video mentions Twitter's 280-char limit is enforced per-platform. You need a mapping of platform → max characters.
- **No media deletion UI** — the video doesn't show how to remove an uploaded image. Add a delete button on each media thumbnail.
- **"Post Now" does not trigger Inngest** in the initial implementation — the video discovers this gap and adds it. Make sure your "Post Now" button sends the Inngest event from the start.
- **Loading existing posts for editing** — Chapter 9 (calendar) has an "Edit" button that should navigate to this compose page with pre-filled data. When building the compose page, support an optional `?postId=xxx` query param that loads an existing post from DB for editing — not just creating new posts. If you skip this now, you'll need to retrofit it in Chapter 9.

---

## Acceptance criteria

- [ ] Compose page shows connected platforms as selectable
- [ ] Typing in caption area shows character count per platform
- [ ] "Generate" button calls Gemini and populates caption
- [ ] Image upload works → shows preview thumbnail → stored in ImageKit
- [ ] Selecting a platform shows post preview on the right
- [ ] "Save Draft" creates a post with status `draft` in database
- [ ] "Schedule Post" creates a post with `scheduled` status and `scheduled_at` timestamp
- [ ] "Post Now" triggers an Inngest event (verified in Inngest dev UI)
- [ ] All new tables exist in database after `db:push`
- [ ] `npm run build` passes

---

**Next → [Chapter 8: Schedule Posts](./chapter-08-schedule-posts.md)**
