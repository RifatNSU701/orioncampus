import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  completedUsers: number;
  newLast7Days: number;
  totalLessons: number;
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  role: "student" | "admin";
  status: "active" | "suspended";
  created_at: string;
  last_active_at: string;
  course_completed_at: string | null;
  lessons_completed: number;
  labs_passed: number;
  average_score: number;
  best_exam_score: number | null;
  certificate_code: string | null;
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
  auditLogs: AdminAuditLogRow[];
}

interface RawProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: "student" | "admin";
  status: "active" | "suspended";
  created_at: string;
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

export async function fetchAdminDashboardData(): Promise<AdminDashboardPayload> {
  const supabaseAdmin = createAdminClient();

  const [
    profilesRes,
    lessonsCountRes,
    lessonProgressRes,
    labAttemptsRes,
    examAttemptsRes,
    auditLogsRes,
  ] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select(
        "id, email, full_name, role, status, created_at, last_active_at, course_completed_at"
      )
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("lessons")
      .select("id, modules!inner(courses!inner(is_published))", {
        count: "exact",
        head: true,
      })
      .eq("modules.courses.is_published", true),
    supabaseAdmin.from("user_lesson_progress").select("user_id, lesson_id"),
    supabaseAdmin.from("user_lab_attempts").select("user_id, passed, score"),
    supabaseAdmin
      .from("exam_attempts")
      .select("user_id, score_percent, passed, certificate_code"),
    supabaseAdmin
      .from("admin_audit_logs")
      .select("id, admin_id, target_user_id, action, details, created_at")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  if (profilesRes.error) {
    throw new Error(profilesRes.error.message);
  }
  if (lessonsCountRes.error) {
    throw new Error(lessonsCountRes.error.message);
  }
  if (lessonProgressRes.error) {
    throw new Error(lessonProgressRes.error.message);
  }
  if (labAttemptsRes.error) {
    throw new Error(labAttemptsRes.error.message);
  }
  if (auditLogsRes.error) {
    throw new Error(auditLogsRes.error.message);
  }

  const profiles = (profilesRes.data ?? []) as RawProfile[];
  const totalLessons = lessonsCountRes.count ?? 0;

  const lessonCountsByUser = new Map<string, number>();
  for (const row of lessonProgressRes.data ?? []) {
    lessonCountsByUser.set(
      row.user_id,
      (lessonCountsByUser.get(row.user_id) ?? 0) + 1
    );
  }

  const labStatsByUser = new Map<
    string,
    { passed: number; totalAttempts: number; scoreSum: number }
  >();
  for (const row of labAttemptsRes.data ?? []) {
    const current = labStatsByUser.get(row.user_id) ?? {
      passed: 0,
      totalAttempts: 0,
      scoreSum: 0,
    };
    if (row.passed) {
      current.passed += 1;
    }
    current.totalAttempts += 1;
    current.scoreSum += typeof row.score === "number" ? row.score : 0;
    labStatsByUser.set(row.user_id, current);
  }

  const examStatsByUser = new Map<
    string,
    { bestScore: number; certificateCode: string | null }
  >();
  if (!examAttemptsRes.error && examAttemptsRes.data) {
    for (const row of examAttemptsRes.data) {
      const score =
        typeof row.score_percent === "number" ? row.score_percent : 0;
      const certCode =
        row.passed && typeof row.certificate_code === "string"
          ? row.certificate_code
          : null;
      const existing = examStatsByUser.get(row.user_id);
      if (!existing) {
        examStatsByUser.set(row.user_id, {
          bestScore: score,
          certificateCode: certCode,
        });
      } else {
        const nextBest = Math.max(existing.bestScore, score);
        const nextCert =
          score >= existing.bestScore && certCode
            ? certCode
            : existing.certificateCode ?? certCode;
        examStatsByUser.set(row.user_id, {
          bestScore: nextBest,
          certificateCode: nextCert,
        });
      }
    }
  }

  const profileLookup = new Map<string, RawProfile>();
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  let activeUsers = 0;
  let suspendedUsers = 0;
  let completedUsers = 0;
  let newLast7Days = 0;

  const users: AdminUserRow[] = profiles.map((profile) => {
    profileLookup.set(profile.id, profile);

    if (profile.status === "active") activeUsers += 1;
    if (profile.status === "suspended") suspendedUsers += 1;
    if (profile.course_completed_at) completedUsers += 1;

    const createdMs = new Date(profile.created_at).getTime();
    if (Number.isFinite(createdMs) && createdMs >= sevenDaysAgo) {
      newLast7Days += 1;
    }

    const labAgg = labStatsByUser.get(profile.id);
    const examAgg = examStatsByUser.get(profile.id);
    const averageScore =
      labAgg && labAgg.totalAttempts > 0
        ? Math.round(labAgg.scoreSum / labAgg.totalAttempts)
        : 0;

    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role,
      status: profile.status,
      created_at: profile.created_at,
      last_active_at: profile.last_active_at,
      course_completed_at: profile.course_completed_at,
      lessons_completed: lessonCountsByUser.get(profile.id) ?? 0,
      labs_passed: labAgg?.passed ?? 0,
      average_score: averageScore,
      best_exam_score: examAgg ? examAgg.bestScore : null,
      certificate_code: examAgg?.certificateCode ?? null,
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
    },
    users,
    auditLogs,
  };
}
