import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_TYPES = new Set(["review", "complaint"]);

function toPublicAuthorLabel(fullName: string | null | undefined): string {
  const clean = fullName?.trim() ?? "";
  if (!clean) return "OrionCampus Learner";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawCourseId = searchParams.get("course_id")?.trim() ?? "";
  const rawCourseSlug = searchParams.get("course_slug")?.trim() ?? "";

  const supabase = await createClient();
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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Strictly fetch only published public reviews (never expose complaints or admin_note).
  const publicQueryClient = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createAdminClient()
    : supabase;

  const publicRes = await publicQueryClient
    .from("course_reviews")
    .select("id, user_id, rating, title, comment, created_at")
    .eq("course_id", courseId)
    .eq("feedback_type", "review")
    .order("created_at", { ascending: false })
    .limit(50);

  if (publicRes.error) {
    if (
      publicRes.error.code === "42P01" ||
      publicRes.error.message.includes("course_reviews")
    ) {
      return NextResponse.json({
        reviews: [],
        averageRating: 0,
        reviewCount: 0,
        mySubmissions: [],
        schemaReady: false,
      });
    }
    return NextResponse.json(
      { error: publicRes.error.message || "Could not load reviews." },
      { status: 500 }
    );
  }

  const rawReviews = publicRes.data ?? [];

  // Safely resolve first-name + last-initial labels without leaking emails or user IDs.
  const authorLabels = new Map<string, string>();
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && rawReviews.length > 0) {
    const uniqueIds = Array.from(new Set(rawReviews.map((r) => r.user_id)));
    const adminClient = createAdminClient();
    const { data: profiles } = await adminClient
      .from("profiles")
      .select("id, full_name")
      .in("id", uniqueIds);
    for (const p of profiles ?? []) {
      authorLabels.set(p.id, toPublicAuthorLabel(p.full_name));
    }
  }

  const reviews = rawReviews.map((row) => ({
    id: row.id,
    rating: row.rating,
    title: row.title,
    comment: row.comment,
    created_at: row.created_at,
    author_label: authorLabels.get(row.user_id) ?? "OrionCampus Learner",
  }));

  const reviewCount = reviews.length;
  const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating =
    reviewCount > 0 ? Math.round((ratingSum / reviewCount) * 10) / 10 : 0;

  // Signed-in user's own reviews AND private complaints (including admin_status only).
  let mySubmissions: Array<{
    id: string;
    rating: number;
    feedback_type: string;
    title: string | null;
    comment: string;
    admin_status: string;
    created_at: string;
    updated_at: string;
  }> = [];

  if (user) {
    const myRes = await supabase
      .from("course_reviews")
      .select(
        "id, rating, feedback_type, title, comment, admin_status, created_at, updated_at"
      )
      .eq("course_id", courseId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!myRes.error && myRes.data) {
      mySubmissions = myRes.data;
    }
  }

  return NextResponse.json({
    reviews,
    averageRating,
    reviewCount,
    mySubmissions,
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
      { error: "Please sign in to submit a review or complaint." },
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

  const feedbackType =
    typeof body.feedback_type === "string"
      ? body.feedback_type.trim().toLowerCase()
      : "review";
  if (!ALLOWED_TYPES.has(feedbackType)) {
    return NextResponse.json(
      { error: "feedback_type must be 'review' or 'complaint'." },
      { status: 400 }
    );
  }

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 }
    );
  }

  const title =
    typeof body.title === "string" && body.title.trim().length > 0
      ? body.title.trim().slice(0, 120)
      : null;
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (comment.length < 10 || comment.length > 2000) {
    return NextResponse.json(
      { error: "Feedback comment must be between 10 and 2,000 characters." },
      { status: 400 }
    );
  }

  const courseCheck = await supabase
    .from("courses")
    .select("id")
    .eq("id", courseId)
    .eq("is_published", true)
    .maybeSingle();

  if (!courseCheck.data) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  // Update existing public review for this user+course; insert new row for complaints or first review.
  if (feedbackType === "review") {
    const existing = await supabase
      .from("course_reviews")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .eq("feedback_type", "review")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing.error) {
      if (
        existing.error.code === "42P01" ||
        existing.error.message.includes("course_reviews")
      ) {
        return NextResponse.json(
          {
            error:
              "Reviews table is not installed yet. Run supabase/migrations/019_enrollments_reviews_and_evaluations.sql in Supabase.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: existing.error.message || "Could not verify review." },
        { status: 500 }
      );
    }

    if (existing.data) {
      const updateRes = await supabase
        .from("course_reviews")
        .update({ rating, title, comment })
        .eq("id", existing.data.id)
        .select(
          "id, rating, feedback_type, title, comment, admin_status, created_at, updated_at"
        )
        .single();

      if (updateRes.error) {
        return NextResponse.json(
          { error: updateRes.error.message || "Could not update review." },
          { status: 500 }
        );
      }
      return NextResponse.json({ submission: updateRes.data, updated: true });
    }
  }

  const insertRes = await supabase
    .from("course_reviews")
    .insert({
      user_id: user.id,
      course_id: courseId,
      rating,
      feedback_type: feedbackType,
      title,
      comment,
      admin_status: "open",
      admin_note: null,
    })
    .select(
      "id, rating, feedback_type, title, comment, admin_status, created_at, updated_at"
    )
    .single();

  if (insertRes.error) {
    if (
      insertRes.error.code === "42P01" ||
      insertRes.error.message.includes("course_reviews")
    ) {
      return NextResponse.json(
        {
          error:
            "Reviews table is not installed yet. Run supabase/migrations/019_enrollments_reviews_and_evaluations.sql in Supabase.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: insertRes.error.message || "Could not submit feedback." },
      { status: 500 }
    );
  }

  return NextResponse.json({ submission: insertRes.data, updated: false });
}
