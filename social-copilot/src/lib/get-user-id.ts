import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { users } from "@/db/schema";
import { isAuthBypassEnabled } from "@/lib/auth-config";

const DEV_BYPASS_USER_ID = "dev-bypass-user";
const DEV_BYPASS_USER_EMAIL = "dev@social-copilot.local";

export async function getUserId(): Promise<string | null> {
  if (isAuthBypassEnabled()) {
    return DEV_BYPASS_USER_ID;
  }

  const { userId } = await auth();
  return userId;
}

export async function ensureUserRecord(userId: string, email?: string) {
  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (existing.length > 0) {
    return;
  }

  await db.insert(users).values({
    id: userId,
    email: email ?? DEV_BYPASS_USER_EMAIL,
  });
}

export { DEV_BYPASS_USER_ID };
