import type { SupabaseClient } from "@supabase/supabase-js";

export type AssessmentType =
  | "module_exam"
  | "lab_assessment"
  | "course_final"
  | "sub_module_exam"
  | "module_quiz"
  | "phase_exam";

export type AssessmentQuestionType =
  | "mcq"
  | "true_false"
  | "short_question"
  | "math_problem"
  | "broad_question"
  | "problem_solving"
  | "scenario";

export interface CourseGradingConfig {
  model: "standard_three_tier" | "physics_four_tier";
  pass_course_percent?: number;
  pass_exam_percent?: number;
  weights?: {
    sub_module_exam?: number;
    module_quiz?: number;
    phase_exam?: number;
    course_final?: number;
    module_exam?: number;
    lab_assessment?: number;
  };
}

export type AssessmentSessionStatus =
  | "in_progress"
  | "submitted"
  | "auto_submitted"
  | "expired"
  | "flagged";

export type RetakeRequestStatus = "pending" | "approved" | "rejected";

export interface AssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  prompt: string;
  marks: number;
  /** Multiple-choice or scenario choices */
  options?: string[];
  /** Zero-based index into options (server-side only; stripped before client delivery) */
  correctIndex?: number;
  /** Primary canonical answer for problem-solving questions (server-side only) */
  expectedAnswer?: string;
  /** Alternative accepted answers for problem-solving questions (server-side only) */
  acceptedAnswers?: string[];
  /** Optional numeric tolerance for math/calculation items (server-side only) */
  numericTolerance?: number;
  /** Optional plain-English explanation shown after grading */
  explanation?: string;
  /** Optional context block for scenario-based items */
  scenarioContext?: string;
  /** Optional formatting guidance for student inputs */
  inputHint?: string;
}

export interface PublicAssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  prompt: string;
  marks: number;
  options?: string[];
  scenarioContext?: string;
  inputHint?: string;
}

export interface AssessmentDefinition {
  id: string;
  course_id: string;
  module_id: string | null;
  sub_module_id?: string | null;
  lab_id: string | null;
  exam_id: string | null;
  phase_number?: number | null;
  slug: string;
  title: string;
  assessment_type: AssessmentType;
  max_marks: number;
  passing_percentage: number;
  duration_minutes: number;
  max_base_attempts: number;
  created_at: string;
}

export interface AssessmentViolation {
  type: string;
  timestamp: string;
  detail?: string;
}

export interface AssessmentSession {
  id: string;
  user_id: string;
  assessment_id: string;
  course_id: string;
  set_id: string;
  set_number: number;
  attempt_number: number;
  question_order: string[];
  answers: Record<string, string | number>;
  grading_breakdown: Record<string, unknown>;
  score_marks: number;
  max_marks: number;
  percentage: number;
  passed: boolean;
  status: AssessmentSessionStatus;
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  violation_count: number;
  violations: AssessmentViolation[];
  admin_reviewed: boolean;
  admin_notes: string | null;
}

export interface RetakeRequest {
  id: string;
  user_id: string;
  assessment_id: string;
  course_id: string;
  reason: string;
  status: RetakeRequestStatus;
  extra_attempts_granted: number;
  admin_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface AssessmentItemSummary {
  definition: AssessmentDefinition;
  attemptsUsed: number;
  extraAttemptsGranted: number;
  allowedAttempts: number;
  remainingAttempts: number;
  bestScoreMarks: number;
  bestPercentage: number;
  passed: boolean;
  latestStatus: AssessmentSessionStatus | null;
  inProgressSessionId: string | null;
  pendingRetakeRequestId: string | null;
}

export interface CourseGradebookComponent {
  weight: number;
  totalItems: number;
  attemptedItems: number;
  passedItems: number;
  averagePercentage: number;
  weightedScore: number;
}

export interface CourseGradebook {
  userId: string;
  courseId: string;
  gradingModel: "standard_three_tier" | "physics_four_tier";
  moduleExams: CourseGradebookComponent;
  labAssessments: CourseGradebookComponent;
  subModuleExams?: CourseGradebookComponent;
  moduleQuizzes?: CourseGradebookComponent;
  phaseExams?: CourseGradebookComponent;
  courseFinal: CourseGradebookComponent;
  totalWeightedScore: number;
  totalWeighted: number;
  finalExamPassed: boolean;
  coursePassed: boolean;
  passedCourse: boolean;
  certificateEligible: boolean;
  items: AssessmentItemSummary[];
}

export const WEIGHT_MODULE_EXAMS = 0.45;
export const WEIGHT_LAB_ASSESSMENTS = 0.2;
export const WEIGHT_COURSE_FINAL = 0.35;
export const WEIGHT_PHYSICS_SUB_MODULE = 0.15;
export const WEIGHT_PHYSICS_MODULE_QUIZ = 0.2;
export const WEIGHT_PHYSICS_PHASE_EXAM = 0.3;
export const WEIGHT_PHYSICS_FINAL = 0.35;
export const INDIVIDUAL_PASS_PERCENTAGE = 60;
export const COURSE_PASS_WEIGHTED_PERCENTAGE = 70;

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Strips all answer keys and explanations before sending assessment questions to the browser.
 */
export function stripQuestionAnswerKeys(
  questions: AssessmentQuestion[]
): PublicAssessmentQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    marks: q.marks,
    options: q.options ? [...q.options] : undefined,
    scenarioContext: q.scenarioContext,
    inputHint: q.inputHint,
  }));
}

/**
 * Computes total allowed attempts = base attempts (default 3) + sum of approved retake grants.
 */
export function computeAllowedAttempts(
  maxBaseAttempts: number,
  retakeRequests: Pick<RetakeRequest, "status" | "extra_attempts_granted">[]
): { extraAttemptsGranted: number; allowedAttempts: number } {
  const extraAttemptsGranted = retakeRequests.reduce((sum, req) => {
    if (req.status === "approved" && req.extra_attempts_granted > 0) {
      return sum + Math.floor(req.extra_attempts_granted);
    }
    return sum;
  }, 0);

  return {
    extraAttemptsGranted,
    allowedAttempts: Math.max(1, maxBaseAttempts) + extraAttemptsGranted,
  };
}

function isGradableScoreSession(session: AssessmentSession): boolean {
  if (session.status === "submitted" || session.status === "auto_submitted") {
    return true;
  }
  if (session.status === "flagged" && session.admin_reviewed) {
    return true;
  }
  return false;
}

function summarizeComponent(
  items: AssessmentItemSummary[],
  weight: number
): CourseGradebookComponent {
  const totalItems = items.length;
  const attemptedItems = items.filter((item) => item.attemptsUsed > 0).length;
  const passedItems = items.filter((item) => item.passed).length;

  const averagePercentage =
    totalItems > 0
      ? round2(
          items.reduce((sum, item) => sum + item.bestPercentage, 0) / totalItems
        )
      : 0;

  const weightedScore = round2(averagePercentage * weight);

  return {
    weight,
    totalItems,
    attemptedItems,
    passedItems,
    averagePercentage,
    weightedScore,
  };
}

function parseWeightFraction(
  rawPercent: number | undefined,
  fallbackFraction: number
): number {
  if (typeof rawPercent === "number" && Number.isFinite(rawPercent) && rawPercent >= 0) {
    return rawPercent > 1 ? rawPercent / 100 : rawPercent;
  }
  return fallbackFraction;
}

/**
 * Pure weighted gradebook calculation:
 *   Standard three-tier model (default / gradingConfig = null):
 *     - Module Exams (45%): avg best % across module_exam * 0.45
 *     - Lab Assessments (20%): avg best % across lab_assessment * 0.20
 *     - Course Final (35%): best % on course_final * 0.35
 *   Physics four-tier model (gradingConfig.model === 'physics_four_tier'):
 *     - Sub-Module Exams (15%): avg best % across sub_module_exam * 0.15
 *     - Module Quizzes (20%): avg best % across module_quiz * 0.20
 *     - Phase Exams (30%): avg best % across phase_exam * 0.30
 *     - Course Final (35%): best % on course_final * 0.35
 *   Course pass & certificate eligibility: totalWeighted >= passCourseThreshold (default 70%) AND finalExamPassed === true
 */
export function calculateCourseGradebook(
  userId: string,
  courseId: string,
  definitions: AssessmentDefinition[],
  sessions: AssessmentSession[],
  retakeRequests: RetakeRequest[],
  gradingConfig: CourseGradingConfig | null = null
): CourseGradebook {
  const sessionsByAssessment = new Map<string, AssessmentSession[]>();
  for (const session of sessions) {
    const list = sessionsByAssessment.get(session.assessment_id) ?? [];
    list.push(session);
    sessionsByAssessment.set(session.assessment_id, list);
  }

  const requestsByAssessment = new Map<string, RetakeRequest[]>();
  for (const req of retakeRequests) {
    const list = requestsByAssessment.get(req.assessment_id) ?? [];
    list.push(req);
    requestsByAssessment.set(req.assessment_id, list);
  }

  const items: AssessmentItemSummary[] = definitions.map((definition) => {
    const defSessions = (sessionsByAssessment.get(definition.id) ?? []).sort(
      (a, b) => b.attempt_number - a.attempt_number
    );
    const defRequests = requestsByAssessment.get(definition.id) ?? [];

    const { extraAttemptsGranted, allowedAttempts } = computeAllowedAttempts(
      definition.max_base_attempts,
      defRequests
    );

    const attemptsUsed = defSessions.length;
    const remainingAttempts = Math.max(0, allowedAttempts - attemptsUsed);

    const scoredSessions = defSessions.filter(isGradableScoreSession);
    let bestScoreMarks = 0;
    let bestPercentage = 0;
    let passed = false;

    for (const session of scoredSessions) {
      const marks = Number(session.score_marks) || 0;
      const pct = Number(session.percentage) || 0;
      if (pct >= bestPercentage) {
        bestPercentage = pct;
        bestScoreMarks = marks;
      }
      if (
        session.passed ||
        pct >= (definition.passing_percentage || INDIVIDUAL_PASS_PERCENTAGE)
      ) {
        passed = true;
      }
    }

    const inProgress =
      defSessions.find((s) => s.status === "in_progress") ?? null;
    const pendingRequest =
      defRequests.find((r) => r.status === "pending") ?? null;

    return {
      definition,
      attemptsUsed,
      extraAttemptsGranted,
      allowedAttempts,
      remainingAttempts,
      bestScoreMarks: round2(bestScoreMarks),
      bestPercentage: round2(bestPercentage),
      passed,
      latestStatus: defSessions[0]?.status ?? null,
      inProgressSessionId: inProgress?.id ?? null,
      pendingRetakeRequestId: pendingRequest?.id ?? null,
    };
  });

  const passCourseThreshold =
    typeof gradingConfig?.pass_course_percent === "number" &&
    Number.isFinite(gradingConfig.pass_course_percent)
      ? gradingConfig.pass_course_percent
      : COURSE_PASS_WEIGHTED_PERCENTAGE;

  const courseFinalItems = items.filter(
    (item) => item.definition.assessment_type === "course_final"
  );

  // Course Final uses the best percentage on the course's course_final definition (or best if >1).
  let finalBestPct = 0;
  let finalPassed = false;
  let finalAttempted = 0;
  let finalPassedCount = 0;
  for (const item of courseFinalItems) {
    if (item.attemptsUsed > 0) finalAttempted += 1;
    if (item.passed) {
      finalPassed = true;
      finalPassedCount += 1;
    }
    if (item.bestPercentage > finalBestPct) {
      finalBestPct = item.bestPercentage;
    }
  }

  if (gradingConfig?.model === "physics_four_tier") {
    const subModWeight = parseWeightFraction(
      gradingConfig.weights?.sub_module_exam,
      WEIGHT_PHYSICS_SUB_MODULE
    );
    const modQuizWeight = parseWeightFraction(
      gradingConfig.weights?.module_quiz,
      WEIGHT_PHYSICS_MODULE_QUIZ
    );
    const phaseWeight = parseWeightFraction(
      gradingConfig.weights?.phase_exam,
      WEIGHT_PHYSICS_PHASE_EXAM
    );
    const finalWeight = parseWeightFraction(
      gradingConfig.weights?.course_final,
      WEIGHT_PHYSICS_FINAL
    );

    const subModuleItems = items.filter(
      (item) => item.definition.assessment_type === "sub_module_exam"
    );
    const moduleQuizItems = items.filter(
      (item) => item.definition.assessment_type === "module_quiz"
    );
    const phaseExamItems = items.filter(
      (item) => item.definition.assessment_type === "phase_exam"
    );

    const subModuleExams = summarizeComponent(subModuleItems, subModWeight);
    const moduleQuizzes = summarizeComponent(moduleQuizItems, modQuizWeight);
    const phaseExams = summarizeComponent(phaseExamItems, phaseWeight);
    const courseFinal: CourseGradebookComponent = {
      weight: finalWeight,
      totalItems: courseFinalItems.length,
      attemptedItems: finalAttempted,
      passedItems: finalPassedCount,
      averagePercentage: round2(finalBestPct),
      weightedScore: round2(finalBestPct * finalWeight),
    };

    const totalWeightedScore = round2(
      subModuleExams.weightedScore +
        moduleQuizzes.weightedScore +
        phaseExams.weightedScore +
        courseFinal.weightedScore
    );
    const coursePassed =
      totalWeightedScore >= passCourseThreshold && finalPassed;

    return {
      userId,
      courseId,
      gradingModel: "physics_four_tier",
      moduleExams: {
        weight: 0,
        totalItems: 0,
        attemptedItems: 0,
        passedItems: 0,
        averagePercentage: 0,
        weightedScore: 0,
      },
      labAssessments: {
        weight: 0,
        totalItems: 0,
        attemptedItems: 0,
        passedItems: 0,
        averagePercentage: 0,
        weightedScore: 0,
      },
      subModuleExams,
      moduleQuizzes,
      phaseExams,
      courseFinal,
      totalWeightedScore,
      totalWeighted: totalWeightedScore,
      finalExamPassed: finalPassed,
      coursePassed,
      passedCourse: coursePassed,
      certificateEligible: coursePassed,
      items,
    };
  }

  const moduleExamItems = items.filter(
    (item) => item.definition.assessment_type === "module_exam"
  );
  const labAssessmentItems = items.filter(
    (item) => item.definition.assessment_type === "lab_assessment"
  );

  const moduleExams = summarizeComponent(moduleExamItems, WEIGHT_MODULE_EXAMS);
  const labAssessments = summarizeComponent(
    labAssessmentItems,
    WEIGHT_LAB_ASSESSMENTS
  );

  const courseFinal: CourseGradebookComponent = {
    weight: WEIGHT_COURSE_FINAL,
    totalItems: courseFinalItems.length,
    attemptedItems: finalAttempted,
    passedItems: finalPassedCount,
    averagePercentage: round2(finalBestPct),
    weightedScore: round2(finalBestPct * WEIGHT_COURSE_FINAL),
  };

  const totalWeightedScore = round2(
    moduleExams.weightedScore +
      labAssessments.weightedScore +
      courseFinal.weightedScore
  );

  const coursePassed = totalWeightedScore >= passCourseThreshold && finalPassed;

  return {
    userId,
    courseId,
    gradingModel: "standard_three_tier",
    moduleExams,
    labAssessments,
    courseFinal,
    totalWeightedScore,
    totalWeighted: totalWeightedScore,
    finalExamPassed: finalPassed,
    coursePassed,
    passedCourse: coursePassed,
    certificateEligible: coursePassed,
    items,
  };
}

function normalizeDefinition(row: Record<string, unknown>): AssessmentDefinition {
  return {
    id: String(row.id),
    course_id: String(row.course_id),
    module_id: typeof row.module_id === "string" ? row.module_id : null,
    sub_module_id:
      typeof row.sub_module_id === "string" ? row.sub_module_id : null,
    lab_id: typeof row.lab_id === "string" ? row.lab_id : null,
    exam_id: typeof row.exam_id === "string" ? row.exam_id : null,
    phase_number:
      typeof row.phase_number === "number" && Number.isFinite(row.phase_number)
        ? row.phase_number
        : null,
    slug: String(row.slug),
    title: String(row.title),
    assessment_type: row.assessment_type as AssessmentType,
    max_marks: Number(row.max_marks) || 0,
    passing_percentage:
      Number(row.passing_percentage) || INDIVIDUAL_PASS_PERCENTAGE,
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
    set_id: String(row.set_id),
    set_number: Number(row.set_number) || 1,
    attempt_number: Number(row.attempt_number) || 1,
    question_order: Array.isArray(row.question_order)
      ? (row.question_order as string[])
      : [],
    answers:
      row.answers &&
      typeof row.answers === "object" &&
      !Array.isArray(row.answers)
        ? (row.answers as Record<string, string | number>)
        : {},
    grading_breakdown:
      row.grading_breakdown &&
      typeof row.grading_breakdown === "object" &&
      !Array.isArray(row.grading_breakdown)
        ? (row.grading_breakdown as Record<string, unknown>)
        : {},
    score_marks: Number(row.score_marks) || 0,
    max_marks: Number(row.max_marks) || 0,
    percentage: Number(row.percentage) || 0,
    passed: Boolean(row.passed),
    status: (row.status as AssessmentSessionStatus) ?? "in_progress",
    started_at: String(row.started_at ?? ""),
    expires_at: String(row.expires_at ?? ""),
    submitted_at: typeof row.submitted_at === "string" ? row.submitted_at : null,
    violation_count: Number(row.violation_count) || 0,
    violations: Array.isArray(row.violations)
      ? (row.violations as AssessmentViolation[])
      : [],
    admin_reviewed: Boolean(row.admin_reviewed),
    admin_notes: typeof row.admin_notes === "string" ? row.admin_notes : null,
  };
}

function normalizeRetakeRequest(row: Record<string, unknown>): RetakeRequest {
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

/**
 * Server-side weighted gradebook computation using an admin/service-role Supabase client.
 * Reads courses.grading_config automatically when not explicitly supplied, falling back
 * cleanly to the default 45% / 20% / 35% three-tier model if migration 021 is not yet applied.
 */
export async function computeCourseGradebook(
  adminClient: SupabaseClient,
  userId: string,
  courseId: string,
  explicitGradingConfig?: CourseGradingConfig | null
): Promise<CourseGradebook> {
  const [defsPrimaryRes, sessionsRes, requestsRes, courseConfigRes] =
    await Promise.all([
      adminClient
        .from("assessment_definitions")
        .select(
          "id, course_id, module_id, sub_module_id, lab_id, exam_id, phase_number, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts, created_at"
        )
        .eq("course_id", courseId)
        .order("created_at", { ascending: true }),
      adminClient
        .from("assessment_sessions")
        .select(
          "id, user_id, assessment_id, course_id, set_id, set_number, attempt_number, question_order, answers, grading_breakdown, score_marks, max_marks, percentage, passed, status, started_at, expires_at, submitted_at, violation_count, violations, admin_reviewed, admin_notes"
        )
        .eq("user_id", userId)
        .eq("course_id", courseId)
        .order("attempt_number", { ascending: false }),
      adminClient
        .from("retake_requests")
        .select(
          "id, user_id, assessment_id, course_id, reason, status, extra_attempts_granted, admin_note, reviewed_by, reviewed_at, created_at"
        )
        .eq("user_id", userId)
        .eq("course_id", courseId)
        .order("created_at", { ascending: false }),
      explicitGradingConfig !== undefined
        ? Promise.resolve({ data: { grading_config: explicitGradingConfig }, error: null })
        : adminClient
            .from("courses")
            .select("grading_config")
            .eq("id", courseId)
            .maybeSingle(),
    ]);

  let defRows: Array<Record<string, unknown>> = [];
  if (!defsPrimaryRes.error && defsPrimaryRes.data) {
    defRows = defsPrimaryRes.data as Array<Record<string, unknown>>;
  } else if (
    defsPrimaryRes.error &&
    (defsPrimaryRes.error.code === "42703" ||
      defsPrimaryRes.error.message.includes("sub_module_id") ||
      defsPrimaryRes.error.message.includes("phase_number"))
  ) {
    const defsFallbackRes = await adminClient
      .from("assessment_definitions")
      .select(
        "id, course_id, module_id, lab_id, exam_id, slug, title, assessment_type, max_marks, passing_percentage, duration_minutes, max_base_attempts, created_at"
      )
      .eq("course_id", courseId)
      .order("created_at", { ascending: true });
    if (defsFallbackRes.error) {
      throw new Error(
        `Failed to load assessment definitions: ${defsFallbackRes.error.message}`
      );
    }
    defRows = (defsFallbackRes.data ?? []) as Array<Record<string, unknown>>;
  } else if (defsPrimaryRes.error) {
    throw new Error(
      `Failed to load assessment definitions: ${defsPrimaryRes.error.message}`
    );
  }

  if (sessionsRes.error) {
    throw new Error(
      `Failed to load assessment sessions: ${sessionsRes.error.message}`
    );
  }
  if (requestsRes.error) {
    throw new Error(
      `Failed to load retake requests: ${requestsRes.error.message}`
    );
  }

  const rawConfig =
    !courseConfigRes.error &&
    courseConfigRes.data &&
    typeof courseConfigRes.data.grading_config === "object" &&
    courseConfigRes.data.grading_config !== null
      ? (courseConfigRes.data.grading_config as CourseGradingConfig)
      : null;

  const definitions = defRows.map((row) => normalizeDefinition(row));
  const sessions = (sessionsRes.data ?? []).map((row) =>
    normalizeSession(row as Record<string, unknown>)
  );
  const retakeRequests = (requestsRes.data ?? []).map((row) =>
    normalizeRetakeRequest(row as Record<string, unknown>)
  );

  return calculateCourseGradebook(
    userId,
    courseId,
    definitions,
    sessions,
    retakeRequests,
    rawConfig
  );
}
