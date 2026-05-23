"use client";

import { useState } from "react";
import { UserProfile } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

type SettingsTabsProps = {
  authBypass?: boolean;
  initialPreferences?: {
    aiTone?: string | null;
    timezone?: string | null;
    notifyPublish?: boolean | null;
    notifyFailed?: boolean | null;
    notifyComments?: boolean | null;
    notifyDigest?: boolean | null;
  } | null;
};

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
];

export function SettingsTabs({
  authBypass = false,
  initialPreferences,
}: SettingsTabsProps) {
  const [aiTone, setAiTone] = useState(initialPreferences?.aiTone ?? "professional");
  const [timezone, setTimezone] = useState(initialPreferences?.timezone ?? "UTC");
  const [notifyPublish, setNotifyPublish] = useState(
    initialPreferences?.notifyPublish ?? true
  );
  const [notifyFailed, setNotifyFailed] = useState(
    initialPreferences?.notifyFailed ?? true
  );
  const [notifyComments, setNotifyComments] = useState(
    initialPreferences?.notifyComments ?? false
  );
  const [notifyDigest, setNotifyDigest] = useState(
    initialPreferences?.notifyDigest ?? false
  );
  const [saving, setSaving] = useState(false);

  async function savePreferences() {
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiTone,
          timezone,
          notifyPublish,
          notifyFailed,
          notifyComments,
          notifyDigest,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      toast.success("Settings saved");
    } catch {
      toast.error("Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="preferences">Preferences</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        {authBypass ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Profile management requires Clerk sign-in. Disable AUTH_BYPASS to
            use the Clerk profile panel.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <UserProfile routing="hash" />
          </div>
        )}
      </TabsContent>

      <TabsContent value="notifications" className="space-y-4 rounded-xl border border-border p-6">
        {[
          {
            label: "Email when a post is published",
            value: notifyPublish,
            setter: setNotifyPublish,
          },
          {
            label: "Email when a post fails",
            value: notifyFailed,
            setter: setNotifyFailed,
          },
          {
            label: "Email on new comments",
            value: notifyComments,
            setter: setNotifyComments,
          },
          {
            label: "Weekly digest email",
            value: notifyDigest,
            setter: setNotifyDigest,
          },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4">
            <Label>{item.label}</Label>
            <Switch checked={item.value} onCheckedChange={item.setter} />
          </div>
        ))}
        <Button onClick={() => void savePreferences()} disabled={saving}>
          Save Notifications
        </Button>
      </TabsContent>

      <TabsContent value="preferences" className="space-y-4 rounded-xl border border-border p-6">
        <div className="space-y-2">
          <Label>AI tone</Label>
          <Select value={aiTone} onValueChange={(v) => setAiTone(v ?? "professional")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="casual">Casual</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="witty">Witty</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Timezone</Label>
          <Select value={timezone} onValueChange={(v) => setTimezone(v ?? "UTC")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz} value={tz}>
                  {tz}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => void savePreferences()} disabled={saving}>
          Save Changes
        </Button>
      </TabsContent>
    </Tabs>
  );
}
