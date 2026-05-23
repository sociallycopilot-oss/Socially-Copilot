"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LandingAuthButton() {
  const { isSignedIn } = useUser();

  if (isSignedIn) {
    return (
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants(),
          "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        Dashboard
      </Link>
    );
  }

  return (
    <Link href="/sign-in" className={buttonVariants({ variant: "outline" })}>
      Sign In
    </Link>
  );
}

export function LandingAuthButtonMobile({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const { isSignedIn } = useUser();

  if (isSignedIn) {
    return (
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants(),
          "mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
        )}
        onClick={onNavigate}
      >
        Dashboard
      </Link>
    );
  }

  return (
    <Link
      href="/sign-in"
      className={cn(buttonVariants({ variant: "outline" }), "mt-2")}
      onClick={onNavigate}
    >
      Sign In
    </Link>
  );
}
