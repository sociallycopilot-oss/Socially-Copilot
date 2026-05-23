import {
  Calendar,
  CreditCard,
  LayoutDashboard,
  MessageSquareReply,
  Settings,
  Share2,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  pageTitle: string;
};

export const dashboardNavItems: DashboardNavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    pageTitle: "Overview",
  },
  {
    label: "Calendar",
    href: "/dashboard/calendar",
    icon: Calendar,
    pageTitle: "Calendar",
  },
  {
    label: "Auto-Reply",
    href: "/dashboard/auto-reply",
    icon: MessageSquareReply,
    pageTitle: "Auto-Reply",
  },
  {
    label: "Accounts",
    href: "/dashboard/accounts",
    icon: Share2,
    pageTitle: "Accounts",
  },
  {
    label: "Billing",
    href: "/dashboard/billing",
    icon: CreditCard,
    pageTitle: "Billing",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    pageTitle: "Settings",
  },
];

export function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard/new-post") return "New Post";

  const match = dashboardNavItems.find((item) => item.href === pathname);
  return match?.pageTitle ?? "Overview";
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname.startsWith(href);
}
