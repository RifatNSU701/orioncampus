import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ShuffledQuestionSlot } from "@/lib/assessment-engine";
import { finalizeAssessmentSession } from "@/lib/assessment-finalize";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NETWORK_GRACE_MS = 10_000;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Assessment grading service is not configured." },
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

  let body: { answers?: unknown } = {};
  try {
    const raw = await request.text();
    if (raw.trim().length > 0) {
      body = JSON.parse(raw) as { answers?: unknown };
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const sessionRes = await adminClient
    .from("assessment_sessions")
    .select(
      "id, user_id, assessment_id, course_id, set_id, question_order, answers, status, expires_at, violation_count"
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
    return NextResponse.json(
      {
        error: "This assessment session has already been submitted or closed.",
        status: session.status,
      },
      { status: 409 }
    );
  }

  const order = Array.isArray(session.question_order)
    ? (session.question_order as ShuffledQuestionSlot[])
    : [];
  const validIds = new Set(order.map((s) => s.id));
  const mergedAnswers: Record<string, string | number | null> =
    session.answers && typeof session.answers === "object" && !Array.isArray(session.answers)
      ? { ...(session.answers as Record<string, string | number | null>) }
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
        mergedAnswers[qId] = val;
      } else if (typeof val === "string") {
        mergedAnswers[qId] = val.slice(0, 6000);
      } else if (val === null) {
        mergedAnswers[qId] = null;
      }
    }
  }

  const expiresMs = new Date(session.expires_at).getTime();
  const timedOut = Date.now() > expiresMs + NETWORK_GRACE_MS;
  const finalStatus = timedOut ? "auto_submitted" : "submitted";

  try {
    const finalized = await finalizeAssessmentSession(
      adminClient,
      {
        id: session.id,
        user_id: session.user_id,
        assessment_id: session.assessment_id,
        course_id: session.course_id,
        set_id: session.set_id,
        question_order: order,
        answers: mergedAnswers,
        status: session.status,
      },
      {
        status: finalStatus,
        overrideAnswers: mergedAnswers,
      }
    );

    if (finalized.alreadyClosed) {
      return NextResponse.json(
        { error: "This assessment session was already finalized." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      sessionId: session.id,
      status: finalized.finalStatus,
      scoreMarks: finalized.graded?.score_marks ?? 0,
      maxMarks: finalized.graded?.max_marks ?? 0,
      percentage: finalized.graded?.percentage ?? 0,
      passed: finalized.graded?.passed ?? false,
      gradingBreakdown: finalized.graded?.grading_breakdown ?? {},
      gradebook: finalized.gradebook,
      certificateIssued: finalized.certificateIssued,
      certificateCode: finalized.certificateCode,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not submit assessment session.",
      },
      { status: 500 }
    );
  }
}
