import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NETWORKING_COURSE_SLUG } from "@/lib/course-constants";
import {
  getCertificatePrefixForCourse,
  getExamQuestionBank,
  NETWORKING_FINAL_EXAM_SLUG,
} from "@/lib/exam-catalog";
import { checkExamEligibility } from "@/lib/exam-eligibility";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCertificateCode(courseSlug: string): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  const year = new Date().getUTCFullYear();
  const prefix = getCertificatePrefixForCourse(courseSlug);
  return `OC-${prefix}-${year}-${suffix}`;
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
      { error: "Please sign in to submit this exam." },
      { status: 401 }
    );
  }

  let body: { examSlug?: unknown; answers?: unknown };
  try {
    body = (await request.json()) as {
      examSlug?: unknown;
      answers?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const examSlug =
    typeof body.examSlug === "string" && body.examSlug.trim().length > 0
      ? body.examSlug.trim().toLowerCase()
      : NETWORKING_FINAL_EXAM_SLUG;

  const questionBank = getExamQuestionBank(examSlug);
  if (!questionBank || questionBank.length === 0) {
    return NextResponse.json(
      { error: "The requested exam could not be found." },
      { status: 404 }
    );
  }

  // Server-side universal eligibility enforcement (80% module rule + prior exams + mandatory evaluation).
  const eligibility = await checkExamEligibility(examSlug, user.id);
  if (!eligibility) {
    return NextResponse.json(
      { error: "Exam definition is not available yet." },
      { status: 404 }
    );
  }

  // Explicit server-side Course Evaluation gate for Course Final Exams.
  if (eligibility.exam.examType === "course_final") {
    const evalCheck = await supabase
      .from("course_evaluations")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", eligibility.exam.courseId)
      .maybeSingle();

    if (evalCheck.error || !evalCheck.data) {
      return NextResponse.json(
        {
          error:
            "Please complete the mandatory Course Evaluation before submitting this Course Final Exam.",
          evaluationRequired: true,
        },
        { status: 403 }
      );
    }
  }

  if (!eligibility.unlocked) {
    return NextResponse.json(
      {
        error:
          eligibility.lockReasons[0] ||
          "This exam is currently locked until prerequisites are met.",
        lockReasons: eligibility.lockReasons,
        eligibility,
      },
      { status: 403 }
    );
  }

  const rawAnswers =
    body.answers &&
    typeof body.answers === "object" &&
    !Array.isArray(body.answers)
      ? (body.answers as Record<string, unknown>)
      : {};

  let correctCount = 0;
  const domainBreakdown: Record<string, { correct: number; total: number }> = {};

  const review = questionBank.map((question) => {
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

  const totalQuestions = questionBank.length;
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = scorePercent >= eligibility.exam.passScorePct;
  const issuesCertificate = passed && eligibility.exam.unlocksCertificate;
  const certificateCode = issuesCertificate
    ? generateCertificateCode(eligibility.exam.courseSlug)
    : null;
  const nowIso = new Date().toISOString();

  try {
    let insertedId = "";
    const fullInsertRes = await supabase
      .from("exam_attempts")
      .insert({
        user_id: user.id,
        course_slug: eligibility.exam.courseSlug,
        course_id: eligibility.exam.courseId,
        exam_id: eligibility.exam.id,
        exam_slug: eligibility.exam.slug,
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

    if (fullInsertRes.error) {
      // Gracefully fall back if migration 008 columns (exam_id/exam_slug/course_id) are not yet applied.
      if (
        fullInsertRes.error.code === "42703" ||
        fullInsertRes.error.message.includes("exam_slug") ||
        fullInsertRes.error.message.includes("exam_id") ||
        fullInsertRes.error.message.includes("course_id")
      ) {
        const legacyInsertRes = await supabase
          .from("exam_attempts")
          .insert({
            user_id: user.id,
            course_slug: eligibility.exam.courseSlug,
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

        if (legacyInsertRes.error) {
          return NextResponse.json(
            {
              error: `Could not record exam attempt: ${legacyInsertRes.error.message}`,
            },
            { status: 500 }
          );
        }
        insertedId = legacyInsertRes.data.id;
      } else {
        return NextResponse.json(
          {
            error: `Could not record exam attempt: ${fullInsertRes.error.message}`,
          },
          { status: 500 }
        );
      }
    } else {
      insertedId = fullInsertRes.data.id;
    }

    // Mark course enrollment completed on passing a certificate-granting Course Final Exam.
    if (passed && eligibility.exam.unlocksCertificate) {
      await supabase.from("course_enrollments").upsert(
        {
          user_id: user.id,
          course_id: eligibility.exam.courseId,
          status: "completed",
        },
        { onConflict: "user_id,course_id" }
      );
    }

    const profileWriter = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    if (
      passed &&
      eligibility.exam.unlocksCertificate &&
      eligibility.exam.courseSlug === NETWORKING_COURSE_SLUG
    ) {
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
      attemptId: insertedId,
      examSlug: eligibility.exam.slug,
      examTitle: eligibility.exam.title,
      courseSlug: eligibility.exam.courseSlug,
      unlocksCertificate: eligibility.exam.unlocksCertificate,
      passingScore: eligibility.exam.passScorePct,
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
