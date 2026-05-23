import { DevAuthBypassBanner } from "@/components/auth/DevAuthBypassBanner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { isAuthBypassEnabled } from "@/lib/auth-config";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authBypass = isAuthBypassEnabled();

  return (
    <DashboardShell authBypass={authBypass}>
      <DevAuthBypassBanner />
      {children}
    </DashboardShell>
  );
}
