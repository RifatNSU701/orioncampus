"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { CourseEvaluationModal } from "@/components/CourseEvaluationModal";

interface ExamEvaluationTriggerProps {
  courseId: string;
  courseTitle: string;
  examHref: string;
}

export function ExamEvaluationTrigger({
  courseId,
  courseTitle,
  examHref,
}: ExamEvaluationTriggerProps) {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (completed) {
    return (
      <Link
        href={examHref}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
      >
        <span>Start Exam</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#92400E]"
      >
        <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
        <span>Complete Mandatory Course Evaluation</span>
      </button>

      {open && (
        <CourseEvaluationModal
          courseId={courseId}
          courseTitle={courseTitle}
          onClose={() => setOpen(false)}
          onSubmitted={() => setCompleted(true)}
        />
      )}
    </>
  );
}
