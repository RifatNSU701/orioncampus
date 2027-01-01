"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  ListChecks,
  RotateCcw,
  Search,
  Timer,
} from "lucide-react";
import { InlineMathText } from "@/components/LessonMarkdown";
import {
  INTERVIEW_BANK,
  INTERVIEW_ROLE_META,
  INTERVIEW_ROLES_BY_SECTOR,
  INTERVIEW_SECTOR_META,
  type InterviewDifficulty,
  type InterviewQuestion,
  type InterviewRole,
  type InterviewSector,
} from "@/lib/interview-bank";

const STORAGE_KEY = "orioncampus_interview_confident_v1";
const MOCK_DURATION_SECONDS = 90;

type RoleFilter = "all" | InterviewRole;
type DifficultyFilter = "all" | InterviewDifficulty;
type MockRating = "confident" | "review";

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getQuestionSector(question: InterviewQuestion): InterviewSector {
  return question.sector ?? INTERVIEW_ROLE_META[question.role].sector;
}

function pickMockQuestions(
  role: RoleFilter,
  sector: InterviewSector
): InterviewQuestion[] {
  const pool =
    role === "all"
      ? INTERVIEW_BANK.filter((q) => getQuestionSector(q) === sector)
      : INTERVIEW_BANK.filter((q) => q.role === role);
  // Fisher-Yates shuffle triggered only by explicit button click.
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, 5);
}

export function InterviewPrepClient() {
  const [sector, setSector] = useState<InterviewSector>("networking");
  const [mode, setMode] = useState<"study" | "mock">("study");
  const [confidentIds, setConfidentIds] = useState<string[]>([]);

  // Study Bank filters
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  // Mock Interview state
  const [mockRole, setMockRole] = useState<RoleFilter>(
    INTERVIEW_ROLES_BY_SECTOR.networking[0]
  );
  const [mockActive, setMockActive] = useState(false);
  const [mockFinished, setMockFinished] = useState(false);
  const [mockQuestions, setMockQuestions] = useState<InterviewQuestion[]>([]);
  const [mockIndex, setMockIndex] = useState(0);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(MOCK_DURATION_SECONDS);
  const [mockAnswerRevealed, setMockAnswerRevealed] = useState(false);
  const [mockRatings, setMockRatings] = useState<Record<string, MockRating>>({});

  // Load persisted readiness state without synchronous setState in effect body.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const validIds = new Set(INTERVIEW_BANK.map((q) => q.id));
          setConfidentIds(
            parsed.filter(
              (id): id is string => typeof id === "string" && validIds.has(id)
            )
          );
        }
      } catch {
        // Ignore unavailable localStorage.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Mock interview speaking countdown timer.
  useEffect(() => {
    if (!mockActive || mockFinished || mockAnswerRevealed) return;
    const timer = window.setInterval(() => {
      setMockSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setMockAnswerRevealed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mockActive, mockFinished, mockAnswerRevealed, mockIndex]);

  function handleSectorChange(nextSector: InterviewSector) {
    if (nextSector === sector) return;
    setSector(nextSector);
    setRoleFilter("all");
    setSearchQuery("");
    setDifficultyFilter("all");
    setMockRole(INTERVIEW_ROLES_BY_SECTOR[nextSector][0]);
    setMockActive(false);
    setMockFinished(false);
    setMockQuestions([]);
    setMockIndex(0);
    setMockRatings({});
    setMockAnswerRevealed(false);
    setMockSecondsLeft(MOCK_DURATION_SECONDS);
  }

  function persistConfident(nextIds: string[]) {
    setConfidentIds(nextIds);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage quota errors.
    }
  }

  function toggleConfident(questionId: string) {
    const next = confidentIds.includes(questionId)
      ? confidentIds.filter((id) => id !== questionId)
      : [...confidentIds, questionId];
    persistConfident(next);
  }

  function toggleReveal(questionId: string) {
    setRevealedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  }

  const sectorQuestions = useMemo(
    () => INTERVIEW_BANK.filter((q) => getQuestionSector(q) === sector),
    [sector]
  );

  const sectorRoles = INTERVIEW_ROLES_BY_SECTOR[sector];

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectorQuestions.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (difficultyFilter !== "all" && item.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.modelAnswer.toLowerCase().includes(q) ||
        item.deepDive.toLowerCase().includes(q) ||
        (item.keyTalkingPoints ?? []).some((pt) => pt.toLowerCase().includes(q))
      );
    });
  }, [sectorQuestions, roleFilter, difficultyFilter, searchQuery]);

  function startMockSession(overrideRole?: RoleFilter) {
    const targetRole = overrideRole ?? mockRole;
    if (overrideRole) {
      setMockRole(overrideRole);
    }
    const chosen = pickMockQuestions(targetRole, sector);
    setMockQuestions(chosen);
    setMockIndex(0);
    setMockRatings({});
    setMockAnswerRevealed(false);
    setMockSecondsLeft(MOCK_DURATION_SECONDS);
    setMockFinished(false);
    setMockActive(true);
  }

  function handleMockRate(question: InterviewQuestion, rating: MockRating) {
    const nextRatings: Record<string, MockRating> = {
      ...mockRatings,
      [question.id]: rating,
    };
    setMockRatings(nextRatings);

    if (rating === "confident" && !confidentIds.includes(question.id)) {
      persistConfident([...confidentIds, question.id]);
    } else if (rating === "review" && confidentIds.includes(question.id)) {
      persistConfident(confidentIds.filter((id) => id !== question.id));
    }

    if (mockIndex < mockQuestions.length - 1) {
      setMockIndex((prev) => prev + 1);
      setMockAnswerRevealed(false);
      setMockSecondsLeft(MOCK_DURATION_SECONDS);
    } else {
      setMockFinished(true);
      setMockActive(false);
    }
  }

  const sectorConfidentCount = sectorQuestions.filter((q) =>
    confidentIds.includes(q.id)
  ).length;
  const sectorReadinessPct =
    sectorQuestions.length > 0
      ? Math.round((sectorConfidentCount / sectorQuestions.length) * 100)
      : 0;

  const totalConfidentAll = confidentIds.length;
  const totalAll = INTERVIEW_BANK.length;

  const roleTabs: Array<{ key: RoleFilter; label: string; count: number }> = [
    { key: "all", label: "All Roles", count: sectorQuestions.length },
    ...sectorRoles.map((roleKey) => ({
      key: roleKey,
      label: INTERVIEW_ROLE_META[roleKey].shortLabel,
      count: sectorQuestions.filter((q) => q.role === roleKey).length,
    })),
  ];

  const currentMockQuestion = mockQuestions[mockIndex];
  const mockConfidentCount = mockQuestions.filter(
    (q) => mockRatings[q.id] === "confident"
  ).length;
  const mockReviewQuestions = mockQuestions.filter(
    (q) => mockRatings[q.id] === "review"
  );

  const sectorMeta = INTERVIEW_SECTOR_META[sector];
  const searchPlaceholder =
    sector === "cybersecurity"
      ? "Search keywords: Sysmon, XSS, SSRF, Kerberos, SBOM, MCP..."
      : sector === "systems-analysis-design"
        ? "Search keywords: CPM, PERT, EVM, DFD, Use Case, Composition, Risk..."
        : sector === "physics"
          ? "Search keywords: Vernier, Carnot, Kirchhoff, Lorentz, Photoelectric, Hubble..."
          : "Search keywords: OSPF, ARP, PPPoE, ACL, DNS...";

  return (
    <div className="space-y-6">
      {/* Header & Readiness Tracker */}
      <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
        {/* Sector Selector */}
        <div
          className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-5"
          role="tablist"
          aria-label="Choose interview sector"
        >
          <span className="mr-1 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
            Sector:
          </span>
          {(
            [
              "networking",
              "cybersecurity",
              "systems-analysis-design",
              "physics",
            ] as InterviewSector[]
          ).map(
            (secKey) => {
              const selected = sector === secKey;
              const secCount = INTERVIEW_BANK.filter(
                (q) => getQuestionSector(q) === secKey
              ).length;
              return (
                <button
                  key={secKey}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSectorChange(secKey)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                  }`}
                >
                  <span>{INTERVIEW_SECTOR_META[secKey].label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      selected ? "text-[#FFFFFF]/80" : "text-[#64748B]"
                    }`}
                  >
                    ({secCount})
                  </span>
                </button>
              );
            }
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Career &amp; Interview Prep
            </span>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              {sectorMeta.label} Interview Question Bank
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              {sectorMeta.description} Every answer is written in plain, natural
              English you can speak out loud in real interviews.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 lg:col-span-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="tracking-wider text-[#475569] uppercase">
                {sectorMeta.shortLabel} Readiness
              </span>
              <span className="font-mono text-[#0F172A] tabular-nums">
                {sectorReadinessPct}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full transition-all ${
                  sectorReadinessPct >= 100 ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                }`}
                style={{ width: `${sectorReadinessPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#475569] tabular-nums">
              {sectorConfidentCount} of {sectorQuestions.length} Marked Confident
            </p>
            <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
              {totalConfidentAll} of {totalAll} across all sectors · saved in
              this browser.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-7 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            onClick={() => setMode("study")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              mode === "study"
                ? "bg-[#1B3B8C] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:bg-[#F1F5F9]"
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Study Bank Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("mock")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              mode === "mock"
                ? "bg-[#1B3B8C] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:bg-[#F1F5F9]"
            }`}
          >
            <Timer className="h-4 w-4" aria-hidden="true" />
            <span>Mock Interview Mode</span>
          </button>
        </div>
      </section>

      {mode === "study" ? (
        <>
          {/* Filter Controls */}
          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
            <div className="flex flex-wrap gap-2">
              {roleTabs.map((tab) => {
                const selected = roleFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRoleFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        selected ? "text-[#FFFFFF]/80" : "text-[#64748B]"
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search interview questions"
                  className="block w-full rounded-md border border-[#CBD5E1] bg-[#FAF9F6] py-2 pr-3.5 pl-10 text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
              <select
                value={difficultyFilter}
                onChange={(e) =>
                  setDifficultyFilter(e.target.value as DifficultyFilter)
                }
                aria-label="Filter by difficulty"
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A]"
              >
                <option value="all">All Levels</option>
                <option value="Foundational">Foundational</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Scenario">Scenario</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[#64748B] tabular-nums">
            Showing {filteredQuestions.length} of {sectorQuestions.length}{" "}
            {sectorMeta.shortLabel} interview questions
          </p>

          {/* Study Cards */}
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
              No interview questions match your current filters.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((item) => {
                const revealed = revealedIds.includes(item.id);
                const confident = confidentIds.includes(item.id);
                const roleMeta = INTERVIEW_ROLE_META[item.role];

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 text-[11px] font-medium text-[#1B3B8C]">
                          {roleMeta.shortLabel}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                          {item.difficulty}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleConfident(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          confident
                            ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                            : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569] hover:border-[#1B3B8C] hover:text-[#1B3B8C]"
                        }`}
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>
                          {confident ? "Marked Confident" : "Mark Confident"}
                        </span>
                      </button>
                    </div>

                    <h2 className="mt-3 font-serif text-xl leading-snug font-semibold text-[#0F172A]">
                      <InlineMathText content={item.question} />
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                      >
                        {revealed ? (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {revealed ? "Hide Model Answer" : "Reveal Model Answer"}
                        </span>
                      </button>

                      <Link
                        href={`/course/${item.relatedLessonSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                      >
                        <span>Review related lesson</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    {revealed && (
                      <div className="mt-5 space-y-4 border-t border-[#E2E8F0] pt-5">
                        <div>
                          <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                            Model Answer (Speak Out Loud)
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                            <InlineMathText content={item.modelAnswer} />
                          </p>
                        </div>

                        {item.keyTalkingPoints &&
                          item.keyTalkingPoints.length > 0 && (
                            <div className="rounded-lg border border-[#DBEAFE] bg-[#F1F5FD] p-4">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                                <ListChecks
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Key Talking Points</span>
                              </div>
                              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#0F172A]">
                                {item.keyTalkingPoints.map((point) => (
                                  <li key={point}>
                                    <InlineMathText content={point} />
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                          <p className="text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
                            Deep Dive / Example
                          </p>
                          <pre className="mt-1.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#334155]">
                            <InlineMathText content={item.deepDive} />
                          </pre>
                        </div>

                        <div className="rounded-r-lg border border-[#FDE68A] border-l-4 border-l-[#B45309] bg-[#FFFBEB] p-4">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309] uppercase">
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Follow-Up Trap</span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#78350F]">
                            <InlineMathText content={item.followUpTrap} />
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : mockFinished ? (
        /* Mock Interview End Summary */
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            Mock Interview Summary · {sectorMeta.shortLabel}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
            Confident on {mockConfidentCount} of {mockQuestions.length} questions
          </h2>
          <p className="mt-2 text-sm text-[#475569]">
            Any question you rated Confident was automatically added to your
            overall readiness tracker above.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4">
              <p className="text-xs font-semibold text-[#15803D] uppercase">
                Confident
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#15803D] tabular-nums">
                {mockConfidentCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4">
              <p className="text-xs font-semibold text-[#B45309] uppercase">
                Needs Review
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#B45309] tabular-nums">
                {mockReviewQuestions.length}
              </p>
            </div>
          </div>

          {mockReviewQuestions.length > 0 && (
            <div className="mt-6 space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Topics to Review Next
              </h3>
              {mockReviewQuestions.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
                >
                  <p className="max-w-xl text-sm font-medium text-[#0F172A]">
                    <InlineMathText content={q.question} />
                  </p>
                  <Link
                    href={`/course/${q.relatedLessonSlug}`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
                  >
                    <span>Review Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startMockSession()}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Run Another Mock Set</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("study")}
              className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Back to Study Bank
            </button>
          </div>
        </section>
      ) : mockActive && currentMockQuestion ? (
        /* Active Timed 5-Question Mock Interview */
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-xs font-medium text-[#1B3B8C]">
                {INTERVIEW_ROLE_META[currentMockQuestion.role].shortLabel}
              </span>
              <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                {currentMockQuestion.difficulty}
              </span>
              <span className="font-mono text-xs text-[#475569] tabular-nums">
                Question {mockIndex + 1} of {mockQuestions.length}
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-sm font-semibold tabular-nums ${
                mockSecondsLeft < 20
                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#E2E8F0] bg-[#FAF9F6] text-[#0F172A]"
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(mockSecondsLeft)}</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#64748B]">
            Practice answering out loud before the 90-second timer ends, then
            reveal the model answer and rate yourself honestly.
          </p>

          <h2 className="mt-4 font-serif text-2xl leading-snug font-semibold text-[#0F172A]">
            <InlineMathText content={currentMockQuestion.question} />
          </h2>

          {!mockAnswerRevealed ? (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setMockAnswerRevealed(true)}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Reveal Model Answer</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4 border-t border-[#E2E8F0] pt-5">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                  Model Answer
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                  <InlineMathText content={currentMockQuestion.modelAnswer} />
                </p>
              </div>

              {currentMockQuestion.keyTalkingPoints &&
                currentMockQuestion.keyTalkingPoints.length > 0 && (
                  <div className="rounded-lg border border-[#DBEAFE] bg-[#F1F5FD] p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                      <ListChecks
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Key Talking Points</span>
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#0F172A]">
                      {currentMockQuestion.keyTalkingPoints.map((point) => (
                        <li key={point}>
                          <InlineMathText content={point} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#334155]">
                  <InlineMathText content={currentMockQuestion.deepDive} />
                </pre>
              </div>

              <div className="rounded-r-lg border border-[#FDE68A] border-l-4 border-l-[#B45309] bg-[#FFFBEB] p-4">
                <p className="text-xs font-semibold text-[#B45309] uppercase">
                  Follow-Up Trap
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#78350F]">
                  <InlineMathText content={currentMockQuestion.followUpTrap} />
                </p>
              </div>

              <div className="pt-2">
                <p className="mb-2.5 text-xs font-semibold tracking-wider text-[#475569] uppercase">
                  How well did you answer?
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleMockRate(currentMockQuestion, "confident")
                    }
                    className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#166534]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Confident</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMockRate(currentMockQuestion, "review")}
                    className="inline-flex items-center gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-5 py-2.5 text-sm font-medium text-[#B45309] hover:bg-[#FEF3C7]"
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <span>Needs Review</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* Mock Interview Launcher */
        <section className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
          <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
            Start a 5-Question {sectorMeta.shortLabel} Mock Interview
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569]">
            Pick your target role. You get 90 seconds per question to answer out
            loud, compare against our model response and talking points, and
            rate your confidence.
          </p>

          <div
            className={`mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              sectorRoles.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
            }`}
          >
            {sectorRoles.map((roleKey) => {
              const meta = INTERVIEW_ROLE_META[roleKey];
              const selected = mockRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => setMockRole(roleKey)}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    selected
                      ? "border-[#1B3B8C] bg-[#EFF4FC]"
                      : "border-[#E2E8F0] bg-[#FAF9F6] hover:border-[#CBD5E1]"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {meta.shortLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startMockSession()}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              <span>Begin 5-Question Mock Interview</span>
            </button>
            <button
              type="button"
              onClick={() => startMockSession("all")}
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Mixed {sectorMeta.shortLabel} Roles (Random 5)
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
