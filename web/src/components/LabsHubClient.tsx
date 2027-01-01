"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Layers,
  Network,
  Terminal,
} from "lucide-react";
import type { LabListItem, LabType } from "@/lib/labs-data";
import { AssessmentLaunchButton } from "@/components/AssessmentLaunchButton";

type FilterKey = "all" | "simulators" | "cli_ctf" | "quizzes";
type SectorFilterKey =
  | "all"
  | "networking"
  | "cybersecurity"
  | "systems-analysis-design";
type PhaseFilterKey = "all" | "phase_1_4" | "phase_5_6" | "phase_7_8";

interface LabsHubClientProps {
  labs: LabListItem[];
  isSignedIn: boolean;
}

const LAB_TYPE_META: Record<
  LabType,
  {
    label: string;
    icon: typeof Network;
  }
> = {
  subnetting: { label: "Subnetting Simulator", icon: Network },
  packet_flow: { label: "Packet Flow Simulator", icon: Layers },
  cli_terminal: { label: "CLI Terminal Lab", icon: Terminal },
  ctf: { label: "Security Challenge (CTF)", icon: Flag },
  quiz: { label: "Scenario Quiz", icon: ClipboardCheck },
};

function matchesTypeFilter(labType: LabType, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "simulators") {
    return labType === "subnetting" || labType === "packet_flow";
  }
  if (filter === "cli_ctf") {
    return labType === "cli_terminal" || labType === "ctf";
  }
  return labType === "quiz";
}

function matchesPhaseFilter(
  lab: LabListItem,
  phaseFilter: PhaseFilterKey
): boolean {
  if (phaseFilter === "all") return true;
  if (lab.sectorSlug === "cybersecurity") {
    if (phaseFilter === "phase_1_4") {
      return lab.moduleNumber >= 1 && lab.moduleNumber <= 16;
    }
    return false;
  }
  if (lab.sectorSlug === "systems-analysis-design") {
    if (phaseFilter === "phase_1_4") {
      return lab.moduleNumber >= 1 && lab.moduleNumber <= 12;
    }
    if (phaseFilter === "phase_5_6") {
      return lab.moduleNumber >= 13 && lab.moduleNumber <= 20;
    }
    return lab.moduleNumber >= 21 && lab.moduleNumber <= 25;
  }
  if (phaseFilter === "phase_1_4") {
    return lab.moduleNumber >= 1 && lab.moduleNumber <= 12;
  }
  if (phaseFilter === "phase_5_6") {
    return lab.moduleNumber >= 13 && lab.moduleNumber <= 16;
  }
  return lab.moduleNumber >= 17 && lab.moduleNumber <= 23;
}

export function LabsHubClient({ labs, isSignedIn }: LabsHubClientProps) {
  const [sectorFilter, setSectorFilter] = useState<SectorFilterKey>("all");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilterKey>("all");

  const sortedLabs = useMemo(
    () =>
      [...labs].sort((a, b) => {
        if (a.sectorSlug !== b.sectorSlug) {
          if (a.sectorSlug === "networking") return -1;
          if (b.sectorSlug === "networking") return 1;
          return a.sectorSlug.localeCompare(b.sectorSlug);
        }
        return a.moduleNumber - b.moduleNumber || a.title.localeCompare(b.title);
      }),
    [labs]
  );

  const sectorOptions: Array<{
    key: SectorFilterKey;
    label: string;
    count: number;
  }> = useMemo(
    () => [
      { key: "all", label: "All", count: sortedLabs.length },
      {
        key: "networking",
        label: "Networking",
        count: sortedLabs.filter((l) => l.sectorSlug === "networking").length,
      },
      {
        key: "cybersecurity",
        label: "Cybersecurity",
        count: sortedLabs.filter((l) => l.sectorSlug === "cybersecurity")
          .length,
      },
      {
        key: "systems-analysis-design",
        label: "Systems Analysis & Design",
        count: sortedLabs.filter(
          (l) => l.sectorSlug === "systems-analysis-design"
        ).length,
      },
    ],
    [sortedLabs]
  );

  const sectorScopedLabs = useMemo(() => {
    if (sectorFilter === "all") return sortedLabs;
    return sortedLabs.filter((lab) => lab.sectorSlug === sectorFilter);
  }, [sortedLabs, sectorFilter]);

  const phaseOptions: Array<{
    key: PhaseFilterKey;
    label: string;
    count: number;
  }> = useMemo(() => {
    if (sectorFilter === "cybersecurity") {
      return [
        { key: "all", label: "All Phases", count: sectorScopedLabs.length },
        {
          key: "phase_1_4",
          label: "Phase 1–4 (Class 1)",
          count: sectorScopedLabs.filter((l) =>
            matchesPhaseFilter(l, "phase_1_4")
          ).length,
        },
      ];
    }
    if (sectorFilter === "systems-analysis-design") {
      return [
        { key: "all", label: "All Phases", count: sectorScopedLabs.length },
        {
          key: "phase_1_4",
          label: "Phase 1–4 (Class 1: M01–M12)",
          count: sectorScopedLabs.filter((l) =>
            matchesPhaseFilter(l, "phase_1_4")
          ).length,
        },
        {
          key: "phase_5_6",
          label: "Phase 5–7 (Class 2: UML & DFD)",
          count: sectorScopedLabs.filter((l) =>
            matchesPhaseFilter(l, "phase_5_6")
          ).length,
        },
        {
          key: "phase_7_8",
          label: "Phase 8 (EVM, Risk & Capstone)",
          count: sectorScopedLabs.filter((l) =>
            matchesPhaseFilter(l, "phase_7_8")
          ).length,
        },
      ];
    }
    return [
      { key: "all", label: "All Phases", count: sectorScopedLabs.length },
      {
        key: "phase_1_4",
        label: "Phase 1–4 (Core)",
        count: sectorScopedLabs.filter((l) =>
          matchesPhaseFilter(l, "phase_1_4")
        ).length,
      },
      {
        key: "phase_5_6",
        label: "Phase 5–6 (Security & Automation)",
        count: sectorScopedLabs.filter((l) =>
          matchesPhaseFilter(l, "phase_5_6")
        ).length,
      },
      {
        key: "phase_7_8",
        label: "Phase 7–8 (MikroTik & Cloud)",
        count: sectorScopedLabs.filter((l) =>
          matchesPhaseFilter(l, "phase_7_8")
        ).length,
      },
    ];
  }, [sectorFilter, sectorScopedLabs]);

  const phaseScopedLabs = useMemo(
    () =>
      sectorScopedLabs.filter((lab) => matchesPhaseFilter(lab, phaseFilter)),
    [sectorScopedLabs, phaseFilter]
  );

  const filterOptions: Array<{ key: FilterKey; label: string; count: number }> =
    useMemo(
      () => [
        { key: "all", label: "All", count: phaseScopedLabs.length },
        {
          key: "simulators",
          label: "Simulators",
          count: phaseScopedLabs.filter((l) =>
            matchesTypeFilter(l.labType, "simulators")
          ).length,
        },
        {
          key: "cli_ctf",
          label: "CLI & CTF",
          count: phaseScopedLabs.filter((l) =>
            matchesTypeFilter(l.labType, "cli_ctf")
          ).length,
        },
        {
          key: "quizzes",
          label: "Quizzes",
          count: phaseScopedLabs.filter((l) =>
            matchesTypeFilter(l.labType, "quizzes")
          ).length,
        },
      ],
      [phaseScopedLabs]
    );

  const visibleLabs = useMemo(
    () =>
      phaseScopedLabs.filter((lab) => matchesTypeFilter(lab.labType, filter)),
    [phaseScopedLabs, filter]
  );

  return (
    <div className="space-y-6">
      {/* Sector, Phase & Lab Type Filters */}
      <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
        <div className="border-b border-[#E2E8F0] pb-4">
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Filter by Sector
          </p>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter labs by sector"
          >
            {sectorOptions.map((opt) => {
              const isActive = sectorFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setSectorFilter(opt.key);
                    setPhaseFilter("all");
                  }}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                      : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40 hover:bg-[#FAF9F6]"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      isActive
                        ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                        : "bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    {opt.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {sectorFilter !== "all" ? (
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Filter by Phase
              </p>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter labs by course phase"
              >
                {phaseOptions.map((opt) => {
                  const isActive = phaseFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setPhaseFilter(opt.key)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                          : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[11px] opacity-80 tabular-nums">
                        ({opt.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">
              Select a specific sector above to filter by phase.
            </p>
          )}

          <div
            className={
              sectorFilter !== "all"
                ? "border-t border-[#E2E8F0] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5"
                : ""
            }
          >
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
              Filter by Lab Type
            </p>
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter practice labs by type"
            >
              {filterOptions.map((opt) => {
                const isActive = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilter(opt.key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                        isActive
                          ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                          : "bg-[#F1F5F9] text-[#475569]"
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#64748B]">
        <span className="tabular-nums">
          Showing {visibleLabs.length} of {sortedLabs.length} practice labs
        </span>
        {(sectorFilter !== "all" || phaseFilter !== "all" || filter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSectorFilter("all");
              setPhaseFilter("all");
              setFilter("all");
            }}
            className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Labs Grid */}
      {visibleLabs.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
          No practice labs match these filters yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleLabs.map((lab) => {
            const meta = LAB_TYPE_META[lab.labType];
            const Icon = meta.icon;
            const passed = lab.attempt?.passed === true;
            const attempted = Boolean(lab.attempt && !lab.attempt.passed);
            const moduleBadge = `Module ${String(lab.moduleNumber).padStart(2, "0")}`;

            return (
              <article
                key={lab.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 transition-colors hover:border-[#CBD5E1]"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            lab.sectorSlug === "cybersecurity"
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : lab.sectorSlug === "systems-analysis-design"
                                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                                : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                          }`}
                        >
                          {lab.sectorTitle}
                        </span>
                        <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B3B8C] tabular-nums">
                          {moduleBadge}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                          {meta.label}
                        </span>
                      </div>
                    </div>

                    {isSignedIn && (
                      <>
                        {passed ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Passed
                          </span>
                        ) : attempted ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-medium text-[#B45309]">
                            <Clock
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Attempted ({lab.attempt?.score}%)
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                            Not Started
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <h2 className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                    {lab.title}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {lab.instructionsMarkdown}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[#64748B]">
                      {lab.lessonSlug ? (
                        <Link
                          href={`/course/${lab.lessonSlug}`}
                          className="font-medium text-[#475569] transition-colors hover:text-[#1B3B8C]"
                        >
                          Linked lesson: {lab.moduleTitle}
                        </Link>
                      ) : (
                        <span>{lab.moduleTitle}</span>
                      )}
                      {isSignedIn && lab.attempt && (
                        <span className="ml-2 font-mono text-[11px] text-[#334155] tabular-nums">
                          &middot; Best {lab.attempt.score}%
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/labs/${lab.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] sm:text-sm"
                    >
                      <span>{passed ? "Review Lab" : "Launch Lab"}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  {isSignedIn && lab.labAssessment && (
                    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-3.5 py-2.5">
                      <div className="text-[11px] text-[#475569] tabular-nums">
                        <span className="font-semibold text-[#0F172A]">
                          Lab Assessment ({lab.labAssessment.maxMarks} Marks
                          &middot; {lab.labAssessment.durationMinutes} Mins)
                        </span>
                        <span className="ml-2 font-mono text-[#334155]">
                          {lab.labAssessment.usedAttempts > 0
                            ? `${lab.labAssessment.bestMarks}/${lab.labAssessment.maxMarks}`
                            : "Not attempted"}{" "}
                          &middot; Attempts: {lab.labAssessment.usedAttempts}/
                          {lab.labAssessment.allowedAttempts}
                        </span>
                      </div>

                      <AssessmentLaunchButton
                        assessmentId={lab.labAssessment.assessmentId}
                        assessmentTitle={lab.labAssessment.title}
                        courseTitle={lab.labAssessment.courseTitle}
                        usedAttempts={lab.labAssessment.usedAttempts}
                        allowedAttempts={lab.labAssessment.allowedAttempts}
                        bestMarks={lab.labAssessment.bestMarks}
                        maxMarks={lab.labAssessment.maxMarks}
                        activeSessionId={lab.labAssessment.activeSessionId}
                        pendingRetake={
                          lab.labAssessment.latestRetakeRequest?.status ===
                          "pending"
                        }
                        label={
                          lab.labAssessment.activeSessionId
                            ? "Resume Lab Exam"
                            : lab.labAssessment.usedAttempts > 0
                              ? "Retake Lab Exam"
                              : `Lab Assessment (${lab.labAssessment.maxMarks} Marks)`
                        }
                        variant="compact"
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
