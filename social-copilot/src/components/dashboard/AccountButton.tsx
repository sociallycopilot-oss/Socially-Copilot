"use client";

import { UserButton } from "@clerk/nextjs";

type AccountButtonProps = {
  authBypass?: boolean;
};

export function AccountButton({ authBypass = false }: AccountButtonProps) {
  if (authBypass) {
    return (
      <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
        SC
      </div>
    );
  }

  return <UserButton />;
}
