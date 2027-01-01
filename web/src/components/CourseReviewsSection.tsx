"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  Star,
} from "lucide-react";

interface PublicReviewRow {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  created_at: string;
  author_label: string;
}

interface MySubmissionRow {
  id: string;
  rating: number;
  feedback_type: string;
  title: string | null;
  comment: string;
  admin_status: string;
  created_at: string;
  updated_at: string;
}

interface CourseReviewsSectionProps {
  courseId: string;
  courseTitle: string;
  isSignedIn: boolean;
  loginNextPath: string;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const iconClass = size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= Math.round(rating)
              ? "fill-[#B45309] text-[#B45309]"
              : "fill-transparent text-[#CBD5E1]"
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function CourseReviewsSection({
  courseId,
  courseTitle,
  isSignedIn,
  loginNextPath,
}: CourseReviewsSectionProps) {
  const [loading, setLoading] = useState(true);
  const [schemaReady, setSchemaReady] = useState(true);
  const [reviews, setReviews] = useState<PublicReviewRow[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [mySubmissions, setMySubmissions] = useState<MySubmissionRow[]>([]);

  const [feedbackType, setFeedbackType] = useState<"review" | "complaint">(
    "review"
  );
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/reviews?course_id=${encodeURIComponent(courseId)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        reviews?: PublicReviewRow[];
        averageRating?: number;
        reviewCount?: number;
        mySubmissions?: MySubmissionRow[];
        schemaReady?: boolean;
      };
      if (res.ok) {
        setReviews(data.reviews ?? []);
        setAverageRating(data.averageRating ?? 0);
        setReviewCount(data.reviewCount ?? 0);
        setMySubmissions(data.mySubmissions ?? []);
        setSchemaReady(data.schemaReady !== false);
      }
    } catch {
      // Keep quiet fallback state if transient fetch fails.
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      try {
        const res = await fetch(
          `/api/reviews?course_id=${encodeURIComponent(courseId)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          reviews?: PublicReviewRow[];
          averageRating?: number;
          reviewCount?: number;
          mySubmissions?: MySubmissionRow[];
          schemaReady?: boolean;
        };
        if (!cancelled && res.ok) {
          setReviews(data.reviews ?? []);
          setAverageRating(data.averageRating ?? 0);
          setReviewCount(data.reviewCount ?? 0);
          setMySubmissions(data.mySubmissions ?? []);
          setSchemaReady(data.schemaReady !== false);
        }
      } catch {
        // Keep quiet fallback state if transient fetch fails.
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchInitial();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (comment.trim().length < 10) {
      setError("Please write at least 10 characters of feedback.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: courseId,
          rating,
          feedback_type: feedbackType,
          title: title.trim() || null,
          comment: comment.trim(),
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        updated?: boolean;
      };

      if (!res.ok) {
        setError(payload.error || "Could not submit your feedback.");
        return;
      }

      setSuccess(
        feedbackType === "complaint"
          ? "Your private issue report has been sent to OrionCampus Administration."
          : payload.updated
            ? "Your public course review has been updated."
            : "Thank you. Your public course review is now published."
      );
      setTitle("");
      setComment("");
      setRating(5);
      await loadReviews();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="student-reviews"
      className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6 sm:p-8"
    >
      {/* Header & Aggregate Rating */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
            Student Reviews &amp; Feedback
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Ratings for {courseTitle}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Published reviews help prospective learners evaluate this course.
            Private complaints are visible only to you and OrionCampus
            Administration.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] px-5 py-3.5">
          <p className="font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
            {reviewCount > 0 ? averageRating.toFixed(1) : "--"}
          </p>
          <div>
            <StarDisplay rating={averageRating} size="sm" />
            <p className="mt-1 text-xs font-medium text-[#475569] tabular-nums">
              {reviewCount} public {reviewCount === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      </div>

      {!schemaReady && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>
            Run{" "}
            <code className="rounded bg-[#FEF3C7] px-1 py-0.5 font-mono">
              supabase/migrations/019_enrollments_reviews_and_evaluations.sql
            </code>{" "}
            in Supabase to enable course reviews and issue reporting.
          </span>
        </div>
      )}

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Published Reviews */}
        <div className="space-y-4 lg:col-span-7">
          <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
            Published Student Reviews
          </h3>

          {loading ? (
            <p className="text-sm text-[#64748B]">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-6 text-sm text-[#475569]">
              No published reviews yet. Be the first enrolled learner to share
              your thoughts on this curriculum.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StarDisplay rating={review.rating} />
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {review.author_label}
                      </span>
                    </div>
                    <span
                      className="text-[11px] text-[#64748B]"
                      suppressHydrationWarning
                    >
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                  {review.title && (
                    <h4 className="mt-2.5 text-sm font-semibold text-[#0F172A]">
                      {review.title}
                    </h4>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Signed-in user's own private complaints & reviews status */}
          {isSignedIn && mySubmissions.length > 0 && (
            <div className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5">
              <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                Your Submissions ({mySubmissions.length})
              </h3>
              {mySubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          sub.feedback_type === "complaint"
                            ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                            : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                        }`}
                      >
                        {sub.feedback_type === "complaint" ? (
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <MessageSquare
                            className="h-2.5 w-2.5"
                            aria-hidden="true"
                          />
                        )}
                        {sub.feedback_type === "complaint"
                          ? "Private Complaint"
                          : "Public Review"}
                      </span>
                      <StarDisplay rating={sub.rating} />
                    </div>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        sub.admin_status === "resolved"
                          ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                          : sub.admin_status === "reviewed"
                            ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                            : "border-[#E2E8F0] bg-[#FAF9F6] text-[#475569]"
                      }`}
                    >
                      {sub.admin_status}
                    </span>
                  </div>
                  {sub.title && (
                    <p className="mt-2 font-semibold text-[#0F172A]">
                      {sub.title}
                    </p>
                  )}
                  <p className="mt-1 leading-relaxed text-[#475569]">
                    {sub.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Formal Submission Form */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-5 sm:p-6">
            <h3 className="font-serif text-xl font-semibold text-[#0F172A]">
              Submit Feedback
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Share a public course review or submit a private report directly
              to OrionCampus Administration.
            </p>

            {!isSignedIn ? (
              <div className="mt-5 space-y-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-center">
                <p className="text-sm text-[#334155]">
                  Sign in to post a review or submit a private issue report.
                </p>
                <Link
                  href={`/auth/login?next=${encodeURIComponent(`${loginNextPath}#student-reviews`)}`}
                  className="inline-flex items-center justify-center rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  Sign In to Submit Feedback
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Type Toggle */}
                <div
                  role="radiogroup"
                  aria-label="Feedback visibility"
                  className="grid grid-cols-2 gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setFeedbackType("review")}
                    className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                      feedbackType === "review"
                        ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    Course Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackType("complaint")}
                    className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                      feedbackType === "complaint"
                        ? "border-[#B45309] bg-[#B45309] text-[#FFFFFF]"
                        : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    Report an Issue
                  </button>
                </div>

                <p className="text-[11px] leading-relaxed text-[#64748B]">
                  {feedbackType === "complaint"
                    ? "Private: Visible only to you and OrionCampus Administration."
                    : "Public: Published on this course page without exposing your email."}
                </p>

                {/* Star Rating Selector */}
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] uppercase">
                    Rating
                  </label>
                  <div className="mt-1.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5`}
                        className="rounded p-1 transition-colors hover:bg-[#E2E8F0]/60"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            value <= rating
                              ? "fill-[#B45309] text-[#B45309]"
                              : "fill-transparent text-[#CBD5E1]"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="feedback-title"
                    className="block text-xs font-semibold text-[#0F172A] uppercase"
                  >
                    Summary Title (Optional)
                  </label>
                  <input
                    id="feedback-title"
                    type="text"
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={submitting || !schemaReady}
                    placeholder={
                      feedbackType === "complaint"
                        ? "e.g., Broken diagram or unclear instruction"
                        : "e.g., Clear explanations and practical labs"
                    }
                    className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="feedback-comment"
                    className="block text-xs font-semibold text-[#0F172A] uppercase"
                  >
                    {feedbackType === "complaint"
                      ? "Issue Description"
                      : "Your Review"}
                  </label>
                  <textarea
                    id="feedback-comment"
                    required
                    rows={4}
                    maxLength={2000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    disabled={submitting || !schemaReady}
                    placeholder={
                      feedbackType === "complaint"
                        ? "Describe the module, lab, or technical issue in detail..."
                        : "Share what helped you learn and any suggestions for improvement..."
                    }
                    className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F8FAFC]"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#166534]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{success}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !schemaReady}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {submitting
                      ? "Submitting..."
                      : feedbackType === "complaint"
                        ? "Send Private Report"
                        : "Publish Review"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
