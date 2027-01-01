"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Layers,
  Lock,
  Network,
  RotateCcw,
  Shield,
  ShieldCheck,
} from "lucide-react";
import type {
  LatestRetakeRequestInfo,
  StudentAssessmentItem,
  StudentCourseGradebookPayload,
} from "@/lib/assessment-queries";
import { getCourseTrackSlug } from "@/lib/course-constants";
import type { ExamEligibilityStatus } from "@/lib/exam-types";
import { AssessmentLaunchButton } from "@/components/AssessmentLaunchButton";
import { CourseEvaluationModal } from "@/components/CourseEvaluationModal";
import { ExamStatusCard } from "@/components/exam/ExamStatusCard";

type SubTabKey = "final" | "modules" | "labs" | "phases" | "quizzes" | "submodules";

interface ExamCenterCourseEntry {
  payload: StudentCourseGradebookPayload;
  classMilestoneExams: ExamEligibilityStatus[];
}

interface ExamCenterClientProps {
  entries: ExamCenterCourseEntry[];
  initialTrackSlug: string;
  initialSubTab: SubTabKey;
  isSignedIn: boolean;
}

function getCourseIcon(sectorSlug: string) {
  if (sectorSlug === "cybersecurity") return Shield;
  if (sectorSlug === "systems-analysis-design") return Layers;
  if (sectorSlug === "physics") return Atom;
  return Network;
}

function formatOneDecimal(value: number): string {
  return value.toFixed(1);
}

function RetakeStatusNote({
  retake,
}: {
  retake: LatestRetakeRequestInfo | null;
}) {
  if (!retake) return null;

  if (retake.status === "pending") {
    return (
      <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-medium text-[#92400E]">
        <Clock className="h-3 w-3 shrink-0 text-[#B45309]" aria-hidden="true" />
        <span>Pending Admin Review</span>
      </div>
    );
  }

  if (retake.status === "rejected") {
    return (
      <div className="mt-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#92400E]">
        <p className="font-semibold">Previous retake request rejected</p>
        {retake.adminNote && (
          <p className="mt-0.5 leading-relaxed">{retake.adminNote}</p>
        )}
      </div>
    );
  }

  if (retake.status === "approved" && retake.extraAttemptsGranted > 0) {
    return (
      <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D]">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>
          Extra retake approved (+{retake.extraAttemptsGranted} attempt
          {retake.extraAttemptsGranted === 1 ? "" : "s"})
        </span>
      </div>
    );
  }

  return null;
}

function AssessmentRowCard({
  item,
  courseTitle,
  kind,
  isSignedIn,
  loginHref,
}: {
  item: StudentAssessmentItem;
  courseTitle: string;
  kind: "module" | "lab";
  isSignedIn: boolean;
  loginHref: string;
}) {
  const [retakeOverride, setRetakeOverride] =
    useState<LatestRetakeRequestInfo | null>(item.latestRetakeRequest);
  const [rowError, setRowError] = useState("");

  const effectiveRetake = retakeOverride ?? item.latestRetakeRequest;
  const isPending = effectiveRetake?.status === "pending";
  const attemptsExhausted =
    !item.activeSessionId && item.usedAttempts >= item.allowedAttempts;

  const launchLabel = item.activeSessionId
    ? kind === "lab"
      ? "Resume Lab Exam"
      : "Resume Exam"
    : item.usedAttempts > 0
      ? "Retake (New Set)"
      : kind === "lab"
        ? "Start Lab Exam"
        : "Start Exam";

  const moduleBadge =
    typeof item.moduleNumber === "number" && item.moduleNumber > 0
      ? `M${String(item.moduleNumber).padStart(2, "0")}`
      : null;

  return (
    <div
      className={`rounded-xl border p-5 transition-colors ${
        item.passed
          ? "border-[#BBF7D0] bg-[#F0FDF4]/50"
          : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1]"
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {moduleBadge && (
              <span className="inline-flex items-center rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B3B8C] tabular-nums">
                {moduleBadge}
              </span>
            )}
            <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#475569] tabular-nums">
              {item.maxMarks} Marks &middot; {item.durationMinutes} Min
            </span>
            {isSignedIn && item.passed ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Passed ({item.passingPercentage}% pass)
              </span>
            ) : isSignedIn && item.usedAttempts > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                In Progress ({item.passingPercentage}% pass)
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                {item.passingPercentage}% pass threshold
              </span>
            )}
          </div>

          <h3 className="mt-2.5 font-serif text-lg font-semibold text-[#0F172A]">
            {item.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569] tabular-nums">
            <span className="font-mono font-medium text-[#0F172A]">
              Best Score:{" "}
              {isSignedIn && item.usedAttempts > 0
                ? `${item.bestMarks} / ${item.maxMarks} (${formatOneDecimal(item.bestPercentage)}%)`
                : `— / ${item.maxMarks}`}
            </span>
            <span>
              Attempts:{" "}
              {isSignedIn
                ? `${item.usedAttempts} / ${item.allowedAttempts}`
                : `0 / ${item.maxBaseAttempts}`}
            </span>
            {kind === "lab" && item.labSlug && (
              <Link
                href={`/labs/${item.labSlug}`}
                className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
              >
                Open Practice Lab
              </Link>
            )}
          </div>

          {isSignedIn && <RetakeStatusNote retake={effectiveRetake} />}
        </div>

        <div className="shrink-0">
          {!isSignedIn ? (
            <Link
              href={loginHref}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
            >
              <span>Sign In to Start</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : attemptsExhausted && !isPending ? (
            <AssessmentLaunchButton
              assessmentId={item.id}
              assessmentTitle={item.title}
              courseTitle={courseTitle}
              usedAttempts={item.usedAttempts}
              allowedAttempts={item.allowedAttempts}
              bestMarks={item.bestMarks}
              maxMarks={item.maxMarks}
              activeSessionId={item.activeSessionId}
              pendingRetake={false}
              label="Apply for Extra Retake"
              variant="secondary"
              onRetakeSubmitted={(req) => setRetakeOverride(req)}
              onError={setRowError}
            />
          ) : (
            <AssessmentLaunchButton
              assessmentId={item.id}
              assessmentTitle={item.title}
              courseTitle={courseTitle}
              usedAttempts={item.usedAttempts}
              allowedAttempts={item.allowedAttempts}
              bestMarks={item.bestMarks}
              maxMarks={item.maxMarks}
              activeSessionId={item.activeSessionId}
              pendingRetake={isPending}
              label={launchLabel}
              variant={item.passed ? "secondary" : "primary"}
              onRetakeSubmitted={(req) => setRetakeOverride(req)}
              onError={setRowError}
            />
          )}
        </div>
      </div>

      {rowError && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>{rowError}</span>
        </p>
      )}
    </div>
  );
}

export function ExamCenterClient({
  entries,
  initialTrackSlug,
  initialSubTab,
  isSignedIn,
}: ExamCenterClientProps) {
  const router = useRouter();
  const [subTab, setSubTab] = useState<SubTabKey>(initialSubTab);
  const [subModuleFilter, setSubModuleFilter] = useState<string>("all");
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [evalDoneMap, setEvalDoneMap] = useState<Record<string, boolean>>({});
  const [finalRetakeMap, setFinalRetakeMap] = useState<
    Record<string, LatestRetakeRequestInfo>
  >({});
  const [finalError, setFinalError] = useState("");

  const activeEntry =
    entries.find(
      (e) =>
        getCourseTrackSlug(e.payload.course.slug) === initialTrackSlug ||
        e.payload.course.sectorSlug === initialTrackSlug
    ) ?? entries[0];

  if (!activeEntry) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        No published courses found yet. Run the course seed migrations in
        Supabase to populate the Assessment Center.
      </div>
    );
  }

  const { payload, classMilestoneExams } = activeEntry;
  const { course, gradebook, items } = payload;
  const activeTrack = getCourseTrackSlug(course.slug);
  const loginNext = encodeURIComponent(`/exam?track=${activeTrack}`);
  const loginHref = `/auth/login?next=${loginNext}`;

  const moduleItems = items.filter((i) => i.assessmentType === "module_exam");
  const labItems = items.filter((i) => i.assessmentType === "lab_assessment");
  const phaseItems = items.filter((i) => i.assessmentType === "phase_exam");
  const quizItems = items.filter((i) => i.assessmentType === "module_quiz");
  const subModuleItems = items.filter((i) => i.assessmentType === "sub_module_exam");
  const finalItem = items.find((i) => i.assessmentType === "course_final") ?? null;
  const isPhysicsFourTier = gradebook.gradingModel === "physics_four_tier";

  const physicsModuleOptions = Array.from(
    new Map(
      subModuleItems
        .filter((i) => typeof i.moduleNumber === "number" && i.moduleNumber > 0)
        .map((i) => [
          i.moduleNumber!,
          i.moduleTitle ?? `Module ${i.moduleNumber}`,
        ])
    ).entries()
  ).sort((a, b) => a[0] - b[0]);

  const filteredSubModuleItems =
    subModuleFilter === "all"
      ? subModuleItems
      : subModuleItems.filter(
          (i) => String(i.moduleNumber ?? "") === subModuleFilter
        );

  const effectiveSubTab: SubTabKey = isPhysicsFourTier
    ? subTab === "modules" || subTab === "labs"
      ? "final"
      : subTab
    : subTab === "phases" || subTab === "quizzes" || subTab === "submodules"
      ? "final"
      : subTab;

  const evalDone =
    payload.evaluationCompleted || Boolean(evalDoneMap[course.id]);
  const finalRetake =
    finalRetakeMap[course.id] ?? finalItem?.latestRetakeRequest ?? null;
  const finalPending = finalRetake?.status === "pending";

  const moduleReqPct =
    payload.modulesRequired > 0
      ? Math.min(
          100,
          Math.round(
            (payload.modulesCompleted / payload.modulesRequired) * 100
          )
        )
      : 0;

  const weightedPctClamped = Math.min(
    100,
    Math.max(0, gradebook.totalWeighted)
  );

  const finalAttemptsExhausted = Boolean(
    finalItem &&
      !finalItem.activeSessionId &&
      finalItem.usedAttempts >= finalItem.allowedAttempts
  );

  return (
    <div className="space-y-8">
      {/* Course Selector Tabs */}
      <nav
        aria-label="Course selector"
        className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-4"
      >
        {entries.map((entry) => {
          const track = getCourseTrackSlug(entry.payload.course.slug);
          const isSelected = entry.payload.course.id === course.id;
          const Icon = getCourseIcon(entry.payload.course.sectorSlug);
          return (
            <Link
              key={entry.payload.course.id}
              href={`/exam?track=${encodeURIComponent(track)}`}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C]/40 hover:bg-[#FAF9F6]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{entry.payload.course.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* Setup Banner if Migration 020 is Pending */}
      {!payload.schemaReady && (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 text-sm text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-[#0F172A]">
                Weighted assessment database tables are not active yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#92400E]">
                Run{" "}
                <code className="rounded border border-[#FCD34D] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[11px]">
                  supabase/migrations/020_weighted_assessment_system.sql
                </code>{" "}
                and seed the 20-set assessment bank with{" "}
                <code className="rounded border border-[#FCD34D] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[11px]">
                  node scripts/seed-assessments.mjs
                </code>{" "}
                to activate proctored module exams, lab assessments, and live
                weighted gradebooks.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Course Weighted Gradebook Card */}
      <section className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div className="h-1.5 w-full bg-[#1B3B8C]" />
        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                Course Weighted Gradebook
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
                {course.title}
              </h2>
              <p className="mt-1 text-xs text-[#475569]">
                {isPhysicsFourTier
                  ? "Weighted grading combines Sub-Module Exams (15%), Module Quizzes (20%), Phase Exams (30%), and the Course Final Exam (35%)."
                  : "Weighted grading combines Module Exams (45%), Lab Assessments (20%), and the Course Final Exam (35%)."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isSignedIn ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    gradebook.passedCourse
                      ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                      : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                  }`}
                >
                  {gradebook.passedCourse ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{gradebook.passedCourse ? "Passed" : "In Progress"}</span>
                </span>
              ) : (
                <Link
                  href={loginHref}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  <span>Sign In to Track Grades</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}

              {payload.certificateCode && (
                <Link
                  href={`/certificate?course=${encodeURIComponent(course.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Certificate</span>
                </Link>
              )}
            </div>
          </div>

          {/* Component Breakdown Tiles */}
          {isPhysicsFourTier ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Sub-Module Exams
                  </span>
                  <span className="font-mono text-[#64748B]">15%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.subModuleWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 15%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  {gradebook.subModulePassed} / {gradebook.subModuleTotal || 84} passed
                  &middot; 20 marks &middot; 15 min
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Module Quizzes
                  </span>
                  <span className="font-mono text-[#64748B]">20%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.quizWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 20%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  {gradebook.quizPassed} / {gradebook.quizTotal || 21} passed
                  &middot; 25 marks &middot; 25 min
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Phase Exams
                  </span>
                  <span className="font-mono text-[#64748B]">30%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.phaseWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 30%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  {gradebook.phasePassed} / {gradebook.phaseTotal || 2} passed
                  &middot; 50 marks &middot; 60 min
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Course Final Exam
                  </span>
                  <span className="font-mono text-[#64748B]">35%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.finalWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 35%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  100 marks &middot; 90 min &middot; Evaluation required
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Module Exams
                  </span>
                  <span className="font-mono text-[#64748B]">Weight 45%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.moduleWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 45%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  {gradebook.modulePassed} / {gradebook.moduleTotal} passed
                  &middot; 25 marks &middot; 12 min each
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <FlaskConical className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Lab Assessments
                  </span>
                  <span className="font-mono text-[#64748B]">Weight 20%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.labWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 20%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  {gradebook.labPassed} / {gradebook.labTotal} passed &middot; 15
                  marks &middot; 15 min each
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1B3B8C]" aria-hidden="true" />
                    Course Final Exam
                  </span>
                  <span className="font-mono text-[#64748B]">Weight 35%</span>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.finalWeighted)}%{" "}
                  <span className="text-sm font-normal text-[#64748B]">/ 35%</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  35 marks &middot; 45 min &middot; 15 MCQs + 3 Problem-Solving +
                  2 Scenario
                </p>
              </div>
            </div>
          )}

          {/* Overall Weighted Grade Bar */}
          <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                  Overall Weighted Grade
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                  {formatOneDecimal(gradebook.totalWeighted)}%{" "}
                  <span className="text-base font-normal text-[#64748B]">
                    / 100%
                  </span>
                </p>
              </div>
              <div className="text-right text-xs text-[#475569]">
                <p className="font-semibold text-[#0F172A]">
                  70% Passing Threshold
                </p>
                <p className="mt-0.5 text-[#64748B]">
                  Course Final Exam must also pass at 60% or higher
                </p>
              </div>
            </div>

            <div className="relative mt-4 h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full transition-all ${
                  gradebook.passedCourse ? "bg-[#15803D]" : "bg-[#1B3B8C]"
                }`}
                style={{ width: `${weightedPctClamped}%` }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]"
                style={{ left: "70%" }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[#64748B] tabular-nums">
              <span>0%</span>
              <span className="font-semibold text-[#0F172A]">
                70% Pass Threshold
              </span>
              <span>100%</span>
            </div>

            {isSignedIn &&
              gradebook.totalWeighted >= 70 &&
              !gradebook.finalPassed && (
                <p className="mt-3 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
                  Your weighted total is above 70%. Pass the Course Final Exam
                  (at least 60%) to complete the course and unlock your
                  certificate.
                </p>
              )}
          </div>
        </div>
      </section>

      {/* 3 Sub-Tabs for Assessments */}
      <div className="space-y-5">
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3"
          role="tablist"
          aria-label="Assessment categories"
        >
          {isPhysicsFourTier ? (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "final"}
                onClick={() => setSubTab("final")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "final"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Course Final Exam</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "phases"}
                onClick={() => setSubTab("phases")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "phases"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Phase Exams ({phaseItems.length || 2})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "quizzes"}
                onClick={() => setSubTab("quizzes")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "quizzes"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Module Quizzes ({quizItems.length || 21})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "submodules"}
                onClick={() => setSubTab("submodules")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "submodules"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Sub-Module Exams ({subModuleItems.length || 84})</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "final"}
                onClick={() => setSubTab("final")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "final"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Course Final Exam (35 Marks &middot; 45 Mins)</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "modules"}
                onClick={() => setSubTab("modules")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "modules"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>
                  Module Exams (25 Marks &middot; 12 Mins)
                  {moduleItems.length > 0 ? ` [${moduleItems.length}]` : ""}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={effectiveSubTab === "labs"}
                onClick={() => setSubTab("labs")}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  effectiveSubTab === "labs"
                    ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#1B3B8C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:border-[#CBD5E1] hover:bg-[#FAF9F6]"
                }`}
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                <span>
                  Lab Assessments (15 Marks &middot; 15 Mins)
                  {labItems.length > 0 ? ` [${labItems.length}]` : ""}
                </span>
              </button>
            </>
          )}
        </div>

        {/* Sub-Tab 1: Course Final Exam */}
        {effectiveSubTab === "final" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1B3B8C] uppercase">
                      Proctored Course Final Exam
                    </span>
                    <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                      Unlocks Official Certificate
                    </span>
                    {finalItem?.passed && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Passed
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-[#0F172A]">
                    {finalItem?.title ?? `${course.title} Course Final Exam`}
                  </h3>

                  <p className="max-w-2xl text-sm leading-relaxed text-[#475569]">
                    35 marks total across 45 minutes: 15 Multiple-Choice
                    Questions (15 marks), 3 Problem-Solving Tasks (10 marks),
                    and 2 Scenario Analysis Questions (10 marks). Runs inside a
                    locked fullscreen exam session with randomized question sets
                    on every retake.
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#334155] tabular-nums">
                    <span className="font-mono font-semibold text-[#0F172A]">
                      Best Score:{" "}
                      {isSignedIn && finalItem && finalItem.usedAttempts > 0
                        ? `${finalItem.bestMarks} / ${finalItem.maxMarks} (${formatOneDecimal(finalItem.bestPercentage)}%)`
                        : "— / 35"}
                    </span>
                    <span className="font-mono font-medium text-[#0F172A]">
                      Attempts:{" "}
                      {isSignedIn && finalItem
                        ? `${finalItem.usedAttempts} / ${finalItem.allowedAttempts}`
                        : "0 / 3"}
                    </span>
                    <span>Pass threshold: 60%</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      45 minutes
                    </span>
                  </div>

                  {/* Prerequisites Checklist */}
                  <div className="mt-4 max-w-xl space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span
                          className={
                            payload.moduleRequirementMet
                              ? "text-[#15803D]"
                              : "text-[#334155]"
                          }
                        >
                          1. Complete at least 80% of course modules
                        </span>
                        <span className="font-mono text-[#0F172A] tabular-nums">
                          {payload.modulesCompleted} / {payload.modulesRequired}{" "}
                          required ({payload.modulesTotal} total)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                        <div
                          className={`h-full rounded-full ${
                            payload.moduleRequirementMet
                              ? "bg-[#15803D]"
                              : "bg-[#1B3B8C]"
                          }`}
                          style={{ width: `${moduleReqPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      {evalDone ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D]">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          2. Mandatory Course Evaluation completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          2. Complete mandatory Course Evaluation
                        </span>
                      )}
                    </div>
                  </div>

                  {isSignedIn && <RetakeStatusNote retake={finalRetake} />}
                </div>

                {/* Action Column */}
                <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
                  {!isSignedIn ? (
                    <Link
                      href={loginHref}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                    >
                      <span>Sign In to Launch Exam</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : !finalItem ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-5 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Exam Not Seeded Yet</span>
                    </button>
                  ) : !payload.moduleRequirementMet ? (
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-5 py-2.5 text-sm font-medium text-[#64748B]"
                      >
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>Locked (80% Modules Required)</span>
                      </button>
                      <Link
                        href={course.courseHref}
                        className="text-xs font-semibold text-[#1B3B8C] hover:text-[#152E6E]"
                      >
                        Continue Course Modules
                      </Link>
                    </div>
                  ) : !evalDone ? (
                    <button
                      type="button"
                      onClick={() => setEvalModalOpen(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                    >
                      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Complete Mandatory Course Evaluation</span>
                    </button>
                  ) : (
                    <AssessmentLaunchButton
                      assessmentId={finalItem.id}
                      assessmentTitle={finalItem.title}
                      courseTitle={course.title}
                      usedAttempts={finalItem.usedAttempts}
                      allowedAttempts={finalItem.allowedAttempts}
                      bestMarks={finalItem.bestMarks}
                      maxMarks={finalItem.maxMarks}
                      activeSessionId={finalItem.activeSessionId}
                      pendingRetake={finalPending}
                      label={
                        finalItem.activeSessionId
                          ? "Resume Proctored Final Exam"
                          : finalAttemptsExhausted
                            ? "Apply for Extra Retake"
                            : finalItem.usedAttempts > 0
                              ? "Retake Final Exam (New Set)"
                              : "Launch Proctored Final Exam"
                      }
                      variant="primary"
                      onRetakeSubmitted={(req) =>
                        setFinalRetakeMap((prev) => ({
                          ...prev,
                          [course.id]: req,
                        }))
                      }
                      onError={setFinalError}
                    />
                  )}

                  {isSignedIn &&
                    finalAttemptsExhausted &&
                    !finalPending &&
                    evalDone &&
                    payload.moduleRequirementMet && (
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#92400E]">
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Base quota reached; request admin review.</span>
                      </p>
                    )}

                  {payload.certificateCode && (
                    <Link
                      href={`/certificate?course=${encodeURIComponent(course.slug)}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2 text-xs font-medium text-[#15803D] hover:bg-[#DCFCE7]"
                    >
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Official Certificate</span>
                    </Link>
                  )}
                </div>
              </div>

              {finalError && (
                <p
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                    aria-hidden="true"
                  />
                  <span>{finalError}</span>
                </p>
              )}
            </div>

            {classMilestoneExams.length > 0 && (
              <div className="space-y-3 pt-2">
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#0F172A]">
                    Class Milestone Exams
                  </h4>
                  <p className="text-xs text-[#64748B]">
                    Optional checkpoint exams organized by class progression.
                  </p>
                </div>
                <div className="space-y-3">
                  {classMilestoneExams.map((status) => (
                    <ExamStatusCard
                      key={status.exam.slug}
                      status={status}
                      compact
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Physics Sub-Tab: Phase Exams (2) */}
        {effectiveSubTab === "phases" && (
          <div className="space-y-3">
            {phaseItems.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No phase exams are seeded for {course.title} yet. Run{" "}
                <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
                  node scripts/seed-physics-assessments.mjs
                </code>{" "}
                to populate both Phase Exams (50 marks, 60 min).
              </div>
            ) : (
              phaseItems.map((item) => (
                <AssessmentRowCard
                  key={item.id}
                  item={item}
                  courseTitle={course.title}
                  kind="module"
                  isSignedIn={isSignedIn}
                  loginHref={loginHref}
                />
              ))
            )}
          </div>
        )}

        {/* Physics Sub-Tab: Module Quizzes (21) */}
        {effectiveSubTab === "quizzes" && (
          <div className="space-y-3">
            {quizItems.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No module quizzes are seeded for {course.title} yet. Run{" "}
                <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
                  node scripts/seed-physics-assessments.mjs
                </code>{" "}
                to populate all 21 Module Quizzes (25 marks, 25 min).
              </div>
            ) : (
              quizItems.map((item) => (
                <AssessmentRowCard
                  key={item.id}
                  item={item}
                  courseTitle={course.title}
                  kind="module"
                  isSignedIn={isSignedIn}
                  loginHref={loginHref}
                />
              ))
            )}
          </div>
        )}

        {/* Physics Sub-Tab: Sub-Module Exams (84 with Module Filter Dropdown) */}
        {effectiveSubTab === "submodules" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-4 py-3">
              <p className="text-xs font-medium text-[#334155]">
                Showing {filteredSubModuleItems.length} of {subModuleItems.length} sub-module exams (10 Short Qs &middot; 20 Marks &middot; 15 Mins each)
              </p>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <span>Filter by Module:</span>
                <select
                  value={subModuleFilter}
                  onChange={(e) => setSubModuleFilter(e.target.value)}
                  className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#1B3B8C] focus:outline-none"
                >
                  <option value="all">All Modules (1-21)</option>
                  {physicsModuleOptions.map(([num, title]) => (
                    <option key={num} value={String(num)}>
                      M{String(num).padStart(2, "0")}: {title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {filteredSubModuleItems.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No sub-module exams are seeded for {course.title} yet. Run{" "}
                <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">
                  node scripts/seed-physics-assessments.mjs
                </code>{" "}
                to populate all 84 Sub-Module Exams.
              </div>
            ) : (
              filteredSubModuleItems.map((item) => (
                <AssessmentRowCard
                  key={item.id}
                  item={item}
                  courseTitle={course.title}
                  kind="module"
                  isSignedIn={isSignedIn}
                  loginHref={loginHref}
                />
              ))
            )}
          </div>
        )}

        {/* Sub-Tab 2: Module Exams */}
        {effectiveSubTab === "modules" && (
          <div className="space-y-3">
            {moduleItems.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No module exams are seeded for {course.title} yet.
              </div>
            ) : (
              moduleItems.map((item) => (
                <AssessmentRowCard
                  key={item.id}
                  item={item}
                  courseTitle={course.title}
                  kind="module"
                  isSignedIn={isSignedIn}
                  loginHref={loginHref}
                />
              ))
            )}
          </div>
        )}

        {/* Sub-Tab 3: Lab Assessments */}
        {effectiveSubTab === "labs" && (
          <div className="space-y-3">
            {labItems.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#475569]">
                No lab assessments are seeded for {course.title} yet.
              </div>
            ) : (
              labItems.map((item) => (
                <AssessmentRowCard
                  key={item.id}
                  item={item}
                  courseTitle={course.title}
                  kind="lab"
                  isSignedIn={isSignedIn}
                  loginHref={loginHref}
                />
              ))
            )}
          </div>
        )}
      </div>

      {evalModalOpen && (
        <CourseEvaluationModal
          courseId={course.id}
          courseTitle={course.title}
          onClose={() => setEvalModalOpen(false)}
          onSubmitted={() => {
            setEvalDoneMap((prev) => ({ ...prev, [course.id]: true }));
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
