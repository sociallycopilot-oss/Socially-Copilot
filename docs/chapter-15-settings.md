# Chapter 15 — Settings Page

**Reference:** `Reference Chapters/Chapter 15.txt`  
**Depends on:** Chapter 3 (Clerk auth for profile), optionally Chapter 13 (subscription info)  
**Produces:** Full settings page with profile management, notification preferences, and app preferences

---

## Goal

Give users a **Settings** page with three sections: profile management (via Clerk), notification preferences (optionally via Plunk email), and app preferences (AI tone, timezone, defaults).

---

## What gets built

### Settings page (`/dashboard/settings`)

| Section | Content |
|---------|---------|
| **Profile** | Clerk `<UserProfile />` component — handles name, email, avatar, password, connected accounts, billing |
| **Notifications** | Toggle switches: email on post published, email on post failed, email on new comment, weekly digest |
| **Preferences** | AI tone selector (Professional / Casual / Friendly / Witty), default timezone dropdown, default scheduling time |

### Notifications backend (optional — Plunk)

If you implement email notifications:

```env
PLUNK_API_KEY=    # from app.useplunk.com
```

```ts
// src/lib/email.ts
import Plunk from "@plunk/node";

const plunk = new Plunk(process.env.PLUNK_API_KEY!);

export async function sendNotification(to: string, subject: string, body: string) {
  await plunk.emails.send({ to, subject, body });
}
```

### User preferences storage

Preferences need to persist. Options:
1. **Add columns to `users` table:** `ai_tone`, `timezone`, `notify_on_publish`, etc.
2. **Create a `user_preferences` table** with key-value pairs.
3. **Store in Clerk user metadata** via `clerkClient.users.updateUser()`.

Recommended: add columns to `users` table for simplicity:

```sql
ALTER TABLE users ADD COLUMN ai_tone TEXT DEFAULT 'professional';
ALTER TABLE users ADD COLUMN timezone TEXT DEFAULT 'UTC';
ALTER TABLE users ADD COLUMN notify_publish BOOLEAN DEFAULT TRUE;
ALTER TABLE users ADD COLUMN notify_failed BOOLEAN DEFAULT TRUE;
ALTER TABLE users ADD COLUMN notify_comments BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN notify_digest BOOLEAN DEFAULT FALSE;
```

---

## Current repo status

**✅ Complete.** `SettingsTabs.tsx` with Profile, Notifications, and Preferences tabs. `/api/settings` persists user preferences (`aiTone`, `timezone`, notification flags).

---

## Implementation tasks

1. **Update `users` schema** — add preference columns (see above). Run `npm run db:push`.

2. **Build settings page** with three tab sections (use shadcn `Tabs`):

3. **Profile tab:**
   - Render Clerk `<UserProfile />` component
   - This gives users full control over their Clerk profile, including billing if Chapter 13 is done
   - Must be a client component

4. **Notifications tab:**
   - Fetch current notification preferences from `users` table
   - Toggle switches for each notification type
   - "Save" button → API call to update `users` row
   - If Plunk is configured, notifications are actually sent from Inngest functions (e.g., after post publish, send email)

5. **Preferences tab:**
   - AI tone: dropdown or radio group (Professional, Casual, Friendly, Witty)
   - Timezone: dropdown with common timezones (or use `Intl.supportedValuesOf('timeZone')`)
   - "Save Changes" button → update `users` row

6. **Create API route** — `PATCH /api/settings` to update user preferences.

7. **Wire preferences into AI generation** — when generating captions (Chapter 7), include the user's AI tone in the Gemini prompt: "Write in a {tone} tone."

8. **Wire timezone into scheduling** — when displaying scheduled times, convert to user's timezone.

---

## New environment variable (optional)

```env
PLUNK_API_KEY=    # Only if implementing email notifications
```

### Plunk setup (optional)

1. Go to [useplunk.com](https://useplunk.com) or [app.useplunk.com](https://app.useplunk.com).
2. Create account → copy Secret Key.
3. Add to `.env.local`.

---

## Known gaps in reference

- **The video is very short on this chapter** (24 lines of transcript). It says "tell the AI agent to add settings features" and shows the result. The implementation detail is entirely up to you.
- **Notification sending is placeholder** — the video mentions Plunk but doesn't show working email sends. The toggles save preferences, but actually sending emails requires wiring Plunk calls into your Inngest functions (e.g., after `publish-post` completes, check user prefs, send email).
- **No specific notification templates** — you'll need to design email content for each notification type.
- **Timezone handling** is mentioned but not implemented in the video. This matters for scheduled posts — a user in PST scheduling for "9 AM" expects PST, not UTC.

---

## Acceptance criteria

- [ ] Settings page has three organized sections (Profile, Notifications, Preferences)
- [ ] Profile section renders Clerk `<UserProfile />`
- [ ] Notification toggles save to database
- [ ] Preference changes (AI tone, timezone) save to database
- [ ] AI tone preference is used in caption generation prompts
- [ ] "Save Changes" shows success feedback (toast)
- [ ] Page loads with current user's saved preferences
- [ ] `npm run build` passes

---

**Next → [Chapter 16: App Overview / QA](./chapter-16-app-overview.md)**
