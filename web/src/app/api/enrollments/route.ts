import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getStandardCourseTitle } from "@/lib/course-constants";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const res = await supabase
    .from("course_enrollments")
    .select("id, course_id, status, enrolled_at, updated_at, courses(id, slug, title)")
    .eq("user_id", user.id)
    .order("enrolled_at", { ascending: false });

  if (res.error) {
    if (res.error.code === "42P01" || res.error.message.includes("course_enrollments")) {
      return NextResponse.json({ enrollments: [], schemaReady: false });
    }
    return NextResponse.json(
      { error: res.error.message || "Could not load enrollments." },
      { status: 500 }
    );
  }

  const enrollments = (res.data ?? []).map((row) => {
    const rawCourse = row.courses as
      | { id: string; slug: string; title: string }
      | Array<{ id: string; slug: string; title: string }>
      | null;
    const course = Array.isArray(rawCourse) ? rawCourse[0] : rawCourse;
    return {
      id: row.id,
      course_id: row.course_id,
      course_slug: course?.slug ?? "",
      course_title: course
        ? getStandardCourseTitle(course.slug, course.title)
        : "OrionCampus Course",
      status: row.status,
      enrolled_at: row.enrolled_at,
      updated_at: row.updated_at,
    };
  });

  return NextResponse.json({ enrollments, schemaReady: true });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to enroll in this course." },
      { status: 401 }
    );
  }

  let body: { course_id?: unknown; courseId?: unknown; course_slug?: unknown };
  try {
    body = (await request.json()) as {
      course_id?: unknown;
      courseId?: unknown;
      course_slug?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const rawCourseId =
    typeof body.course_id === "string"
      ? body.course_id.trim()
      : typeof body.courseId === "string"
        ? body.courseId.trim()
        : "";
  const rawSlug =
    typeof body.course_slug === "string" ? body.course_slug.trim() : "";

  let resolvedCourseId = "";
  if (rawCourseId) {
    if (!UUID_REGEX.test(rawCourseId)) {
      return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
    }
    const check = await supabase
      .from("courses")
      .select("id")
      .eq("id", rawCourseId)
      .eq("is_published", true)
      .maybeSingle();
    if (!check.data) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    resolvedCourseId = check.data.id;
  } else if (rawSlug) {
    const check = await supabase
      .from("courses")
      .select("id")
      .eq("slug", rawSlug)
      .eq("is_published", true)
      .maybeSingle();
    if (!check.data) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    resolvedCourseId = check.data.id;
  } else {
    return NextResponse.json(
      { error: "Please provide a valid course_id or course_slug." },
      { status: 400 }
    );
  }

  const existing = await supabase
    .from("course_enrollments")
    .select("id, status, enrolled_at, updated_at")
    .eq("user_id", user.id)
    .eq("course_id", resolvedCourseId)
    .maybeSingle();

  if (existing.error) {
    if (
      existing.error.code === "42P01" ||
      existing.error.message.includes("course_enrollments")
    ) {
      return NextResponse.json(
        {
          error:
            "Enrollments table is not ready yet. Run supabase/migrations/019_enrollments_reviews_and_evaluations.sql in Supabase.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: existing.error.message || "Could not verify enrollment." },
      { status: 500 }
    );
  }

  if (existing.data) {
    if (existing.data.status === "dropped") {
      const updated = await supabase
        .from("course_enrollments")
        .update({ status: "enrolled" })
        .eq("id", existing.data.id)
        .select("id, course_id, status, enrolled_at, updated_at")
        .single();
      if (updated.error) {
        return NextResponse.json(
          { error: updated.error.message || "Could not reactivate enrollment." },
          { status: 500 }
        );
      }
      return NextResponse.json({ enrolled: true, enrollment: updated.data });
    }
    return NextResponse.json({ enrolled: true, enrollment: existing.data });
  }

  const insertRes = await supabase
    .from("course_enrollments")
    .upsert(
      {
        user_id: user.id,
        course_id: resolvedCourseId,
        status: "enrolled",
      },
      { onConflict: "user_id,course_id" }
    )
    .select("id, course_id, status, enrolled_at, updated_at")
    .single();

  if (insertRes.error) {
    return NextResponse.json(
      { error: insertRes.error.message || "Could not enroll in course." },
      { status: 500 }
    );
  }

  return NextResponse.json({ enrolled: true, enrollment: insertRes.data });
}
