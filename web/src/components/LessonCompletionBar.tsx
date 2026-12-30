"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type { LessonNavItem } from "@/lib/course-data";

interface LessonCompletionBarProps {
  lessonId: string;
  lessonSlug: string;
  courseHref?: string;
  courseTitle?: string;
  isSignedIn: boolean;
  isCompleted: boolean;
  previousLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
  onToggleComplete: (lessonId: string, completed: boolean) => void;
}

export function LessonCompletionBar({
  lessonId,
  lessonSlug,
  courseHref = "/course",
  courseTitle = "Complete Networking Mastery: Zero to Advanced",
  isSignedIn,
  isCompleted,
  previousLesson,
  nextLesson,
  onToggleComplete,
}: LessonCompletionBarProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [courseCompletedBanner, setCourseCompletedBanner] = useState(false);

  async function handleToggle() {
    setError("");
    setShowSignInPrompt(false);

    if (!isSignedIn) {
      setShowSignInPrompt(true);
      return;
    }

    const nextState = !isCompleted;
    onToggleComplete(lessonId, nextState);
    setSaving(true);

    try {
      const response = await fetch("/api/progress/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          completed: nextState,
        }),
      });

      const data = (await response.json()) as {
        completed?: boolean;
        courseCompleted?: boolean;
        error?: string;
      };

      if (!response.ok) {
        onToggleComplete(lessonId, !nextState);
        if (response.status === 401) {
          setShowSignInPrompt(true);
        } else {
          setError(data.error || "Could not save your lesson status.");
        }
        return;
      }

      if (data.courseCompleted) {
        setCourseCompletedBanner(true);
      } else {
        setCourseCompletedBanner(false);
      }
    } catch {
      onToggleComplete(lessonId, !nextState);
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6">
      {courseCompletedBanner && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534]">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
            aria-hidden="true"
          />
          <span>
            You have completed every lesson in {courseTitle}. Great work!
          </span>
        </div>
      )}

      {showSignInPrompt && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-sm text-[#1E3A8A]">
          <span>Sign in to save your completed lessons and track progress.</span>
          <Link
            href={`/auth/login?next=${encodeURIComponent(`/course/${lessonSlug}`)}`}
            className="rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            Sign In
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleToggle}
          disabled={saving}
          className={`inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-70 ${
            isCompleted
              ? "border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
              : "bg-[#1B3B8C] text-[#FFFFFF] hover:bg-[#152E6E]"
          }`}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isCompleted ? "Completed" : "Mark Lesson Complete"}</span>
        </button>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {previousLesson ? (
            <Link
              href={`/course/${previousLesson.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous Lesson</span>
            </Link>
          ) : (
            <Link
              href={courseHref}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Course Overview</span>
            </Link>
          )}

          {nextLesson && (
            <Link
              href={`/course/${nextLesson.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC]"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
