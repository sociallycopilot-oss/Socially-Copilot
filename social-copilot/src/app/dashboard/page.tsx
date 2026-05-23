import { AnalyticsDashboard } from "@/components/dashboard/AnalyticsDashboard";
import { PageSection } from "@/components/dashboard/PageSection";

export default function DashboardPage() {
  return (
    <PageSection
      title="Analytics"
      description="Track your content performance across all platforms."
    >
      <AnalyticsDashboard />
    </PageSection>
  );
}
