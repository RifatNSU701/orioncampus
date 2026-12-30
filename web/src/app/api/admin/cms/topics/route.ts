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

function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(
        raw
          .map((item) =>
            typeof item === "string" ? item.trim().toLowerCase() : ""
          )
          .filter((tag) => tag.length > 0)
      )
    );
  }
  if (typeof raw === "string") {
    return Array.from(
      new Set(
        raw
          .split(",")
          .map((item) => item.trim().toLowerCase())
          .filter((tag) => tag.length > 0)
      )
    );
  }
  return [];
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseAdmin = createAdminClient();
  const [sectorsRes, topicsRes, lessonsRes] = await Promise.all([
    supabaseAdmin
      .from("sectors")
      .select("id, slug, title, status, display_order")
      .order("display_order", { ascending: true }),
    supabaseAdmin
      .from("topics")
      .select(
        "id, sector_id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id"
      )
      .order("read_count", { ascending: false }),
    supabaseAdmin
      .from("lessons")
      .select("id, title, slug")
      .order("title", { ascending: true }),
  ]);

  if (sectorsRes.error) {
    return NextResponse.json(
      { error: `Failed to load sectors: ${sectorsRes.error.message}` },
      { status: 500 }
    );
  }
  if (topicsRes.error) {
    return NextResponse.json(
      { error: `Failed to load topics: ${topicsRes.error.message}` },
      { status: 500 }
    );
  }
  if (lessonsRes.error) {
    return NextResponse.json(
      { error: `Failed to load lessons: ${lessonsRes.error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    sectors: sectorsRes.data ?? [],
    topics: topicsRes.data ?? [],
    lessons: lessonsRes.data ?? [],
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

  const sectorId = typeof body.sector_id === "string" ? body.sector_id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = normalizeSlug(
    typeof body.slug === "string" && body.slug.trim() ? body.slug : title
  );
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const contentMarkdown =
    typeof body.content_markdown === "string" ? body.content_markdown : "";
  const tags = normalizeTags(body.tags);
  const rawLessonId =
    typeof body.related_lesson_id === "string"
      ? body.related_lesson_id.trim()
      : "";
  const relatedLessonId =
    rawLessonId && UUID_REGEX.test(rawLessonId) ? rawLessonId : null;

  if (!UUID_REGEX.test(sectorId)) {
    return NextResponse.json(
      { error: "Please select a valid sector." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Topic title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!summary) {
    return NextResponse.json(
      { error: "Topic summary is required." },
      { status: 400 }
    );
  }
  if (!contentMarkdown.trim()) {
    return NextResponse.json(
      { error: "Topic Markdown content cannot be empty." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: created, error } = await supabaseAdmin
    .from("topics")
    .insert({
      sector_id: sectorId,
      slug,
      title,
      summary,
      content_markdown: contentMarkdown,
      tags,
      related_lesson_id: relatedLessonId,
    })
    .select(
      "id, sector_id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not create topic: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_create_topic",
    details: { entity: "topic", slug: created.slug, title: created.title },
  });

  revalidatePath("/topics");
  revalidatePath(`/topics/${created.slug}`);

  return NextResponse.json({ topic: created });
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
  const sectorId = typeof body.sector_id === "string" ? body.sector_id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = normalizeSlug(
    typeof body.slug === "string" && body.slug.trim() ? body.slug : title
  );
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const contentMarkdown =
    typeof body.content_markdown === "string" ? body.content_markdown : "";
  const tags = normalizeTags(body.tags);
  const rawLessonId =
    typeof body.related_lesson_id === "string"
      ? body.related_lesson_id.trim()
      : "";
  const relatedLessonId =
    rawLessonId && UUID_REGEX.test(rawLessonId) ? rawLessonId : null;

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid topic ID." }, { status: 400 });
  }
  if (!UUID_REGEX.test(sectorId)) {
    return NextResponse.json(
      { error: "Please select a valid sector." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Topic title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!summary) {
    return NextResponse.json(
      { error: "Topic summary is required." },
      { status: 400 }
    );
  }
  if (!contentMarkdown.trim()) {
    return NextResponse.json(
      { error: "Topic Markdown content cannot be empty." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: existing } = await supabaseAdmin
    .from("topics")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { data: updated, error } = await supabaseAdmin
    .from("topics")
    .update({
      sector_id: sectorId,
      slug,
      title,
      summary,
      content_markdown: contentMarkdown,
      tags,
      related_lesson_id: relatedLessonId,
    })
    .eq("id", id)
    .select(
      "id, sector_id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not update topic: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_update_topic",
    details: { entity: "topic", slug: updated.slug, title: updated.title },
  });

  revalidatePath("/topics");
  revalidatePath(`/topics/${updated.slug}`);
  if (existing?.slug && existing.slug !== updated.slug) {
    revalidatePath(`/topics/${existing.slug}`);
  }

  return NextResponse.json({ topic: updated });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid topic ID." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();
  const { data: target } = await supabaseAdmin
    .from("topics")
    .select("slug, title")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  const { error } = await supabaseAdmin.from("topics").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: `Could not delete topic: ${error.message}` },
      { status: 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_delete_topic",
    details: { entity: "topic", slug: target.slug, title: target.title },
  });

  revalidatePath("/topics");
  revalidatePath(`/topics/${target.slug}`);

  return NextResponse.json({ success: true });
}
