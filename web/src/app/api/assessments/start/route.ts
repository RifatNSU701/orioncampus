import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildShuffledQuestionOrder,
  pickUnseenRandomSet,
  sanitizeQuestionsForClient,
  type ShuffledQuestionSlot,
  type StoredAssessmentQuestion,
} from "@/lib/assessment-engine";
import { finalizeAssessmentSession } from "@/lib/assessment-finalize";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Assessment engine is not configured on this server." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to start this assessment." },
      { status: 401 }
    );
  }

  let body: { assessment_id?: unknown };
  try {
    body = (await request.json()) as { assessment_id?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const assessmentId =
    typeof body.assessment_id === "string" ? body.assessment_id.trim() : "";
  if (!UUID_REGEX.test(assessmentId)) {
    return NextResponse.json(
      { error: "Please provide a valid assessment_id." },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();

  try {
    const defRes = await adminClient
      .from("assessment_definitions")
      .select(
        "id, course_id, module_id, lab_id, exam_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts"
      )
      .eq("id", assessmentId)
      .maybeSingle();

    if (defRes.error || !defRes.data) {
      return NextResponse.json(
        { error: "Assessment definition not found." },
        { status: 404 }
      );
    }

    const def = defRes.data;

    // Load all existing sessions + approved retake requests for quota and resume checks.
    const [existingSessionsRes, retakesRes] = await Promise.all([
      adminClient
        .from("assessment_sessions")
        .select(
          "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, question_order, answers, status, expires_at, violation_count"
        )
        .eq("user_id", user.id)
        .eq("assessment_id", def.id)
        .order("attempt_number", { ascending: false }),
      adminClient
        .from("retake_requests")
        .select("extra_attempts_granted")
        .eq("user_id", user.id)
        .eq("assessment_id", def.id)
        .eq("status", "approved"),
    ]);

    if (existingSessionsRes.error) {
      return NextResponse.json(
        { error: "Could not check existing assessment attempts." },
        { status: 500 }
      );
    }

    const extraGranted = (retakesRes.data ?? []).reduce(
      (sum, row) => sum + Math.max(0, Number(row.extra_attempts_granted) || 0),
      0
    );
    const allowedAttempts = (def.max_base_attempts || 3) + extraGranted;

    const priorSessions = existingSessionsRes.data ?? [];
    const activeSession = priorSessions.find((s) => s.status === "in_progress");

    if (activeSession) {
      const expiresMs = new Date(activeSession.expires_at).getTime();
      if (expiresMs > Date.now()) {
        // Resume active session without resetting the server timer.
        const setRes = await adminClient
          .from("assessment_sets")
          .select("questions")
          .eq("id", activeSession.set_id)
          .single();

        if (setRes.error || !setRes.data) {
          return NextResponse.json(
            { error: "Could not load active assessment questions." },
            { status: 500 }
          );
        }

        const questions = Array.isArray(setRes.data.questions)
          ? (setRes.data.questions as StoredAssessmentQuestion[])
          : [];
        const order = Array.isArray(activeSession.question_order)
          ? (activeSession.question_order as ShuffledQuestionSlot[])
          : [];

        return NextResponse.json({
          resumed: true,
          sessionId: activeSession.id,
          assessment: def,
          expiresAt: activeSession.expires_at,
          attemptNumber: activeSession.attempt_number,
          allowedAttempts,
          answers: activeSession.answers ?? {},
          violationCount: activeSession.violation_count ?? 0,
          questions: sanitizeQuestionsForClient(questions, order),
        });
      }

      // Expired in-progress session: auto-grade & close as auto_submitted before checking quota.
      await finalizeAssessmentSession(
        adminClient,
        {
          id: activeSession.id,
          user_id: activeSession.user_id,
          assessment_id: activeSession.assessment_id,
          course_id: activeSession.course_id,
          set_id: activeSession.set_id,
          question_order: Array.isArray(activeSession.question_order)
            ? (activeSession.question_order as ShuffledQuestionSlot[])
            : [],
          answers:
            activeSession.answers && typeof activeSession.answers === "object"
              ? (activeSession.answers as Record<string, string | number | null>)
              : {},
          status: activeSession.status,
        },
        { status: "auto_submitted" }
      );
    }

    // Prerequisites for Course Final Exam: mandatory course evaluation + >= 80% module completion.
    if (def.assessment_type === "course_final") {
      const [evalRes, modRes] = await Promise.all([
        adminClient
          .from("course_evaluations")
          .select("id")
          .eq("user_id", user.id)
          .eq("course_id", def.course_id)
          .maybeSingle(),
        adminClient
          .from("modules")
          .select("id")
          .eq("course_id", def.course_id),
      ]);

      if (evalRes.error || !evalRes.data) {
        return NextResponse.json(
          {
            error:
              "Please complete the mandatory Course Evaluation before starting this Course Final Exam.",
            code: "EVALUATION_REQUIRED",
          },
          { status: 403 }
        );
      }

      const modIds = (modRes.data ?? []).map((m) => m.id);
      if (modIds.length > 0) {
        const [lessonsRes, progressRes] = await Promise.all([
          adminClient
            .from("lessons")
            .select("id, module_id")
            .in("module_id", modIds),
          adminClient
            .from("user_lesson_progress")
            .select("lesson_id")
            .eq("user_id", user.id),
        ]);

        const doneSet = new Set(
          (progressRes.data ?? []).map((r) => r.lesson_id)
        );
        const lessonsByMod = new Map<string, string[]>();
        for (const l of lessonsRes.data ?? []) {
          const list = lessonsByMod.get(l.module_id) ?? [];
          list.push(l.id);
          lessonsByMod.set(l.module_id, list);
        }

        let completedMods = 0;
        for (const modId of modIds) {
          const ls = lessonsByMod.get(modId) ?? [];
          if (ls.length > 0 && ls.every((lid) => doneSet.has(lid))) {
            completedMods += 1;
          }
        }
        const requiredMods = Math.ceil(modIds.length * 0.8);
        if (completedMods < requiredMods) {
          return NextResponse.json(
            {
              error: `Complete at least 80% of course modules (${completedMods}/${requiredMods} required) before starting the Course Final Exam.`,
              code: "MODULES_INCOMPLETE",
            },
            { status: 403 }
          );
        }
      }
    }

    // Attempt quota check.
    const usedAttempts = priorSessions.length;
    if (usedAttempts >= allowedAttempts) {
      return NextResponse.json(
        {
          error:
            "You have used all allowed attempts for this assessment. Submit a retake request to continue.",
          code: "RETAKES_EXHAUSTED",
          usedAttempts,
          allowedAttempts,
        },
        { status: 403 }
      );
    }

    // Select an unseen random set + shuffle questions & MCQ options via crypto.randomInt.
    const { setId, setNumber, questions } = await pickUnseenRandomSet(
      adminClient,
      user.id,
      def.id
    );
    const questionOrder = buildShuffledQuestionOrder(questions);
    const attemptNumber = usedAttempts + 1;
    const nowMs = Date.now();
    const expiresAt = new Date(
      nowMs + def.duration_minutes * 60_000
    ).toISOString();

    const insertRes = await adminClient
      .from("assessment_sessions")
      .insert({
        user_id: user.id,
        assessment_id: def.id,
        course_id: def.course_id,
        set_id: setId,
        set_number: setNumber,
        attempt_number: attemptNumber,
        question_order: questionOrder,
        answers: {},
        grading_breakdown: {},
        score_marks: 0,
        max_marks: def.max_marks,
        percentage: 0,
        passed: false,
        status: "in_progress",
        started_at: new Date(nowMs).toISOString(),
        expires_at: expiresAt,
        violation_count: 0,
        violations: [],
      })
      .select("id")
      .single();

    if (insertRes.error || !insertRes.data) {
      return NextResponse.json(
        {
          error:
            insertRes.error?.message || "Could not create assessment session.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      resumed: false,
      sessionId: insertRes.data.id,
      assessment: def,
      expiresAt,
      attemptNumber,
      allowedAttempts,
      answers: {},
      violationCount: 0,
      questions: sanitizeQuestionsForClient(questions, questionOrder),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not start assessment session.",
      },
      { status: 500 }
    );
  }
}
