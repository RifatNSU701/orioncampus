"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  RetakeRequestModal,
  type SubmittedRetakeRequest,
} from "@/components/RetakeRequestModal";

interface AssessmentLaunchButtonProps {
  assessmentId: string;
  assessmentTitle: string;
  courseTitle?: string;
  usedAttempts: number;
  allowedAttempts: number;
  bestMarks?: number;
  maxMarks?: number;
  activeSessionId?: string | null;
  pendingRetake?: boolean;
  label: string;
  variant?: "primary" | "secondary" | "compact";
  className?: string;
  onRetakeSubmitted?: (request: SubmittedRetakeRequest) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

export function AssessmentLaunchButton({
  assessmentId,
  assessmentTitle,
  courseTitle,
  usedAttempts,
  allowedAttempts,
  bestMarks,
  maxMarks,
  activeSessionId = null,
  pendingRetake = false,
  label,
  variant = "primary",
  className = "",
  onRetakeSubmitted,
  onError,
  disabled = false,
}: AssessmentLaunchButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retakeOpen, setRetakeOpen] = useState(false);
  const [localPending, setLocalPending] = useState(pendingRetake);

  const isPending = pendingRetake || localPending;
  const attemptsExhausted =
    !activeSessionId && usedAttempts >= allowedAttempts;

  const baseStyles =
    variant === "compact"
      ? "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
      : variant === "secondary"
        ? "inline-flex items-center justify-center gap-2 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC] sm:text-sm"
        : "inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]";

  const compactColor = attemptsExhausted
    ? isPending
      ? "border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] cursor-default"
      : "border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]"
    : "border border-[#1B3B8C]/40 bg-[#FFFFFF] text-[#1B3B8C] hover:border-[#1B3B8C] hover:bg-[#EFF4FC]";

  async function handleLaunch() {
    if (disabled || loading) return;

    if (activeSessionId) {
      router.push(`/exam/session/${encodeURIComponent(activeSessionId)}`);
      return;
    }

    if (attemptsExhausted) {
      if (!isPending) {
        setRetakeOpen(true);
      }
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/assessments/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment_id: assessmentId }),
      });

      const payload = (await response.json()) as {
        sessionId?: string;
        code?: string;
        error?: string;
      };

      if (!response.ok || !payload.sessionId) {
        if (payload.code === "RETAKES_EXHAUSTED") {
          setRetakeOpen(true);
          return;
        }
        const msg = payload.error || "Could not start this assessment.";
        setError(msg);
        onError?.(msg);
        return;
      }

      router.push(`/exam/session/${encodeURIComponent(payload.sessionId)}`);
    } catch {
      const msg = "Could not reach the server. Please try again.";
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={handleLaunch}
        disabled={disabled || loading || (attemptsExhausted && isPending)}
        className={`${baseStyles} ${
          variant === "compact"
            ? compactColor
            : attemptsExhausted
              ? "border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7] disabled:opacity-80"
              : "disabled:cursor-not-allowed disabled:opacity-60"
        } ${className}`}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : attemptsExhausted && isPending ? (
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        ) : attemptsExhausted ? (
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        ) : null}

        <span>
          {loading
            ? "Starting..."
            : attemptsExhausted && isPending
              ? "Pending Admin Review"
              : attemptsExhausted
                ? "Apply for Extra Retake"
                : label}
        </span>

        {!loading && !attemptsExhausted && (
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {error && !onError && (
        <p
          role="alert"
          className="inline-flex items-start gap-1 text-[11px] text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {retakeOpen && (
        <RetakeRequestModal
          assessmentId={assessmentId}
          assessmentTitle={assessmentTitle}
          courseTitle={courseTitle}
          usedAttempts={usedAttempts}
          allowedAttempts={allowedAttempts}
          bestMarks={bestMarks}
          maxMarks={maxMarks}
          onClose={() => setRetakeOpen(false)}
          onSubmitted={(req) => {
            setLocalPending(true);
            onRetakeSubmitted?.(req);
          }}
        />
      )}
    </div>
  );
}
