import "server-only";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface CourseSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  levelRange: string;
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
  moduleTitle: string;
  phaseTitle: string;
  estimatedMinutes: number;
  orderIndex: number;
}

export interface ModuleWithLesson {
  id: string;
  phaseTitle: string;
  moduleNumber: number;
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
  modules: ModuleWithLesson[];
  totalMinutes: number;
}

export interface CourseHubData {
  configured: boolean;
  error: string | null;
  course: CourseSummary | null;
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
    moduleTitle: string;
    phaseTitle: string;
    estimatedMinutes: number;
    labs: LabBadgeInfo[];
  };
  previousLesson: LessonNavItem | null;
  nextLesson: LessonNavItem | null;
}

const NETWORKING_COURSE_SLUG = "complete-networking-mastery";

export async function fetchCourseHubData(): Promise<CourseHubData> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase environment variables are not configured yet. Add them to web/.env.local to load the live curriculum.",
      course: null,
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

    const { data: courseRow, error: courseError } = await supabase
      .from("courses")
      .select("id, slug, title, description, level_range")
      .eq("slug", NETWORKING_COURSE_SLUG)
      .eq("is_published", true)
      .maybeSingle();

    if (courseError) {
      return {
        configured: true,
        error: `Could not load course details: ${courseError.message}`,
        course: null,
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

    if (!courseRow) {
      return {
        configured: true,
        error:
          "The Networking course has not been seeded yet. Run supabase/migrations/002_networking_course_seed.sql in your Supabase SQL editor.",
        course: null,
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

    const { data: moduleRows, error: modulesError } = await supabase
      .from("modules")
      .select("id, phase_title, module_number, title, summary, estimated_minutes")
      .eq("course_id", courseRow.id)
      .order("module_number", { ascending: true });

    if (modulesError) {
      return {
        configured: true,
        error: `Could not load course modules: ${modulesError.message}`,
        course: null,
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

    const modules = moduleRows ?? [];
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

    return {
      configured: true,
      error: null,
      course: {
        id: courseRow.id,
        slug: courseRow.slug,
        title: courseRow.title,
        description: courseRow.description,
        levelRange: courseRow.level_range,
      },
      phases: Array.from(phaseMap.values()),
      allLessons,
      completedLessonIds,
      passedLabIds,
      isSignedIn: Boolean(user),
      courseCompletedAt: profileRes.data?.course_completed_at ?? null,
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
  const hub = await fetchCourseHubData();
  if (!hub.configured || hub.error || !hub.course) {
    return null;
  }

  const currentIndex = hub.allLessons.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) {
    return null;
  }

  const navItem = hub.allLessons[currentIndex];
  const supabase = await createClient();

  const { data: lessonRow, error } = await supabase
    .from("lessons")
    .select("id, slug, title, content_markdown, key_takeaways, module_id")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !lessonRow) {
    return null;
  }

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
