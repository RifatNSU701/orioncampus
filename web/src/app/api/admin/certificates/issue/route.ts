import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStandardCourseTitle } from "@/lib/course-constants";
import { getCertificatePrefixForCourse } from "@/lib/exam-catalog";
import { computeCourseGradebook } from "@/lib/gradebook";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { user_id?: unknown; course_id?: unknown; reason?: unknown };
  try {
    body = (await request.json()) as {
      user_id?: unknown;
      course_id?: unknown;
      reason?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const userId =
    typeof body.user_id === "string" ? body.user_id.trim() : "";
  const courseId =
    typeof body.course_id === "string" ? body.course_id.trim() : "";
  const rawReason =
    typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
  const adminIssueReason =
    rawReason || "Issued directly by OrionCampus Administration";

  if (!UUID_REGEX.test(userId)) {
    return NextResponse.json({ error: "Invalid user_id." }, { status: 400 });
  }
  if (!UUID_REGEX.test(courseId)) {
    return NextResponse.json({ error: "Invalid course_id." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();

  const [profileRes, courseRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", userId)
      .maybeSingle(),
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .eq("id", courseId)
      .maybeSingle(),
  ]);

  if (profileRes.error || !profileRes.data) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }
  if (courseRes.error || !courseRes.data) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const courseSlug = courseRes.data.slug;
  const courseTitle = getStandardCourseTitle(courseSlug, courseRes.data.title);

  // Return existing certificate cleanly without duplicating.
  const existingRes = await supabaseAdmin
    .from("certificates")
    .select(
      "id, user_id, course_id, course_slug, exam_attempt_id, certificate_code, score_percent, final_weighted_score, issued_at, issued_by_admin, issued_by_admin_id, admin_issue_reason"
    )
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .maybeSingle();

  if (existingRes.error) {
    if (
      existingRes.error.code === "42P01" ||
      existingRes.error.message.includes("certificates")
    ) {
      return NextResponse.json(
        {
          error:
            "Certificates table is not ready yet. Run supabase/migrations/020_weighted_assessment_system.sql in Supabase.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: `Could not verify existing certificate: ${existingRes.error.message}` },
      { status: 500 }
    );
  }

  if (existingRes.data) {
    return NextResponse.json({
      success: true,
      alreadyIssued: true,
      certificate: existingRes.data,
      message: `${profileRes.data.full_name?.trim() || profileRes.data.email} already holds certificate ${existingRes.data.certificate_code} for ${courseTitle}.`,
    });
  }

  // Compute current weighted score if the student has any attempts; otherwise store null.
  let finalWeightedScore: number | null = null;
  try {
    const gradebook = await computeCourseGradebook(
      supabaseAdmin,
      userId,
      courseId
    );
    const totalAttempts =
      gradebook.moduleExams.attemptedItems +
      gradebook.labAssessments.attemptedItems +
      gradebook.courseFinal.attemptedItems;
    if (totalAttempts > 0) {
      finalWeightedScore = gradebook.totalWeightedScore;
    }
  } catch {
    finalWeightedScore = null;
  }

  const nowIso = new Date().toISOString();
  let insertedCert: Record<string, unknown> | null = null;
  let lastInsertError = "";

  // Retry up to 3 times in the unlikely case of a certificate code collision.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const certCode = generateCertificateCode(courseSlug);
    const insertRes = await supabaseAdmin
      .from("certificates")
      .insert({
        user_id: userId,
        course_id: courseId,
        course_slug: courseSlug,
        exam_attempt_id: null,
        certificate_code: certCode,
        score_percent: finalWeightedScore,
        final_weighted_score: finalWeightedScore,
        issued_at: nowIso,
        issued_by_admin: true,
        issued_by_admin_id: auth.admin.id,
        admin_issue_reason: adminIssueReason,
      })
      .select(
        "id, user_id, course_id, course_slug, exam_attempt_id, certificate_code, score_percent, final_weighted_score, issued_at, issued_by_admin, issued_by_admin_id, admin_issue_reason"
      )
      .single();

    if (!insertRes.error && insertRes.data) {
      insertedCert = insertRes.data as Record<string, unknown>;
      break;
    }

    lastInsertError = insertRes.error?.message || "Insert failed";
    if (insertRes.error?.code !== "23505") {
      break;
    }
    // If conflict was on (user_id, course_id), return the winner row instead of retrying.
    const checkWinner = await supabaseAdmin
      .from("certificates")
      .select(
        "id, user_id, course_id, course_slug, exam_attempt_id, certificate_code, score_percent, final_weighted_score, issued_at, issued_by_admin, issued_by_admin_id, admin_issue_reason"
      )
      .eq("user_id", userId)
      .eq("course_id", courseId)
      .maybeSingle();
    if (checkWinner.data) {
      return NextResponse.json({
        success: true,
        alreadyIssued: true,
        certificate: checkWinner.data,
        message: `Certificate ${checkWinner.data.certificate_code} already exists for ${courseTitle}.`,
      });
    }
  }

  if (!insertedCert) {
    return NextResponse.json(
      { error: `Could not issue certificate: ${lastInsertError}` },
      { status: 500 }
    );
  }

  const certCode = String(insertedCert.certificate_code);

  const { error: auditErr } = await supabaseAdmin
    .from("admin_audit_logs")
    .insert({
      admin_id: auth.admin.id,
      target_user_id: userId,
      action: "admin_issue_certificate",
      details: {
        target_email: profileRes.data.email,
        target_name: profileRes.data.full_name,
        course_id: courseId,
        course_slug: courseSlug,
        course_title: courseTitle,
        certificate_code: certCode,
        final_weighted_score: finalWeightedScore,
        reason: adminIssueReason,
      },
    });

  return NextResponse.json({
    success: true,
    alreadyIssued: false,
    certificate: insertedCert,
    message: auditErr
      ? `Certificate ${certCode} issued for ${courseTitle}. (Audit log warning)`
      : `Certificate ${certCode} issued for ${courseTitle}.`,
  });
}
