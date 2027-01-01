"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface CourseEnrollButtonProps {
  courseId: string;
  courseSlug: string;
  isSignedIn: boolean;
  initialStatus: "none" | "enrolled" | "completed" | "dropped";
  nextPath: string;
}

export function CourseEnrollButton({
  courseId,
  courseSlug,
  isSignedIn,
  initialStatus,
  nextPath,
}: CourseEnrollButtonProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isSignedIn) {
    return (
      <Link
        href={`/auth/login?next=${encodeURIComponent(nextPath)}`}
        className="inline-flex items-center justify-center gap-2 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
      >
        <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
        <span>Sign in to Enroll</span>
      </Link>
    );
  }

  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-2.5 text-sm font-semibold text-[#15803D]">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        <span>Completed &amp; Enrolled</span>
      </span>
    );
  }

  if (status === "enrolled") {
    return (
      <span className="inline-flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-2.5 text-sm font-semibold text-[#15803D]">
        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
        <span>Enrolled</span>
      </span>
    );
  }

  async function handleEnroll() {
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id: courseId, course_slug: courseSlug }),
      });

      const payload = (await response.json()) as {
        enrolled?: boolean;
        enrollment?: { status?: string };
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error || "Could not enroll in this course.");
        return;
      }

      const nextStatus = payload.enrollment?.status;
      setStatus(nextStatus === "completed" ? "completed" : "enrolled");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void handleEnroll()}
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 rounded-md border border-[#1B3B8C]/40 bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#1B3B8C] transition-colors hover:border-[#1B3B8C] hover:bg-[#EFF4FC] disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{submitting ? "Enrolling..." : "Enroll in Course"}</span>
      </button>

      {error && (
        <span
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs text-[#92400E]"
        >
          <AlertCircle className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}
