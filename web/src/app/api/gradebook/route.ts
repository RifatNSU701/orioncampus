import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { loadStudentCourseGradebooks } from "@/lib/assessment-queries";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
      { error: "Please sign in to view your gradebook." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawCourseId = searchParams.get("course_id")?.trim() ?? "";

  if (rawCourseId && !UUID_REGEX.test(rawCourseId)) {
    return NextResponse.json(
      { error: "Invalid course_id parameter." },
      { status: 400 }
    );
  }

  try {
    const result = await loadStudentCourseGradebooks(
      supabase,
      user.id,
      rawCourseId || undefined
    );

    if (rawCourseId) {
      const target = result.courses[0];
      if (!target) {
        return NextResponse.json(
          { error: "Course not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        schemaReady: result.schemaReady,
        course: target.course,
        gradebook: target.gradebook,
        items: target.items,
        modulesCompleted: target.modulesCompleted,
        modulesRequired: target.modulesRequired,
        modulesTotal: target.modulesTotal,
        moduleRequirementMet: target.moduleRequirementMet,
        evaluationCompleted: target.evaluationCompleted,
        certificateCode: target.certificateCode,
      });
    }

    return NextResponse.json({
      schemaReady: result.schemaReady,
      courses: result.courses.map((entry) => ({
        course: entry.course,
        gradebook: entry.gradebook,
        items: entry.items,
        modulesCompleted: entry.modulesCompleted,
        modulesRequired: entry.modulesRequired,
        modulesTotal: entry.modulesTotal,
        moduleRequirementMet: entry.moduleRequirementMet,
        evaluationCompleted: entry.evaluationCompleted,
        certificateCode: entry.certificateCode,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load gradebook records.",
      },
      { status: 500 }
    );
  }
}
