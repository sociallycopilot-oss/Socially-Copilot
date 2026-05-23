import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const chartBars = [42, 58, 35, 72, 48, 65, 52, 78, 44, 61, 55, 70];

export function ChartPlaceholder() {
  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle>Engagement Over Time</CardTitle>
        <CardDescription>
          Daily published posts over the last 30 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative h-64 overflow-hidden rounded-xl border border-border bg-muted/30 p-4">
          <div className="absolute inset-x-4 top-4 flex h-[calc(100%-2rem)] flex-col justify-between">
            {[0, 1, 2, 3].map((line) => (
              <div
                key={line}
                className="border-t border-dashed border-border/70"
              />
            ))}
          </div>
          <div className="relative flex h-full items-end justify-between gap-2 px-1">
            {chartBars.map((height, index) => (
              <div
                key={index}
                className="w-full max-w-8 rounded-t-md bg-primary/70 transition-all"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
