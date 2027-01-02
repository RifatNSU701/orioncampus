import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  AI_COURSE_SLUG,
} from "@/lib/course-constants";
import {
  calculateCourseGradebook,
  type AssessmentDefinition,
  type AssessmentSession,
  type AssessmentSessionStatus,
  type AssessmentType,
  type RetakeRequest,
  type RetakeRequestStatus,
} from "@/lib/gradebook";

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  completedUsers: number;
  newLast7Days: number;
  totalLessons: number;
  totalModulesCompleted: number;
  totalExamsPassed: number;
  totalCertificatesIssued: number;
}

export interface AdminCourseProgress {
  course_id: string;
  course_slug: string;
  course_title: string;
  enrollment_status: "none" | "enrolled" | "completed" | "dropped";
  modules_completed: number;
  modules_total: number;
  lessons_completed: number;
  lessons_total: number;
  labs_passed: number;
  labs_total: number;
  exams_passed: number;
  evaluation_completed: boolean;
  evaluation_submitted_at: string | null;
  weighted_module_score: number;
  weighted_lab_score: number;
  weighted_sub_module_score?: number;
  weighted_quiz_score?: number;
  weighted_phase_score?: number;
  weighted_final_score: number;
  weighted_total_score: number;
  weighted_passed: boolean;
  grading_model?: "standard_three_tier" | "physics_four_tier";
  certificate_code: string | null;
  certificate_score_percent: number | null;
  certificate_issued_by_admin: boolean;
  certificate_issued_at: string | null;
  certificate_admin_reason: string | null;
}

export interface AdminExamAttemptRow {
  id: string;
  user_id: string;
  student_name: string;
  student_email: string;
  course_slug: string;
  course_title: string;
  exam_slug: string | null;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  certificate_code: string | null;
  completed_at: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  phone_country_code: string | null;
  phone_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  occupation: string | null;
  institute: string | null;
  avatar_url: string | null;
  role: "student" | "admin";
  status: "active" | "suspended";
  created_at: string;
  updated_at: string | null;
  last_active_at: string;
  course_completed_at: string | null;
  lessons_completed: number;
  modules_completed: number;
  labs_passed: number;
  average_score: number;
  best_exam_score: number | null;
  exams_passed: number;
  exam_attempts_count: number;
  certificate_code: string | null;
  certificate_codes: string[];
  course_progress: AdminCourseProgress[];
}

export interface AdminAuditLogRow {
  id: string;
  admin_id: string | null;
  admin_label: string;
  target_user_id: string | null;
  target_label: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminDashboardPayload {
  stats: AdminDashboardStats;
  users: AdminUserRow[];
  examAttempts: AdminExamAttemptRow[];
  auditLogs: AdminAuditLogRow[];
  profileSchemaReady: boolean;
  assessmentSchemaReady: boolean;
  pendingRetakeCount: number;
}

interface RawProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone_country_code?: string | null;
  phone_number?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  occupation?: string | null;
  institute?: string | null;
  avatar_url?: string | null;
  role: "student" | "admin";
  status: "active" | "suspended";
  created_at: string;
  updated_at?: string | null;
  last_active_at: string;
  course_completed_at: string | null;
}

interface RawAuditLog {
  id: string;
  admin_id: string | null;
  target_user_id: string | null;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

interface RawExamAttempt {
  id: string;
  user_id: string;
  course_id?: string | null;
  course_slug: string;
  exam_slug?: string | null;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  certificate_code: string | null;
  completed_at: string;
}

const CANONICAL_COURSE_ORDER = [
  NETWORKING_COURSE_SLUG,
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  PHYSICS_COURSE_SLUG,
  AI_COURSE_SLUG,
];

/**
 * Safely fetches all rows from a table without hitting PostgREST's default 1,000-row cap.
 */
async function fetchAllRows<T>(
  queryPage: (
    from: number,
    to: number
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<{ data: T[]; error: string | null }> {
  const PAGE_SIZE = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const res = await queryPage(from, from + PAGE_SIZE - 1);
    if (res.error) {
      return { data: [], error: res.error.message };
    }
    const chunk = res.data ?? [];
    rows.push(...chunk);
    if (chunk.length < PAGE_SIZE) {
      break;
    }
  }
  return { data: rows, error: null };
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardPayload> {
  const supabaseAdmin = createAdminClient();

  let profileSchemaReady = true;
  let profiles: RawProfile[] = [];
  let profilesErrorMessage: string | null = null;

  const profilesPrimaryRes = await supabaseAdmin
    .from("profiles")
    .select(
      "id, email, full_name, phone_country_code, phone_number, date_of_birth, gender, occupation, institute, avatar_url, role, status, created_at, updated_at, last_active_at, course_completed_at"
    )
    .order("created_at", { ascending: false });

  if (!profilesPrimaryRes.error && profilesPrimaryRes.data) {
    profiles = profilesPrimaryRes.data as RawProfile[];
  } else if (
    profilesPrimaryRes.error &&
    (profilesPrimaryRes.error.code === "42703" ||
      profilesPrimaryRes.error.message.includes("avatar_url") ||
      profilesPrimaryRes.error.message.includes("phone_country_code"))
  ) {
    profileSchemaReady = false;
    const fallbackProfiles = await supabaseAdmin
      .from("profiles")
      .select(
        "id, email, full_name, role, status, created_at, last_active_at, course_completed_at"
      )
      .order("created_at", { ascending: false });

    if (fallbackProfiles.error) {
      profilesErrorMessage = fallbackProfiles.error.message;
    } else {
      profiles = (fallbackProfiles.data ?? []).map((row) => ({
        ...(row as RawProfile),
        phone_country_code: null,
        phone_number: null,
        date_of_birth: null,
        gender: null,
        occupation: null,
        institute: null,
        avatar_url: null,
        updated_at: null,
      }));
    }
  } else if (profilesPrimaryRes.error) {
    profilesErrorMessage = profilesPrimaryRes.error.message;
  }

  // Query public.labs directly (explicit safe columns ONLY, never flag_sha256)
  // so totals reflect every lab joined cleanly through modules -> courses.
  const [
    coursesRes,
    modulesPage,
    lessonsPage,
    labsPage,
    lessonProgressPage,
    labAttemptsPage,
    enrollmentsRes,
    evaluationsRes,
    examAttemptsPrimaryRes,
    auditLogsRes,
    assessmentDefsRes,
    assessmentSessionsPage,
    retakeRequestsRes,
    certificatesRes,
  ] = await Promise.all([
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .eq("is_published", true),
    fetchAllRows<{ id: string; course_id: string; module_number: number }>(
      (from, to) =>
        supabaseAdmin
          .from("modules")
          .select("id, course_id, module_number")
          .order("module_number", { ascending: true })
          .order("id", { ascending: true })
          .range(from, to)
    ),
    fetchAllRows<{ id: string; module_id: string }>((from, to) =>
      supabaseAdmin
        .from("lessons")
        .select("id, module_id")
        .order("id", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<{ id: string; module_id: string }>((from, to) =>
      supabaseAdmin
        .from("labs")
        .select("id, module_id")
        .order("id", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<{ user_id: string; lesson_id: string }>((from, to) =>
      supabaseAdmin
        .from("user_lesson_progress")
        .select("user_id, lesson_id")
        .range(from, to)
    ),
    fetchAllRows<{
      user_id: string;
      lab_id: string;
      passed: boolean;
      score: number;
    }>((from, to) =>
      supabaseAdmin
        .from("user_lab_attempts")
        .select("user_id, lab_id, passed, score")
        .range(from, to)
    ),
    supabaseAdmin
      .from("course_enrollments")
      .select("user_id, course_id, status"),
    supabaseAdmin
      .from("course_evaluations")
      .select("user_id, course_id, submitted_at"),
    supabaseAdmin
      .from("exam_attempts")
      .select(
        "id, user_id, course_id, course_slug, exam_slug, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
      )
      .order("completed_at", { ascending: false }),
    supabaseAdmin
      .from("admin_audit_logs")
      .select("id, admin_id, target_user_id, action, details, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabaseAdmin
      .from("assessment_definitions")
      .select(
        "id, course_id, module_id, lab_id, exam_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts, created_at"
      ),
    fetchAllRows<{
      id: string;
      user_id: string;
      assessment_id: string;
      course_id: string;
      set_id: string;
      set_number: number;
      attempt_number: number;
      score_marks: number;
      max_marks: number;
      percentage: number;
      passed: boolean;
      status: string;
      started_at: string;
      expires_at: string;
      submitted_at: string | null;
      violation_count: number;
      admin_reviewed: boolean;
    }>((from, to) =>
      supabaseAdmin
        .from("assessment_sessions")
        .select(
          "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, score_marks, max_marks, percentage, passed, status, started_at, expires_at, submitted_at, violation_count, admin_reviewed"
        )
        .range(from, to)
    ),
    supabaseAdmin
      .from("retake_requests")
      .select(
        "id, user_id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, reviewed_by, reviewed_at, created_at"
      ),
    supabaseAdmin
      .from("certificates")
      .select(
        "user_id, course_id, course_slug, certificate_code, issued_at, issued_by_admin, admin_issue_reason, score_percent, final_weighted_score"
      ),
  ]);

  if (profilesErrorMessage) throw new Error(profilesErrorMessage);
  if (coursesRes.error) throw new Error(coursesRes.error.message);
  if (modulesPage.error) throw new Error(modulesPage.error);
  if (lessonsPage.error) throw new Error(lessonsPage.error);
  if (labsPage.error) throw new Error(labsPage.error);
  if (lessonProgressPage.error) throw new Error(lessonProgressPage.error);
  if (labAttemptsPage.error) throw new Error(labAttemptsPage.error);
  if (auditLogsRes.error) throw new Error(auditLogsRes.error.message);

  // Graceful fallback if migration 008 (exam_slug / course_id) has not been executed yet.
  let rawExamAttempts: RawExamAttempt[] = [];
  if (!examAttemptsPrimaryRes.error && examAttemptsPrimaryRes.data) {
    rawExamAttempts = examAttemptsPrimaryRes.data as RawExamAttempt[];
  } else if (
    examAttemptsPrimaryRes.error &&
    (examAttemptsPrimaryRes.error.code === "42703" ||
      examAttemptsPrimaryRes.error.message.includes("exam_slug") ||
      examAttemptsPrimaryRes.error.message.includes("course_id"))
  ) {
    const fallbackExams = await supabaseAdmin
      .from("exam_attempts")
      .select(
        "id, user_id, course_slug, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
      )
      .order("completed_at", { ascending: false });
    if (!fallbackExams.error && fallbackExams.data) {
      rawExamAttempts = fallbackExams.data as RawExamAttempt[];
    }
  }

  const courses = (coursesRes.data ?? [])
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      title: getStandardCourseTitle(c.slug, c.title),
    }))
    .sort((a, b) => {
      const ai = CANONICAL_COURSE_ORDER.indexOf(a.slug);
      const bi = CANONICAL_COURSE_ORDER.indexOf(b.slug);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.title.localeCompare(b.title);
    });

  const publishedCourseIds = new Set(courses.map((c) => c.id));
  const courseIdBySlug = new Map(courses.map((c) => [c.slug, c.id]));

  const modules = modulesPage.data.filter((m) =>
    publishedCourseIds.has(m.course_id)
  );
  const moduleIds = new Set(modules.map((m) => m.id));
  const lessons = lessonsPage.data.filter((l) => moduleIds.has(l.module_id));
  const labs = labsPage.data.filter((l) => moduleIds.has(l.module_id));

  const totalLessons = lessons.length;

  // Structure course -> modules -> lessons/labs maps.
  const modulesByCourse = new Map<string, string[]>();
  const moduleToCourse = new Map<string, string>();
  for (const mod of modules) {
    moduleToCourse.set(mod.id, mod.course_id);
    const list = modulesByCourse.get(mod.course_id) ?? [];
    list.push(mod.id);
    modulesByCourse.set(mod.course_id, list);
  }

  const lessonIdsByModule = new Map<string, string[]>();
  const lessonToModule = new Map<string, string>();
  for (const lesson of lessons) {
    lessonToModule.set(lesson.id, lesson.module_id);
    const list = lessonIdsByModule.get(lesson.module_id) ?? [];
    list.push(lesson.id);
    lessonIdsByModule.set(lesson.module_id, list);
  }

  const labIdsByModule = new Map<string, string[]>();
  const labToCourse = new Map<string, string>();
  for (const lab of labs) {
    const courseId = moduleToCourse.get(lab.module_id);
    if (courseId) labToCourse.set(lab.id, courseId);
    const list = labIdsByModule.get(lab.module_id) ?? [];
    list.push(lab.id);
    labIdsByModule.set(lab.module_id, list);
  }

  // Group enrollments (gracefully empty if migration 019 not applied yet).
  const enrollmentMap = new Map<
    string,
    "enrolled" | "completed" | "dropped"
  >();
  if (!enrollmentsRes.error && enrollmentsRes.data) {
    for (const row of enrollmentsRes.data) {
      if (
        row.status === "enrolled" ||
        row.status === "completed" ||
        row.status === "dropped"
      ) {
        enrollmentMap.set(`${row.user_id}:${row.course_id}`, row.status);
      }
    }
  }

  // Group evaluations (gracefully empty if migration 019 not applied yet).
  const evaluationMap = new Map<string, string>();
  if (!evaluationsRes.error && evaluationsRes.data) {
    for (const row of evaluationsRes.data) {
      evaluationMap.set(`${row.user_id}:${row.course_id}`, row.submitted_at);
    }
  }

  // Group user progress.
  const completedLessonsByUser = new Map<string, Set<string>>();
  for (const row of lessonProgressPage.data) {
    if (!lessonToModule.has(row.lesson_id)) continue;
    let set = completedLessonsByUser.get(row.user_id);
    if (!set) {
      set = new Set<string>();
      completedLessonsByUser.set(row.user_id, set);
    }
    set.add(row.lesson_id);
  }

  const labStatsByUser = new Map<
    string,
    {
      passedLabIds: Set<string>;
      passedByCourse: Map<string, Set<string>>;
      totalAttempts: number;
      scoreSum: number;
    }
  >();
  for (const row of labAttemptsPage.data) {
    let current = labStatsByUser.get(row.user_id);
    if (!current) {
      current = {
        passedLabIds: new Set<string>(),
        passedByCourse: new Map<string, Set<string>>(),
        totalAttempts: 0,
        scoreSum: 0,
      };
      labStatsByUser.set(row.user_id, current);
    }
    if (row.passed) {
      current.passedLabIds.add(row.lab_id);
      const cId = labToCourse.get(row.lab_id);
      if (cId) {
        let courseSet = current.passedByCourse.get(cId);
        if (!courseSet) {
          courseSet = new Set<string>();
          current.passedByCourse.set(cId, courseSet);
        }
        courseSet.add(row.lab_id);
      }
    }
    current.totalAttempts += 1;
    current.scoreSum += typeof row.score === "number" ? row.score : 0;
  }

  const profileLookup = new Map<string, RawProfile>();
  for (const p of profiles) {
    profileLookup.set(p.id, p);
  }

  // Group exam attempts & certificate codes.
  const examStatsByUser = new Map<
    string,
    {
      bestScore: number;
      passedCount: number;
      passedByCourse: Map<string, number>;
      attemptsCount: number;
      certificateCodes: string[];
    }
  >();
  const uniqueCertificates = new Set<string>();
  let totalExamsPassed = 0;

  const examAttempts: AdminExamAttemptRow[] = rawExamAttempts.map((row) => {
    const score = typeof row.score_percent === "number" ? row.score_percent : 0;
    const passed = Boolean(row.passed);
    const certCode =
      passed &&
      typeof row.certificate_code === "string" &&
      row.certificate_code.trim()
        ? row.certificate_code.trim()
        : null;

    if (passed) totalExamsPassed += 1;
    if (certCode) uniqueCertificates.add(certCode);

    const existing = examStatsByUser.get(row.user_id) ?? {
      bestScore: score,
      passedCount: 0,
      passedByCourse: new Map<string, number>(),
      attemptsCount: 0,
      certificateCodes: [],
    };
    existing.bestScore = Math.max(existing.bestScore, score);
    existing.attemptsCount += 1;
    if (passed) {
      existing.passedCount += 1;
      const resolvedCourseId =
        row.course_id || courseIdBySlug.get(row.course_slug) || null;
      if (resolvedCourseId) {
        existing.passedByCourse.set(
          resolvedCourseId,
          (existing.passedByCourse.get(resolvedCourseId) ?? 0) + 1
        );
      }
    }
    if (certCode && !existing.certificateCodes.includes(certCode)) {
      existing.certificateCodes.push(certCode);
    }
    examStatsByUser.set(row.user_id, existing);

    const p = profileLookup.get(row.user_id);
    return {
      id: row.id,
      user_id: row.user_id,
      student_name:
        p?.full_name?.trim() || p?.email?.split("@")[0] || "Student",
      student_email: p?.email ?? "",
      course_slug: row.course_slug,
      course_title: getStandardCourseTitle(row.course_slug),
      exam_slug: row.exam_slug ?? null,
      score_percent: score,
      correct_count: row.correct_count,
      total_questions: row.total_questions,
      passed,
      certificate_code: certCode,
      completed_at: row.completed_at,
    };
  });

  const assessmentSchemaReady =
    !assessmentDefsRes.error &&
    !assessmentSessionsPage.error &&
    !retakeRequestsRes.error;

  const defsByCourse = new Map<string, AssessmentDefinition[]>();
  if (!assessmentDefsRes.error && assessmentDefsRes.data) {
    for (const row of assessmentDefsRes.data) {
      const def: AssessmentDefinition = {
        id: String(row.id),
        course_id: String(row.course_id),
        module_id: typeof row.module_id === "string" ? row.module_id : null,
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
      const list = defsByCourse.get(def.course_id) ?? [];
      list.push(def);
      defsByCourse.set(def.course_id, list);
    }
  }

  const sessionsByUserCourse = new Map<string, AssessmentSession[]>();
  if (!assessmentSessionsPage.error) {
    for (const row of assessmentSessionsPage.data) {
      const session: AssessmentSession = {
        id: row.id,
        user_id: row.user_id,
        assessment_id: row.assessment_id,
        course_id: row.course_id,
        set_id: row.set_id,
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
        started_at: row.started_at,
        expires_at: row.expires_at,
        submitted_at: row.submitted_at,
        violation_count: Number(row.violation_count) || 0,
        violations: [],
        admin_reviewed: Boolean(row.admin_reviewed),
        admin_notes: null,
      };
      const key = `${row.user_id}:${row.course_id}`;
      const list = sessionsByUserCourse.get(key) ?? [];
      list.push(session);
      sessionsByUserCourse.set(key, list);
    }
  }

  const retakesByUserCourse = new Map<string, RetakeRequest[]>();
  let pendingRetakeCount = 0;
  if (!retakeRequestsRes.error && retakeRequestsRes.data) {
    for (const row of retakeRequestsRes.data) {
      if (row.status === "pending") pendingRetakeCount += 1;
      const req: RetakeRequest = {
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
      const key = `${req.user_id}:${req.course_id}`;
      const list = retakesByUserCourse.get(key) ?? [];
      list.push(req);
      retakesByUserCourse.set(key, list);
    }
  }

  const certByUserCourse = new Map<
    string,
    {
      certificate_code: string;
      score_percent: number | null;
      issued_by_admin: boolean;
      issued_at: string;
      admin_issue_reason: string | null;
    }
  >();
  if (!certificatesRes.error && certificatesRes.data) {
    for (const row of certificatesRes.data) {
      if (typeof row.certificate_code === "string" && row.certificate_code.trim()) {
        const code = row.certificate_code.trim();
        const rawScore =
          row.final_weighted_score ?? row.score_percent ?? null;
        const parsedScore =
          rawScore !== null && rawScore !== undefined && Number.isFinite(Number(rawScore))
            ? Number(rawScore)
            : null;
        uniqueCertificates.add(code);
        certByUserCourse.set(`${row.user_id}:${row.course_id}`, {
          certificate_code: code,
          score_percent: parsedScore,
          issued_by_admin: Boolean(row.issued_by_admin),
          issued_at: String(row.issued_at ?? ""),
          admin_issue_reason:
            typeof row.admin_issue_reason === "string"
              ? row.admin_issue_reason
              : null,
        });
      }
    }
  }

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  let activeUsers = 0;
  let suspendedUsers = 0;
  let completedUsers = 0;
  let newLast7Days = 0;
  let totalModulesCompleted = 0;

  const users: AdminUserRow[] = profiles.map((profile) => {
    if (profile.status === "active") activeUsers += 1;
    if (profile.status === "suspended") suspendedUsers += 1;
    if (profile.course_completed_at) completedUsers += 1;

    const createdMs = new Date(profile.created_at).getTime();
    if (Number.isFinite(createdMs) && createdMs >= sevenDaysAgo) {
      newLast7Days += 1;
    }

    const completedLessonSet =
      completedLessonsByUser.get(profile.id) ?? new Set<string>();
    const labAgg = labStatsByUser.get(profile.id);
    const examAgg = examStatsByUser.get(profile.id);

    let userModulesCompleted = 0;
    const courseProgress: AdminCourseProgress[] = courses.map((course) => {
      const courseModIds = modulesByCourse.get(course.id) ?? [];
      let modsDone = 0;
      let lessonsDone = 0;
      let lessonsTotal = 0;
      let labsTotal = 0;

      for (const modId of courseModIds) {
        const modLessons = lessonIdsByModule.get(modId) ?? [];
        lessonsTotal += modLessons.length;
        const doneInMod = modLessons.filter((lid) =>
          completedLessonSet.has(lid)
        ).length;
        lessonsDone += doneInMod;
        if (modLessons.length > 0 && doneInMod === modLessons.length) {
          modsDone += 1;
        }
        labsTotal += (labIdsByModule.get(modId) ?? []).length;
      }

      userModulesCompleted += modsDone;
      const labsPassed = labAgg?.passedByCourse.get(course.id)?.size ?? 0;
      const evalKey = `${profile.id}:${course.id}`;
      const evalSubmittedAt = evaluationMap.get(evalKey) ?? null;
      const gradebook = calculateCourseGradebook(
        profile.id,
        course.id,
        defsByCourse.get(course.id) ?? [],
        sessionsByUserCourse.get(evalKey) ?? [],
        retakesByUserCourse.get(evalKey) ?? [],
        course.slug === PHYSICS_COURSE_SLUG
          ? { model: "physics_four_tier" }
          : null
      );
      const issuedCert = certByUserCourse.get(evalKey) ?? null;

      return {
        course_id: course.id,
        course_slug: course.slug,
        course_title: course.title,
        enrollment_status: enrollmentMap.get(evalKey) ?? "none",
        modules_completed: modsDone,
        modules_total: courseModIds.length,
        lessons_completed: lessonsDone,
        lessons_total: lessonsTotal,
        labs_passed: labsPassed,
        labs_total: labsTotal,
        exams_passed: examAgg?.passedByCourse.get(course.id) ?? 0,
        evaluation_completed: Boolean(evalSubmittedAt),
        evaluation_submitted_at: evalSubmittedAt,
        grading_model: gradebook.gradingModel,
        weighted_module_score: gradebook.moduleExams.weightedScore,
        weighted_lab_score: gradebook.labAssessments.weightedScore,
        weighted_sub_module_score: gradebook.subModuleExams?.weightedScore ?? 0,
        weighted_quiz_score: gradebook.moduleQuizzes?.weightedScore ?? 0,
        weighted_phase_score: gradebook.phaseExams?.weightedScore ?? 0,
        weighted_final_score: gradebook.courseFinal.weightedScore,
        weighted_total_score: gradebook.totalWeightedScore,
        weighted_passed: gradebook.coursePassed,
        certificate_code: issuedCert?.certificate_code ?? null,
        certificate_score_percent: issuedCert?.score_percent ?? null,
        certificate_issued_by_admin: issuedCert?.issued_by_admin ?? false,
        certificate_issued_at: issuedCert?.issued_at ?? null,
        certificate_admin_reason: issuedCert?.admin_issue_reason ?? null,
      };
    });

    const userCertCodes = new Set<string>(examAgg?.certificateCodes ?? []);
    for (const cp of courseProgress) {
      if (cp.certificate_code) userCertCodes.add(cp.certificate_code);
    }
    const mergedCertCodes = Array.from(userCertCodes);

    totalModulesCompleted += userModulesCompleted;

    const averageScore =
      labAgg && labAgg.totalAttempts > 0
        ? Math.round(labAgg.scoreSum / labAgg.totalAttempts)
        : 0;

    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone_country_code: profile.phone_country_code ?? null,
      phone_number: profile.phone_number ?? null,
      date_of_birth: profile.date_of_birth ?? null,
      gender: profile.gender ?? null,
      occupation: profile.occupation ?? null,
      institute: profile.institute ?? null,
      avatar_url: profile.avatar_url ?? null,
      role: profile.role,
      status: profile.status,
      created_at: profile.created_at,
      updated_at: profile.updated_at ?? null,
      last_active_at: profile.last_active_at,
      course_completed_at: profile.course_completed_at,
      lessons_completed: completedLessonSet.size,
      modules_completed: userModulesCompleted,
      labs_passed: labAgg?.passedLabIds.size ?? 0,
      average_score: averageScore,
      best_exam_score: examAgg ? examAgg.bestScore : null,
      exams_passed: examAgg?.passedCount ?? 0,
      exam_attempts_count: examAgg?.attemptsCount ?? 0,
      certificate_code: mergedCertCodes[0] ?? null,
      certificate_codes: mergedCertCodes,
      course_progress: courseProgress,
    };
  });

  const auditLogs: AdminAuditLogRow[] = (
    (auditLogsRes.data ?? []) as RawAuditLog[]
  ).map((entry) => {
    const details = entry.details ?? {};
    const adminProfile = entry.admin_id
      ? profileLookup.get(entry.admin_id)
      : undefined;
    const targetProfile = entry.target_user_id
      ? profileLookup.get(entry.target_user_id)
      : undefined;

    const detailTargetEmail =
      typeof details.target_email === "string" ? details.target_email : null;
    const detailTargetName =
      typeof details.target_name === "string" ? details.target_name : null;

    const adminLabel = adminProfile
      ? adminProfile.full_name?.trim() || adminProfile.email
      : "System Admin";

    const targetLabel = targetProfile
      ? targetProfile.full_name?.trim()
        ? `${targetProfile.full_name.trim()} (${targetProfile.email})`
        : targetProfile.email
      : detailTargetName && detailTargetEmail
        ? `${detailTargetName} (${detailTargetEmail})`
        : detailTargetEmail || "Deleted user";

    return {
      id: entry.id,
      admin_id: entry.admin_id,
      admin_label: adminLabel,
      target_user_id: entry.target_user_id,
      target_label: targetLabel,
      action: entry.action,
      details,
      created_at: entry.created_at,
    };
  });

  return {
    stats: {
      totalUsers: profiles.length,
      activeUsers,
      suspendedUsers,
      completedUsers,
      newLast7Days,
      totalLessons,
      totalModulesCompleted,
      totalExamsPassed,
      totalCertificatesIssued: uniqueCertificates.size,
    },
    users,
    examAttempts,
    auditLogs,
    profileSchemaReady,
    assessmentSchemaReady,
    pendingRetakeCount,
  };
}
