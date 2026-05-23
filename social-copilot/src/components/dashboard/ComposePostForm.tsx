"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";

import { ImageEditor } from "@/components/compose/ImageEditor";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Media, Post, PostTarget, SocialAccount } from "@/db/schema";
import { getPlatformDefinition } from "@/lib/platforms";
import {
  getCharacterLimit,
  getStrictestLimit,
  isOverLimit,
} from "@/lib/post-limits";

type MediaItem = {
  url: string;
  fileId?: string;
  type: "image" | "video";
};

type ComposePostFormProps = {
  connectedAccounts: SocialAccount[];
  initialPost?: Post | null;
  initialTargets?: PostTarget[];
  initialMedia?: Media[];
  canUseAiTransforms?: boolean;
};

export function ComposePostForm({
  connectedAccounts,
  initialPost = null,
  initialTargets = [],
  initialMedia = [],
  canUseAiTransforms = false,
}: ComposePostFormProps) {
  const router = useRouter();
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>(
    initialTargets.map((target) => target.accountId)
  );
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(
    initialMedia.map((item) => ({
      url: item.url,
      fileId: item.fileId ?? undefined,
      type: (item.type as "image" | "video") ?? "image",
    }))
  );
  const [aiPrompt, setAiPrompt] = useState("");
  const [postPrompt, setPostPrompt] = useState("");
  const [scheduleEnabled, setScheduleEnabled] = useState(
    initialPost?.status === "scheduled"
  );
  const [scheduledAt, setScheduledAt] = useState(
    initialPost?.scheduledAt
      ? new Date(initialPost.scheduledAt).toISOString().slice(0, 16)
      : ""
  );
  const [postDialogOpen, setPostDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const selectedPlatforms = useMemo(() => {
    return connectedAccounts
      .filter((account) => selectedAccountIds.includes(account.id))
      .map((account) => account.platform);
  }, [connectedAccounts, selectedAccountIds]);

  const strictLimit = getStrictestLimit(selectedPlatforms);
  const previewAccount =
    connectedAccounts.find((account) =>
      selectedAccountIds.includes(account.id)
    ) ?? connectedAccounts[0];

  function toggleAccount(accountId: string) {
    setSelectedAccountIds((current) =>
      current.includes(accountId)
        ? current.filter((id) => id !== accountId)
        : [...current, accountId]
    );
  }

  async function handleGenerate(mode: "caption" | "post") {
    const prompt = mode === "post" ? postPrompt : aiPrompt;

    if (!prompt.trim()) {
      setError("Enter a prompt before generating.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode }),
      });

      const data = (await response.json()) as { text?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to generate content");
      }

      setContent(data.text ?? "");
      setSuccess(
        mode === "post" ? "Post content generated." : "Caption generated."
      );
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Failed to generate content"
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleUpload(fileList: FileList | null) {
    if (!fileList?.length) {
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const uploads = await Promise.all(
        Array.from(fileList).map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = (await response.json()) as MediaItem & { error?: string };

          if (!response.ok) {
            throw new Error(data.error ?? "Upload failed");
          }

          return data;
        })
      );

      setMediaItems((current) => [...current, ...uploads]);
      setSuccess("Media uploaded.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload failed"
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function savePost(status: "draft" | "scheduled" | "published") {
    if (!content.trim()) {
      setError("Write a caption before saving.");
      return;
    }

    if (selectedAccountIds.length === 0) {
      setError("Select at least one connected account.");
      return;
    }

    if (status === "scheduled" && !scheduleEnabled) {
      setError("Turn on the schedule toggle before scheduling a post.");
      return;
    }

    if (status === "scheduled" && !scheduledAt) {
      setError("Choose a schedule date and time.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    const payload = {
      content,
      status:
        status === "draft"
          ? "draft"
          : ("scheduled" as const),
      scheduledAt:
        status === "published"
          ? new Date().toISOString()
          : status === "scheduled"
            ? scheduledAt
            : null,
      accountIds: selectedAccountIds,
      mediaItems,
    };

    try {
      const response = await fetch(
        initialPost ? `/api/posts/${initialPost.id}` : "/api/posts",
        {
          method: initialPost ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to save post");
      }

      setSuccess(
        status === "draft"
          ? "Draft saved."
          : status === "scheduled"
            ? "Post scheduled."
            : "Post queued for publishing."
      );
      router.refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Failed to save post"
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {success ? (
          <Alert>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        ) : null}

        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle>Platforms</CardTitle>
            <CardDescription>
              Select connected accounts to publish this post.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {connectedAccounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No connected accounts yet. Connect Twitter on the Accounts page
                first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {connectedAccounts.map((account) => {
                  const selected = selectedAccountIds.includes(account.id);
                  const platform =
                    getPlatformDefinition(account.platform)?.name ??
                    account.platform;

                  return (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => toggleAccount(account.id)}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                      }`}
                    >
                      {platform} · {account.accountName}
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle>Caption</CardTitle>
            <CardDescription>
              Write your post content or generate it with AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your caption here..."
              className="min-h-40"
            />

            <div className="flex flex-wrap gap-2">
              {selectedPlatforms.map((platform) => {
                const limit = getCharacterLimit(platform);
                const over = isOverLimit(content, platform);

                return (
                  <Badge
                    key={platform}
                    variant={over ? "destructive" : "secondary"}
                  >
                    {getPlatformDefinition(platform)?.name ?? platform}:{" "}
                    {content.length}/{limit}
                  </Badge>
                );
              })}
              {selectedPlatforms.length === 0 ? (
                <Badge variant="outline">
                  {content.length}/{strictLimit} characters
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
              <Label htmlFor="ai-prompt">AI caption prompt</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="ai-prompt"
                  value={aiPrompt}
                  onChange={(event) => setAiPrompt(event.target.value)}
                  placeholder="Launch announcement for our new feature..."
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleGenerate("caption")}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Sparkles data-icon="inline-start" />
                  )}
                  Generate
                </Button>
              </div>
            </div>

            <Dialog open={postDialogOpen} onOpenChange={setPostDialogOpen}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPostDialogOpen(true)}
              >
                <Wand2 data-icon="inline-start" />
                AI Post Creator
              </Button>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>AI Post Creator</DialogTitle>
                  <DialogDescription>
                    Describe the post you want and Gemini will write the full
                    caption.
                  </DialogDescription>
                </DialogHeader>
                <Textarea
                  value={postPrompt}
                  onChange={(event) => setPostPrompt(event.target.value)}
                  placeholder="Write a friendly launch post about our AI scheduling feature..."
                  className="min-h-32"
                />
                <DialogFooter>
                  <Button
                    type="button"
                    onClick={() => handleGenerate("post")}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Sparkles data-icon="inline-start" />
                    )}
                    Generate Post
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle>Media</CardTitle>
            <CardDescription>Upload images or video for your post.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/20 text-center transition-colors hover:bg-muted/30">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                {isUploading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ImagePlus className="size-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">Drag and drop media here</p>
                <p className="text-sm text-muted-foreground">
                  or click to browse
                </p>
              </div>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(event) => handleUpload(event.target.files)}
              />
            </label>

            {mediaItems.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {mediaItems.map((item, index) => (
                  <div
                    key={`${item.url}-${index}`}
                    className="group relative overflow-hidden rounded-lg border border-border"
                  >
                    {item.type === "video" ? (
                      <video
                        src={item.url}
                        className="aspect-square w-full object-cover"
                        controls
                      />
                    ) : (
                      <Image
                        src={item.url}
                        alt="Uploaded media"
                        width={240}
                        height={240}
                        className="aspect-square w-full object-cover"
                      />
                    )}
                    {item.type === "image" ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        className="absolute top-2 left-2 size-8 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => {
                          if (!canUseAiTransforms) {
                            setError(
                              "AI image transforms require a Pro plan. Upgrade on the Billing page."
                            );
                            return;
                          }
                          setEditingIndex(index);
                        }}
                      >
                        <Wand2 className="size-4" />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2 size-8 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() =>
                        setMediaItems((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index)
                        )
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
            <CardDescription>
              Publish immediately or choose a future date and time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Schedule for later</p>
                <p className="text-sm text-muted-foreground">
                  Turn on to pick a publish date and time.
                </p>
              </div>
              <Switch
                checked={scheduleEnabled}
                onCheckedChange={setScheduleEnabled}
              />
            </div>

            {scheduleEnabled ? (
              <div className="space-y-2">
                <Label htmlFor="scheduled-at">Publish date and time</Label>
                <Input
                  id="scheduled-at"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => savePost("draft")}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => savePost("scheduled")}
          >
            Schedule Post
          </Button>
          <Button
            type="button"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isSaving || scheduleEnabled}
            onClick={() => savePost("published")}
          >
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
            Post Now
          </Button>
        </div>
      </div>

      <Card className="h-fit rounded-xl shadow-sm xl:sticky xl:top-24">
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>
            How your post may look on the selected platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            {previewAccount?.profileImage ? (
              <Image
                src={previewAccount.profileImage}
                alt={previewAccount.accountName ?? "Account"}
                width={40}
                height={40}
                className="size-10 rounded-full object-cover"
              />
            ) : (
              <div className="size-10 rounded-full bg-primary/10" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {previewAccount?.accountName ?? "Your account"}
              </p>
              <p className="text-xs text-muted-foreground">Just now</p>
            </div>
          </div>

          {mediaItems[0] ? (
            mediaItems[0].type === "video" ? (
              <video
                src={mediaItems[0].url}
                className="aspect-video w-full rounded-lg object-cover"
                controls
              />
            ) : (
              <Image
                src={mediaItems[0].url}
                alt="Post preview media"
                width={320}
                height={240}
                className="aspect-video w-full rounded-lg object-cover"
              />
            )
          ) : (
            <div className="min-h-28 rounded-lg border border-dashed border-border bg-muted/20" />
          )}

          <p className="text-sm whitespace-pre-wrap text-foreground">
            {content || "Your caption preview will appear here once content is added."}
          </p>
        </CardContent>
      </Card>

      {editingIndex !== null && mediaItems[editingIndex]?.type === "image" ? (
        <ImageEditor
          open={editingIndex !== null}
          onOpenChange={(open) => {
            if (!open) {
              setEditingIndex(null);
            }
          }}
          imageUrl={mediaItems[editingIndex].url}
          onApply={(transformedUrl) => {
            setMediaItems((current) =>
              current.map((item, index) =>
                index === editingIndex ? { ...item, url: transformedUrl } : item
              )
            );
            setEditingIndex(null);
          }}
        />
      ) : null}
    </div>
  );
}
