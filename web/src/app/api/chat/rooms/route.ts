import { NextResponse } from "next/server";
import { getStandardCourseTitle } from "@/lib/course-constants";
import type {
  ChatClassmate,
  ChatRoomsPayload,
  ChatRoomSummary,
} from "@/lib/chat-helpers";
import {
  getAuthedChatUser,
  isMissingChatSchemaError,
  type ChatRoomDbRow,
} from "@/lib/chat-server";

export async function GET() {
  const auth = await getAuthedChatUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { user, adminClient } = auth;

  try {
    const [coursesRes, allRoomsRes, myMembershipsRes, allEnrollmentsRes] =
      await Promise.all([
        adminClient.from("courses").select("id, slug, title"),
        adminClient
          .from("chat_rooms")
          .select(
            "id, room_type, course_id, title, description, dm_pair_key, created_by, created_at, updated_at"
          )
          .order("updated_at", { ascending: false }),
        adminClient
          .from("chat_room_members")
          .select("room_id, user_id")
          .eq("user_id", user.id),
        adminClient
          .from("course_enrollments")
          .select("user_id, course_id, status")
          .in("status", ["enrolled", "completed"]),
      ]);

    if (allRoomsRes.error) {
      if (isMissingChatSchemaError(allRoomsRes.error)) {
        const empty: ChatRoomsPayload = {
          schemaReady: false,
          currentUser: user,
          courseBroadcasts: [],
          customGroups: [],
          directMessages: [],
          classmates: [],
        };
        return NextResponse.json(empty);
      }
      throw allRoomsRes.error;
    }

    const courseMap = new Map<string, { slug: string; title: string }>();
    for (const c of coursesRes.data ?? []) {
      courseMap.set(c.id, {
        slug: c.slug,
        title: getStandardCourseTitle(c.slug, c.title),
      });
    }

    const enrollments = allEnrollmentsRes.data ?? [];
    const enrolledCourseIdsByUser = new Map<string, Set<string>>();
    const enrolledUserCountByCourse = new Map<string, number>();

    for (const e of enrollments) {
      if (!enrolledCourseIdsByUser.has(e.user_id)) {
        enrolledCourseIdsByUser.set(e.user_id, new Set());
      }
      const userSet = enrolledCourseIdsByUser.get(e.user_id)!;
      if (!userSet.has(e.course_id)) {
        userSet.add(e.course_id);
        enrolledUserCountByCourse.set(
          e.course_id,
          (enrolledUserCountByCourse.get(e.course_id) ?? 0) + 1
        );
      }
    }

    const myCourseIds = enrolledCourseIdsByUser.get(user.id) ?? new Set<string>();
    const myMemberRoomIds = new Set(
      (myMembershipsRes.data ?? []).map((m) => m.room_id)
    );

    const allRooms = (allRoomsRes.data ?? []) as ChatRoomDbRow[];

    const visibleBroadcasts = allRooms.filter(
      (r) =>
        r.room_type === "course_broadcast" &&
        (user.isAdmin || (r.course_id !== null && myCourseIds.has(r.course_id)))
    );

    const visibleGroups = allRooms.filter(
      (r) =>
        r.room_type === "admin_custom_group" &&
        (user.isAdmin || myMemberRoomIds.has(r.id))
    );

    const visibleDms = allRooms.filter(
      (r) => r.room_type === "direct_message" && myMemberRoomIds.has(r.id)
    );

    // Fetch memberships for visible DMs & Custom Groups
    const nonBroadcastIds = [...visibleGroups, ...visibleDms].map((r) => r.id);
    const membersByRoomId = new Map<string, string[]>();
    if (nonBroadcastIds.length > 0) {
      const { data: roomMembers } = await adminClient
        .from("chat_room_members")
        .select("room_id, user_id")
        .in("room_id", nonBroadcastIds);

      for (const m of roomMembers ?? []) {
        const list = membersByRoomId.get(m.room_id) ?? [];
        list.push(m.user_id);
        membersByRoomId.set(m.room_id, list);
      }
    }

    // Classmates: distinct peers sharing >= 1 enrolled course (Admin sees all active students).
    const classmateCourseMap = new Map<string, Set<string>>();
    if (user.isAdmin) {
      for (const [uid, cIds] of enrolledCourseIdsByUser.entries()) {
        if (uid === user.id) continue;
        classmateCourseMap.set(uid, new Set(cIds));
      }
    } else if (myCourseIds.size > 0) {
      for (const [uid, cIds] of enrolledCourseIdsByUser.entries()) {
        if (uid === user.id) continue;
        const shared = new Set<string>();
        for (const cid of cIds) {
          if (myCourseIds.has(cid)) shared.add(cid);
        }
        if (shared.size > 0) {
          classmateCourseMap.set(uid, shared);
        }
      }
    }

    // Gather all peer user IDs we need profiles for (DMs + classmates)
    const profileIdsToFetch = new Set<string>(classmateCourseMap.keys());
    for (const dm of visibleDms) {
      const memberIds = membersByRoomId.get(dm.id) ?? [];
      for (const uid of memberIds) {
        if (uid !== user.id) profileIdsToFetch.add(uid);
      }
    }

    const profileMap = new Map<
      string,
      { fullName: string; avatarUrl: string | null; institute: string | null; status: string }
    >();

    if (profileIdsToFetch.size > 0) {
      const { data: profiles } = await adminClient
        .from("profiles")
        .select("id, email, full_name, avatar_url, institute, status")
        .in("id", Array.from(profileIdsToFetch));

      for (const p of profiles ?? []) {
        profileMap.set(p.id, {
          fullName:
            p.full_name?.trim() || p.email?.split("@")[0] || "Student",
          avatarUrl: p.avatar_url ?? null,
          institute: p.institute?.trim() || null,
          status: p.status ?? "active",
        });
      }
    }

    const courseBroadcasts: ChatRoomSummary[] = visibleBroadcasts
      .map((r) => {
        const courseInfo = r.course_id ? courseMap.get(r.course_id) : null;
        return {
          id: r.id,
          roomType: r.room_type,
          courseId: r.course_id,
          courseSlug: courseInfo?.slug ?? null,
          courseTitle: courseInfo?.title ?? null,
          title: courseInfo ? `${courseInfo.title} — Course Room` : r.title,
          description: r.description,
          memberCount: r.course_id
            ? enrolledUserCountByCourse.get(r.course_id) ?? 0
            : 0,
          updatedAt: r.updated_at,
          peer: null,
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title));

    const customGroups: ChatRoomSummary[] = visibleGroups.map((r) => ({
      id: r.id,
      roomType: r.room_type,
      courseId: null,
      courseSlug: null,
      courseTitle: null,
      title: r.title,
      description: r.description,
      memberCount: (membersByRoomId.get(r.id) ?? []).length,
      updatedAt: r.updated_at,
      peer: null,
    }));

    const directMessages: ChatRoomSummary[] = visibleDms.map((r) => {
      const memberIds = membersByRoomId.get(r.id) ?? [];
      const peerId = memberIds.find((uid) => uid !== user.id) ?? user.id;
      const peerProf = profileMap.get(peerId);
      const sharedCourseIds = classmateCourseMap.get(peerId) ?? new Set<string>();
      const sharedCourses = Array.from(sharedCourseIds)
        .map((cid) => courseMap.get(cid)?.title)
        .filter((t): t is string => Boolean(t))
        .sort((a, b) => a.localeCompare(b));

      return {
        id: r.id,
        roomType: r.room_type,
        courseId: null,
        courseSlug: null,
        courseTitle: null,
        title: peerProf?.fullName ?? r.title,
        description: peerProf?.institute ?? null,
        memberCount: memberIds.length || 2,
        updatedAt: r.updated_at,
        peer: {
          id: peerId,
          fullName: peerProf?.fullName ?? "Student",
          avatarUrl: peerProf?.avatarUrl ?? null,
          institute: peerProf?.institute ?? null,
          sharedCourses,
        },
      };
    });

    const classmates: ChatClassmate[] = Array.from(classmateCourseMap.entries())
      .map(([uid, sharedSet]) => {
        const prof = profileMap.get(uid);
        if (!prof || prof.status === "suspended") return null;
        const sharedCourses = Array.from(sharedSet)
          .map((cid) => courseMap.get(cid)?.title)
          .filter((t): t is string => Boolean(t))
          .sort((a, b) => a.localeCompare(b));
        return {
          id: uid,
          fullName: prof.fullName,
          avatarUrl: prof.avatarUrl,
          institute: prof.institute,
          sharedCourses,
        };
      })
      .filter((c): c is ChatClassmate => Boolean(c))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));

    const payload: ChatRoomsPayload = {
      schemaReady: true,
      currentUser: user,
      courseBroadcasts,
      customGroups,
      directMessages,
      classmates,
    };

    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load communication rooms.",
      },
      { status: 500 }
    );
  }
}
