"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  FlaskConical,
  Lock,
} from "lucide-react";
import type { PhaseGroup } from "@/lib/course-data";

interface CourseAccordionProps {
  phases: PhaseGroup[];
  completedLessonIds: string[];
  passedLabIds: string[];
  initialOpenPhaseTitle?: string;
  isSignedIn?: boolean;
}

export function CourseAccordion({
  phases,
  completedLessonIds,
  passedLabIds,
  initialOpenPhaseTitle,
  isSignedIn = true,
}: CourseAccordionProps) {
  const completedSet = new Set(completedLessonIds);
  const passedLabSet = new Set(passedLabIds);

  const [openPhases, setOpenPhases] = useState<string[]>(() => {
    if (initialOpenPhaseTitle) return [initialOpenPhaseTitle];
    return phases.length > 0 ? [phases[0].phaseTitle] : [];
  });

  function togglePhase(phaseTitle: string) {
    setOpenPhases((prev) =>
      prev.includes(phaseTitle)
        ? prev.filter((item) => item !== phaseTitle)
        : [...prev, phaseTitle]
    );
  }

  function expandAll() {
    setOpenPhases(phases.map((phase) => phase.phaseTitle));
  }

  function collapseAll() {
    setOpenPhases([]);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#475569]">
          {phases.length} structured phases covering all{" "}
          {phases.reduce((sum, phase) => sum + phase.modules.length, 0)} modules
        </p>
        <div className="flex items-center gap-3 text-xs font-medium">
          <button
            type="button"
            onClick={expandAll}
            className="text-[#1B3B8C] transition-colors hover:text-[#152E6E]"
          >
            Expand all
          </button>
          <span className="text-[#CBD5E1]" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-[#475569] transition-colors hover:text-[#0F172A]"
          >
            Collapse all
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {phases.map((phase) => {
          const isOpen = openPhases.includes(phase.phaseTitle);
          const phaseLessonIds = phase.modules
            .map((m) => m.lesson?.id)
            .filter((id): id is string => Boolean(id));
          const completedInPhase = phaseLessonIds.filter((id) =>
            completedSet.has(id)
          ).length;
          const phaseComplete =
            phaseLessonIds.length > 0 &&
            completedInPhase === phaseLessonIds.length;

          return (
            <div
              key={phase.phaseTitle}
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => togglePhase(phase.phaseTitle)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF9F6] sm:px-6 sm:py-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
                      {phase.phaseTitle}
                    </h3>
                    {phaseComplete && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                        <CheckCircle2
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                        Complete
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#475569] tabular-nums">
                    {phase.modules.length} modules &middot; ~
                    {phase.totalMinutes} min &middot; {completedInPhase}/
                    {phaseLessonIds.length} lessons completed
                  </p>
                </div>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#475569] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="border-t border-[#E2E8F0] bg-[#FAF9F6]/60 p-4 sm:p-5">
                  <div className="grid grid-cols-1 gap-3">
                    {phase.modules.map((mod) => {
                      const isDone = mod.lesson
                        ? completedSet.has(mod.lesson.id)
                        : false;
                      const isGuestLocked = !isSignedIn && mod.moduleNumber > 1;
                      const isFreePreview =
                        !isSignedIn && mod.moduleNumber === 1;
                      const href = mod.lesson
                        ? `/course/${mod.lesson.slug}`
                        : "/course";

                      return (
                        <Link
                          key={mod.id}
                          href={href}
                          className={`group flex flex-col justify-between gap-4 rounded-lg border p-4 transition-colors sm:flex-row sm:items-center sm:p-5 ${
                            isGuestLocked
                              ? "border-[#E2E8F0] bg-[#FAF9F6] hover:border-[#CBD5E1]"
                              : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#1B3B8C]/40"
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <span
                              className={`mt-0.5 inline-flex h-8 w-11 shrink-0 items-center justify-center rounded border font-mono text-xs font-medium tabular-nums ${
                                isDone
                                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                  : isGuestLocked
                                    ? "border-[#CBD5E1] bg-[#F1F5F9] text-[#64748B]"
                                    : "border-[#E2E8F0] bg-[#FAF9F6] text-[#1B3B8C]"
                              }`}
                            >
                              M{String(mod.moduleNumber).padStart(2, "0")}
                            </span>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4
                                  className={`text-sm font-semibold transition-colors sm:text-base ${
                                    isGuestLocked
                                      ? "text-[#334155] group-hover:text-[#0F172A]"
                                      : "text-[#0F172A] group-hover:text-[#1B3B8C]"
                                  }`}
                                >
                                  {mod.title}
                                </h4>
                                {isFreePreview && (
                                  <span className="inline-flex items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                                    Free Preview
                                  </span>
                                )}
                                {isGuestLocked && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                                    <Lock
                                      className="h-3 w-3 text-[#64748B]"
                                      aria-hidden="true"
                                    />
                                    Sign in to unlock
                                  </span>
                                )}
                                {!isGuestLocked &&
                                  mod.labs.length > 0 &&
                                  (() => {
                                    const allLabsPassed = mod.labs.every(
                                      (lab) => passedLabSet.has(lab.id)
                                    );
                                    return allLabsPassed ? (
                                      <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
                                        <CheckCircle2
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                        Lab Passed
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 text-[11px] font-medium text-[#1B3B8C]">
                                        <FlaskConical
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                        Lab Ready
                                      </span>
                                    );
                                  })()}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                                {mod.summary}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  {mod.estimatedMinutes} min
                                </span>
                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                                    <CheckCircle2
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    Completed
                                  </span>
                                ) : isFreePreview ? (
                                  <span className="font-medium text-[#15803D]">
                                    Open without an account
                                  </span>
                                ) : isGuestLocked ? (
                                  <span>Free account required</span>
                                ) : (
                                  <span>Ready to read</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium sm:text-sm ${
                              isGuestLocked
                                ? "text-[#475569]"
                                : "text-[#1B3B8C]"
                            }`}
                          >
                            {isGuestLocked ? (
                              <>
                                <Lock
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Sign in to read</span>
                              </>
                            ) : (
                              <>
                                <span>
                                  {isDone
                                    ? "Review"
                                    : isFreePreview
                                      ? "Preview lesson"
                                      : "Open lesson"}
                                </span>
                                <ArrowRight
                                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
