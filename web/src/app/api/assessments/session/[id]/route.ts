import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sanitizeQuestionsForClient,
  type ShuffledQuestionSlot,
  type StoredAssessmentQuestion,
} from "@/lib/assessment-engine";
import { finalizeAssessmentSession } from "@/lib/assessment-finalize";
import { computeCourseGradebook } from "@/lib/gradebook";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_VIOLATIONS = 5;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Assessment service is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const sessionRes = await adminClient
    .from("assessment_sessions")
    .select(
      "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, question_order, answers, grading_breakdown, score_marks, max_marks, percentage, passed, status, started_at, expires_at, submitted_at, violation_count, violations"
    )
    .eq("id", id)
    .maybeSingle();

  if (sessionRes.error || !sessionRes.data) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  const session = sessionRes.data;
  if (session.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const [defRes, retakesRes] = await Promise.all([
    adminClient
      .from("assessment_definitions")
      .select(
        "id, course_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts"
      )
      .eq("id", session.assessment_id)
      .single(),
    adminClient
      .from("retake_requests")
      .select("extra_attempts_granted")
      .eq("user_id", user.id)
      .eq("assessment_id", session.assessment_id)
      .eq("status", "approved"),
  ]);

  if (defRes.error || !defRes.data) {
    return NextResponse.json(
      { error: "Assessment definition not found." },
      { status: 404 }
    );
  }

  const extraGranted = (retakesRes.data ?? []).reduce(
    (s, r) => s + Math.max(0, Number(r.extra_attempts_granted) || 0),
    0
  );
  const allowedAttempts = (defRes.data.max_base_attempts || 3) + extraGranted;

  const order = Array.isArray(session.question_order)
    ? (session.question_order as ShuffledQuestionSlot[])
    : [];
  const savedAnswers =
    session.answers && typeof session.answers === "object" && !Array.isArray(session.answers)
      ? (session.answers as Record<string, string | number | null>)
      : {};

  // Auto-submit expired in-progress sessions immediately.
  if (
    session.status === "in_progress" &&
    new Date(session.expires_at).getTime() <= Date.now()
  ) {
    const finalized = await finalizeAssessmentSession(
      adminClient,
      {
        id: session.id,
        user_id: session.user_id,
        assessment_id: session.assessment_id,
        course_id: session.course_id,
        set_id: session.set_id,
        question_order: order,
        answers: savedAnswers,
        status: session.status,
      },
      { status: "auto_submitted" }
    );

    return NextResponse.json({
      sessionId: session.id,
      status: finalized.finalStatus,
      assessment: defRes.data,
      attemptNumber: session.attempt_number,
      allowedAttempts,
      scoreMarks: finalized.graded?.score_marks ?? 0,
      maxMarks: finalized.graded?.max_marks ?? session.max_marks,
      percentage: finalized.graded?.percentage ?? 0,
      passed: finalized.graded?.passed ?? false,
      violationCount: session.violation_count ?? 0,
      gradingBreakdown: finalized.graded?.grading_breakdown ?? {},
      gradebook: finalized.gradebook,
      certificateCode: finalized.certificateCode,
      certificateIssued: finalized.certificateIssued,
    });
  }

  if (session.status === "in_progress") {
    const setRes = await adminClient
      .from("assessment_sets")
      .select("questions")
      .eq("id", session.set_id)
      .single();

    if (setRes.error || !setRes.data) {
      return NextResponse.json(
        { error: "Could not load session questions." },
        { status: 500 }
      );
    }

    const questions = Array.isArray(setRes.data.questions)
      ? (setRes.data.questions as StoredAssessmentQuestion[])
      : [];

    return NextResponse.json({
      sessionId: session.id,
      status: "in_progress",
      assessment: defRes.data,
      expiresAt: session.expires_at,
      attemptNumber: session.attempt_number,
      allowedAttempts,
      answers: savedAnswers,
      violationCount: session.violation_count ?? 0,
      questions: sanitizeQuestionsForClient(questions, order),
    });
  }

  // Closed session result view.
  const [gradebook, certRes] = await Promise.all([
    computeCourseGradebook(adminClient, user.id, session.course_id),
    adminClient
      .from("certificates")
      .select("certificate_code")
      .eq("user_id", user.id)
      .eq("course_id", session.course_id)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    sessionId: session.id,
    status: session.status,
    assessment: defRes.data,
    attemptNumber: session.attempt_number,
    allowedAttempts,
    scoreMarks: Number(session.score_marks) || 0,
    maxMarks: Number(session.max_marks) || defRes.data.max_marks,
    percentage: Number(session.percentage) || 0,
    passed: Boolean(session.passed),
    submittedAt: session.submitted_at,
    violationCount: session.violation_count ?? 0,
    gradingBreakdown: session.grading_breakdown ?? {},
    gradebook,
    certificateCode: certRes.data?.certificate_code ?? null,
    certificateIssued: false,
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Assessment service is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  let body: {
    answers?: unknown;
    violation?: { type?: unknown; detail?: unknown };
  };
  try {
    body = (await request.json()) as {
      answers?: unknown;
      violation?: { type?: unknown; detail?: unknown };
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const sessionRes = await adminClient
    .from("assessment_sessions")
    .select(
      "id, user_id, assessment_id, course_id, set_id, question_order, answers, status, expires_at, violation_count, violations"
    )
    .eq("id", id)
    .maybeSingle();

  if (sessionRes.error || !sessionRes.data) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  const session = sessionRes.data;
  if (session.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (session.status !== "in_progress") {
    return NextResponse.json({
      autoSubmitted: true,
      reason: "ALREADY_CLOSED",
      status: session.status,
      violationCount: session.violation_count ?? 0,
    });
  }

  const order = Array.isArray(session.question_order)
    ? (session.question_order as ShuffledQuestionSlot[])
    : [];
  const validIds = new Set(order.map((slot) => slot.id));
  const currentAnswers =
    session.answers && typeof session.answers === "object" && !Array.isArray(session.answers)
      ? ({ ...(session.answers as Record<string, string | number | null>) })
      : {};

  if (
    body.answers &&
    typeof body.answers === "object" &&
    !Array.isArray(body.answers)
  ) {
    for (const [qId, val] of Object.entries(
      body.answers as Record<string, unknown>
    )) {
      if (!validIds.has(qId)) continue;
      if (typeof val === "number" && Number.isFinite(val)) {
        currentAnswers[qId] = val;
      } else if (typeof val === "string") {
        currentAnswers[qId] = val.slice(0, 6000);
      } else if (val === null) {
        currentAnswers[qId] = null;
      }
    }
  }

  // If expired, auto-submit immediately.
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    const finalized = await finalizeAssessmentSession(
      adminClient,
      {
        id: session.id,
        user_id: session.user_id,
        assessment_id: session.assessment_id,
        course_id: session.course_id,
        set_id: session.set_id,
        question_order: order,
        answers: currentAnswers,
        status: session.status,
      },
      { status: "auto_submitted", overrideAnswers: currentAnswers }
    );
    return NextResponse.json({
      autoSubmitted: true,
      reason: "TIME_EXPIRED",
      status: finalized.finalStatus,
      violationCount: session.violation_count ?? 0,
    });
  }

  const currentViolations = Array.isArray(session.violations)
    ? [...(session.violations as Array<{ type: string; timestamp: string; detail?: string }>)]
    : [];
  let nextViolationCount = Number(session.violation_count) || 0;

  if (
    body.violation &&
    typeof body.violation === "object" &&
    typeof body.violation.type === "string"
  ) {
    const cleanType = body.violation.type.trim().slice(0, 64);
    const cleanDetail =
      typeof body.violation.detail === "string"
        ? body.violation.detail.trim().slice(0, 240)
        : undefined;
    currentViolations.push({
      type: cleanType || "proctoring_violation",
      timestamp: new Date().toISOString(),
      detail: cleanDetail,
    });
    nextViolationCount += 1;
  }

  const updateRes = await adminClient
    .from("assessment_sessions")
    .update({
      answers: currentAnswers,
      violations: currentViolations,
      violation_count: nextViolationCount,
    })
    .eq("id", session.id)
    .eq("status", "in_progress");

  if (updateRes.error) {
    return NextResponse.json(
      { error: "Could not save session update." },
      { status: 500 }
    );
  }

  if (nextViolationCount >= MAX_VIOLATIONS) {
    await finalizeAssessmentSession(
      adminClient,
      {
        id: session.id,
        user_id: session.user_id,
        assessment_id: session.assessment_id,
        course_id: session.course_id,
        set_id: session.set_id,
        question_order: order,
        answers: currentAnswers,
        status: "in_progress",
      },
      { status: "flagged", overrideAnswers: currentAnswers }
    );

    return NextResponse.json({
      autoSubmitted: true,
      reason: "MAX_VIOLATIONS",
      status: "flagged",
      violationCount: nextViolationCount,
    });
  }

  return NextResponse.json({
    autoSubmitted: false,
    violationCount: nextViolationCount,
    savedAt: new Date().toISOString(),
  });
}
