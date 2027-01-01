import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Sub-module progress saving is not configured yet." },
      { status: 500 }
    );
  }

  let body: { sub_module_id?: unknown; completed?: unknown };
  try {
    body = (await request.json()) as {
      sub_module_id?: unknown;
      completed?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const subModuleId =
    typeof body.sub_module_id === "string" ? body.sub_module_id.trim() : "";
  if (!UUID_REGEX.test(subModuleId) || typeof body.completed !== "boolean") {
    return NextResponse.json(
      { error: "Provide a valid sub_module_id and boolean completed value." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to save your progress." },
      { status: 401 }
    );
  }

  const subRes = await supabase
    .from("sub_modules")
    .select("id, course_id, module_id")
    .eq("id", subModuleId)
    .maybeSingle();

  if (subRes.error) {
    return NextResponse.json(
      { error: "Could not verify the selected sub-module." },
      { status: 500 }
    );
  }

  if (!subRes.data) {
    return NextResponse.json(
      { error: "Sub-module not found." },
      { status: 404 }
    );
  }

  const { course_id: courseId, module_id: moduleId } = subRes.data;
  const nowIso = new Date().toISOString();

  if (body.completed) {
    const upsertRes = await supabase.from("sub_module_progress").upsert(
      {
        user_id: user.id,
        course_id: courseId,
        module_id: moduleId,
        sub_module_id: subModuleId,
        completed: true,
        completed_at: nowIso,
      },
      { onConflict: "user_id,sub_module_id" }
    );

    if (upsertRes.error) {
      return NextResponse.json(
        { error: "Could not save sub-module completion." },
        { status: 500 }
      );
    }

    // Auto-enroll learner in the course (best-effort if table exists).
    await supabase.from("course_enrollments").upsert(
      {
        user_id: user.id,
        course_id: courseId,
        status: "enrolled",
      },
      { onConflict: "user_id,course_id", ignoreDuplicates: true }
    );
  } else {
    const updRes = await supabase
      .from("sub_module_progress")
      .update({ completed: false })
      .eq("user_id", user.id)
      .eq("sub_module_id", subModuleId);

    if (updRes.error) {
      return NextResponse.json(
        { error: "Could not update sub-module completion." },
        { status: 500 }
      );
    }
  }

  // Check whether all sub-modules of this parent module are completed.
  const [allSubsRes, doneSubsRes, modLessonsRes] = await Promise.all([
    supabase
      .from("sub_modules")
      .select("id")
      .eq("module_id", moduleId),
    supabase
      .from("sub_module_progress")
      .select("sub_module_id")
      .eq("user_id", user.id)
      .eq("module_id", moduleId)
      .eq("completed", true),
    supabase
      .from("lessons")
      .select("id")
      .eq("module_id", moduleId),
  ]);

  const totalSubs = allSubsRes.data?.length ?? 0;
  const doneSubsCount = doneSubsRes.data?.length ?? 0;
  const moduleCompleted = totalSubs > 0 && doneSubsCount >= totalSubs;

  const lessonIds = (modLessonsRes.data ?? []).map((l) => l.id);
  if (moduleCompleted && lessonIds.length > 0) {
    await supabase.from("user_lesson_progress").upsert(
      lessonIds.map((lessonId) => ({
        user_id: user.id,
        lesson_id: lessonId,
        completed_at: nowIso,
      })),
      { onConflict: "user_id,lesson_id" }
    );
  } else if (!body.completed && lessonIds.length > 0) {
    await supabase
      .from("user_lesson_progress")
      .delete()
      .eq("user_id", user.id)
      .in("lesson_id", lessonIds);
  }

  return NextResponse.json({
    ok: true,
    sub_module_id: subModuleId,
    completed: body.completed,
    moduleCompleted,
    completedCount: doneSubsCount,
    totalCount: totalSubs,
  });
}
