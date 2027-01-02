import { NextResponse, type NextRequest } from "next/server";
import {
  CHAT_ALLOWED_MIME_TYPES,
  CHAT_MAX_FILE_BYTES,
  isUuid,
  sanitizeAttachmentFilename,
} from "@/lib/chat-helpers";
import { checkChatRoomAccess, getAuthedChatUser } from "@/lib/chat-server";

export async function POST(request: NextRequest) {
  const auth = await getAuthedChatUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const rawRoomId = formData.get("room_id");
  const roomId = typeof rawRoomId === "string" ? rawRoomId.trim() : "";
  if (!isUuid(roomId)) {
    return NextResponse.json(
      { error: "A valid room_id is required." },
      { status: 400 }
    );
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

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Please attach a valid image or PDF file." },
      { status: 400 }
    );
  }

  if (fileEntry.size <= 0) {
    return NextResponse.json(
      { error: "The selected file is empty." },
      { status: 400 }
    );
  }

  if (fileEntry.size > CHAT_MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 5 MB limit." },
      { status: 400 }
    );
  }

  const mimeType = fileEntry.type.toLowerCase();
  if (
    !CHAT_ALLOWED_MIME_TYPES.includes(
      mimeType as (typeof CHAT_ALLOWED_MIME_TYPES)[number]
    )
  ) {
    return NextResponse.json(
      {
        error:
          "Only JPEG, PNG, WebP images and PDF documents are supported.",
      },
      { status: 400 }
    );
  }

  const safeName = sanitizeAttachmentFilename(fileEntry.name);
  const objectPath = `${auth.user.id}/${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await fileEntry.arrayBuffer());

  const { error: uploadErr } = await auth.adminClient.storage
    .from("chat-attachments")
    .upload(objectPath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { error: `Upload failed: ${uploadErr.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = auth.adminClient.storage
    .from("chat-attachments")
    .getPublicUrl(objectPath);

  return NextResponse.json({
    url: publicUrl,
    name: fileEntry.name.trim().slice(0, 140) || safeName,
    type: mimeType === "application/pdf" ? "pdf" : "image",
    size: fileEntry.size,
  });
}
