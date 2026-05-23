# Chapter 6 — Connect Social Media Accounts (X/Twitter)

**Reference:** `Reference Chapters/Chapter6.txt`  
**Depends on:** Chapters 1–5 (especially Chapter 3 for database)  
**Produces:** OAuth connection flow for X/Twitter, accounts management page, `social_accounts` table

---

## Goal

Let users **connect their social media accounts** to Social Copilot via OAuth. This chapter focuses on **X/Twitter** as the first fully wired platform. Other platforms (LinkedIn, Instagram, YouTube, TikTok, Facebook) get placeholder cards with a "Coming Soon" state — YouTube is done in Chapter 17.

This is the first chapter with **real external API integration**. It's critical infrastructure: every later feature (posting, scheduling, auto-reply) depends on having connected accounts with valid tokens.

---

## What gets built

### Database: `social_accounts` table

**Drizzle schema** (add to `src/db/schema.ts`):

```ts
export const socialAccounts = pgTable("social_accounts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  platformUserId: text("platform_user_id"),
  accountName: text("account_name"),
  profileImage: text("profile_image"),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

Equivalent SQL (for understanding only — Drizzle generates this via `db:push`):

```sql
CREATE TABLE social_accounts (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id),
  platform        TEXT NOT NULL,
  platform_user_id TEXT,
  account_name    TEXT,
  profile_image   TEXT,
  access_token    TEXT NOT NULL,
  refresh_token   TEXT,
  token_expires_at TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

### API routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/oauth/twitter` | GET | Start OAuth2 flow — redirect to X authorization |
| `/api/oauth/twitter/callback` | GET | Handle callback — exchange code for tokens, save to DB |

### OAuth2 flow (X/Twitter)

```
User clicks "Connect" on Twitter card
  → GET /api/oauth/twitter
    → Generate PKCE code_verifier + code_challenge
    → Store code_verifier in cookie/session
    → Redirect to https://twitter.com/i/oauth2/authorize
      (client_id, redirect_uri, scope, code_challenge)

User authorizes on Twitter
  → Twitter redirects to /api/oauth/twitter/callback?code=...
    → Exchange code + code_verifier for access_token + refresh_token
    → Fetch user profile from Twitter API
    → Upsert into social_accounts (real data, NOT mock)
    → Redirect to /dashboard/accounts
```

### Updated accounts page (`/dashboard/accounts`)

- Grid of platform cards (X/Twitter, LinkedIn, Instagram, YouTube, TikTok, Facebook)
- Each card shows: platform logo, name, connection status
- Connected: green badge, profile image, account name, "Disconnect" button
- Not connected: "Connect" button triggering OAuth
- Expired token: warning badge + "Reconnect" CTA

---

## New environment variables

```env
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=https://your-ngrok-url.ngrok-free.app   # or localhost:3000
```

---

## Current repo status

**✅ Complete.** Twitter OAuth wired end-to-end. Other platforms show placeholder cards with "Coming Soon."

| Item | Status | Notes |
|------|--------|-------|
| `social_accounts` table | ✅ | In `src/db/schema.ts` — run `npm run db:push` |
| Twitter OAuth routes | ✅ | `/api/oauth/twitter` + `/callback` |
| OAuth helper | ✅ | `src/lib/oauth/twitter.ts` with PKCE |
| Accounts page | ✅ | Real connection status from DB |
| Disconnect API | ✅ | `DELETE /api/social-accounts/[id]` |
| Profile images | ✅ | `pbs.twimg.com` in `next.config.ts` |
| Other platforms | ✅ | Cards with disabled "Coming Soon" button |
| Dev auth bypass | ✅ | `getUserId()` supports `AUTH_BYPASS` dev user |

---

## External setup required

### X/Twitter Developer Portal

1. Go to [developer.x.com](https://developer.x.com) → Developer Portal → Apps → **Create App**.
2. App name: "Social Copilot" (or similar).
3. Under **User authentication settings → Set up:**
   - App permissions: **Read and Write and Direct Message**
   - Type of App: **Web App**
   - Callback URL: `https://<your-ngrok-url>/api/oauth/twitter/callback`
   - Website URL: `https://<your-ngrok-url>`
4. Copy **Client ID** and **Client Secret** → `.env.local`.
5. **Important:** X API has a paid tier for posting. Free tier allows reading. Check your plan.

> **When ngrok restarts, the URL changes.** You must update the callback URL in the X developer portal and `NEXT_PUBLIC_APP_URL` in `.env.local` every time.

---

## Implementation tasks

1. **Add `social_accounts` table** to `src/db/schema.ts` (see schema above).

2. **Run `npm run db:push`** to create the table in Neon.

3. **Create OAuth helper** — `src/lib/oauth/twitter.ts`:
   - `getAuthorizationUrl()` — builds Twitter OAuth2 URL with PKCE
   - `exchangeCodeForToken(code, codeVerifier)` — POST to Twitter token endpoint
   - `fetchUserProfile(accessToken)` — GET user info from Twitter API

4. **Create `/api/oauth/twitter/route.ts`** (GET):
   - Generate PKCE pair
   - Store `code_verifier` in an HTTP-only cookie
   - Redirect to Twitter authorization URL

5. **Create `/api/oauth/twitter/callback/route.ts`** (GET):
   - Read `code` from query params
   - Read `code_verifier` from cookie
   - Exchange for tokens
   - Fetch real user profile (name, avatar, platform user ID) — **not mock data**
   - Upsert into `social_accounts`
   - Redirect to `/dashboard/accounts`

6. **Update `/dashboard/accounts/page.tsx`:**
   - Fetch user's connected accounts from DB
   - Render platform cards with real connection status
   - "Connect" triggers the OAuth route
   - "Disconnect" deletes the social_accounts row

7. **Add image domain whitelist** — in `next.config.ts`, add `pbs.twimg.com` (Twitter profile images) to `images.domains`.

8. **Add social media icons** — use `lucide-react` where available, or install `hugeicons-react` for platform-specific icons (video recommends this).

---

## Known gaps in reference

- **Mock data problem:** The video shows that the initial implementation saves mock account names and profile images instead of real Twitter API data. The video then fixes this by telling the AI agent to "replace with actual information from Twitter API." **Build it correctly from the start** — always fetch real profile data in the callback.
- **Other platforms are stubs:** LinkedIn gets a partial OAuth helper in the video but is not fully tested. Instagram, TikTok, Facebook are just cards. You must implement each platform's OAuth flow separately when ready (YouTube is done in Chapter 17).
- **Token refresh:** The video mentions tokens expire after ~30 days and shows a "reconnect" warning. Your implementation should store `token_expires_at` and check it. A proper production app would auto-refresh tokens before expiry — this is not covered in the course.
- **Database push timing:** If you get errors about missing tables, make sure you ran `npm run db:push` after adding the new schema.
- **Redirect after OAuth:** The video notes the redirect URL sometimes goes to the wrong place because `NEXT_PUBLIC_APP_URL` is set to ngrok but the browser is on localhost. Be consistent — use the same host for browsing and for OAuth.

---

## Acceptance criteria

- [ ] Accounts page shows all platform cards
- [ ] Clicking "Connect" on Twitter initiates OAuth flow (redirects to Twitter)
- [ ] After authorizing, user is redirected back; Twitter card shows "Connected" with real profile name and image
- [ ] Connected account row exists in `social_accounts` table with real data (not mock)
- [ ] "Disconnect" removes the connection
- [ ] Other platforms show "Connect" but are not yet functional
- [ ] `npm run db:push` creates `social_accounts` table without errors
- [ ] `npm run build` passes

---

**Next → [Chapter 7: Compose Post](./chapter-07-compose-post.md)**
