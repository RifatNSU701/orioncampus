import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeTakeaways(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((text) => text.length > 0);
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseAdmin = createAdminClient();
  const [coursesRes, primaryModulesRes, lessonsRes] = await Promise.all([
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .order("title", { ascending: true }),
    supabaseAdmin
      .from("modules")
      .select("id, course_id, year_number, module_number, title, phase_title")
      .order("module_number", { ascending: true }),
    supabaseAdmin
      .from("lessons")
      .select(
        "id, module_id, slug, title, content_markdown, key_takeaways, order_index"
      ),
  ]);

  if (coursesRes.error) {
    return NextResponse.json(
      { error: `Failed to load courses: ${coursesRes.error.message}` },
      { status: 500 }
    );
  }

  let rawModules: Array<{
    id: string;
    course_id: string;
    year_number?: number | null;
    module_number: number;
    title: string;
    phase_title: string;
  }> = [];

  if (primaryModulesRes.error) {
    if (
      primaryModulesRes.error.code === "42703" ||
      primaryModulesRes.error.message.includes("year_number")
    ) {
      const fallbackRes = await supabaseAdmin
        .from("modules")
        .select("id, course_id, module_number, title, phase_title")
        .order("module_number", { ascending: true });
      if (fallbackRes.error) {
        return NextResponse.json(
          { error: `Failed to load modules: ${fallbackRes.error.message}` },
          { status: 500 }
        );
      }
      rawModules = fallbackRes.data ?? [];
    } else {
      return NextResponse.json(
        { error: `Failed to load modules: ${primaryModulesRes.error.message}` },
        { status: 500 }
      );
    }
  } else {
    rawModules = primaryModulesRes.data ?? [];
  }

  if (lessonsRes.error) {
    return NextResponse.json(
      { error: `Failed to load lessons: ${lessonsRes.error.message}` },
      { status: 500 }
    );
  }

  const courses = (coursesRes.data ?? []).sort((a, b) => {
    if (a.slug === "complete-networking-mastery") return -1;
    if (b.slug === "complete-networking-mastery") return 1;
    if (a.slug === "complete-cybersecurity-mastery") return -1;
    if (b.slug === "complete-cybersecurity-mastery") return 1;
    if (a.slug === "complete-isad-mastery") return -1;
    if (b.slug === "complete-isad-mastery") return 1;
    return a.title.localeCompare(b.title);
  });
  const courseRank = new Map<string, number>();
  const courseMap = new Map<string, { slug: string; title: string }>();
  courses.forEach((course, idx) => {
    courseRank.set(course.id, idx);
    courseMap.set(course.id, { slug: course.slug, title: course.title });
  });

  const modules = rawModules
    .map((mod) => {
      const c = courseMap.get(mod.course_id);
      return {
        id: mod.id,
        course_id: mod.course_id,
        course_slug: c?.slug ?? "",
        course_title: c?.title ?? "Course",
        year_number:
          typeof mod.year_number === "number" && mod.year_number >= 1
            ? mod.year_number
            : 1,
        module_number: mod.module_number,
        title: mod.title,
        phase_title: mod.phase_title,
      };
    })
    .sort((a, b) => {
      const rankA = courseRank.get(a.course_id) ?? 99;
      const rankB = courseRank.get(b.course_id) ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return a.module_number - b.module_number;
    });

  const moduleSortIndex = new Map<string, number>();
  modules.forEach((mod, idx) => {
    moduleSortIndex.set(mod.id, idx);
  });

  const lessons = (lessonsRes.data ?? [])
    .map((lesson) => ({
      ...lesson,
      key_takeaways: normalizeTakeaways(lesson.key_takeaways),
    }))
    .sort((a, b) => {
      const idxA = moduleSortIndex.get(a.module_id) ?? 9999;
      const idxB = moduleSortIndex.get(b.module_id) ?? 9999;
      if (idxA !== idxB) return idxA - idxB;
      return (a.order_index ?? 1) - (b.order_index ?? 1);
    });

  return NextResponse.json({
    courses,
    modules,
    lessons,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const moduleId = typeof body.module_id === "string" ? body.module_id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = normalizeSlug(
    typeof body.slug === "string" && body.slug.trim() ? body.slug : title
  );
  const contentMarkdown =
    typeof body.content_markdown === "string" ? body.content_markdown : "";
  const keyTakeaways = normalizeTakeaways(body.key_takeaways);
  const orderIndex =
    typeof body.order_index === "number" && Number.isFinite(body.order_index)
      ? Math.max(1, Math.round(body.order_index))
      : 1;

  if (!UUID_REGEX.test(moduleId)) {
    return NextResponse.json(
      { error: "Please select a valid course module." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Lesson title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!contentMarkdown.trim()) {
    return NextResponse.json(
      { error: "Lesson Markdown content cannot be empty." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: created, error } = await supabaseAdmin
    .from("lessons")
    .insert({
      module_id: moduleId,
      slug,
      title,
      content_markdown: contentMarkdown,
      key_takeaways: keyTakeaways,
      order_index: orderIndex,
    })
    .select(
      "id, module_id, slug, title, content_markdown, key_takeaways, order_index"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not create lesson: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_create_lesson",
    details: { entity: "lesson", slug: created.slug, title: created.title },
  });

  revalidatePath("/course");
  revalidatePath(`/course/${created.slug}`);

  return NextResponse.json({
    lesson: {
      ...created,
      key_takeaways: normalizeTakeaways(created.key_takeaways),
    },
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const moduleId = typeof body.module_id === "string" ? body.module_id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = normalizeSlug(
    typeof body.slug === "string" && body.slug.trim() ? body.slug : title
  );
  const contentMarkdown =
    typeof body.content_markdown === "string" ? body.content_markdown : "";
  const keyTakeaways = normalizeTakeaways(body.key_takeaways);
  const orderIndex =
    typeof body.order_index === "number" && Number.isFinite(body.order_index)
      ? Math.max(1, Math.round(body.order_index))
      : 1;

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lesson ID." }, { status: 400 });
  }
  if (!UUID_REGEX.test(moduleId)) {
    return NextResponse.json(
      { error: "Please select a valid course module." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Lesson title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!contentMarkdown.trim()) {
    return NextResponse.json(
      { error: "Lesson Markdown content cannot be empty." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: existing } = await supabaseAdmin
    .from("lessons")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { data: updated, error } = await supabaseAdmin
    .from("lessons")
    .update({
      module_id: moduleId,
      slug,
      title,
      content_markdown: contentMarkdown,
      key_takeaways: keyTakeaways,
      order_index: orderIndex,
    })
    .eq("id", id)
    .select(
      "id, module_id, slug, title, content_markdown, key_takeaways, order_index"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not update lesson: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_update_lesson",
    details: { entity: "lesson", slug: updated.slug, title: updated.title },
  });

  revalidatePath("/course");
  revalidatePath(`/course/${updated.slug}`);
  if (existing?.slug && existing.slug !== updated.slug) {
    revalidatePath(`/course/${existing.slug}`);
  }

  return NextResponse.json({
    lesson: {
      ...updated,
      key_takeaways: normalizeTakeaways(updated.key_takeaways),
    },
  });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lesson ID." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();
  const { data: target } = await supabaseAdmin
    .from("lessons")
    .select("slug, title")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  const { error } = await supabaseAdmin.from("lessons").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: `Could not delete lesson: ${error.message}` },
      { status: 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_delete_lesson",
    details: { entity: "lesson", slug: target.slug, title: target.title },
  });

  revalidatePath("/course");
  revalidatePath(`/course/${target.slug}`);

  return NextResponse.json({ success: true });
}
