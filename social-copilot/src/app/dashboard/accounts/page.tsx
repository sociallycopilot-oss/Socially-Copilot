import { eq } from "drizzle-orm";

import { PlatformAccountCard } from "@/components/dashboard/PlatformAccountCard";
import { PageSection } from "@/components/dashboard/PageSection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getDb } from "@/db";
import { socialAccounts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";
import { platformDefinitions } from "@/lib/platforms";
import {
  checkPlanLimit,
  countConnectedAccounts,
  PLAN_LIMITS,
} from "@/lib/subscription";

type AccountsPageProps = {
  searchParams: Promise<{
    connected?: string;
    error?: string;
  }>;
};

export default async function AccountsPage({ searchParams }: AccountsPageProps) {
  const userId = await getUserId();
  const params = await searchParams;

  let accounts: (typeof socialAccounts.$inferSelect)[] = [];

  if (userId && process.env.DATABASE_URL) {
    try {
      accounts = await getDb()
        .select()
        .from(socialAccounts)
        .where(eq(socialAccounts.userId, userId));
    } catch {
      accounts = [];
    }
  }

  const accountsByPlatform = new Map(
    accounts.map((account) => [account.platform, account])
  );

  const connectedCount = userId ? await countConnectedAccounts(userId) : 0;
  const canConnectMore = userId
    ? await checkPlanLimit(userId, "accounts")
    : true;
  const accountLimit = PLAN_LIMITS.free.accounts;

  return (
    <PageSection
      title="Connected Accounts"
      description="Connect and manage social platforms."
    >
      {params.connected === "twitter" ? (
        <Alert className="mb-6 border-emerald-200 bg-emerald-50 text-emerald-950">
          <AlertTitle>Twitter connected</AlertTitle>
          <AlertDescription>
            Your X / Twitter account was connected successfully.
          </AlertDescription>
        </Alert>
      ) : null}

      {params.connected === "youtube" ? (
        <Alert className="mb-6 border-emerald-200 bg-emerald-50 text-emerald-950">
          <AlertTitle>YouTube connected</AlertTitle>
          <AlertDescription>
            Your YouTube channel was connected successfully.
          </AlertDescription>
        </Alert>
      ) : null}

      {params.error ? (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Connection failed</AlertTitle>
          <AlertDescription>{decodeURIComponent(params.error)}</AlertDescription>
        </Alert>
      ) : null}

      {!process.env.DATABASE_URL ? (
        <Alert className="mb-6">
          <AlertTitle>Database not configured</AlertTitle>
          <AlertDescription>
            Add <code>DATABASE_URL</code> to <code>.env.local</code> and run{" "}
            <code>npm run db:push</code> to persist connected accounts.
          </AlertDescription>
        </Alert>
      ) : null}

      {userId && process.env.DATABASE_URL ? (
        <Alert className="mb-6">
          <AlertTitle>Plan limits</AlertTitle>
          <AlertDescription>
            Free plan: up to {accountLimit} connected accounts and{" "}
            {PLAN_LIMITS.free.postsPerMonth} posts per month. You have{" "}
            {connectedCount} account{connectedCount === 1 ? "" : "s"} connected.
            {!canConnectMore ? " Upgrade to Pro on Billing to connect more." : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {platformDefinitions.map((platform) => (
          <PlatformAccountCard
            key={platform.id}
            platform={platform}
            account={accountsByPlatform.get(platform.id)}
            canConnectMore={canConnectMore}
          />
        ))}
      </div>
    </PageSection>
  );
}
