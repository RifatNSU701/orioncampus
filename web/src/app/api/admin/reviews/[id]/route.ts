import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_STATUSES = new Set(["open", "reviewed", "resolved"]);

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
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const updates: { admin_status?: string; admin_note?: string | null } = {};
  const rawStatus =
    typeof body.admin_status === "string"
      ? body.admin_status
      : typeof body.status === "string"
        ? body.status
        : undefined;

  if (rawStatus !== undefined) {
    const cleaned = rawStatus.trim().toLowerCase();
    if (!ALLOWED_STATUSES.has(cleaned)) {
      return NextResponse.json(
        { error: "Status must be open, reviewed, or resolved." },
        { status: 400 }
      );
    }
    updates.admin_status = cleaned;
  }

  const hasNote = "admin_note" in body || "admin_notes" in body;
  if (hasNote) {
    const rawNote = "admin_note" in body ? body.admin_note : body.admin_notes;
    if (rawNote === null || rawNote === "") {
      updates.admin_note = null;
    } else if (typeof rawNote === "string") {
      updates.admin_note = rawNote.trim().slice(0, 1500) || null;
    } else {
      return NextResponse.json(
        { error: "Admin note must be text." },
        { status: 400 }
      );
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "Provide status or admin_note to update." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: updated, error } = await supabaseAdmin
    .from("course_reviews")
    .update(updates)
    .eq("id", id)
    .select("id, user_id, feedback_type, admin_status, admin_note, updated_at")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Could not update review record." },
      { status: error?.code === "PGRST116" ? 404 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: updated.user_id,
    action: "admin_update_review",
    details: {
      review_id: updated.id,
      feedback_type: updated.feedback_type,
      admin_status: updated.admin_status,
      reason: `Set ${updated.feedback_type} status to ${updated.admin_status}`,
    },
  });

  return NextResponse.json({ success: true, review: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();
  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from("course_reviews")
    .select("id, user_id, feedback_type, title")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json(
      { error: "Review or complaint not found." },
      { status: 404 }
    );
  }

  const { error: delErr } = await supabaseAdmin
    .from("course_reviews")
    .delete()
    .eq("id", id);

  if (delErr) {
    return NextResponse.json(
      { error: delErr.message || "Could not delete record." },
      { status: 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: existing.user_id,
    action: "admin_delete_review",
    details: {
      review_id: existing.id,
      feedback_type: existing.feedback_type,
      title: existing.title,
      reason: `Deleted ${existing.feedback_type}${existing.title ? `: ${existing.title}` : ""}`,
    },
  });

  return NextResponse.json({ success: true });
}
