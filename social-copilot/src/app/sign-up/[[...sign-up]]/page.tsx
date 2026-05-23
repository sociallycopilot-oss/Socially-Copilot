import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";

import { isAuthBypassEnabled } from "@/lib/auth-config";

export default function SignUpPage() {
  if (isAuthBypassEnabled()) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f7fb] px-4">
      <SignUp />
    </div>
  );
}
