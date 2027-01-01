import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStandardCourseTitle } from "@/lib/course-constants";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_LAB_TYPES = new Set([
  "subnetting",
  "packet_flow",
  "cli_terminal",
  "ctf",
  "quiz",
]);

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function hashFlag(rawFlag: string): string {
  return createHash("sha256").update(rawFlag.trim(), "utf8").digest("hex");
}

function toSafeLabResponse(row: {
  id: string;
  module_id: string;
  slug: string;
  title: string;
  lab_type: string;
  instructions_markdown: string;
  config: unknown;
  flag_sha256: string | null;
}) {
  return {
    id: row.id,
    module_id: row.module_id,
    slug: row.slug,
    title: row.title,
    lab_type: row.lab_type,
    instructions_markdown: row.instructions_markdown,
    config:
      row.config && typeof row.config === "object" && !Array.isArray(row.config)
        ? (row.config as Record<string, unknown>)
        : {},
    has_flag: Boolean(row.flag_sha256 && row.flag_sha256.trim().length > 0),
  };
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabaseAdmin = createAdminClient();
  const [coursesRes, modulesRes, labsRes] = await Promise.all([
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .order("title", { ascending: true }),
    supabaseAdmin
      .from("modules")
      .select("id, course_id, module_number, title, phase_title")
      .order("module_number", { ascending: true }),
    supabaseAdmin
      .from("labs")
      .select(
        "id, module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256"
      ),
  ]);

  if (modulesRes.error) {
    return NextResponse.json(
      { error: `Failed to load modules: ${modulesRes.error.message}` },
      { status: 500 }
    );
  }
  if (labsRes.error) {
    return NextResponse.json(
      { error: `Failed to load labs: ${labsRes.error.message}` },
      { status: 500 }
    );
  }

  const courseLookup = new Map<string, { slug: string; title: string }>();
  const courses = (coursesRes.data ?? []).map((c) => {
    const entry = {
      id: c.id,
      slug: c.slug,
      title: getStandardCourseTitle(c.slug, c.title),
    };
    courseLookup.set(c.id, { slug: entry.slug, title: entry.title });
    return entry;
  });

  const enrichedModules = (modulesRes.data ?? []).map((mod) => {
    const course = courseLookup.get(mod.course_id);
    return {
      ...mod,
      course_slug: course?.slug ?? "",
      course_title: course?.title ?? "",
    };
  });

  const moduleNumberById = new Map<string, number>();
  for (const mod of enrichedModules) {
    moduleNumberById.set(mod.id, mod.module_number);
  }

  // Never serialize flag_sha256 to the browser; expose only boolean has_flag.
  const labs = (labsRes.data ?? [])
    .map(toSafeLabResponse)
    .sort((a, b) => {
      const modA = moduleNumberById.get(a.module_id) ?? 999;
      const modB = moduleNumberById.get(b.module_id) ?? 999;
      if (modA !== modB) return modA - modB;
      return a.title.localeCompare(b.title);
    });

  return NextResponse.json({
    courses,
    modules: enrichedModules,
    labs,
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
  const labType = typeof body.lab_type === "string" ? body.lab_type.trim() : "";
  const instructionsMarkdown =
    typeof body.instructions_markdown === "string"
      ? body.instructions_markdown.trim()
      : "";
  const config =
    body.config && typeof body.config === "object" && !Array.isArray(body.config)
      ? (body.config as Record<string, unknown>)
      : null;
  const newFlag =
    typeof body.new_flag === "string" ? body.new_flag.trim() : "";

  if (!UUID_REGEX.test(moduleId)) {
    return NextResponse.json(
      { error: "Please select a valid course module." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Lab title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!ALLOWED_LAB_TYPES.has(labType)) {
    return NextResponse.json(
      { error: "Invalid lab type selected." },
      { status: 400 }
    );
  }
  if (!instructionsMarkdown) {
    return NextResponse.json(
      { error: "Lab instructions cannot be empty." },
      { status: 400 }
    );
  }
  if (!config) {
    return NextResponse.json(
      { error: "Config must be a valid JSON object." },
      { status: 400 }
    );
  }

  const flagSha256 = newFlag.length > 0 ? hashFlag(newFlag) : null;

  const supabaseAdmin = createAdminClient();
  const { data: created, error } = await supabaseAdmin
    .from("labs")
    .insert({
      module_id: moduleId,
      slug,
      title,
      lab_type: labType,
      instructions_markdown: instructionsMarkdown,
      config,
      flag_sha256: flagSha256,
    })
    .select(
      "id, module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not create lab: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_create_lab",
    details: {
      entity: "lab",
      slug: created.slug,
      title: created.title,
      flag_updated: flagSha256 !== null,
    },
  });

  revalidatePath("/labs");
  revalidatePath("/course");
  revalidatePath(`/labs/${created.slug}`);

  return NextResponse.json({ lab: toSafeLabResponse(created) });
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
  const labType = typeof body.lab_type === "string" ? body.lab_type.trim() : "";
  const instructionsMarkdown =
    typeof body.instructions_markdown === "string"
      ? body.instructions_markdown.trim()
      : "";
  const config =
    body.config && typeof body.config === "object" && !Array.isArray(body.config)
      ? (body.config as Record<string, unknown>)
      : null;
  const newFlag =
    typeof body.new_flag === "string" ? body.new_flag.trim() : "";

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lab ID." }, { status: 400 });
  }
  if (!UUID_REGEX.test(moduleId)) {
    return NextResponse.json(
      { error: "Please select a valid course module." },
      { status: 400 }
    );
  }
  if (!title) {
    return NextResponse.json(
      { error: "Lab title is required." },
      { status: 400 }
    );
  }
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json(
      { error: "Slug must use lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }
  if (!ALLOWED_LAB_TYPES.has(labType)) {
    return NextResponse.json(
      { error: "Invalid lab type selected." },
      { status: 400 }
    );
  }
  if (!instructionsMarkdown) {
    return NextResponse.json(
      { error: "Lab instructions cannot be empty." },
      { status: 400 }
    );
  }
  if (!config) {
    return NextResponse.json(
      { error: "Config must be a valid JSON object." },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: existing } = await supabaseAdmin
    .from("labs")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const updates: {
    module_id: string;
    slug: string;
    title: string;
    lab_type: string;
    instructions_markdown: string;
    config: Record<string, unknown>;
    flag_sha256?: string;
  } = {
    module_id: moduleId,
    slug,
    title,
    lab_type: labType,
    instructions_markdown: instructionsMarkdown,
    config,
  };

  // Only rotate flag_sha256 when a non-empty new flag is provided.
  if (newFlag.length > 0) {
    updates.flag_sha256 = hashFlag(newFlag);
  }

  const { data: updated, error } = await supabaseAdmin
    .from("labs")
    .update(updates)
    .eq("id", id)
    .select(
      "id, module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256"
    )
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Could not update lab: ${error.message}` },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_update_lab",
    details: {
      entity: "lab",
      slug: updated.slug,
      title: updated.title,
      flag_rotated: newFlag.length > 0,
    },
  });

  revalidatePath("/labs");
  revalidatePath("/course");
  revalidatePath(`/labs/${updated.slug}`);
  if (existing?.slug && existing.slug !== updated.slug) {
    revalidatePath(`/labs/${existing.slug}`);
  }

  return NextResponse.json({ lab: toSafeLabResponse(updated) });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid lab ID." }, { status: 400 });
  }

  const supabaseAdmin = createAdminClient();
  const { data: target } = await supabaseAdmin
    .from("labs")
    .select("slug, title")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Lab not found." }, { status: 404 });
  }

  const { error } = await supabaseAdmin.from("labs").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: `Could not delete lab: ${error.message}` },
      { status: 500 }
    );
  }

  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_id: auth.admin.id,
    target_user_id: null,
    action: "cms_delete_lab",
    details: { entity: "lab", slug: target.slug, title: target.title },
  });

  revalidatePath("/labs");
  revalidatePath("/course");
  revalidatePath(`/labs/${target.slug}`);

  return NextResponse.json({ success: true });
}
