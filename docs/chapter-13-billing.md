# Chapter 13 — Billing & Subscriptions (Clerk Billing)

**Reference:** `Reference Chapters/Chapter13.txt`  
**Depends on:** Chapter 3 (Clerk auth, webhooks), Chapter 12 (subscriptions table)  
**Produces:** Pricing plans, checkout flow, subscription management, plan-based feature gating

---

## Goal

Monetize the app with a **free/pro subscription model** using Clerk Billing (which wraps Stripe). Free users get limited access; pro users unlock everything. The billing page shows current plan, upgrade option, and payment history.

---

## What gets built

### Clerk Billing setup (external)

| Step | Where |
|------|-------|
| Enable billing | Clerk dashboard → Configuration → Billing → Enable |
| Create "Free" plan | Name: Free, Price: $0, Features: 2 social accounts, limited posts |
| Create "Pro" plan | Name: Pro, Price: e.g. $9.99/mo, Features: 5+ accounts, unlimited posts, auto-reply, AI |
| Add features to plans | List features visible on pricing table |
| Connect Stripe | Clerk Billing settings → Payment provider → Stripe (production only; test mode for dev) |

### Webhook updates

In Clerk dashboard → Webhooks → edit your existing endpoint → **subscribe to additional events:**
- `subscription.created`
- `subscription.updated`
- `subscription.deleted`

Update `src/app/api/webhooks/clerk/route.ts` to handle these events:
```ts
case "subscription.created":
case "subscription.updated":
  // Upsert into subscriptions table: userId, plan, status
  break;
case "subscription.deleted":
  // Set plan to 'free' or delete subscription row
  break;
```

### Billing page (`/dashboard/billing`)

| Element | Detail |
|---------|--------|
| **Current plan card** | Shows "Free" or "Pro" with feature list |
| **Usage stats** | Posts used this month, accounts connected, limits |
| **Upgrade button** | Opens Clerk `<PricingTable />` component or custom dialog |
| **Pricing table** | Clerk's prebuilt `<PricingTable />` component showing plans |
| **Payment history** | Via Clerk `<UserProfile />` billing tab, or custom query |
| **Manage subscription** | Link to Clerk's user billing portal |

### Plan enforcement (throughout the app)

| Feature | Free limit | Pro limit |
|---------|-----------|-----------|
| Connected accounts | 2 | 5+ (or unlimited) |
| Posts per month | 10 | Unlimited |
| AI caption generation | Limited | Unlimited |
| Auto-reply rules | Blocked | Full access |
| ImageKit AI transforms | Limited | Full access |
| Scheduling | Basic | Advanced |

### Enforcement helper

```ts
// src/lib/subscription.ts
export async function checkPlanLimit(userId: string, feature: string): Promise<boolean> {
  const plan = await getUserPlan(userId);
  if (plan === "pro") return true;
  
  // Check feature-specific limits for free plan
  switch (feature) {
    case "accounts": return (await countConnectedAccounts(userId)) < 2;
    case "posts": return (await countMonthlyPosts(userId)) < 10;
    case "auto-reply": return false;
    // ...
  }
}
```

Apply this check in:
- Account connection (Chapter 6)
- Post creation (Chapter 7)
- Auto-reply page (Chapter 12)
- AI features (Chapters 7, 11)

---

## Current repo status

**✅ Complete.** `BillingContent.tsx` with plan cards and Clerk `<PricingTable />`, `subscriptions` table, and Clerk billing webhook handlers.

---

## Implementation tasks

1. **Configure Clerk Billing** in the Clerk dashboard (see steps above).

2. **Create plans** with features and pricing.

3. **Update webhook handler** — add `subscription.created`, `subscription.updated`, `subscription.deleted` cases to the Clerk webhook route. These should upsert/delete the `subscriptions` table.

4. **Update Clerk webhook subscription** — in Clerk dashboard, add the subscription events to your existing webhook endpoint.

5. **Build billing page:**
   - Fetch user's current subscription from DB
   - Display current plan card with features
   - "Upgrade" button opens Clerk `<PricingTable />` (this is a client component from `@clerk/nextjs`)
   - Checkout happens inline via Clerk — no custom Stripe integration needed
   - After payment, Clerk fires webhook → updates DB

6. **Implement `<PricingTable />`:**
   ```tsx
   "use client";
   import { PricingTable } from "@clerk/nextjs";
   
   export function UpgradeModal() {
     return <PricingTable />;
   }
   ```
   Note: This must be in a **client component** with `"use client"`.

7. **Add plan enforcement** across the app:
   - `/dashboard/accounts` — disable "Connect" if at account limit
   - `/dashboard/new-post` (compose) — show limit warning if post quota reached
   - `/dashboard/auto-reply` — gate behind pro plan (Chapter 12)
   - AI features — show "Upgrade" if free user tries premium AI

8. **Add manage subscription** — use Clerk's `<UserProfile />` component or link to billing portal.

9. **Test with Clerk test card** — Clerk provides a test card for development: just click "Pay with test card" during checkout.

---

## Known gaps in reference

- **Pricing table not showing initially** — the video discovers the `<PricingTable />` component needs to be inside a **client component**, not a server component. Use `"use client"` directive.
- **Plan not updating after payment** — the video discovers that the subscription webhook events weren't subscribed. You must go to Clerk dashboard → Webhooks → add `subscription.*` events. Without this, the DB never learns about the new subscription.
- **Free plan row not auto-created** — when a user signs up, there's no subscription row (they're implicitly free). Your `getUserPlan()` function must return `"free"` when no row exists.
- **Billing history is minimal** — the video uses Clerk's built-in billing UI in the user profile. For a custom billing history page, you'd need to query Stripe directly — this is not covered.
- **Pro plan definition** — the video checks for `plan === "pro"` in code. Make sure the plan slug in Clerk matches exactly what your code checks.

---

## Acceptance criteria

- [ ] Billing page shows current plan (free or pro)
- [ ] Upgrade button opens Clerk pricing table
- [ ] Completing checkout (test card) upgrades user to pro
- [ ] Subscription webhook fires and updates `subscriptions` table
- [ ] After upgrade, billing page shows "Pro" plan
- [ ] Free users are blocked from auto-reply features
- [ ] Free users see account/post limits enforced
- [ ] Pro users have unrestricted access
- [ ] Downgrading/canceling reverts to free
- [ ] `npm run build` passes

---

**Next → [Chapter 14: Analytics Dashboard](./chapter-14-analytics.md)**
