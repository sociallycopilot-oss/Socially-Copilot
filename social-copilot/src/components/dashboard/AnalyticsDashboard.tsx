"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FileText,
  RefreshCw,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AnalyticsData } from "@/lib/analytics";
import { getPlatformDefinition } from "@/lib/platforms";

const emptyData: AnalyticsData = {
  stats: { total: 0, published: 0, scheduled: 0, draft: 0, failed: 0 },
  dailyPublished: [],
  platformBreakdown: [],
  recentPosts: [],
};

const RANGE_OPTIONS = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
] as const;

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [rangeDays, setRangeDays] = useState(30);

  const load = useCallback(async (days = rangeDays) => {
    setLoading(true);
    try {
      const to = new Date();
      const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
      const response = await fetch(
        `/api/analytics?from=${from.toISOString()}&to=${to.toISOString()}`
      );
      const json = (await response.json()) as AnalyticsData;
      setData(json);
      setUpdatedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    } finally {
      setLoading(false);
    }
  }, [rangeDays]);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      setLoading(true);
      try {
        const to = new Date();
        const from = new Date(to.getTime() - rangeDays * 24 * 60 * 60 * 1000);
        const response = await fetch(
          `/api/analytics?from=${from.toISOString()}&to=${to.toISOString()}`
        );
        const json = (await response.json()) as AnalyticsData;
        if (!cancelled) {
          setData(json);
          setUpdatedAt(
            new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitial();
    return () => { cancelled = true; };
  }, [rangeDays]);

  const isEmpty = data.stats.total === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {updatedAt ? (
          <span className="text-xs text-muted-foreground">
            Updated {updatedAt}
          </span>
        ) : null}
        <Button variant="outline" size="sm" onClick={() => load()} disabled={loading}>
          <RefreshCw data-icon="inline-start" className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
        {RANGE_OPTIONS.map((option) => (
          <Button
            key={option.days}
            variant={rangeDays === option.days ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => setRangeDays(option.days)}
          >
            Last {option.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Posts"
          value={data.stats.total}
          helperText="All posts in your workspace"
          icon={FileText}
          className="rounded-xl shadow-sm"
        />
        <StatCard
          label="Published"
          value={data.stats.published}
          helperText="Successfully live on platforms"
          icon={CheckCircle2}
          className="rounded-xl shadow-sm"
        />
        <StatCard
          label="Scheduled"
          value={data.stats.scheduled}
          helperText="Queued for future publishing"
          icon={CalendarClock}
          className="rounded-xl shadow-sm"
        />
        <StatCard
          label="Failed"
          value={data.stats.failed}
          helperText="Needs attention or retry"
          icon={AlertCircle}
          className="rounded-xl shadow-sm"
        />
      </div>

      {isEmpty ? (
        <Card className="rounded-xl">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No posts yet.{" "}
              <Link href="/dashboard/new-post" className="font-medium text-primary hover:underline">
                Create your first post
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card className="rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Engagement Over Time</CardTitle>
                <CardDescription>
                  Daily published posts over the last 30 days
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.dailyPublished}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Platform Distribution</CardTitle>
                <CardDescription>Posts by connected platform</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.platformBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis
                      dataKey="platform"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) =>
                        getPlatformDefinition(value)?.name ?? value
                      }
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle>Recent Posts</CardTitle>
              <CardDescription>Your latest content activity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col gap-2 rounded-xl border border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{post.status}</Badge>
                      {post.platforms.map((platform) => (
                        <Badge key={platform} variant="secondary">
                          {getPlatformDefinition(platform)?.name ?? platform}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm">{post.content.slice(0, 120)}</p>
                  </div>
                  <Link
                    href={`/dashboard/new-post?postId=${post.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
