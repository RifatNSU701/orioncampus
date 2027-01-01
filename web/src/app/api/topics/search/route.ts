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
  const rawSector = (searchParams.get("sector") ?? "").trim().toLowerCase();

  try {
    const supabase = await createClient();

    const { data: sectorRows } = await supabase
      .from("sectors")
      .select("id, slug, title");

    const sectorById = new Map<string, { slug: string; name: string }>();
    let filterSectorId: string | null = null;
    for (const sec of sectorRows ?? []) {
      sectorById.set(sec.id, { slug: sec.slug, name: sec.title });
      if (rawSector && rawSector !== "all" && sec.slug.toLowerCase() === rawSector) {
        filterSectorId = sec.id;
      }
    }

    if (rawSector && rawSector !== "all" && !filterSectorId) {
      return NextResponse.json({ topics: [] });
    }

    const safeQuery = rawQuery.replace(/[,()%*\\]/g, " ").trim();
    const queryLower = safeQuery.toLowerCase();

    let baseQuery = supabase
      .from("topics")
      .select(
        "id, sector_id, slug, title, summary, tags, read_count, related_lesson_id"
      )
      .order("read_count", { ascending: false });

    if (filterSectorId) {
      baseQuery = baseQuery.eq("sector_id", filterSectorId);
    }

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
        sectorSlug: string;
        sectorName: string;
      }
    >();

    for (const row of primaryRows ?? []) {
      const sector = sectorById.get(row.sector_id) ?? {
        slug: "networking",
        name: "Networking",
      };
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
        sectorSlug: sector.slug,
        sectorName: sector.name,
      });
    }

    // Also include partial tag matches when searching by keyword.
    if (queryLower) {
      let tagQuery = supabase
        .from("topics")
        .select(
          "id, sector_id, slug, title, summary, tags, read_count, related_lesson_id"
        )
        .order("read_count", { ascending: false });

      if (filterSectorId) {
        tagQuery = tagQuery.eq("sector_id", filterSectorId);
      }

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
          const sector = sectorById.get(row.sector_id) ?? {
            slug: "networking",
            name: "Networking",
          };
          merged.set(row.id, {
            id: row.id,
            slug: row.slug,
            title: row.title,
            summary: row.summary,
            tags: rowTags,
            readCount: typeof row.read_count === "number" ? row.read_count : 0,
            relatedLessonId: row.related_lesson_id ?? null,
            sectorSlug: sector.slug,
            sectorName: sector.name,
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
