import "server-only";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface TopicSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  readCount: number;
  relatedLessonId: string | null;
}

export interface RecentTopicItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  lastReadAt: string;
}

export interface TopicLibraryData {
  configured: boolean;
  error: string | null;
  isSignedIn: boolean;
  popularTopics: TopicSummary[];
  recentTopics: RecentTopicItem[];
  allTopics: TopicSummary[];
  availableTags: string[];
}

export interface TopicDetailData {
  topic: TopicSummary & {
    contentMarkdown: string;
    relatedLessonSlug: string | null;
    relatedLessonTitle: string | null;
    relatedModuleNumber: number | null;
  };
  relatedTopics: TopicSummary[];
}

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string");
}

export async function fetchTopicLibraryData(): Promise<TopicLibraryData> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase environment variables are not configured yet. Add them to web/.env.local to load the Topic Library.",
      isSignedIn: false,
      popularTopics: [],
      recentTopics: [],
      allTopics: [],
      availableTags: [],
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: topicRows, error: topicsError } = await supabase
      .from("topics")
      .select("id, slug, title, summary, tags, read_count, related_lesson_id")
      .order("read_count", { ascending: false });

    if (topicsError) {
      return {
        configured: true,
        error: `Could not load topics: ${topicsError.message}`,
        isSignedIn: Boolean(user),
        popularTopics: [],
        recentTopics: [],
        allTopics: [],
        availableTags: [],
      };
    }

    const allTopics: TopicSummary[] = (topicRows ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      tags: normalizeTags(row.tags),
      readCount: typeof row.read_count === "number" ? row.read_count : 0,
      relatedLessonId: row.related_lesson_id ?? null,
    }));

    const topicById = new Map(allTopics.map((topic) => [topic.id, topic]));
    const popularTopics = allTopics.slice(0, 8);

    const tagSet = new Set<string>();
    for (const topic of allTopics) {
      for (const tag of topic.tags) {
        tagSet.add(tag);
      }
    }

    let recentTopics: RecentTopicItem[] = [];
    if (user) {
      const { data: readRows } = await supabase
        .from("topic_reads")
        .select("topic_id, last_read_at")
        .eq("user_id", user.id)
        .order("last_read_at", { ascending: false })
        .limit(6);

      recentTopics = (readRows ?? [])
        .map((row) => {
          const matched = topicById.get(row.topic_id);
          if (!matched) return null;
          return {
            id: matched.id,
            slug: matched.slug,
            title: matched.title,
            summary: matched.summary,
            tags: matched.tags,
            lastReadAt: row.last_read_at,
          };
        })
        .filter((item): item is RecentTopicItem => item !== null);
    }

    return {
      configured: true,
      error: null,
      isSignedIn: Boolean(user),
      popularTopics,
      recentTopics,
      allTopics,
      availableTags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading the Topic Library.",
      isSignedIn: false,
      popularTopics: [],
      recentTopics: [],
      allTopics: [],
      availableTags: [],
    };
  }
}

export async function fetchTopicDetailData(
  slug: string
): Promise<TopicDetailData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();

    const { data: topicRow, error: topicError } = await supabase
      .from("topics")
      .select(
        "id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id"
      )
      .eq("slug", slug)
      .maybeSingle();

    if (topicError || !topicRow) {
      return null;
    }

    const tags = normalizeTags(topicRow.tags);

    let relatedLessonSlug: string | null = null;
    let relatedLessonTitle: string | null = null;
    let relatedModuleNumber: number | null = null;

    if (topicRow.related_lesson_id) {
      const { data: lessonRow } = await supabase
        .from("lessons")
        .select("slug, title, module_id")
        .eq("id", topicRow.related_lesson_id)
        .maybeSingle();

      if (lessonRow) {
        relatedLessonSlug = lessonRow.slug;
        relatedLessonTitle = lessonRow.title;

        const { data: modRow } = await supabase
          .from("modules")
          .select("module_number")
          .eq("id", lessonRow.module_id)
          .maybeSingle();

        relatedModuleNumber = modRow?.module_number ?? null;
      }
    }

    let relatedTopics: TopicSummary[] = [];
    if (tags.length > 0) {
      const { data: relatedRows } = await supabase
        .from("topics")
        .select("id, slug, title, summary, tags, read_count, related_lesson_id")
        .neq("id", topicRow.id)
        .overlaps("tags", tags)
        .order("read_count", { ascending: false })
        .limit(3);

      relatedTopics = (relatedRows ?? []).map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        tags: normalizeTags(row.tags),
        readCount: typeof row.read_count === "number" ? row.read_count : 0,
        relatedLessonId: row.related_lesson_id ?? null,
      }));
    }

    return {
      topic: {
        id: topicRow.id,
        slug: topicRow.slug,
        title: topicRow.title,
        summary: topicRow.summary,
        contentMarkdown: topicRow.content_markdown,
        tags,
        readCount:
          typeof topicRow.read_count === "number" ? topicRow.read_count : 0,
        relatedLessonId: topicRow.related_lesson_id ?? null,
        relatedLessonSlug,
        relatedLessonTitle,
        relatedModuleNumber,
      },
      relatedTopics,
    };
  } catch {
    return null;
  }
}
