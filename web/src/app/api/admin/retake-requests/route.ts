import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStandardCourseTitle } from "@/lib/course-constants";
import { round2, type AssessmentType, type RetakeRequestStatus } from "@/lib/gradebook";

export interface AdminRetakeRequestRow {
  id: string;
  user_id: string;
  student_name: string;
  student_email: string;
  course_id: string;
  course_slug: string;
  course_title: string;
  assessment_id: string;
  assessment_slug: string;
  assessment_title: string;
  assessment_type: AssessmentType | null;
  max_marks: number;
  max_base_attempts: number;
  used_attempts: number;
  best_marks: number;
  best_percentage: number;
  reason: string;
  status: RetakeRequestStatus;
  extra_attempts_granted: number;
  admin_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseAdmin = createAdminClient();

  try {
    const reqRes = await supabaseAdmin
      .from("retake_requests")
      .select(
        "id, user_id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, reviewed_by, reviewed_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (reqRes.error) {
      if (
        reqRes.error.code === "42P01" ||
        reqRes.error.message.includes("retake_requests")
      ) {
        return NextResponse.json({
          schemaReady: false,
          pendingCount: 0,
          requests: [],
        });
      }
      return NextResponse.json(
        { error: `Could not load retake requests: ${reqRes.error.message}` },
        { status: 500 }
      );
    }

    const rawRequests = reqRes.data ?? [];
    if (rawRequests.length === 0) {
      return NextResponse.json({
        schemaReady: true,
        pendingCount: 0,
        requests: [],
      });
    }

    const userIds = Array.from(new Set(rawRequests.map((r) => r.user_id)));
    const courseIds = Array.from(new Set(rawRequests.map((r) => r.course_id)));
    const assessmentIds = Array.from(
      new Set(rawRequests.map((r) => r.assessment_id))
    );

    const [profilesRes, coursesRes, defsRes, sessionsRes] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("id, full_name, email")
        .in("id", userIds),
      supabaseAdmin
        .from("courses")
        .select("id, slug, title")
        .in("id", courseIds),
      supabaseAdmin
        .from("assessment_definitions")
        .select("id, slug, title, assessment_type, max_marks, max_base_attempts")
        .in("id", assessmentIds),
      supabaseAdmin
        .from("assessment_sessions")
        .select(
          "user_id, assessment_id, score_marks, percentage, status, admin_reviewed"
        )
        .in("user_id", userIds)
        .in("assessment_id", assessmentIds),
    ]);

    const profileMap = new Map(
      (profilesRes.data ?? []).map((p) => [p.id, p])
    );
    const courseMap = new Map(
      (coursesRes.data ?? []).map((c) => [c.id, c])
    );
    const defMap = new Map((defsRes.data ?? []).map((d) => [d.id, d]));

    const statsMap = new Map<
      string,
      { used: number; bestMarks: number; bestPct: number }
    >();
    for (const s of sessionsRes.data ?? []) {
      const key = `${s.user_id}:${s.assessment_id}`;
      const cur = statsMap.get(key) ?? { used: 0, bestMarks: 0, bestPct: 0 };
      cur.used += 1;
      const gradable =
        s.status === "submitted" ||
        s.status === "auto_submitted" ||
        (s.status === "flagged" && s.admin_reviewed);
      if (gradable) {
        const pct = Number(s.percentage) || 0;
        const marks = Number(s.score_marks) || 0;
        if (pct >= cur.bestPct) {
          cur.bestPct = pct;
          cur.bestMarks = marks;
        }
      }
      statsMap.set(key, cur);
    }

    const statusRank: Record<RetakeRequestStatus, number> = {
      pending: 0,
      approved: 1,
      rejected: 2,
    };

    const requests: AdminRetakeRequestRow[] = rawRequests
      .map((row) => {
        const profile = profileMap.get(row.user_id);
        const course = courseMap.get(row.course_id);
        const def = defMap.get(row.assessment_id);
        const stats = statsMap.get(`${row.user_id}:${row.assessment_id}`) ?? {
          used: 0,
          bestMarks: 0,
          bestPct: 0,
        };
        const courseSlug = course?.slug ?? "";

        return {
          id: row.id,
          user_id: row.user_id,
          student_name:
            profile?.full_name?.trim() ||
            profile?.email?.split("@")[0] ||
            "Student",
          student_email: profile?.email ?? "",
          course_id: row.course_id,
          course_slug: courseSlug,
          course_title: getStandardCourseTitle(courseSlug, course?.title),
          assessment_id: row.assessment_id,
          assessment_slug: def?.slug ?? "",
          assessment_title: def?.title ?? "Assessment",
          assessment_type: (def?.assessment_type as AssessmentType) ?? null,
          max_marks: Number(def?.max_marks) || 0,
          max_base_attempts: Number(def?.max_base_attempts) || 3,
          used_attempts: stats.used,
          best_marks: round2(stats.bestMarks),
          best_percentage: round2(stats.bestPct),
          reason: row.reason ?? "",
          status: (row.status as RetakeRequestStatus) ?? "pending",
          extra_attempts_granted: Number(row.extra_attempts_granted) || 0,
          admin_note: typeof row.admin_note === "string" ? row.admin_note : null,
          reviewed_by: row.reviewed_by ?? null,
          reviewed_at: row.reviewed_at ?? null,
          created_at: row.created_at,
        };
      })
      .sort((a, b) => {
        if (statusRank[a.status] !== statusRank[b.status]) {
          return statusRank[a.status] - statusRank[b.status];
        }
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });

    const pendingCount = requests.filter((r) => r.status === "pending").length;

    return NextResponse.json({
      schemaReady: true,
      pendingCount,
      requests,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load retake requests.",
      },
      { status: 500 }
    );
  }
}
