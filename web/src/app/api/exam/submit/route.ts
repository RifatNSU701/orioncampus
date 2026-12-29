import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  EXAM_COURSE_SLUG,
  EXAM_PASSING_SCORE,
  FINAL_EXAM_BANK,
} from "@/lib/exam-bank";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCertificateCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  const year = new Date().getUTCFullYear();
  return `OC-NET-${year}-${suffix}`;
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Exam grading is not configured yet on this server." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to submit the final exam." },
      { status: 401 }
    );
  }

  let body: { answers?: unknown };
  try {
    body = (await request.json()) as { answers?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const rawAnswers =
    body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
      ? (body.answers as Record<string, unknown>)
      : {};

  let correctCount = 0;
  const domainBreakdown: Record<string, { correct: number; total: number }> = {};

  const review = FINAL_EXAM_BANK.map((question) => {
    const submittedRaw = rawAnswers[question.id];
    const selectedIndex =
      typeof submittedRaw === "number" &&
      Number.isInteger(submittedRaw) &&
      submittedRaw >= 0 &&
      submittedRaw < question.options.length
        ? submittedRaw
        : null;

    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }

    const bucket = domainBreakdown[question.phase] ?? { correct: 0, total: 0 };
    bucket.total += 1;
    if (isCorrect) {
      bucket.correct += 1;
    }
    domainBreakdown[question.phase] = bucket;

    return {
      id: question.id,
      phase: question.phase,
      prompt: question.prompt,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const totalQuestions = FINAL_EXAM_BANK.length;
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = scorePercent >= EXAM_PASSING_SCORE;
  const certificateCode = passed ? generateCertificateCode() : null;
  const nowIso = new Date().toISOString();

  try {
    const { data: inserted, error: insertError } = await supabase
      .from("exam_attempts")
      .insert({
        user_id: user.id,
        course_slug: EXAM_COURSE_SLUG,
        score_percent: scorePercent,
        correct_count: correctCount,
        total_questions: totalQuestions,
        passed,
        domain_breakdown: domainBreakdown,
        certificate_code: certificateCode,
        completed_at: nowIso,
      })
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: `Could not record exam attempt: ${insertError.message}` },
        { status: 500 }
      );
    }

    const profileWriter = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    if (passed) {
      const { data: profileRow } = await profileWriter
        .from("profiles")
        .select("course_completed_at")
        .eq("id", user.id)
        .maybeSingle();

      const updateFields: {
        last_active_at: string;
        course_completed_at?: string;
      } = {
        last_active_at: nowIso,
      };
      if (!profileRow?.course_completed_at) {
        updateFields.course_completed_at = nowIso;
      }

      await profileWriter
        .from("profiles")
        .update(updateFields)
        .eq("id", user.id);
    } else {
      await profileWriter
        .from("profiles")
        .update({ last_active_at: nowIso })
        .eq("id", user.id);
    }

    return NextResponse.json({
      attemptId: inserted.id,
      scorePercent,
      correctCount,
      totalQuestions,
      passed,
      certificateCode,
      domainBreakdown,
      review,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while grading exam." },
      { status: 500 }
    );
  }
}
