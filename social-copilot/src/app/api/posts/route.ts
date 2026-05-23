import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { media, postTargets, posts, socialAccounts } from "@/db/schema";
import { ensureUserRecord, getUserId } from "@/lib/get-user-id";
import { inngest, PUBLISH_POST_EVENT } from "@/lib/inngest/client";
import { checkPlanLimit } from "@/lib/subscription";
import type { PostStatus } from "@/db/schema";

type CreatePostBody = {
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

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as CreatePostBody;

    if (!body.content?.trim()) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    if (!body.accountIds?.length) {
      return NextResponse.json(
        { error: "Select at least one connected account" },
        { status: 400 }
      );
    }

    await ensureUserRecord(userId);

    const withinPostLimit = await checkPlanLimit(userId, "posts");

    if (!withinPostLimit) {
      return NextResponse.json(
        {
          error:
            "Monthly post limit reached on the Free plan. Upgrade to Pro on Billing.",
        },
        { status: 403 }
      );
    }

    const db = getDb();
    const now = new Date();
    const scheduledAt =
      body.status === "scheduled" && body.scheduledAt
        ? new Date(body.scheduledAt)
        : null;

    if (body.status === "scheduled" && !scheduledAt) {
      return NextResponse.json(
        { error: "Scheduled posts require a date and time" },
        { status: 400 }
      );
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

    const [post] = await db
      .insert(posts)
      .values({
        userId,
        content: body.content.trim(),
        status: body.status,
        scheduledAt,
        updatedAt: now,
      })
      .returning();

    await db.insert(postTargets).values(
      selected.map((account) => ({
        postId: post.id,
        platform: account.platform,
        accountId: account.id,
        status: "pending",
      }))
    );

    if (body.mediaItems?.length) {
      await db.insert(media).values(
        body.mediaItems.map((item) => ({
          postId: post.id,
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
          postId: post.id,
          scheduledAt: scheduledAt?.toISOString() ?? null,
        },
      });
    }

    return NextResponse.json({ post });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create post";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ posts: [] });
  }

  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const status = searchParams.get("status");

  const db = getDb();
  const userPosts = await db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId));

  const targetsByPost = await Promise.all(
    userPosts.map(async (post) => {
      const targets = await db
        .select()
        .from(postTargets)
        .where(eq(postTargets.postId, post.id));

      return { post, targets };
    })
  );

  const filtered = targetsByPost.filter(({ post }) => {
    if (status && status !== "all" && post.status !== status) {
      return false;
    }

    if (!start || !end) {
      return true;
    }

    const date = post.scheduledAt ?? post.createdAt;
    const time = new Date(date).getTime();
    return time >= new Date(start).getTime() && time <= new Date(end).getTime();
  });

  return NextResponse.json({
    posts: filtered.map(({ post, targets }) => ({ ...post, targets })),
  });
}
