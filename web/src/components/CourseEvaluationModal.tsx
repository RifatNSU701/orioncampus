"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Star,
  X,
} from "lucide-react";

interface CourseEvaluationModalProps {
  courseId: string;
  courseTitle: string;
  onClose: () => void;
  onSubmitted: () => void;
}

interface RatingRowProps {
  label: string;
  description: string;
  value: number;
  onChange: (next: number) => void;
}

function RatingRow({ label, description, value, onChange }: RatingRowProps) {
  return (
    <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold text-[#0F172A]">{label}</p>
        <p className="text-[11px] text-[#64748B]">{description}</p>
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${label}: ${star} out of 5`}
            className="rounded p-1 transition-colors hover:bg-[#E2E8F0]/70"
          >
            <Star
              className={`h-5 w-5 ${
                star <= value
                  ? "fill-[#B45309] text-[#B45309]"
                  : "fill-transparent text-[#CBD5E1]"
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
        <span className="ml-1.5 w-8 text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
          {value}/5
        </span>
      </div>
    </div>
  );
}

export function CourseEvaluationModal({
  courseId,
  courseTitle,
  onClose,
  onSubmitted,
}: CourseEvaluationModalProps) {
  const router = useRouter();
  const [clarityRating, setClarityRating] = useState(5);
  const [labsRating, setLabsRating] = useState(5);
  const [structureRating, setStructureRating] = useState(5);
  const [overallRating, setOverallRating] = useState(5);
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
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
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: courseId,
          clarity_rating: clarityRating,
          labs_rating: labsRating,
          structure_rating: structureRating,
          overall_rating: overallRating,
          strengths: strengths.trim() || null,
          improvements: improvements.trim() || null,
        }),
      });

      const payload = (await response.json()) as {
        completed?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.completed) {
        setError(payload.error || "Could not submit your course evaluation.");
        return;
      }

      setSubmitted(true);
      onSubmitted();
      router.refresh();
      window.setTimeout(() => {
        onClose();
      }, 650);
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
      aria-labelledby="evaluation-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
                Mandatory Pre-Final Requirement
              </p>
              <h2
                id="evaluation-modal-title"
                className="mt-0.5 font-serif text-xl font-semibold text-[#0F172A] sm:text-2xl"
              >
                Course Evaluation
              </h2>
              <p className="mt-0.5 text-xs text-[#475569]">{courseTitle}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close evaluation dialog"
            className="rounded p-1 text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <p className="text-xs leading-relaxed text-[#475569]">
            Submit this brief evaluation to unlock the Course Final Exam. Your
            feedback directly guides future revisions of OrionCampus curricula.
          </p>

          <div className="space-y-2.5">
            <RatingRow
              label="Content Clarity"
              description="How clearly were technical concepts explained?"
              value={clarityRating}
              onChange={setClarityRating}
            />
            <RatingRow
              label="Applied Labs & Exercises"
              description="How useful were the hands-on labs and drills?"
              value={labsRating}
              onChange={setLabsRating}
            />
            <RatingRow
              label="Curriculum Structure & Pacing"
              description="How logical was the progression across modules?"
              value={structureRating}
              onChange={setStructureRating}
            />
            <RatingRow
              label="Overall Quality"
              description="Overall assessment of this discipline."
              value={overallRating}
              onChange={setOverallRating}
            />
          </div>

          <div>
            <label
              htmlFor="eval-strengths"
              className="block text-xs font-semibold text-[#0F172A] uppercase"
            >
              Strengths (Optional)
            </label>
            <textarea
              id="eval-strengths"
              rows={2}
              maxLength={1500}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              disabled={submitting}
              placeholder="Which lessons, diagrams, or labs helped you most?"
              className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="eval-improvements"
              className="block text-xs font-semibold text-[#0F172A] uppercase"
            >
              Suggestions for Improvement (Optional)
            </label>
            <textarea
              id="eval-improvements"
              rows={2}
              maxLength={1500}
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              disabled={submitting}
              placeholder="What topics or lab scenarios could be sharpened?"
              className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
            />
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
              <span>Evaluation recorded. Unlocking your Course Final Exam...</span>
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
              disabled={submitting || submitted}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting ? "Submitting..." : "Submit Evaluation & Unlock Exam"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
