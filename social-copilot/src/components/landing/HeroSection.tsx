"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { fadeUp, floatingAnimation, staggerContainer } from "@/components/landing/landing-motion";
import { cn } from "@/lib/utils";

const floatingPlatforms = [
  {
    id: "instagram",
    label: "IG",
    className: "bg-gradient-to-br from-pink-500 to-orange-400 text-white",
    position: "left-[4%] top-[16%] lg:left-[8%]",
    delay: 0,
  },
  {
    id: "reddit",
    label: "R",
    className: "bg-orange-500 text-white",
    position: "left-[10%] top-[42%] lg:left-[14%]",
    delay: 0.4,
  },
  {
    id: "facebook",
    label: "f",
    className: "bg-blue-600 text-white",
    position: "left-[6%] top-[68%] lg:left-[10%]",
    delay: 0.8,
  },
  {
    id: "youtube",
    label: "▶",
    className: "bg-red-600 text-white",
    position: "left-[16%] top-[82%] lg:left-[18%]",
    delay: 1.2,
  },
  {
    id: "linkedin",
    label: "in",
    className: "bg-sky-700 text-white",
    position: "right-[6%] top-[18%] lg:right-[10%]",
    delay: 0.2,
  },
  {
    id: "tiktok",
    label: "♪",
    className: "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900",
    position: "right-[12%] top-[44%] lg:right-[16%]",
    delay: 0.6,
  },
  {
    id: "pinterest",
    label: "P",
    className: "bg-red-500 text-white",
    position: "right-[8%] top-[70%] lg:right-[12%]",
    delay: 1,
  },
  {
    id: "twitter",
    label: "𝕏",
    className: "bg-black text-white dark:bg-white dark:text-black",
    position: "right-[18%] top-[84%] lg:right-[22%]",
    delay: 1.4,
  },
];

const supportedPlatforms = [
  { name: "Twitter", className: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300" },
  { name: "LinkedIn", className: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300" },
  { name: "Instagram", className: "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-900 dark:bg-pink-950 dark:text-pink-300" },
  { name: "Facebook", className: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300" },
  { name: "TikTok", className: "border-neutral-300 bg-neutral-100 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100" },
  { name: "Pinterest", className: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300" },
  { name: "YouTube", className: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300" },
  { name: "Reddit", className: "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300" },
  { name: "Threads", className: "border-neutral-300 bg-neutral-100 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(124,58,237,0.16),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(99,102,241,0.14),transparent_40%),radial-gradient(circle_at_50%_80%,rgba(168,85,247,0.1),transparent_50%)]" />

      {floatingPlatforms.map((platform) => (
        <motion.div
          key={platform.id}
          className={cn(
            "pointer-events-none absolute z-0 hidden size-14 items-center justify-center rounded-2xl text-sm font-bold shadow-lg ring-1 ring-black/5 lg:flex",
            platform.className,
            platform.position
          )}
          animate={floatingAnimation(platform.delay, 5 + platform.delay)}
        >
          {platform.label}
        </motion.div>
      ))}

      <motion.div
        className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28 lg:py-32"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={fadeUp}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"
        >
          <Sparkles className="size-4" />
          AI-Powered Social Media Management
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
        >
          Master Your{" "}
          <span className="bg-gradient-to-r from-primary via-violet-500 to-indigo-500 bg-clip-text text-transparent">
            Social Platforms
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
        >
          Schedule, analyze, and engage across all your social accounts from one
          unified dashboard. Let AI generate your replies and optimize your
          posting schedule.
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-gradient-to-r from-primary to-indigo-500 text-primary-foreground shadow-lg shadow-primary/25 hover:opacity-90"
            )}
          >
            Start Free Today
            <ArrowRight data-icon="inline-end" />
          </Link>
          <a
            href="#features"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Watch Demo
          </a>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-16 w-full max-w-4xl">
          <p className="mb-4 text-sm font-medium text-muted-foreground">
            Supported Platforms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {supportedPlatforms.map((platform, index) => (
              <motion.span
                key={platform.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.05 }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium shadow-sm",
                  platform.className
                )}
              >
                {platform.name}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
