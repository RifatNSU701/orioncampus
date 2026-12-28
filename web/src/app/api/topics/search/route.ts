import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Topic search is not configured yet on this server." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") ?? "").trim();
  const rawTag = (searchParams.get("tag") ?? "").trim().toLowerCase();

  try {
    const supabase = await createClient();

    const safeQuery = rawQuery.replace(/[,()%*\\]/g, " ").trim();
    const queryLower = safeQuery.toLowerCase();

    let baseQuery = supabase
      .from("topics")
      .select("id, slug, title, summary, tags, read_count, related_lesson_id")
      .order("read_count", { ascending: false });

    if (rawTag) {
      baseQuery = baseQuery.contains("tags", [rawTag]);
    }

    if (safeQuery) {
      baseQuery = baseQuery.or(
        `title.ilike.%${safeQuery}%,summary.ilike.%${safeQuery}%,content_markdown.ilike.%${safeQuery}%`
      );
    }

    const { data: primaryRows, error: primaryError } = await baseQuery;

    if (primaryError) {
      return NextResponse.json(
        { error: "Could not search topics right now." },
        { status: 500 }
      );
    }

    const merged = new Map<
      string,
      {
        id: string;
        slug: string;
        title: string;
        summary: string;
        tags: string[];
        readCount: number;
        relatedLessonId: string | null;
      }
    >();

    for (const row of primaryRows ?? []) {
      merged.set(row.id, {
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        tags: Array.isArray(row.tags)
          ? row.tags.filter((item): item is string => typeof item === "string")
          : [],
        readCount: typeof row.read_count === "number" ? row.read_count : 0,
        relatedLessonId: row.related_lesson_id ?? null,
      });
    }

    // Also include partial tag matches when searching by keyword.
    if (queryLower) {
      let tagQuery = supabase
        .from("topics")
        .select("id, slug, title, summary, tags, read_count, related_lesson_id")
        .order("read_count", { ascending: false });

      if (rawTag) {
        tagQuery = tagQuery.contains("tags", [rawTag]);
      }

      const { data: allForTagScan } = await tagQuery;
      for (const row of allForTagScan ?? []) {
        if (merged.has(row.id)) continue;
        const rowTags = Array.isArray(row.tags)
          ? row.tags.filter((item): item is string => typeof item === "string")
          : [];
        if (rowTags.some((tag) => tag.toLowerCase().includes(queryLower))) {
          merged.set(row.id, {
            id: row.id,
            slug: row.slug,
            title: row.title,
            summary: row.summary,
            tags: rowTags,
            readCount: typeof row.read_count === "number" ? row.read_count : 0,
            relatedLessonId: row.related_lesson_id ?? null,
          });
        }
      }
    }

    const topics = Array.from(merged.values()).sort(
      (a, b) => b.readCount - a.readCount
    );

    return NextResponse.json({ topics });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while searching topics." },
      { status: 500 }
    );
  }
}
