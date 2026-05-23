import { and, count, eq, gte } from "drizzle-orm";

import { getDb } from "@/db";
import { posts, socialAccounts, subscriptions } from "@/db/schema";
import type { UserPlan } from "@/db/schema";

export async function getUserPlan(userId: string): Promise<UserPlan> {
  if (!process.env.DATABASE_URL) {
    return "free";
  }

  const db = getDb();
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(
      and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active"))
    )
    .limit(1);

  if (subscription?.plan === "pro") {
    return "pro";
  }

  return "free";
}

export async function countConnectedAccounts(userId: string) {
  if (!process.env.DATABASE_URL) {
    return 0;
  }

  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(socialAccounts)
    .where(eq(socialAccounts.userId, userId));

  return result?.value ?? 0;
}

export async function countMonthlyPosts(userId: string) {
  if (!process.env.DATABASE_URL) {
    return 0;
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(posts)
    .where(and(eq(posts.userId, userId), gte(posts.createdAt, startOfMonth)));

  return result?.value ?? 0;
}

export async function checkPlanLimit(
  userId: string,
  feature: "accounts" | "posts" | "auto-reply" | "ai-transforms"
): Promise<boolean> {
  const plan = await getUserPlan(userId);

  if (plan === "pro") {
    return true;
  }

  switch (feature) {
    case "accounts":
      return (await countConnectedAccounts(userId)) < 2;
    case "posts":
      return (await countMonthlyPosts(userId)) < 10;
    case "auto-reply":
    case "ai-transforms":
      return false;
    default:
      return false;
  }
}

export const PLAN_LIMITS = {
  free: {
    accounts: 2,
    postsPerMonth: 10,
    autoReply: false,
    aiTransforms: false,
  },
  pro: {
    accounts: Infinity,
    postsPerMonth: Infinity,
    autoReply: true,
    aiTransforms: true,
  },
} as const;
