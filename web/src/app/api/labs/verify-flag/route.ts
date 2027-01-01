import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Flag verification is not configured yet on this server." },
      { status: 500 }
    );
  }

  let body: { labId?: unknown; flag?: unknown };
  try {
    body = (await request.json()) as { labId?: unknown; flag?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (
    typeof body.labId !== "string" ||
    !UUID_REGEX.test(body.labId) ||
    typeof body.flag !== "string"
  ) {
    return NextResponse.json(
      { error: "Please provide a valid labId and flag." },
      { status: 400 }
    );
  }

  const trimmedFlag = body.flag.trim();
  if (!trimmedFlag) {
    return NextResponse.json(
      { passed: false, message: "Please enter a flag before submitting." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to submit and verify your flag." },
      { status: 401 }
    );
  }

  try {
    const { data: matched, error: rpcError } = await supabase.rpc(
      "verify_challenge_flag",
      {
        p_lab_id: body.labId,
        p_submitted_flag: trimmedFlag,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { error: "Could not verify the flag right now. Please try again." },
        { status: 500 }
      );
    }

    // Auto-enroll student into the lab's course (best-effort if migration 019 is applied).
    const { data: labMeta } = await supabase
      .from("labs_public")
      .select("module_id")
      .eq("id", body.labId)
      .maybeSingle();
    if (labMeta?.module_id) {
      const { data: modRow } = await supabase
        .from("modules")
        .select("course_id")
        .eq("id", labMeta.module_id)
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
      .update({ last_active_at: new Date().toISOString() })
      .eq("id", user.id);

    const passed = Boolean(matched);
    return NextResponse.json({
      passed,
      message: passed
        ? "Verified! Your flag is correct and your lab result has been saved."
        : "Not quite right. Double-check the findings in the lab and try again.",
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while verifying your flag." },
      { status: 500 }
    );
  }
}
