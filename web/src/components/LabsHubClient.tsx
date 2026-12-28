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

type FilterKey = "all" | "simulators" | "cli_ctf" | "quizzes";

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

function matchesFilter(labType: LabType, filter: FilterKey): boolean {
  if (filter === "all") return true;
  if (filter === "simulators") {
    return labType === "subnetting" || labType === "packet_flow";
  }
  if (filter === "cli_ctf") {
    return labType === "cli_terminal" || labType === "ctf";
  }
  return labType === "quiz";
}

export function LabsHubClient({ labs, isSignedIn }: LabsHubClientProps) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const filterOptions: Array<{ key: FilterKey; label: string; count: number }> =
    useMemo(
      () => [
        { key: "all", label: "All", count: labs.length },
        {
          key: "simulators",
          label: "Simulators",
          count: labs.filter((l) => matchesFilter(l.labType, "simulators"))
            .length,
        },
        {
          key: "cli_ctf",
          label: "CLI & CTF",
          count: labs.filter((l) => matchesFilter(l.labType, "cli_ctf")).length,
        },
        {
          key: "quizzes",
          label: "Quizzes",
          count: labs.filter((l) => matchesFilter(l.labType, "quizzes")).length,
        },
      ],
      [labs]
    );

  const visibleLabs = useMemo(
    () => labs.filter((lab) => matchesFilter(lab.labType, filter)),
    [labs, filter]
  );

  return (
    <div>
      {/* Filter Pills */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter practice labs"
      >
        {filterOptions.map((opt) => {
          const isActive = filter === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                isActive
                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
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

      {/* Labs Grid */}
      {visibleLabs.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center text-sm text-[#475569]">
          No practice labs match this filter yet.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleLabs.map((lab) => {
            const meta = LAB_TYPE_META[lab.labType];
            const Icon = meta.icon;
            const passed = lab.attempt?.passed === true;
            const attempted = Boolean(lab.attempt && !lab.attempt.passed);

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
                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                          {meta.label}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#1B3B8C]">
                          Module {lab.moduleNumber}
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

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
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
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
