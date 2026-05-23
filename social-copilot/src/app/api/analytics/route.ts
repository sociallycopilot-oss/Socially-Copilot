import { NextResponse } from "next/server";

import { getAnalytics } from "@/lib/analytics";
import { getUserId } from "@/lib/get-user-id";

export async function GET(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      stats: { total: 0, published: 0, scheduled: 0, draft: 0, failed: 0 },
      dailyPublished: [],
      platformBreakdown: [],
      recentPosts: [],
    });
  }

  const { searchParams } = new URL(request.url);
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const to = toParam ? new Date(toParam) : new Date();
  const from = fromParam
    ? new Date(fromParam)
    : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);

  const data = await getAnalytics(userId, from, to);

  return NextResponse.json(data);
}
