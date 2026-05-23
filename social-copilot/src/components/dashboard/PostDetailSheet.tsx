"use client";

import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Post, PostTarget } from "@/db/schema";
import { getPlatformDefinition } from "@/lib/platforms";

type CalendarPost = Post & {
  targets: PostTarget[];
};

type PostDetailSheetProps = {
  post: CalendarPost | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: () => Promise<void>;
};

export function PostDetailSheet({
  post,
  open,
  onOpenChange,
  onUpdated,
}: PostDetailSheetProps) {
  const [isPublishing, setIsPublishing] = useState(false);

  if (!post) {
    return null;
  }

  async function handlePublishNow() {
    if (!post) {
      return;
    }

    setIsPublishing(true);

    try {
      await fetch(`/api/posts/${post.id}/publish`, { method: "POST" });
      await onUpdated();
      onOpenChange(false);
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Post details</SheetTitle>
          <SheetDescription>
            Review content, status, and publishing actions.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{post.status}</Badge>
            {post.targets.map((target) => (
              <Badge key={target.id} variant="secondary">
                {getPlatformDefinition(target.platform)?.name ?? target.platform}
              </Badge>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Content</p>
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">
              {post.content}
            </p>
          </div>

          <div className="space-y-1 text-sm">
            <p>
              <span className="font-medium">Scheduled:</span>{" "}
              {post.scheduledAt
                ? format(new Date(post.scheduledAt), "PPpp")
                : "Not scheduled"}
            </p>
            {post.publishedAt ? (
              <p>
                <span className="font-medium">Published:</span>{" "}
                {format(new Date(post.publishedAt), "PPpp")}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {post.status !== "published" ? (
              <Button onClick={handlePublishNow} disabled={isPublishing}>
                {isPublishing ? "Publishing..." : "Publish Now"}
              </Button>
            ) : null}
            <Link
              href={`/dashboard/new-post?postId=${post.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Edit
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
