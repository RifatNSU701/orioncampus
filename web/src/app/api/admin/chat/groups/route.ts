import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStandardCourseTitle } from "@/lib/course-constants";
import { isUuid } from "@/lib/chat-helpers";
import { isMissingChatSchemaError } from "@/lib/chat-server";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();

  try {
    const [coursesRes, profilesRes, enrollmentsRes, roomsRes, membersRes] =
      await Promise.all([
        adminClient.from("courses").select("id, slug, title"),
        adminClient
          .from("profiles")
          .select("id, email, full_name, avatar_url, institute, role, status")
          .order("full_name", { ascending: true }),
        adminClient
          .from("course_enrollments")
          .select("user_id, course_id, status")
          .in("status", ["enrolled", "completed"]),
        adminClient
          .from("chat_rooms")
          .select(
            "id, room_type, course_id, title, description, created_at, updated_at"
          )
          .in("room_type", ["admin_custom_group", "course_broadcast"])
          .order("updated_at", { ascending: false }),
        adminClient
          .from("chat_room_members")
          .select("room_id, user_id, role"),
      ]);

    if (roomsRes.error) {
      if (isMissingChatSchemaError(roomsRes.error)) {
        return NextResponse.json({
          schemaReady: false,
          customGroups: [],
          broadcastRooms: [],
          students: [],
        });
      }
      throw roomsRes.error;
    }

    const courseMap = new Map<string, { slug: string; title: string }>();
    for (const c of coursesRes.data ?? []) {
      courseMap.set(c.id, {
        slug: c.slug,
        title: getStandardCourseTitle(c.slug, c.title),
      });
    }

    const enrolledCoursesByUser = new Map<string, Set<string>>();
    const enrolledCountByCourse = new Map<string, number>();

    for (const e of enrollmentsRes.data ?? []) {
      if (!enrolledCoursesByUser.has(e.user_id)) {
        enrolledCoursesByUser.set(e.user_id, new Set());
      }
      const userSet = enrolledCoursesByUser.get(e.user_id)!;
      if (!userSet.has(e.course_id)) {
        userSet.add(e.course_id);
        enrolledCountByCourse.set(
          e.course_id,
          (enrolledCountByCourse.get(e.course_id) ?? 0) + 1
        );
      }
    }

    const students = (profilesRes.data ?? [])
      .filter((p) => p.role !== "admin")
      .map((p) => {
        const courseIds = enrolledCoursesByUser.get(p.id) ?? new Set<string>();
        const courses = Array.from(courseIds)
          .map((cid) => courseMap.get(cid)?.title)
          .filter((t): t is string => Boolean(t))
          .sort((a, b) => a.localeCompare(b));
        return {
          id: p.id,
          email: p.email,
          fullName:
            p.full_name?.trim() || p.email?.split("@")[0] || "Unnamed Student",
          avatarUrl: p.avatar_url ?? null,
          institute: p.institute?.trim() || null,
          status: p.status ?? "active",
          courses,
        };
      });

    const memberIdsByRoom = new Map<string, string[]>();
    for (const m of membersRes.data ?? []) {
      const list = memberIdsByRoom.get(m.room_id) ?? [];
      list.push(m.user_id);
      memberIdsByRoom.set(m.room_id, list);
    }

    const rooms = roomsRes.data ?? [];

    const customGroups = rooms
      .filter((r) => r.room_type === "admin_custom_group")
      .map((r) => {
        const memberIds = memberIdsByRoom.get(r.id) ?? [];
        const studentMemberIds = memberIds.filter((uid) =>
          students.some((s) => s.id === uid)
        );
        return {
          id: r.id,
          title: r.title,
          description: r.description,
          memberIds: studentMemberIds,
          memberCount: memberIds.length,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        };
      });

    const broadcastRooms = rooms
      .filter((r) => r.room_type === "course_broadcast")
      .map((r) => {
        const courseInfo = r.course_id ? courseMap.get(r.course_id) : null;
        return {
          id: r.id,
          courseId: r.course_id,
          courseSlug: courseInfo?.slug ?? null,
          courseTitle: courseInfo?.title ?? null,
          title: courseInfo ? `${courseInfo.title} — Course Room` : r.title,
          description: r.description,
          memberCount: r.course_id
            ? enrolledCountByCourse.get(r.course_id) ?? 0
            : 0,
          updatedAt: r.updated_at,
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title));

    return NextResponse.json({
      schemaReady: true,
      customGroups,
      broadcastRooms,
      students,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load chat groups console.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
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

  const title =
    typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
  const description =
    typeof body.description === "string"
      ? body.description.trim().slice(0, 500) || null
      : null;

  if (title.length < 2) {
    return NextResponse.json(
      { error: "Group title must be at least 2 characters." },
      { status: 400 }
    );
  }

  const rawMemberIds = Array.isArray(body.member_ids) ? body.member_ids : [];
  const memberIds = Array.from(
    new Set(
      rawMemberIds
        .filter((id): id is string => typeof id === "string" && isUuid(id))
        .map((id) => id.trim())
    )
  ).filter((id) => id !== auth.admin.id);

  if (memberIds.length === 0) {
    return NextResponse.json(
      { error: "Select at least one student for this custom group." },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();

  const { data: room, error: insertErr } = await adminClient
    .from("chat_rooms")
    .insert({
      room_type: "admin_custom_group",
      title,
      description,
      created_by: auth.admin.id,
    })
    .select("id, title, description, created_at, updated_at")
    .single();

  if (insertErr || !room) {
    if (isMissingChatSchemaError(insertErr)) {
      return NextResponse.json(
        {
          error:
            "Chat tables are not set up yet. Apply supabase/migrations/022_student_communication_and_chat.sql first.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Could not create custom group." },
      { status: 500 }
    );
  }

  const memberRows = [
    { room_id: room.id, user_id: auth.admin.id, role: "admin" as const },
    ...memberIds.map((uid) => ({
      room_id: room.id,
      user_id: uid,
      role: "member" as const,
    })),
  ];

  const { error: membersErr } = await adminClient
    .from("chat_room_members")
    .upsert(memberRows, { onConflict: "room_id,user_id" });

  if (membersErr) {
    await adminClient.from("chat_rooms").delete().eq("id", room.id);
    return NextResponse.json(
      { error: "Could not add selected students to the group." },
      { status: 500 }
    );
  }

  await adminClient.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "admin_create_chat_group",
    details: {
      room_id: room.id,
      title: room.title,
      member_count: memberIds.length + 1,
      student_ids: memberIds,
    },
  });

  return NextResponse.json(
    {
      group: {
        id: room.id,
        title: room.title,
        description: room.description,
        memberIds,
        memberCount: memberIds.length + 1,
        createdAt: room.created_at,
        updatedAt: room.updated_at,
      },
    },
    { status: 201 }
  );
}
