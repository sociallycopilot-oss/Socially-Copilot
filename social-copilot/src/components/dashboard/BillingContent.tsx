"use client";

import { useState } from "react";
import { PricingTable } from "@clerk/nextjs";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PLAN_LIMITS } from "@/lib/subscription";

type BillingContentProps = {
  plan: "free" | "pro";
  accountCount: number;
  postCount: number;
  authBypass?: boolean;
};

export function BillingContent({
  plan,
  accountCount,
  postCount,
  authBypass = false,
}: BillingContentProps) {
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const limits = PLAN_LIMITS[plan];

  return (
    <div className="space-y-6">
      <Card className="rounded-xl shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Current Plan</CardTitle>
              <CardDescription>
                Manage your subscription and usage limits
              </CardDescription>
            </div>
            <Badge className="capitalize">{plan}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border/60 p-4">
            <p className="text-sm text-muted-foreground">Connected accounts</p>
            <p className="text-2xl font-semibold">
              {accountCount}
              {limits.accounts !== Infinity ? ` / ${limits.accounts}` : ""}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 p-4">
            <p className="text-sm text-muted-foreground">Posts this month</p>
            <p className="text-2xl font-semibold">
              {postCount}
              {limits.postsPerMonth !== Infinity
                ? ` / ${limits.postsPerMonth}`
                : ""}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 p-4">
            <p className="text-sm text-muted-foreground">Auto-reply</p>
            <p className="text-2xl font-semibold">
              {limits.autoReply ? "Included" : "Pro only"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>For getting started</CardDescription>
            <p className="text-3xl font-bold">$0<span className="text-base font-normal text-muted-foreground">/mo</span></p>
          </CardHeader>
          <CardContent className="space-y-2">
            {["2 connected accounts", "10 posts/month", "Basic analytics"].map(
              (feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="size-4 text-primary" />
                  {feature}
                </div>
              )
            )}
            {plan === "free" ? (
              <Badge variant="outline" className="mt-4">
                Current plan
              </Badge>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl border-primary/30 shadow-md ring-1 ring-primary/20">
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>For growing teams</CardDescription>
            <p className="text-3xl font-bold">$19<span className="text-base font-normal text-muted-foreground">/mo</span></p>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              "Unlimited accounts",
              "Unlimited posts",
              "Auto-reply rules",
              "AI transforms",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <Check className="size-4 text-primary" />
                {feature}
              </div>
            ))}
            {plan === "pro" ? (
              <Badge className="mt-2">Current plan</Badge>
            ) : (
              <Button
                className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => setUpgradeOpen(true)}
                disabled={authBypass}
              >
                Upgrade to Pro
              </Button>
            )}
            {authBypass ? (
              <p className="text-xs text-muted-foreground">
                Disable AUTH_BYPASS and sign in with Clerk to test billing checkout.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Upgrade to Pro</DialogTitle>
          </DialogHeader>
          {authBypass ? (
            <p className="text-sm text-muted-foreground">
              Clerk billing requires a signed-in Clerk session.
            </p>
          ) : (
            <PricingTable />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
