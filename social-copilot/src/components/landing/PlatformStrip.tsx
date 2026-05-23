const platforms = [
  "X / Twitter",
  "Instagram",
  "YouTube",
  "TikTok",
  "LinkedIn",
  "Facebook",
];

export function PlatformStrip() {
  return (
    <section className="border-y border-border/60 bg-muted/30 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-6 text-center text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Supported platforms
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {platforms.map((platform) => (
            <span
              key={platform}
              className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm"
            >
              {platform}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
