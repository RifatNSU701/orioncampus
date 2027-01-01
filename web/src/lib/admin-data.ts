import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CYBERSECURITY_COURSE_SLUG,
  getStandardCourseTitle,
  ISAD_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";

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
  course_slug: string;
  course_title: string;
  modules_completed: number;
  modules_total: number;
  lessons_completed: number;
  lessons_total: number;
  labs_passed: number;
  labs_total: number;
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
];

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

  const [
    coursesRes,
    modulesRes,
    lessonsRes,
    labsRes,
    lessonProgressRes,
    labAttemptsRes,
    examAttemptsPrimaryRes,
    auditLogsRes,
  ] = await Promise.all([
    supabaseAdmin
      .from("courses")
      .select("id, slug, title")
      .eq("is_published", true),
    supabaseAdmin
      .from("modules")
      .select("id, course_id, module_number")
      .order("module_number", { ascending: true }),
    supabaseAdmin.from("lessons").select("id, module_id"),
    supabaseAdmin.from("labs_public").select("id, module_id"),
    supabaseAdmin.from("user_lesson_progress").select("user_id, lesson_id"),
    supabaseAdmin
      .from("user_lab_attempts")
      .select("user_id, lab_id, passed, score"),
    supabaseAdmin
      .from("exam_attempts")
      .select(
        "id, user_id, course_slug, exam_slug, score_percent, correct_count, total_questions, passed, certificate_code, completed_at"
      )
      .order("completed_at", { ascending: false }),
    supabaseAdmin
      .from("admin_audit_logs")
      .select("id, admin_id, target_user_id, action, details, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (profilesErrorMessage) throw new Error(profilesErrorMessage);
  if (coursesRes.error) throw new Error(coursesRes.error.message);
  if (modulesRes.error) throw new Error(modulesRes.error.message);
  if (lessonsRes.error) throw new Error(lessonsRes.error.message);
  if (lessonProgressRes.error) throw new Error(lessonProgressRes.error.message);
  if (labAttemptsRes.error) throw new Error(labAttemptsRes.error.message);
  if (auditLogsRes.error) throw new Error(auditLogsRes.error.message);

  // Graceful fallback if migration 008 (exam_slug) has not been executed yet.
  let rawExamAttempts: RawExamAttempt[] = [];
  if (!examAttemptsPrimaryRes.error && examAttemptsPrimaryRes.data) {
    rawExamAttempts = examAttemptsPrimaryRes.data as RawExamAttempt[];
  } else if (
    examAttemptsPrimaryRes.error &&
    (examAttemptsPrimaryRes.error.code === "42703" ||
      examAttemptsPrimaryRes.error.message.includes("exam_slug"))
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
  const modules = (modulesRes.data ?? []).filter((m) =>
    publishedCourseIds.has(m.course_id)
  );
  const moduleIds = new Set(modules.map((m) => m.id));
  const lessons = (lessonsRes.data ?? []).filter((l) =>
    moduleIds.has(l.module_id)
  );
  const labs = (labsRes.data ?? []).filter((l) => moduleIds.has(l.module_id));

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

  // Group user progress.
  const completedLessonsByUser = new Map<string, Set<string>>();
  for (const row of lessonProgressRes.data ?? []) {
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
  for (const row of labAttemptsRes.data ?? []) {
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
      passed && typeof row.certificate_code === "string" && row.certificate_code.trim()
        ? row.certificate_code.trim()
        : null;

    if (passed) totalExamsPassed += 1;
    if (certCode) uniqueCertificates.add(certCode);

    const existing = examStatsByUser.get(row.user_id) ?? {
      bestScore: score,
      passedCount: 0,
      attemptsCount: 0,
      certificateCodes: [],
    };
    existing.bestScore = Math.max(existing.bestScore, score);
    existing.attemptsCount += 1;
    if (passed) existing.passedCount += 1;
    if (certCode && !existing.certificateCodes.includes(certCode)) {
      existing.certificateCodes.push(certCode);
    }
    examStatsByUser.set(row.user_id, existing);

    const p = profileLookup.get(row.user_id);
    return {
      id: row.id,
      user_id: row.user_id,
      student_name: p?.full_name?.trim() || p?.email?.split("@")[0] || "Student",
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

      return {
        course_slug: course.slug,
        course_title: course.title,
        modules_completed: modsDone,
        modules_total: courseModIds.length,
        lessons_completed: lessonsDone,
        lessons_total: lessonsTotal,
        labs_passed: labsPassed,
        labs_total: labsTotal,
      };
    });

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
      certificate_code: examAgg?.certificateCodes[0] ?? null,
      certificate_codes: examAgg?.certificateCodes ?? [],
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
  };
}
