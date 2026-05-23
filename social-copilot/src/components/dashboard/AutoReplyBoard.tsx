"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Crown, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { AutoReplyRule, SocialAccount } from "@/db/schema";
import { cn } from "@/lib/utils";

type AutoReplyBoardProps = {
  plan: "free" | "pro";
  accounts: SocialAccount[];
  initialRules: AutoReplyRule[];
};

export function AutoReplyBoard({
  plan,
  accounts,
  initialRules,
}: AutoReplyBoardProps) {
  const [rules, setRules] = useState(initialRules);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [triggerType, setTriggerType] = useState("keyword_match");
  const [keywords, setKeywords] = useState("");
  const [replyTemplate, setReplyTemplate] = useState("");
  const [aiEnabled, setAiEnabled] = useState(false);

  const reload = useCallback(async () => {
    const response = await fetch("/api/auto-reply/rules");
    const data = (await response.json()) as { rules: AutoReplyRule[] };
    setRules(data.rules ?? []);
  }, []);

  if (plan === "free") {
    return (
      <Card className="rounded-xl border-primary/20 bg-gradient-to-br from-primary/5 to-background">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Crown className="size-5 text-primary" />
            <CardTitle>Upgrade to Pro for Auto-Reply</CardTitle>
          </div>
          <CardDescription>
            Automatically respond to comments with keyword triggers or AI-assisted
            replies. Available on the Pro plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/dashboard/billing"
            className={cn(
              buttonVariants(),
              "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            View Plans
          </Link>
        </CardContent>
      </Card>
    );
  }

  async function createRule() {
    const response = await fetch("/api/auto-reply/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountId,
        triggerType,
        keywords: keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        replyTemplate,
        aiEnabled,
      }),
    });

    if (response.ok) {
      setDialogOpen(false);
      setKeywords("");
      setReplyTemplate("");
      await reload();
    }
  }

  async function toggleRule(id: string, isActive: boolean) {
    await fetch(`/api/auto-reply/rules/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    await reload();
  }

  async function deleteRule(id: string) {
    await fetch(`/api/auto-reply/rules/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus data-icon="inline-start" />
          Create Rule
        </Button>
      </div>

      {rules.length === 0 ? (
        <Card className="rounded-xl">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No auto-reply rules yet. Create your first rule to get started.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rules.map((rule) => {
            const account = accounts.find((a) => a.id === rule.accountId);

            return (
              <Card key={rule.id} className="rounded-xl shadow-sm">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">
                        {account?.accountName ?? "Account"}
                      </CardTitle>
                      <CardDescription>{rule.triggerType}</CardDescription>
                    </div>
                    <Badge variant={rule.isActive ? "default" : "secondary"}>
                      {rule.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {rule.keywords?.length ? (
                    <p className="text-sm text-muted-foreground">
                      Keywords: {rule.keywords.join(", ")}
                    </p>
                  ) : null}
                  {rule.replyTemplate ? (
                    <p className="text-sm">{rule.replyTemplate}</p>
                  ) : null}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={rule.isActive ?? false}
                        onCheckedChange={(checked) =>
                          void toggleRule(rule.id, checked)
                        }
                      />
                      <span className="text-sm">Enabled</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => void deleteRule(rule.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Auto-Reply Rule</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Account</Label>
              <Select value={accountId} onValueChange={(v) => setAccountId(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.accountName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Trigger type</Label>
              <Select value={triggerType} onValueChange={(v) => setTriggerType(v ?? "keyword_match")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="keyword_match">Keyword match</SelectItem>
                  <SelectItem value="any_comment">Any comment</SelectItem>
                  <SelectItem value="ai_assisted">AI assisted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {triggerType === "keyword_match" ? (
              <div className="space-y-2">
                <Label>Keywords (comma-separated)</Label>
                <Input
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="pricing, demo, support"
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label>Reply template</Label>
              <Textarea
                value={replyTemplate}
                onChange={(e) => setReplyTemplate(e.target.value)}
                placeholder="Thanks for reaching out!"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={aiEnabled} onCheckedChange={setAiEnabled} />
              <Label>Use AI for replies</Label>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => void createRule()}>Save Rule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
