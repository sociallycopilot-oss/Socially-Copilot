import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import { inngest, PUBLISH_POST_EVENT } from "@/lib/inngest/client";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const db = getDb();
  const now = new Date();

  const [existing] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);

  if (!existing) {
    return new Response("Not found", { status: 404 });
  }

  if (existing.status === "published") {
    return NextResponse.json(
      { error: "Post is already published" },
      { status: 400 }
    );
  }

  const [post] = await db
    .update(posts)
    .set({
      status: "scheduled",
      scheduledAt: now,
      updatedAt: now,
    })
    .where(eq(posts.id, id))
    .returning();

  await inngest.send({
    name: PUBLISH_POST_EVENT,
    data: {
      postId: id,
      scheduledAt: now.toISOString(),
    },
  });

  return NextResponse.json({ post });
}
