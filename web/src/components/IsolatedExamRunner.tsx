"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { CourseGradebook } from "@/lib/gradebook";
import { InlineMathText } from "@/components/LessonMarkdown";

type QuestionSection =
  | "mcq"
  | "true_false"
  | "short_question"
  | "math_problem"
  | "broad_question"
  | "problem_solving"
  | "scenario";

interface SanitizedQuestion {
  id: string;
  kind?: QuestionSection;
  type: QuestionSection;
  section: QuestionSection;
  prompt: string;
  marks: number;
  options?: string[];
  scenario_context?: string;
  input_hint?: string;
}

interface AssessmentMeta {
  id: string;
  course_id: string;
  slug: string;
  title: string;
  assessment_type:
    | "module_exam"
    | "lab_assessment"
    | "course_final"
    | "sub_module_exam"
    | "module_quiz"
    | "phase_exam";
  max_marks: number;
  passing_percentage: number;
  duration_minutes: number;
  max_base_attempts: number;
}

interface GradedSectionSummary {
  earned_marks: number;
  max_marks: number;
  question_count: number;
}

interface GradedQuestionFeedback {
  id: string;
  type: QuestionSection;
  max_marks: number;
  earned_marks: number;
  correct: boolean;
  feedback?: string;
}

interface GradedBreakdown {
  sections?: Record<QuestionSection, GradedSectionSummary>;
  questions?: GradedQuestionFeedback[];
}

interface ClosedSessionResult {
  sessionId: string;
  status: string;
  assessment: AssessmentMeta;
  attemptNumber: number;
  allowedAttempts: number;
  scoreMarks: number;
  maxMarks: number;
  percentage: number;
  passed: boolean;
  violationCount: number;
  gradingBreakdown: GradedBreakdown;
  gradebook: CourseGradebook | null;
  certificateCode: string | null;
  certificateIssued: boolean;
}

interface IsolatedExamRunnerProps {
  sessionId: string;
  studentName: string;
  studentEmail: string;
}

const MAX_WARNINGS = 5;

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getTypeLabel(type: AssessmentMeta["assessment_type"]): string {
  switch (type) {
    case "sub_module_exam":
      return "Sub-Module Exam";
    case "module_quiz":
      return "Module Quiz";
    case "phase_exam":
      return "Phase Exam";
    case "module_exam":
      return "Module Exam";
    case "lab_assessment":
      return "Lab Assessment";
    default:
      return "Course Final Exam";
  }
}

function splitMathAnswer(raw: string): { work: string; finalValue: string } {
  const marker = "\nFinal Answer:";
  const idx = raw.lastIndexOf(marker);
  if (idx === -1) {
    return { work: raw, finalValue: "" };
  }
  return {
    work: raw.slice(0, idx),
    finalValue: raw.slice(idx + marker.length).trim(),
  };
}

function combineMathAnswer(work: string, finalValue: string): string {
  const cleanFinal = finalValue.trim();
  if (!cleanFinal) return work;
  return `${work}\nFinal Answer: ${cleanFinal}`;
}

function exitFullscreenSafely() {
  try {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  } catch {
    // Ignore fullscreen exit errors.
  }
}

export function IsolatedExamRunner({
  sessionId,
  studentName,
  studentEmail,
}: IsolatedExamRunnerProps) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [assessment, setAssessment] = useState<AssessmentMeta | null>(null);
  const [status, setStatus] = useState<string>("loading");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [allowedAttempts, setAllowedAttempts] = useState(3);
  const [questions, setQuestions] = useState<SanitizedQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [violationCount, setViolationCount] = useState(0);
  const [hasEnteredExam, setHasEnteredExam] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [blurShieldActive, setBlurShieldActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [clockStamp, setClockStamp] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<ClosedSessionResult | null>(null);

  const answersRef = useRef(answers);
  const activeExamRef = useRef(false);
  const submittingRef = useRef(false);
  const lastViolationMsRef = useRef(0);
  const blurShieldTimerRef = useRef<number | null>(null);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    activeExamRef.current =
      hasEnteredExam && status === "in_progress" && !submitting;
  }, [hasEnteredExam, status, submitting]);

  const sessionShortId = sessionId.slice(0, 8).toUpperCase();

  const fetchClosedResult = useCallback(async () => {
    const res = await fetch(
      `/api/assessments/session/${encodeURIComponent(sessionId)}`,
      { cache: "no-store" }
    );
    const data = (await res.json()) as ClosedSessionResult & { error?: string };
    if (res.ok && data.status && data.status !== "in_progress") {
      setStatus(data.status);
      setResult(data);
      exitFullscreenSafely();
    }
  }, [sessionId]);

  const saveAnswersPatch = useCallback(
    async (payloadAnswers?: Record<string, string | number>) => {
      if (submittingRef.current || status !== "in_progress") return;
      setSaveState("saving");
      try {
        const res = await fetch(
          `/api/assessments/session/${encodeURIComponent(sessionId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              answers: payloadAnswers ?? answersRef.current,
            }),
          }
        );
        const body = (await res.json()) as {
          autoSubmitted?: boolean;
          violationCount?: number;
        };
        if (typeof body.violationCount === "number") {
          setViolationCount(body.violationCount);
        }
        if (body.autoSubmitted) {
          await fetchClosedResult();
        } else if (res.ok) {
          setSaveState("saved");
        }
      } catch {
        setSaveState("idle");
      }
    },
    [sessionId, status, fetchClosedResult]
  );

  const reportViolation = useCallback(
    async (type: string, detail: string) => {
      if (!activeExamRef.current || submittingRef.current) return;
      const now = Date.now();
      if (now - lastViolationMsRef.current < 1200) return;
      lastViolationMsRef.current = now;

      try {
        const res = await fetch(
          `/api/assessments/session/${encodeURIComponent(sessionId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              answers: answersRef.current,
              violation: { type, detail },
            }),
          }
        );
        const body = (await res.json()) as {
          autoSubmitted?: boolean;
          violationCount?: number;
        };
        if (typeof body.violationCount === "number") {
          setViolationCount(body.violationCount);
        }
        if (body.autoSubmitted) {
          await fetchClosedResult();
        }
      } catch {
        // Ignore transient network errors while logging violations.
      }
    },
    [sessionId, fetchClosedResult]
  );

  const triggerBlurShield = useCallback(() => {
    setBlurShieldActive(true);
    if (blurShieldTimerRef.current) {
      window.clearTimeout(blurShieldTimerRef.current);
    }
    blurShieldTimerRef.current = window.setTimeout(() => {
      setBlurShieldActive(false);
    }, 2000);
  }, []);

  const submitExam = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setShowSubmitConfirm(false);
    setSubmitError("");

    try {
      const res = await fetch(
        `/api/assessments/session/${encodeURIComponent(sessionId)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: answersRef.current }),
        }
      );

      const data = (await res.json()) as Partial<ClosedSessionResult> & {
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 409) {
          await fetchClosedResult();
          return;
        }
        setSubmitError(data.error || "Could not submit assessment.");
        return;
      }

      if (assessment) {
        setStatus(data.status ?? "submitted");
        setResult({
          sessionId,
          status: data.status ?? "submitted",
          assessment,
          attemptNumber,
          allowedAttempts,
          scoreMarks: data.scoreMarks ?? 0,
          maxMarks: data.maxMarks ?? assessment.max_marks,
          percentage: data.percentage ?? 0,
          passed: Boolean(data.passed),
          violationCount,
          gradingBreakdown: data.gradingBreakdown ?? {},
          gradebook: data.gradebook ?? null,
          certificateCode: data.certificateCode ?? null,
          certificateIssued: Boolean(data.certificateIssued),
        });
        exitFullscreenSafely();
      } else {
        await fetchClosedResult();
      }
    } catch {
      setSubmitError("Could not reach the server to submit your assessment.");
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [
    sessionId,
    assessment,
    attemptNumber,
    allowedAttempts,
    violationCount,
    fetchClosedResult,
  ]);

  // Initial session load
  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const res = await fetch(
          `/api/assessments/session/${encodeURIComponent(sessionId)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as Record<string, unknown>;
        if (cancelled) return;

        if (!res.ok) {
          setLoadError(
            typeof data.error === "string"
              ? data.error
              : "Could not load this assessment session."
          );
          return;
        }

        const loadedStatus = String(data.status ?? "in_progress");
        const loadedMeta = data.assessment as AssessmentMeta;
        setAssessment(loadedMeta);
        setAttemptNumber(Number(data.attemptNumber) || 1);
        setAllowedAttempts(Number(data.allowedAttempts) || 3);
        setViolationCount(Number(data.violationCount) || 0);
        setStatus(loadedStatus);

        if (loadedStatus === "in_progress") {
          setExpiresAt(String(data.expiresAt ?? ""));
          setQuestions(
            Array.isArray(data.questions)
              ? (data.questions as SanitizedQuestion[])
              : []
          );
          setAnswers(
            data.answers && typeof data.answers === "object"
              ? (data.answers as Record<string, string | number>)
              : {}
          );
          const remaining = Math.max(
            0,
            Math.floor(
              (Date.parse(String(data.expiresAt ?? "")) - Date.now()) / 1000
            )
          );
          setSecondsLeft(remaining);
          if (typeof document !== "undefined" && document.fullscreenElement) {
            setIsFullscreen(true);
            setHasEnteredExam(true);
          }
        } else {
          setResult(data as unknown as ClosedSessionResult);
        }
      } catch {
        if (!cancelled) {
          setLoadError("Could not reach the server to load this session.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSession();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // Live watermark clock
  useEffect(() => {
    const updateClock = () => {
      setClockStamp(
        new Intl.DateTimeFormat("en-US", {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    };
    const t0 = window.setTimeout(updateClock, 0);
    const id = window.setInterval(updateClock, 1000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(id);
    };
  }, []);

  // Server-synced countdown timer
  useEffect(() => {
    if (!hasEnteredExam || status !== "in_progress" || !expiresAt) return;
    const expiryMs = Date.parse(expiresAt);

    const tick = () => {
      const left = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0 && !submittingRef.current) {
        void submitExam();
      }
    };

    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [hasEnteredExam, status, expiresAt, submitExam]);

  // Background autosave every 15 seconds
  useEffect(() => {
    if (!hasEnteredExam || status !== "in_progress") return;
    const id = window.setInterval(() => {
      void saveAnswersPatch();
    }, 15_000);
    return () => window.clearInterval(id);
  }, [hasEnteredExam, status, saveAnswersPatch]);

  // Anti-cheat listeners (fullscreen, visibility, blur, clipboard, screenshot shortcuts)
  useEffect(() => {
    if (!hasEnteredExam || status !== "in_progress") return;

    const handleFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs && activeExamRef.current) {
        void reportViolation(
          "fullscreen_exit",
          "Exited fullscreen mode during assessment."
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && activeExamRef.current) {
        void reportViolation(
          "tab_switch",
          "Browser tab hidden or switched away."
        );
      }
    };

    const handleWindowBlur = () => {
      if (activeExamRef.current) {
        void reportViolation(
          "window_blur",
          "Assessment window lost keyboard/display focus."
        );
      }
    };

    const handlePreventDefault = (event: Event) => {
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      const lower = key.toLowerCase();
      const ctrlOrMeta = event.ctrlKey || event.metaKey;

      if (key === "PrintScreen") {
        event.preventDefault();
        triggerBlurShield();
        void reportViolation(
          "screenshot_shortcut",
          "PrintScreen key pressed during assessment."
        );
        return;
      }

      if (key === "F12") {
        event.preventDefault();
        void reportViolation("devtools_shortcut", "F12 key blocked.");
        return;
      }

      if (
        ctrlOrMeta &&
        event.shiftKey &&
        ["i", "j", "c", "s"].includes(lower)
      ) {
        event.preventDefault();
        if (lower === "s") {
          triggerBlurShield();
          void reportViolation(
            "screenshot_shortcut",
            "Screenshot shortcut blocked."
          );
        } else {
          void reportViolation(
            "devtools_shortcut",
            `Blocked Ctrl/Cmd+Shift+${lower.toUpperCase()}.`
          );
        }
        return;
      }

      if (ctrlOrMeta && ["c", "v", "x", "p", "s", "u"].includes(lower)) {
        event.preventDefault();
        return;
      }

      // Block Ctrl/Cmd+A outside text inputs so users can still select inside their own answer box.
      if (ctrlOrMeta && lower === "a") {
        const target = event.target as HTMLElement | null;
        if (
          !target ||
          (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA")
        ) {
          event.preventDefault();
        }
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("contextmenu", handlePreventDefault);
    document.addEventListener("copy", handlePreventDefault);
    document.addEventListener("cut", handlePreventDefault);
    document.addEventListener("paste", handlePreventDefault);
    document.addEventListener("dragstart", handlePreventDefault);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("contextmenu", handlePreventDefault);
      document.removeEventListener("copy", handlePreventDefault);
      document.removeEventListener("cut", handlePreventDefault);
      document.removeEventListener("paste", handlePreventDefault);
      document.removeEventListener("dragstart", handlePreventDefault);
      window.removeEventListener("keydown", handleKeyDown);
      if (blurShieldTimerRef.current) {
        window.clearTimeout(blurShieldTimerRef.current);
      }
    };
  }, [hasEnteredExam, status, reportViolation, triggerBlurShield]);

  async function enterFullscreenAndStart() {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Allow starting even if headless/browser refuses fullscreen API, while still showing fullscreen indicator.
    }
    setIsFullscreen(Boolean(document.fullscreenElement));
    setHasEnteredExam(true);
  }

  async function reenterFullscreen() {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      setIsFullscreen(Boolean(document.fullscreenElement));
    } catch {
      // Ignore if declined.
    }
  }

  function handleAnswerChange(questionId: string, value: string | number) {
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: value };
      answersRef.current = next;
      return next;
    });
    setSaveState("idle");
  }

  function navigateToQuestion(index: number) {
    setCurrentIndex(index);
    void saveAnswersPatch();
  }

  const groupedSections = useMemo(() => {
    const groups: Array<{
      key: QuestionSection;
      label: string;
      marksTotal: number;
      indices: number[];
    }> = [];

    const order: Array<{ key: QuestionSection; baseLabel: string }> = [
      { key: "mcq", baseLabel: "MCQs" },
      { key: "true_false", baseLabel: "True / False" },
      { key: "short_question", baseLabel: "Short Questions" },
      { key: "math_problem", baseLabel: "Math Problems" },
      { key: "problem_solving", baseLabel: "Problem Solving" },
      { key: "broad_question", baseLabel: "Broad Questions" },
      { key: "scenario", baseLabel: "Scenarios" },
    ];

    let partNum = 1;
    for (const def of order) {
      const indices: number[] = [];
      let marksTotal = 0;
      questions.forEach((q, idx) => {
        if ((q.section ?? q.kind ?? q.type) === def.key) {
          indices.push(idx);
          marksTotal += q.marks;
        }
      });
      if (indices.length > 0) {
        const singleSection =
          questions.every((q) => (q.section ?? q.kind ?? q.type) === def.key);
        groups.push({
          key: def.key,
          label: singleSection
            ? `${def.baseLabel} (${marksTotal} pts)`
            : `Part ${partNum}: ${def.baseLabel} (${marksTotal} pts)`,
          marksTotal,
          indices,
        });
        partNum += 1;
      }
    }

    return groups;
  }, [questions]);

  const answeredCount = useMemo(() => {
    return questions.filter((q) => {
      const val = answers[q.id];
      if (typeof val === "number") return true;
      if (typeof val === "string" && val.trim().length > 0) return true;
      return false;
    }).length;
  }, [questions, answers]);

  const currentQuestion = questions[currentIndex] ?? null;

  const timerToneClass =
    secondsLeft < 60
      ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
      : secondsLeft < 180
        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A]";

  const watermarkText = `${studentName}  ·  ${studentEmail}  ·  ${sessionShortId}  ·  ${clockStamp}`;

  return (
    <div className="isolated-exam-shell fixed inset-0 z-50 overflow-y-auto bg-[#FAF9F6] text-[#0F172A]">
      <style>{`
        @media print {
          .isolated-exam-shell { display: none !important; }
          body * { visibility: hidden !important; }
        }
      `}</style>

      {/* Dynamic Diagonal Student Watermark Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      >
        <div
          className="grid h-[180%] w-[180%] -translate-x-[20%] -translate-y-[20%] grid-cols-3 gap-x-10 gap-y-24 opacity-[0.045]"
          style={{ transform: "rotate(-24deg)" }}
        >
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="whitespace-nowrap font-mono text-xs font-semibold tracking-wide text-[#0F172A]"
            >
              {watermarkText}
            </div>
          ))}
        </div>
      </div>

      {/* 2-Second Screenshot Blur Shield */}
      {blurShieldActive && (
        <div
          role="alert"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0F172A]/85 p-6 backdrop-blur-xl"
        >
          <div className="max-w-md rounded-xl border border-[#FDE68A] bg-[#FFFFFF] p-6 text-center">
            <ShieldAlert
              className="mx-auto h-10 w-10 text-[#B45309]"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-serif text-xl font-semibold text-[#0F172A]">
              Screen Capture Restricted
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Screenshot shortcuts are not permitted during this proctored
              assessment. This event has been recorded.
            </p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-8 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#1B3B8C]" />
            <p className="mt-3 text-sm font-medium text-[#0F172A]">
              Preparing isolated exam environment...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && loadError && (
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="w-full max-w-md rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-7 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#B45309]" />
            <h1 className="mt-3 font-serif text-2xl font-semibold text-[#0F172A]">
              Could not open session
            </h1>
            <p className="mt-2 text-sm text-[#92400E]">{loadError}</p>
            <Link
              href="/exam"
              className="mt-5 inline-flex items-center justify-center rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Return to Exam Center
            </Link>
          </div>
        </div>
      )}

      {/* Post-Submission Assessment Result View */}
      {!loading && !loadError && status !== "in_progress" && result && (
        <main className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
            <div
              className={`h-1.5 w-full ${
                result.passed ? "bg-[#15803D]" : "bg-[#B45309]"
              }`}
            />
            <div className="space-y-6 p-7 sm:p-9">
              <div className="flex flex-wrap items-start justify-between gap-4">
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
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {result.passed ? "Passed" : "Did Not Pass"} (60% threshold)
                  </span>

                  <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A]">
                    {result.assessment.title}
                  </h1>
                  <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                    Attempt {result.attemptNumber} of {result.allowedAttempts}{" "}
                    &middot; Session {sessionShortId} &middot; Status:{" "}
                    {result.status.replace(/_/g, " ")}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] px-5 py-3 text-center">
                  <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
                    {Number(result.percentage).toFixed(1)}%
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums">
                    {result.scoreMarks} / {result.maxMarks} marks
                  </p>
                </div>
              </div>

              {result.status === "flagged" && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#92400E]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                  <span>
                    This attempt was auto-submitted and flagged for
                    administrative review after reaching {result.violationCount}{" "}
                    proctoring warnings.
                  </span>
                </div>
              )}

              {result.status === "auto_submitted" && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-xs leading-relaxed text-[#1E3A8A]">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B8C]" />
                  <span>
                    The server timer expired and your saved answers were
                    automatically submitted and graded.
                  </span>
                </div>
              )}

              {/* Section Totals */}
              {result.gradingBreakdown?.sections && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {(
                    [
                      { key: "mcq", label: "MCQs" },
                      { key: "true_false", label: "True / False" },
                      { key: "short_question", label: "Short Questions" },
                      { key: "math_problem", label: "Math Problems" },
                      { key: "problem_solving", label: "Problem Solving" },
                      { key: "broad_question", label: "Broad Questions" },
                      { key: "scenario", label: "Scenarios" },
                    ] as Array<{ key: QuestionSection; label: string }>
                  )
                    .filter(
                      (s) =>
                        (result.gradingBreakdown.sections?.[s.key]
                          ?.question_count ?? 0) > 0
                    )
                    .map((s) => {
                      const sec = result.gradingBreakdown.sections![s.key];
                      return (
                        <div
                          key={s.key}
                          className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5 text-xs"
                        >
                          <p className="font-semibold text-[#475569]">
                            {s.label}
                          </p>
                          <p className="mt-1 font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                            {sec.earned_marks} / {sec.max_marks}
                          </p>
                        </div>
                      );
                    })}
                </div>
              )}

              {/* Post-Submission Per-Question Feedback & Explanations */}
              {Array.isArray(result.gradingBreakdown?.questions) &&
                result.gradingBreakdown.questions.length > 0 && (
                  <details className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5">
                    <summary className="cursor-pointer select-none text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                      Question-by-Question Feedback &amp; Explanations (
                      {result.gradingBreakdown.questions.length})
                    </summary>
                    <ul className="mt-4 space-y-2.5">
                      {result.gradingBreakdown.questions.map((qItem, idx) => (
                        <li
                          key={qItem.id || `q-feedback-${idx}`}
                          className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-[#0F172A]">
                              Q{idx + 1} &middot;{" "}
                              {String(qItem.type || "question").replace(/_/g, " ")}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                                qItem.correct
                                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                  : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                              }`}
                            >
                              {qItem.earned_marks} / {qItem.max_marks} marks
                            </span>
                          </div>
                          {qItem.feedback && (
                            <p className="mt-2 leading-relaxed text-[#334155]">
                              <InlineMathText content={qItem.feedback} />
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

              {/* Updated Course Weighted Gradebook */}
              {result.gradebook && (
                <div className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                        Updated Course Weighted Grade
                      </p>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        Pass requires 70% weighted score and Final Exam pass
                        (60%+).
                      </p>
                    </div>
                    <p className="font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
                      {result.gradebook.totalWeightedScore.toFixed(2)}%
                    </p>
                  </div>

                  {result.gradebook.gradingModel === "physics_four_tier" ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Sub-Modules (15%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {(result.gradebook.subModuleExams?.weightedScore ?? 0).toFixed(2)} / 15
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Quizzes (20%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {(result.gradebook.moduleQuizzes?.weightedScore ?? 0).toFixed(2)} / 20
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Phase Exams (30%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {(result.gradebook.phaseExams?.weightedScore ?? 0).toFixed(2)} / 30
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Course Final (35%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {result.gradebook.courseFinal.weightedScore.toFixed(2)} / 35
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Module Exams (45%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {result.gradebook.moduleExams.weightedScore.toFixed(2)}{" "}
                          / 45
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Lab Assessments (20%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {result.gradebook.labAssessments.weightedScore.toFixed(2)}{" "}
                          / 20
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                        <p className="text-[#64748B]">Course Final (35%)</p>
                        <p className="mt-1 font-mono font-semibold text-[#0F172A] tabular-nums">
                          {result.gradebook.courseFinal.weightedScore.toFixed(2)}{" "}
                          / 35
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Certificate Award Banner */}
              {result.certificateCode && (
                <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <Award className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {result.certificateIssued
                          ? "Official Certificate Issued!"
                          : "Certificate Earned"}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#166534]">
                        Verification ID: {result.certificateCode}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/certificate"
                      onClick={exitFullscreenSafely}
                      className="rounded-md bg-[#15803D] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#166534]"
                    >
                      View Certificate
                    </Link>
                    <Link
                      href={`/verify/${encodeURIComponent(result.certificateCode)}`}
                      onClick={exitFullscreenSafely}
                      className="rounded-md border border-[#86EFAC] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#15803D] hover:bg-[#DCFCE7]"
                    >
                      Verify Online
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
                <Link
                  href="/exam"
                  onClick={exitFullscreenSafely}
                  className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  <span>Return to Exam Center</span>
                </Link>
                <Link
                  href="/dashboard"
                  onClick={exitFullscreenSafely}
                  className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Go to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Pre-Flight Fullscreen Lock Screen */}
      {!loading &&
        !loadError &&
        status === "in_progress" &&
        assessment &&
        !hasEnteredExam && (
          <main className="relative z-10 mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4 py-12">
            <div className="w-full overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
              <div className="h-1.5 w-full bg-[#1B3B8C]" />
              <div className="space-y-6 p-7 sm:p-9">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-1 text-[11px] font-semibold text-[#1B3B8C] uppercase">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Proctored {getTypeLabel(assessment.assessment_type)}
                  </span>
                  <h1 className="mt-3 font-serif text-3xl font-semibold text-[#0F172A]">
                    {assessment.title}
                  </h1>
                  <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                    Attempt #{attemptNumber} of {allowedAttempts} &middot;
                    Session {sessionShortId}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] text-[#64748B] uppercase">Marks</p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {assessment.max_marks}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] text-[#64748B] uppercase">
                      Duration
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {assessment.duration_minutes}m
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] text-[#64748B] uppercase">
                      Pass Mark
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#15803D] tabular-nums">
                      {assessment.passing_percentage}%
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#92400E]">
                  <p className="font-semibold text-[#92400E]">
                    Proctoring &amp; Integrity Rules
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    <li>
                      This session runs strictly in fullscreen mode with all
                      site navigation hidden.
                    </li>
                    <li>
                      Switching tabs, losing window focus, exiting fullscreen,
                      or pressing screenshot shortcuts logs a warning.
                    </li>
                    <li>
                      Reaching {MAX_WARNINGS} warnings automatically submits and
                      flags the attempt for administrative review.
                    </li>
                    <li>
                      Copy, cut, paste, print, and text selection on questions
                      are disabled. The server clock cannot be reset by
                      refreshing.
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    href="/exam"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Cancel</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => void enterFullscreenAndStart()}
                    className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    <span>Enter Fullscreen &amp; Start Exam</span>
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

      {/* Active Isolated Proctored Exam Workspace */}
      {!loading &&
        !loadError &&
        status === "in_progress" &&
        assessment &&
        hasEnteredExam && (
          <div className="relative z-10 flex min-h-screen flex-col">
            {/* Locked Top Bar */}
            <header className="sticky top-0 z-30 border-b border-[#CBD5E1] bg-[#FFFFFF]">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1B3B8C] font-serif text-sm font-bold text-[#FFFFFF]">
                    O
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                      {assessment.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] tabular-nums">
                      Attempt {attemptNumber}/{allowedAttempts} &middot;{" "}
                      {answeredCount}/{questions.length} answered
                      {saveState === "saving"
                        ? " · Saving..."
                        : saveState === "saved"
                          ? " · Saved"
                          : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums ${
                      violationCount > 0
                        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                        : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569]"
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Warnings: {violationCount}/{MAX_WARNINGS}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${timerToneClass}`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{formatTimer(secondsLeft)}</span>
                  </span>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setShowSubmitConfirm(true)}
                    className="rounded-md bg-[#1B3B8C] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60 sm:text-sm"
                  >
                    Submit Exam
                  </button>
                </div>
              </div>

              {/* Persistent Warning Banner when warnings > 0 or exited fullscreen */}
              {(violationCount > 0 || !isFullscreen) && (
                <div className="border-t border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-xs text-[#92400E] sm:px-6">
                  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-[#B45309]" />
                      Proctoring Warnings: {violationCount} / {MAX_WARNINGS}
                      {!isFullscreen &&
                        " — Fullscreen exited. Return immediately to avoid auto-submission."}
                    </span>
                    {!isFullscreen && (
                      <button
                        type="button"
                        onClick={() => void reenterFullscreen()}
                        className="inline-flex items-center gap-1 rounded bg-[#B45309] px-3 py-1 font-semibold text-[#FFFFFF] hover:bg-[#92400E]"
                      >
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                        <span>Re-enter Fullscreen</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </header>

            {submitError && (
              <div
                role="alert"
                className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6"
              >
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  {submitError}
                </div>
              </div>
            )}

            {/* Main Workspace Grid */}
            <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
              {/* Question Navigator Sidebar */}
              <aside className="space-y-4 lg:col-span-3">
                <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-4">
                  {groupedSections.map((group) => (
                    <div key={group.key} className="mb-4 last:mb-0">
                      <p className="mb-2 text-[11px] font-semibold tracking-wide text-[#475569] uppercase">
                        {group.label}
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {group.indices.map((qIdx) => {
                          const q = questions[qIdx];
                          const answered =
                            typeof answers[q.id] === "number" ||
                            (typeof answers[q.id] === "string" &&
                              String(answers[q.id]).trim().length > 0);
                          const isCurrent = qIdx === currentIndex;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => navigateToQuestion(qIdx)}
                              className={`h-9 rounded-md border font-mono text-xs font-semibold transition-colors tabular-nums ${
                                isCurrent
                                  ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                                  : answered
                                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                    : "border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:border-[#1B3B8C]/40"
                              }`}
                            >
                              {qIdx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>

              {/* Question Reading & Response Card */}
              <main className="lg:col-span-9">
                {currentQuestion && (
                  <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8">
                    <div className="select-none">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#1B3B8C] uppercase">
                          Question {currentIndex + 1} of {questions.length}{" "}
                          &middot; {currentQuestion.type.replace(/_/g, " ")}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                          {currentQuestion.marks}{" "}
                          {currentQuestion.marks === 1 ? "mark" : "marks"}
                        </span>
                      </div>

                      {currentQuestion.scenario_context && (
                        <div className="mt-5 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-sm leading-relaxed text-[#1E3A8A]">
                          <p className="text-[11px] font-semibold tracking-wider uppercase">
                            Scenario Brief
                          </p>
                          <p className="mt-1">
                            <InlineMathText
                              content={currentQuestion.scenario_context}
                            />
                          </p>
                        </div>
                      )}

                      <h2 className="mt-5 font-serif text-xl leading-snug font-semibold text-[#0F172A] sm:text-2xl">
                        <InlineMathText content={currentQuestion.prompt} />
                      </h2>
                    </div>

                    {/* MCQ Options */}
                    {currentQuestion.type === "mcq" &&
                      Array.isArray(currentQuestion.options) && (
                        <div className="mt-6 space-y-2.5 select-none">
                          {currentQuestion.options.map((opt, optIdx) => {
                            const selected =
                              answers[currentQuestion.id] === optIdx;
                            return (
                              <button
                                key={`${currentQuestion.id}-${optIdx}`}
                                type="button"
                                onClick={() =>
                                  handleAnswerChange(currentQuestion.id, optIdx)
                                }
                                className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left text-sm transition-colors ${
                                  selected
                                    ? "border-[#1B3B8C] bg-[#EFF4FC] font-medium text-[#0F172A]"
                                    : "border-[#CBD5E1] bg-[#FAF9F6] text-[#1E293B] hover:border-[#1B3B8C]/50 hover:bg-[#FFFFFF]"
                                }`}
                              >
                                <span
                                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
                                    selected
                                      ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                                      : "border-[#94A3B8] bg-[#FFFFFF] text-[#475569]"
                                  }`}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="min-w-0 leading-relaxed">
                                  <InlineMathText content={opt} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {/* True / False Options */}
                    {currentQuestion.type === "true_false" && (
                      <div className="mt-6 grid grid-cols-1 gap-3 select-none sm:grid-cols-2">
                        {[
                          { label: "True", idx: 0 },
                          { label: "False", idx: 1 },
                        ].map((opt) => {
                          const selected =
                            answers[currentQuestion.id] === opt.idx ||
                            String(answers[currentQuestion.id] ?? "").toLowerCase() ===
                              opt.label.toLowerCase();
                          return (
                            <button
                              key={`${currentQuestion.id}-tf-${opt.idx}`}
                              type="button"
                              onClick={() =>
                                handleAnswerChange(currentQuestion.id, opt.idx)
                              }
                              className={`flex items-center justify-center gap-2 rounded-lg border px-5 py-4 text-sm font-semibold transition-colors ${
                                selected
                                  ? opt.idx === 0
                                    ? "border-[#15803D] bg-[#F0FDF4] text-[#15803D]"
                                    : "border-[#B45309] bg-[#FFFBEB] text-[#B45309]"
                                  : "border-[#CBD5E1] bg-[#FAF9F6] text-[#0F172A] hover:border-[#1B3B8C]/50 hover:bg-[#FFFFFF]"
                              }`}
                            >
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Math Problem: Step-by-Step + Dedicated Final Numeric & Unit Input */}
                    {currentQuestion.type === "math_problem" &&
                      (() => {
                        const rawVal =
                          typeof answers[currentQuestion.id] === "string"
                            ? String(answers[currentQuestion.id])
                            : "";
                        const { work, finalValue } = splitMathAnswer(rawVal);
                        return (
                          <div className="mt-6 space-y-4">
                            {currentQuestion.input_hint && (
                              <p className="text-xs text-[#475569] select-none">
                                <InlineMathText
                                  content={currentQuestion.input_hint}
                                />
                              </p>
                            )}
                            <div>
                              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#475569] uppercase">
                                Step-by-Step Calculation Work
                              </label>
                              <textarea
                                rows={4}
                                value={work}
                                onChange={(e) =>
                                  handleAnswerChange(
                                    currentQuestion.id,
                                    combineMathAnswer(e.target.value, finalValue)
                                  )
                                }
                                onPaste={(e) => e.preventDefault()}
                                onCopy={(e) => e.preventDefault()}
                                onCut={(e) => e.preventDefault()}
                                placeholder="Write given values, formula, and substitution steps..."
                                className="w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] p-4 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                              />
                            </div>
                            <div className="rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4">
                              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                                Final Numerical Answer &amp; Unit
                              </label>
                              <input
                                type="text"
                                value={finalValue}
                                onChange={(e) =>
                                  handleAnswerChange(
                                    currentQuestion.id,
                                    combineMathAnswer(work, e.target.value)
                                  )
                                }
                                onPaste={(e) => e.preventDefault()}
                                placeholder="e.g. 24.5 m/s"
                                className="w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                              />
                            </div>
                            <p className="text-[11px] text-[#64748B] select-none">
                              Pasting is disabled. Enter both your working and final numeric result with SI unit.
                            </p>
                          </div>
                        );
                      })()}

                    {/* Written Response Inputs: Short / Broad / Problem-Solving / Scenario */}
                    {(currentQuestion.type === "short_question" ||
                      currentQuestion.type === "broad_question" ||
                      currentQuestion.type === "problem_solving" ||
                      currentQuestion.type === "scenario") && (
                      <div className="mt-6 space-y-2">
                        {currentQuestion.input_hint && (
                          <p className="text-xs text-[#475569] select-none">
                            <InlineMathText
                              content={currentQuestion.input_hint}
                            />
                          </p>
                        )}
                        <textarea
                          rows={
                            currentQuestion.type === "short_question"
                              ? 3
                              : currentQuestion.type === "scenario"
                                ? 7
                                : 5
                          }
                          value={
                            typeof answers[currentQuestion.id] === "string"
                              ? String(answers[currentQuestion.id])
                              : ""
                          }
                          onChange={(e) =>
                            handleAnswerChange(
                              currentQuestion.id,
                              e.target.value
                            )
                          }
                          onPaste={(e) => e.preventDefault()}
                          onCopy={(e) => e.preventDefault()}
                          onCut={(e) => e.preventDefault()}
                          placeholder={
                            currentQuestion.type === "short_question"
                              ? "Write a concise, clear explanation (1-2 sentences)..."
                              : currentQuestion.type === "scenario"
                                ? "Write your structured analysis covering root cause, technical remediation, and verification steps..."
                                : "Show your derivation steps, governing equation, and final answer..."
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] p-4 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
                        />
                        <p className="text-[11px] text-[#64748B] select-none">
                          Pasting is disabled. Type your own response directly.
                        </p>
                      </div>
                    )}

                    {/* Navigation Controls */}
                    <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
                      <button
                        type="button"
                        disabled={currentIndex === 0}
                        onClick={() =>
                          navigateToQuestion(Math.max(0, currentIndex - 1))
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>

                      {currentIndex < questions.length - 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigateToQuestion(
                              Math.min(questions.length - 1, currentIndex + 1)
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
                          disabled={submitting}
                          onClick={() => setShowSubmitConfirm(true)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#166534] disabled:opacity-60"
                        >
                          <span>Finish &amp; Submit</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </main>
            </div>
          </div>
        )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-exam-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/55 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <h3
              id="submit-exam-title"
              className="font-serif text-xl font-semibold text-[#0F172A]"
            >
              Submit this assessment?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              You have answered{" "}
              <strong className="font-semibold text-[#0F172A]">
                {answeredCount} of {questions.length}
              </strong>{" "}
              questions. Once submitted, this attempt is locked and graded
              immediately on the server.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Keep Working
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitExam()}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{submitting ? "Submitting..." : "Confirm Submit"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
