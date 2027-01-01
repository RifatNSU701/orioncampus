export type ExamType = "class_final" | "course_final";

export interface ExamDefinition {
  id: string | null;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  slug: string;
  title: string;
  examType: ExamType;
  classNumber: number | null;
  sequenceOrder: number;
  minModuleCompletionPct: number;
  passScorePct: number;
  questionCount: number;
  timeLimitMinutes: number;
  unlocksCertificate: boolean;
}

export interface ExamPriorRequirement {
  slug: string;
  title: string;
  sequenceOrder: number;
  passed: boolean;
}

export interface ExamEligibilityStatus {
  exam: ExamDefinition;
  isSignedIn: boolean;
  unlocked: boolean;
  passed: boolean;
  bestScorePercent: number | null;
  attemptCount: number;
  certificateCode: string | null;
  modulesCompleted: number;
  modulesTotal: number;
  modulesRequired: number;
  moduleRequirementMet: boolean;
  priorExams: ExamPriorRequirement[];
  missingPriorExams: ExamPriorRequirement[];
  priorExamsMet: boolean;
  evaluationRequired: boolean;
  evaluationCompleted: boolean;
  evaluationRequirementMet: boolean;
  lockReasons: string[];
}

export interface PublicExamQuestion {
  id: string;
  phase: string;
  prompt: string;
  options: [string, string, string, string];
}

export interface PastExamAttempt {
  id: string;
  examSlug: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  certificateCode: string | null;
  completedAt: string;
}
