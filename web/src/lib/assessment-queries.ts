import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getStandardCourseTitle,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  ISAD_SECTOR_SLUG,
  NETWORKING_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  PHYSICS_SECTOR_SLUG,
  AI_COURSE_SLUG,
  AI_SECTOR_SLUG,
} from "@/lib/course-constants";
import {
  calculateCourseGradebook,
  COURSE_PASS_WEIGHTED_PERCENTAGE,
  round2,
  type AssessmentDefinition,
  type AssessmentSession,
  type AssessmentSessionStatus,
  type AssessmentType,
  type CourseGradebook,
  type CourseGradingConfig,
  type RetakeRequest,
  type RetakeRequestStatus,
} from "@/lib/gradebook";

export interface LatestRetakeRequestInfo {
  id: string;
  status: RetakeRequestStatus;
  reason: string;
  extraAttemptsGranted: number;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface StudentAssessmentItem {
  id: string;
  slug: string;
  title: string;
  courseId: string;
  moduleId: string | null;
  subModuleId?: string | null;
  phaseNumber?: number | null;
  moduleNumber: number | null;
  moduleTitle: string | null;
  labId: string | null;
  labSlug: string | null;
  examId: string | null;
  assessmentType: AssessmentType;
  maxMarks: number;
  passingPercentage: number;
  durationMinutes: number;
  maxBaseAttempts: number;
  bestMarks: number;
  bestPercentage: number;
  passed: boolean;
  usedAttempts: number;
  extraAttemptsGranted: number;
  allowedAttempts: number;
  remainingAttempts: number;
  activeSessionId: string | null;
  latestStatus: AssessmentSessionStatus | null;
  latestRetakeRequest: LatestRetakeRequestInfo | null;
}

export interface StudentGradebookSummary {
  gradingModel: "standard_three_tier" | "physics_four_tier";
  moduleWeighted: number;
  moduleAveragePct: number;
  modulePassed: number;
  moduleTotal: number;
  labWeighted: number;
  labAveragePct: number;
  labPassed: number;
  labTotal: number;
  subModuleWeighted: number;
  subModuleAveragePct: number;
  subModulePassed: number;
  subModuleTotal: number;
  quizWeighted: number;
  quizAveragePct: number;
  quizPassed: number;
  quizTotal: number;
  phaseWeighted: number;
  phaseAveragePct: number;
  phasePassed: number;
  phaseTotal: number;
  finalWeighted: number;
  finalBestPct: number;
  finalPassed: boolean;
  finalTotal: number;
  totalWeighted: number;
  passedCourse: boolean;
  certificateEligible: boolean;
  passingThreshold: number;
}

export interface StudentCourseGradebookPayload {
  schemaReady: boolean;
  course: {
    id: string;
    slug: string;
    title: string;
    sectorSlug: string;
    courseHref: string;
  };
  gradebook: StudentGradebookSummary;
  items: StudentAssessmentItem[];
  modulesCompleted: number;
  modulesRequired: number;
  modulesTotal: number;
  moduleRequirementMet: boolean;
  evaluationCompleted: boolean;
  certificateCode: string | null;
  rawGradebook: CourseGradebook;
}

export interface StudentRetakeRequestRecord {
  id: string;
  assessmentId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  assessmentType: AssessmentType | null;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  reason: string;
  status: RetakeRequestStatus;
  extraAttemptsGranted: number;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface ContextualAssessmentBadge {
  assessmentId: string;
  slug: string;
  title: string;
  courseTitle: string;
  maxMarks: number;
  durationMinutes: number;
  passingPercentage: number;
  bestMarks: number;
  bestPercentage: number;
  passed: boolean;
  usedAttempts: number;
  allowedAttempts: number;
  remainingAttempts: number;
  activeSessionId: string | null;
  latestRetakeRequest: LatestRetakeRequestInfo | null;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = error.message ?? "";
  return (
    msg.includes("assessment_definitions") ||
    msg.includes("assessment_sessions") ||
    msg.includes("retake_requests")
  );
}

export function getCourseTrackSlugFromCourseSlug(courseSlug: string): string {
  if (courseSlug === CYBERSECURITY_COURSE_SLUG) return "cybersecurity";
  if (courseSlug === ISAD_COURSE_SLUG) return ISAD_SECTOR_SLUG;
  if (courseSlug === PHYSICS_COURSE_SLUG) return PHYSICS_SECTOR_SLUG;
  if (courseSlug === AI_COURSE_SLUG) return AI_SECTOR_SLUG;
  return "networking";
}

export function getCourseHrefFromCourseSlug(courseSlug: string): string {
  if (courseSlug === CYBERSECURITY_COURSE_SLUG) {
    return "/course?track=cybersecurity";
  }
  if (courseSlug === ISAD_COURSE_SLUG) {
    return `/course?track=${ISAD_SECTOR_SLUG}`;
  }
  if (courseSlug === PHYSICS_COURSE_SLUG) {
    return `/courses/${PHYSICS_COURSE_SLUG}`;
  }
  if (courseSlug === AI_COURSE_SLUG) {
    return `/courses/${AI_COURSE_SLUG}`;
  }
  return "/course";
}

function toSummary(gradebook: CourseGradebook): StudentGradebookSummary {
  return {
    gradingModel: gradebook.gradingModel,
    moduleWeighted: round2(gradebook.moduleExams.weightedScore),
    moduleAveragePct: round2(gradebook.moduleExams.averagePercentage),
    modulePassed: gradebook.moduleExams.passedItems,
    moduleTotal: gradebook.moduleExams.totalItems,
    labWeighted: round2(gradebook.labAssessments.weightedScore),
    labAveragePct: round2(gradebook.labAssessments.averagePercentage),
    labPassed: gradebook.labAssessments.passedItems,
    labTotal: gradebook.labAssessments.totalItems,
    subModuleWeighted: round2(gradebook.subModuleExams?.weightedScore ?? 0),
    subModuleAveragePct: round2(gradebook.subModuleExams?.averagePercentage ?? 0),
    subModulePassed: gradebook.subModuleExams?.passedItems ?? 0,
    subModuleTotal: gradebook.subModuleExams?.totalItems ?? 0,
    quizWeighted: round2(gradebook.moduleQuizzes?.weightedScore ?? 0),
    quizAveragePct: round2(gradebook.moduleQuizzes?.averagePercentage ?? 0),
    quizPassed: gradebook.moduleQuizzes?.passedItems ?? 0,
    quizTotal: gradebook.moduleQuizzes?.totalItems ?? 0,
    phaseWeighted: round2(gradebook.phaseExams?.weightedScore ?? 0),
    phaseAveragePct: round2(gradebook.phaseExams?.averagePercentage ?? 0),
    phasePassed: gradebook.phaseExams?.passedItems ?? 0,
    phaseTotal: gradebook.phaseExams?.totalItems ?? 0,
    finalWeighted: round2(gradebook.courseFinal.weightedScore),
    finalBestPct: round2(gradebook.courseFinal.averagePercentage),
    finalPassed: gradebook.finalExamPassed,
    finalTotal: gradebook.courseFinal.totalItems,
    totalWeighted: round2(gradebook.totalWeightedScore),
    passedCourse: gradebook.coursePassed,
    certificateEligible: gradebook.certificateEligible,
    passingThreshold: COURSE_PASS_WEIGHTED_PERCENTAGE,
  };
}

function buildEmptyGradebook(
  userId: string,
  course: { id: string; slug: string; title: string; sectorSlug: string },
  schemaReady: boolean
): StudentCourseGradebookPayload {
  const empty = calculateCourseGradebook(userId, course.id, [], [], []);
  return {
    schemaReady,
    course: {
      ...course,
      courseHref: getCourseHrefFromCourseSlug(course.slug),
    },
    gradebook: toSummary(empty),
    items: [],
    modulesCompleted: 0,
    modulesRequired: 0,
    modulesTotal: 0,
    moduleRequirementMet: false,
    evaluationCompleted: false,
    certificateCode: null,
    rawGradebook: empty,
  };
}

function normalizeDef(row: Record<string, unknown>): AssessmentDefinition {
  return {
    id: String(row.id),
    course_id: String(row.course_id),
    module_id: typeof row.module_id === "string" ? row.module_id : null,
    sub_module_id:
      typeof row.sub_module_id === "string" ? row.sub_module_id : null,
    phase_number:
      typeof row.phase_number === "number" ? row.phase_number : null,
    lab_id: typeof row.lab_id === "string" ? row.lab_id : null,
    exam_id: typeof row.exam_id === "string" ? row.exam_id : null,
    slug: String(row.slug),
    title: String(row.title),
    assessment_type: row.assessment_type as AssessmentType,
    max_marks: Number(row.max_marks) || 0,
    passing_percentage: Number(row.passing_percentage) || 60,
    duration_minutes: Number(row.duration_minutes) || 0,
    max_base_attempts: Number(row.max_base_attempts) || 3,
    created_at: String(row.created_at ?? ""),
  };
}

function normalizeSession(row: Record<string, unknown>): AssessmentSession {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    assessment_id: String(row.assessment_id),
    course_id: String(row.course_id),
    set_id: String(row.set_id ?? ""),
    set_number: Number(row.set_number) || 1,
    attempt_number: Number(row.attempt_number) || 1,
    question_order: [],
    answers: {},
    grading_breakdown: {},
    score_marks: Number(row.score_marks) || 0,
    max_marks: Number(row.max_marks) || 0,
    percentage: Number(row.percentage) || 0,
    passed: Boolean(row.passed),
    status: (row.status as AssessmentSessionStatus) ?? "in_progress",
    started_at: String(row.started_at ?? ""),
    expires_at: String(row.expires_at ?? ""),
    submitted_at: typeof row.submitted_at === "string" ? row.submitted_at : null,
    violation_count: Number(row.violation_count) || 0,
    violations: [],
    admin_reviewed: Boolean(row.admin_reviewed),
    admin_notes: null,
  };
}

function normalizeRetake(row: Record<string, unknown>): RetakeRequest {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    assessment_id: String(row.assessment_id),
    course_id: String(row.course_id),
    reason: String(row.reason ?? ""),
    status: (row.status as RetakeRequestStatus) ?? "pending",
    extra_attempts_granted: Number(row.extra_attempts_granted) || 0,
    admin_note: typeof row.admin_note === "string" ? row.admin_note : null,
    reviewed_by: typeof row.reviewed_by === "string" ? row.reviewed_by : null,
    reviewed_at: typeof row.reviewed_at === "string" ? row.reviewed_at : null,
    created_at: String(row.created_at ?? ""),
  };
}

export async function loadPublishedCoursesOrdered(supabase: SupabaseClient): Promise<
  Array<{
    id: string;
    slug: string;
    title: string;
    sectorSlug: string;
    courseHref: string;
  }>
> {
  const { data } = await supabase
    .from("courses")
    .select("id, slug, title, sectors(slug, display_order)")
    .eq("is_published", true);

  const canonical = [
    NETWORKING_COURSE_SLUG,
    CYBERSECURITY_COURSE_SLUG,
    ISAD_COURSE_SLUG,
    PHYSICS_COURSE_SLUG,
    AI_COURSE_SLUG,
  ];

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
        title: getStandardCourseTitle(row.slug, row.title),
        sectorSlug: sector?.slug ?? getCourseTrackSlugFromCourseSlug(row.slug),
        displayOrder: sector?.display_order ?? 99,
        courseHref: getCourseHrefFromCourseSlug(row.slug),
      };
    })
    .sort((a, b) => {
      const ai = canonical.indexOf(a.slug);
      const bi = canonical.indexOf(b.slug);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.displayOrder - b.displayOrder;
    })
    .map((entry) => ({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      sectorSlug: entry.sectorSlug,
      courseHref: entry.courseHref,
    }));
}

/**
 * Loads full weighted gradebooks and enriched assessment item summaries for one or all published courses.
 * Safe to invoke with the authenticated user's Supabase client (RLS scopes sessions & requests to auth.uid()).
 */
export async function loadStudentCourseGradebooks(
  supabase: SupabaseClient,
  userId: string | null,
  courseIdFilter?: string
): Promise<{
  schemaReady: boolean;
  courses: StudentCourseGradebookPayload[];
}> {
  const allCourses = await loadPublishedCoursesOrdered(supabase);
  const targetCourses = courseIdFilter
    ? allCourses.filter((c) => c.id === courseIdFilter)
    : allCourses;

  if (targetCourses.length === 0) {
    return { schemaReady: true, courses: [] };
  }

  const courseIds = targetCourses.map((c) => c.id);

  // Load optional grading_config defensively (works cleanly before and after migration 021).
  const gradingConfigByCourseId = new Map<string, CourseGradingConfig | null>();
  const cfgRes = await supabase
    .from("courses")
    .select("id, grading_config")
    .in("id", courseIds);
  if (!cfgRes.error && cfgRes.data) {
    for (const r of cfgRes.data as Array<{
      id: string;
      grading_config?: CourseGradingConfig | null;
    }>) {
      gradingConfigByCourseId.set(r.id, r.grading_config ?? null);
    }
  }

  // Load assessment_definitions defensively with optional sub_module_id & phase_number.
  const defsExtendedRes = await supabase
    .from("assessment_definitions")
    .select(
      "id, course_id, module_id, sub_module_id, phase_number, lab_id, exam_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts, created_at"
    )
    .in("course_id", courseIds)
    .order("created_at", { ascending: true });

  const defsRes =
    defsExtendedRes.error?.code === "42703"
      ? await supabase
          .from("assessment_definitions")
          .select(
            "id, course_id, module_id, lab_id, exam_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts, created_at"
          )
          .in("course_id", courseIds)
          .order("created_at", { ascending: true })
      : defsExtendedRes;

  const [
    modulesRes,
    lessonsRes,
    labsRes,
    sessionsRes,
    requestsRes,
    progressRes,
    evaluationsRes,
    certsRes,
  ] = await Promise.all([
    supabase
      .from("modules")
      .select("id, course_id, module_number, title")
      .in("course_id", courseIds)
      .order("module_number", { ascending: true }),
    supabase.from("lessons").select("id, module_id"),
    supabase.from("labs_public").select("id, module_id, slug"),
    userId
      ? supabase
          .from("assessment_sessions")
          .select(
            "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, score_marks, max_marks, percentage, passed, status, started_at, expires_at, submitted_at, violation_count, admin_reviewed"
          )
          .eq("user_id", userId)
          .in("course_id", courseIds)
          .order("attempt_number", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    userId
      ? supabase
          .from("retake_requests")
          .select(
            "id, user_id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, reviewed_by, reviewed_at, created_at"
          )
          .eq("user_id", userId)
          .in("course_id", courseIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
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
          .in("course_id", courseIds)
      : Promise.resolve({ data: [], error: null }),
    userId
      ? supabase
          .from("certificates")
          .select("course_id, certificate_code")
          .eq("user_id", userId)
          .in("course_id", courseIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (
    isMissingTableError(defsRes.error) ||
    isMissingTableError(sessionsRes.error) ||
    isMissingTableError(requestsRes.error)
  ) {
    return {
      schemaReady: false,
      courses: targetCourses.map((c) => buildEmptyGradebook(userId ?? "", c, false)),
    };
  }

  const defs = (defsRes.data ?? []).map((row) =>
    normalizeDef(row as Record<string, unknown>)
  );
  const sessions = (sessionsRes.data ?? []).map((row) =>
    normalizeSession(row as Record<string, unknown>)
  );
  const requests = (requestsRes.data ?? []).map((row) =>
    normalizeRetake(row as Record<string, unknown>)
  );

  const modules = modulesRes.data ?? [];
  const moduleById = new Map(modules.map((m) => [m.id, m]));
  const labById = new Map((labsRes.data ?? []).map((l) => [l.id, l]));

  const lessonsByModule = new Map<string, string[]>();
  for (const l of lessonsRes.data ?? []) {
    const list = lessonsByModule.get(l.module_id) ?? [];
    list.push(l.id);
    lessonsByModule.set(l.module_id, list);
  }
  const doneLessonSet = new Set(
    (progressRes.data ?? []).map((p) => p.lesson_id)
  );

  const evalCourseSet = new Set(
    !evaluationsRes.error && evaluationsRes.data
      ? evaluationsRes.data.map((e) => e.course_id)
      : []
  );

  const certByCourseId = new Map<string, string>();
  if (!certsRes.error && certsRes.data) {
    for (const c of certsRes.data) {
      if (typeof c.certificate_code === "string" && c.certificate_code) {
        certByCourseId.set(c.course_id, c.certificate_code);
      }
    }
  }

  const latestRetakeByAssessment = new Map<string, LatestRetakeRequestInfo>();
  for (const req of requests) {
    if (!latestRetakeByAssessment.has(req.assessment_id)) {
      latestRetakeByAssessment.set(req.assessment_id, {
        id: req.id,
        status: req.status,
        reason: req.reason,
        extraAttemptsGranted: req.extra_attempts_granted,
        adminNote: req.admin_note,
        createdAt: req.created_at,
        reviewedAt: req.reviewed_at,
      });
    }
  }

  const nowMs = Date.now();
  const activeSessionByAssessment = new Map<string, string>();
  for (const s of sessions) {
    if (s.status === "in_progress") {
      const expMs = new Date(s.expires_at).getTime();
      if (Number.isFinite(expMs) && expMs > nowMs) {
        if (!activeSessionByAssessment.has(s.assessment_id)) {
          activeSessionByAssessment.set(s.assessment_id, s.id);
        }
      }
    }
  }

  const courses: StudentCourseGradebookPayload[] = targetCourses.map((course) => {
    const courseDefs = defs.filter((d) => d.course_id === course.id);
    const courseSessions = sessions.filter((s) => s.course_id === course.id);
    const courseRequests = requests.filter((r) => r.course_id === course.id);
    const rawCfg = gradingConfigByCourseId.get(course.id) ?? null;
    const effectiveCfg: CourseGradingConfig | null =
      rawCfg ??
      (course.slug === PHYSICS_COURSE_SLUG
        ? { model: "physics_four_tier" }
        : null);

    const rawGradebook = calculateCourseGradebook(
      userId ?? "",
      course.id,
      courseDefs,
      courseSessions,
      courseRequests,
      effectiveCfg
    );

    const items: StudentAssessmentItem[] = rawGradebook.items
      .map((item) => {
        const def = item.definition;
        const lab = def.lab_id ? labById.get(def.lab_id) : undefined;
        const modId = def.module_id ?? lab?.module_id ?? null;
        const mod = modId ? moduleById.get(modId) : undefined;
        return {
          id: def.id,
          slug: def.slug,
          title: def.title,
          courseId: def.course_id,
          moduleId: modId,
          subModuleId: def.sub_module_id ?? null,
          phaseNumber: def.phase_number ?? null,
          moduleNumber: mod?.module_number ?? null,
          moduleTitle: mod?.title ?? null,
          labId: def.lab_id,
          labSlug: lab?.slug ?? null,
          examId: def.exam_id,
          assessmentType: def.assessment_type,
          maxMarks: def.max_marks,
          passingPercentage: def.passing_percentage,
          durationMinutes: def.duration_minutes,
          maxBaseAttempts: def.max_base_attempts,
          bestMarks: item.bestScoreMarks,
          bestPercentage: item.bestPercentage,
          passed: item.passed,
          usedAttempts: item.attemptsUsed,
          extraAttemptsGranted: item.extraAttemptsGranted,
          allowedAttempts: item.allowedAttempts,
          remainingAttempts: item.remainingAttempts,
          activeSessionId: activeSessionByAssessment.get(def.id) ?? null,
          latestStatus: item.latestStatus,
          latestRetakeRequest: latestRetakeByAssessment.get(def.id) ?? null,
        };
      })
      .sort((a, b) => {
        const typeOrder: Record<AssessmentType, number> = {
          course_final: 0,
          phase_exam: 1,
          module_exam: 2,
          module_quiz: 3,
          sub_module_exam: 4,
          lab_assessment: 5,
        };
        if (typeOrder[a.assessmentType] !== typeOrder[b.assessmentType]) {
          return typeOrder[a.assessmentType] - typeOrder[b.assessmentType];
        }
        const aMod = a.moduleNumber ?? 9999;
        const bMod = b.moduleNumber ?? 9999;
        if (aMod !== bMod) return aMod - bMod;
        return a.title.localeCompare(b.title);
      });

    const courseModules = modules.filter((m) => m.course_id === course.id);
    let modulesCompleted = 0;
    for (const mod of courseModules) {
      const modLessons = lessonsByModule.get(mod.id) ?? [];
      if (modLessons.length > 0 && modLessons.every((lid) => doneLessonSet.has(lid))) {
        modulesCompleted += 1;
      }
    }
    const modulesTotal = courseModules.length;
    const modulesRequired = modulesTotal > 0 ? Math.ceil(modulesTotal * 0.8) : 0;

    return {
      schemaReady: true,
      course,
      gradebook: toSummary(rawGradebook),
      items,
      modulesCompleted,
      modulesRequired,
      modulesTotal,
      moduleRequirementMet:
        modulesRequired > 0 && modulesCompleted >= modulesRequired,
      evaluationCompleted: evalCourseSet.has(course.id),
      certificateCode: certByCourseId.get(course.id) ?? null,
      rawGradebook,
    };
  });

  return { schemaReady: true, courses };
}

/**
 * Loads the signed-in student's retake requests joined with assessment and course titles.
 */
export async function loadStudentRetakeRequests(
  supabase: SupabaseClient,
  userId: string
): Promise<{ schemaReady: boolean; requests: StudentRetakeRequestRecord[] }> {
  const res = await supabase
    .from("retake_requests")
    .select(
      "id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, created_at, reviewed_at, assessment_definitions(slug, title, assessment_type), courses(slug, title)"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (isMissingTableError(res.error)) {
    return { schemaReady: false, requests: [] };
  }
  if (res.error || !res.data) {
    return { schemaReady: true, requests: [] };
  }

  const requests: StudentRetakeRequestRecord[] = res.data.map((row) => {
    const rawDef = row.assessment_definitions as
      | { slug: string; title: string; assessment_type: AssessmentType }
      | Array<{ slug: string; title: string; assessment_type: AssessmentType }>
      | null;
    const def = Array.isArray(rawDef) ? rawDef[0] : rawDef;

    const rawCourse = row.courses as
      | { slug: string; title: string }
      | Array<{ slug: string; title: string }>
      | null;
    const course = Array.isArray(rawCourse) ? rawCourse[0] : rawCourse;

    return {
      id: row.id,
      assessmentId: row.assessment_id,
      assessmentSlug: def?.slug ?? "",
      assessmentTitle: def?.title ?? "Assessment",
      assessmentType: def?.assessment_type ?? null,
      courseId: row.course_id,
      courseSlug: course?.slug ?? "",
      courseTitle: getStandardCourseTitle(
        course?.slug ?? "",
        course?.title ?? "OrionCampus"
      ),
      reason: row.reason ?? "",
      status: (row.status as RetakeRequestStatus) ?? "pending",
      extraAttemptsGranted: Number(row.extra_attempts_granted) || 0,
      adminNote: typeof row.admin_note === "string" ? row.admin_note : null,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at ?? null,
    };
  });

  return { schemaReady: true, requests };
}

/**
 * Loads the contextual module_exam assessment badge for a single lesson page.
 */
export async function loadModuleAssessmentBadge(
  supabase: SupabaseClient,
  userId: string | null,
  moduleId: string,
  courseTitle: string
): Promise<ContextualAssessmentBadge | null> {
  if (!userId) return null;

  const defRes = await supabase
    .from("assessment_definitions")
    .select(
      "id, course_id, slug, title, max_marks, passing_percentage, duration_minutes, max_base_attempts"
    )
    .eq("module_id", moduleId)
    .eq("assessment_type", "module_exam")
    .maybeSingle();

  if (defRes.error || !defRes.data) {
    return null;
  }

  const def = defRes.data;
  const [sessionsRes, retakesRes] = await Promise.all([
    supabase
      .from("assessment_sessions")
      .select("id, score_marks, percentage, passed, status, expires_at, attempt_number, admin_reviewed")
      .eq("user_id", userId)
      .eq("assessment_id", def.id)
      .order("attempt_number", { ascending: false }),
    supabase
      .from("retake_requests")
      .select("id, status, reason, extra_attempts_granted, admin_note, created_at, reviewed_at")
      .eq("user_id", userId)
      .eq("assessment_id", def.id)
      .order("created_at", { ascending: false }),
  ]);

  const sessions = sessionsRes.data ?? [];
  const retakes = retakesRes.data ?? [];

  const extraGranted = retakes.reduce((sum, r) => {
    if (r.status === "approved" && Number(r.extra_attempts_granted) > 0) {
      return sum + Math.floor(Number(r.extra_attempts_granted));
    }
    return sum;
  }, 0);
  const allowedAttempts = Math.max(1, Number(def.max_base_attempts) || 3) + extraGranted;
  const usedAttempts = sessions.length;
  const remainingAttempts = Math.max(0, allowedAttempts - usedAttempts);

  let bestMarks = 0;
  let bestPercentage = 0;
  let passed = false;
  let activeSessionId: string | null = null;
  const nowMs = Date.now();

  for (const s of sessions) {
    if (
      s.status === "in_progress" &&
      !activeSessionId &&
      new Date(s.expires_at).getTime() > nowMs
    ) {
      activeSessionId = s.id;
    }
    const gradable =
      s.status === "submitted" ||
      s.status === "auto_submitted" ||
      (s.status === "flagged" && s.admin_reviewed);
    if (!gradable) continue;
    const pct = Number(s.percentage) || 0;
    const marks = Number(s.score_marks) || 0;
    if (pct >= bestPercentage) {
      bestPercentage = pct;
      bestMarks = marks;
    }
    if (s.passed || pct >= (Number(def.passing_percentage) || 60)) {
      passed = true;
    }
  }

  const latest = retakes[0];
  return {
    assessmentId: def.id,
    slug: def.slug,
    title: def.title,
    courseTitle,
    maxMarks: Number(def.max_marks) || 25,
    durationMinutes: Number(def.duration_minutes) || 12,
    passingPercentage: Number(def.passing_percentage) || 60,
    bestMarks: round2(bestMarks),
    bestPercentage: round2(bestPercentage),
    passed,
    usedAttempts,
    allowedAttempts,
    remainingAttempts,
    activeSessionId,
    latestRetakeRequest: latest
      ? {
          id: latest.id,
          status: latest.status as RetakeRequestStatus,
          reason: latest.reason ?? "",
          extraAttemptsGranted: Number(latest.extra_attempts_granted) || 0,
          adminNote: typeof latest.admin_note === "string" ? latest.admin_note : null,
          createdAt: latest.created_at,
          reviewedAt: latest.reviewed_at ?? null,
        }
      : null,
  };
}

/**
 * Loads contextual lab_assessment badges keyed by lab_id for signed-in users on /labs.
 */
export async function loadLabAssessmentBadges(
  supabase: SupabaseClient,
  userId: string | null,
  labIds: string[]
): Promise<Map<string, ContextualAssessmentBadge>> {
  const result = new Map<string, ContextualAssessmentBadge>();
  if (!userId || labIds.length === 0) return result;

  const defsRes = await supabase
    .from("assessment_definitions")
    .select(
      "id, course_id, lab_id, slug, title, max_marks, passing_percentage, duration_minutes, max_base_attempts, courses(slug, title)"
    )
    .in("lab_id", labIds)
    .eq("assessment_type", "lab_assessment");

  if (defsRes.error || !defsRes.data || defsRes.data.length === 0) {
    return result;
  }

  const defs = defsRes.data;
  const defIds = defs.map((d) => d.id);

  const [sessionsRes, retakesRes] = await Promise.all([
    supabase
      .from("assessment_sessions")
      .select("id, assessment_id, score_marks, percentage, passed, status, expires_at, attempt_number, admin_reviewed")
      .eq("user_id", userId)
      .in("assessment_id", defIds)
      .order("attempt_number", { ascending: false }),
    supabase
      .from("retake_requests")
      .select("id, assessment_id, status, reason, extra_attempts_granted, admin_note, created_at, reviewed_at")
      .eq("user_id", userId)
      .in("assessment_id", defIds)
      .order("created_at", { ascending: false }),
  ]);

  const sessionsByDef = new Map<string, NonNullable<typeof sessionsRes.data>>();
  for (const s of sessionsRes.data ?? []) {
    const list = sessionsByDef.get(s.assessment_id) ?? [];
    list.push(s);
    sessionsByDef.set(s.assessment_id, list);
  }

  const retakesByDef = new Map<string, NonNullable<typeof retakesRes.data>>();
  for (const r of retakesRes.data ?? []) {
    const list = retakesByDef.get(r.assessment_id) ?? [];
    list.push(r);
    retakesByDef.set(r.assessment_id, list);
  }

  const nowMs = Date.now();
  for (const def of defs) {
    if (!def.lab_id) continue;
    const rawCourse = def.courses as
      | { slug: string; title: string }
      | Array<{ slug: string; title: string }>
      | null;
    const course = Array.isArray(rawCourse) ? rawCourse[0] : rawCourse;
    const courseTitle = getStandardCourseTitle(
      course?.slug ?? "",
      course?.title ?? "OrionCampus"
    );

    const sessions = sessionsByDef.get(def.id) ?? [];
    const retakes = retakesByDef.get(def.id) ?? [];
    const extraGranted = retakes.reduce((sum, r) => {
      if (r.status === "approved" && Number(r.extra_attempts_granted) > 0) {
        return sum + Math.floor(Number(r.extra_attempts_granted));
      }
      return sum;
    }, 0);
    const allowedAttempts = Math.max(1, Number(def.max_base_attempts) || 3) + extraGranted;
    const usedAttempts = sessions.length;

    let bestMarks = 0;
    let bestPercentage = 0;
    let passed = false;
    let activeSessionId: string | null = null;

    for (const s of sessions) {
      if (
        s.status === "in_progress" &&
        !activeSessionId &&
        new Date(s.expires_at).getTime() > nowMs
      ) {
        activeSessionId = s.id;
      }
      const gradable =
        s.status === "submitted" ||
        s.status === "auto_submitted" ||
        (s.status === "flagged" && s.admin_reviewed);
      if (!gradable) continue;
      const pct = Number(s.percentage) || 0;
      const marks = Number(s.score_marks) || 0;
      if (pct >= bestPercentage) {
        bestPercentage = pct;
        bestMarks = marks;
      }
      if (s.passed || pct >= (Number(def.passing_percentage) || 60)) {
        passed = true;
      }
    }

    const latest = retakes[0];
    result.set(def.lab_id, {
      assessmentId: def.id,
      slug: def.slug,
      title: def.title,
      courseTitle,
      maxMarks: Number(def.max_marks) || 15,
      durationMinutes: Number(def.duration_minutes) || 15,
      passingPercentage: Number(def.passing_percentage) || 60,
      bestMarks: round2(bestMarks),
      bestPercentage: round2(bestPercentage),
      passed,
      usedAttempts,
      allowedAttempts,
      remainingAttempts: Math.max(0, allowedAttempts - usedAttempts),
      activeSessionId,
      latestRetakeRequest: latest
        ? {
            id: latest.id,
            status: latest.status as RetakeRequestStatus,
            reason: latest.reason ?? "",
            extraAttemptsGranted: Number(latest.extra_attempts_granted) || 0,
            adminNote: typeof latest.admin_note === "string" ? latest.admin_note : null,
            createdAt: latest.created_at,
            reviewedAt: latest.reviewed_at ?? null,
          }
        : null,
    });
  }

  return result;
}
