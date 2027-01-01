import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Lock,
} from "lucide-react";
import { ExamEvaluationTrigger } from "@/components/exam/ExamEvaluationTrigger";
import type { ExamEligibilityStatus } from "@/lib/exam-types";

interface ExamStatusCardProps {
  status: ExamEligibilityStatus;
  compact?: boolean;
}

export function ExamStatusCard({
  status,
  compact = false,
}: ExamStatusCardProps) {
  const { exam } = status;
  const pct =
    status.modulesRequired > 0
      ? Math.min(
          100,
          Math.round((status.modulesCompleted / status.modulesRequired) * 100)
        )
      : 0;

  const isLocked = !status.unlocked;
  const examHref = `/exam?exam=${encodeURIComponent(exam.slug)}`;
  const certHref = `/certificate?course=${encodeURIComponent(exam.courseSlug)}`;

  return (
    <div
      className={`rounded-xl border p-5 sm:p-6 ${
        status.passed
          ? "border-[#BBF7D0] bg-[#F0FDF4]/60"
          : isLocked
            ? "border-[#E2E8F0] bg-[#FFFFFF]"
            : "border-[#CBD5E1] bg-[#FFFFFF]"
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B3B8C] uppercase">
              {exam.examType === "class_final"
                ? `Class ${exam.classNumber ?? ""} Exam`
                : "Course Final Exam"}
            </span>

            {status.passed ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Passed
                {status.bestScorePercent !== null
                  ? ` (${status.bestScorePercent}%)`
                  : ""}
              </span>
            ) : status.unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-xs font-medium text-[#1B3B8C]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-medium text-[#B45309]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Locked
              </span>
            )}

            {exam.unlocksCertificate && (
              <span className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                Unlocks Certificate
              </span>
            )}
          </div>

          <h3
            className={`font-serif font-semibold text-[#0F172A] ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            {exam.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#475569] tabular-nums">
            <span>{exam.questionCount} questions</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {exam.timeLimitMinutes} min
            </span>
            <span>Pass score: {exam.passScorePct}%</span>
            <span>Requires {exam.minModuleCompletionPct}% modules</span>
          </div>

          {/* Unlock Progress Checklist */}
          <div className="mt-3 max-w-xl space-y-2 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs font-medium">
                <span
                  className={
                    status.moduleRequirementMet
                      ? "text-[#15803D]"
                      : "text-[#475569]"
                  }
                >
                  {exam.examType === "class_final"
                    ? `Class ${exam.classNumber ?? ""} modules completed`
                    : "Course modules completed"}
                </span>
                <span className="font-mono text-[#0F172A] tabular-nums">
                  {status.modulesCompleted} / {status.modulesRequired} required
                  ({status.modulesTotal} total)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full ${
                    status.moduleRequirementMet
                      ? "bg-[#15803D]"
                      : "bg-[#1B3B8C]"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {status.priorExams.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                {status.priorExams.map((prior) => (
                  <span
                    key={prior.slug}
                    className={`inline-flex items-center gap-1 ${
                      prior.passed ? "text-[#15803D]" : "text-[#B45309]"
                    }`}
                  >
                    {prior.passed ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{prior.title}</span>
                  </span>
                ))}
              </div>
            )}

            {status.evaluationRequired && (
              <div className="flex items-center gap-1.5 text-xs">
                {status.evaluationCompleted ? (
                  <span className="inline-flex items-center gap-1 text-[#15803D]">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Mandatory Course Evaluation completed</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#B45309]">
                    <Lock
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Mandatory Course Evaluation required</span>
                  </span>
                )}
              </div>
            )}

            {!status.isSignedIn && (
              <p className="text-xs text-[#64748B]">
                <Link
                  href={`/auth/login?next=${encodeURIComponent(examHref)}`}
                  className="font-medium text-[#1B3B8C] hover:text-[#152E6E]"
                >
                  Sign in
                </Link>{" "}
                to track progress and unlock this exam.
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:flex-col lg:items-end">
          {status.unlocked ? (
            <Link
              href={examHref}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
            >
              <span>
                {status.passed
                  ? "Retake Exam"
                  : status.attemptCount > 0
                    ? "Try Again"
                    : "Start Exam"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : status.isSignedIn &&
            status.moduleRequirementMet &&
            status.priorExamsMet &&
            status.evaluationRequired &&
            !status.evaluationCompleted ? (
            <ExamEvaluationTrigger
              courseId={exam.courseId}
              courseTitle={exam.courseTitle}
              examHref={examHref}
            />
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-5 py-2.5 text-sm font-medium text-[#64748B]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Locked</span>
            </button>
          )}

          {exam.unlocksCertificate && status.passed && status.certificateCode && (
            <Link
              href={certHref}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2 text-xs font-medium text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Certificate</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
