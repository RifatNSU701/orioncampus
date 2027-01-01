import "server-only";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";
import {
  FALLBACK_EXAM_DEFINITIONS,
  NETWORKING_FINAL_EXAM_SLUG,
} from "@/lib/exam-catalog";
import type {
  ExamDefinition,
  ExamEligibilityStatus,
  ExamPriorRequirement,
  PastExamAttempt,
} from "@/lib/exam-types";

interface CourseRecord {
  id: string;
  slug: string;
  title: string;
  sectorSlug: string;
  displayOrder: number;
}

interface ModuleRecord {
  id: string;
  courseId: string;
  classNumber: number;
  moduleNumber: number;
}

interface AttemptRecord {
  id: string;
  courseSlug: string;
  examSlug: string | null;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  certificateCode: string | null;
  completedAt: string;
}

export interface CourseExamsBundle {
  course: CourseRecord;
  exams: ExamEligibilityStatus[];
}

export interface SingleExamContext {
  status: ExamEligibilityStatus;
  courseHref: string;
  pastAttempts: PastExamAttempt[];
}

function getCourseHrefFromSlug(courseSlug: string): string {
  if (courseSlug === NETWORKING_COURSE_SLUG) return "/course";
  if (courseSlug === "complete-cybersecurity-mastery") {
    return "/course?track=cybersecurity";
  }
  if (courseSlug === ISAD_COURSE_SLUG) {
    return `/course?track=${ISAD_SECTOR_SLUG}`;
  }
  return `/course?track=${encodeURIComponent(courseSlug)}`;
}

function attemptMatchesExam(
  attempt: AttemptRecord,
  exam: ExamDefinition
): boolean {
  if (attempt.examSlug) {
    return attempt.examSlug === exam.slug;
  }
  // Backward compatibility for Networking attempts recorded before migration 008.
  return (
    exam.slug === NETWORKING_FINAL_EXAM_SLUG &&
    attempt.courseSlug === NETWORKING_COURSE_SLUG
  );
}

async function loadPublishedCourses(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<CourseRecord[]> {
  const { data } = await supabase
    .from("courses")
    .select("id, slug, title, sectors(slug, display_order)")
    .eq("is_published", true);

  return (data ?? [])
    .map((row) => {
      const rawSector = row.sectors as
        | { slug: string; display_order: number }
        | Array<{ slug: string; display_order: number }>
        | null;
      const sector = Array.isArray(rawSector) ? rawSector[0] : rawSector;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        sectorSlug: sector?.slug ?? row.slug,
        displayOrder: sector?.display_order ?? 99,
      };
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

async function loadExamsForCourses(
  supabase: Awaited<ReturnType<typeof createClient>>,
  courses: CourseRecord[]
): Promise<ExamDefinition[]> {
  if (courses.length === 0) return [];
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const courseSlugMap = new Map(courses.map((c) => [c.slug, c]));

  const { data, error } = await supabase
    .from("exams")
    .select(
      "id, course_id, slug, title, exam_type, class_number, sequence_order, min_module_completion_pct, pass_score_pct, question_count, time_limit_minutes, unlocks_certificate"
    )
    .in(
      "course_id",
      courses.map((c) => c.id)
    )
    .order("sequence_order", { ascending: true });

  if (!error && data && data.length > 0) {
    return data
      .map((row) => {
        const course = courseMap.get(row.course_id);
        if (!course) return null;
        return {
          id: row.id,
          courseId: row.course_id,
          courseSlug: course.slug,
          courseTitle: course.title,
          slug: row.slug,
          title: row.title,
          examType: row.exam_type as "class_final" | "course_final",
          classNumber:
            typeof row.class_number === "number" ? row.class_number : null,
          sequenceOrder: row.sequence_order,
          minModuleCompletionPct: row.min_module_completion_pct,
          passScorePct: row.pass_score_pct,
          questionCount: row.question_count,
          timeLimitMinutes: row.time_limit_minutes,
          unlocksCertificate: Boolean(row.unlocks_certificate),
        };
      })
      .filter((item): item is ExamDefinition => item !== null);
  }

  // Fallback definitions so locking works cleanly even before migration 008 is executed.
  const defs: ExamDefinition[] = [];
  for (const seed of FALLBACK_EXAM_DEFINITIONS) {
    const course = courseSlugMap.get(seed.courseSlug);
    if (!course) continue;
    defs.push({
      id: null,
      courseId: course.id,
      courseSlug: course.slug,
      courseTitle: course.title,
      slug: seed.slug,
      title: seed.title,
      examType: seed.examType,
      classNumber: seed.classNumber,
      sequenceOrder: seed.sequenceOrder,
      minModuleCompletionPct: seed.minModuleCompletionPct,
      passScorePct: seed.passScorePct,
      questionCount: seed.questionCount,
      timeLimitMinutes: seed.timeLimitMinutes,
      unlocksCertificate: seed.unlocksCertificate,
    });
  }
  return defs;
}

async function loadModulesForCourses(
  supabase: Awaited<ReturnType<typeof createClient>>,
  courseIds: string[]
): Promise<ModuleRecord[]> {
  if (courseIds.length === 0) return [];

  const primaryRes = await supabase
    .from("modules")
    .select("id, course_id, year_number, module_number")
    .in("course_id", courseIds)
    .order("module_number", { ascending: true });

  if (!primaryRes.error) {
    return (primaryRes.data ?? []).map((row) => ({
      id: row.id,
      courseId: row.course_id,
      classNumber:
        typeof row.year_number === "number" && row.year_number >= 1
          ? row.year_number
          : 1,
      moduleNumber: row.module_number,
    }));
  }

  // Fallback when migration 007 (year_number) has not been applied yet.
  const fallbackRes = await supabase
    .from("modules")
    .select("id, course_id, module_number")
    .in("course_id", courseIds)
    .order("module_number", { ascending: true });

  return (fallbackRes.data ?? []).map((row) => ({
    id: row.id,
    courseId: row.course_id,
    classNumber: 1,
    moduleNumber: row.module_number,
  }));
}

async function loadUserAttempts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<AttemptRecord[]> {
  const primaryRes = await supabase
    .from("exam_attempts")
    .select(
      "id, course_slug, exam_slug, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
    )
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });

  if (!primaryRes.error) {
    return (primaryRes.data ?? []).map((row) => ({
      id: row.id,
      courseSlug: row.course_slug,
      examSlug: row.exam_slug ?? null,
      scorePercent: row.score_percent,
      correctCount: row.correct_count,
      totalQuestions: row.total_questions,
      passed: Boolean(row.passed),
      certificateCode: row.certificate_code ?? null,
      completedAt: row.completed_at,
    }));
  }

  // Fallback before migration 008 adds exam_slug.
  const fallbackRes = await supabase
    .from("exam_attempts")
    .select(
      "id, course_slug, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
    )
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });

  return (fallbackRes.data ?? []).map((row) => ({
    id: row.id,
    courseSlug: row.course_slug,
    examSlug: null,
    scorePercent: row.score_percent,
    correctCount: row.correct_count,
    totalQuestions: row.total_questions,
    passed: Boolean(row.passed),
    certificateCode: row.certificate_code ?? null,
    completedAt: row.completed_at,
  }));
}

function evaluateCourseExams(
  course: CourseRecord,
  courseExams: ExamDefinition[],
  courseModules: ModuleRecord[],
  lessonIdsByModule: Map<string, string[]>,
  completedLessonSet: Set<string>,
  evaluatedCourseIds: Set<string>,
  attempts: AttemptRecord[],
  isSignedIn: boolean
): ExamEligibilityStatus[] {
  const sortedExams = [...courseExams].sort(
    (a, b) => a.sequenceOrder - b.sequenceOrder
  );

  // Determine completion state per module (a module is complete when it has >=1 lesson and all lessons are completed).
  const completedModuleIds = new Set<string>();
  for (const mod of courseModules) {
    const modLessons = lessonIdsByModule.get(mod.id) ?? [];
    if (
      modLessons.length > 0 &&
      modLessons.every((lessonId) => completedLessonSet.has(lessonId))
    ) {
      completedModuleIds.add(mod.id);
    }
  }

  const passedSlugSet = new Set<string>();
  for (const exam of sortedExams) {
    const hasPassed = attempts.some(
      (att) => att.passed && attemptMatchesExam(att, exam)
    );
    if (hasPassed) {
      passedSlugSet.add(exam.slug);
    }
  }

  return sortedExams.map((exam) => {
    const scopedModules =
      exam.examType === "class_final" && exam.classNumber !== null
        ? courseModules.filter((m) => m.classNumber === exam.classNumber)
        : courseModules;

    const modulesTotal = scopedModules.length;
    const modulesCompleted = isSignedIn
      ? scopedModules.filter((m) => completedModuleIds.has(m.id)).length
      : 0;
    const modulesRequired =
      modulesTotal > 0
        ? Math.ceil((exam.minModuleCompletionPct / 100) * modulesTotal)
        : 0;
    const moduleRequirementMet =
      isSignedIn && modulesTotal > 0 && modulesCompleted >= modulesRequired;

    const priorExams: ExamPriorRequirement[] = sortedExams
      .filter((other) => other.sequenceOrder < exam.sequenceOrder)
      .map((other) => ({
        slug: other.slug,
        title: other.title,
        sequenceOrder: other.sequenceOrder,
        passed: isSignedIn && passedSlugSet.has(other.slug),
      }));

    const missingPriorExams = priorExams.filter((p) => !p.passed);
    const priorExamsMet = isSignedIn && missingPriorExams.length === 0;

    const evaluationRequired = exam.examType === "course_final";
    const evaluationCompleted =
      isSignedIn && evaluatedCourseIds.has(exam.courseId);
    const evaluationRequirementMet = !evaluationRequired || evaluationCompleted;

    const matchingAttempts = isSignedIn
      ? attempts.filter((att) => attemptMatchesExam(att, exam))
      : [];
    const passed = matchingAttempts.some((att) => att.passed);
    const bestScorePercent =
      matchingAttempts.length > 0
        ? matchingAttempts.reduce(
            (best, curr) => Math.max(best, curr.scorePercent),
            0
          )
        : null;
    const certAttempt =
      matchingAttempts.find((att) => att.passed && att.certificateCode) ?? null;

    const lockReasons: string[] = [];
    if (!isSignedIn) {
      lockReasons.push(
        "Sign in to track your completed modules and unlock this exam."
      );
    } else {
      if (!moduleRequirementMet) {
        const remaining = Math.max(0, modulesRequired - modulesCompleted);
        const scopeLabel =
          exam.examType === "class_final" && exam.classNumber !== null
            ? `Class ${exam.classNumber}`
            : "this course";
        lockReasons.push(
          `Complete at least ${exam.minModuleCompletionPct}% of ${scopeLabel} (${modulesCompleted} / ${modulesRequired} required modules done; ${remaining} more needed).`
        );
      }
      if (!priorExamsMet) {
        const names = missingPriorExams.map((p) => p.title).join(", ");
        lockReasons.push(`Pass required earlier exam(s) first: ${names}.`);
      }
      if (evaluationRequired && !evaluationCompleted) {
        lockReasons.push(
          "Submit the mandatory Course Evaluation before starting this Course Final Exam."
        );
      }
    }

    const unlocked =
      isSignedIn &&
      moduleRequirementMet &&
      priorExamsMet &&
      evaluationRequirementMet;

    return {
      exam,
      isSignedIn,
      unlocked,
      passed,
      bestScorePercent,
      attemptCount: matchingAttempts.length,
      certificateCode: certAttempt?.certificateCode ?? null,
      modulesCompleted,
      modulesTotal,
      modulesRequired,
      moduleRequirementMet,
      priorExams,
      missingPriorExams,
      priorExamsMet,
      evaluationRequired,
      evaluationCompleted,
      evaluationRequirementMet,
      lockReasons,
    };
  });
}

export async function getAllCourseExamsWithEligibility(
  userId: string | null
): Promise<CourseExamsBundle[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const courses = await loadPublishedCourses(supabase);
  if (courses.length === 0) return [];

  const courseIds = courses.map((c) => c.id);
  const [exams, modules, progressRes, evaluationsRes, attempts] =
    await Promise.all([
      loadExamsForCourses(supabase, courses),
      loadModulesForCourses(supabase, courseIds),
      userId
        ? supabase
            .from("user_lesson_progress")
            .select("lesson_id")
            .eq("user_id", userId)
        : Promise.resolve({ data: [], error: null }),
      userId
        ? supabase
            .from("course_evaluations")
            .select("course_id")
            .eq("user_id", userId)
        : Promise.resolve({ data: [], error: null }),
      userId ? loadUserAttempts(supabase, userId) : Promise.resolve([]),
    ]);

  const moduleIds = modules.map((m) => m.id);
  const lessonsRes =
    moduleIds.length > 0
      ? await supabase
          .from("lessons")
          .select("id, module_id")
          .in("module_id", moduleIds)
      : { data: [], error: null };

  const lessonIdsByModule = new Map<string, string[]>();
  for (const lesson of lessonsRes.data ?? []) {
    const list = lessonIdsByModule.get(lesson.module_id) ?? [];
    list.push(lesson.id);
    lessonIdsByModule.set(lesson.module_id, list);
  }

  const completedLessonSet = new Set(
    (progressRes.data ?? []).map((row) => row.lesson_id)
  );
  const evaluatedCourseIds = new Set(
    !evaluationsRes.error && evaluationsRes.data
      ? evaluationsRes.data.map((row) => row.course_id)
      : []
  );

  return courses
    .map((course) => {
      const courseExams = exams.filter((e) => e.courseId === course.id);
      if (courseExams.length === 0) return null;
      const courseModules = modules.filter((m) => m.courseId === course.id);
      const statuses = evaluateCourseExams(
        course,
        courseExams,
        courseModules,
        lessonIdsByModule,
        completedLessonSet,
        evaluatedCourseIds,
        attempts,
        Boolean(userId)
      );
      return {
        course,
        exams: statuses,
      };
    })
    .filter((bundle): bundle is CourseExamsBundle => bundle !== null);
}

export async function getCourseExamsWithEligibility(
  courseSlug: string,
  userId: string | null
): Promise<ExamEligibilityStatus[]> {
  const bundles = await getAllCourseExamsWithEligibility(userId);
  const match = bundles.find((b) => b.course.slug === courseSlug);
  return match?.exams ?? [];
}

export async function getSingleExamContext(
  examSlug: string,
  userId: string | null
): Promise<SingleExamContext | null> {
  if (!isSupabaseConfigured()) return null;

  const bundles = await getAllCourseExamsWithEligibility(userId);
  for (const bundle of bundles) {
    const matched = bundle.exams.find((item) => item.exam.slug === examSlug);
    if (!matched) continue;

    let pastAttempts: PastExamAttempt[] = [];
    if (userId) {
      const supabase = await createClient();
      const allAttempts = await loadUserAttempts(supabase, userId);
      pastAttempts = allAttempts
        .filter((att) => attemptMatchesExam(att, matched.exam))
        .map((att) => ({
          id: att.id,
          examSlug: matched.exam.slug,
          scorePercent: att.scorePercent,
          correctCount: att.correctCount,
          totalQuestions: att.totalQuestions,
          passed: att.passed,
          certificateCode: att.certificateCode,
          completedAt: att.completedAt,
        }));
    }

    return {
      status: matched,
      courseHref: getCourseHrefFromSlug(bundle.course.slug),
      pastAttempts,
    };
  }

  return null;
}

export async function checkExamEligibility(
  examSlug: string,
  userId: string | null
): Promise<ExamEligibilityStatus | null> {
  const context = await getSingleExamContext(examSlug, userId);
  return context?.status ?? null;
}
