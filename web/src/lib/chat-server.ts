import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  ChatAttachmentType,
  ChatCurrentUser,
  ChatMessageItem,
  ChatRoomType,
} from "@/lib/chat-helpers";

type AdminSupabaseClient = ReturnType<typeof createAdminClient>;

export interface ChatRoomDbRow {
  id: string;
  room_type: ChatRoomType;
  course_id: string | null;
  title: string;
  description: string | null;
  dm_pair_key: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessageDbRow {
  id: string;
  room_id: string;
  sender_id: string;
  body: string | null;
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_type: ChatAttachmentType | null;
  attachment_size_bytes: number | null;
  deleted_at: string | null;
  created_at: string;
}

export function isMissingChatSchemaError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? String((err as { code?: unknown }).code) : "";
  const msg =
    "message" in err ? String((err as { message?: unknown }).message) : "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    msg.includes("chat_rooms") ||
    msg.includes("chat_messages") ||
    msg.includes("chat_room_members")
  );
}

export type AuthedChatUserResult =
  | { ok: true; user: ChatCurrentUser; adminClient: AdminSupabaseClient }
  | { ok: false; status: 401 | 403 | 500 | 503; error: string };

export async function getAuthedChatUser(): Promise<AuthedChatUserResult> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      status: 503,
      error: "Messaging service is not configured on this server.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return {
        ok: false,
        status: 401,
        error: "Please sign in to access Messages.",
      };
    }

    const adminClient = createAdminClient();
    const { data: profile, error: profErr } = await adminClient
      .from("profiles")
      .select("id, email, full_name, avatar_url, role, status")
      .eq("id", user.id)
      .maybeSingle();

    if (profErr) {
      return {
        ok: false,
        status: 500,
        error: "Could not load your account profile.",
      };
    }

    if (profile && profile.status === "suspended") {
      return {
        ok: false,
        status: 403,
        error: "Your account is currently suspended from messaging.",
      };
    }

    const role = profile?.role === "admin" ? "admin" : "student";
    const email = profile?.email || user.email || "";
    const fullName =
      profile?.full_name?.trim() || email.split("@")[0] || "OrionCampus Member";

    return {
      ok: true,
      adminClient,
      user: {
        id: user.id,
        email,
        fullName,
        avatarUrl: profile?.avatar_url ?? null,
        role,
        isAdmin: role === "admin",
      },
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error:
        err instanceof Error ? err.message : "Could not verify user session.",
    };
  }
}

export async function checkChatRoomAccess(
  adminClient: AdminSupabaseClient,
  userId: string,
  isAdmin: boolean,
  roomId: string
): Promise<
  | { ok: true; room: ChatRoomDbRow }
  | { ok: false; status: 403 | 404 | 500 | 503; error: string }
> {
  const { data: room, error: roomErr } = await adminClient
    .from("chat_rooms")
    .select(
      "id, room_type, course_id, title, description, dm_pair_key, created_by, created_at, updated_at"
    )
    .eq("id", roomId)
    .maybeSingle();

  if (roomErr) {
    if (isMissingChatSchemaError(roomErr)) {
      return {
        ok: false,
        status: 503,
        error:
          "Chat tables are not set up yet. Apply supabase/migrations/022_student_communication_and_chat.sql first.",
      };
    }
    return {
      ok: false,
      status: 500,
      error: "Could not load chat room details.",
    };
  }

  if (!room) {
    return { ok: false, status: 404, error: "Chat room not found." };
  }

  const typedRoom = room as ChatRoomDbRow;
  if (isAdmin) {
    return { ok: true, room: typedRoom };
  }

  if (typedRoom.room_type === "course_broadcast") {
    if (!typedRoom.course_id) {
      return { ok: false, status: 403, error: "Access denied to this room." };
    }
    const { data: enrollment, error: enrErr } = await adminClient
      .from("course_enrollments")
      .select("id")
      .eq("user_id", userId)
      .eq("course_id", typedRoom.course_id)
      .in("status", ["enrolled", "completed"])
      .maybeSingle();

    if (enrErr) {
      return {
        ok: false,
        status: 500,
        error: "Could not verify course enrollment.",
      };
    }
    if (!enrollment) {
      return {
        ok: false,
        status: 403,
        error: "Enroll in this course to access its Course Room.",
      };
    }
    return { ok: true, room: typedRoom };
  }

  const { data: membership, error: memErr } = await adminClient
    .from("chat_room_members")
    .select("id")
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .maybeSingle();

  if (memErr) {
    return {
      ok: false,
      status: 500,
      error: "Could not verify room membership.",
    };
  }
  if (!membership) {
    return {
      ok: false,
      status: 403,
      error: "You are not a member of this chat room.",
    };
  }
  return { ok: true, room: typedRoom };
}

export async function areUsersClassmates(
  adminClient: AdminSupabaseClient,
  userA: string,
  userB: string
): Promise<boolean> {
  const [resA, resB] = await Promise.all([
    adminClient
      .from("course_enrollments")
      .select("course_id")
      .eq("user_id", userA)
      .in("status", ["enrolled", "completed"]),
    adminClient
      .from("course_enrollments")
      .select("course_id")
      .eq("user_id", userB)
      .in("status", ["enrolled", "completed"]),
  ]);

  if (resA.error || resB.error) return false;
  const setA = new Set((resA.data ?? []).map((r) => r.course_id));
  return (resB.data ?? []).some((r) => setA.has(r.course_id));
}

export async function enrichMessagesWithSenders(
  adminClient: AdminSupabaseClient,
  rows: ChatMessageDbRow[]
): Promise<ChatMessageItem[]> {
  if (rows.length === 0) return [];

  const senderIds = Array.from(new Set(rows.map((r) => r.sender_id)));
  const { data: profiles } = await adminClient
    .from("profiles")
    .select("id, email, full_name, avatar_url, role")
    .in("id", senderIds);

  const byId = new Map(
    (profiles ?? []).map((p) => [
      p.id,
      {
        name:
          p.full_name?.trim() ||
          p.email?.split("@")[0] ||
          "OrionCampus Member",
        avatarUrl: p.avatar_url ?? null,
        role: (p.role === "admin" ? "admin" : "student") as "admin" | "student",
      },
    ])
  );

  return rows.map((row) => {
    const sender = byId.get(row.sender_id);
    return {
      id: row.id,
      roomId: row.room_id,
      senderId: row.sender_id,
      senderName: sender?.name ?? "OrionCampus Member",
      senderAvatarUrl: sender?.avatarUrl ?? null,
      senderRole: sender?.role ?? "student",
      body: row.body,
      attachmentUrl: row.attachment_url,
      attachmentName: row.attachment_name,
      attachmentType: row.attachment_type,
      attachmentSizeBytes: row.attachment_size_bytes,
      createdAt: row.created_at,
    };
  });
}

export function isAllowedChatAttachmentUrl(url: string): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return false;
  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/chat-attachments/`;
  return url.startsWith(prefix);
}
