import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    return NextResponse.json(
      { error: "Invalid retake request ID." },
      { status: 400 }
    );
  }

  let body: {
    action?: unknown;
    extra_attempts?: unknown;
    admin_note?: unknown;
  };
  try {
    body = (await request.json()) as {
      action?: unknown;
      extra_attempts?: unknown;
      admin_note?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const action =
    body.action === "approve" || body.action === "reject" ? body.action : null;
  if (!action) {
    return NextResponse.json(
      { error: "Action must be either 'approve' or 'reject'." },
      { status: 400 }
    );
  }

  let extraAttemptsGranted = 0;
  if (action === "approve") {
    const parsed = Number(body.extra_attempts ?? 1);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return NextResponse.json(
        { error: "extra_attempts must be an integer between 1 and 5." },
        { status: 400 }
      );
    }
    extraAttemptsGranted = parsed;
  }

  const adminNote =
    typeof body.admin_note === "string" && body.admin_note.trim().length > 0
      ? body.admin_note.trim().slice(0, 1000)
      : null;

  const supabaseAdmin = createAdminClient();

  const existingRes = await supabaseAdmin
    .from("retake_requests")
    .select("id, user_id, assessment_id, course_id, status")
    .eq("id", id)
    .maybeSingle();

  if (existingRes.error || !existingRes.data) {
    return NextResponse.json(
      { error: "Retake request not found." },
      { status: 404 }
    );
  }

  const newStatus = action === "approve" ? "approved" : "rejected";
  const nowIso = new Date().toISOString();

  const updateRes = await supabaseAdmin
    .from("retake_requests")
    .update({
      status: newStatus,
      extra_attempts_granted: extraAttemptsGranted,
      admin_note: adminNote,
      reviewed_by: auth.admin.id,
      reviewed_at: nowIso,
    })
    .eq("id", id)
    .select(
      "id, user_id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, reviewed_by, reviewed_at, created_at"
    )
    .single();

  if (updateRes.error || !updateRes.data) {
    return NextResponse.json(
      {
        error:
          updateRes.error?.message || "Could not update retake request status.",
      },
      { status: 500 }
    );
  }

  const [profileRes, defRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .eq("id", existingRes.data.user_id)
      .maybeSingle(),
    supabaseAdmin
      .from("assessment_definitions")
      .select("title, slug")
      .eq("id", existingRes.data.assessment_id)
      .maybeSingle(),
  ]);

  const { error: auditErr } = await supabaseAdmin
    .from("admin_audit_logs")
    .insert({
      admin_id: auth.admin.id,
      target_user_id: existingRes.data.user_id,
      action:
        action === "approve"
          ? "admin_retake_approved"
          : "admin_retake_rejected",
      details: {
        target_email: profileRes.data?.email ?? null,
        target_name: profileRes.data?.full_name ?? null,
        retake_request_id: id,
        assessment_id: existingRes.data.assessment_id,
        assessment_title: defRes.data?.title ?? null,
        extra_attempts_granted: extraAttemptsGranted,
        admin_note: adminNote,
      },
    });

  const msg =
    action === "approve"
      ? `Approved +${extraAttemptsGranted} extra attempt${extraAttemptsGranted === 1 ? "" : "s"}.`
      : "Retake request rejected.";

  return NextResponse.json({
    success: true,
    request: updateRes.data,
    message: auditErr ? `${msg} (Audit log warning)` : msg,
  });
}
