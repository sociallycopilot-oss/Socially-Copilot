import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { media, postTargets, posts, socialAccounts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import type { PostStatus } from "@/db/schema";
import { inngest, PUBLISH_POST_EVENT } from "@/lib/inngest/client";

type RouteParams = {
  params: Promise<{ id: string }>;
};

type UpdatePostBody = {
  content: string;
  status: PostStatus;
  scheduledAt?: string | null;
  accountIds: string[];
  mediaItems?: Array<{
    url: string;
    fileId?: string;
    type?: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const [post] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);

  if (!post) {
    return new Response("Not found", { status: 404 });
  }

  const targets = await db
    .select()
    .from(postTargets)
    .where(eq(postTargets.postId, id));

  const mediaItems = await db.select().from(media).where(eq(media.postId, id));

  return NextResponse.json({ post, targets, media: mediaItems });
}

export async function PUT(request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as UpdatePostBody;
  const db = getDb();

  const [existing] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);

  if (!existing) {
    return new Response("Not found", { status: 404 });
  }

  const selectedAccounts = await db
    .select()
    .from(socialAccounts)
    .where(eq(socialAccounts.userId, userId));

  const selected = selectedAccounts.filter((account) =>
    body.accountIds.includes(account.id)
  );

  if (selected.length !== body.accountIds.length) {
    return NextResponse.json(
      { error: "One or more selected accounts are invalid" },
      { status: 400 }
    );
  }

  const scheduledAt =
    body.status === "scheduled" && body.scheduledAt
      ? new Date(body.scheduledAt)
      : null;

  const [post] = await db
    .update(posts)
    .set({
      content: body.content.trim(),
      status: body.status,
      scheduledAt,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id))
    .returning();

  await db.delete(postTargets).where(eq(postTargets.postId, id));
  await db.delete(media).where(eq(media.postId, id));

  await db.insert(postTargets).values(
    selected.map((account) => ({
      postId: id,
      platform: account.platform,
      accountId: account.id,
      status: "pending",
    }))
  );

  if (body.mediaItems?.length) {
    await db.insert(media).values(
      body.mediaItems.map((item) => ({
        postId: id,
        url: item.url,
        fileId: item.fileId ?? null,
        type: item.type ?? "image",
      }))
    );
  }

  if (body.status === "scheduled") {
    await inngest.send({
      name: PUBLISH_POST_EVENT,
      data: {
        postId: id,
        scheduledAt: scheduledAt?.toISOString() ?? null,
      },
    });
  }

  return NextResponse.json({ post });
}

type PatchPostBody = {
  scheduledAt: string;
};

export async function PATCH(request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as PatchPostBody;
  const db = getDb();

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
      { error: "Published posts cannot be rescheduled" },
      { status: 400 }
    );
  }

  const scheduledAt = new Date(body.scheduledAt);

  const [post] = await db
    .update(posts)
    .set({
      scheduledAt,
      status: "scheduled",
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id))
    .returning();

  return NextResponse.json({ post });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const deleted = await db
    .delete(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .returning({ id: posts.id });

  if (deleted.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(null, { status: 204 });
}
