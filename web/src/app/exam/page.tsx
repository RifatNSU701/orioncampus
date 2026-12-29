import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  EXAM_DURATION_MINUTES,
  EXAM_PASSING_SCORE,
  getPublicExamQuestions,
} from "@/lib/exam-bank";
import {
  FinalExamClient,
  type PastExamAttempt,
} from "@/components/exam/FinalExamClient";

export const metadata: Metadata = {
  title: "Final Exam",
  description:
    "Take the 30-question Complete Networking Mastery final exam to earn a verifiable OrionCampus certificate.",
};

function ExamLoadingState() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Credential Exam
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A]">
          Loading exam hall...
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Preparing your 30-question assessment and past attempt history.
        </p>
      </div>
    </section>
  );
}

async function ExamPageContent() {
  const publicQuestions = getPublicExamQuestions();
  let isSignedIn = false;
  let pastAttempts: PastExamAttempt[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isSignedIn = true;
      const { data: rows, error } = await supabase
        .from("exam_attempts")
        .select(
          "id, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
        )
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(15);

      if (!error && rows) {
        pastAttempts = rows.map((row) => ({
          id: row.id,
          scorePercent: row.score_percent,
          correctCount: row.correct_count,
          totalQuestions: row.total_questions,
          passed: Boolean(row.passed),
          certificateCode: row.certificate_code ?? null,
          completedAt: row.completed_at,
        }));
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <FinalExamClient
        questions={publicQuestions}
        passingScore={EXAM_PASSING_SCORE}
        durationMinutes={EXAM_DURATION_MINUTES}
        isSignedIn={isSignedIn}
        pastAttempts={pastAttempts}
      />
    </div>
  );
}

export default function ExamPage() {
  return (
    <Suspense fallback={<ExamLoadingState />}>
      <ExamPageContent />
    </Suspense>
  );
}
