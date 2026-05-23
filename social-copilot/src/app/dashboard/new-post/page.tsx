import { and, eq } from "drizzle-orm";

import { ComposePostForm } from "@/components/dashboard/ComposePostForm";
import { PageSection } from "@/components/dashboard/PageSection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getDb } from "@/db";
import { media, posts, postTargets, socialAccounts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import { checkPlanLimit } from "@/lib/subscription";

type NewPostPageProps = {
  searchParams: Promise<{
    postId?: string;
  }>;
};

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  const userId = await getUserId();
  const params = await searchParams;

  let connectedAccounts: (typeof socialAccounts.$inferSelect)[] = [];
  let initialPost: (typeof posts.$inferSelect) | null = null;
  let initialTargets: (typeof postTargets.$inferSelect)[] = [];
  let initialMedia: (typeof media.$inferSelect)[] = [];
  let canUseAiTransforms = false;

  if (userId && process.env.DATABASE_URL) {
    try {
      const db = getDb();
      connectedAccounts = await db
        .select()
        .from(socialAccounts)
        .where(eq(socialAccounts.userId, userId));

      if (params.postId) {
        const [post] = await db
          .select()
          .from(posts)
          .where(and(eq(posts.id, params.postId), eq(posts.userId, userId)))
          .limit(1);

        if (post) {
          initialPost = post;
          initialTargets = await db
            .select()
            .from(postTargets)
            .where(eq(postTargets.postId, post.id));
          initialMedia = await db
            .select()
            .from(media)
            .where(eq(media.postId, post.id));
        }
      }
    } catch {
      connectedAccounts = [];
    }

    canUseAiTransforms = await checkPlanLimit(userId, "ai-transforms");
  }

  return (
    <PageSection
      title={initialPost ? "Edit Post" : "Create New Post"}
      description="Draft, preview, and schedule content across platforms."
    >
      {!process.env.DATABASE_URL ? (
        <Alert className="mb-6">
          <AlertTitle>Database not configured</AlertTitle>
          <AlertDescription>
            Add <code>DATABASE_URL</code> to <code>.env.local</code> and run{" "}
            <code>npm run db:push</code> to save drafts and scheduled posts.
          </AlertDescription>
        </Alert>
      ) : null}

      <ComposePostForm
        connectedAccounts={connectedAccounts}
        initialPost={initialPost}
        initialTargets={initialTargets}
        initialMedia={initialMedia}
        canUseAiTransforms={canUseAiTransforms}
      />
    </PageSection>
  );
}
