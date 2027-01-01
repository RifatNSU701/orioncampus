"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Lock } from "lucide-react";
import {
  CYBERSECURITY_CLASS_META,
  type ClassMilestoneMeta,
} from "@/lib/course-constants";
import type { PhaseGroup } from "@/lib/course-data";
import type { ExamEligibilityStatus } from "@/lib/exam-types";
import { CourseAccordion } from "@/components/CourseAccordion";
import { ExamStatusCard } from "@/components/exam/ExamStatusCard";

interface CybersecurityCurriculumClientProps {
  phases: PhaseGroup[];
  completedLessonIds: string[];
  passedLabIds: string[];
  examStatuses: ExamEligibilityStatus[];
  courseSlug: string;
  initialOpenPhaseTitle?: string;
  classMeta?: ClassMilestoneMeta[];
  allClassesLabel?: string;
  overviewCols?: 2 | 4;
  certificateDescription?: string;
  certificateLockHint?: string;
  isSignedIn?: boolean;
}

export function CybersecurityCurriculumClient({
  phases,
  completedLessonIds,
  passedLabIds,
  examStatuses,
  courseSlug,
  initialOpenPhaseTitle,
  classMeta = CYBERSECURITY_CLASS_META,
  allClassesLabel,
  overviewCols = 4,
  certificateDescription,
  certificateLockHint,
  isSignedIn = true,
}: CybersecurityCurriculumClientProps) {
  const [selectedClass, setSelectedClass] = useState<number | "all">("all");
  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds]
  );

  const totalModulesCount = phases.reduce((sum, p) => sum + p.modules.length, 0);
  const resolvedAllLabel = allClassesLabel ?? `All ${classMeta.length} Classes`;
  const resolvedCertDesc =
    certificateDescription ??
    `Pass all ${classMeta.length} Class Final Exams and complete at least 80% of all ${totalModulesCount} modules to unlock the Course Final Exam. Your official OrionCampus Certificate unlocks only after passing the Course Final Exam.`;
  const resolvedCertLockHint =
    certificateLockHint ??
    "Unlocks only after you pass the Cybersecurity Course Final Exam.";

  const classStats = useMemo(() => {
    return classMeta.map((meta) => {
      const classPhases = phases.filter(
        (phase) => phase.yearNumber === meta.classNumber
      );
      const lessonIds = classPhases.flatMap((phase) =>
        phase.modules
          .map((mod) => mod.lesson?.id)
          .filter((id): id is string => Boolean(id))
      );
      const completed = lessonIds.filter((id) => completedSet.has(id)).length;
      const total = lessonIds.length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      const classExam =
        examStatuses.find(
          (item) =>
            item.exam.examType === "class_final" &&
            item.exam.classNumber === meta.classNumber
        ) ?? null;

      return {
        ...meta,
        classPhases,
        phaseCount: classPhases.length,
        completed,
        total,
        percent,
        classExam,
      };
    });
  }, [classMeta, phases, completedSet, examStatuses]);

  const courseFinalExam = useMemo(
    () =>
      examStatuses.find((item) => item.exam.examType === "course_final") ??
      null,
    [examStatuses]
  );

  const certificateUnlocked = Boolean(
    courseFinalExam?.passed && courseFinalExam.certificateCode
  );

  const classesToRender =
    selectedClass === "all"
      ? classStats
      : classStats.filter((c) => c.classNumber === selectedClass);

  return (
    <div className="space-y-8">
      {/* Class Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedClass("all")}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
            selectedClass === "all"
              ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
              : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
          }`}
        >
          <span>{resolvedAllLabel}</span>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              selectedClass === "all" ? "text-[#DBEAFE]" : "text-[#64748B]"
            }`}
          >
            {completedLessonIds.length}/{totalModulesCount}
          </span>
        </button>

        {classStats.map((cls) => {
          const isSelected = selectedClass === cls.classNumber;
          const isComplete = cls.total > 0 && cls.completed >= cls.total;
          return (
            <button
              key={cls.classNumber}
              type="button"
              onClick={() => setSelectedClass(cls.classNumber)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isSelected
                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
              }`}
            >
              <span>{cls.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected
                    ? "text-[#DBEAFE]"
                    : isComplete
                      ? "text-[#15803D]"
                      : "text-[#64748B]"
                }`}
              >
                {cls.completed}/{cls.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Overview Grid when All Classes selected */}
      {selectedClass === "all" && (
        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${
            overviewCols === 4 ? "lg:grid-cols-4" : ""
          }`}
        >
          {classStats.map((cls) => {
            const isComplete = cls.total > 0 && cls.completed >= cls.total;
            return (
              <button
                key={cls.classNumber}
                type="button"
                onClick={() => setSelectedClass(cls.classNumber)}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-left transition-colors hover:border-[#1B3B8C]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#1B3B8C] uppercase">
                      {cls.label} &middot; {cls.moduleRange}
                    </span>
                    {cls.classExam?.passed ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#15803D]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                    {cls.roleTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {cls.phaseRange} &middot; {cls.total} modules
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
                    <span>
                      {cls.completed}/{cls.total} completed
                    </span>
                    <span className="font-mono">{cls.percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className={`h-full rounded-full ${
                        isComplete ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                      }`}
                      style={{ width: `${cls.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Each Class Section + Its Modules + Its Class N Final Exam */}
      <div className="space-y-10">
        {classesToRender.map((cls) => {
          const nextUnfinished = cls.classPhases.find((phase) =>
            phase.modules.some(
              (mod) => mod.lesson && !completedSet.has(mod.lesson.id)
            )
          );
          const openPhaseTitle =
            selectedClass === "all"
              ? cls.classPhases.some(
                  (p) => p.phaseTitle === initialOpenPhaseTitle
                )
                ? initialOpenPhaseTitle
                : undefined
              : (nextUnfinished?.phaseTitle ?? cls.classPhases[0]?.phaseTitle);

          return (
            <section
              key={cls.classNumber}
              className="space-y-5 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6]/60 p-5 sm:p-6"
            >
              {/* Class Role-Readiness Milestone Header */}
              <div className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-[#1B3B8C] uppercase">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {cls.label} Role-Readiness Milestone
                      </span>
                      <span className="rounded border border-[#BFDBFE] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] text-[#1B3B8C]">
                        {cls.phaseRange} &middot; {cls.moduleRange}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#0F172A] sm:text-2xl">
                      {cls.roleTitle}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                      {cls.summary}
                    </p>
                  </div>

                  <div className="w-full shrink-0 rounded-lg border border-[#BFDBFE] bg-[#FFFFFF] p-4 sm:w-52">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#475569]">Class Progress</span>
                      <span className="font-mono text-[#0F172A] tabular-nums">
                        {cls.percent}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${
                          cls.total > 0 && cls.completed >= cls.total
                            ? "bg-[#15803D]"
                            : "bg-[#1B3B8C]"
                        }`}
                        style={{ width: `${cls.percent}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-[#475569] tabular-nums">
                      {cls.completed} of {cls.total} modules done
                    </p>
                  </div>
                </div>
              </div>

              {/* Phases & Modules inside this Class */}
              <CourseAccordion
                key={`class-${cls.classNumber}-${String(selectedClass)}`}
                phases={cls.classPhases}
                completedLessonIds={completedLessonIds}
                passedLabIds={passedLabIds}
                initialOpenPhaseTitle={openPhaseTitle}
                isSignedIn={isSignedIn}
              />

              {/* Class N Final Exam Row/Card */}
              {cls.classExam && (
                <div className="pt-1">
                  <ExamStatusCard status={cls.classExam} compact />
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Course Final Exam & Official Certificate Unlock Block (below final Class) */}
      {(selectedClass === "all" ||
        selectedClass === classMeta[classMeta.length - 1]?.classNumber) &&
        courseFinalExam && (
        <section className="space-y-5 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
              <Award className="h-4 w-4" aria-hidden="true" />
              Course Completion &amp; Credential
            </span>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
              Course Final Exam &amp; Official Certificate
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {resolvedCertDesc}
            </p>
          </div>

          <ExamStatusCard status={courseFinalExam} />

          {/* Official Certificate Unlock Block */}
          <div
            className={`flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
              certificateUnlocked
                ? "border-[#BBF7D0] bg-[#F0FDF4]"
                : "border-[#E2E8F0] bg-[#FAF9F6]"
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                  certificateUnlocked
                    ? "border-[#BBF7D0] bg-[#FFFFFF] text-[#15803D]"
                    : "border-[#CBD5E1] bg-[#FFFFFF] text-[#64748B]"
                }`}
              >
                {certificateUnlocked ? (
                  <Award className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {certificateUnlocked
                    ? "Official Certificate Unlocked"
                    : "Official Certificate Locked"}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                  {certificateUnlocked
                    ? `Verification ID: ${courseFinalExam.certificateCode}`
                    : resolvedCertLockHint}
                </p>
              </div>
            </div>

            {certificateUnlocked ? (
              <Link
                href={`/certificate?course=${encodeURIComponent(courseSlug)}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#166534]"
              >
                <span>View &amp; Print Certificate</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-4 py-2 text-xs font-medium text-[#64748B]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pass Course Final Exam to Unlock</span>
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
