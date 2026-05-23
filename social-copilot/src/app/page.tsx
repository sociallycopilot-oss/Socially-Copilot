import type { Metadata } from "next";

import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { Footer } from "@/components/landing/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PricingPreview } from "@/components/landing/PricingPreview";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { isAuthBypassEnabled } from "@/lib/auth-config";

export const metadata: Metadata = {
  title: "Social Copilot — Master Your Social Platforms",
  description:
    "Schedule, analyze, and engage across all your social accounts from one unified dashboard. AI-powered captions, scheduling, and auto-reply.",
  openGraph: {
    title: "Social Copilot — Master Your Social Platforms",
    description:
      "Schedule, analyze, and engage across all your social accounts from one unified dashboard.",
    type: "website",
  },
};

export default function Home() {
  const authBypass = isAuthBypassEnabled();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNavbar authBypass={authBypass} />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingPreview />
      </main>
      <Footer />
    </div>
  );
}
