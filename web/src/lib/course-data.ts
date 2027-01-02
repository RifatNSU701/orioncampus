import "server-only";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

import {
  CYBERSECURITY_CLASS_META,
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_CLASS_META,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  PHYSICS_SECTOR_SLUG,
  AI_COURSE_SLUG,
  AI_SECTOR_SLUG,
  type ClassMilestoneMeta,
} from "@/lib/course-constants";

export {
  CYBERSECURITY_CLASS_META,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_CLASS_META,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  PHYSICS_SECTOR_SLUG,
  AI_COURSE_SLUG,
  AI_SECTOR_SLUG,
  type ClassMilestoneMeta,
};

export interface CourseTrackOption {
  id: string;
  slug: string;
  title: string;
  shortLabel: string;
  sectorSlug: string;
  sectorTitle: string;
}

export interface CourseSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  levelRange: string;
  sectorSlug: string;
  sectorTitle: string;
}

export interface LabBadgeInfo {
  id: string;
  slug: string;
  title: string;
  labType: string;
}

export interface LessonNavItem {
  id: string;
  slug: string;
  title: string;
  moduleId: string;
  moduleNumber: number;
  yearNumber: number;
  moduleTitle: string;
  phaseTitle: string;
  estimatedMinutes: number;
  orderIndex: number;
}

export interface ModuleWithLesson {
  id: string;
  phaseTitle: string;
  moduleNumber: number;
  yearNumber: number;
  title: string;
  summary: string;
  estimatedMinutes: number;
  lesson: {
    id: string;
    slug: string;
    title: string;
  } | null;
  labs: LabBadgeInfo[];
}

export interface PhaseGroup {
  phaseTitle: string;
  yearNumber: number;
  modules: ModuleWithLesson[];
  totalMinutes: number;
}

export interface CourseHubData {
  configured: boolean;
  error: string | null;
  course: CourseSummary | null;
  availableCourses: CourseTrackOption[];
  phases: PhaseGroup[];
  allLessons: LessonNavItem[];
  completedLessonIds: string[];
  passedLabIds: string[];
  isSignedIn: boolean;
  courseCompletedAt: string | null;
  totalLessons: number;
  totalEstimatedMinutes: number;
}

export interface LessonDetailData extends CourseHubData {
  currentLesson: {
    id: string;
    slug: string;
    title: string;
    contentMarkdown: string;
    keyTakeaways: string[];
    moduleId: string;
    moduleNumber: number;
    yearNumber: number;
    moduleTitle: string;
    phaseTitle: string;
    estimatedMinutes: number;
    labs: LabBadgeInfo[];
  };
  previousLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
}

export function resolveCourseSlugFromTrack(track?: string | null): string {
  const normalized = (track ?? "").trim().toLowerCase();
  if (
    normalized === "cybersecurity" ||
    normalized === CYBERSECURITY_COURSE_SLUG
  ) {
    return CYBERSECURITY_COURSE_SLUG;
  }
  if (
    normalized === ISAD_SECTOR_SLUG ||
    normalized === "isad" ||
    normalized === ISAD_COURSE_SLUG
  ) {
    return ISAD_COURSE_SLUG;
  }
  if (
    normalized === PHYSICS_SECTOR_SLUG ||
    normalized === "elementary-physics" ||
    normalized === PHYSICS_COURSE_SLUG
  ) {
    return PHYSICS_COURSE_SLUG;
  }
  if (
    normalized === AI_SECTOR_SLUG ||
    normalized === "ai" ||
    normalized === AI_COURSE_SLUG
  ) {
    return AI_COURSE_SLUG;
  }
  return NETWORKING_COURSE_SLUG;
}

function getCourseShortLabel(slug: string, sectorTitle?: string): string {
  if (slug === NETWORKING_COURSE_SLUG) return "Networking";
  if (slug === CYBERSECURITY_COURSE_SLUG) return "Cybersecurity";
  if (slug === ISAD_COURSE_SLUG) return "Systems Analysis & Design";
  if (slug === PHYSICS_COURSE_SLUG) return "Physics";
  if (slug === AI_COURSE_SLUG) return "Artificial Intelligence";
  return sectorTitle || slug;
}

interface RawModuleRow {
  id: string;
  phase_title: string;
  module_number: number;
  year_number?: number | null;
  title: string;
  summary: string;
  estimated_minutes: number;
}

export async function fetchCourseHubData(
  courseSlug: string = NETWORKING_COURSE_SLUG
): Promise<CourseHubData> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase environment variables are not configured yet. Add them to web/.env.local to load the live curriculum.",
      course: null,
      availableCourses: [],
      phases: [],
      allLessons: [],
      completedLessonIds: [],
      passedLabIds: [],
      isSignedIn: false,
      courseCompletedAt: null,
      totalLessons: 0,
      totalEstimatedMinutes: 0,
    };
  }

  try {
    const supabase = await createClient();

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    const { data: publishedCourses, error: coursesError } = await supabase
      .from("courses")
      .select(
        "id, slug, title, description, level_range, sectors(slug, title, display_order)"
      )
      .eq("is_published", true);

    if (coursesError) {
      return {
        configured: true,
        error: `Could not load course details: ${coursesError.message}`,
        course: null,
        availableCourses: [],
        phases: [],
        allLessons: [],
        completedLessonIds: [],
        passedLabIds: [],
        isSignedIn: Boolean(user),
        courseCompletedAt: null,
        totalLessons: 0,
        totalEstimatedMinutes: 0,
      };
    }

    const normalizedCourses = (publishedCourses ?? [])
      .map((row) => {
        const rawSector = row.sectors as
          | { slug: string; title: string; display_order: number }
          | Array<{ slug: string; title: string; display_order: number }>
          | null;
        const sector = Array.isArray(rawSector) ? rawSector[0] : rawSector;
        return {
          id: row.id,
          slug: row.slug,
          title: getStandardCourseTitle(row.slug, row.title),
          description: row.description,
          levelRange: row.level_range,
          sectorSlug: sector?.slug ?? row.slug,
          sectorTitle: sector?.title ?? getCourseShortLabel(row.slug),
          displayOrder: sector?.display_order ?? 99,
        };
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);

    const availableCourses: CourseTrackOption[] = normalizedCourses.map(
      (c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        shortLabel: getCourseShortLabel(c.slug, c.sectorTitle),
        sectorSlug: c.sectorSlug,
        sectorTitle: c.sectorTitle,
      })
    );

    const courseRow = normalizedCourses.find((c) => c.slug === courseSlug);

    if (!courseRow) {
      const migrationHint =
        courseSlug === CYBERSECURITY_COURSE_SLUG
          ? "The Cybersecurity course has not been seeded yet. Run supabase/migrations/007_cybersecurity_foundation_and_roadmap.sql in your Supabase SQL editor."
          : courseSlug === ISAD_COURSE_SLUG
            ? "The Systems Analysis & Design course has not been seeded yet. Run supabase/migrations/014_isad_course_roadmap_and_exams.sql in your Supabase SQL editor."
            : courseSlug === PHYSICS_COURSE_SLUG
              ? "Elementary Physics has not been seeded yet. Run supabase/migrations/021_elementary_physics_schema_and_skeleton.sql in your Supabase SQL editor."
              : courseSlug === AI_COURSE_SLUG
                ? "Artificial Intelligence has not been seeded yet. Run supabase/migrations/023_artificial_intelligence_schema_and_skeleton.sql in your Supabase SQL editor."
                : "The Networking course has not been seeded yet. Run supabase/migrations/002_networking_course_seed.sql in your Supabase SQL editor.";
      return {
        configured: true,
        error: migrationHint,
        course: null,
        availableCourses,
        phases: [],
        allLessons: [],
        completedLessonIds: [],
        passedLabIds: [],
        isSignedIn: Boolean(user),
        courseCompletedAt: null,
        totalLessons: 0,
        totalEstimatedMinutes: 0,
      };
    }

    let modules: RawModuleRow[] = [];
    const primaryModulesRes = await supabase
      .from("modules")
      .select(
        "id, phase_title, module_number, year_number, title, summary, estimated_minutes"
      )
      .eq("course_id", courseRow.id)
      .order("module_number", { ascending: true });

    if (primaryModulesRes.error) {
      // Gracefully support databases where migration 007 (year_number) has not run yet.
      if (
        primaryModulesRes.error.code === "42703" ||
        primaryModulesRes.error.message.includes("year_number")
      ) {
        const fallbackModulesRes = await supabase
          .from("modules")
          .select(
            "id, phase_title, module_number, title, summary, estimated_minutes"
          )
          .eq("course_id", courseRow.id)
          .order("module_number", { ascending: true });

        if (fallbackModulesRes.error) {
          return {
            configured: true,
            error: `Could not load course modules: ${fallbackModulesRes.error.message}`,
            course: null,
            availableCourses,
            phases: [],
            allLessons: [],
            completedLessonIds: [],
            passedLabIds: [],
            isSignedIn: Boolean(user),
            courseCompletedAt: null,
            totalLessons: 0,
            totalEstimatedMinutes: 0,
          };
        }

        modules = fallbackModulesRes.data ?? [];
      } else {
        return {
          configured: true,
          error: `Could not load course modules: ${primaryModulesRes.error.message}`,
          course: null,
          availableCourses,
          phases: [],
          allLessons: [],
          completedLessonIds: [],
          passedLabIds: [],
          isSignedIn: Boolean(user),
          courseCompletedAt: null,
          totalLessons: 0,
          totalEstimatedMinutes: 0,
        };
      }
    } else {
      modules = primaryModulesRes.data ?? [];
    }

    const moduleIds = modules.map((m) => m.id);

    const [lessonsRes, labsRes, progressRes, labAttemptsRes, profileRes] =
      await Promise.all([
        moduleIds.length > 0
          ? supabase
              .from("lessons")
              .select("id, module_id, slug, title, order_index")
              .in("module_id", moduleIds)
              .order("order_index", { ascending: true })
          : Promise.resolve({ data: [], error: null }),
        moduleIds.length > 0
          ? supabase
              .from("labs_public")
              .select("id, module_id, slug, title, lab_type")
              .in("module_id", moduleIds)
          : Promise.resolve({ data: [], error: null }),
        user
          ? supabase
              .from("user_lesson_progress")
              .select("lesson_id")
              .eq("user_id", user.id)
          : Promise.resolve({ data: [], error: null }),
        user
          ? supabase
              .from("user_lab_attempts")
              .select("lab_id, passed")
              .eq("user_id", user.id)
              .eq("passed", true)
          : Promise.resolve({ data: [], error: null }),
        user
          ? supabase
              .from("profiles")
              .select("course_completed_at")
              .eq("id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);

    if (lessonsRes.error) {
      return {
        configured: true,
        error: `Could not load course lessons: ${lessonsRes.error.message}`,
        course: null,
        availableCourses,
        phases: [],
        allLessons: [],
        completedLessonIds: [],
        passedLabIds: [],
        isSignedIn: Boolean(user),
        courseCompletedAt: null,
        totalLessons: 0,
        totalEstimatedMinutes: 0,
      };
    }

    const lessonsByModule = new Map<
      string,
      Array<{ id: string; slug: string; title: string; order_index: number }>
    >();
    for (const lesson of lessonsRes.data ?? []) {
      const list = lessonsByModule.get(lesson.module_id) ?? [];
      list.push(lesson);
      lessonsByModule.set(lesson.module_id, list);
    }

    const labsByModule = new Map<string, LabBadgeInfo[]>();
    if (!labsRes.error) {
      for (const lab of labsRes.data ?? []) {
        const list = labsByModule.get(lab.module_id) ?? [];
        list.push({
          id: lab.id,
          slug: lab.slug,
          title: lab.title,
          labType: lab.lab_type,
        });
        labsByModule.set(lab.module_id, list);
      }
    }

    const phaseMap = new Map<string, PhaseGroup>();
    const allLessons: LessonNavItem[] = [];
    let totalEstimatedMinutes = 0;

    for (const mod of modules) {
      const yearNumber =
        typeof mod.year_number === "number" && mod.year_number >= 1
          ? mod.year_number
          : 1;
      totalEstimatedMinutes += mod.estimated_minutes;
      const modLessons = lessonsByModule.get(mod.id) ?? [];
      const firstLesson = modLessons[0] ?? null;

      for (const lesson of modLessons) {
        allLessons.push({
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          moduleId: mod.id,
          moduleNumber: mod.module_number,
          yearNumber,
          moduleTitle: mod.title,
          phaseTitle: mod.phase_title,
          estimatedMinutes: mod.estimated_minutes,
          orderIndex: lesson.order_index,
        });
      }

      const modEntry: ModuleWithLesson = {
        id: mod.id,
        phaseTitle: mod.phase_title,
        moduleNumber: mod.module_number,
        yearNumber,
        title: mod.title,
        summary: mod.summary,
        estimatedMinutes: mod.estimated_minutes,
        lesson: firstLesson
          ? {
              id: firstLesson.id,
              slug: firstLesson.slug,
              title: firstLesson.title,
            }
          : null,
        labs: labsByModule.get(mod.id) ?? [],
      };

      const existingPhase = phaseMap.get(mod.phase_title);
      if (existingPhase) {
        existingPhase.modules.push(modEntry);
        existingPhase.totalMinutes += mod.estimated_minutes;
      } else {
        phaseMap.set(mod.phase_title, {
          phaseTitle: mod.phase_title,
          yearNumber,
          modules: [modEntry],
          totalMinutes: mod.estimated_minutes,
        });
      }
    }

    const courseLessonIdSet = new Set(allLessons.map((l) => l.id));
    const completedLessonIds = (progressRes.data ?? [])
      .map((row) => row.lesson_id)
      .filter((id) => courseLessonIdSet.has(id));

    const passedLabIds = !labAttemptsRes.error
      ? (labAttemptsRes.data ?? []).map((row) => row.lab_id)
      : [];

    const courseCompletedAt =
      courseRow.slug === NETWORKING_COURSE_SLUG
        ? (profileRes.data?.course_completed_at ?? null)
        : allLessons.length > 0 && completedLessonIds.length >= allLessons.length
          ? "completed"
          : null;

    return {
      configured: true,
      error: null,
      course: {
        id: courseRow.id,
        slug: courseRow.slug,
        title: courseRow.title,
        description: courseRow.description,
        levelRange: courseRow.levelRange,
        sectorSlug: courseRow.sectorSlug,
        sectorTitle: courseRow.sectorTitle,
      },
      availableCourses,
      phases: Array.from(phaseMap.values()),
      allLessons,
      completedLessonIds,
      passedLabIds,
      isSignedIn: Boolean(user),
      courseCompletedAt,
      totalLessons: allLessons.length,
      totalEstimatedMinutes,
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading the course.",
      course: null,
      availableCourses: [],
      phases: [],
      allLessons: [],
      completedLessonIds: [],
      passedLabIds: [],
      isSignedIn: false,
      courseCompletedAt: null,
      totalLessons: 0,
      totalEstimatedMinutes: 0,
    };
  }
}

export async function fetchLessonDetailData(
  slug: string
): Promise<LessonDetailData | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();

  const { data: lessonRow, error } = await supabase
    .from("lessons")
    .select(
      "id, slug, title, content_markdown, key_takeaways, module_id, modules!inner(course_id, courses!inner(slug, is_published))"
    )
    .eq("slug", slug)
    .eq("modules.courses.is_published", true)
    .maybeSingle();

  if (error || !lessonRow) {
    return null;
  }

  const rawMod = lessonRow.modules as
    | { course_id: string; courses: { slug: string; is_published: boolean } | Array<{ slug: string; is_published: boolean }> }
    | Array<{ course_id: string; courses: { slug: string; is_published: boolean } | Array<{ slug: string; is_published: boolean }> }>;
  const modObj = Array.isArray(rawMod) ? rawMod[0] : rawMod;
  const courseObj = Array.isArray(modObj?.courses)
    ? modObj?.courses[0]
    : modObj?.courses;
  const courseSlug = courseObj?.slug ?? NETWORKING_COURSE_SLUG;

  const hub = await fetchCourseHubData(courseSlug);
  if (!hub.configured || hub.error || !hub.course) {
    return null;
  }

  const currentIndex = hub.allLessons.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) {
    return null;
  }

  const navItem = hub.allLessons[currentIndex];

  const keyTakeaways = Array.isArray(lessonRow.key_takeaways)
    ? lessonRow.key_takeaways.filter(
        (item): item is string => typeof item === "string"
      )
    : [];

  let moduleLabs: LabBadgeInfo[] = [];
  for (const phase of hub.phases) {
    const matched = phase.modules.find((m) => m.id === lessonRow.module_id);
    if (matched) {
      moduleLabs = matched.labs;
      break;
    }
  }

  return {
    ...hub,
    currentLesson: {
      id: lessonRow.id,
      slug: lessonRow.slug,
      title: lessonRow.title,
      contentMarkdown: lessonRow.content_markdown,
      keyTakeaways,
      moduleId: lessonRow.module_id,
      moduleNumber: navItem.moduleNumber,
      yearNumber: navItem.yearNumber,
      moduleTitle: navItem.moduleTitle,
      phaseTitle: navItem.phaseTitle,
      estimatedMinutes: navItem.estimatedMinutes,
      labs: moduleLabs,
    },
    previousLesson: currentIndex > 0 ? hub.allLessons[currentIndex - 1] : null,
    nextLesson:
      currentIndex < hub.allLessons.length - 1
        ? hub.allLessons[currentIndex + 1]
        : null,
  };
}
