import "server-only";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getCertificatePrefixForCourse } from "@/lib/exam-catalog";
import {
  gradeAssessmentSubmission,
  type GradingResult,
  type ShuffledQuestionSlot,
  type StoredAssessmentQuestion,
} from "@/lib/assessment-engine";
import { computeCourseGradebook, type CourseGradebook } from "@/lib/gradebook";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateWeightedCertificateCode(courseSlug: string): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  const year = new Date().getUTCFullYear();
  const prefix = getCertificatePrefixForCourse(courseSlug);
  return `OC-${prefix}-${year}-${suffix}`;
}

export interface SessionRecordForFinalize {
  id: string;
  user_id: string;
  assessment_id: string;
  course_id: string;
  set_id: string;
  question_order: ShuffledQuestionSlot[];
  answers: Record<string, string | number | null>;
  status: string;
}

export interface FinalizeResult {
  alreadyClosed: boolean;
  finalStatus: "submitted" | "auto_submitted" | "flagged";
  graded: GradingResult | null;
  gradebook: CourseGradebook;
  certificateIssued: boolean;
  certificateCode: string | null;
}

/**
 * Atomically grades an in-progress assessment session, records scores & breakdown,
 * recomputes the student's weighted course gradebook, and automatically issues a
 * verifiable certificate when eligible (totalWeighted >= 70% AND finalExamPassed === true).
 */
export async function finalizeAssessmentSession(
  adminClient: SupabaseClient,
  session: SessionRecordForFinalize,
  opts: {
    status: "submitted" | "auto_submitted" | "flagged";
    overrideAnswers?: Record<string, string | number | null | undefined>;
  }
): Promise<FinalizeResult> {
  const [setRes, defRes, courseRes] = await Promise.all([
    adminClient
      .from("assessment_sets")
      .select("questions")
      .eq("id", session.set_id)
      .maybeSingle(),
    adminClient
      .from("assessment_definitions")
      .select("passing_percentage")
      .eq("id", session.assessment_id)
      .maybeSingle(),
    adminClient
      .from("courses")
      .select("slug")
      .eq("id", session.course_id)
      .maybeSingle(),
  ]);

  if (setRes.error || !setRes.data) {
    throw new Error("Could not load assigned question set for grading.");
  }

  const questions = Array.isArray(setRes.data.questions)
    ? (setRes.data.questions as StoredAssessmentQuestion[])
    : [];
  const passingPct =
    typeof defRes.data?.passing_percentage === "number"
      ? defRes.data.passing_percentage
      : 60;
  const courseSlug = courseRes.data?.slug ?? "complete-networking-mastery";

  const finalAnswers = opts.overrideAnswers ?? session.answers ?? {};
  const graded = gradeAssessmentSubmission(
    questions,
    Array.isArray(session.question_order) ? session.question_order : [],
    finalAnswers,
    passingPct
  );

  const nowIso = new Date().toISOString();

  // Atomic guard: only transition from 'in_progress' once.
  const updateRes = await adminClient
    .from("assessment_sessions")
    .update({
      answers: finalAnswers,
      grading_breakdown: graded.grading_breakdown,
      score_marks: graded.score_marks,
      max_marks: graded.max_marks,
      percentage: graded.percentage,
      passed: graded.passed,
      status: opts.status,
      submitted_at: nowIso,
    })
    .eq("id", session.id)
    .eq("status", "in_progress")
    .select("id")
    .maybeSingle();

  if (updateRes.error) {
    throw new Error(`Could not save graded session: ${updateRes.error.message}`);
  }

  const gradebook = await computeCourseGradebook(
    adminClient,
    session.user_id,
    session.course_id
  );

  let certificateIssued = false;
  let certificateCode: string | null = null;

  const existingCertRes = await adminClient
    .from("certificates")
    .select("certificate_code")
    .eq("user_id", session.user_id)
    .eq("course_id", session.course_id)
    .maybeSingle();

  if (!existingCertRes.error && existingCertRes.data?.certificate_code) {
    certificateCode = existingCertRes.data.certificate_code;
  } else if (
    opts.status !== "flagged" &&
    gradebook.coursePassed &&
    gradebook.finalExamPassed
  ) {
    const newCode = generateWeightedCertificateCode(courseSlug);
    const certInsert = await adminClient
      .from("certificates")
      .upsert(
        {
          user_id: session.user_id,
          course_id: session.course_id,
          course_slug: courseSlug,
          exam_attempt_id: null,
          certificate_code: newCode,
          score_percent: gradebook.totalWeightedScore,
          final_weighted_score: gradebook.totalWeightedScore,
          issued_by_admin: false,
          issued_at: nowIso,
        },
        { onConflict: "user_id,course_id", ignoreDuplicates: true }
      )
      .select("certificate_code")
      .maybeSingle();

    if (!certInsert.error) {
      certificateIssued = true;
      certificateCode = certInsert.data?.certificate_code ?? newCode;
      await adminClient.from("course_enrollments").upsert(
        {
          user_id: session.user_id,
          course_id: session.course_id,
          status: "completed",
        },
        { onConflict: "user_id,course_id" }
      );
    }
  }

  return {
    alreadyClosed: !updateRes.data,
    finalStatus: opts.status,
    graded,
    gradebook,
    certificateIssued,
    certificateCode,
  };
}
