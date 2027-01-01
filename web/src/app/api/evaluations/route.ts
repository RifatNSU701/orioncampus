import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidRating(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export async function GET(request: NextRequest) {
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

  const { searchParams } = new URL(request.url);
  const rawCourseId = searchParams.get("course_id")?.trim() ?? "";
  const rawCourseSlug = searchParams.get("course_slug")?.trim() ?? "";

  let courseId = "";
  if (rawCourseId) {
    if (!UUID_REGEX.test(rawCourseId)) {
      return NextResponse.json({ error: "Invalid course_id." }, { status: 400 });
    }
    courseId = rawCourseId;
  } else if (rawCourseSlug) {
    const cRes = await supabase
      .from("courses")
      .select("id")
      .eq("slug", rawCourseSlug)
      .eq("is_published", true)
      .maybeSingle();
    if (!cRes.data) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    courseId = cRes.data.id;
  } else {
    return NextResponse.json(
      { error: "Provide course_id or course_slug." },
      { status: 400 }
    );
  }

  const evalRes = await supabase
    .from("course_evaluations")
    .select(
      "id, course_id, clarity_rating, labs_rating, structure_rating, overall_rating, strengths, improvements, submitted_at"
    )
    .eq("user_id", user.id)
    .eq("course_id", courseId)
    .maybeSingle();

  if (evalRes.error) {
    if (
      evalRes.error.code === "42P01" ||
      evalRes.error.message.includes("course_evaluations")
    ) {
      return NextResponse.json({
        completed: false,
        evaluation: null,
        schemaReady: false,
      });
    }
    return NextResponse.json(
      { error: evalRes.error.message || "Could not check evaluation status." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    completed: Boolean(evalRes.data),
    evaluation: evalRes.data ?? null,
    schemaReady: true,
  });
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
      { error: "Please sign in to submit a course evaluation." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = (await request.json()) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const courseId =
    typeof body.course_id === "string" ? body.course_id.trim() : "";
  if (!UUID_REGEX.test(courseId)) {
    return NextResponse.json({ error: "Invalid course_id." }, { status: 400 });
  }

  const clarityRating = Number(body.clarity_rating);
  const labsRating = Number(body.labs_rating);
  const structureRating = Number(body.structure_rating);
  const overallRating = Number(body.overall_rating);

  if (
    !isValidRating(clarityRating) ||
    !isValidRating(labsRating) ||
    !isValidRating(structureRating) ||
    !isValidRating(overallRating)
  ) {
    return NextResponse.json(
      {
        error:
          "Please rate clarity, applied labs, structure, and overall quality from 1 to 5.",
      },
      { status: 400 }
    );
  }

  const strengths =
    typeof body.strengths === "string" && body.strengths.trim().length > 0
      ? body.strengths.trim().slice(0, 1500)
      : null;
  const improvements =
    typeof body.improvements === "string" && body.improvements.trim().length > 0
      ? body.improvements.trim().slice(0, 1500)
      : null;

  const courseCheck = await supabase
    .from("courses")
    .select("id")
    .eq("id", courseId)
    .eq("is_published", true)
    .maybeSingle();

  if (!courseCheck.data) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const upsertRes = await supabase
    .from("course_evaluations")
    .upsert(
      {
        user_id: user.id,
        course_id: courseId,
        clarity_rating: clarityRating,
        labs_rating: labsRating,
        structure_rating: structureRating,
        overall_rating: overallRating,
        strengths,
        improvements,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id" }
    )
    .select(
      "id, course_id, clarity_rating, labs_rating, structure_rating, overall_rating, strengths, improvements, submitted_at"
    )
    .single();

  if (upsertRes.error) {
    if (
      upsertRes.error.code === "42P01" ||
      upsertRes.error.message.includes("course_evaluations")
    ) {
      return NextResponse.json(
        {
          error:
            "Evaluations table is not ready yet. Run supabase/migrations/019_enrollments_reviews_and_evaluations.sql in Supabase.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: upsertRes.error.message || "Could not submit evaluation." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    completed: true,
    evaluation: upsertRes.data,
  });
}
