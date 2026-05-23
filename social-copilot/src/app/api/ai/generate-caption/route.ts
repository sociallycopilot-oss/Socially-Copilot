import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { users } from "@/db/schema";
import { generateCaption, generatePostContent } from "@/lib/ai/gemini";
import { getUserId } from "@/lib/get-user-id";

type GenerateBody = {
  prompt: string;
  mode?: "caption" | "post";
};

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = (await request.json()) as GenerateBody;

    if (!body.prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    let tone: string | undefined;

    if (process.env.DATABASE_URL) {
      const [user] = await getDb()
        .select({ aiTone: users.aiTone })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      tone = user?.aiTone ?? undefined;
    }

    const text =
      body.mode === "post"
        ? await generatePostContent(body.prompt, tone)
        : await generateCaption(body.prompt, tone);

    return NextResponse.json({ text });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate caption";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
