import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { round2 } from "@/lib/gradebook";
import type { StoredAssessmentQuestion } from "@/lib/assessment-engine";
import { getStandardCourseTitle } from "@/lib/course-constants";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();
  const sessionRes = await supabaseAdmin
    .from("assessment_sessions")
    .select(
      "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, answers, grading_breakdown, score_marks, max_marks, percentage, passed, status, violation_count, violations, admin_reviewed, admin_notes, started_at, submitted_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (sessionRes.error || !sessionRes.data) {
    return NextResponse.json(
      { error: "Assessment session not found." },
      { status: 404 }
    );
  }

  const s = sessionRes.data;
  const [profileRes, courseRes, defRes, setRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("full_name, email")
      .eq("id", s.user_id)
      .maybeSingle(),
    supabaseAdmin
      .from("courses")
      .select("slug, title")
      .eq("id", s.course_id)
      .maybeSingle(),
    supabaseAdmin
      .from("assessment_definitions")
      .select("title, slug, assessment_type, passing_percentage")
      .eq("id", s.assessment_id)
      .maybeSingle(),
    supabaseAdmin
      .from("assessment_sets")
      .select("questions")
      .eq("id", s.set_id)
      .maybeSingle(),
  ]);

  const rawQuestions = Array.isArray(setRes.data?.questions)
    ? (setRes.data.questions as StoredAssessmentQuestion[])
    : [];
  const promptMap = new Map(
    rawQuestions.map((q) => [
      q.id,
      {
        prompt: q.prompt,
        type: q.type,
        marks: q.marks,
        scenario_context: q.scenario_context ?? null,
        rubric: q.rubric ?? null,
        expected_numeric: q.expected_numeric ?? null,
        expected_keywords: q.expected_keywords ?? null,
      },
    ])
  );

  const breakdownObj =
    s.grading_breakdown &&
    typeof s.grading_breakdown === "object" &&
    !Array.isArray(s.grading_breakdown)
      ? (s.grading_breakdown as Record<string, unknown>)
      : {};

  const rawItems = Array.isArray(breakdownObj.questions)
    ? (breakdownObj.questions as Array<Record<string, unknown>>)
    : [];

  const questionReviews = rawItems.map((item) => {
    const qId = String(item.id ?? "");
    const meta = promptMap.get(qId);
    return {
      id: qId,
      type: String(item.type ?? meta?.type ?? "mcq"),
      prompt: meta?.prompt ?? "Question prompt unavailable",
      scenario_context: meta?.scenario_context ?? null,
      max_marks: Number(item.max_marks ?? meta?.marks ?? 0),
      earned_marks: Number(item.earned_marks ?? 0),
      correct: Boolean(item.correct),
      student_answer: item.student_answer ?? null,
      feedback: typeof item.feedback === "string" ? item.feedback : null,
      rubric: meta?.rubric ?? null,
    };
  });

  return NextResponse.json({
    session: {
      id: s.id,
      student_name:
        profileRes.data?.full_name?.trim() ||
        profileRes.data?.email?.split("@")[0] ||
        "Student",
      student_email: profileRes.data?.email ?? "",
      course_title: getStandardCourseTitle(
        courseRes.data?.slug ?? "",
        courseRes.data?.title
      ),
      assessment_title: defRes.data?.title ?? "Assessment",
      assessment_type: defRes.data?.assessment_type ?? null,
      passing_percentage: Number(defRes.data?.passing_percentage) || 60,
      set_number: Number(s.set_number) || 1,
      attempt_number: Number(s.attempt_number) || 1,
      score_marks: Number(s.score_marks) || 0,
      max_marks: Number(s.max_marks) || 0,
      percentage: Number(s.percentage) || 0,
      passed: Boolean(s.passed),
      status: s.status,
      violation_count: Number(s.violation_count) || 0,
      violations: Array.isArray(s.violations) ? s.violations : [],
      admin_reviewed: Boolean(s.admin_reviewed),
      admin_notes: typeof s.admin_notes === "string" ? s.admin_notes : null,
      started_at: s.started_at,
      submitted_at: s.submitted_at ?? null,
      answers: s.answers ?? {},
      question_reviews: questionReviews,
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  let body: { score_marks?: unknown; admin_notes?: unknown };
  try {
    body = (await request.json()) as {
      score_marks?: unknown;
      admin_notes?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const sessionRes = await supabaseAdmin
    .from("assessment_sessions")
    .select("id, user_id, assessment_id, course_id, max_marks, score_marks")
    .eq("id", id)
    .maybeSingle();

  if (sessionRes.error || !sessionRes.data) {
    return NextResponse.json(
      { error: "Assessment session not found." },
      { status: 404 }
    );
  }

  const session = sessionRes.data;
  const maxMarks = Math.max(1, Number(session.max_marks) || 1);

  const requestedScore =
    body.score_marks !== undefined
      ? Number(body.score_marks)
      : Number(session.score_marks) || 0;

  if (!Number.isFinite(requestedScore) || requestedScore < 0 || requestedScore > maxMarks) {
    return NextResponse.json(
      { error: `score_marks must be a number between 0 and ${maxMarks}.` },
      { status: 400 }
    );
  }

  const defRes = await supabaseAdmin
    .from("assessment_definitions")
    .select("title, passing_percentage")
    .eq("id", session.assessment_id)
    .maybeSingle();

  const passingPct = Number(defRes.data?.passing_percentage) || 60;
  const scoreMarks = round2(requestedScore);
  const percentage = round2((scoreMarks / maxMarks) * 100);
  const passed = percentage >= passingPct;
  const adminNotes =
    typeof body.admin_notes === "string"
      ? body.admin_notes.trim().slice(0, 1500) || null
      : null;

  const updateRes = await supabaseAdmin
    .from("assessment_sessions")
    .update({
      score_marks: scoreMarks,
      percentage,
      passed,
      admin_notes: adminNotes,
      admin_reviewed: true,
    })
    .eq("id", id)
    .select(
      "id, score_marks, max_marks, percentage, passed, status, admin_reviewed, admin_notes"
    )
    .single();

  if (updateRes.error || !updateRes.data) {
    return NextResponse.json(
      { error: updateRes.error?.message || "Could not update session grade." },
      { status: 500 }
    );
  }

  const profileRes = await supabaseAdmin
    .from("profiles")
    .select("email, full_name")
    .eq("id", session.user_id)
    .maybeSingle();

  const { error: auditErr } = await supabaseAdmin
    .from("admin_audit_logs")
    .insert({
      admin_id: auth.admin.id,
      target_user_id: session.user_id,
      action: "admin_override_assessment_grade",
      details: {
        target_email: profileRes.data?.email ?? null,
        target_name: profileRes.data?.full_name ?? null,
        session_id: id,
        assessment_id: session.assessment_id,
        assessment_title: defRes.data?.title ?? null,
        previous_score_marks: Number(session.score_marks) || 0,
        new_score_marks: scoreMarks,
        max_marks: maxMarks,
        percentage,
        passed,
        admin_notes: adminNotes,
      },
    });

  return NextResponse.json({
    success: true,
    session: updateRes.data,
    message: auditErr
      ? `Grade saved (${scoreMarks}/${maxMarks}, ${percentage}%). (Audit log warning)`
      : `Grade updated to ${scoreMarks}/${maxMarks} (${percentage}%) and marked reviewed.`,
  });
}
