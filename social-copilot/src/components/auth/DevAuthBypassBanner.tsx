import { isAuthBypassEnabled } from "@/lib/auth-config";

export function DevAuthBypassBanner() {
  if (!isAuthBypassEnabled()) {
    return null;
  }

  return (
    <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
      <p className="font-medium">Dev mode: auth bypass is on.</p>
      <p className="mt-1 text-blue-900/80">
        You can use the dashboard without signing in. Set{" "}
        <code className="rounded bg-blue-100 px-1 py-0.5">AUTH_BYPASS=false</code>{" "}
        in <code className="rounded bg-blue-100 px-1 py-0.5">.env.local</code> when
        you are ready to test Clerk sign-in.
      </p>
    </div>
  );
}
