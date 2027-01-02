import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/chat-helpers";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: messageId } = await context.params;
  if (!isUuid(messageId)) {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const { data: existing, error: fetchErr } = await adminClient
    .from("chat_messages")
    .select("id, room_id, sender_id, deleted_at, body, attachment_name")
    .eq("id", messageId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  if (existing.deleted_at) {
    return NextResponse.json({
      success: true,
      id: existing.id,
      room_id: existing.room_id,
    });
  }

  const { error: updErr } = await adminClient
    .from("chat_messages")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", messageId);

  if (updErr) {
    return NextResponse.json(
      { error: "Could not delete message." },
      { status: 500 }
    );
  }

  await adminClient.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: existing.sender_id,
    action: "admin_delete_chat_message",
    details: {
      message_id: existing.id,
      room_id: existing.room_id,
      snippet: (existing.body || existing.attachment_name || "").slice(0, 120),
    },
  });

  return NextResponse.json({
    success: true,
    id: existing.id,
    room_id: existing.room_id,
  });
}
