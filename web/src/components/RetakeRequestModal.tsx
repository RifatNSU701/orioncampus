"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, X } from "lucide-react";

export interface SubmittedRetakeRequest {
  id: string;
  status: "pending" | "approved" | "rejected";
  reason: string;
  extraAttemptsGranted: number;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

interface RetakeRequestModalProps {
  assessmentId: string;
  assessmentTitle: string;
  courseTitle?: string;
  usedAttempts: number;
  allowedAttempts: number;
  bestMarks?: number;
  maxMarks?: number;
  onClose: () => void;
  onSubmitted?: (request: SubmittedRetakeRequest) => void;
}

export function RetakeRequestModal({
  assessmentId,
  assessmentTitle,
  courseTitle,
  usedAttempts,
  allowedAttempts,
  bestMarks,
  maxMarks,
  onClose,
  onSubmitted,
}: RetakeRequestModalProps) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, submitting]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Please explain why you need an additional retake attempt.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/retake-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessment_id: assessmentId,
          reason: trimmed,
        }),
      });

      const payload = (await response.json()) as {
        request?: SubmittedRetakeRequest;
        error?: string;
      };

      if (!response.ok || !payload.request) {
        setError(payload.error || "Could not submit your retake request.");
        return;
      }

      setSubmitted(true);
      onSubmitted?.(payload.request);
      router.refresh();
      window.setTimeout(() => {
        onClose();
      }, 750);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="retake-request-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#B45309] uppercase">
                Extra Retake Application
              </p>
              <h2
                id="retake-request-modal-title"
                className="mt-0.5 font-serif text-xl font-semibold text-[#0F172A]"
              >
                {assessmentTitle}
              </h2>
              {courseTitle && (
                <p className="mt-0.5 text-xs text-[#475569]">{courseTitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close retake request dialog"
            className="rounded p-1 text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] px-4 py-3 text-xs text-[#334155]">
          <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
            Attempts: {usedAttempts} / {allowedAttempts}
          </span>
          {typeof bestMarks === "number" && typeof maxMarks === "number" && (
            <span className="font-mono text-[#475569] tabular-nums">
              Best Score: {bestMarks} / {maxMarks}
            </span>
          )}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#475569]">
          OrionCampus Administration reviews and approves extra retake requests.
          Once approved, your additional attempt is added to this assessment
          automatically.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="retake-reason"
              className="block text-xs font-semibold text-[#0F172A] uppercase"
            >
              Reason for Extra Retake
            </label>
            <textarea
              id="retake-reason"
              rows={4}
              required
              maxLength={1500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={submitting || submitted}
              placeholder="Explain why you need an additional attempt (for example, what you reviewed since your last attempt, technical interruptions, or wanting to pass or improve your score)."
              className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
            <p className="mt-1 text-right font-mono text-[11px] text-[#64748B] tabular-nums">
              {reason.length} / 1500
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {submitted && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs font-medium text-[#15803D]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Request submitted. OrionCampus Administration will review it
                shortly.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || submitted || reason.trim().length === 0}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting ? "Submitting..." : "Submit Retake Request"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
