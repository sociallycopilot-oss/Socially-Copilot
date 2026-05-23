# Chapter 12 — Auto-Reply to Comments

**Reference:** `Reference Chapters/Chapter 12.txt`  
**Depends on:** Chapters 6–8 (social accounts, Inngest)  
**Soft dependency:** Chapter 13 (billing) creates the real subscription flow, but **implement Ch 12 first** — manually seed a subscription row for testing (see "Known gaps" below). Chapter 13 replaces the manual row with real Clerk Billing.  
**Produces:** Auto-reply rules system, comment monitor cron job, AI-assisted replies

---

## Goal

Let users create **auto-reply rules** for their connected accounts. When someone comments on their post with a matching keyword, the system automatically responds. Premium users can also enable **AI-assisted replies** where Gemini crafts contextual responses.

This is a **premium feature** — free users see an upgrade prompt; pro users can create and manage rules.

---

## What gets built

### Database: new tables

**`auto_reply_rules`**
```sql
CREATE TABLE auto_reply_rules (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         TEXT NOT NULL REFERENCES users(id),
  account_id      TEXT NOT NULL REFERENCES social_accounts(id),
  trigger_type    TEXT NOT NULL,            -- 'keyword_match' | 'any_comment' | 'ai_assisted'
  keywords        TEXT[],                   -- array of trigger keywords (for keyword_match)
  reply_template  TEXT,                     -- static reply text (for keyword_match)
  ai_enabled      BOOLEAN DEFAULT FALSE,    -- let Gemini handle the reply
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

**`subscriptions`** (if not already created)
```sql
CREATE TABLE subscriptions (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         TEXT NOT NULL REFERENCES users(id),
  plan            TEXT NOT NULL DEFAULT 'free',  -- 'free' | 'pro'
  status          TEXT NOT NULL DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

### Auto-reply page (`/dashboard/auto-reply`)

| Element | Detail |
|---------|--------|
| **Premium gate** | If user is on free plan → show upgrade prompt with feature description |
| **Create rule button** | Opens dialog/form |
| **Rule form** | Select account, trigger type (keyword match / any comment / AI), enter keywords (tag input), enter reply template, toggle AI |
| **Rules list** | Cards showing each rule: account, trigger, keywords, reply, active toggle |
| **Edit/delete** | Inline edit, delete confirmation |
| **Active toggle** | Switch on/off without deleting |

### Inngest: comment-monitor cron

```ts
export const commentMonitor = inngest.createFunction(
  { id: "comment-monitor" },
  { cron: "*/15 * * * *" },  // every 15 minutes
  async ({ step }) => {
    // 1. Fetch all active auto_reply_rules
    // 2. For each rule, fetch recent comments from the platform API
    // 3. Check if any comment matches keywords (or is any comment for ai_assisted)
    // 4. If match: post reply using platform API
    //    - keyword_match → use reply_template
    //    - ai_assisted → call Gemini to generate contextual reply, then post
    // 5. Track processed comment IDs to avoid duplicate replies
  }
);
```

### Platform comment APIs

**X/Twitter:**
- Fetch mentions/replies: `GET https://api.x.com/2/users/:id/mentions`
- Reply to tweet: `POST https://api.x.com/2/tweets` with `reply.in_reply_to_tweet_id`

**Other platforms:** Each has its own comment API. Implement per platform as connected.

---

## Current repo status

**✅ Complete.** `AutoReplyBoard.tsx`, `auto_reply_rules` table, API routes, and Inngest `comment-monitor` cron. Pro plan gate on rule creation.

---

## Implementation tasks

1. **Add `auto_reply_rules` and `subscriptions` tables** to schema. Run `npm run db:push`.

2. **Implement subscription check helper** — `src/lib/subscription.ts`:
   ```ts
   export async function getUserPlan(userId: string): Promise<"free" | "pro"> {
     // Query subscriptions table
     // Return 'free' if no active pro subscription
   }
   ```

3. **Build auto-reply page:**
   - Check user plan; if free → render upgrade prompt card
   - If pro → show "Create Rule" button + rules list
   - Fetch rules from DB for current user

4. **Build create/edit rule dialog:**
   - Account selector (dropdown of connected accounts)
   - Trigger type selector
   - Keywords input (comma-separated or tag-style)
   - Reply template textarea (shown for keyword_match)
   - AI toggle switch
   - Validate: at least one keyword if trigger is `keyword_match`

5. **Build rules list:**
   - Card per rule showing account, trigger type, keywords, reply preview
   - Active/inactive toggle (PATCH to DB)
   - Edit button (opens dialog pre-filled)
   - Delete button (with confirmation)

6. **Create API routes:**
   - `POST /api/auto-reply/rules` — create rule
   - `GET /api/auto-reply/rules` — list user's rules
   - `PATCH /api/auto-reply/rules/[id]` — update (including toggle active)
   - `DELETE /api/auto-reply/rules/[id]` — delete

7. **Implement comment-monitor Inngest function:**
   - Register as cron in `src/lib/inngest/functions.ts`
   - Fetch active rules → for each, call platform API to get recent comments
   - Match keywords → post reply
   - For AI mode → call Gemini with comment context → post generated reply

8. **Verify in Inngest dev UI** — the `comment-monitor` function should appear and execute every 15 minutes.

---

## Known gaps in reference

- **Comment fetching is mock data** — the video explicitly shows that `fetchPlatformComments()` uses mock data and says "make sure it will execute properly." You must implement **real platform API calls** for each connected platform. This is the biggest gap in this chapter.
- **Duplicate reply prevention** — the video doesn't show how to track which comments have already been replied to. You need a mechanism: either store processed comment IDs in a new table, or track a `last_checked_at` timestamp per rule.
- **Subscription table seeding for testing** — the video manually inserts a subscription row in Drizzle Studio to test. Before Chapter 13 (Clerk Billing), you'll need to do the same. Insert a row with `plan: 'pro'` and your user ID.
- **AI reply quality** — no prompt engineering guidance is given. You'll need a good system prompt for Gemini: "You are replying to a social media comment on behalf of [brand]. Be helpful, brief, and match the platform's tone."
- **Rate limiting** — checking comments every 15 minutes across multiple accounts could hit API rate limits. Add error handling and backoff.
- **The video replaces BullMQ references with Inngest** — if you see any BullMQ mentions in Traycer tickets or old code, replace them with Inngest equivalents.

---

## Acceptance criteria

- [ ] Free users see an upgrade prompt on auto-reply page
- [ ] Pro users can create rules with keyword triggers
- [ ] Rules list shows all rules with correct status
- [ ] Toggle enables/disables rules in DB immediately
- [ ] Edit and delete work on existing rules
- [ ] Form validates: keyword_match requires at least one keyword
- [ ] Inngest dev UI shows `comment-monitor` function running on cron
- [ ] (With real API): matching comment triggers an actual reply
- [ ] AI-enabled rules generate contextual replies via Gemini
- [ ] `npm run db:push` creates new tables
- [ ] `npm run build` passes

---

**Next → [Chapter 13: Billing & Subscriptions](./chapter-13-billing.md)**
