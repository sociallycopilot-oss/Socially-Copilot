import { BillingContent } from "@/components/dashboard/BillingContent";
import { PageSection } from "@/components/dashboard/PageSection";
import { isAuthBypassEnabled } from "@/lib/auth-config";
import { getUserId } from "@/lib/get-user-id";
import {
  countConnectedAccounts,
  countMonthlyPosts,
  getUserPlan,
} from "@/lib/subscription";

export default async function BillingPage() {
  const userId = await getUserId();
  const plan = userId ? await getUserPlan(userId) : "free";
  const accountCount = userId ? await countConnectedAccounts(userId) : 0;
  const postCount = userId ? await countMonthlyPosts(userId) : 0;

  return (
    <PageSection
      title="Billing"
      description="Manage your plan, limits, invoices, and payment history."
    >
      <BillingContent
        plan={plan}
        accountCount={accountCount}
        postCount={postCount}
        authBypass={isAuthBypassEnabled()}
      />
    </PageSection>
  );
}
