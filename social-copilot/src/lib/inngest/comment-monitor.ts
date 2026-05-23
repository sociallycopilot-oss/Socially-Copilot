import { cron } from "inngest";

import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { autoReplyRules, socialAccounts } from "@/db/schema";
import { generateCaption } from "@/lib/ai/gemini";
import { inngest } from "@/lib/inngest/client";

async function replyToTweet(
  accessToken: string,
  tweetId: string,
  text: string
) {
  const response = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      reply: { in_reply_to_tweet_id: tweetId },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twitter reply failed: ${errorText}`);
  }
}

async function fetchTwitterMentions(accessToken: string, userId: string) {
  const response = await fetch(
    `https://api.x.com/2/users/${userId}/mentions?max_results=10`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as {
    data?: Array<{ id: string; text: string }>;
  };

  return data.data ?? [];
}

export const commentMonitor = inngest.createFunction(
  { id: "comment-monitor", triggers: [cron("*/15 * * * *")] },
  async ({ step }) => {
    const result = await step.run("process-auto-reply-rules", async () => {
      if (!process.env.DATABASE_URL) {
        return { processed: 0, replied: 0 };
      }

      const db = getDb();
      const rules = await db
        .select()
        .from(autoReplyRules)
        .where(eq(autoReplyRules.isActive, true));

      let replied = 0;

      for (const rule of rules) {
        const [account] = await db
          .select()
          .from(socialAccounts)
          .where(eq(socialAccounts.id, rule.accountId))
          .limit(1);

        if (!account || account.platform !== "twitter") {
          continue;
        }

        const mentions = await fetchTwitterMentions(
          account.accessToken,
          account.platformUserId ?? account.id
        );

        for (const mention of mentions) {
          const text = mention.text.toLowerCase();
          let shouldReply = false;

          if (rule.triggerType === "any_comment") {
            shouldReply = true;
          } else if (rule.triggerType === "keyword_match") {
            shouldReply =
              rule.keywords?.some((keyword) =>
                text.includes(keyword.toLowerCase())
              ) ?? false;
          } else if (rule.triggerType === "ai_assisted" || rule.aiEnabled) {
            shouldReply = true;
          }

          if (!shouldReply) {
            continue;
          }

          let replyText = rule.replyTemplate ?? "Thanks for your comment!";

          if (rule.aiEnabled || rule.triggerType === "ai_assisted") {
            replyText = await generateCaption(
              `Reply to this social media comment: "${mention.text}"`
            );
          }

          await replyToTweet(account.accessToken, mention.id, replyText);
          replied += 1;
        }

        await db
          .update(autoReplyRules)
          .set({ lastCheckedAt: new Date(), updatedAt: new Date() })
          .where(eq(autoReplyRules.id, rule.id));
      }

      return { processed: rules.length, replied };
    });

    return result;
  }
);
