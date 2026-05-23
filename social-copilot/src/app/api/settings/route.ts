import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";

export async function GET() {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ preferences: null });
  }

  const [user] = await getDb()
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return NextResponse.json({ preferences: user ?? null });
}

type SettingsBody = {
  aiTone?: string;
  timezone?: string;
  notifyPublish?: boolean;
  notifyFailed?: boolean;
  notifyComments?: boolean;
  notifyDigest?: boolean;
};

export async function PATCH(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = (await request.json()) as SettingsBody;
  const db = getDb();

  const [user] = await db
    .update(users)
    .set({
      ...body,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();

  return NextResponse.json({ user });
}
