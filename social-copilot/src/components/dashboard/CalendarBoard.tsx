"use client";

import Link from "next/link";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { PostDetailSheet } from "@/components/dashboard/PostDetailSheet";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Post, PostTarget } from "@/db/schema";
import { cn } from "@/lib/utils";
import { getPlatformColor, getPlatformDefinition } from "@/lib/platforms";

type CalendarPost = Post & {
  targets: PostTarget[];
};

type CalendarView = "month" | "week" | "day";

function getPostDate(post: CalendarPost) {
  return new Date(post.scheduledAt ?? post.createdAt);
}

export function CalendarBoard() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [posts, setPosts] = useState<CalendarPost[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);
  const [draggedPostId, setDraggedPostId] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    const response = await fetch("/api/posts");
    const data = (await response.json()) as { posts: CalendarPost[] };
    setPosts(data.posts ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      const response = await fetch("/api/posts");
      const data = (await response.json()) as { posts: CalendarPost[] };
      if (!cancelled) {
        setPosts(data.posts ?? []);
      }
    }

    fetchInitial();
    return () => { cancelled = true; };
  }, []);

  const filteredPosts = useMemo(() => {
    if (statusFilter === "all") {
      return posts;
    }

    return posts.filter((post) => post.status === statusFilter);
  }, [posts, statusFilter]);

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));

    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [currentDate]);

  async function reschedulePost(postId: string, date: Date) {
    const post = posts.find((item) => item.id === postId);

    if (!post || post.status === "published") {
      return;
    }

    const existing = getPostDate(post);
    const nextDate = new Date(date);
    nextDate.setHours(existing.getHours(), existing.getMinutes(), 0, 0);

    const response = await fetch(`/api/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheduledAt: nextDate.toISOString() }),
    });

    if (response.ok) {
      await loadPosts();
    }
  }

  function renderPostChip(post: CalendarPost, draggable = true) {
    const platform = post.targets[0]?.platform ?? "twitter";
    const canDrag = draggable && post.status !== "published";

    return (
      <button
        key={post.id}
        type="button"
        draggable={canDrag}
        onDragStart={() => setDraggedPostId(post.id)}
        onDragEnd={() => setDraggedPostId(null)}
        onClick={() => setSelectedPost(post)}
        className={cn(
          "mb-1 block w-full truncate rounded-full px-2.5 py-1 text-left text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90",
          getPlatformColor(platform)
        )}
      >
        {post.content.slice(0, 42)}
        {post.content.length > 42 ? "..." : ""}
      </button>
    );
  }

  return (
    <>
      <Tabs defaultValue="calendar" className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <TabsList>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="posts">Posts</TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentDate((date) =>
                  view === "month" ? subMonths(date, 1) : addDays(date, -7)
                )
              }
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentDate((date) =>
                  view === "month" ? addMonths(date, 1) : addDays(date, 7)
                )
              }
            >
              <ChevronRight className="size-4" />
            </Button>
            <span className="min-w-36 text-sm font-medium">
              {format(currentDate, "MMMM yyyy")}
            </span>
          </div>
        </div>

        <TabsContent value="calendar" className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["month", "week", "day"] as CalendarView[]).map((item) => (
              <Button
                key={item}
                size="sm"
                variant={view === item ? "default" : "outline"}
                onClick={() => setView(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Button>
            ))}
          </div>

          {view === "month" ? (
            <Card className="rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Month view</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-medium text-muted-foreground">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (day) => (
                      <div key={day}>{day}</div>
                    )
                  )}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {monthDays.map((day) => {
                    const dayPosts = filteredPosts.filter((post) =>
                      isSameDay(getPostDate(post), day)
                    );

                    return (
                      <div
                        key={day.toISOString()}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={() => {
                          if (draggedPostId) {
                            void reschedulePost(draggedPostId, day);
                          }
                        }}
                        className={cn(
                          "min-h-28 rounded-xl border border-border p-2 transition-colors hover:bg-muted/30",
                          !isSameMonth(day, currentDate) && "bg-muted/20",
                          draggedPostId && "ring-1 ring-primary/30"
                        )}
                      >
                        <p className="mb-2 text-xs font-medium">
                          {format(day, "d")}
                        </p>
                        {dayPosts.map((post) => renderPostChip(post))}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {view === "week" ? (
            <Card className="rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>Week view</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-7">
                {weekDays.map((day) => {
                  const dayPosts = filteredPosts.filter((post) =>
                    isSameDay(getPostDate(post), day)
                  );

                  return (
                    <div
                      key={day.toISOString()}
                      className="min-h-40 rounded-xl border border-border bg-muted/10 p-3 transition-colors hover:bg-muted/20"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={() => {
                        if (draggedPostId) {
                          void reschedulePost(draggedPostId, day);
                        }
                      }}
                    >
                      <p className="mb-3 text-sm font-medium">
                        {format(day, "EEE d")}
                      </p>
                      {dayPosts.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No posts</p>
                      ) : (
                        dayPosts.map((post) => renderPostChip(post))
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ) : null}

          {view === "day" ? (
            <Card className="rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle>{format(currentDate, "EEEE, MMMM d")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {filteredPosts.filter((post) =>
                  isSameDay(getPostDate(post), currentDate)
                ).length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No posts scheduled for this day.
                  </p>
                ) : (
                  filteredPosts
                    .filter((post) => isSameDay(getPostDate(post), currentDate))
                    .map((post) => renderPostChip(post, false))
                )}
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["all", "draft", "scheduled", "published", "failed"].map(
              (status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={statusFilter === status ? "default" : "outline"}
                  onClick={() => setStatusFilter(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              )
            )}
          </div>

          {filteredPosts.length === 0 ? (
            <Card className="rounded-xl shadow-sm">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No posts found for this filter.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map((post) => (
                <Card key={post.id} className="rounded-xl shadow-sm">
                  <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{post.status}</Badge>
                        {post.targets.map((target) => (
                          <Badge key={target.id} variant="secondary">
                            {getPlatformDefinition(target.platform)?.name ??
                              target.platform}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-sm">{post.content}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(getPostDate(post), "PPpp")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPost(post)}
                      >
                        View
                      </Button>
                      <Link
                        href={`/dashboard/new-post?postId=${post.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Edit
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <PostDetailSheet
        post={selectedPost}
        open={Boolean(selectedPost)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedPost(null);
          }
        }}
        onUpdated={loadPosts}
      />
    </>
  );
}
