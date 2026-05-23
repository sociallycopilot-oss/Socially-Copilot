# Chapter 17 — Connect YouTube Account

**Reference:** `Reference Chapters/Chapter 17.txt`  
**Depends on:** Chapter 6 (social accounts infrastructure), Chapter 8 (Inngest posting)  
**Produces:** YouTube OAuth via Google Cloud Platform, YouTube account connection, YouTube posting capability

---

## Goal

Add **YouTube** as the second fully functional platform. This follows the same OAuth pattern as X/Twitter (Chapter 6) but uses Google's OAuth2 flow and the YouTube Data API v3. After this chapter, users can connect their YouTube channel and post/schedule videos.

This chapter also serves as a **template for adding any future platform**: the OAuth helper pattern, callback flow, and account storage are the same.

---

## What gets built

### OAuth flow (Google/YouTube)

```
User clicks "Connect" on YouTube card
  → GET /api/oauth/youtube
    → Redirect to Google OAuth consent screen
      (client_id, redirect_uri, scopes, access_type=offline)

User authorizes on Google
  → Google redirects to /api/oauth/youtube/callback?code=...
    → Exchange code for access_token + refresh_token
    → Fetch YouTube channel info (name, avatar, channel ID)
    → Upsert into social_accounts (platform: 'youtube')
    → Redirect to /dashboard/accounts
```

### API routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/oauth/youtube` | GET | Start Google OAuth2 flow |
| `/api/oauth/youtube/callback` | GET | Handle callback, exchange tokens, save account |

### OAuth helper

```
src/lib/oauth/youtube.ts
├── getAuthorizationUrl()     → Google OAuth consent URL
├── exchangeCodeForTokens()   → POST to Google token endpoint
└── fetchChannelInfo()        → YouTube Data API v3: channels.list
```

### YouTube Data API scopes

| Scope | Purpose |
|-------|---------|
| `https://www.googleapis.com/auth/youtube.readonly` | Read channel info |
| `https://www.googleapis.com/auth/youtube.upload` | Upload videos |
| `https://www.googleapis.com/auth/youtube.force-ssl` | Manage comments (for auto-reply) |
| `https://www.googleapis.com/auth/userinfo.profile` | User profile info |

### Inngest: YouTube publishing

Update `src/lib/inngest/functions.ts` `publish-post` function to handle YouTube:

```ts
case "youtube":
  // YouTube posting is video upload via YouTube Data API
  // For text-only "community posts" — YouTube API support is limited
  // For video: use resumable upload to videos.insert endpoint
  break;
```

> **Note:** YouTube doesn't have a simple "text post" API like Twitter. YouTube publishing primarily means **video uploads**. Community posts (text/image) have limited API support. Design your compose page to handle this: if YouTube is selected, require a video file.

---

## New environment variables

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## Current repo status

**✅ Complete (structure-first).** All routes, pages, and integrations are built. Full end-to-end verification requires API keys and production deploy (Chapters 17–18).

---

## External setup required: Google Cloud Platform

### Step-by-step GCP configuration

1. **Go to** [console.cloud.google.com](https://console.cloud.google.com).

2. **Enable YouTube Data API v3:**
   - Search "YouTube Data API v3" in the API Library
   - Click **Enable**

3. **Create OAuth consent screen:**
   - APIs & Services → OAuth consent screen → Create
   - User type: External (or Internal for testing)
   - App name: "Social Copilot"
   - Scopes: add `youtube.readonly`, `youtube.upload`, `youtube.force-ssl`, `userinfo.profile`
   - Authorized domains: your domain (ngrok for dev)
   - Test users: add your Gmail address (required during testing/unverified status)

4. **Create OAuth credentials:**
   - APIs & Services → Credentials → Create Credentials → OAuth client ID
   - Application type: Web application
   - Name: "Social Copilot"
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URI: `http://localhost:3000/api/oauth/youtube/callback`
   - Copy **Client ID** and **Client Secret**

5. **Add test users** (while app is in testing mode):
   - OAuth consent screen → Audience → Add test users
   - Add the Gmail addresses that have YouTube channels you want to test with

6. **Data access scopes:**
   - May need to add sensitive scopes for upload
   - Until app is verified by Google, only test users can authorize

> **Important:** When moving to production, you must get Google to verify your app. This requires a privacy policy, homepage, and review process. During development, the "testing" status is sufficient.

---

## Implementation tasks

1. **Add environment variables** to `.env.local`:
   ```env
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-...
   ```

2. **Create YouTube OAuth helper** — `src/lib/oauth/youtube.ts`:
   - `getAuthorizationUrl()`:
     ```
     https://accounts.google.com/o/oauth2/v2/auth?
       client_id=...&
       redirect_uri=.../api/oauth/youtube/callback&
       response_type=code&
       scope=...&
       access_type=offline&
       prompt=consent
     ```
   - `exchangeCodeForTokens(code)`:
     ```
     POST https://oauth2.googleapis.com/token
     Body: code, client_id, client_secret, redirect_uri, grant_type=authorization_code
     ```
   - `fetchChannelInfo(accessToken)`:
     ```
     GET https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true
     Headers: Authorization: Bearer <token>
     ```

3. **Create `/api/oauth/youtube/route.ts`** (GET) — redirect to Google OAuth.

4. **Create `/api/oauth/youtube/callback/route.ts`** (GET):
   - Exchange code for tokens
   - Fetch channel info (name, thumbnail, channel ID)
   - Upsert `social_accounts` row with `platform: 'youtube'`
   - Redirect to `/dashboard/accounts`

5. **Update accounts page** — YouTube card should show connected channel info when connected.

6. **Update Inngest publish function** — add YouTube case for video upload (if applicable).

7. **Update `next.config.ts`** — add Google image domains (`yt3.ggpht.com`, `lh3.googleusercontent.com`) to `images.domains`.

8. **Test the full flow:**
   - Click Connect on YouTube → Google consent → authorize → redirected back → "Connected" shows channel name and avatar

---

## Known gaps in reference

- **Access blocked on first try** — the video shows "access is blocked" because the OAuth consent screen wasn't fully configured. Make sure to complete ALL GCP steps (consent screen, scopes, test users, credentials) before testing.
- **Redirect URI must match exactly** — Google is strict. The redirect URI in GCP console must match `NEXT_PUBLIC_APP_URL + /api/oauth/youtube/callback` exactly. In dev, use `http://localhost:3000` (not ngrok) unless you configured ngrok as the authorized origin.
- **`access_type=offline`** is essential — this gives you a `refresh_token` so you can post on behalf of the user later without them being online.
- **YouTube posting is video-centric** — unlike Twitter where you POST text, YouTube's API is designed for video uploads. If your app is primarily text/image posts, you'll need to handle this gracefully (show a message like "YouTube requires video content" or implement community post support if available).
- **The video copies the client secret immediately** and warns that it won't be visible again. Actually, Google does let you re-view the secret in the credentials panel, but it's good practice to save it right away.
- **Token refresh** — Google access tokens expire after 1 hour. You need `refresh_token` (obtained with `access_type=offline`) to get new access tokens. Implement a refresh helper.

---

## Template for adding more platforms

This chapter establishes the pattern. For any new platform (Instagram, TikTok, LinkedIn, Facebook):

1. Create `src/lib/oauth/[platform].ts` with `getAuthorizationUrl()`, `exchangeCodeForTokens()`, `fetchProfile()`
2. Create `/api/oauth/[platform]/route.ts` (GET → start OAuth)
3. Create `/api/oauth/[platform]/callback/route.ts` (GET → exchange + save)
4. Add platform-specific publish logic to Inngest function
5. Add image domains to `next.config.ts`
6. Configure API keys in the platform's developer portal

---

## Acceptance criteria

- [ ] YouTube card on accounts page shows "Connect" button
- [ ] Clicking Connect redirects to Google OAuth consent
- [ ] After authorization, YouTube card shows "Connected" with channel name and avatar
- [ ] `social_accounts` table has a row with `platform: 'youtube'` and real data
- [ ] "Disconnect" removes the YouTube connection
- [ ] Token includes refresh_token for offline access
- [ ] `npm run build` passes

---

**Next → [Chapter 18: Deploy](./chapter-18-deploy.md)**
