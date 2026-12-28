"use client";

import { useEffect, useRef } from "react";

const GUEST_RECENT_KEY = "orioncampus_recent_topics";

interface TopicReadTrackerProps {
  topicId: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
}

export function TopicReadTracker({
  topicId,
  slug,
  title,
  summary,
  tags,
}: TopicReadTrackerProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    try {
      const existingRaw = window.localStorage.getItem(GUEST_RECENT_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as Array<{ slug?: string }>) : [];
      const filtered = Array.isArray(existing)
        ? existing.filter((item) => item?.slug !== slug)
        : [];
      const next = [
        {
          id: topicId,
          slug,
          title,
          summary,
          tags,
          lastReadAt: new Date().toISOString(),
        },
        ...filtered,
      ].slice(0, 6);
      window.localStorage.setItem(GUEST_RECENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore unavailable localStorage.
    }

    void fetch("/api/topics/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId }),
    }).catch(() => {
      // Silent best-effort analytics/history update.
    });
  }, [topicId, slug, title, summary, tags]);

  return null;
}
