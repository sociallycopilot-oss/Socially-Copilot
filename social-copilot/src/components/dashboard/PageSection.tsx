import { cn } from "@/lib/utils";

type PageSectionProps = {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
};

export function PageSection({
  title,
  description,
  children,
  className,
  action,
}: PageSectionProps) {
  return (
    <section className={cn("space-y-6", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}
