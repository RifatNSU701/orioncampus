"use client";

import { useState } from "react";
import { Award, CheckCircle2, Clock } from "lucide-react";
import type { ContextualAssessmentBadge } from "@/lib/assessment-queries";
import { AssessmentLaunchButton } from "@/components/AssessmentLaunchButton";

interface ModuleAssessmentCardProps {
  assessment: ContextualAssessmentBadge;
}

export function ModuleAssessmentCard({
  assessment,
}: ModuleAssessmentCardProps) {
  const [retakeStatus, setRetakeStatus] = useState(
    assessment.latestRetakeRequest?.status ?? null
  );
  const [error, setError] = useState("");

  const label = assessment.activeSessionId
    ? "Resume Module Exam"
    : assessment.usedAttempts > 0
      ? "Retake (New Set)"
      : "Start Module Exam";

  return (
    <div className="mt-6 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-5 sm:p-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                Module Assessment ({assessment.maxMarks} Marks &middot;{" "}
                {assessment.durationMinutes} Mins)
              </p>
              {assessment.passed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Passed
                </span>
              )}
              {retakeStatus === "pending" && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Pending Admin Review
                </span>
              )}
            </div>
            <p className="mt-1 text-sm font-semibold text-[#0F172A]">
              {assessment.title}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569] tabular-nums">
              <span className="font-mono text-[#0F172A]">
                Best Score:{" "}
                {assessment.usedAttempts > 0
                  ? `${assessment.bestMarks} / ${assessment.maxMarks} (${assessment.bestPercentage}%)`
                  : "Not attempted"}
              </span>
              <span>
                Attempts: {assessment.usedAttempts} /{" "}
                {assessment.allowedAttempts} ({assessment.remainingAttempts}{" "}
                remaining)
              </span>
              <span>Pass mark: {assessment.passingPercentage}%</span>
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <AssessmentLaunchButton
            assessmentId={assessment.assessmentId}
            assessmentTitle={assessment.title}
            courseTitle={assessment.courseTitle}
            usedAttempts={assessment.usedAttempts}
            allowedAttempts={assessment.allowedAttempts}
            bestMarks={assessment.bestMarks}
            maxMarks={assessment.maxMarks}
            activeSessionId={assessment.activeSessionId}
            pendingRetake={retakeStatus === "pending"}
            label={label}
            variant="primary"
            onRetakeSubmitted={() => setRetakeStatus("pending")}
            onError={setError}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
          {error}
        </p>
      )}
    </div>
  );
}
