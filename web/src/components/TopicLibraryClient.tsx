"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Loader2,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import type { RecentTopicItem, TopicSummary } from "@/lib/topics-data";

const GUEST_RECENT_KEY = "orioncampus_recent_topics";

interface TopicLibraryClientProps {
  popularTopics: TopicSummary[];
  recentTopics: RecentTopicItem[];
  availableTags: string[];
  isSignedIn: boolean;
}

function formatRelativeDay(iso: string): string {
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return "Recently";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();

  const diffDays = Math.round((startOfToday - startOfTarget) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(target);
}

export function TopicLibraryClient({
  popularTopics,
  recentTopics,
  availableTags,
  isSignedIn,
}: TopicLibraryClientProps) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [results, setResults] = useState<TopicSummary[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [guestRecent, setGuestRecent] = useState<RecentTopicItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const isFiltering = query.trim().length > 0 || selectedTag.length > 0;

  useEffect(() => {
    if (isSignedIn) return;
    let active = true;

    async function loadGuestHistory() {
      try {
        const raw = window.localStorage.getItem(GUEST_RECENT_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return;

        const clean = parsed
          .filter(
            (item): item is RecentTopicItem =>
              Boolean(item) &&
              typeof item === "object" &&
              typeof (item as RecentTopicItem).slug === "string" &&
              typeof (item as RecentTopicItem).title === "string"
          )
          .slice(0, 6);

        if (active) {
          setGuestRecent(clean);
        }
      } catch {
        // Ignore unavailable localStorage.
      }
    }

    void loadGuestHistory();
    return () => {
      active = false;
    };
  }, [isSignedIn]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed && !selectedTag) {
      abortRef.current?.abort();
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setSearching(true);
      setSearchError("");

      try {
        const params = new URLSearchParams();
        if (trimmed) params.set("q", trimmed);
        if (selectedTag) params.set("tag", selectedTag);

        const response = await fetch(`/api/topics/search?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });

        const data = (await response.json()) as {
          topics?: TopicSummary[];
          error?: string;
        };

        if (!response.ok) {
          setSearchError(data.error || "Could not search topics right now.");
          setResults([]);
          return;
        }

        setResults(Array.isArray(data.topics) ? data.topics : []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("Could not reach the server to search topics.");
        }
      } finally {
        if (abortRef.current === controller) {
          setSearching(false);
        }
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, selectedTag]);

  function clearFilters() {
    abortRef.current?.abort();
    setQuery("");
    setSelectedTag("");
    setResults([]);
    setSearchError("");
    setSearching(false);
  }

  const displayedRecent = isSignedIn ? recentTopics : guestRecent;

  return (
    <div className="space-y-8">
      {/* Search Bar & Tag Filter Pills */}
      <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any networking topic: subnetting, OSPF, NAT, VLAN, DNS..."
            aria-label="Search networking topics"
            className="block w-full rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] py-3 pr-11 pl-12 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search text"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {availableTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#64748B]">
              Topics:
            </span>
            {availableTags.slice(0, 14).map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTag((prev) => (prev === tag ? "" : tag))
                  }
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            {isFiltering && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search Results View */}
      {isFiltering ? (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              {searching
                ? "Searching topics..."
                : `${results.length} matching ${results.length === 1 ? "topic" : "topics"}`}
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Clear search
            </button>
          </div>

          {searching ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-sm text-[#475569]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1B3B8C]" aria-hidden="true" />
              <span>Searching the Topic Library...</span>
            </div>
          ) : searchError ? (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
              {searchError}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                No topics matched your search.
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Try simpler keywords like &quot;subnet&quot;, &quot;DNS&quot;,
                &quot;VLAN&quot;, or &quot;NAT&quot;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {results.map((topic) => (
                <Link
                  key={topic.id}
                  href={`/topics/${topic.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 transition-colors hover:border-[#1B3B8C]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                        {topic.title}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#64748B] tabular-nums">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {topic.readCount}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {topic.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {topic.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#475569]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B8C]">
                      Read
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Default View: Most Popular + Recently Read side-by-side */
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Most Popular Topics */}
          <section className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp
                className="h-5 w-5 text-[#1B3B8C]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Most Popular Topics
              </h2>
            </div>

            <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
              {popularTopics.map((topic, index) => (
                <Link
                  key={topic.id}
                  href={`/topics/${topic.slug}`}
                  className="group flex items-start gap-4 p-5 transition-colors hover:bg-[#FAF9F6]"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#FAF9F6] font-mono text-xs font-semibold text-[#1B3B8C] tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                        {topic.title}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#64748B] tabular-nums">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {topic.readCount} reads
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      {topic.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topic.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] text-[#475569]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Recently Read Topics */}
          <section className="lg:col-span-5">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#1B3B8C]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                Recently Read Topics
              </h2>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
              {displayedRecent.length === 0 ? (
                <div className="p-7 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FAF9F6]">
                    <BookOpen
                      className="h-4 w-4 text-[#475569]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#0F172A]">
                    No recently read topics yet
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    Open any guide from the popular list or search bar to start
                    building your quick-reference list.
                  </p>
                  {!isSignedIn && (
                    <Link
                      href="/auth/login?next=/topics"
                      className="mt-4 inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-medium text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC]"
                    >
                      Sign in to sync reading history
                    </Link>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {displayedRecent.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/topics/${item.slug}`}
                      className="group block p-5 transition-colors hover:bg-[#FAF9F6]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {item.title}
                        </h3>
                        <span
                          className="shrink-0 text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          {formatRelativeDay(item.lastReadAt)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                        {item.summary}
                      </p>
                    </Link>
                  ))}

                  {!isSignedIn && (
                    <div className="bg-[#FAF9F6] px-5 py-3 text-center">
                      <Link
                        href="/auth/login?next=/topics"
                        className="text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                      >
                        Sign in to sync reading history across devices
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
