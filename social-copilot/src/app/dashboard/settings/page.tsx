import { SettingsTabs } from "@/components/dashboard/SettingsTabs";
import { PageSection } from "@/components/dashboard/PageSection";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { isAuthBypassEnabled } from "@/lib/auth-config";
import { getUserId } from "@/lib/get-user-id";
import { eq } from "drizzle-orm";

export default async function SettingsPage() {
  const userId = await getUserId();
  let preferences = null;

  if (userId && process.env.DATABASE_URL) {
    try {
      const [user] = await getDb()
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      preferences = user ?? null;
    } catch {
      preferences = null;
    }
  }

  return (
    <PageSection
      title="Settings"
      description="Manage profile, notifications, and preferences."
    >
      <SettingsTabs
        authBypass={isAuthBypassEnabled()}
        initialPreferences={preferences}
      />
    </PageSection>
  );
}
