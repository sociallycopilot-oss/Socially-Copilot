import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { autoReplyRules } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import { checkPlanLimit } from "@/lib/subscription";
import { eq } from "drizzle-orm";

export async function GET() {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ rules: [] });
  }

  const rules = await getDb()
    .select()
    .from(autoReplyRules)
    .where(eq(autoReplyRules.userId, userId));

  return NextResponse.json({ rules });
}

type CreateRuleBody = {
  accountId: string;
  triggerType: string;
  keywords?: string[];
  replyTemplate?: string;
  aiEnabled?: boolean;
};

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const canUse = await checkPlanLimit(userId, "auto-reply");

  if (!canUse) {
    return NextResponse.json(
      { error: "Auto-reply requires a Pro plan" },
      { status: 403 }
    );
  }

  const body = (await request.json()) as CreateRuleBody;

  if (body.triggerType === "keyword_match" && !body.keywords?.length) {
    return NextResponse.json(
      { error: "Keyword match rules require at least one keyword" },
      { status: 400 }
    );
  }

  const [rule] = await getDb()
    .insert(autoReplyRules)
    .values({
      userId,
      accountId: body.accountId,
      triggerType: body.triggerType,
      keywords: body.keywords ?? [],
      replyTemplate: body.replyTemplate ?? null,
      aiEnabled: body.aiEnabled ?? false,
    })
    .returning();

  return NextResponse.json({ rule });
}
