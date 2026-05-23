"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";

import { AccountButton } from "@/components/dashboard/AccountButton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  dashboardNavItems,
  isNavItemActive,
} from "@/lib/dashboard-nav";

type DashboardSidebarProps = {
  onNavigate?: () => void;
  className?: string;
  authBypass?: boolean;
};

export function DashboardSidebar({
  onNavigate,
  className,
  authBypass = false,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col border-r border-border bg-card",
        className
      )}
    >
      <div className="flex items-center gap-2 px-5 py-6">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </div>
        <span className="text-base font-semibold tracking-tight">
          Social Copilot
        </span>
      </div>

      <div className="px-4 pb-4">
        <Link
          href="/dashboard/new-post"
          onClick={onNavigate}
          className={cn(
            buttonVariants({ size: "lg" }),
            "w-full bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          <Plus data-icon="inline-start" />
          Add New Post
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {dashboardNavItems.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <AccountButton authBypass={authBypass} />
          <span className="text-sm font-medium text-foreground">
            Manage Account
          </span>
        </div>
      </div>
    </aside>
  );
}
