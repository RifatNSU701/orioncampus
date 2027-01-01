import "server-only";
import { randomInt } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export type AssessmentQuestionKind =
  | "mcq"
  | "true_false"
  | "short_question"
  | "math_problem"
  | "broad_question"
  | "problem_solving"
  | "scenario";

export type QuestionSection = AssessmentQuestionKind;

export interface RubricCriterion {
  label: string;
  keywords: string[];
  marks: number;
}

export interface StoredAssessmentQuestion {
  id: string;
  /** Canonical kind supporting all 7 assessment question formats */
  kind?: AssessmentQuestionKind;
  /** Legacy/storage section identifier matching kind */
  type: QuestionSection;
  prompt: string;
  marks: number;
  options?: string[];
  correct_index?: number;
  expected_boolean?: boolean;
  expected_numeric?: number;
  numeric_tolerance?: number;
  numeric_unit?: string;
  accepted_units?: string[];
  expected_keywords?: string[];
  rubric?: RubricCriterion[];
  step_rubric?: RubricCriterion[];
  min_words?: number;
  scenario_context?: string;
  input_hint?: string;
  explanation?: string;
}

export type AssessmentQuestion = StoredAssessmentQuestion;

export interface ShuffledQuestionSlot {
  id: string;
  section: QuestionSection;
  /** Maps displayed option index -> canonical option index (MCQ / shuffled choice questions only) */
  option_map?: number[];
}

export interface SanitizedQuestionForClient {
  id: string;
  kind: AssessmentQuestionKind;
  type: QuestionSection;
  section: QuestionSection;
  prompt: string;
  marks: number;
  options?: string[];
  scenario_context?: string;
  input_hint?: string;
}

export interface GradedQuestionResult {
  id: string;
  kind: AssessmentQuestionKind;
  type: QuestionSection;
  max_marks: number;
  earned_marks: number;
  correct: boolean;
  student_answer: string | number | boolean | null;
  feedback: string;
  matched_criteria: string[];
  missing_criteria: string[];
}

export interface GradingResult {
  score_marks: number;
  max_marks: number;
  percentage: number;
  passed: boolean;
  passing_percentage: number;
  grading_breakdown: {
    questions: GradedQuestionResult[];
    sections: Record<
      QuestionSection,
      { earned_marks: number; max_marks: number; question_count: number }
    >;
  };
}

const ORDERED_SECTIONS: readonly AssessmentQuestionKind[] = [
  "mcq",
  "true_false",
  "short_question",
  "math_problem",
  "problem_solving",
  "broad_question",
  "scenario",
];

function resolveQuestionKind(q: StoredAssessmentQuestion): AssessmentQuestionKind {
  return q.kind ?? q.type ?? "mcq";
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Cryptographically unpredictable Fisher-Yates shuffle using Node crypto.randomInt.
 */
function cryptoShuffle<T>(input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Picks an unseen random question set for (userId, assessmentId) using crypto.randomInt.
 * Excludes all previously assigned set numbers. If all sets have been used (e.g., admin
 * granted >20 attempts), picks any set other than the immediately preceding one.
 */
export async function pickUnseenRandomSet(
  adminClient: SupabaseClient,
  userId: string,
  assessmentId: string
): Promise<{
  setId: string;
  setNumber: number;
  questions: StoredAssessmentQuestion[];
}> {
  const [availableSetsRes, previousSessionsRes] = await Promise.all([
    adminClient
      .from("assessment_sets")
      .select("id, set_number, questions")
      .eq("assessment_id", assessmentId)
      .order("set_number", { ascending: true }),
    adminClient
      .from("assessment_sessions")
      .select("set_number, attempt_number")
      .eq("user_id", userId)
      .eq("assessment_id", assessmentId)
      .order("attempt_number", { ascending: false }),
  ]);

  if (availableSetsRes.error) {
    throw new Error(
      `Could not load assessment sets: ${availableSetsRes.error.message}`
    );
  }
  if (previousSessionsRes.error) {
    throw new Error(
      `Could not inspect previous assessment attempts: ${previousSessionsRes.error.message}`
    );
  }

  const availableSets = availableSetsRes.data ?? [];
  if (availableSets.length === 0) {
    throw new Error(
      "No question sets are configured for this assessment yet."
    );
  }

  const previousRows = previousSessionsRes.data ?? [];
  const seenSetNumbers = new Set(previousRows.map((row) => row.set_number));
  const immediatelyPreceding = previousRows[0]?.set_number ?? null;

  let candidates = availableSets.filter(
    (setRow) => !seenSetNumbers.has(setRow.set_number)
  );

  if (candidates.length === 0) {
    candidates =
      availableSets.length > 1 && immediatelyPreceding !== null
        ? availableSets.filter(
            (setRow) => setRow.set_number !== immediatelyPreceding
          )
        : availableSets;
  }

  const chosen = candidates[randomInt(0, candidates.length)];
  const questions = Array.isArray(chosen.questions)
    ? (chosen.questions as StoredAssessmentQuestion[])
    : [];

  return {
    setId: chosen.id,
    setNumber: chosen.set_number,
    questions,
  };
}

/**
 * Shuffles question order within each section (mcq -> true_false -> short_question ->
 * math_problem -> problem_solving -> broad_question -> scenario) and independently
 * shuffles option indices for every MCQ using crypto.randomInt.
 * True/False choices stay in stable [True, False] order to avoid confusion.
 */
export function buildShuffledQuestionOrder(
  questions: StoredAssessmentQuestion[]
): ShuffledQuestionSlot[] {
  const slots: ShuffledQuestionSlot[] = [];

  for (const section of ORDERED_SECTIONS) {
    const groupItems = questions.filter((q) => resolveQuestionKind(q) === section);
    if (groupItems.length === 0) continue;

    for (const q of cryptoShuffle(groupItems)) {
      if (section === "mcq" && Array.isArray(q.options) && q.options.length > 1) {
        const canonicalIndices = q.options.map((_, idx) => idx);
        slots.push({
          id: q.id,
          section,
          option_map: cryptoShuffle(canonicalIndices),
        });
      } else {
        slots.push({
          id: q.id,
          section,
        });
      }
    }
  }

  return slots;
}

/**
 * Returns ordered, option-shuffled questions with ALL answer keys strictly stripped.
 * Never includes correct_index, expected_boolean, expected_numeric, numeric_tolerance,
 * numeric_unit, accepted_units, expected_keywords, rubric, step_rubric, or explanation.
 */
export function sanitizeQuestionsForClient(
  questions: StoredAssessmentQuestion[],
  questionOrder: ShuffledQuestionSlot[]
): SanitizedQuestionForClient[] {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const result: SanitizedQuestionForClient[] = [];

  for (const slot of questionOrder) {
    const q = byId.get(slot.id);
    if (!q) continue;

    const kind = resolveQuestionKind(q);

    let clientOptions: string[] | undefined;
    if (
      kind === "mcq" &&
      Array.isArray(q.options) &&
      Array.isArray(slot.option_map) &&
      slot.option_map.length === q.options.length
    ) {
      clientOptions = slot.option_map.map((canonicalIdx) => q.options![canonicalIdx]);
    } else if (kind === "true_false") {
      clientOptions =
        Array.isArray(q.options) && q.options.length === 2
          ? [...q.options]
          : ["True", "False"];
    } else if (Array.isArray(q.options)) {
      clientOptions = [...q.options];
    }

    const sanitized: SanitizedQuestionForClient = {
      id: q.id,
      kind,
      type: kind,
      section: slot.section,
      prompt: q.prompt,
      marks: q.marks,
    };

    if (clientOptions) sanitized.options = clientOptions;
    if (q.scenario_context) sanitized.scenario_context = q.scenario_context;
    if (q.input_hint) sanitized.input_hint = q.input_hint;

    result.push(sanitized);
  }

  return result;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function textMatchesKeyword(haystackLower: string, keyword: string): boolean {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return false;
  return haystackLower.includes(needle);
}

function extractNumbers(raw: string): number[] {
  const cleaned = raw.replace(/,/g, "");
  const matches = cleaned.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches
    .map((m) => Number.parseFloat(m))
    .filter((num) => Number.isFinite(num));
}

function normalizeBooleanAnswer(
  raw: string | number | boolean | null | undefined,
  options?: string[]
): boolean | null {
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "number" && Number.isInteger(raw)) {
    if (raw === 0) {
      const opt0 = options?.[0]?.trim().toLowerCase();
      if (opt0 === "false") return false;
      return true;
    }
    if (raw === 1) {
      const opt1 = options?.[1]?.trim().toLowerCase();
      if (opt1 === "true") return true;
      return false;
    }
    return null;
  }
  if (typeof raw === "string") {
    const clean = raw.trim().toLowerCase();
    if (clean === "true" || clean === "t" || clean === "yes") return true;
    if (clean === "false" || clean === "f" || clean === "no") return false;
    if (clean === "0") return normalizeBooleanAnswer(0, options);
    if (clean === "1") return normalizeBooleanAnswer(1, options);
  }
  return null;
}

function textMatchesAnyUnit(haystackLower: string, units: string[]): boolean {
  for (const rawUnit of units) {
    const unit = rawUnit.trim().toLowerCase();
    if (!unit) continue;
    const escaped = unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`(?:\\d|\\s|^)${escaped}(?:\\s|$|[.,;)])`, "i");
    if (rx.test(haystackLower) || haystackLower.endsWith(unit)) {
      return true;
    }
  }
  return false;
}

function gradeMcq(
  q: StoredAssessmentQuestion,
  slot: ShuffledQuestionSlot,
  rawAnswer: string | number | boolean | null | undefined
): GradedQuestionResult {
  const displayIdx =
    typeof rawAnswer === "number" && Number.isInteger(rawAnswer)
      ? rawAnswer
      : typeof rawAnswer === "string" && /^\d+$/.test(rawAnswer.trim())
        ? Number.parseInt(rawAnswer.trim(), 10)
        : null;

  const optionMap = slot.option_map;
  const canonicalSelected =
    displayIdx !== null && displayIdx >= 0
      ? optionMap && displayIdx < optionMap.length
        ? optionMap[displayIdx]
        : displayIdx
      : null;

  const correct =
    canonicalSelected !== null &&
    typeof q.correct_index === "number" &&
    canonicalSelected === q.correct_index;

  return {
    id: q.id,
    kind: "mcq",
    type: "mcq",
    max_marks: q.marks,
    earned_marks: correct ? q.marks : 0,
    correct,
    student_answer: displayIdx,
    feedback: correct ? "Correct." : q.explanation || "Incorrect selection.",
    matched_criteria: correct ? ["Selected correct option"] : [],
    missing_criteria: correct ? [] : ["Correct option not selected"],
  };
}

function gradeTrueFalse(
  q: StoredAssessmentQuestion,
  rawAnswer: string | number | boolean | null | undefined
): GradedQuestionResult {
  const studentBool = normalizeBooleanAnswer(rawAnswer, q.options);

  let expectedBool: boolean | null = null;
  if (typeof q.expected_boolean === "boolean") {
    expectedBool = q.expected_boolean;
  } else if (typeof q.correct_index === "number") {
    expectedBool = normalizeBooleanAnswer(q.correct_index, q.options);
  }

  if (studentBool === null) {
    return {
      id: q.id,
      kind: "true_false",
      type: "true_false",
      max_marks: q.marks,
      earned_marks: 0,
      correct: false,
      student_answer: null,
      feedback: "No True/False selection submitted.",
      matched_criteria: [],
      missing_criteria: ["True or False selection required"],
    };
  }

  const correct = expectedBool !== null && studentBool === expectedBool;
  return {
    id: q.id,
    kind: "true_false",
    type: "true_false",
    max_marks: q.marks,
    earned_marks: correct ? q.marks : 0,
    correct,
    student_answer: studentBool,
    feedback: correct
      ? "Correct."
      : q.explanation ||
        `Incorrect. Expected ${expectedBool === true ? "True" : "False"}.`,
    matched_criteria: correct ? ["Correct True/False evaluation"] : [],
    missing_criteria: correct ? [] : ["Incorrect True/False evaluation"],
  };
}

function gradeMathProblem(
  q: StoredAssessmentQuestion,
  rawAnswer: string | number | boolean | null | undefined
): GradedQuestionResult {
  const textAnswer =
    rawAnswer === null || rawAnswer === undefined ? "" : String(rawAnswer).trim();

  if (!textAnswer) {
    return {
      id: q.id,
      kind: "math_problem",
      type: "math_problem",
      max_marks: q.marks,
      earned_marks: 0,
      correct: false,
      student_answer: null,
      feedback: "No calculation submitted.",
      matched_criteria: [],
      missing_criteria: ["Numeric answer and/or derivation required"],
    };
  }

  const lower = textAnswer.toLowerCase();
  const hasNumeric = typeof q.expected_numeric === "number";
  const stepCriteria =
    Array.isArray(q.step_rubric) && q.step_rubric.length > 0
      ? q.step_rubric
      : Array.isArray(q.rubric) && q.rubric.length > 0
        ? q.rubric
        : null;
  const hasKeywords =
    Array.isArray(q.expected_keywords) && q.expected_keywords.length > 0;

  const unitList: string[] = [];
  if (typeof q.numeric_unit === "string" && q.numeric_unit.trim()) {
    unitList.push(q.numeric_unit.trim());
  }
  if (Array.isArray(q.accepted_units)) {
    for (const u of q.accepted_units) {
      if (typeof u === "string" && u.trim()) unitList.push(u.trim());
    }
  }
  const hasUnits = unitList.length > 0;

  let earned = 0;
  const matched: string[] = [];
  const missing: string[] = [];

  if (hasNumeric) {
    const tolerance =
      typeof q.numeric_tolerance === "number" ? q.numeric_tolerance : 0.05;
    const nums = extractNumbers(textAnswer);
    const numMatched = nums.some(
      (n) => Math.abs(n - q.expected_numeric!) <= tolerance
    );
    const unitMatched = hasUnits ? textMatchesAnyUnit(lower, unitList) : true;

    const unitBudget = hasUnits ? round2(q.marks * 0.15) : 0;
    const stepBudget =
      stepCriteria || hasKeywords ? round2(q.marks * 0.3) : 0;
    const numericBudget = round2(q.marks - unitBudget - stepBudget);

    if (numMatched) {
      earned += numericBudget;
      matched.push(`Numeric value (${q.expected_numeric})`);
    } else {
      missing.push(`Expected numeric result near ${q.expected_numeric}`);
    }

    if (hasUnits) {
      if (unitMatched) {
        earned += unitBudget;
        matched.push(`Correct unit (${unitList[0]})`);
      } else {
        missing.push(`Include SI unit (${unitList[0]})`);
      }
    }

    if (stepCriteria && stepBudget > 0) {
      const rubricTotal =
        stepCriteria.reduce((sum, r) => sum + r.marks, 0) || 1;
      for (const criterion of stepCriteria) {
        const hit = criterion.keywords.some((kw) =>
          textMatchesKeyword(lower, kw)
        );
        if (hit) {
          earned += (criterion.marks / rubricTotal) * stepBudget;
          matched.push(criterion.label);
        } else {
          missing.push(criterion.label);
        }
      }
    } else if (hasKeywords && stepBudget > 0) {
      const hits = q.expected_keywords!.filter((kw) =>
        textMatchesKeyword(lower, kw)
      );
      for (const kw of hits) matched.push(`Step: ${kw}`);
      for (const kw of q.expected_keywords!) {
        if (!textMatchesKeyword(lower, kw)) missing.push(`Step: ${kw}`);
      }
      earned += (hits.length / q.expected_keywords!.length) * stepBudget;
    }
  } else if (stepCriteria) {
    const rubricTotal = stepCriteria.reduce((sum, r) => sum + r.marks, 0) || q.marks;
    for (const criterion of stepCriteria) {
      const hit = criterion.keywords.some((kw) =>
        textMatchesKeyword(lower, kw)
      );
      if (hit) {
        earned += (criterion.marks / rubricTotal) * q.marks;
        matched.push(criterion.label);
      } else {
        missing.push(criterion.label);
      }
    }
  } else if (hasKeywords) {
    const hits = q.expected_keywords!.filter((kw) =>
      textMatchesKeyword(lower, kw)
    );
    for (const kw of hits) matched.push(kw);
    for (const kw of q.expected_keywords!) {
      if (!textMatchesKeyword(lower, kw)) missing.push(kw);
    }
    earned = (hits.length / q.expected_keywords!.length) * q.marks;
  }

  const finalMarks = Math.min(q.marks, round2(Math.max(0, earned)));
  return {
    id: q.id,
    kind: "math_problem",
    type: "math_problem",
    max_marks: q.marks,
    earned_marks: finalMarks,
    correct: finalMarks >= q.marks * 0.75,
    student_answer: textAnswer,
    feedback:
      missing.length === 0
        ? "Correct value, unit, and derivation."
        : `Awarded ${finalMarks}/${q.marks}. ${q.explanation || ""}`.trim(),
    matched_criteria: matched,
    missing_criteria: missing,
  };
}

function gradeProblemSolving(
  q: StoredAssessmentQuestion,
  rawAnswer: string | number | boolean | null | undefined
): GradedQuestionResult {
  const textAnswer =
    rawAnswer === null || rawAnswer === undefined ? "" : String(rawAnswer).trim();

  if (!textAnswer) {
    return {
      id: q.id,
      kind: "problem_solving",
      type: "problem_solving",
      max_marks: q.marks,
      earned_marks: 0,
      correct: false,
      student_answer: null,
      feedback: "No answer submitted.",
      matched_criteria: [],
      missing_criteria: ["Answer required"],
    };
  }

  const lower = textAnswer.toLowerCase();
  const hasNumeric = typeof q.expected_numeric === "number";
  const hasRubric = Array.isArray(q.rubric) && q.rubric.length > 0;
  const hasKeywords =
    Array.isArray(q.expected_keywords) && q.expected_keywords.length > 0;

  let earned = 0;
  const matched: string[] = [];
  const missing: string[] = [];

  if (hasNumeric) {
    const tolerance =
      typeof q.numeric_tolerance === "number" ? q.numeric_tolerance : 0.05;
    const nums = extractNumbers(textAnswer);
    const numMatched = nums.some(
      (n) => Math.abs(n - q.expected_numeric!) <= tolerance
    );

    if (hasRubric) {
      const numericWeight = round2(q.marks * 0.6);
      if (numMatched) {
        earned += numericWeight;
        matched.push(`Numeric value (${q.expected_numeric})`);
      } else {
        missing.push(`Expected numeric result near ${q.expected_numeric}`);
      }
      const rubricTotal = q.rubric!.reduce((s, r) => s + r.marks, 0) || 1;
      const rubricBudget = round2(q.marks - numericWeight);
      for (const criterion of q.rubric!) {
        const hit = criterion.keywords.some((kw) =>
          textMatchesKeyword(lower, kw)
        );
        if (hit) {
          earned += (criterion.marks / rubricTotal) * rubricBudget;
          matched.push(criterion.label);
        } else {
          missing.push(criterion.label);
        }
      }
    } else if (hasKeywords) {
      const numericWeight = round2(q.marks * 0.65);
      const kwWeight = round2(q.marks - numericWeight);
      if (numMatched) {
        earned += numericWeight;
        matched.push(`Numeric value (${q.expected_numeric})`);
      } else {
        missing.push(`Expected numeric result near ${q.expected_numeric}`);
      }
      const kwHits = q.expected_keywords!.filter((kw) =>
        textMatchesKeyword(lower, kw)
      );
      for (const kw of kwHits) matched.push(`Concept: ${kw}`);
      for (const kw of q.expected_keywords!) {
        if (!textMatchesKeyword(lower, kw)) missing.push(`Concept: ${kw}`);
      }
      earned += (kwHits.length / q.expected_keywords!.length) * kwWeight;
    } else {
      if (numMatched) {
        earned = q.marks;
        matched.push(`Numeric value (${q.expected_numeric})`);
      } else {
        missing.push(`Expected numeric result near ${q.expected_numeric}`);
      }
    }
  } else if (hasRubric) {
    for (const criterion of q.rubric!) {
      const hit = criterion.keywords.some((kw) =>
        textMatchesKeyword(lower, kw)
      );
      if (hit) {
        earned += criterion.marks;
        matched.push(criterion.label);
      } else {
        missing.push(criterion.label);
      }
    }
  } else if (hasKeywords) {
    const kwHits = q.expected_keywords!.filter((kw) =>
      textMatchesKeyword(lower, kw)
    );
    for (const kw of kwHits) matched.push(kw);
    for (const kw of q.expected_keywords!) {
      if (!textMatchesKeyword(lower, kw)) missing.push(kw);
    }
    earned = (kwHits.length / q.expected_keywords!.length) * q.marks;
  }

  const finalMarks = Math.min(q.marks, round2(Math.max(0, earned)));
  return {
    id: q.id,
    kind: "problem_solving",
    type: "problem_solving",
    max_marks: q.marks,
    earned_marks: finalMarks,
    correct: finalMarks >= q.marks * 0.8,
    student_answer: textAnswer,
    feedback:
      missing.length === 0
        ? "All calculation and reasoning criteria met."
        : `Awarded ${finalMarks}/${q.marks}. ${q.explanation || ""}`.trim(),
    matched_criteria: matched,
    missing_criteria: missing,
  };
}

function gradeRubricTextQuestion(
  kind: "short_question" | "broad_question" | "scenario",
  q: StoredAssessmentQuestion,
  rawAnswer: string | number | boolean | null | undefined,
  defaultMinWords: number,
  emptyLabel: string
): GradedQuestionResult {
  const textAnswer =
    rawAnswer === null || rawAnswer === undefined ? "" : String(rawAnswer).trim();

  if (!textAnswer) {
    return {
      id: q.id,
      kind,
      type: kind,
      max_marks: q.marks,
      earned_marks: 0,
      correct: false,
      student_answer: null,
      feedback: emptyLabel,
      matched_criteria: [],
      missing_criteria: ["Substantive written response required"],
    };
  }

  const words = countWords(textAnswer);
  const minWords = typeof q.min_words === "number" ? q.min_words : defaultMinWords;
  const lengthFactor = words >= minWords ? 1 : Math.min(0.55, words / minWords);

  const lower = textAnswer.toLowerCase();
  const hasRubric = Array.isArray(q.rubric) && q.rubric.length > 0;
  const hasKeywords =
    Array.isArray(q.expected_keywords) && q.expected_keywords.length > 0;

  let rawMarks = 0;
  const matched: string[] = [];
  const missing: string[] = [];

  if (hasRubric) {
    const rubricTotal = q.rubric!.reduce((s, r) => s + r.marks, 0) || q.marks;
    for (const criterion of q.rubric!) {
      const hit = criterion.keywords.some((kw) =>
        textMatchesKeyword(lower, kw)
      );
      if (hit) {
        rawMarks += (criterion.marks / rubricTotal) * q.marks;
        matched.push(criterion.label);
      } else {
        missing.push(criterion.label);
      }
    }
  } else if (hasKeywords) {
    const kwHits = q.expected_keywords!.filter((kw) =>
      textMatchesKeyword(lower, kw)
    );
    for (const kw of kwHits) matched.push(kw);
    for (const kw of q.expected_keywords!) {
      if (!textMatchesKeyword(lower, kw)) missing.push(kw);
    }
    rawMarks = (kwHits.length / q.expected_keywords!.length) * q.marks;
  } else {
    rawMarks = words >= minWords ? q.marks * 0.7 : 0;
  }

  const scaledMarks = round2(rawMarks * lengthFactor);
  const finalMarks = Math.min(q.marks, Math.max(0, scaledMarks));
  const lengthNote =
    words < minWords
      ? `Response was brief (${words} words; recommended at least ${minWords} words). `
      : "";

  return {
    id: q.id,
    kind,
    type: kind,
    max_marks: q.marks,
    earned_marks: finalMarks,
    correct: finalMarks >= q.marks * 0.6,
    student_answer: textAnswer,
    feedback: `${lengthNote}Awarded ${finalMarks}/${q.marks} based on rubric criteria. ${q.explanation || ""}`.trim(),
    matched_criteria: matched,
    missing_criteria:
      words < minWords
        ? [`Substantive length (>= ${minWords} words)`, ...missing]
        : missing,
  };
}

/**
 * Strictly server-side grading across all 7 supported question kinds:
 * mcq, true_false, short_question, math_problem, problem_solving, broad_question, scenario.
 */
export function gradeAssessmentSubmission(
  questions: StoredAssessmentQuestion[],
  questionOrder: ShuffledQuestionSlot[],
  submittedAnswers: Record<string, string | number | boolean | null | undefined>,
  passingPercentage = 60
): GradingResult {
  const slotById = new Map(questionOrder.map((slot) => [slot.id, slot]));

  const sections: GradingResult["grading_breakdown"]["sections"] = {
    mcq: { earned_marks: 0, max_marks: 0, question_count: 0 },
    true_false: { earned_marks: 0, max_marks: 0, question_count: 0 },
    short_question: { earned_marks: 0, max_marks: 0, question_count: 0 },
    math_problem: { earned_marks: 0, max_marks: 0, question_count: 0 },
    broad_question: { earned_marks: 0, max_marks: 0, question_count: 0 },
    problem_solving: { earned_marks: 0, max_marks: 0, question_count: 0 },
    scenario: { earned_marks: 0, max_marks: 0, question_count: 0 },
  };

  const results: GradedQuestionResult[] = [];
  let totalEarned = 0;
  let totalMax = 0;

  for (const q of questions) {
    const kind = resolveQuestionKind(q);
    const slot = slotById.get(q.id) ?? { id: q.id, section: kind };
    const rawAnswer = submittedAnswers[q.id];

    let graded: GradedQuestionResult;
    switch (kind) {
      case "mcq":
        graded = gradeMcq(q, slot, rawAnswer);
        break;
      case "true_false":
        graded = gradeTrueFalse(q, rawAnswer);
        break;
      case "math_problem":
        graded = gradeMathProblem(q, rawAnswer);
        break;
      case "problem_solving":
        graded = gradeProblemSolving(q, rawAnswer);
        break;
      case "short_question":
        graded = gradeRubricTextQuestion(
          "short_question",
          q,
          rawAnswer,
          6,
          "No short answer submitted."
        );
        break;
      case "broad_question":
        graded = gradeRubricTextQuestion(
          "broad_question",
          q,
          rawAnswer,
          35,
          "No broad answer submitted."
        );
        break;
      case "scenario":
      default:
        graded = gradeRubricTextQuestion(
          "scenario",
          q,
          rawAnswer,
          18,
          "No scenario response submitted."
        );
        break;
    }

    results.push(graded);
    totalEarned += graded.earned_marks;
    totalMax += graded.max_marks;

    const bucket = sections[kind];
    bucket.earned_marks = round2(bucket.earned_marks + graded.earned_marks);
    bucket.max_marks = round2(bucket.max_marks + graded.max_marks);
    bucket.question_count += 1;
  }

  const scoreMarks = round2(totalEarned);
  const maxMarks = round2(totalMax);
  const percentage =
    maxMarks > 0 ? round2((scoreMarks / maxMarks) * 100) : 0;

  return {
    score_marks: scoreMarks,
    max_marks: maxMarks,
    percentage,
    passed: percentage >= passingPercentage,
    passing_percentage: passingPercentage,
    grading_breakdown: {
      questions: results,
      sections,
    },
  };
}
