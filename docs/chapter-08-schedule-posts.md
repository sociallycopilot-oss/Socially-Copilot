# Chapter 8 — Schedule & Publish Posts via Inngest

**Reference:** `Reference Chapters/Chapter 8.txt`  
**Depends on:** Chapter 7 (compose page, Inngest foundation, social account tokens)  
**Produces:** Working background job system that publishes posts to social platforms on schedule

---

## Goal

Wire the **Inngest publish-post function** so that posts actually get published to connected social platforms — either immediately ("Post Now") or at a scheduled time. This is where Social Copilot goes from "saves data" to "actually posts on Twitter."

---

## What gets built

### Inngest architecture

```
User clicks "Post Now" or "Schedule Post"
  → API creates/updates post in DB
  → Sends Inngest event: "post/publish"
    └─ payload: { postId, scheduledAt? }

Inngest receives event:
  ├─ If scheduledAt is in the future → Inngest.sleep() until that time
  └─ Then:
      1. Fetch post + targets from DB
      2. For each target platform:
         a. Get user's access_token from social_accounts
         b. Call platform API to create the post
         c. Update post_targets.status → 'published' or 'failed'
         d. Update post_targets.platform_post_id
      3. Update posts.status → 'published' (or 'failed' if all targets failed)
      4. Update posts.published_at
```

### Platform publishing logic (`src/lib/inngest/functions.ts`)

For each platform, call its API:

**X/Twitter:**
```
POST https://api.x.com/2/tweets
Headers: Authorization: Bearer <access_token>
Body: { "text": "<post content>" }
```

If media is attached, upload media first via Twitter media upload endpoint, then include `media_ids` in the tweet payload.

**Other platforms:** Same pattern, different API endpoints. LinkedIn, YouTube, etc. each have their own posting API. Only implement the ones you have OAuth tokens for (Twitter is the first).

### Inngest dev server

```bash
npx inngest-cli@latest dev
```

Opens on `localhost:8288` — shows registered functions, events, and execution logs.

---

## New environment variable

```env
INNGEST_DEV=1    # Required for local development; remove in production
```

---

## Current repo status

**✅ Complete.** Inngest publish function posts to Twitter/X API with scheduling, error handling, and media support.

| Item | Status | Notes |
|------|--------|-------|
| `publish-post` Inngest function | ✅ | Full flow in `src/lib/inngest/functions.ts` |
| Twitter publish helper | ✅ | `src/lib/publish/twitter.ts` → `api.x.com/2/tweets` |
| Media upload to Twitter | ✅ | v1.1 media upload before tweet |
| Schedule via `sleepUntil` | ✅ | Future `scheduledAt` waits before publish |
| Post Now flow | ✅ | Creates `scheduled` post with `scheduledAt = now` |
| Failed target handling | ✅ | Marks `post_targets` + post as `failed` |
| Publish Now API | ✅ | `POST /api/posts/[id]/publish` |
| Reschedule API | ✅ | `PATCH /api/posts/[id]` |

---

## Implementation tasks

1. **Start Inngest dev server:** `npx inngest-cli@latest dev` in a separate terminal.

2. **Add `INNGEST_DEV=1`** to `.env.local`.

3. **Verify Inngest sync:** Open `localhost:8288` — the app should show "synced" and list your functions. If it says "not synced," check that `/api/inngest/route.ts` is correctly exporting the serve handler.

4. **Implement `publish-post` function** in `src/lib/inngest/functions.ts`:

   ```ts
   export const publishPost = inngest.createFunction(
     { id: "publish-post" },
     { event: "post/publish" },
     async ({ event, step }) => {
       const { postId } = event.data;
       
       // Step 1: Fetch post + targets from DB
       const post = await step.run("fetch-post", async () => { ... });
       
       // Step 2: If scheduled in the future, sleep
       if (post.scheduledAt && new Date(post.scheduledAt) > new Date()) {
         await step.sleepUntil("wait-for-schedule", post.scheduledAt);
       }
       
       // Step 3: For each target, publish
       for (const target of post.targets) {
         await step.run(`publish-${target.platform}`, async () => {
           // Get access token from social_accounts
           // Call platform API
           // Update target status in DB
         });
       }
       
       // Step 4: Update post status
       await step.run("update-post-status", async () => { ... });
     }
   );
   ```

5. **Implement Twitter posting logic:**
   - `POST https://api.x.com/2/tweets` with Bearer token
   - Handle media upload if post has media attachments
   - Save returned tweet ID to `post_targets.platform_post_id`

6. **Wire "Post Now" button** in compose page:
   - Create post in DB with status `scheduled` and `scheduled_at = now`
   - Send Inngest event `post/publish` with `{ postId }`
   - Inngest picks it up immediately (no sleep since scheduledAt is now/past)

7. **Wire "Schedule Post" button:**
   - Create post with status `scheduled` and the user-selected `scheduled_at`
   - Send same Inngest event — Inngest will `sleepUntil` the scheduled time

8. **Test the full flow:**
   - Write a post, select Twitter, click "Post Now"
   - Watch Inngest dev UI: should show the function executing
   - Check your Twitter account — the post should appear
   - Check DB: post status should be `published`

---

## Known gaps in reference

- **`INNGEST_DEV=1` is not mentioned early enough** — the video discovers this when the dev server won't sync. Add it to `.env.local` right away.
- **Twitter API URL confusion:** The video initially uses `api.twitter.com` but the correct current URL is `api.x.com`. Both may work, but use `api.x.com/2/tweets` to be safe.
- **The video's initial implementation doesn't trigger Inngest on "Post Now"** — it only saves to DB. The video then adds the Inngest event trigger as a fix. Include this from the start.
- **No error handling shown:** If the Twitter API returns an error (rate limit, invalid token, etc.), the function should mark the target as `failed` with an error message. Implement basic try/catch.
- **Media posting** to Twitter requires a separate media upload step. The video doesn't deep-dive into this — you need to use Twitter's media upload endpoint, get a `media_id`, then include it in the tweet. Refer to [X API docs](https://developer.x.com/en/docs/twitter-api/tweets/manage-tweets/api-reference/post-tweets).
- **Inngest in production** requires connecting to Inngest Cloud (covered in Chapter 18). For now, the local dev server is sufficient.

---

## Acceptance criteria

- [ ] Inngest dev server shows "synced" and lists `publish-post` function
- [ ] "Post Now" on a Twitter post → tweet appears on your Twitter account within seconds
- [ ] Inngest dev UI shows the function run with success
- [ ] Post status in DB changes from `scheduled` → `published`
- [ ] `post_targets` row has the tweet's `platform_post_id`
- [ ] "Schedule Post" for a future time → Inngest shows a sleeping function → publishes at the right time
- [ ] Failed posts (e.g., expired token) are marked `failed` with error message
- [ ] `npm run build` passes

---

**Next → [Chapter 9: Calendar & Post List](./chapter-09-calendar.md)**
