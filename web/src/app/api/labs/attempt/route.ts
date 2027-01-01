import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Lab progress saving is not configured yet on this server." },
      { status: 500 }
    );
  }

  let body: { labId?: unknown; passed?: unknown; score?: unknown };
  try {
    body = (await request.json()) as {
      labId?: unknown;
      passed?: unknown;
      score?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (
    typeof body.labId !== "string" ||
    !UUID_REGEX.test(body.labId) ||
    typeof body.passed !== "boolean" ||
    typeof body.score !== "number" ||
    !Number.isFinite(body.score)
  ) {
    return NextResponse.json(
      { error: "Please provide a valid labId, passed flag, and score." },
      { status: 400 }
    );
  }

  const submittedScore = Math.max(0, Math.min(100, Math.round(body.score)));
  const submittedPassed = body.passed;

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to save your lab score." },
      { status: 401 }
    );
  }

  try {
    const { data: labRow, error: labError } = await supabase
      .from("labs_public")
      .select("id, module_id")
      .eq("id", body.labId)
      .maybeSingle();

    if (labError) {
      return NextResponse.json(
        { error: "Could not verify the selected lab." },
        { status: 500 }
      );
    }

    if (!labRow) {
      return NextResponse.json({ error: "Lab not found." }, { status: 404 });
    }

    const { data: existing, error: existingError } = await supabase
      .from("user_lab_attempts")
      .select("id, passed, score, attempts_count")
      .eq("user_id", user.id)
      .eq("lab_id", body.labId)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json(
        { error: "Could not read your previous attempt." },
        { status: 500 }
      );
    }

    const nowIso = new Date().toISOString();
    const finalPassed = existing
      ? Boolean(existing.passed || submittedPassed)
      : submittedPassed;
    const finalScore = existing
      ? Math.max(existing.score ?? 0, submittedScore)
      : submittedScore;

    if (existing) {
      const { error: updateError } = await supabase
        .from("user_lab_attempts")
        .update({
          passed: finalPassed,
          score: finalScore,
          attempts_count: (existing.attempts_count ?? 0) + 1,
          last_attempted_at: nowIso,
        })
        .eq("id", existing.id);

      if (updateError) {
        return NextResponse.json(
          { error: "Could not save your lab attempt." },
          { status: 500 }
        );
      }
    } else {
      const { error: insertError } = await supabase
        .from("user_lab_attempts")
        .insert({
          user_id: user.id,
          lab_id: body.labId,
          passed: finalPassed,
          score: finalScore,
          attempts_count: 1,
          last_attempted_at: nowIso,
        });

      if (insertError) {
        return NextResponse.json(
          { error: "Could not save your lab attempt." },
          { status: 500 }
        );
      }
    }

    // Auto-enroll student into the lab's course (best-effort if migration 019 is applied).
    if (labRow.module_id) {
      const { data: modRow } = await supabase
        .from("modules")
        .select("course_id")
        .eq("id", labRow.module_id)
        .maybeSingle();
      if (modRow?.course_id) {
        await supabase.from("course_enrollments").upsert(
          {
            user_id: user.id,
            course_id: modRow.course_id,
            status: "enrolled",
          },
          { onConflict: "user_id,course_id", ignoreDuplicates: true }
        );
      }
    }

    await supabase
      .from("profiles")
      .update({ last_active_at: nowIso })
      .eq("id", user.id);

    return NextResponse.json({
      success: true,
      passed: finalPassed,
      score: finalScore,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while saving your attempt." },
      { status: 500 }
    );
  }
}
