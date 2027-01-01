import "server-only";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getStandardCourseTitle } from "@/lib/course-constants";
import {
  loadLabAssessmentBadges,
  type ContextualAssessmentBadge,
} from "@/lib/assessment-queries";

export type LabType =
  | "subnetting"
  | "packet_flow"
  | "cli_terminal"
  | "quiz"
  | "ctf";

export interface LabAttemptSummary {
  passed: boolean;
  score: number;
  attemptsCount: number;
  lastAttemptedAt: string;
}

export interface LabListItem {
  id: string;
  slug: string;
  title: string;
  labType: LabType;
  instructionsMarkdown: string;
  config: Record<string, unknown>;
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  phaseTitle: string;
  courseSlug: string;
  courseTitle: string;
  sectorSlug: string;
  sectorTitle: string;
  lessonSlug: string | null;
  attempt: LabAttemptSummary | null;
  labAssessment?: ContextualAssessmentBadge | null;
}

export interface LabsHubData {
  configured: boolean;
  error: string | null;
  isSignedIn: boolean;
  labs: LabListItem[];
  stats: {
    totalLabs: number;
    passedCount: number;
    averageScore: number;
    totalAttempts: number;
  };
}

export interface LabDetailData {
  isSignedIn: boolean;
  lab: LabListItem;
}

interface RawModuleRow {
  id: string;
  course_id: string;
  module_number: number;
  title: string;
  phase_title: string;
  courses:
    | {
        slug: string;
        title: string;
        sectors:
          | { slug: string; title: string; display_order?: number }
          | Array<{ slug: string; title: string; display_order?: number }>
          | null;
      }
    | Array<{
        slug: string;
        title: string;
        sectors:
          | { slug: string; title: string; display_order?: number }
          | Array<{ slug: string; title: string; display_order?: number }>
          | null;
      }>
    | null;
}

export async function fetchLabsHubData(): Promise<LabsHubData> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase environment variables are not configured yet. Add them to web/.env.local to load the Practice Arena.",
      isSignedIn: false,
      labs: [],
      stats: {
        totalLabs: 0,
        passedCount: 0,
        averageScore: 0,
        totalAttempts: 0,
      },
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: labsRows, error: labsError } = await supabase
      .from("labs_public")
      .select("id, module_id, slug, title, lab_type, instructions_markdown, config");

    if (labsError) {
      return {
        configured: true,
        error: `Could not load practice labs: ${labsError.message}`,
        isSignedIn: Boolean(user),
        labs: [],
        stats: {
          totalLabs: 0,
          passedCount: 0,
          averageScore: 0,
          totalAttempts: 0,
        },
      };
    }

    const rawLabs = labsRows ?? [];
    if (rawLabs.length === 0) {
      return {
        configured: true,
        error: null,
        isSignedIn: Boolean(user),
        labs: [],
        stats: {
          totalLabs: 0,
          passedCount: 0,
          averageScore: 0,
          totalAttempts: 0,
        },
      };
    }

    const moduleIds = Array.from(new Set(rawLabs.map((row) => row.module_id)));

    const [modulesRes, lessonsRes, attemptsRes, assessmentBadgeMap] =
      await Promise.all([
        supabase
          .from("modules")
          .select(
            "id, course_id, module_number, title, phase_title, courses(slug, title, sectors(slug, title, display_order))"
          )
          .in("id", moduleIds),
        supabase
          .from("lessons")
          .select("module_id, slug, order_index")
          .in("module_id", moduleIds)
          .order("order_index", { ascending: true }),
        user
          ? supabase
              .from("user_lab_attempts")
              .select("lab_id, passed, score, attempts_count, last_attempted_at")
              .eq("user_id", user.id)
          : Promise.resolve({ data: [], error: null }),
        user
          ? loadLabAssessmentBadges(
              supabase,
              user.id,
              rawLabs.map((row) => row.id)
            )
          : Promise.resolve(new Map<string, ContextualAssessmentBadge>()),
      ]);

    const moduleMap = new Map<string, RawModuleRow>();
    for (const mod of modulesRes.data ?? []) {
      moduleMap.set(mod.id, mod);
    }

    const lessonSlugByModule = new Map<string, string>();
    for (const lesson of lessonsRes.data ?? []) {
      if (!lessonSlugByModule.has(lesson.module_id)) {
        lessonSlugByModule.set(lesson.module_id, lesson.slug);
      }
    }

    const attemptByLab = new Map<string, LabAttemptSummary>();
    let totalAttempts = 0;
    let passedCount = 0;
    let scoreSum = 0;
    let attemptedLabsCount = 0;

    for (const attempt of attemptsRes.data ?? []) {
      const summary: LabAttemptSummary = {
        passed: Boolean(attempt.passed),
        score: typeof attempt.score === "number" ? attempt.score : 0,
        attemptsCount:
          typeof attempt.attempts_count === "number"
            ? attempt.attempts_count
            : 1,
        lastAttemptedAt: attempt.last_attempted_at,
      };
      attemptByLab.set(attempt.lab_id, summary);
      totalAttempts += summary.attemptsCount;
      if (summary.passed) passedCount += 1;
      scoreSum += summary.score;
      attemptedLabsCount += 1;
    }

    const labs: LabListItem[] = rawLabs
      .map((row) => {
        const mod = moduleMap.get(row.module_id);
        const courseObj = Array.isArray(mod?.courses)
          ? mod?.courses[0]
          : mod?.courses;
        const sectorObj = Array.isArray(courseObj?.sectors)
          ? courseObj?.sectors[0]
          : courseObj?.sectors;
        return {
          id: row.id,
          slug: row.slug,
          title: row.title,
          labType: row.lab_type as LabType,
          instructionsMarkdown: row.instructions_markdown,
          config:
            row.config && typeof row.config === "object"
              ? (row.config as Record<string, unknown>)
              : {},
          moduleId: row.module_id,
          moduleNumber: mod?.module_number ?? 0,
          moduleTitle: mod?.title ?? "Course Module",
          phaseTitle: mod?.phase_title ?? "OrionCampus Course",
          courseSlug: courseObj?.slug ?? "complete-networking-mastery",
          courseTitle: getStandardCourseTitle(
            courseObj?.slug ?? "complete-networking-mastery",
            courseObj?.title
          ),
          sectorSlug: sectorObj?.slug ?? "networking",
          sectorTitle: sectorObj?.title ?? "Networking",
          lessonSlug: lessonSlugByModule.get(row.module_id) ?? null,
          attempt: attemptByLab.get(row.id) ?? null,
          labAssessment: assessmentBadgeMap.get(row.id) ?? null,
        };
      })
      .sort((a, b) => {
        if (a.sectorSlug !== b.sectorSlug) {
          if (a.sectorSlug === "networking") return -1;
          if (b.sectorSlug === "networking") return 1;
          return a.sectorSlug.localeCompare(b.sectorSlug);
        }
        return a.moduleNumber - b.moduleNumber || a.title.localeCompare(b.title);
      });

    return {
      configured: true,
      error: null,
      isSignedIn: Boolean(user),
      labs,
      stats: {
        totalLabs: labs.length,
        passedCount,
        averageScore:
          attemptedLabsCount > 0 ? Math.round(scoreSum / attemptedLabsCount) : 0,
        totalAttempts,
      },
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading practice labs.",
      isSignedIn: false,
      labs: [],
      stats: {
        totalLabs: 0,
        passedCount: 0,
        averageScore: 0,
        totalAttempts: 0,
      },
    };
  }
}

export async function fetchLabDetailData(
  slug: string
): Promise<LabDetailData | null> {
  const hub = await fetchLabsHubData();
  if (!hub.configured || hub.error) {
    return null;
  }

  const matched = hub.labs.find((lab) => lab.slug === slug);
  if (!matched) {
    return null;
  }

  return {
    isSignedIn: hub.isSignedIn,
    lab: matched,
  };
}
