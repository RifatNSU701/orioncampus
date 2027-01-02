import { NextResponse, type NextRequest } from "next/server";
import { buildDmPairKey, isUuid } from "@/lib/chat-helpers";
import {
  areUsersClassmates,
  getAuthedChatUser,
  isMissingChatSchemaError,
} from "@/lib/chat-server";

export async function POST(request: NextRequest) {
  const auth = await getAuthedChatUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { peer_user_id?: unknown };
  try {
    body = (await request.json()) as { peer_user_id?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const peerUserId =
    typeof body.peer_user_id === "string" ? body.peer_user_id.trim() : "";

  if (!isUuid(peerUserId)) {
    return NextResponse.json(
      { error: "A valid peer_user_id is required." },
      { status: 400 }
    );
  }

  const { user, adminClient } = auth;
  if (peerUserId === user.id) {
    return NextResponse.json(
      { error: "You cannot start a direct message with yourself." },
      { status: 400 }
    );
  }

  const { data: peerProfile, error: peerErr } = await adminClient
    .from("profiles")
    .select("id, email, full_name, avatar_url, institute, status")
    .eq("id", peerUserId)
    .maybeSingle();

  if (peerErr || !peerProfile) {
    return NextResponse.json(
      { error: "Student profile not found." },
      { status: 404 }
    );
  }

  if (peerProfile.status === "suspended" && !user.isAdmin) {
    return NextResponse.json(
      { error: "This student is currently unavailable for messaging." },
      { status: 403 }
    );
  }

  if (!user.isAdmin) {
    const shareCourse = await areUsersClassmates(
      adminClient,
      user.id,
      peerUserId
    );
    if (!shareCourse) {
      return NextResponse.json(
        {
          error:
            "Direct messages are limited to classmates who share at least one enrolled course.",
        },
        { status: 403 }
      );
    }
  }

  const pairKey = buildDmPairKey(user.id, peerUserId);
  const peerDisplayName =
    peerProfile.full_name?.trim() ||
    peerProfile.email?.split("@")[0] ||
    "Direct Message";

  // Find existing DM room by canonical pair key
  const existingRes = await adminClient
    .from("chat_rooms")
    .select(
      "id, room_type, course_id, title, description, dm_pair_key, created_by, created_at, updated_at"
    )
    .eq("dm_pair_key", pairKey)
    .maybeSingle();

  if (existingRes.error) {
    if (isMissingChatSchemaError(existingRes.error)) {
      return NextResponse.json(
        {
          error:
            "Chat tables are not set up yet. Apply supabase/migrations/022_student_communication_and_chat.sql first.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Could not check existing direct message rooms." },
      { status: 500 }
    );
  }

  let room = existingRes.data;

  if (!room) {
    const insertRes = await adminClient
      .from("chat_rooms")
      .insert({
        room_type: "direct_message",
        title: `${user.fullName} & ${peerDisplayName}`,
        dm_pair_key: pairKey,
        created_by: user.id,
      })
      .select(
        "id, room_type, course_id, title, description, dm_pair_key, created_by, created_at, updated_at"
      )
      .single();

    if (insertRes.error) {
      if (insertRes.error.code === "23505") {
        // Concurrent request created the same DM room; re-fetch cleanly.
        const retry = await adminClient
          .from("chat_rooms")
          .select(
            "id, room_type, course_id, title, description, dm_pair_key, created_by, created_at, updated_at"
          )
          .eq("dm_pair_key", pairKey)
          .single();
        if (retry.error || !retry.data) {
          return NextResponse.json(
            { error: "Could not open direct message room." },
            { status: 500 }
          );
        }
        room = retry.data;
      } else {
        return NextResponse.json(
          { error: "Could not create direct message room." },
          { status: 500 }
        );
      }
    } else {
      room = insertRes.data;
    }
  }

  const { error: memberErr } = await adminClient
    .from("chat_room_members")
    .upsert(
      [
        {
          room_id: room.id,
          user_id: user.id,
          role: user.isAdmin ? "admin" : "member",
        },
        {
          room_id: room.id,
          user_id: peerUserId,
          role: "member",
        },
      ],
      { onConflict: "room_id,user_id" }
    );

  if (memberErr) {
    return NextResponse.json(
      { error: "Could not register direct message members." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    room: {
      id: room.id,
      roomType: room.room_type,
      courseId: null,
      courseSlug: null,
      courseTitle: null,
      title: peerDisplayName,
      description: peerProfile.institute?.trim() || null,
      memberCount: 2,
      updatedAt: room.updated_at,
      peer: {
        id: peerProfile.id,
        fullName: peerDisplayName,
        avatarUrl: peerProfile.avatar_url ?? null,
        institute: peerProfile.institute?.trim() || null,
        sharedCourses: [],
      },
    },
  });
}
