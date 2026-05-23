import { CalendarBoard } from "@/components/dashboard/CalendarBoard";
import { PageSection } from "@/components/dashboard/PageSection";

export default function CalendarPage() {
  return (
    <PageSection
      title="Content Calendar"
      description="Schedule, review, and organize upcoming posts."
    >
      <CalendarBoard />
    </PageSection>
  );
}
