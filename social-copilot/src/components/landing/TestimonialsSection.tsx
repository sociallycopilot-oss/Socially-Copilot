"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";

import { fadeUp, staggerContainer } from "@/components/landing/landing-motion";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Content Creator",
    quote:
      "Social Copilot cut my posting time in half. I schedule a week of content in one sitting and the AI captions actually sound like me.",
  },
  {
    name: "Marcus Rivera",
    role: "Marketing Manager",
    quote:
      "The calendar and analytics in one dashboard changed how our team plans campaigns. We finally see what's working across every platform.",
  },
  {
    name: "Emily Watson",
    role: "Small Business Owner",
    quote:
      "Auto-reply alone saved me hours every week. Keyword rules handle common questions while I focus on creating new content.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 sm:py-24">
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
            Loved by creators and teams
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-lg text-muted-foreground"
          >
            See why people switch to Social Copilot for their daily social workflow.
          </motion.p>
        </motion.div>

        <motion.div
          className="mt-12 grid gap-6 md:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          {testimonials.map((item) => (
            <motion.div key={item.name} variants={fadeUp}>
              <Card className="h-full rounded-xl border-border/60 shadow-sm">
                <CardContent className="flex h-full flex-col gap-4 pt-6">
                  <Quote className="size-8 text-primary/40" />
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.role}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
