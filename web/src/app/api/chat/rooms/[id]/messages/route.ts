import { NextResponse, type NextRequest } from "next/server";
import { CHAT_MAX_FILE_BYTES, isUuid } from "@/lib/chat-helpers";
import {
  checkChatRoomAccess,
  enrichMessagesWithSenders,
  getAuthedChatUser,
  isAllowedChatAttachmentUrl,
  type ChatMessageDbRow,
} from "@/lib/chat-server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthedChatUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: roomId } = await context.params;
  if (!isUuid(roomId)) {
    return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  }

  const access = await checkChatRoomAccess(
    auth.adminClient,
    auth.user.id,
    auth.user.isAdmin,
    roomId
  );
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { data: rows, error: msgErr } = await auth.adminClient
    .from("chat_messages")
    .select(
      "id, room_id, sender_id, body, attachment_url, attachment_name, attachment_type, attachment_size_bytes, deleted_at, created_at"
    )
    .eq("room_id", roomId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true })
    .limit(300);

  if (msgErr) {
    return NextResponse.json(
      { error: "Could not load messages for this room." },
      { status: 500 }
    );
  }

  const messages = await enrichMessagesWithSenders(
    auth.adminClient,
    (rows ?? []) as ChatMessageDbRow[]
  );

  return NextResponse.json({ messages });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthedChatUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: roomId } = await context.params;
  if (!isUuid(roomId)) {
    return NextResponse.json({ error: "Invalid room ID." }, { status: 400 });
  }

  const access = await checkChatRoomAccess(
    auth.adminClient,
    auth.user.id,
    auth.user.isAdmin,
    roomId
  );
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  let payload: {
    body?: unknown;
    attachment_url?: unknown;
    attachment_name?: unknown;
    attachment_type?: unknown;
    attachment_size_bytes?: unknown;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const trimmedBody =
    typeof payload.body === "string" ? payload.body.trim().slice(0, 4000) : "";

  const hasAttachment =
    typeof payload.attachment_url === "string" &&
    payload.attachment_url.trim().length > 0;

  let attachmentUrl: string | null = null;
  let attachmentName: string | null = null;
  let attachmentType: "image" | "pdf" | null = null;
  let attachmentSizeBytes: number | null = null;

  if (hasAttachment) {
    const rawUrl = (payload.attachment_url as string).trim();
    if (!isAllowedChatAttachmentUrl(rawUrl)) {
      return NextResponse.json(
        { error: "Attachment URL is not from OrionCampus chat storage." },
        { status: 400 }
      );
    }

    const rawType = payload.attachment_type;
    if (rawType !== "image" && rawType !== "pdf") {
      return NextResponse.json(
        { error: "Attachment type must be 'image' or 'pdf'." },
        { status: 400 }
      );
    }

    const rawSize = Number(payload.attachment_size_bytes);
    if (
      !Number.isFinite(rawSize) ||
      rawSize <= 0 ||
      rawSize > CHAT_MAX_FILE_BYTES
    ) {
      return NextResponse.json(
        { error: "Attachment must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    attachmentUrl = rawUrl;
    attachmentName =
      typeof payload.attachment_name === "string" &&
      payload.attachment_name.trim()
        ? payload.attachment_name.trim().slice(0, 140)
        : rawType === "pdf"
          ? "document.pdf"
          : "image";
    attachmentType = rawType;
    attachmentSizeBytes = Math.round(rawSize);
  }

  if (!trimmedBody && !attachmentUrl) {
    return NextResponse.json(
      { error: "Enter a message or attach a Photo / PDF." },
      { status: 400 }
    );
  }

  const { data: inserted, error: insertErr } = await auth.adminClient
    .from("chat_messages")
    .insert({
      room_id: roomId,
      sender_id: auth.user.id,
      body: trimmedBody || null,
      attachment_url: attachmentUrl,
      attachment_name: attachmentName,
      attachment_type: attachmentType,
      attachment_size_bytes: attachmentSizeBytes,
    })
    .select(
      "id, room_id, sender_id, body, attachment_url, attachment_name, attachment_type, attachment_size_bytes, deleted_at, created_at"
    )
    .single();

  if (insertErr || !inserted) {
    return NextResponse.json(
      { error: "Could not send message." },
      { status: 500 }
    );
  }

  await auth.adminClient
    .from("chat_rooms")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", roomId);

  const [enriched] = await enrichMessagesWithSenders(auth.adminClient, [
    inserted as ChatMessageDbRow,
  ]);

  return NextResponse.json({ message: enriched }, { status: 201 });
}
