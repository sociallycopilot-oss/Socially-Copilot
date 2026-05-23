"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  buildTransformUrl,
  IMAGE_EDITOR_TOOLS,
} from "@/lib/imagekit-transforms";
import { cn } from "@/lib/utils";

type ImageEditorProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  onApply: (transformedUrl: string) => void;
};

export function ImageEditor({
  open,
  onOpenChange,
  imageUrl,
  onApply,
}: ImageEditorProps) {
  const [activeTransforms, setActiveTransforms] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const previewUrl = useMemo(
    () => buildTransformUrl(imageUrl, activeTransforms),
    [imageUrl, activeTransforms]
  );

  function toggleTransform(transform: string) {
    setActiveTransforms((current) =>
      current.includes(transform)
        ? current.filter((item) => item !== transform)
        : [...current, transform]
    );
  }

  function handleApply() {
    setLoading(true);
    onApply(previewUrl);
    setLoading(false);
    onOpenChange(false);
    setActiveTransforms([]);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Edit Image</DialogTitle>
          <DialogDescription>
            Apply ImageKit AI transforms. Preview updates in real time.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-2">
            {IMAGE_EDITOR_TOOLS.map((tool) => {
              const active = activeTransforms.includes(tool.transform);

              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => toggleTransform(tool.transform)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <Sparkles className="size-4 shrink-0" />
                  {tool.label}
                </button>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-xl border border-border bg-muted/20">
            {loading ? (
              <div className="flex min-h-80 items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
              </div>
            ) : (
              <Image
                src={previewUrl}
                alt="Transform preview"
                width={800}
                height={600}
                className="aspect-video w-full object-contain"
                unoptimized
              />
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={loading}>
            Apply & Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
