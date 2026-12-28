import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

type AdminAction =
  | "suspend"
  | "activate"
  | "reset_progress"
  | "mark_completed"
  | "revoke_completed"
  | "delete_user";

const ALLOWED_ACTIONS = new Set<AdminAction>([
  "suspend",
  "activate",
  "reset_progress",
  "mark_completed",
  "revoke_completed",
  "delete_user",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  let body: { action?: unknown; reason?: unknown };
  try {
    body = (await request.json()) as { action?: unknown; reason?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (
    typeof body.action !== "string" ||
    !ALLOWED_ACTIONS.has(body.action as AdminAction)
  ) {
    return NextResponse.json(
      { error: "Unsupported action requested." },
      { status: 400 }
    );
  }

  const action = body.action as AdminAction;
  const reason =
    typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

  if (
    id === auth.admin.id &&
    (action === "suspend" || action === "delete_user")
  ) {
    return NextResponse.json(
      {
        error:
          action === "suspend"
            ? "You cannot suspend your own administrator account."
            : "You cannot delete your own administrator account.",
      },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();

  const { data: targetProfile, error: lookupError } = await supabaseAdmin
    .from("profiles")
    .select("id, email, full_name, status")
    .eq("id", id)
    .maybeSingle();

  if (lookupError) {
    return NextResponse.json(
      { error: "Could not look up the selected user." },
      { status: 500 }
    );
  }

  if (!targetProfile) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const auditDetails: Record<string, unknown> = {
    target_email: targetProfile.email,
    target_name: targetProfile.full_name,
  };
  if (reason) {
    auditDetails.reason = reason;
  }

  try {
    if (action === "suspend") {
      const { error: profileUpdateError } = await supabaseAdmin
        .from("profiles")
        .update({ status: "suspended" })
        .eq("id", id);

      if (profileUpdateError) {
        return NextResponse.json(
          { error: "Could not update user status." },
          { status: 500 }
        );
      }

      const { error: banError } = await supabaseAdmin.auth.admin.updateUserById(
        id,
        { ban_duration: "876000h" }
      );

      if (banError) {
        await supabaseAdmin
          .from("profiles")
          .update({ status: targetProfile.status })
          .eq("id", id);
        return NextResponse.json(
          { error: "Could not suspend user login access." },
          { status: 500 }
        );
      }
    } else if (action === "activate") {
      const { error: profileUpdateError } = await supabaseAdmin
        .from("profiles")
        .update({ status: "active" })
        .eq("id", id);

      if (profileUpdateError) {
        return NextResponse.json(
          { error: "Could not update user status." },
          { status: 500 }
        );
      }

      const { error: unbanError } =
        await supabaseAdmin.auth.admin.updateUserById(id, {
          ban_duration: "none",
        });

      if (unbanError) {
        await supabaseAdmin
          .from("profiles")
          .update({ status: targetProfile.status })
          .eq("id", id);
        return NextResponse.json(
          { error: "Could not restore user login access." },
          { status: 500 }
        );
      }
    } else if (action === "reset_progress") {
      const [lessonDel, labDel, topicDel, profileUpdate] = await Promise.all([
        supabaseAdmin.from("user_lesson_progress").delete().eq("user_id", id),
        supabaseAdmin.from("user_lab_attempts").delete().eq("user_id", id),
        supabaseAdmin.from("topic_reads").delete().eq("user_id", id),
        supabaseAdmin
          .from("profiles")
          .update({ course_completed_at: null })
          .eq("id", id),
      ]);

      if (
        lessonDel.error ||
        labDel.error ||
        topicDel.error ||
        profileUpdate.error
      ) {
        return NextResponse.json(
          { error: "Could not reset all progress records for this user." },
          { status: 500 }
        );
      }
    } else if (action === "mark_completed") {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ course_completed_at: new Date().toISOString() })
        .eq("id", id);

      if (error) {
        return NextResponse.json(
          { error: "Could not mark this course as completed." },
          { status: 500 }
        );
      }
    } else if (action === "revoke_completed") {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ course_completed_at: null })
        .eq("id", id);

      if (error) {
        return NextResponse.json(
          { error: "Could not revoke course completion." },
          { status: 500 }
        );
      }
    } else if (action === "delete_user") {
      const { error: deleteError } =
        await supabaseAdmin.auth.admin.deleteUser(id);

      if (deleteError) {
        return NextResponse.json(
          { error: "Could not delete this user account." },
          { status: 500 }
        );
      }

      auditDetails.deleted_user_id = id;
    }

    const { error: auditError } = await supabaseAdmin
      .from("admin_audit_logs")
      .insert({
        admin_id: auth.admin.id,
        target_user_id: action === "delete_user" ? null : id,
        action,
        details: auditDetails,
      });

    if (auditError) {
      return NextResponse.json({
        success: true,
        warning: "Action succeeded, but the audit log could not be recorded.",
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while running this action." },
      { status: 500 }
    );
  }
}
