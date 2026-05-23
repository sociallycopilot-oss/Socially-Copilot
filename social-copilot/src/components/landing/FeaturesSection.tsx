"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Layers,
  MessageSquareReply,
  Sparkles,
  Wand2,
} from "lucide-react";

import { fadeUp, staggerContainer } from "@/components/landing/landing-motion";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: Layers,
    title: "Multi-platform posting",
    description:
      "Compose once and publish to X, YouTube, Instagram, and more from a single editor.",
  },
  {
    icon: Sparkles,
    title: "AI caption generator",
    description:
      "Generate on-brand captions with Gemini tuned to your tone and audience.",
  },
  {
    icon: CalendarDays,
    title: "Smart scheduling",
    description:
      "Plan your content calendar and let Inngest publish at the perfect time.",
  },
  {
    icon: BarChart3,
    title: "Analytics dashboard",
    description:
      "Track post performance, engagement trends, and platform breakdowns at a glance.",
  },
  {
    icon: MessageSquareReply,
    title: "Auto-reply rules",
    description:
      "Respond to comments automatically with keyword triggers or AI-assisted replies.",
  },
  {
    icon: Wand2,
    title: "AI image transforms",
    description:
      "Remove backgrounds, retouch, and upscale media with ImageKit-powered editing.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-24">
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
            Everything you need to run social at scale
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-muted-foreground"
          >
            From drafting to publishing to engagement — Social Copilot keeps your
            workflow in one place.
          </motion.p>
        </motion.div>

        <motion.div
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.div key={feature.title} variants={fadeUp}>
                <Card className="h-full rounded-xl border-border/60 shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
