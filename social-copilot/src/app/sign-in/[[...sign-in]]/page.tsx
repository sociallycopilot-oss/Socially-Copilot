import { redirect } from "next/navigation";
import { SignIn } from "@clerk/nextjs";

import { isAuthBypassEnabled } from "@/lib/auth-config";

export default function SignInPage() {
  if (isAuthBypassEnabled()) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f7fb] px-4">
      <SignIn />
    </div>
  );
}
