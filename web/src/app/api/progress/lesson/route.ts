import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const NETWORKING_COURSE_SLUG = "complete-networking-mastery";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Progress saving is not configured yet on this server." },
      { status: 500 }
    );
  }

  let body: { lessonId?: unknown; completed?: unknown };
  try {
    body = (await request.json()) as {
      lessonId?: unknown;
      completed?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (
    typeof body.lessonId !== "string" ||
    !UUID_REGEX.test(body.lessonId) ||
    typeof body.completed !== "boolean"
  ) {
    return NextResponse.json(
      { error: "Please provide a valid lessonId and completed status." },
      { status: 400 }
    );
  }

  const { lessonId, completed } = body;

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to save your lesson progress." },
      { status: 401 }
    );
  }

  try {
    const { data: lessonCheck, error: lessonCheckError } = await supabase
      .from("lessons")
      .select("id, modules!inner(course_id, courses!inner(slug, is_published))")
      .eq("id", lessonId)
      .eq("modules.courses.is_published", true)
      .maybeSingle();

    if (lessonCheckError) {
      return NextResponse.json(
        { error: "Could not verify the selected lesson." },
        { status: 500 }
      );
    }

    if (!lessonCheck) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    const rawMod = lessonCheck.modules as
      | { course_id: string; courses: { slug: string; is_published: boolean } | Array<{ slug: string; is_published: boolean }> }
      | Array<{ course_id: string; courses: { slug: string; is_published: boolean } | Array<{ slug: string; is_published: boolean }> }>;
    const modObj = Array.isArray(rawMod) ? rawMod[0] : rawMod;
    const courseObj = Array.isArray(modObj?.courses)
      ? modObj?.courses[0]
      : modObj?.courses;
    const lessonCourseSlug = courseObj?.slug ?? NETWORKING_COURSE_SLUG;
    const lessonCourseId = modObj?.course_id ?? null;

    const nowIso = new Date().toISOString();

    if (completed) {
      const { error: upsertError } = await supabase
        .from("user_lesson_progress")
        .upsert(
          {
            user_id: user.id,
            lesson_id: lessonId,
            completed_at: nowIso,
          },
          { onConflict: "user_id,lesson_id" }
        );

      if (upsertError) {
        return NextResponse.json(
          { error: "Could not mark this lesson complete." },
          { status: 500 }
        );
      }

      // Auto-enroll student in the course (best-effort so pre-019 DBs remain functional).
      if (lessonCourseId) {
        await supabase.from("course_enrollments").upsert(
          {
            user_id: user.id,
            course_id: lessonCourseId,
            status: "enrolled",
          },
          { onConflict: "user_id,course_id", ignoreDuplicates: true }
        );
      }
    } else {
      const { error: deleteError } = await supabase
        .from("user_lesson_progress")
        .delete()
        .eq("user_id", user.id)
        .eq("lesson_id", lessonId);

      if (deleteError) {
        return NextResponse.json(
          { error: "Could not update this lesson status." },
          { status: 500 }
        );
      }
    }

    const { data: courseLessons, error: courseLessonsError } = await supabase
      .from("lessons")
      .select("id, modules!inner(courses!inner(slug, is_published))")
      .eq("modules.courses.slug", lessonCourseSlug)
      .eq("modules.courses.is_published", true);

    if (courseLessonsError) {
      return NextResponse.json(
        { error: "Could not calculate overall course progress." },
        { status: 500 }
      );
    }

    const courseLessonIds = (courseLessons ?? []).map((row) => row.id);
    const totalLessons = courseLessonIds.length;

    const { data: userProgressRows, error: userProgressError } = await supabase
      .from("user_lesson_progress")
      .select("lesson_id")
      .eq("user_id", user.id);

    if (userProgressError) {
      return NextResponse.json(
        { error: "Could not read your completed lessons." },
        { status: 500 }
      );
    }

    const courseIdSet = new Set(courseLessonIds);
    const completedCount = (userProgressRows ?? []).filter((row) =>
      courseIdSet.has(row.lesson_id)
    ).length;

    const courseCompleted = totalLessons > 0 && completedCount >= totalLessons;

    const profileUpdates: {
      last_active_at: string;
      course_completed_at?: string | null;
    } = {
      last_active_at: nowIso,
    };

    if (lessonCourseSlug === NETWORKING_COURSE_SLUG) {
      profileUpdates.course_completed_at = courseCompleted ? nowIso : null;
    }

    const profileWriter = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    const { error: profileError } = await profileWriter
      .from("profiles")
      .update(profileUpdates)
      .eq("id", user.id);

    if (profileError) {
      return NextResponse.json(
        { error: "Lesson updated, but profile timestamp could not be saved." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      completed,
      completedCount,
      totalLessons,
      courseCompleted,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while saving progress." },
      { status: 500 }
    );
  }
}
