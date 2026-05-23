import { and, count, eq, gte, lte } from "drizzle-orm";

import { getDb } from "@/db";
import { postTargets, posts } from "@/db/schema";

export type AnalyticsData = {
  stats: {
    total: number;
    published: number;
    scheduled: number;
    draft: number;
    failed: number;
  };
  dailyPublished: Array<{ date: string; count: number }>;
  platformBreakdown: Array<{ platform: string; count: number }>;
  recentPosts: Array<{
    id: string;
    content: string;
    status: string;
    createdAt: Date;
    scheduledAt: Date | null;
    platforms: string[];
  }>;
};

export async function getAnalytics(
  userId: string,
  from: Date,
  to: Date
): Promise<AnalyticsData> {
  const db = getDb();

  const userPosts = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.userId, userId),
        gte(posts.createdAt, from),
        lte(posts.createdAt, to)
      )
    );

  const stats = {
    total: userPosts.length,
    published: userPosts.filter((p) => p.status === "published").length,
    scheduled: userPosts.filter((p) => p.status === "scheduled").length,
    draft: userPosts.filter((p) => p.status === "draft").length,
    failed: userPosts.filter((p) => p.status === "failed").length,
  };

  const dailyMap = new Map<string, number>();
  for (const post of userPosts) {
    if (post.status === "published" && post.publishedAt) {
      const date = post.publishedAt.toISOString().slice(0, 10);
      dailyMap.set(date, (dailyMap.get(date) ?? 0) + 1);
    }
  }

  const dailyPublished = Array.from(dailyMap.entries())
    .map(([date, value]) => ({ date, count: value }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const platformRows = await db
    .select({
      platform: postTargets.platform,
      value: count(),
    })
    .from(postTargets)
    .innerJoin(posts, eq(postTargets.postId, posts.id))
    .where(
      and(
        eq(posts.userId, userId),
        gte(posts.createdAt, from),
        lte(posts.createdAt, to)
      )
    )
    .groupBy(postTargets.platform);

  const platformBreakdown = platformRows.map((row) => ({
    platform: row.platform,
    count: Number(row.value),
  }));

  const recent = userPosts
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 10);

  const recentPosts = await Promise.all(
    recent.map(async (post) => {
      const targets = await db
        .select({ platform: postTargets.platform })
        .from(postTargets)
        .where(eq(postTargets.postId, post.id));

      return {
        id: post.id,
        content: post.content,
        status: post.status,
        createdAt: post.createdAt,
        scheduledAt: post.scheduledAt,
        platforms: targets.map((t) => t.platform),
      };
    })
  );

  return { stats, dailyPublished, platformBreakdown, recentPosts };
}
