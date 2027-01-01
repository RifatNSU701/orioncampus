"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Flag,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { CourseEvaluationModal } from "@/components/CourseEvaluationModal";
import type {
  ExamEligibilityStatus,
  PastExamAttempt,
  PublicExamQuestion,
} from "@/lib/exam-types";

export type { PastExamAttempt };

interface ReviewItem {
  id: string;
  phase: string;
  prompt: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

interface ExamResultPayload {
  attemptId: string;
  examSlug: string;
  examTitle: string;
  courseSlug: string;
  unlocksCertificate: boolean;
  passingScore: number;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  certificateCode: string | null;
  domainBreakdown: Record<string, { correct: number; total: number }>;
  review: ReviewItem[];
}

interface FinalExamClientProps {
  examSlug: string;
  examTitle: string;
  courseSlug: string;
  courseTitle: string;
  courseHref: string;
  unlocksCertificate: boolean;
  eligibility: ExamEligibilityStatus;
  questions: PublicExamQuestion[];
  passingScore: number;
  durationMinutes: number;
  isSignedIn: boolean;
  pastAttempts: PastExamAttempt[];
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function FinalExamClient({
  examSlug,
  examTitle,
  courseSlug,
  courseTitle,
  courseHref,
  unlocksCertificate,
  eligibility,
  questions,
  passingScore,
  durationMinutes,
  isSignedIn,
  pastAttempts,
}: FinalExamClientProps) {
  const [stage, setStage] = useState<"intro" | "active" | "results">("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<ExamResultPayload | null>(null);
  const [expandedReviewIds, setExpandedReviewIds] = useState<string[]>([]);
  const [evaluationOpen, setEvaluationOpen] = useState(false);
  const [evaluationDoneLocal, setEvaluationDoneLocal] = useState(
    eligibility.evaluationCompleted
  );

  const effectiveUnlocked =
    eligibility.unlocked ||
    (isSignedIn &&
      eligibility.moduleRequirementMet &&
      eligibility.priorExamsMet &&
      eligibility.evaluationRequired &&
      evaluationDoneLocal);

  const answersRef = useRef(answers);
  const submittingRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const submitExam = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    setShowConfirmModal(false);

    try {
      const response = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examSlug, answers: answersRef.current }),
      });

      const payload = (await response.json()) as
        | ExamResultPayload
        | { error?: string };

      if (!response.ok) {
        setSubmitError(
          "error" in payload && payload.error
            ? payload.error
            : "Could not submit your exam. Please try again."
        );
        return;
      }

      const graded = payload as ExamResultPayload;
      setResult(graded);
      setStage("results");
      setExpandedReviewIds(
        graded.review.filter((item) => !item.isCorrect).map((item) => item.id)
      );
    } catch {
      setSubmitError("Could not reach the server to grade your exam.");
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [examSlug]);

  useEffect(() => {
    if (stage !== "active") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, submitExam]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  const bestAttempt = useMemo(() => {
    if (pastAttempts.length === 0) return null;
    return pastAttempts.reduce((best, curr) =>
      curr.scorePercent > best.scorePercent ? curr : best
    );
  }, [pastAttempts]);

  const passedBefore = useMemo(
    () => pastAttempts.some((a) => a.passed && a.certificateCode),
    [pastAttempts]
  );

  function startExam() {
    setAnswers({});
    setFlaggedIds([]);
    setCurrentIndex(0);
    setSecondsLeft(durationMinutes * 60);
    setSubmitError("");
    setResult(null);
    setStage("active");
  }

  function toggleFlag(questionId: string) {
    setFlaggedIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  }

  function toggleReviewItem(questionId: string) {
    setExpandedReviewIds((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  }

  const minCorrectNeeded = Math.ceil((passingScore / 100) * questions.length);
  const modulePct =
    eligibility.modulesRequired > 0
      ? Math.min(
          100,
          Math.round(
            (eligibility.modulesCompleted / eligibility.modulesRequired) * 100
          )
        )
      : 0;
  const certificateHref = `/certificate?course=${encodeURIComponent(courseSlug)}`;

  if (stage === "intro") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/exam"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B8C] hover:text-[#152E6E]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Exams</span>
          </Link>
          <Link
            href={courseHref}
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A]"
          >
            Back to {courseTitle}
          </Link>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {unlocksCertificate
                    ? "Official Certificate Exam"
                    : `Class ${eligibility.exam.classNumber ?? ""} Assessment`}
                </span>
                {effectiveUnlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-[11px] font-medium text-[#1B3B8C]">
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Locked
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
                {examTitle}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
                {courseTitle}. Score{" "}
                <strong className="font-semibold text-[#0F172A]">
                  {passingScore}% or higher
                </strong>{" "}
                to pass.{" "}
                {unlocksCertificate
                  ? "Passing this Course Final Exam unlocks your printable, publicly verifiable OrionCampus Certificate."
                  : "Passing this Class Final Exam unlocks progression toward the next Class Exam and Course Final Exam."}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Questions
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                    {questions.length}
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Server-side graded
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Time Limit
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                    {durationMinutes} min
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Auto-submits at 00:00
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Passing Score
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#15803D] tabular-nums">
                    {passingScore}%
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    {minCorrectNeeded} / {questions.length} correct minimum
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-6 lg:col-span-4">
              {!isSignedIn ? (
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Sign in to unlock and take this exam
                  </p>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    We verify your completed modules and link exam grades and
                    certificates directly to your OrionCampus account.
                  </p>
                  <Link
                    href={`/auth/login?next=${encodeURIComponent(`/exam?exam=${examSlug}`)}`}
                    className="flex w-full items-center justify-center rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    Sign In to Continue
                  </Link>
                  <Link
                    href={courseHref}
                    className="flex w-full items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    Review Course First
                  </Link>
                </div>
              ) : !effectiveUnlocked ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
                    <Lock
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#92400E]">
                        {eligibility.moduleRequirementMet &&
                        eligibility.priorExamsMet &&
                        eligibility.evaluationRequired &&
                        !evaluationDoneLocal
                          ? "Evaluation Required"
                          : "Exam Locked"}
                      </p>
                      <p className="mt-1 leading-relaxed">
                        {eligibility.moduleRequirementMet &&
                        eligibility.priorExamsMet &&
                        eligibility.evaluationRequired &&
                        !evaluationDoneLocal
                          ? "Complete the mandatory Course Evaluation below to immediately unlock this Course Final Exam."
                          : "Meet all prerequisites below to unlock this exam:"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={
                          eligibility.moduleRequirementMet
                            ? "font-medium text-[#15803D]"
                            : "text-[#475569]"
                        }
                      >
                        {eligibility.exam.examType === "class_final"
                          ? `Class ${eligibility.exam.classNumber ?? ""} modules`
                          : "Course modules"}
                      </span>
                      <span className="font-mono text-[#0F172A] tabular-nums">
                        {eligibility.modulesCompleted}/
                        {eligibility.modulesRequired}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${
                          eligibility.moduleRequirementMet
                            ? "bg-[#15803D]"
                            : "bg-[#1B3B8C]"
                        }`}
                        style={{ width: `${modulePct}%` }}
                      />
                    </div>
                  </div>

                  {eligibility.priorExams.length > 0 && (
                    <div className="space-y-1.5 border-t border-[#E2E8F0] pt-3">
                      <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                        Prior Required Exams
                      </p>
                      {eligibility.priorExams.map((prior) => (
                        <div
                          key={prior.slug}
                          className="flex items-center gap-2 text-xs"
                        >
                          {prior.passed ? (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Lock
                              className="h-3.5 w-3.5 shrink-0 text-[#B45309]"
                              aria-hidden="true"
                            />
                          )}
                          <Link
                            href={`/exam?exam=${encodeURIComponent(prior.slug)}`}
                            className={`hover:underline ${
                              prior.passed
                                ? "text-[#15803D]"
                                : "font-medium text-[#0F172A]"
                            }`}
                          >
                            {prior.title}
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {eligibility.evaluationRequired && (
                    <div className="flex items-center gap-2 border-t border-[#E2E8F0] pt-3 text-xs">
                      {evaluationDoneLocal ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="h-3.5 w-3.5 shrink-0 text-[#B45309]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={
                          evaluationDoneLocal
                            ? "text-[#15803D]"
                            : "font-medium text-[#0F172A]"
                        }
                      >
                        Mandatory Course Evaluation
                      </span>
                    </div>
                  )}

                  {eligibility.moduleRequirementMet &&
                  eligibility.priorExamsMet &&
                  eligibility.evaluationRequired &&
                  !evaluationDoneLocal ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEvaluationOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-md bg-[#B45309] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
                      >
                        <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Complete Mandatory Course Evaluation</span>
                      </button>
                      {evaluationOpen && (
                        <CourseEvaluationModal
                          courseId={eligibility.exam.courseId}
                          courseTitle={courseTitle}
                          onClose={() => setEvaluationOpen(false)}
                          onSubmitted={() => setEvaluationDoneLocal(true)}
                        />
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Exam Locked</span>
                    </button>
                  )}

                  <Link
                    href={courseHref}
                    className="flex w-full items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] hover:bg-[#EFF4FC]"
                  >
                    Complete Remaining Modules
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                      Your Exam Standing
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {bestAttempt
                        ? `Best: ${bestAttempt.scorePercent}%`
                        : "Ready to Begin"}
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      {passedBefore && unlocksCertificate
                        ? "You already earned this official certificate. Retake anytime to improve your score."
                        : "All answers are graded securely on the server after you submit."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={startExam}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    <span>
                      {pastAttempts.length > 0
                        ? "Start New Attempt"
                        : "Start Exam"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {passedBefore && unlocksCertificate && (
                    <Link
                      href={certificateHref}
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-sm font-medium text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>View &amp; Print Certificate</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {isSignedIn && pastAttempts.length > 0 && (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Past Exam Attempts
            </h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Certificate Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pastAttempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td
                        className="px-4 py-3 text-xs text-[#334155]"
                        suppressHydrationWarning
                      >
                        {formatShortDate(attempt.completedAt)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {attempt.scorePercent}% ({attempt.correctCount}/
                        {attempt.totalQuestions})
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            attempt.passed
                              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                          }`}
                        >
                          {attempt.passed ? "Passed" : "Not Passed"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {attempt.certificateCode ? (
                          <Link
                            href={`/verify/${encodeURIComponent(attempt.certificateCode)}`}
                            className="font-medium text-[#1B3B8C] underline underline-offset-2 hover:text-[#152E6E]"
                          >
                            {attempt.certificateCode}
                          </Link>
                        ) : (
                          <span className="text-[#94A3B8]">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === "results" && result) {
    const domainEntries = Object.entries(result.domainBreakdown);
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-7 sm:p-9">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  result.passed
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                }`}
              >
                {result.passed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {result.passed
                  ? result.unlocksCertificate
                    ? "Passed — Certificate Issued"
                    : "Passed — Class Exam Complete"
                  : "Not Passed Yet"}
              </span>
              <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums sm:text-4xl">
                Final Score: {result.scorePercent}% ({result.correctCount} /{" "}
                {result.totalQuestions})
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#475569]">
                {result.passed
                  ? result.unlocksCertificate
                    ? "Congratulations! Your certificate code has been recorded on your profile and is ready to verify publicly or print as PDF."
                    : "Congratulations! You passed this Class Final Exam and moved closer to unlocking the Course Final Exam and Official Certificate."
                  : `Passing requires ${passingScore}%. Review the topic bars and explanations below, brush up on any weak spots, and try again when ready.`}
              </p>
              {result.certificateCode && (
                <p className="mt-3 font-mono text-xs text-[#1B3B8C]">
                  Verification ID: <strong>{result.certificateCode}</strong>
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              {result.passed && result.unlocksCertificate && (
                <Link
                  href={`/certificate?course=${encodeURIComponent(result.courseSlug)}`}
                  className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#166534]"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>View &amp; Print Certificate</span>
                </Link>
              )}
              <Link
                href="/exam"
                className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <span>All Exams</span>
              </Link>
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retake Exam</span>
              </button>
            </div>
          </div>
        </div>

        {/* Phase Mastery Breakdown */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
            Phase Mastery Breakdown
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            See which course phases you nailed and where a quick review helps
            most.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {domainEntries.map(([phase, stats]) => {
              const pct =
                stats.total > 0
                  ? Math.round((stats.correct / stats.total) * 100)
                  : 0;
              const strong = pct >= 75;
              return (
                <div
                  key={phase}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium">
                    <span className="text-[#0F172A]">{phase}</span>
                    <span
                      className={`font-mono tabular-nums ${
                        strong ? "text-[#15803D]" : "text-[#B45309]"
                      }`}
                    >
                      {stats.correct}/{stats.total} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className={`h-full rounded-full ${
                        strong ? "bg-[#15803D]" : "bg-[#B45309]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full Answer Review */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              Question-by-Question Review
            </h2>
            <button
              type="button"
              onClick={() =>
                setExpandedReviewIds(
                  expandedReviewIds.length === result.review.length
                    ? []
                    : result.review.map((item) => item.id)
                )
              }
              className="text-xs font-medium text-[#1B3B8C] hover:text-[#152E6E]"
            >
              {expandedReviewIds.length === result.review.length
                ? "Collapse all"
                : "Expand all"}
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {result.review.map((item, idx) => {
              const isOpen = expandedReviewIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FAF9F6]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleReviewItem(item.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`inline-flex h-6 w-8 shrink-0 items-center justify-center rounded font-mono text-[11px] font-semibold ${
                          item.isCorrect
                            ? "bg-[#F0FDF4] text-[#15803D]"
                            : "bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        Q{idx + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-[#0F172A]">
                        {item.prompt}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-4 text-sm">
                      <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                        {item.phase}
                      </p>
                      <p className="mt-2 font-medium text-[#0F172A]">
                        {item.prompt}
                      </p>
                      <div className="mt-3 space-y-1.5 text-xs">
                        <p className="text-[#475569]">
                          Your answer:{" "}
                          <strong
                            className={
                              item.isCorrect
                                ? "text-[#15803D]"
                                : "text-[#B45309]"
                            }
                          >
                            {item.selectedIndex !== null
                              ? item.options[item.selectedIndex]
                              : "Unanswered"}
                          </strong>
                        </p>
                        {!item.isCorrect && (
                          <p className="text-[#166534]">
                            Correct answer:{" "}
                            <strong>{item.options[item.correctIndex]}</strong>
                          </p>
                        )}
                      </div>
                      <p className="mt-3 rounded-md border border-[#DBEAFE] bg-[#F1F5FD] p-3 text-xs leading-relaxed text-[#1E293B]">
                        {item.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Active Exam Hall
  const currentQuestion = questions[currentIndex];
  const selectedForCurrent = answers[currentQuestion.id];
  const isFlagged = flaggedIds.includes(currentQuestion.id);
  const lowTime = secondsLeft < 300;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Main Question Stage */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-3.5">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
              {currentQuestion.phase}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#475569] tabular-nums">
              Question {currentIndex + 1} of {questions.length} &middot;{" "}
              {answeredCount} answered
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-sm font-semibold tabular-nums ${
              lowTime
                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                : "border-[#E2E8F0] bg-[#FAF9F6] text-[#0F172A]"
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>{formatClock(secondsLeft)}</span>
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-serif text-xl leading-snug font-semibold text-[#0F172A] sm:text-2xl">
              {currentQuestion.prompt}
            </h2>
            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isFlagged
                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569] hover:border-[#CBD5E1]"
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isFlagged ? "Flagged" : "Flag"}</span>
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((opt, optIdx) => {
              const chosen = selectedForCurrent === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: optIdx,
                    }))
                  }
                  className={`flex w-full items-center gap-3.5 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors ${
                    chosen
                      ? "border-[#1B3B8C] bg-[#EFF4FC] font-medium text-[#0F172A]"
                      : "border-[#CBD5E1] bg-[#FFFFFF] text-[#1E293B] hover:border-[#1B3B8C]/50 hover:bg-[#FAF9F6]"
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
                      chosen
                        ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FAF9F6] text-[#475569]"
                    }`}
                  >
                    {letter}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) =>
                    Math.min(questions.length - 1, prev + 1)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                <span>Next Question</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#166534]"
              >
                <span>Submit Final Exam</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Palette Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-[92px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            Question Palette
          </h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Jump directly to any question (1–{questions.length}).
          </p>

          <div className="mt-4 grid grid-cols-6 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[q.id] !== undefined;
              const flagged = flaggedIds.includes(q.id);

              let styleClass =
                "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569] hover:border-[#94A3B8]";
              if (isCurrent) {
                styleClass =
                  "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF] font-semibold";
              } else if (flagged) {
                styleClass =
                  "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] font-semibold";
              } else if (isAnswered) {
                styleClass =
                  "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] font-semibold";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex h-9 items-center justify-center rounded border font-mono text-xs transition-colors ${styleClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-[#E2E8F0] pt-4 text-[11px] text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#F0FDF4] border border-[#BBF7D0]" />
              Answered ({answeredCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#FFFBEB] border border-[#FDE68A]" />
              Flagged ({flaggedIds.length})
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setShowConfirmModal(true)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? "Grading..." : "Submit Exam"}</span>
          </button>
        </div>
      </aside>

      {/* Confirmation Dialog */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
              Submit your final exam?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              You have answered{" "}
              <strong className="font-medium text-[#0F172A]">
                {answeredCount} of {questions.length}
              </strong>{" "}
              questions.
              {answeredCount < questions.length
                ? ` Unanswered questions (${questions.length - answeredCount}) will be marked incorrect.`
                : " Every question has an answer selected."}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={() => void submitExam()}
                className="rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
