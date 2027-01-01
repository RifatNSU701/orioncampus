import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStandardCourseTitle } from "@/lib/course-constants";
import type {
  AssessmentSessionStatus,
  AssessmentType,
  AssessmentViolation,
} from "@/lib/gradebook";

export interface AdminAssessmentSessionRow {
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
  passing_percentage: number;
  set_number: number;
  attempt_number: number;
  score_marks: number;
  max_marks: number;
  percentage: number;
  passed: boolean;
  status: AssessmentSessionStatus;
  violation_count: number;
  violations: AssessmentViolation[];
  admin_reviewed: boolean;
  admin_notes: string | null;
  started_at: string;
  submitted_at: string | null;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const rawFilter = searchParams.get("filter")?.trim().toLowerCase() ?? "all";
  const supabaseAdmin = createAdminClient();

  try {
    let query = supabaseAdmin
      .from("assessment_sessions")
      .select(
        "id, user_id, assessment_id, course_id, set_number, attempt_number, score_marks, max_marks, percentage, passed, status, violation_count, violations, admin_reviewed, admin_notes, started_at, submitted_at"
      )
      .order("started_at", { ascending: false })
      .limit(200);

    if (rawFilter === "flagged") {
      query = query.or("status.eq.flagged,violation_count.gte.1");
    }

    const sessionsRes = await query;

    if (sessionsRes.error) {
      if (
        sessionsRes.error.code === "42P01" ||
        sessionsRes.error.message.includes("assessment_sessions")
      ) {
        return NextResponse.json({
          schemaReady: false,
          flaggedCount: 0,
          sessions: [],
        });
      }
      return NextResponse.json(
        { error: `Could not load assessment sessions: ${sessionsRes.error.message}` },
        { status: 500 }
      );
    }

    const rawSessions = sessionsRes.data ?? [];
    if (rawSessions.length === 0) {
      return NextResponse.json({
        schemaReady: true,
        flaggedCount: 0,
        sessions: [],
      });
    }

    const userIds = Array.from(new Set(rawSessions.map((s) => s.user_id)));
    const courseIds = Array.from(new Set(rawSessions.map((s) => s.course_id)));
    const assessmentIds = Array.from(
      new Set(rawSessions.map((s) => s.assessment_id))
    );

    const [profilesRes, coursesRes, defsRes] = await Promise.all([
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
        .select("id, slug, title, assessment_type, passing_percentage")
        .in("id", assessmentIds),
    ]);

    const profileMap = new Map(
      (profilesRes.data ?? []).map((p) => [p.id, p])
    );
    const courseMap = new Map(
      (coursesRes.data ?? []).map((c) => [c.id, c])
    );
    const defMap = new Map((defsRes.data ?? []).map((d) => [d.id, d]));

    let sessions: AdminAssessmentSessionRow[] = rawSessions.map((row) => {
      const profile = profileMap.get(row.user_id);
      const course = courseMap.get(row.course_id);
      const def = defMap.get(row.assessment_id);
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
        passing_percentage: Number(def?.passing_percentage) || 60,
        set_number: Number(row.set_number) || 1,
        attempt_number: Number(row.attempt_number) || 1,
        score_marks: Number(row.score_marks) || 0,
        max_marks: Number(row.max_marks) || 0,
        percentage: Number(row.percentage) || 0,
        passed: Boolean(row.passed),
        status: (row.status as AssessmentSessionStatus) ?? "in_progress",
        violation_count: Number(row.violation_count) || 0,
        violations: Array.isArray(row.violations)
          ? (row.violations as AssessmentViolation[])
          : [],
        admin_reviewed: Boolean(row.admin_reviewed),
        admin_notes: typeof row.admin_notes === "string" ? row.admin_notes : null,
        started_at: row.started_at,
        submitted_at: row.submitted_at ?? null,
      };
    });

    if (rawFilter === "course_final") {
      sessions = sessions.filter((s) => s.assessment_type === "course_final");
    }

    const flaggedCount = sessions.filter(
      (s) => (s.status === "flagged" || s.violation_count >= 3) && !s.admin_reviewed
    ).length;

    return NextResponse.json({
      schemaReady: true,
      flaggedCount,
      sessions,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load proctored sessions.",
      },
      { status: 500 }
    );
  }
}
