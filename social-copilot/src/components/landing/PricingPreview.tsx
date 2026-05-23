"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { fadeUp, staggerContainer } from "@/components/landing/landing-motion";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for getting started and testing your workflow.",
    features: [
      "Up to 2 connected accounts",
      "10 scheduled posts per month",
      "Basic AI captions",
      "Content calendar",
    ],
    cta: "Get Started Free",
    href: "/sign-up",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    description: "For creators and teams ready to scale their presence.",
    features: [
      "Unlimited connected accounts",
      "Unlimited scheduled posts",
      "Advanced AI captions & replies",
      "Analytics & auto-reply rules",
      "AI image transforms",
      "Priority support",
    ],
    cta: "Start Pro Trial",
    href: "/sign-up",
    highlighted: true,
  },
];

export function PricingPreview() {
  return (
    <section id="pricing" className="bg-muted/30 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-muted-foreground"
          >
            Start free and upgrade when you need more power. No hidden fees.
          </motion.p>
        </motion.div>

        <motion.div
          className="mt-12 grid gap-6 lg:grid-cols-2"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          {tiers.map((tier) => (
            <motion.div key={tier.name} variants={fadeUp}>
              <Card
                className={cn(
                  "h-full rounded-xl border-border/60 shadow-sm",
                  tier.highlighted &&
                    "border-primary shadow-md ring-1 ring-primary/20"
                )}
              >
                <CardHeader>
                  <CardTitle>{tier.name}</CardTitle>
                  <CardDescription>{tier.description}</CardDescription>
                  <p className="pt-2 text-4xl font-bold tracking-tight">
                    {tier.price}
                    <span className="text-base font-normal text-muted-foreground">
                      /month
                    </span>
                  </p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link
                    href={tier.href}
                    className={cn(
                      buttonVariants({ className: "w-full" }),
                      tier.highlighted
                        ? "bg-gradient-to-r from-primary to-indigo-500 text-primary-foreground hover:opacity-90"
                        : undefined
                    )}
                  >
                    {tier.cta}
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
