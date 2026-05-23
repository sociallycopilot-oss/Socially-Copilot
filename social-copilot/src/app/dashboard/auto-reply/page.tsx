import { eq } from "drizzle-orm";

import { AutoReplyBoard } from "@/components/dashboard/AutoReplyBoard";
import { PageSection } from "@/components/dashboard/PageSection";
import { getDb } from "@/db";
import { autoReplyRules, socialAccounts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import { getUserPlan } from "@/lib/subscription";

export default async function AutoReplyPage() {
  const userId = await getUserId();
  const plan = userId ? await getUserPlan(userId) : "free";

  let accounts: (typeof socialAccounts.$inferSelect)[] = [];
  let rules: (typeof autoReplyRules.$inferSelect)[] = [];

  if (userId && process.env.DATABASE_URL) {
    try {
      const db = getDb();
      accounts = await db
        .select()
        .from(socialAccounts)
        .where(eq(socialAccounts.userId, userId));
      rules = await db
        .select()
        .from(autoReplyRules)
        .where(eq(autoReplyRules.userId, userId));
    } catch {
      accounts = [];
      rules = [];
    }
  }

  return (
    <PageSection
      title="Auto-Reply Rules"
      description="Create keyword-based and AI-assisted replies."
    >
      <AutoReplyBoard plan={plan} accounts={accounts} initialRules={rules} />
    </PageSection>
  );
}
