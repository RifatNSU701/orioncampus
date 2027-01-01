"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { InlineMathText } from "@/components/LessonMarkdown";
import type {
  RecentTopicItem,
  TopicSectorOption,
  TopicSummary,
} from "@/lib/topics-data";

const GUEST_RECENT_KEY = "orioncampus_recent_topics";

interface TopicLibraryClientProps {
  popularTopics: TopicSummary[];
  allTopics: TopicSummary[];
  recentTopics: RecentTopicItem[];
  availableTags: string[];
  availableSectors: TopicSectorOption[];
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

  const diffDays = Math.round(
    (startOfToday - startOfTarget) / (24 * 60 * 60 * 1000)
  );
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(target);
}

function sectorBadgeClasses(sectorSlug: string): string {
  if (sectorSlug === "cybersecurity") {
    return "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]";
  }
  if (sectorSlug === "systems-analysis-design") {
    return "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
  }
  if (sectorSlug === "physics") {
    return "border-[#CBD5E1] bg-[#FAF9F6] text-[#0F172A]";
  }
  return "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]";
}

export function TopicLibraryClient({
  popularTopics,
  allTopics,
  recentTopics,
  availableTags,
  availableSectors,
  isSignedIn,
}: TopicLibraryClientProps) {
  const [selectedSector, setSelectedSector] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [showAllPopular, setShowAllPopular] = useState(false);
  const [results, setResults] = useState<TopicSummary[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [guestRecent, setGuestRecent] = useState<RecentTopicItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const isFiltering = query.trim().length > 0 || selectedTag.length > 0;

  const topicBySlug = useMemo(() => {
    const map = new Map<string, TopicSummary>();
    for (const topic of allTopics) {
      map.set(topic.slug, topic);
    }
    return map;
  }, [allTopics]);

  const sectorOptions = useMemo<TopicSectorOption[]>(() => {
    const hasNet = availableSectors.some((s) => s.slug === "networking");
    const hasCyber = availableSectors.some((s) => s.slug === "cybersecurity");
    const hasIsad = availableSectors.some(
      (s) => s.slug === "systems-analysis-design"
    );
    const hasPhysics = availableSectors.some((s) => s.slug === "physics");
    const list = [...availableSectors];
    if (!hasNet) {
      list.unshift({ slug: "networking", name: "Networking", count: 0 });
    }
    if (!hasCyber) {
      list.push({ slug: "cybersecurity", name: "Cybersecurity", count: 0 });
    }
    if (!hasIsad) {
      list.push({
        slug: "systems-analysis-design",
        name: "Systems Analysis & Design",
        count: 0,
      });
    }
    if (!hasPhysics) {
      list.push({
        slug: "physics",
        name: "Physics",
        count: 0,
      });
    }
    return list;
  }, [availableSectors]);

  const sectorFilteredAll = useMemo(() => {
    if (selectedSector === "all") return allTopics;
    return allTopics.filter((topic) => topic.sectorSlug === selectedSector);
  }, [allTopics, selectedSector]);

  const sectorTags = useMemo(() => {
    if (selectedSector === "all") return availableTags;
    const set = new Set<string>();
    for (const topic of sectorFilteredAll) {
      for (const tag of topic.tags) {
        set.add(tag);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [availableTags, sectorFilteredAll, selectedSector]);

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
          .map((item) => {
            const live = topicBySlug.get(item.slug);
            return {
              ...item,
              sectorSlug: item.sectorSlug || live?.sectorSlug || "networking",
              sectorName: item.sectorName || live?.sectorName || "Networking",
            };
          })
          .slice(0, 12);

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
  }, [isSignedIn, topicBySlug]);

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
        if (selectedSector !== "all") params.set("sector", selectedSector);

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
  }, [query, selectedTag, selectedSector]);

  function handleSectorChange(nextSector: string) {
    setSelectedSector(nextSector);
    setShowAllPopular(false);
    if (selectedTag && nextSector !== "all") {
      const stillExists = allTopics.some(
        (t) => t.sectorSlug === nextSector && t.tags.includes(selectedTag)
      );
      if (!stillExists) {
        setSelectedTag("");
      }
    }
  }

  function clearFilters() {
    abortRef.current?.abort();
    setQuery("");
    setSelectedTag("");
    setResults([]);
    setSearchError("");
    setSearching(false);
  }

  const basePopular =
    selectedSector === "all" && popularTopics.length > 0 && !showAllPopular
      ? popularTopics
      : sectorFilteredAll;
  const displayedPopular = showAllPopular ? basePopular : basePopular.slice(0, 8);

  const displayedRecent = useMemo(() => {
    const source = isSignedIn ? recentTopics : guestRecent;
    const filtered =
      selectedSector === "all"
        ? source
        : source.filter((item) => item.sectorSlug === selectedSector);
    return filtered.slice(0, 6);
  }, [isSignedIn, recentTopics, guestRecent, selectedSector]);

  const activeSectorLabel =
    selectedSector === "all"
      ? "All Sectors"
      : (sectorOptions.find((s) => s.slug === selectedSector)?.name ??
        selectedSector);

  return (
    <div className="space-y-8">
      {/* Sector Tabs, Search Bar & Tag Filter Pills */}
      <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
        <div
          className="mb-4 flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-4"
          role="tablist"
          aria-label="Filter topics by sector"
        >
          <span className="mr-1 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
            Sector:
          </span>
          <button
            type="button"
            role="tab"
            aria-selected={selectedSector === "all"}
            onClick={() => handleSectorChange("all")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedSector === "all"
                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
            }`}
          >
            <span>All</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                selectedSector === "all" ? "text-[#FFFFFF]/80" : "text-[#64748B]"
              }`}
            >
              ({allTopics.length})
            </span>
          </button>

          {sectorOptions.map((sec) => {
            const active = selectedSector === sec.slug;
            return (
              <button
                key={sec.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSectorChange(sec.slug)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                    : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                }`}
              >
                <span>{sec.name}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? "text-[#FFFFFF]/80" : "text-[#64748B]"
                  }`}
                >
                  ({sec.count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any topic: subnetting, OSPF, TLS, XSS, CPM, PERT, UML, DFD, EVM..."
            aria-label="Search reference topics"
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

        {sectorTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#64748B]">
              Tags:
            </span>
            {sectorTags.slice(0, 16).map((tag) => {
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
                : `${results.length} matching ${results.length === 1 ? "topic" : "topics"}${
                    selectedSector !== "all" ? ` in ${activeSectorLabel}` : ""
                  }`}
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
              <Loader2
                className="h-4 w-4 animate-spin text-[#1B3B8C]"
                aria-hidden="true"
              />
              <span>Searching the Topic Library...</span>
            </div>
          ) : searchError ? (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
              {searchError}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                No topics matched your search
                {selectedSector !== "all" ? ` in ${activeSectorLabel}` : ""}.
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Try simpler keywords like &quot;subnet&quot;, &quot;DNS&quot;,
                &quot;TLS&quot;, &quot;XSS&quot;, or &quot;SIEM&quot;.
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
                      <div>
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${sectorBadgeClasses(
                            topic.sectorSlug
                          )}`}
                        >
                          {topic.sectorName}
                        </span>
                        <h3 className="mt-2 font-serif text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                          {topic.title}
                        </h3>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#64748B] tabular-nums">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {topic.readCount}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      <InlineMathText content={topic.summary} />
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp
                  className="h-5 w-5 text-[#1B3B8C]"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                  {selectedSector === "all"
                    ? "Most Popular Topics"
                    : `Most Popular in ${activeSectorLabel}`}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#64748B] tabular-nums">
                {displayedPopular.length} of {sectorFilteredAll.length} shown
              </span>
            </div>

            {sectorFilteredAll.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No topics are available in {activeSectorLabel} yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
                {displayedPopular.map((topic, index) => (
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
                        <div className="min-w-0">
                          {selectedSector === "all" && (
                            <span
                              className={`mb-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${sectorBadgeClasses(
                                topic.sectorSlug
                              )}`}
                            >
                              {topic.sectorName}
                            </span>
                          )}
                          <h3 className="font-serif text-lg font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                            {topic.title}
                          </h3>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#64748B] tabular-nums">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          {topic.readCount} reads
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        <InlineMathText content={topic.summary} />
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

                {sectorFilteredAll.length > 8 && (
                  <div className="bg-[#FAF9F6] px-5 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllPopular((prev) => !prev)}
                      className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
                    >
                      {showAllPopular
                        ? "Show top 8 only"
                        : `Browse all ${sectorFilteredAll.length} ${
                            selectedSector === "all"
                              ? "topics"
                              : `${activeSectorLabel} topics`
                          }`}
                    </button>
                  </div>
                )}
              </div>
            )}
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
                    No recently read topics
                    {selectedSector !== "all" ? ` in ${activeSectorLabel}` : ""}{" "}
                    yet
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
                        <div className="min-w-0">
                          {selectedSector === "all" && (
                            <span
                              className={`mb-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${sectorBadgeClasses(
                                item.sectorSlug
                              )}`}
                            >
                              {item.sectorName}
                            </span>
                          )}
                          <h3 className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#1B3B8C]">
                            {item.title}
                          </h3>
                        </div>
                        <span
                          className="shrink-0 text-[11px] text-[#64748B]"
                          suppressHydrationWarning
                        >
                          {formatRelativeDay(item.lastReadAt)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                        <InlineMathText content={item.summary} />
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
