"use client";

import { useMemo, useState } from "react";
import { Award, CheckCircle2 } from "lucide-react";
import { CYBERSECURITY_YEAR_META } from "@/lib/course-constants";
import type { PhaseGroup } from "@/lib/course-data";
import { CourseAccordion } from "@/components/CourseAccordion";

interface CybersecurityCurriculumClientProps {
  phases: PhaseGroup[];
  completedLessonIds: string[];
  passedLabIds: string[];
  initialOpenPhaseTitle?: string;
}

export function CybersecurityCurriculumClient({
  phases,
  completedLessonIds,
  passedLabIds,
  initialOpenPhaseTitle,
}: CybersecurityCurriculumClientProps) {
  const [selectedYear, setSelectedYear] = useState<number | "all">("all");
  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds]
  );

  const yearStats = useMemo(() => {
    return CYBERSECURITY_YEAR_META.map((meta) => {
      const yearPhases = phases.filter(
        (phase) => phase.yearNumber === meta.yearNumber
      );
      const lessonIds = yearPhases.flatMap((phase) =>
        phase.modules
          .map((mod) => mod.lesson?.id)
          .filter((id): id is string => Boolean(id))
      );
      const completed = lessonIds.filter((id) => completedSet.has(id)).length;
      const total = lessonIds.length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...meta,
        phaseCount: yearPhases.length,
        completed,
        total,
        percent,
      };
    });
  }, [phases, completedSet]);

  const filteredPhases = useMemo(() => {
    if (selectedYear === "all") return phases;
    return phases.filter((phase) => phase.yearNumber === selectedYear);
  }, [phases, selectedYear]);

  const activeYearMeta =
    selectedYear === "all"
      ? null
      : (yearStats.find((y) => y.yearNumber === selectedYear) ?? null);

  const computedInitialPhase = useMemo(() => {
    if (selectedYear === "all") {
      return initialOpenPhaseTitle ?? filteredPhases[0]?.phaseTitle;
    }
    const nextUnfinished = filteredPhases.find((phase) =>
      phase.modules.some((mod) => mod.lesson && !completedSet.has(mod.lesson.id))
    );
    return nextUnfinished?.phaseTitle ?? filteredPhases[0]?.phaseTitle;
  }, [selectedYear, filteredPhases, initialOpenPhaseTitle, completedSet]);

  return (
    <div className="space-y-6">
      {/* Year Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedYear("all")}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
            selectedYear === "all"
              ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
              : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
          }`}
        >
          <span>All 4 Years</span>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              selectedYear === "all" ? "text-[#DBEAFE]" : "text-[#64748B]"
            }`}
          >
            {completedLessonIds.length}/{phases.reduce((sum, p) => sum + p.modules.length, 0)}
          </span>
        </button>

        {yearStats.map((year) => {
          const isSelected = selectedYear === year.yearNumber;
          const isComplete = year.total > 0 && year.completed >= year.total;
          return (
            <button
              key={year.yearNumber}
              type="button"
              onClick={() => setSelectedYear(year.yearNumber)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isSelected
                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
              }`}
            >
              <span>{year.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected
                    ? "text-[#DBEAFE]"
                    : isComplete
                      ? "text-[#15803D]"
                      : "text-[#64748B]"
                }`}
              >
                {year.completed}/{year.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Role-Readiness Milestones */}
      {activeYearMeta ? (
        <div className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-[#1B3B8C] uppercase">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeYearMeta.label} Role-Readiness Milestone
                </span>
                <span className="rounded border border-[#BFDBFE] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#1B3B8C]">
                  {activeYearMeta.phaseRange} &middot; {activeYearMeta.moduleRange}
                </span>
              </div>
              <h3 className="mt-2 font-serif text-xl font-semibold text-[#0F172A] sm:text-2xl">
                {activeYearMeta.roleTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                {activeYearMeta.summary}
              </p>
            </div>

            <div className="w-full shrink-0 rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] p-4 sm:w-52">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-[#475569]">Year Progress</span>
                <span className="font-mono text-[#0F172A] tabular-nums">
                  {activeYearMeta.percent}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full ${
                    activeYearMeta.total > 0 &&
                    activeYearMeta.completed >= activeYearMeta.total
                      ? "bg-[#15803D]"
                      : "bg-[#1B3B8C]"
                  }`}
                  style={{ width: `${activeYearMeta.percent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-[#475569] tabular-nums">
                {activeYearMeta.completed} of {activeYearMeta.total} modules done
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {yearStats.map((year) => {
            const isComplete = year.total > 0 && year.completed >= year.total;
            return (
              <button
                key={year.yearNumber}
                type="button"
                onClick={() => setSelectedYear(year.yearNumber)}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-left transition-colors hover:border-[#1B3B8C]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#1B3B8C] uppercase">
                      {year.label} &middot; {year.moduleRange}
                    </span>
                    {isComplete && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#15803D]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                    {year.roleTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {year.phaseRange} &middot; {year.total} modules
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
                    <span>
                      {year.completed}/{year.total} completed
                    </span>
                    <span className="font-mono">{year.percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className={`h-full rounded-full ${
                        isComplete ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                      }`}
                      style={{ width: `${year.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Filtered Phase Accordion */}
      <CourseAccordion
        key={String(selectedYear)}
        phases={filteredPhases}
        completedLessonIds={completedLessonIds}
        passedLabIds={passedLabIds}
        initialOpenPhaseTitle={computedInitialPhase}
      />
    </div>
  );
}
