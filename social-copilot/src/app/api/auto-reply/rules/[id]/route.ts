import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { autoReplyRules } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as Partial<{
    triggerType: string;
    keywords: string[];
    replyTemplate: string;
    aiEnabled: boolean;
    isActive: boolean;
  }>;

  const [rule] = await getDb()
    .update(autoReplyRules)
    .set({ ...body, updatedAt: new Date() })
    .where(and(eq(autoReplyRules.id, id), eq(autoReplyRules.userId, userId)))
    .returning();

  if (!rule) {
    return new Response("Not found", { status: 404 });
  }

  return NextResponse.json({ rule });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;

  const deleted = await getDb()
    .delete(autoReplyRules)
    .where(and(eq(autoReplyRules.id, id), eq(autoReplyRules.userId, userId)))
    .returning({ id: autoReplyRules.id });

  if (deleted.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(null, { status: 204 });
}
