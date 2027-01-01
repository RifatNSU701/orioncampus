import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { loadStudentRetakeRequests } from "@/lib/assessment-queries";
import { computeAllowedAttempts, type RetakeRequest } from "@/lib/gradebook";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to view your retake requests." },
      { status: 401 }
    );
  }

  try {
    const data = await loadStudentRetakeRequests(supabase, user.id);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load retake requests.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to request an extra retake." },
      { status: 401 }
    );
  }

  let body: { assessment_id?: unknown; reason?: unknown };
  try {
    body = (await request.json()) as {
      assessment_id?: unknown;
      reason?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const assessmentId =
    typeof body.assessment_id === "string" ? body.assessment_id.trim() : "";
  const reason =
    typeof body.reason === "string" ? body.reason.trim().slice(0, 1500) : "";

  if (!UUID_REGEX.test(assessmentId)) {
    return NextResponse.json(
      { error: "Please provide a valid assessment_id." },
      { status: 400 }
    );
  }

  if (!reason) {
    return NextResponse.json(
      { error: "Please explain why you need an additional retake attempt." },
      { status: 400 }
    );
  }

  try {
    const defRes = await supabase
      .from("assessment_definitions")
      .select("id, course_id, title, max_base_attempts")
      .eq("id", assessmentId)
      .maybeSingle();

    if (defRes.error) {
      if (
        defRes.error.code === "42P01" ||
        defRes.error.message.includes("assessment_definitions")
      ) {
        return NextResponse.json(
          {
            error:
              "Assessment tables are not ready yet. Run supabase/migrations/020_weighted_assessment_system.sql in Supabase.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: defRes.error.message || "Could not verify assessment." },
        { status: 500 }
      );
    }

    if (!defRes.data) {
      return NextResponse.json(
        { error: "Assessment definition not found." },
        { status: 404 }
      );
    }

    const def = defRes.data;

    const [sessionsRes, retakesRes] = await Promise.all([
      supabase
        .from("assessment_sessions")
        .select("id")
        .eq("user_id", user.id)
        .eq("assessment_id", def.id),
      supabase
        .from("retake_requests")
        .select("id, status, extra_attempts_granted")
        .eq("user_id", user.id)
        .eq("assessment_id", def.id),
    ]);

    if (sessionsRes.error || retakesRes.error) {
      return NextResponse.json(
        { error: "Could not check your attempt quota right now." },
        { status: 500 }
      );
    }

    const existingRequests = (retakesRes.data ?? []) as Array<
      Pick<RetakeRequest, "id" | "status" | "extra_attempts_granted">
    >;

    if (existingRequests.some((r) => r.status === "pending")) {
      return NextResponse.json(
        {
          error:
            "You already have a pending retake request for this assessment.",
          code: "REQUEST_ALREADY_PENDING",
        },
        { status: 409 }
      );
    }

    const { allowedAttempts } = computeAllowedAttempts(
      Number(def.max_base_attempts) || 3,
      existingRequests
    );
    const usedAttempts = (sessionsRes.data ?? []).length;

    if (usedAttempts < allowedAttempts) {
      const remaining = allowedAttempts - usedAttempts;
      return NextResponse.json(
        {
          error: `You still have ${remaining} attempt${remaining === 1 ? "" : "s"} remaining (${usedAttempts} / ${allowedAttempts} used). Extra retake requests open after all allowed attempts are exhausted.`,
          code: "ATTEMPTS_REMAINING",
          usedAttempts,
          allowedAttempts,
        },
        { status: 400 }
      );
    }

    const insertRes = await supabase
      .from("retake_requests")
      .insert({
        user_id: user.id,
        assessment_id: def.id,
        course_id: def.course_id,
        reason,
        status: "pending",
        extra_attempts_granted: 0,
      })
      .select(
        "id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, created_at, reviewed_at"
      )
      .single();

    if (insertRes.error || !insertRes.data) {
      return NextResponse.json(
        {
          error:
            insertRes.error?.message || "Could not submit retake request.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        request: {
          id: insertRes.data.id,
          status: insertRes.data.status,
          reason: insertRes.data.reason,
          extraAttemptsGranted: Number(insertRes.data.extra_attempts_granted) || 0,
          adminNote: insertRes.data.admin_note ?? null,
          createdAt: insertRes.data.created_at,
          reviewedAt: insertRes.data.reviewed_at ?? null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not submit retake request.",
      },
      { status: 500 }
    );
  }
}
