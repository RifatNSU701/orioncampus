import "server-only";
import {
  CYBERSECURITY_COURSE_SLUG,
  ISAD_COURSE_SLUG,
  NETWORKING_COURSE_SLUG,
} from "@/lib/course-constants";
import {
  EXAM_DURATION_MINUTES,
  EXAM_PASSING_SCORE,
  FINAL_EXAM_BANK,
  type ExamQuestion,
} from "@/lib/exam-bank";
import {
  CYBER_CLASS_1_EXAM_BANK,
  CYBER_CLASS_2_EXAM_BANK,
  CYBER_CLASS_3_EXAM_BANK,
  CYBER_CLASS_4_EXAM_BANK,
  CYBER_COURSE_FINAL_EXAM_BANK,
} from "@/lib/cybersecurity-exam-bank";
import {
  ISAD_CLASS_1_EXAM_BANK,
  ISAD_CLASS_2_EXAM_BANK,
  ISAD_COURSE_FINAL_EXAM_BANK,
} from "@/lib/isad-exam-bank";
import type { ExamType, PublicExamQuestion } from "@/lib/exam-types";

export interface FallbackExamSeed {
  courseSlug: string;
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

export const NETWORKING_FINAL_EXAM_SLUG = "networking-final";

export const FALLBACK_EXAM_DEFINITIONS: FallbackExamSeed[] = [
  {
    courseSlug: NETWORKING_COURSE_SLUG,
    slug: NETWORKING_FINAL_EXAM_SLUG,
    title: "Computer Networking Final Exam",
    examType: "course_final",
    classNumber: null,
    sequenceOrder: 1,
    minModuleCompletionPct: 80,
    passScorePct: EXAM_PASSING_SCORE,
    questionCount: FINAL_EXAM_BANK.length,
    timeLimitMinutes: EXAM_DURATION_MINUTES,
    unlocksCertificate: true,
  },
  {
    courseSlug: CYBERSECURITY_COURSE_SLUG,
    slug: "cybersecurity-class-1-final",
    title: "Class 1 Final Exam: Jr. Security Analyst",
    examType: "class_final",
    classNumber: 1,
    sequenceOrder: 1,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: CYBER_CLASS_1_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: CYBERSECURITY_COURSE_SLUG,
    slug: "cybersecurity-class-2-final",
    title: "Class 2 Final Exam: Bug Bounty & SOC Analyst",
    examType: "class_final",
    classNumber: 2,
    sequenceOrder: 2,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: CYBER_CLASS_2_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: CYBERSECURITY_COURSE_SLUG,
    slug: "cybersecurity-class-3-final",
    title: "Class 3 Final Exam: Pentesting, Red Team & Cloud",
    examType: "class_final",
    classNumber: 3,
    sequenceOrder: 3,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: CYBER_CLASS_3_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: CYBERSECURITY_COURSE_SLUG,
    slug: "cybersecurity-class-4-final",
    title: "Class 4 Final Exam: Principal Researcher & Architect",
    examType: "class_final",
    classNumber: 4,
    sequenceOrder: 4,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: CYBER_CLASS_4_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: CYBERSECURITY_COURSE_SLUG,
    slug: "cybersecurity-course-final",
    title: "Cybersecurity Course Final Exam",
    examType: "course_final",
    classNumber: null,
    sequenceOrder: 5,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: CYBER_COURSE_FINAL_EXAM_BANK.length,
    timeLimitMinutes: 45,
    unlocksCertificate: true,
  },
  {
    courseSlug: ISAD_COURSE_SLUG,
    slug: "isad-class-1-final",
    title: "Class 1 Final Exam: Analysis, Scheduling & Process Modeling",
    examType: "class_final",
    classNumber: 1,
    sequenceOrder: 1,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: ISAD_CLASS_1_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: ISAD_COURSE_SLUG,
    slug: "isad-class-2-final",
    title: "Class 2 Final Exam: UML Architecture, DFD, EVM & Risk",
    examType: "class_final",
    classNumber: 2,
    sequenceOrder: 2,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: ISAD_CLASS_2_EXAM_BANK.length,
    timeLimitMinutes: 30,
    unlocksCertificate: false,
  },
  {
    courseSlug: ISAD_COURSE_SLUG,
    slug: "isad-course-final",
    title: "Information System Analysis and Design Course Final Exam",
    examType: "course_final",
    classNumber: null,
    sequenceOrder: 3,
    minModuleCompletionPct: 80,
    passScorePct: 70,
    questionCount: ISAD_COURSE_FINAL_EXAM_BANK.length,
    timeLimitMinutes: 45,
    unlocksCertificate: true,
  },
];

const EXAM_BANK_BY_SLUG: Record<string, ExamQuestion[]> = {
  [NETWORKING_FINAL_EXAM_SLUG]: FINAL_EXAM_BANK,
  "cybersecurity-class-1-final": CYBER_CLASS_1_EXAM_BANK,
  "cybersecurity-class-2-final": CYBER_CLASS_2_EXAM_BANK,
  "cybersecurity-class-3-final": CYBER_CLASS_3_EXAM_BANK,
  "cybersecurity-class-4-final": CYBER_CLASS_4_EXAM_BANK,
  "cybersecurity-course-final": CYBER_COURSE_FINAL_EXAM_BANK,
  "isad-class-1-final": ISAD_CLASS_1_EXAM_BANK,
  "isad-class-2-final": ISAD_CLASS_2_EXAM_BANK,
  "isad-course-final": ISAD_COURSE_FINAL_EXAM_BANK,
};

export function getExamQuestionBank(examSlug: string): ExamQuestion[] | null {
  return EXAM_BANK_BY_SLUG[examSlug] ?? null;
}

export function getPublicExamQuestionsBySlug(
  examSlug: string
): PublicExamQuestion[] {
  const bank = getExamQuestionBank(examSlug) ?? [];
  return bank.map((q) => ({
    id: q.id,
    phase: q.phase,
    prompt: q.prompt,
    options: q.options,
  }));
}

export function getCertificatePrefixForCourse(courseSlug: string): string {
  if (courseSlug === NETWORKING_COURSE_SLUG) return "NET";
  if (courseSlug === CYBERSECURITY_COURSE_SLUG) return "CYB";
  if (courseSlug === ISAD_COURSE_SLUG) return "ISAD";
  const cleaned = courseSlug
    .replace(/^complete-/, "")
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 3);
  return cleaned || "CRS";
}
