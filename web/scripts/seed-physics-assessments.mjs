import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import {
  BROAD_QUESTION_BANK,
  MODULE_MATH_GENERATORS,
  MODULE_MCQS,
  PHYSICS_MODULES,
  SCENARIO_BANK,
  TRUE_FALSE_BANK,
  buildShortQuestionsForSubModule,
} from "./physics-assessment-banks.mjs";

/**
 * Idempotent Elementary Physics 4-Tier Assessment Seeder:
 *   - 84 sub_module_exam (20 marks, 15 min, 10 short_question x 2)
 *   - 21 module_quiz     (25 marks, 25 min, 10 mcq x 1 + 3 math_problem x 5)
 *   -  2 phase_exam      (50 marks, 60 min, 10 mcq x 1 + 3 problem_solving x 5 + 5 broad_question x 3 + 5 short_question x 2)
 *   -  1 course_final    (100 marks, 90 min, 25 mcq x 1 + 5 scenario x 5 + 10 short_question x 2 + 10 true_false x 1 + 5 math_problem x 4)
 *   Total: 108 assessment_definitions x 20 sets = 2,160 assessment_sets.
 *
 * Strictly scoped to course 'elementary-physics'; never modifies Networking, Cybersecurity, or ISAD.
 *
 * Usage:
 *   cd web && node scripts/seed-physics-assessments.mjs
 *   cd web && node scripts/seed-physics-assessments.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const COURSE_SLUG = "elementary-physics";
const FINAL_EXAM_SLUG = "elementary-physics-course-final";
const SETS_PER_ASSESSMENT = 20;

const FORBIDDEN_PATTERNS = [
  { label: "HSC", regex: /\bhsc\b/i },
  { label: "NCTB", regex: /\bnctb\b/i },
  { label: "Class 11", regex: /\bclass\s*11\b/i },
  { label: "Class 12", regex: /\bclass\s*12\b/i },
  { label: "First Paper", regex: /first\s+paper/i },
  { label: "Second Paper", regex: /second\s+paper/i },
  { label: "Board Exam", regex: /board\s+exam/i },
  { label: "Shahjahan", regex: /\bshahjahan\b/i },
  { label: "Tapan", regex: /\btapan\b/i },
  { label: "CSE", regex: /\bcse\b/i },
  { label: "EWU", regex: /\bewu\b/i },
  { label: "Midterm", regex: /\bmidterm\b/i },
  { label: "Viva", regex: /\bviva\b/i },
];

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}\u{FE0F}]/u;

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedText) {
  let a = hashSeed(seedText) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(items, rng) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildMcqObject(id, tuple, marks, rng) {
  const [prompt, correct, distractors, explanation] = tuple;
  const uniqueOpts = [correct];
  const seen = new Set([correct.toLowerCase()]);
  for (const d of shuffleWithRng(distractors, rng)) {
    const k = d.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      uniqueOpts.push(d);
    }
    if (uniqueOpts.length === 4) break;
  }
  const shuffled = shuffleWithRng(uniqueOpts, rng);
  return {
    id,
    kind: "mcq",
    type: "mcq",
    prompt,
    marks,
    options: shuffled,
    correct_index: shuffled.indexOf(correct),
    explanation,
  };
}

function assertCleanString(label, text) {
  if (typeof text !== "string") return;
  if (EMOJI_REGEX.test(text)) {
    throw new Error(`Guardrail failed: emoji detected in ${label}`);
  }
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) {
      throw new Error(
        `Guardrail failed: forbidden term "${rule.label}" detected in ${label}`
      );
    }
  }
}

function validateQuestionSet(questions, expectedMarks, expectedCounts, label) {
  let sum = 0;
  const counts = {};
  for (const q of questions) {
    sum += q.marks;
    const k = q.kind || q.type;
    counts[k] = (counts[k] ?? 0) + 1;

    assertCleanString(`${label} ${q.id} prompt`, q.prompt);
    assertCleanString(`${label} ${q.id} explanation`, q.explanation);
    assertCleanString(`${label} ${q.id} scenario`, q.scenario_context);
    if (Array.isArray(q.options)) {
      for (const opt of q.options) assertCleanString(`${label} ${q.id} option`, opt);
    }
    if (k === "mcq") {
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.correct_index < 0 || q.correct_index > 3) {
        throw new Error(`Invalid MCQ options/index in ${label} ${q.id}`);
      }
    }
    if (k === "true_false") {
      if (!Array.isArray(q.options) || q.options.length !== 2 || typeof q.expected_boolean !== "boolean") {
        throw new Error(`Invalid True/False question in ${label} ${q.id}`);
      }
    }
    if (k === "math_problem" || k === "problem_solving") {
      if (typeof q.expected_numeric !== "number" || !Number.isFinite(q.expected_numeric)) {
        throw new Error(`Non-finite expected_numeric in ${label} ${q.id}: ${q.expected_numeric}`);
      }
    }
  }

  if (sum !== expectedMarks) {
    throw new Error(`Mark sum mismatch in ${label}: got ${sum}, expected ${expectedMarks}`);
  }
  for (const [k, expCount] of Object.entries(expectedCounts)) {
    if ((counts[k] ?? 0) !== expCount) {
      throw new Error(`Kind count mismatch in ${label} for '${k}': got ${counts[k] ?? 0}, expected ${expCount}`);
    }
  }
}

function buildModuleQuizSet(mod, setNumber) {
  const rng = makeRng(`ep-mq-${mod.num}-s${setNumber}`);
  const mcqs = shuffleWithRng(MODULE_MCQS[mod.num], rng)
    .slice(0, 10)
    .map((t, idx) => buildMcqObject(`mq-m${mod.num}-s${setNumber}-mcq${idx + 1}`, t, 1, rng));

  const maths = MODULE_MATH_GENERATORS[mod.num].map((gen, idx) => {
    const q = gen(setNumber);
    return { ...q, id: `mq-m${mod.num}-s${setNumber}-math${idx + 1}`, marks: 5, kind: "math_problem", type: "math_problem" };
  });
  return [...mcqs, ...maths];
}

function buildPhaseExamSet(phaseNumber, setNumber) {
  const rng = makeRng(`ep-ph-${phaseNumber}-s${setNumber}`);
  const mods = PHYSICS_MODULES.filter((m) => m.phase === phaseNumber);

  // 10 MCQs (1 mark each = 10)
  const mcqPool = mods.flatMap((m) => MODULE_MCQS[m.num]);
  const mcqs = shuffleWithRng(mcqPool, rng)
    .slice(0, 10)
    .map((t, idx) => buildMcqObject(`ph${phaseNumber}-s${setNumber}-mcq${idx + 1}`, t, 1, rng));

  // 3 Problem-Solving questions (5 marks each = 15)
  const pickedMods = shuffleWithRng(mods, rng).slice(0, 3);
  const probs = pickedMods.map((m, idx) => {
    const gen = MODULE_MATH_GENERATORS[m.num][(setNumber + idx) % 3];
    const base = gen(setNumber);
    const rubric = (base.expected_keywords || ["formula", "unit"]).map((kw) => ({
      label: `Step: ${kw}`,
      keywords: [kw.toLowerCase()],
      marks: 1,
    }));
    return {
      ...base,
      id: `ph${phaseNumber}-s${setNumber}-ps${idx + 1}`,
      kind: "problem_solving",
      type: "problem_solving",
      marks: 5,
      rubric,
      step_rubric: undefined,
    };
  });

  // 5 Broad Questions (3 marks each = 15)
  const broads = shuffleWithRng(BROAD_QUESTION_BANK[phaseNumber], rng)
    .slice(0, 5)
    .map(([prompt, kws, exp], idx) => ({
      id: `ph${phaseNumber}-s${setNumber}-bq${idx + 1}`,
      kind: "broad_question",
      type: "broad_question",
      prompt,
      marks: 3,
      min_words: 15,
      expected_keywords: kws,
      rubric: kws.map((kw) => ({ label: `Concept: ${kw}`, keywords: [kw.toLowerCase()], marks: 1 })),
      explanation: exp,
      input_hint: "Structured derivation / conceptual explanation (3 marks).",
    }));

  // 5 Short Questions (2 marks each = 10)
  const shortMods = shuffleWithRng(mods, rng).slice(0, 5);
  const shorts = shortMods.map((m, idx) => {
    const sub = m.subs[(setNumber + idx) % m.subs.length];
    const sq = buildShortQuestionsForSubModule(m, sub, setNumber)[idx % 10];
    return { ...sq, id: `ph${phaseNumber}-s${setNumber}-sq${idx + 1}`, marks: 2 };
  });

  return [...mcqs, ...probs, ...broads, ...shorts];
}

function buildCourseFinalSet(setNumber) {
  const rng = makeRng(`ep-final-s${setNumber}`);

  // 25 MCQs (1 mark each = 25) spanning all 21 chapters!
  const guaranteed = PHYSICS_MODULES.map((m) =>
    buildMcqObject(
      `fin-s${setNumber}-mcq-m${m.num}`,
      MODULE_MCQS[m.num][(setNumber + m.num) % MODULE_MCQS[m.num].length],
      1,
      rng
    )
  );
  const extraPool = PHYSICS_MODULES.flatMap((m) =>
    MODULE_MCQS[m.num].filter((_, idx) => idx !== (setNumber + m.num) % MODULE_MCQS[m.num].length)
  );
  const extras = shuffleWithRng(extraPool, rng)
    .slice(0, 4)
    .map((t, idx) => buildMcqObject(`fin-s${setNumber}-mcq-x${idx + 1}`, t, 1, rng));
  const mcqs = [...guaranteed, ...extras];

  // 5 Scenario-Type Questions (5 marks each = 25)
  const scenarios = shuffleWithRng(SCENARIO_BANK, rng)
    .slice(0, 5)
    .map(([title, context, ask, kws], idx) => ({
      id: `fin-s${setNumber}-sc${idx + 1}`,
      kind: "scenario",
      type: "scenario",
      scenario_context: `${title}: ${context}`,
      prompt: ask,
      marks: 5,
      min_words: 20,
      expected_keywords: kws,
      rubric: kws.map((kw) => ({ label: `Criterion: ${kw}`, keywords: [kw.toLowerCase()], marks: 1 })),
      explanation: `Include key terms: ${kws.join(", ")}.`,
      input_hint: "Connect theory, calculation, and real-world implication (5 marks).",
    }));

  // 10 Short Questions (2 marks each = 20)
  const shortMods = shuffleWithRng(PHYSICS_MODULES, rng).slice(0, 10);
  const shorts = shortMods.map((m, idx) => {
    const sub = m.subs[(setNumber + idx) % m.subs.length];
    const sq = buildShortQuestionsForSubModule(m, sub, setNumber)[idx % 10];
    return { ...sq, id: `fin-s${setNumber}-sq${idx + 1}`, marks: 2 };
  });

  // 10 True / False Questions (1 mark each = 10)
  const tfs = shuffleWithRng(TRUE_FALSE_BANK, rng)
    .slice(0, 10)
    .map(([prompt, expectedBool, exp], idx) => ({
      id: `fin-s${setNumber}-tf${idx + 1}`,
      kind: "true_false",
      type: "true_false",
      prompt,
      marks: 1,
      options: ["True", "False"],
      correct_index: expectedBool ? 0 : 1,
      expected_boolean: expectedBool,
      explanation: exp,
    }));

  // 5 Math Problems (4 marks each = 20)
  const mathMods = shuffleWithRng(PHYSICS_MODULES, rng).slice(0, 5);
  const maths = mathMods.map((m, idx) => {
    const base = MODULE_MATH_GENERATORS[m.num][(setNumber + idx) % 3](setNumber);
    return { ...base, id: `fin-s${setNumber}-math${idx + 1}`, marks: 4, kind: "math_problem", type: "math_problem" };
  });

  return [...mcqs, ...scenarios, ...shorts, ...tfs, ...maths];
}

function buildAllDefinitionsPlan() {
  const plan = [];

  // 84 sub_module_exam
  for (const mod of PHYSICS_MODULES) {
    for (const sub of mod.subs) {
      const [code, subSlug, subTitle] = sub;
      plan.push({
        slug: `ep-sub-${code.replace(".", "-")}-exam`,
        title: `Sub-Module ${code} Exam: ${subTitle}`,
        assessment_type: "sub_module_exam",
        moduleNumber: mod.num,
        subModuleSlug: subSlug,
        phaseNumber: mod.phase,
        max_marks: 20,
        passing_percentage: 60,
        duration_minutes: 15,
        max_base_attempts: 3,
        expectedCounts: { short_question: 10 },
        buildSet: (s) => buildShortQuestionsForSubModule(mod, sub, s),
      });
    }
  }

  // 21 module_quiz
  for (const mod of PHYSICS_MODULES) {
    plan.push({
      slug: `ep-mod-${String(mod.num).padStart(2, "0")}-quiz`,
      title: `Module ${String(mod.num).padStart(2, "0")} Quiz: ${mod.title}`,
      assessment_type: "module_quiz",
      moduleNumber: mod.num,
      subModuleSlug: null,
      phaseNumber: mod.phase,
      max_marks: 25,
      passing_percentage: 60,
      duration_minutes: 25,
      max_base_attempts: 3,
      expectedCounts: { mcq: 10, math_problem: 3 },
      buildSet: (s) => buildModuleQuizSet(mod, s),
    });
  }

  // 2 phase_exam
  for (const ph of [1, 2]) {
    plan.push({
      slug: `ep-phase-${ph}-exam`,
      title: `Elementary Physics Phase ${ph} Exam`,
      assessment_type: "phase_exam",
      moduleNumber: null,
      subModuleSlug: null,
      phaseNumber: ph,
      max_marks: 50,
      passing_percentage: 60,
      duration_minutes: 60,
      max_base_attempts: 3,
      expectedCounts: { mcq: 10, problem_solving: 3, broad_question: 5, short_question: 5 },
      buildSet: (s) => buildPhaseExamSet(ph, s),
    });
  }

  // 1 course_final
  plan.push({
    slug: `${COURSE_SLUG}-final-assessment`,
    title: "Elementary Physics — Course Final Exam",
    assessment_type: "course_final",
    moduleNumber: null,
    subModuleSlug: null,
    phaseNumber: null,
    max_marks: 100,
    passing_percentage: 60,
    duration_minutes: 90,
    max_base_attempts: 3,
    expectedCounts: { mcq: 25, scenario: 5, short_question: 10, true_false: 10, math_problem: 5 },
    buildSet: (s) => buildCourseFinalSet(s),
  });

  return plan;
}

async function main() {
  loadEnvLocal();
  const plan = buildAllDefinitionsPlan();

  // Validate ALL 108 definitions and ALL 2,160 sets locally before ANY DB write!
  const byType = {};
  const generatedBySlug = new Map();
  let totalSets = 0;

  for (const def of plan) {
    assertCleanString(`def ${def.slug} title`, def.title);
    byType[def.assessment_type] = (byType[def.assessment_type] ?? 0) + 1;
    const sets = [];
    for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
      const qs = def.buildSet(s);
      validateQuestionSet(qs, def.max_marks, def.expectedCounts, `${def.slug} set ${s}`);
      sets.push({ set_number: s, questions: qs });
      totalSets += 1;
    }
    generatedBySlug.set(def.slug, sets);
  }

  console.log("=== Elementary Physics 4-Tier Assessment Validation ===");
  console.log(`Definitions validated: ${plan.length} (expected 108)`);
  console.log(`  sub_module_exam : ${byType.sub_module_exam ?? 0} (20 marks each, 15 min, 10 short_question)`);
  console.log(`  module_quiz     : ${byType.module_quiz ?? 0} (25 marks each, 25 min, 10 mcq + 3 math_problem)`);
  console.log(`  phase_exam      : ${byType.phase_exam ?? 0} (50 marks each, 60 min, 10 mcq + 3 ps + 5 broad + 5 short)`);
  console.log(`  course_final    : ${byType.course_final ?? 0} (100 marks, 90 min, 25 mcq + 5 scenario + 10 short + 10 T/F + 5 math)`);
  console.log(`Total sets validated: ${totalSets} (min = ${SETS_PER_ASSESSMENT}, max = ${SETS_PER_ASSESSMENT})`);
  console.log("Mark sums verified: 20 / 25 / 50 / 100 exact across ALL 2,160 sets.");
  console.log("Guardrails passed: 0 emojis, 0 forbidden terms.\n");

  if (DRY_RUN) {
    console.log("Dry-run complete. No database writes performed.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local (or environment)."
    );
    console.error(
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-assessments.mjs"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: courseRow, error: courseErr } = await supabase
    .from("courses")
    .select("id, slug, title")
    .eq("slug", COURSE_SLUG)
    .maybeSingle();
  if (courseErr || !courseRow) {
    throw new Error(
      `Course '${COURSE_SLUG}' not found. Run supabase/migrations/021_elementary_physics_schema_and_skeleton.sql first.`
    );
  }

  const [modsRes, subsRes, examRes] = await Promise.all([
    supabase.from("modules").select("id, module_number").eq("course_id", courseRow.id),
    supabase.from("sub_modules").select("id, slug").eq("course_id", courseRow.id),
    supabase.from("exams").select("id, slug").eq("slug", FINAL_EXAM_SLUG).maybeSingle(),
  ]);
  if (modsRes.error) throw modsRes.error;
  if (subsRes.error) throw subsRes.error;
  if (examRes.error) throw examRes.error;

  const modIdByNum = new Map((modsRes.data ?? []).map((m) => [m.module_number, m.id]));
  const subIdBySlug = new Map((subsRes.data ?? []).map((s) => [s.slug, s.id]));

  const defsToUpsert = plan.map((def) => ({
    course_id: courseRow.id,
    module_id: def.moduleNumber !== null ? (modIdByNum.get(def.moduleNumber) ?? null) : null,
    sub_module_id: def.subModuleSlug !== null ? (subIdBySlug.get(def.subModuleSlug) ?? null) : null,
    lab_id: null,
    exam_id: def.assessment_type === "course_final" ? (examRes.data?.id ?? null) : null,
    phase_number: def.phaseNumber,
    slug: def.slug,
    title: def.title,
    assessment_type: def.assessment_type,
    max_marks: def.max_marks,
    passing_percentage: def.passing_percentage,
    duration_minutes: def.duration_minutes,
    max_base_attempts: def.max_base_attempts,
  }));

  console.log(`Upserting ${defsToUpsert.length} Elementary Physics assessment_definitions...`);
  const { data: savedDefs, error: defsErr } = await supabase
    .from("assessment_definitions")
    .upsert(defsToUpsert, { onConflict: "slug" })
    .select("id, slug, assessment_type, max_marks");
  if (defsErr) throw defsErr;

  const batch = [];
  let upsertedSets = 0;

  async function flush() {
    if (batch.length === 0) return;
    const chunk = batch.splice(0, batch.length);
    const { error } = await supabase
      .from("assessment_sets")
      .upsert(chunk, { onConflict: "assessment_id,set_number" });
    if (error) throw error;
    upsertedSets += chunk.length;
  }

  for (const def of savedDefs ?? []) {
    const sets = generatedBySlug.get(def.slug) ?? [];
    for (const st of sets) {
      batch.push({
        assessment_id: def.id,
        set_number: st.set_number,
        questions: st.questions,
      });
      if (batch.length >= 40) await flush();
    }
  }
  await flush();

  // Live Supabase count verification scoped strictly to elementary-physics definitions
  const defIds = new Set((savedDefs ?? []).map((d) => d.id));
  const countsMap = new Map();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("assessment_sets")
      .select("assessment_id")
      .in("assessment_id", Array.from(defIds))
      .range(from, from + 999);
    if (error) throw error;
    for (const row of data ?? []) {
      countsMap.set(row.assessment_id, (countsMap.get(row.assessment_id) ?? 0) + 1);
    }
    if (!data || data.length < 1000) break;
  }

  const countArr = (savedDefs ?? []).map((d) => countsMap.get(d.id) ?? 0);
  const minSets = Math.min(...countArr);
  const maxSets = Math.max(...countArr);

  console.log("=== Live Supabase Verification Report ===");
  console.log(`Elementary Physics definitions: ${savedDefs.length}`);
  console.log(`Elementary Physics sets upserted: ${upsertedSets}`);
  console.log(`Sets per definition -> min: ${minSets}, max: ${maxSets}`);
  if (savedDefs.length !== 108 || upsertedSets !== 2160 || minSets !== 20 || maxSets !== 20) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
