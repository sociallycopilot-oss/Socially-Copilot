import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { media, postTargets, posts, socialAccounts } from "@/db/schema";
import { inngest, PUBLISH_POST_EVENT } from "@/lib/inngest/client";
import { publishTweet } from "@/lib/publish/twitter";
import { publishYouTubeVideo } from "@/lib/publish/youtube";

type PublishTargetResult = {
  targetId: string;
  platform: string;
  success: boolean;
  errorMessage?: string;
};

async function loadPostBundle(postId: string) {
  const db = getDb();

  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  if (!post) {
    throw new Error(`Post not found: ${postId}`);
  }

  const targets = await db
    .select()
    .from(postTargets)
    .where(eq(postTargets.postId, postId));

  const mediaItems = await db
    .select()
    .from(media)
    .where(eq(media.postId, postId));

  return { post, targets, mediaItems };
}

export const publishPost = inngest.createFunction(
  { id: "publish-post", triggers: [{ event: PUBLISH_POST_EVENT }] },
  async ({ event, step }) => {
    const postId = event.data.postId as string;

    const bundle = await step.run("fetch-post", async () => {
      return loadPostBundle(postId);
    });

    const scheduleTime = bundle.post.scheduledAt
      ? new Date(bundle.post.scheduledAt)
      : null;

    if (scheduleTime && scheduleTime.getTime() > Date.now()) {
      await step.sleepUntil("wait-for-schedule", scheduleTime);
    }

    const mediaUrls = bundle.mediaItems
      .filter((item) => item.type !== "video")
      .map((item) => item.url);

    const videoMedia = bundle.mediaItems.find((item) => item.type === "video");

    const targetResults: PublishTargetResult[] = [];

    for (const target of bundle.targets) {
      const result = await step.run(
        `publish-${target.platform}-${target.id}`,
        async () => {
          const db = getDb();

          try {
            const [account] = await db
              .select()
              .from(socialAccounts)
              .where(eq(socialAccounts.id, target.accountId))
              .limit(1);

            if (!account) {
              throw new Error("Connected account not found");
            }

            if (target.platform === "twitter") {
              const published = await publishTweet(
                account.accessToken,
                bundle.post.content,
                mediaUrls
              );

              await db
                .update(postTargets)
                .set({
                  status: "published",
                  platformPostId: published.platformPostId,
                  errorMessage: null,
                })
                .where(eq(postTargets.id, target.id));

              return {
                targetId: target.id,
                platform: target.platform,
                success: true,
              } satisfies PublishTargetResult;
            }

            if (target.platform === "youtube") {
              if (!videoMedia) {
                throw new Error(
                  "YouTube posts require a video file. Add a video in the compose form."
                );
              }

              const published = await publishYouTubeVideo(
                account.accessToken,
                account.refreshToken,
                account.tokenExpiresAt,
                bundle.post.content.slice(0, 100),
                bundle.post.content,
                videoMedia.url
              );

              await db
                .update(postTargets)
                .set({
                  status: "published",
                  platformPostId: published.platformPostId,
                  errorMessage: null,
                })
                .where(eq(postTargets.id, target.id));

              return {
                targetId: target.id,
                platform: target.platform,
                success: true,
              } satisfies PublishTargetResult;
            }

            throw new Error(`Publishing is not implemented for ${target.platform}`);
          } catch (error) {
            const errorMessage =
              error instanceof Error ? error.message : "Publish failed";

            await db
              .update(postTargets)
              .set({
                status: "failed",
                errorMessage,
              })
              .where(eq(postTargets.id, target.id));

            return {
              targetId: target.id,
              platform: target.platform,
              success: false,
              errorMessage,
            } satisfies PublishTargetResult;
          }
        }
      );

      targetResults.push(result);
    }

    await step.run("update-post-status", async () => {
      const db = getDb();
      const successes = targetResults.filter((result) => result.success).length;
      const now = new Date();

      if (successes === 0) {
        await db
          .update(posts)
          .set({
            status: "failed",
            updatedAt: now,
          })
          .where(eq(posts.id, postId));
        return;
      }

      await db
        .update(posts)
        .set({
          status: "published",
          publishedAt: now,
          updatedAt: now,
        })
        .where(eq(posts.id, postId));
    });

    return {
      postId,
      targetResults,
    };
  }
);

import { commentMonitor } from "@/lib/inngest/comment-monitor";

export const inngestFunctions = [publishPost, commentMonitor];
