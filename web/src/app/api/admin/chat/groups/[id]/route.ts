import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/chat-helpers";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: roomId } = await context.params;
  if (!isUuid(roomId)) {
    return NextResponse.json({ error: "Invalid group ID." }, { status: 400 });
  }

  let body: {
    title?: unknown;
    description?: unknown;
    member_ids?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const { data: existing, error: existErr } = await adminClient
    .from("chat_rooms")
    .select("id, room_type, title, description")
    .eq("id", roomId)
    .maybeSingle();

  if (existErr || !existing) {
    return NextResponse.json({ error: "Group not found." }, { status: 404 });
  }
  if (existing.room_type !== "admin_custom_group") {
    return NextResponse.json(
      { error: "Only custom admin groups can be edited here." },
      { status: 400 }
    );
  }

  const nextTitle =
    typeof body.title === "string"
      ? body.title.trim().slice(0, 120)
      : existing.title;
  const nextDescription =
    body.description === undefined
      ? existing.description
      : typeof body.description === "string"
        ? body.description.trim().slice(0, 500) || null
        : null;

  if (nextTitle.length < 2) {
    return NextResponse.json(
      { error: "Group title must be at least 2 characters." },
      { status: 400 }
    );
  }

  const { error: updErr } = await adminClient
    .from("chat_rooms")
    .update({
      title: nextTitle,
      description: nextDescription,
      updated_at: new Date().toISOString(),
    })
    .eq("id", roomId);

  if (updErr) {
    return NextResponse.json(
      { error: "Could not update group details." },
      { status: 500 }
    );
  }

  let updatedMemberCount: number | null = null;
  let nextMemberIds: string[] | undefined;

  if (Array.isArray(body.member_ids)) {
    nextMemberIds = Array.from(
      new Set(
        body.member_ids
          .filter((id): id is string => typeof id === "string" && isUuid(id))
          .map((id) => id.trim())
      )
    ).filter((id) => id !== auth.admin.id);

    // Replace non-admin members while keeping the admin in the room.
    const { data: currentMembers } = await adminClient
      .from("chat_room_members")
      .select("user_id, role")
      .eq("room_id", roomId);

    const adminIds = new Set<string>([auth.admin.id]);
    for (const m of currentMembers ?? []) {
      if (m.role === "admin") adminIds.add(m.user_id);
    }

    const toRemove = (currentMembers ?? [])
      .filter((m) => !adminIds.has(m.user_id) && !nextMemberIds!.includes(m.user_id))
      .map((m) => m.user_id);

    if (toRemove.length > 0) {
      await adminClient
        .from("chat_room_members")
        .delete()
        .eq("room_id", roomId)
        .in("user_id", toRemove);
    }

    const upsertRows = [
      { room_id: roomId, user_id: auth.admin.id, role: "admin" as const },
      ...nextMemberIds.map((uid) => ({
        room_id: roomId,
        user_id: uid,
        role: "member" as const,
      })),
    ];

    const { error: memErr } = await adminClient
      .from("chat_room_members")
      .upsert(upsertRows, { onConflict: "room_id,user_id" });

    if (memErr) {
      return NextResponse.json(
        { error: "Group details updated, but member list sync failed." },
        { status: 500 }
      );
    }

    updatedMemberCount = nextMemberIds.length + adminIds.size;
  }

  await adminClient.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "admin_update_chat_group",
    details: {
      room_id: roomId,
      title: nextTitle,
      member_count: updatedMemberCount,
      updated_members: Boolean(nextMemberIds),
    },
  });

  return NextResponse.json({
    success: true,
    group: {
      id: roomId,
      title: nextTitle,
      description: nextDescription,
      memberIds: nextMemberIds,
      memberCount: updatedMemberCount,
    },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: roomId } = await context.params;
  if (!isUuid(roomId)) {
    return NextResponse.json({ error: "Invalid group ID." }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const { data: existing, error: existErr } = await adminClient
    .from("chat_rooms")
    .select("id, room_type, title")
    .eq("id", roomId)
    .maybeSingle();

  if (existErr || !existing) {
    return NextResponse.json({ error: "Group not found." }, { status: 404 });
  }

  if (existing.room_type !== "admin_custom_group") {
    return NextResponse.json(
      { error: "Official course broadcast rooms cannot be deleted." },
      { status: 400 }
    );
  }

  const { error: delErr } = await adminClient
    .from("chat_rooms")
    .delete()
    .eq("id", roomId);

  if (delErr) {
    return NextResponse.json(
      { error: "Could not delete custom group." },
      { status: 500 }
    );
  }

  await adminClient.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "admin_delete_chat_group",
    details: {
      room_id: roomId,
      title: existing.title,
    },
  });

  return NextResponse.json({ success: true });
}
