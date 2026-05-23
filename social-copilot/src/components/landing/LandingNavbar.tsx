"use client";

import Link from "next/link";
import { Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";

import {
  LandingAuthButton,
  LandingAuthButtonMobile,
} from "@/components/landing/LandingAuthButton";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LandingNavbarProps = {
  authBypass?: boolean;
};

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
];

export function LandingNavbar({ authBypass = false }: LandingNavbarProps) {
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </div>
          <span className="text-base font-semibold tracking-tight">
            Social Copilot
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          {authBypass ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants(),
                "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <LandingAuthButton />
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants(),
                  "bg-gradient-to-r from-primary to-indigo-500 text-primary-foreground hover:opacity-90"
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border/60 bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            {authBypass ? (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants(),
                  "mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </Link>
            ) : (
              <>
                <LandingAuthButtonMobile onNavigate={() => setMobileOpen(false)} />
                <Link
                  href="/sign-up"
                  className={cn(
                    buttonVariants(),
                    "mt-2 bg-gradient-to-r from-primary to-indigo-500 text-primary-foreground hover:opacity-90"
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
