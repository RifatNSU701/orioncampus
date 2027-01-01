import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getStandardCourseTitle,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";

type CourseAdminAction =
  | "enroll"
  | "unenroll"
  | "reset_course"
  | "complete_course"
  | "reset_evaluation";

const ALLOWED_ACTIONS = new Set<CourseAdminAction>([
  "enroll",
  "unenroll",
  "reset_course",
  "complete_course",
  "reset_evaluation",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const AUDIT_ACTION_MAP: Record<CourseAdminAction, string> = {
  enroll: "admin_course_enroll",
  unenroll: "admin_course_unenroll",
  reset_course: "admin_course_reset",
  complete_course: "admin_course_complete",
  reset_evaluation: "admin_reset_evaluation",
};

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: userId } = await context.params;
  if (!UUID_REGEX.test(userId)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  let body: { course_id?: unknown; action?: unknown; reason?: unknown };
  try {
    body = (await request.json()) as {
      course_id?: unknown;
      action?: unknown;
      reason?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const courseId =
    typeof body.course_id === "string" ? body.course_id.trim() : "";
  if (!UUID_REGEX.test(courseId)) {
    return NextResponse.json({ error: "Invalid course_id." }, { status: 400 });
  }

  if (
    typeof body.action !== "string" ||
    !ALLOWED_ACTIONS.has(body.action as CourseAdminAction)
  ) {
    return NextResponse.json(
      { error: "Unsupported per-course action." },
      { status: 400 }
    );
  }

  const action = body.action as CourseAdminAction;
  const reason =
    typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

  const supabaseAdmin = createAdminClient();

  const [profileRes, courseRes] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", userId)
      .maybeSingle(),
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .eq("id", courseId)
      .maybeSingle(),
  ]);

  if (profileRes.error || !profileRes.data) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }
  if (courseRes.error || !courseRes.data) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const courseTitle = getStandardCourseTitle(
    courseRes.data.slug,
    courseRes.data.title
  );

  try {
    if (action === "enroll") {
      const { error } = await supabaseAdmin.from("course_enrollments").upsert(
        {
          user_id: userId,
          course_id: courseId,
          status: "enrolled",
        },
        { onConflict: "user_id,course_id" }
      );
      if (error) {
        return NextResponse.json(
          { error: `Could not enroll student: ${error.message}` },
          { status: 500 }
        );
      }
    } else if (action === "unenroll") {
      const { error } = await supabaseAdmin
        .from("course_enrollments")
        .delete()
        .eq("user_id", userId)
        .eq("course_id", courseId);
      if (error) {
        return NextResponse.json(
          { error: `Could not unenroll student: ${error.message}` },
          { status: 500 }
        );
      }
    } else if (action === "reset_evaluation") {
      const { error } = await supabaseAdmin
        .from("course_evaluations")
        .delete()
        .eq("user_id", userId)
        .eq("course_id", courseId);
      if (error) {
        return NextResponse.json(
          { error: `Could not reset course evaluation: ${error.message}` },
          { status: 500 }
        );
      }
    } else if (action === "reset_course") {
      const { data: modRows, error: modErr } = await supabaseAdmin
        .from("modules")
        .select("id")
        .eq("course_id", courseId);
      if (modErr) {
        return NextResponse.json(
          { error: `Could not read course modules: ${modErr.message}` },
          { status: 500 }
        );
      }
      const modIds = (modRows ?? []).map((m) => m.id);

      let lessonIds: string[] = [];
      let labIds: string[] = [];
      if (modIds.length > 0) {
        const [lessonsRes, labsRes] = await Promise.all([
          supabaseAdmin
            .from("lessons")
            .select("id")
            .in("module_id", modIds),
          supabaseAdmin.from("labs").select("id").in("module_id", modIds),
        ]);
        lessonIds = (lessonsRes.data ?? []).map((l) => l.id);
        labIds = (labsRes.data ?? []).map((l) => l.id);
      }

      if (lessonIds.length > 0) {
        const { error } = await supabaseAdmin
          .from("user_lesson_progress")
          .delete()
          .eq("user_id", userId)
          .in("lesson_id", lessonIds);
        if (error) {
          return NextResponse.json(
            { error: `Could not reset lesson progress: ${error.message}` },
            { status: 500 }
          );
        }
      }

      if (labIds.length > 0) {
        const { error } = await supabaseAdmin
          .from("user_lab_attempts")
          .delete()
          .eq("user_id", userId)
          .in("lab_id", labIds);
        if (error) {
          return NextResponse.json(
            { error: `Could not reset lab attempts: ${error.message}` },
            { status: 500 }
          );
        }
      }

      // Delete exam attempts belonging strictly to this course (by course_id or legacy course_slug).
      await supabaseAdmin
        .from("exam_attempts")
        .delete()
        .eq("user_id", userId)
        .or(`course_id.eq.${courseId},course_slug.eq.${courseRes.data.slug}`);

      // Delete course evaluation strictly for this course.
      await supabaseAdmin
        .from("course_evaluations")
        .delete()
        .eq("user_id", userId)
        .eq("course_id", courseId);

      // Keep enrolled row as 'enrolled' if present (never create if not enrolled).
      await supabaseAdmin
        .from("course_enrollments")
        .update({ status: "enrolled" })
        .eq("user_id", userId)
        .eq("course_id", courseId);

      if (courseRes.data.slug === NETWORKING_COURSE_SLUG) {
        await supabaseAdmin
          .from("profiles")
          .update({ course_completed_at: null })
          .eq("id", userId);
      }
    } else if (action === "complete_course") {
      // Enroll student if not enrolled and mark enrollment completed.
      await supabaseAdmin.from("course_enrollments").upsert(
        {
          user_id: userId,
          course_id: courseId,
          status: "completed",
        },
        { onConflict: "user_id,course_id" }
      );

      const { data: modRows, error: modErr } = await supabaseAdmin
        .from("modules")
        .select("id")
        .eq("course_id", courseId);
      if (modErr) {
        return NextResponse.json(
          { error: `Could not read course modules: ${modErr.message}` },
          { status: 500 }
        );
      }
      const modIds = (modRows ?? []).map((m) => m.id);
      if (modIds.length > 0) {
        const { data: lessonRows, error: lessonErr } = await supabaseAdmin
          .from("lessons")
          .select("id")
          .in("module_id", modIds);
        if (lessonErr) {
          return NextResponse.json(
            { error: `Could not read course lessons: ${lessonErr.message}` },
            { status: 500 }
          );
        }

        const nowIso = new Date().toISOString();
        const rows = (lessonRows ?? []).map((l) => ({
          user_id: userId,
          lesson_id: l.id,
          completed_at: nowIso,
        }));

        // Chunk upsert cleanly.
        for (let i = 0; i < rows.length; i += 200) {
          const { error: upsertErr } = await supabaseAdmin
            .from("user_lesson_progress")
            .upsert(rows.slice(i, i + 200), {
              onConflict: "user_id,lesson_id",
            });
          if (upsertErr) {
            return NextResponse.json(
              { error: `Could not complete lessons: ${upsertErr.message}` },
              { status: 500 }
            );
          }
        }
      }

      if (courseRes.data.slug === NETWORKING_COURSE_SLUG) {
        await supabaseAdmin
          .from("profiles")
          .update({ course_completed_at: new Date().toISOString() })
          .eq("id", userId);
      }
    }

    const { error: auditErr } = await supabaseAdmin
      .from("admin_audit_logs")
      .insert({
        admin_id: auth.admin.id,
        target_user_id: userId,
        action: AUDIT_ACTION_MAP[action],
        details: {
          target_email: profileRes.data.email,
          target_name: profileRes.data.full_name,
          course_id: courseId,
          course_slug: courseRes.data.slug,
          course_title: courseTitle,
          reason: reason || `${action.replace(/_/g, " ")} — ${courseTitle}`,
        },
      });

    const successLabels: Record<CourseAdminAction, string> = {
      enroll: `Enrolled student in ${courseTitle}.`,
      unenroll: `Unenrolled student from ${courseTitle}.`,
      reset_course: `Reset progress, labs, exams, and evaluation for ${courseTitle}.`,
      complete_course: `Marked all modules complete for ${courseTitle}.`,
      reset_evaluation: `Cleared Course Evaluation for ${courseTitle}.`,
    };

    return NextResponse.json({
      success: true,
      message: auditErr
        ? `${successLabels[action]} (Audit log warning)`
        : successLabels[action],
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error running per-course admin action." },
      { status: 500 }
    );
  }
}
