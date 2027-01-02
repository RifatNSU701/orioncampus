import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Idempotent Artificial Intelligence Standard 3-Tier (45% / 20% / 35%) Assessment Seeder:
 *   - 18 module_exam    (25 marks, 12 min, 25 MCQs x 1)
 *   - 18 lab_assessment (15 marks, 15 min, 15 MCQs x 1)
 *   -  1 course_final   (35 marks, 45 min, 15 MCQs x 1 + 3 Problem-Solving x 4 + 2 Scenario x 4)
 *   Total: 37 assessment_definitions x 20 randomized sets = 740 assessment_sets.
 *
 * Keeps courses.grading_config = NULL for 'artificial-intelligence' (Standard 3-Tier).
 * Never modifies Networking, Cybersecurity, ISAD, or Elementary Physics.
 *
 * Usage:
 *   node web/scripts/seed-ai-assessments.mjs
 *   node web/scripts/seed-ai-assessments.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const COURSE_SLUG = "artificial-intelligence";
const SETS_PER_ASSESSMENT = 20;
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(SCRIPT_DIR, "..");

const FORBIDDEN_PATTERNS = [
  { label: "EWU", regex: /\bewu\b/i },
  { label: "CSE366", regex: /\bcse\s*366\b/i },
  { label: "ICE476", regex: /\bice\s*476\b/i },
  { label: "ICE475", regex: /\bice\s*475\b/i },
  { label: "CO1-CO4", regex: /\bco[1-4]\b/i },
  { label: "Midterm", regex: /\bmidterm\b/i },
  { label: "Viva", regex: /\bviva\b/i },
  { label: "HSC", regex: /\bhsc\b/i },
  { label: "NCTB", regex: /\bnctb\b/i },
  { label: "Raihan", regex: /\braihan\b/i },
  { label: "Al-Imran", regex: /al-imran/i },
  { label: "Zero to Hero", regex: /zero\s+to\s+hero/i },
  { label: "Mastery", regex: /\bmastery\b/i },
];

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}\u{FE0F}]/u;

function loadEnvLocal() {
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "web", ".env.local"),
    path.resolve(WEB_ROOT, ".env.local"),
  ];
  const envPath = candidates.find((p) => fs.existsSync(p));
  if (!envPath) return;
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
    if (!process.env[key]) process.env[key] = value;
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

function uniqueFourOptions(correct, distractors, rng) {
  const cleanCorrect = String(correct).trim();
  const seen = new Set([cleanCorrect.toLowerCase()]);
  const picked = [];
  for (const d of shuffleWithRng(distractors, rng)) {
    const clean = String(d).trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      picked.push(clean);
    }
    if (picked.length === 3) break;
  }
  const fallbacks = [
    "Ignore environment uncertainty and skip state verification",
    "Replace the mathematical objective with random guessing",
    "Disable all validation constraints during execution",
    "Discard posterior updates and reuse the constant prior",
  ];
  for (const fb of fallbacks) {
    if (picked.length === 3) break;
    if (!seen.has(fb.toLowerCase())) {
      seen.add(fb.toLowerCase());
      picked.push(fb);
    }
  }
  const options = shuffleWithRng([cleanCorrect, ...picked], rng);
  return { options, correct_index: options.indexOf(cleanCorrect) };
}

function assertCleanString(label, text) {
  if (typeof text !== "string") return;
  if (EMOJI_REGEX.test(text)) {
    throw new Error(`Guardrail failed: emoji detected in ${label}`);
  }
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) {
      throw new Error(`Guardrail failed: forbidden term "${rule.label}" in ${label}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Deep University-Grade AI MCQ Bank (54 items: 3 per module M01-M18)
// ---------------------------------------------------------------------------

const AI_MCQS = [
  // M01
  [1, "What does PEAS stand for when specifying an intelligent agent task environment?", "Performance measure, Environment, Actuators, Sensors", ["Planning, Entropy, Attention, Search", "Probability, Equilibrium, Actions, States", "Policy, Exploration, Architecture, Scoring"], "PEAS defines the metric, world, output hardware/APIs, and input perception channels."],
  [1, "Which agent architecture explicitly trades off competing goals such as speed versus safety?", "Utility-based agent", ["Simple reflex agent", "Stateless lookup table", "Pure random walker"], "A utility function maps world states to real numbers so the agent balances trade-offs rationally."],
  [1, "Why do robotics stacks separate high-level deliberation from low-level reflex loops?", "Slow strategic planning must not delay fast millisecond safety reactions", ["Low-level loops cannot access sensors", "High-level planners eliminate physical actuators", "Reflex loops require exponential RAM"], "Hierarchical control isolates 0.5 Hz mission planning from 50 Hz obstacle avoidance."],
  // M02
  [2, "Which data structure guarantees Breadth-First Search finds the shallowest-hop goal?", "FIFO queue", ["LIFO stack", "Hash set without order", "Max-heap on heuristic"], "FIFO expands nodes strictly level by level in non-decreasing depth order."],
  [2, "When must Uniform-Cost Search check whether a state is the goal to guarantee minimum cost?", "When popping the node from the priority queue for expansion", ["Before adding the initial start node", "Immediately when generating a child neighbor", "After emptying the entire graph"], "Checking on dequeue guarantees no cheaper path to the goal sits unexpanded in the queue."],
  [2, "What is the peak space complexity of Iterative Deepening Depth-First Search (IDS)?", "O(b * d)", ["O(b^d)", "O(d^b)", "O(2^d)"], "IDS retains DFS linear stack memory while matching BFS shallowest-goal optimality."],
  // M03
  [3, "What defines an admissible heuristic h(n) in A* search?", "0 <= h(n) <= h*(n) for every state n", ["h(n) >= h*(n) for every state n", "h(n) equals 0 on all non-goal nodes only", "h(n) strictly exceeds g(n)"], "Admissible heuristics never overestimate the true optimal remaining cost to a goal."],
  [3, "Which condition ensures Graph-Search A* pops each node at its optimal g*(n) without reopening?", "Consistency (triangle inequality): h(n) <= c(n,a,n') + h(n')", ["Greedy tie-breaking on h(n) alone", "Removing the explored set completely", "Setting weight w = 3.0"], "Consistency guarantees f(n) is monotonically non-decreasing along every path."],
  [3, "How does Iterative Deepening A* (IDA*) avoid running out of RAM on large search spaces?", "Depth-first sweeps capped by iteratively increasing f-cost thresholds", ["Caching every visited node permanently in a global heap", "Ignoring path cost g(n) completely", "Discarding the goal test until depth 100"], "IDA* keeps only the active DFS recursion stack O(bd) while remaining optimal."],
  // M04
  [4, "In STRIPS planning notation, how does applying action a transform symbolic state s?", "s' = (s \\ Del(a)) U Add(a)", ["s' = s U Del(a)", "s' = Pre(a) intersect Add(a)", "s' = s \\ Pre(a)"], "Applicable actions remove Delete-list fluents and insert Add-list fluents."],
  [4, "Why does backward regression planning often crush forward progression in large logistics domains?", "It considers only actions whose Add-list achieves a needed goal fluent", ["It ignores all preconditions and delete lists", "It expands every irrelevant object automatically", "It always produces invalid plans"], "Goal-directed regression filters out distractor objects that do not affect the goal."],
  [4, "How does Partial-Order Planning (POP) resolve an action that clobbers a causal link?", "Promotion (order after consumer) or Demotion (order before producer)", ["Deleting the goal predicate", "Swapping DFS for BFS", "Setting heuristic weight to zero"], "Promotion and demotion preserve the protected fluent without over-constraining unrelated steps."],
  // M05
  [5, "As temperature T approaches infinity in Simulated Annealing, what does exp(Delta E / T) approach?", "1 (accepts worsening moves like a random walk)", ["0 (pure greedy hill climbing)", "-1 (reverses gradient sign)", "0.5 regardless of Delta E"], "At very high T, Delta E / T approaches 0 so exp(0) = 1."],
  [5, "What major failure mode traps steepest-ascent hill climbing on multi-peak landscapes?", "Halting permanently at suboptimal local maxima or flat plateaus", ["Infinite memory consumption inside the queue", "Diverging to negative infinity automatically", "Guaranteeing global optimum every run"], "Because hill climbing refuses downhill steps, poor initial seeds trap it locally."],
  [5, "On a convex quadratic with maximum Hessian eigenvalue lambda_max, when does gradient descent stay stable?", "eta < 2 / lambda_max", ["eta > 2 * lambda_max", "eta = lambda_max^2", "eta < 0"], "Exceeding 2 / lambda_max flips error sign and grows oscillation amplitude each step."],
  // M06
  [6, "In fitness-proportionate roulette-wheel selection, what is the selection probability of individual i?", "f_i / sum_j f_j", ["1 / (f_i * N)", "max(f) - f_i", "sqrt(f_i) / N"], "Each sector occupies a slice proportional to its share of total population fitness."],
  [6, "In Differential Evolution (DE/rand/1/bin), how is mutant donor vector v_i formed?", "v_i = x_{r1} + F * (x_{r2} - x_{r3})", ["v_i = x_{r1} * x_{r2} * x_{r3}", "v_i = (x_{r1} + x_{r2}) / F", "v_i = -F * grad f(x_i)"], "Scaled population difference vectors adapt continuous mutation step size naturally."],
  [6, "Why do Genetic Algorithms combine crossover with a small bit-flip mutation rate?", "Crossover recombines good schemas while mutation restores lost alleles", ["Mutation eliminates the fitness function", "Crossover removes all diversity immediately", "Both replace selection pressure entirely"], "Zero mutation allows fixed alleles to stay permanently lost across generations."],
  // M07
  [7, "Which CSP variable-ordering heuristic implements the fail-first principle?", "Minimum Remaining Values (MRV)", ["Maximum Remaining Values", "Random shuffling at every node", "Least Constraining Variable"], "Picking the variable with fewest legal options detects dead ends as early as possible."],
  [7, "In AC-3 arc consistency, what must happen whenever REVISE shrinks domain D(X_i)?", "Re-enqueue all neighbor arcs (X_k, X_i) for re-checking", ["Immediately declare the CSP solved", "Clear the entire constraint queue", "Double every remaining domain value"], "Shrinking D(X_i) may remove the only valid partner supporting some neighbor X_k."],
  [7, "What is the worst-case time complexity of AC-3 with c binary constraints and max domain size d?", "O(c * d^3)", ["O(c + d)", "O(d!)", "O(log c)"], "Each arc can return to the queue at most d times, costing O(d^2) per revision check."],
  // M08
  [8, "With ideal move ordering, how does Alpha-Beta pruning reduce depth-m branching complexity?", "From O(b^m) down to roughly O(b^{m/2})", ["From O(b^m) to O(m)", "From O(b^m) to O(b)", "It never reduces node count"], "Effective branching drops toward sqrt(b), roughly doubling reachable ply depth."],
  [8, "When does an Alpha-Beta cutoff trigger safely without altering the Minimax root value?", "Whenever beta <= alpha", ["Whenever alpha = -infinity", "Whenever depth is even", "Whenever beta > alpha + 10"], "Further siblings cannot improve an ancestor MAX/MIN decision once bounds cross."],
  [8, "In MCTS UCT scoring (w_j / n_j) + c * sqrt(ln(N) / n_j), what does increasing constant c do?", "Encourages more exploration of under-visited child moves", ["Forces pure greedy exploitation only", "Eliminates simulation rollouts", "Reduces tree depth to 1"], "Larger c amplifies the logarithmic exploration bonus for low visit counts n_j."],
  // M09
  [9, "In a two-player strategic matrix, what defines a Pure-Strategy Nash Equilibrium?", "A cell where each player plays a mutual best response to the other", ["The cell maximizing total combined payoff", "Any cell eliminated by IESDS", "Always the top-left corner"], "No player can strictly improve their own payoff by unilaterally switching strategy."],
  [9, "In Prisoner's Dilemma, why is mutual defection (1,1) NOT Pareto-optimal?", "Mutual cooperation (3,3) strictly improves both players simultaneously", ["Defection is dominated by cooperation", "Pareto ignores player 2 payoffs", "Mixed strategies give (5,5)"], "Equilibrium stability does not guarantee collective social efficiency."],
  [9, "What does Backward Induction eliminate in sequential extensive-form games?", "Non-credible threats off the equilibrium path", ["All terminal utility nodes", "Root player decisions", "Probability distributions on dice"], "Solving from leaves upward isolates Subgame Perfect Equilibria."],
  // M10
  [10, "When does propositional knowledge base KB semantically entail query alpha (KB |= alpha)?", "Every model making KB true also makes alpha true", ["At least one model satisfies alpha", "KB contains the literal ~alpha", "alpha has more symbols than KB"], "Zero counterexample worlds (KB=T, alpha=F) can exist under entailment."],
  [10, "How does CNF Resolution prove KB |= alpha by refutation?", "Show KB & ~alpha derives the empty clause [] (contradiction)", ["Prove KB & alpha is a tautology", "Delete all negative literals from KB", "Run BFS over truth-table headers"], "Deriving [] proves no model satisfies KB while falsifying alpha."],
  [10, "Which inference strategy is goal-driven and expands only clauses needed for the target query?", "Backward chaining", ["Forward chaining", "Full truth-table enumeration", "Random model walk"], "Top-down goal stacks skip irrelevant facts unrelated to the query."],
  // M11
  [11, "During false-positive KB debugging, which rule is guaranteed to be faulty?", "A rule whose head is false in reality while all body atoms are true in reality", ["Any rule with more than two premises", "A rule that never fired", "A rule mentioning an askable atom"], "True premises should never entail a false conclusion in a sound rule."],
  [11, "In consistency-based diagnosis, what does a minimal conflict set represent?", "A minimal subset of ok(c) assumptions contradicting observed telemetry", ["The complete list of unused rules", "A single sensor guaranteed working", "All components with positive cost"], "At least one component inside every conflict set must be faulty to restore consistency."],
  [11, "How does Reiter's Hitting Set Tree identify parsimonious minimal diagnoses?", "Branch on unresolved conflicts and prune supersets of valid hitting sets", ["Always assume every component failed at once", "Ignore second and third alarms", "Replace conflicts with random guesses"], "Minimal hitting sets cover every conflict without redundant fault claims."],
  // M12
  [12, "Why does a 98% sensitive test still yield low posterior P(H|E) when prior P(H) = 1%?", "False positives across the 99% healthy majority outnumber true cases", ["Sensitivity is subtracted from 1", "Bayes' rule ignores false alarms", "Prior P(H) cancels out automatically"], "Base-rate prevalence heavily governs positive predictive value."],
  [12, "What happens to a Naive Bayes classifier with Laplace smoothing k = 0 on an unseen token?", "Likelihood becomes 0 and log(0) = -inf collapses that class score", ["Accuracy jumps to 100%", "Prior automatically doubles", "Word is duplicated twice"], "Additive smoothing k > 0 reserves small non-zero mass for unseen words."],
  [12, "Which property always holds for Value of Perfect Information (VPI)?", "VPI >= 0 (equals 0 if the optimal action never changes)", ["VPI is always strictly negative", "VPI equals 1 - Prior", "VPI exceeds infinite utility"], "Free exact information can never lower expected decision utility."],
  // M13
  [13, "In a Bayesian Network collider A -> B <- C, when do A and C become dependent?", "When B or any descendant of B is observed (explaining away)", ["Only when B is completely unobserved", "Never under any evidence", "Only when A and C share a name"], "Observing a shared effect activates the V-structure trail."],
  [13, "Which nodes form the minimal Markov blanket of node X in a Bayesian Network?", "Parents of X, children of X, and children's other parents (co-parents)", ["Only the root nodes of the DAG", "Every node at the same depth", "Only descendants of X"], "Conditioned on its Markov blanket, X is independent of the rest of the network."],
  [13, "Why does eliminating a high-degree hub node early hurt Variable Elimination runtime?", "Multiplying its neighbor factors creates an exponentially larger intermediate table", ["It converts probabilities into negative numbers", "It violates Bayes' rule", "It forces rejection sampling"], "Peak factor size scales as O(d^(treewidth + 1))."],
  // M14
  [14, "Which two conditions guarantee a finite Markov chain converges to a unique stationary pi*?", "Irreducibility and aperiodicity", ["Zero diagonal and negative entries", "Symmetry and unit variance", "Single absorbing trap state"], "Every state must reach every other state without deterministic cycle trapping."],
  [14, "How does Viterbi decoding differ from HMM Forward-Backward smoothing?", "Viterbi finds the single highest-probability joint path via max-product DP", ["Viterbi ignores transition probabilities", "Viterbi runs in exponential time O(2^T)", "Viterbi uses only the final observation"], "Smoothing computes marginal per-step beliefs; Viterbi guarantees globally valid sequences."],
  [14, "In a 1D Kalman Filter, what happens to Kalman Gain K_t as sensor noise variance R grows huge?", "K_t approaches 0 so the filter trusts its motion prediction over noisy readings", ["K_t approaches 1 to copy every spike", "K_t becomes negative", "Uncertainty P drops instantly to zero"], "K_t = P_pred / (P_pred + R) automatically down-weights unreliable measurements."],
  // M15
  [15, "Why must feature scalers and imputers be fit inside each k-fold training split?", "Fitting on the full dataset leaks validation distribution statistics into training", ["Scalers cannot operate on arrays under 1,000 rows", "Test labels are required for mean subtraction", "Cross-validation forbids numeric features"], "Strict per-fold fitting ensures honest out-of-sample error estimates."],
  [15, "What does Information Gain IG(S, A) measure inside a Decision Tree split?", "Reduction in expected label entropy after partitioning S on feature A", ["Increase in parameter count", "Square root of tree depth", "Fraction of missing values"], "Pure child splits drive entropy to 0 bits and maximize IG."],
  [15, "How does L1 (Lasso) regularization differ structurally from L2 (Ridge)?", "L1 drives weak feature weights exactly to zero, yielding sparse models", ["L1 strictly prevents zero weights", "L2 removes all regularization at small lambda", "Both require decision trees"], "The non-differentiable L1 corner at 0 encourages exact sparsity."],
  // M16
  [16, "Why does a single-layer perceptron fail to represent the 2D XOR truth table?", "XOR is not linearly separable by any single hyperplane", ["XOR requires 100 output classes", "Perceptrons reject binary 0/1 inputs", "Weights cannot be negative"], "A 2-neuron hidden layer combines two boundaries to solve XOR exactly."],
  [16, "Why does Binary Cross-Entropy pair smoothly with a Sigmoid output layer?", "The sigmoid derivative cancels the log denominator, yielding clean error (y_hat - y)", ["It sets all gradients to constant 1", "It removes the need for backpropagation", "It prevents probabilities between 0 and 1"], "Unlike MSE, confident wrong predictions keep strong corrective gradients."],
  [16, "Which weight initialization matches ReLU hidden layers to preserve forward activation variance?", "He / Kaiming initialization (Var = 2 / n_in)", ["All-zero identical initialization", "Constant +10 initialization", "Var = 100 / n_in"], "Zero initialization breaks symmetry; factor 2 offsets ReLU zeroing negative inputs."],
  // M17
  [17, "What is the spatial output width of a 2D convolution given W, kernel K, padding P, stride S?", "floor((W - K + 2P) / S) + 1", ["(W * K) / (P + S)", "W + K - P - S", "ceil((W + K) / S)"], "Standard tensor-shape rule across CNN feature stages."],
  [17, "If input image resolution doubles from 224 to 448, how do CNN conv layer parameter counts change?", "Parameter count stays unchanged (spatial weight sharing)", ["Parameters quadruple (4x)", "Parameters drop in half", "Parameters square"], "Conv weights depend only on K, C_in, and C_out—not H or W."],
  [17, "Why do ResNet skip connections (F(x) + x) stop gradient collapse in deep networks?", "Derivative carries an identity '+1' highway term directly back to early layers", ["Skip links remove all non-linearities", "Skip links delete layer weights", "Skip links enforce batch size 1"], "d(F(x)+x)/dx = 1 + F'(x) keeps early-layer updates active across 100+ layers."],
  // M18
  [18, "Why does Scaled Dot-Product Attention divide QK^T by sqrt(d_k)?", "To keep dot-product variance near 1 so softmax avoids saturating gradients", ["To make attention matrices strictly diagonal", "To remove the value matrix V", "To turn quadratic attention linear"], "Without scaling, variance grows as d_k and pushes softmax near one-hot saturation."],
  [18, "Which exact guarantee distinguishes Shapley (SHAP) attributions from heuristic feature weights?", "Local additivity: base value E[f] + sum phi_i equals the exact prediction f(x)", ["Always guarantees causal intervention truth", "Requires zero baseline distribution", "Sets all features equal to 0.5"], "Shapley efficiency reconstructs the exact model output cleanly."],
  [18, "How does Grad-CAM detect a spurious background shortcut in a high-accuracy image classifier?", "By highlighting heatmap mass focused on irrelevant tags/watermarks instead of the object", ["By raising learning rate by 10x", "By deleting validation labels", "By replacing CNN layers with random numbers"], "Visual attribution catches models that ace validation via unintended correlations."],
];

// Parameterized numerical MCQ generators (keeps all 20 sets distinct & mathematically fresh!)
function buildDynamicAiMcq(modNum, setNum, rng) {
  if (modNum === 5) {
    const dE = -4 - (setNum % 6) * 2;
    const T = 4 + (setNum % 5) * 4;
    const p = (Math.exp(dE / T) * 100).toFixed(1);
    const built = uniqueFourOptions(
      `${p}%`,
      [`${Math.min(99.9, Math.exp(dE / (T * 2)) * 100).toFixed(1)}%`, `${(Math.exp(dE / Math.max(1, T / 2)) * 100).toFixed(1)}%`, `${((1 - Math.exp(dE / T)) * 100).toFixed(1)}%`],
      rng
    );
    return {
      id: `ai-dyn-m${modNum}-s${setNum}`,
      type: "mcq",
      marks: 1,
      prompt: `In Simulated Annealing, if a candidate move changes objective by Delta E = ${dE} at temperature T = ${T}, what is its Metropolis acceptance probability exp(Delta E / T)?`,
      options: built.options,
      correct_index: built.correct_index,
      explanation: `exp(${dE} / ${T}) = ${Math.exp(dE / T).toFixed(4)} = ${p}%.`,
    };
  }
  if (modNum === 17) {
    const W = [28, 32, 64, 128][setNum % 4];
    const K = setNum % 2 === 0 ? 3 : 5;
    const P = K === 3 ? (setNum % 3 === 0 ? 1 : 0) : 2;
    const S = setNum % 3 === 1 ? 2 : 1;
    const O = Math.floor((W - K + 2 * P) / S) + 1;
    const built = uniqueFourOptions(`${O}`, [`${O + 1}`, `${Math.max(1, O - 1)}`, `${O + 2}`], rng);
    return {
      id: `ai-dyn-m${modNum}-s${setNum}`,
      type: "mcq",
      marks: 1,
      prompt: `A 2D conv layer receives width W = ${W} with kernel K = ${K}, padding P = ${P}, and stride S = ${S}. What is the output spatial width?`,
      options: built.options,
      correct_index: built.correct_index,
      explanation: `floor((${W} - ${K} + 2*${P}) / ${S}) + 1 = ${O}.`,
    };
  }
  if (modNum === 14) {
    const pPred = 2 + (setNum % 5);
    const R = 4 + (setNum % 4) * 2;
    const Kval = (pPred / (pPred + R)).toFixed(3);
    const built = uniqueFourOptions(
      Kval,
      [(R / (pPred + R)).toFixed(3), (pPred / (R + 1)).toFixed(3), ((pPred + 1) / (pPred + R + 3)).toFixed(3)],
      rng
    );
    return {
      id: `ai-dyn-m${modNum}-s${setNum}`,
      type: "mcq",
      marks: 1,
      prompt: `In a 1D Kalman Filter with predicted variance P_pred = ${pPred} and measurement noise variance R = ${R}, what is the exact Kalman Gain K_t?`,
      options: built.options,
      correct_index: built.correct_index,
      explanation: `K_t = ${pPred} / (${pPred} + ${R}) = ${Kval}.`,
    };
  }
  // Fallback exact parameterized Roulette-Wheel probability
  const f1 = 10 + (setNum % 6) * 5;
  const fOther = 60 + (setNum % 4) * 10;
  const tot = f1 + fOther;
  const pct = ((f1 / tot) * 100).toFixed(1);
  const built = uniqueFourOptions(
    `${pct}%`,
    [`${((f1 / fOther) * 100).toFixed(1)}%`, `${((fOther / tot) * 100).toFixed(1)}%`, `${(f1 / 2).toFixed(1)}%`],
    rng
  );
  return {
    id: `ai-dyn-m${modNum}-s${setNum}`,
    type: "mcq",
    marks: 1,
    prompt: `In roulette-wheel selection, chromosome A has fitness ${f1} and all other chromosomes sum to ${fOther}. What is A's selection probability?`,
    options: built.options,
    correct_index: built.correct_index,
    explanation: `p_A = ${f1} / (${f1} + ${fOther}) = ${f1}/${tot} = ${pct}%.`,
  };
}

function buildModuleExamSet(mod, setNumber) {
  const rng = makeRng(`${COURSE_SLUG}:mod:${mod.module_number}:set:${setNumber}`);
  const ownMcqs = AI_MCQS.filter(([m]) => m === mod.module_number);
  const otherMcqs = shuffleWithRng(
    AI_MCQS.filter(([m]) => m !== mod.module_number),
    rng
  );

  const questions = [];
  const used = new Set();

  // 1. Add all 3 module-specific core MCQs first
  for (const [, prompt, correct, distractors, explanation] of shuffleWithRng(ownMcqs, rng)) {
    const built = uniqueFourOptions(correct, distractors, rng);
    questions.push({
      id: `ai-m${mod.module_number}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt,
      options: built.options,
      correct_index: built.correct_index,
      explanation,
    });
    used.add(prompt);
  }

  // 2. Add 1 fresh parameterized numerical MCQ
  questions.push(buildDynamicAiMcq(mod.module_number, setNumber, rng));

  // 3. Fill remaining up to 25 MCQs from shuffled cross-module AI pool
  for (const [, prompt, correct, distractors, explanation] of otherMcqs) {
    if (questions.length >= 25) break;
    if (used.has(prompt)) continue;
    used.add(prompt);
    const built = uniqueFourOptions(correct, distractors, rng);
    questions.push({
      id: `ai-m${mod.module_number}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt,
      options: built.options,
      correct_index: built.correct_index,
      explanation,
    });
  }
  return questions;
}

function buildLabAssessmentSet(lab, modNumber, modTitle, setNumber) {
  const rng = makeRng(`${COURSE_SLUG}:lab:${lab.slug}:set:${setNumber}`);
  const questions = [];
  const used = new Set();

  // Pull up to 3 embedded questions from lab.config.questions when valid 4-option items exist
  const configQs = lab.config && typeof lab.config === "object" && Array.isArray(lab.config.questions)
    ? lab.config.questions
    : [];
  for (const rawQ of shuffleWithRng(configQs, rng)) {
    if (questions.length >= 3) break;
    if (
      rawQ &&
      typeof rawQ.question === "string" &&
      Array.isArray(rawQ.options) &&
      rawQ.options.length >= 3 &&
      typeof rawQ.correctIndex === "number" &&
      rawQ.correctIndex >= 0 &&
      rawQ.correctIndex < rawQ.options.length
    ) {
      const correct = String(rawQ.options[rawQ.correctIndex]);
      const distractors = rawQ.options.filter((_, i) => i !== rawQ.correctIndex).map(String);
      const built = uniqueFourOptions(correct, distractors, rng);
      questions.push({
        id: `ai-lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
        type: "mcq",
        marks: 1,
        prompt: rawQ.question.trim(),
        options: built.options,
        correct_index: built.correct_index,
        explanation:
          typeof rawQ.explanation === "string"
            ? rawQ.explanation
            : `Verified lab objective for ${lab.title}.`,
      });
      used.add(rawQ.question.trim());
    }
  }

  // Add 1 clean lab-anchored question (zero forbidden terms)
  const applied = uniqueFourOptions(
    "Verify theoretical assumptions, edge cases, and quantitative outputs step by step",
    [
      "Skip diagnostic checks and record the first unverified output",
      "Remove all constraints and ignore objective metrics",
      "Hard-code a constant answer without testing inputs",
    ],
    rng
  );
  questions.push({
    id: `ai-lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
    type: "mcq",
    marks: 1,
    prompt: `When executing "${lab.title}" (${modTitle}), which habit demonstrates rigorous engineering understanding?`,
    options: applied.options,
    correct_index: applied.correct_index,
    explanation: `Rigorous completion of ${lab.title} requires validating assumptions and outputs step by step.`,
  });

  // Prioritize same-module MCQs, then fill up to 15 MCQs from full AI bank
  const prioritized = [
    ...shuffleWithRng(AI_MCQS.filter(([m]) => m === modNumber), rng),
    ...shuffleWithRng(AI_MCQS.filter(([m]) => m !== modNumber), rng),
  ];
  for (const [, prompt, correct, distractors, explanation] of prioritized) {
    if (questions.length >= 15) break;
    if (used.has(prompt)) continue;
    used.add(prompt);
    const built = uniqueFourOptions(correct, distractors, rng);
    questions.push({
      id: `ai-lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt,
      options: built.options,
      correct_index: built.correct_index,
      explanation,
    });
  }
  return questions;
}

function buildFinalProblemSolving(setNumber) {
  // 3 Problem-Solving questions x 4 marks = 12 marks
  const W = [28, 32, 64, 96, 128][setNumber % 5];
  const K = setNumber % 2 === 0 ? 3 : 5;
  const P = K === 3 ? 1 : 2;
  const S = setNumber % 3 === 0 ? 2 : 1;
  const outDim = Math.floor((W - K + 2 * P) / S) + 1;

  const pH = [0.01, 0.02, 0.05][setNumber % 3];
  const sens = 0.9;
  const fpr = 0.05;
  const postPct = Number((((sens * pH) / (sens * pH + fpr * (1 - pH))) * 100).toFixed(1));

  const pPred = 2 + (setNumber % 4);
  const R = 4 + (setNumber % 3) * 2;
  const gain = Number((pPred / (pPred + R)).toFixed(3));

  return [
    {
      id: "fin-ps-1",
      type: "problem_solving",
      marks: 4,
      prompt: `A 2D convolutional layer takes input width W = ${W}, kernel K = ${K}, padding P = ${P}, and stride S = ${S}. Compute the exact output spatial width and explain the formula briefly.`,
      input_hint: "Include the integer output dimension and reference (W - K + 2P)/S + 1.",
      expected_numeric: outDim,
      numeric_tolerance: 0,
      expected_keywords: ["floor", "padding", "stride"],
      rubric: [
        { label: "Correct output dimension", keywords: [String(outDim)], marks: 2.5 },
        { label: "Cites padding and stride formula", keywords: ["padding", "stride", "kernel"], marks: 1.5 },
      ],
      explanation: `Output width = floor((${W} - ${K} + 2*${P}) / ${S}) + 1 = ${outDim}.`,
    },
    {
      id: "fin-ps-2",
      type: "problem_solving",
      marks: 4,
      prompt: `A diagnostic test has sensitivity P(E|H) = 90%, false-positive rate P(E|~H) = 5%, and disease prevalence P(H) = ${(pH * 100).toFixed(0)}%. Compute the posterior probability P(H|E) in percent (rounded to 1 decimal place).`,
      input_hint: "Enter the percentage (e.g., 15.4%) and show the Bayes denominator.",
      expected_numeric: postPct,
      numeric_tolerance: 0.4,
      expected_keywords: ["bayes", "prior", "false positive"],
      rubric: [
        { label: "Accurate posterior percentage", keywords: [String(postPct), String(Math.round(postPct))], marks: 2.5 },
        { label: "Applies Bayes base-rate denominator", keywords: ["bayes", "prior", "false", "denominator"], marks: 1.5 },
      ],
      explanation: `P(H|E) = (0.9*${pH}) / (0.9*${pH} + 0.05*${(1 - pH).toFixed(2)}) = ${postPct}%.`,
    },
    {
      id: "fin-ps-3",
      type: "problem_solving",
      marks: 4,
      prompt: `A 1D Kalman Filter predicts state variance P_pred = ${pPred} while the sensor reports measurement variance R = ${R}. Compute the Kalman Gain K_t (3 decimal places) and explain whether it favors the model prediction or sensor measurement.`,
      input_hint: "State numeric K_t and explain why small/large K_t shifts trust.",
      expected_numeric: gain,
      numeric_tolerance: 0.01,
      expected_keywords: ["prediction", "sensor", "noise"],
      rubric: [
        { label: "Correct Kalman Gain value", keywords: [gain.toFixed(2), gain.toFixed(3)], marks: 2.5 },
        { label: "Correctly interprets model vs sensor trust", keywords: ["prediction", "model", "sensor", "noise"], marks: 1.5 },
      ],
      explanation: `K_t = ${pPred} / (${pPred} + ${R}) = ${gain.toFixed(3)} (< 0.5, so it trusts the motion prediction more than the noisy sensor).`,
    },
  ];
}

function buildFinalScenarios(setNumber) {
  // 2 Scenario questions x 4 marks = 8 marks
  const scenarios = [
    {
      ctx: "An autonomous warehouse robot must deliver urgent packages around moving forklifts while navigating a huge multi-aisle map with variable corridor congestion costs and limited onboard RAM.",
      prompt: "Select an appropriate agent architecture (reactive vs. hierarchical), search algorithm (BFS/A*/IDA*), and explain how you would keep planning memory-bounded while ensuring obstacle safety.",
      rubric: [
        { label: "Selects layered hierarchical control for safety reflexes", keywords: ["hierarchical", "layer", "reflex", "safety"], marks: 1.5 },
        { label: "Selects weighted cost search (A* or IDA*) over BFS", keywords: ["a*", "ida*", "ucs", "heuristic", "admissible"], marks: 1.5 },
        { label: "Explains memory bound / linear stack O(bd)", keywords: ["memory", "ram", "stack", "threshold", "contour"], marks: 1 },
      ],
      explanation: "Pair a 3-layer hierarchical controller (fast safety reflex below slow route planner) with IDA* using an admissible heuristic to handle variable congestion costs inside tight O(bd) RAM.",
    },
    {
      ctx: "A rare-defect vision classifier (1% positive class) scores 99% validation accuracy, yet Grad-CAM heatmaps focus intensely on a factory lighting timestamp in the bottom-right corner.",
      prompt: "Diagnose the two distinct evaluation flaws exposed here, propose concrete data/training fixes, and specify which metrics and ablation controls verify the repaired model.",
      rubric: [
        { label: "Flags accuracy trap under class imbalance (use PR-AUC/F1)", keywords: ["imbalance", "pr-auc", "precision", "recall", "f1"], marks: 1.5 },
        { label: "Identifies spurious shortcut learning via Grad-CAM", keywords: ["shortcut", "spurious", "grad-cam", "timestamp", "crop"], marks: 1.5 },
        { label: "Designs clean single-factor ablation / multi-seed check", keywords: ["ablation", "seed", "split", "audit", "augment"], marks: 1 },
      ],
      explanation: "Replace raw accuracy with PR-AUC/F1/recall at fixed FPR, mask/crop out corner timestamps, split validation by camera station, and verify Grad-CAM focuses on actual defects across single-factor multi-seed ablations.",
    },
    {
      ctx: "A medical fault-diagnosis engine receives two contradictory telemetry alarms producing minimal conflict sets {SensorA, ValveB} and {ValveB, PumpC}, while downstream decisions rely on a Bayesian Network.",
      prompt: "Compute the minimal candidate diagnoses via Reiter's Hitting Set principle and explain how explaining away shifts posterior probability if independent testing later confirms PumpC failed.",
      rubric: [
        { label: "Identifies single-fault {ValveB} and dual-fault {SensorA, PumpC}", keywords: ["valveb", "sensora", "pumpc", "hitting set", "minimal"], marks: 2 },
        { label: "Explains collider explaining-away posterior shift", keywords: ["explain", "collider", "posterior", "decrease", "lower"], marks: 2 },
      ],
      explanation: "Minimal hitting sets are {ValveB} (single fault covering both conflicts) and {SensorA, PumpC}. Once PumpC is observed faulty, it explains away the second alarm, sharply lowering posterior belief in a simultaneous ValveB failure.",
    },
  ];
  const s1 = scenarios[setNumber % scenarios.length];
  const s2 = scenarios[(setNumber + 1) % scenarios.length];
  return [s1, s2].map((sc, i) => ({
    id: `fin-sc-${i + 1}`,
    type: "scenario",
    marks: 4,
    scenario_context: sc.ctx,
    prompt: sc.prompt,
    min_words: 20,
    rubric: sc.rubric,
    explanation: sc.explanation,
  }));
}

function buildCourseFinalSet(setNumber) {
  const rng = makeRng(`${COURSE_SLUG}:final:set:${setNumber}`);
  const mcqs = shuffleWithRng(AI_MCQS, rng)
    .slice(0, 15)
    .map(([, prompt, correct, distractors, explanation], i) => {
      const built = uniqueFourOptions(correct, distractors, rng);
      return {
        id: `fin-mcq-${i + 1}`,
        type: "mcq",
        marks: 1,
        prompt,
        options: built.options,
        correct_index: built.correct_index,
        explanation,
      };
    });

  return [...mcqs, ...buildFinalProblemSolving(setNumber), ...buildFinalScenarios(setNumber)];
}

function validateSet(questions, expectedMarks, label) {
  const sum = questions.reduce((s, q) => s + q.marks, 0);
  if (sum !== expectedMarks) {
    throw new Error(`${label}: expected ${expectedMarks} marks, got ${sum}`);
  }
  for (const q of questions) {
    assertCleanString(`${label} ${q.id} prompt`, q.prompt);
    assertCleanString(`${label} ${q.id} explanation`, q.explanation);
    assertCleanString(`${label} ${q.id} scenario`, q.scenario_context);
    if (Array.isArray(q.options)) {
      if (q.options.length !== 4 || new Set(q.options.map((o) => o.toLowerCase())).size !== 4) {
        throw new Error(`${label} ${q.id}: MCQ must have 4 unique options`);
      }
      if (typeof q.correct_index !== "number" || q.correct_index < 0 || q.correct_index > 3) {
        throw new Error(`${label} ${q.id}: invalid correct_index`);
      }
      for (const opt of q.options) assertCleanString(`${label} ${q.id} option`, opt);
    }
  }
}

async function main() {
  loadEnvLocal();

  if (DRY_RUN) {
    let defs = 0;
    let sets = 0;
    for (let m = 1; m <= 18; m += 1) {
      defs += 1;
      for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
        validateSet(buildModuleExamSet({ module_number: m, title: `Module ${m}` }, s), 25, `M${m} s${s}`);
        sets += 1;
      }
    }
    for (let l = 1; l <= 18; l += 1) {
      defs += 1;
      for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
        validateSet(buildLabAssessmentSet({ slug: `ai-lab-${l}`, title: `AI Lab ${l}`, config: {} }, l, `Module ${l}`, s), 15, `L${l} s${s}`);
        sets += 1;
      }
    }
    defs += 1;
    for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
      validateSet(buildCourseFinalSet(s), 35, `FINAL s${s}`);
      sets += 1;
    }
    console.log(`Dry-run PASSED: ${defs} definitions, ${sets} sets (20 sets/exam).`);
    console.log("Clean-language scan: 0 forbidden tokens, 0 emojis.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: course, error: courseErr } = await supabase
    .from("courses")
    .select("id, slug, title, grading_config")
    .eq("slug", COURSE_SLUG)
    .single();
  if (courseErr || !course) throw new Error(`Course '${COURSE_SLUG}' not found.`);

  if (course.grading_config !== null) {
    throw new Error(`Expected grading_config = NULL (Standard 3-Tier) for '${COURSE_SLUG}', got ${JSON.stringify(course.grading_config)}`);
  }

  const [modsRes, labsRes, examRes] = await Promise.all([
    supabase.from("modules").select("id, module_number, title").eq("course_id", course.id).order("module_number"),
    supabase.from("labs").select("id, module_id, slug, title, config"),
    supabase.from("exams").select("id, slug").eq("course_id", course.id).eq("slug", "ai-course-final").maybeSingle(),
  ]);
  if (modsRes.error) throw modsRes.error;
  if (labsRes.error) throw labsRes.error;
  if (examRes.error) throw examRes.error;

  const mods = modsRes.data ?? [];
  const modIds = new Set(mods.map((m) => m.id));
  const modById = new Map(mods.map((m) => [m.id, m]));
  const labs = (labsRes.data ?? []).filter((l) => modIds.has(l.module_id));

  const defs = [];
  const metaBySlug = new Map();

  for (const mod of mods) {
    const slug = `${COURSE_SLUG}-m${String(mod.module_number).padStart(2, "0")}-exam`;
    defs.push({
      course_id: course.id,
      module_id: mod.id,
      lab_id: null,
      exam_id: null,
      slug,
      title: `Module ${String(mod.module_number).padStart(2, "0")} Exam: ${mod.title}`,
      assessment_type: "module_exam",
      max_marks: 25,
      passing_percentage: 60,
      duration_minutes: 12,
      max_base_attempts: 3,
    });
    metaBySlug.set(slug, { kind: "module_exam", mod });
  }

  for (const lab of labs) {
    const mod = modById.get(lab.module_id);
    const slug = `${COURSE_SLUG}-lab-${lab.slug}-assessment`;
    defs.push({
      course_id: course.id,
      module_id: lab.module_id,
      lab_id: lab.id,
      exam_id: null,
      slug,
      title: `Lab Assessment: ${lab.title}`,
      assessment_type: "lab_assessment",
      max_marks: 15,
      passing_percentage: 60,
      duration_minutes: 15,
      max_base_attempts: 3,
    });
    metaBySlug.set(slug, { kind: "lab_assessment", lab, mod });
  }

  const finalSlug = `${COURSE_SLUG}-final-assessment`;
  defs.push({
    course_id: course.id,
    module_id: null,
    lab_id: null,
    exam_id: examRes.data?.id ?? null,
    slug: finalSlug,
    title: `${course.title} — Course Final Exam`,
    assessment_type: "course_final",
    max_marks: 35,
    passing_percentage: 60,
    duration_minutes: 45,
    max_base_attempts: 3,
  });
  metaBySlug.set(finalSlug, { kind: "course_final" });

  console.log(`Upserting ${defs.length} AI assessment_definitions...`);
  const { data: savedDefs, error: defsErr } = await supabase
    .from("assessment_definitions")
    .upsert(defs, { onConflict: "slug" })
    .select("id, slug, assessment_type, max_marks");
  if (defsErr) throw defsErr;

  const setBatch = [];
  let totalUpserted = 0;
  async function flush() {
    if (setBatch.length === 0) return;
    const chunk = setBatch.splice(0, setBatch.length);
    const { error } = await supabase
      .from("assessment_sets")
      .upsert(chunk, { onConflict: "assessment_id,set_number" });
    if (error) throw error;
    totalUpserted += chunk.length;
  }

  for (const def of savedDefs) {
    const meta = metaBySlug.get(def.slug);
    for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
      const qs =
        meta.kind === "module_exam"
          ? buildModuleExamSet(meta.mod, s)
          : meta.kind === "lab_assessment"
            ? buildLabAssessmentSet(meta.lab, meta.mod?.module_number ?? 1, meta.mod?.title ?? "Module", s)
            : buildCourseFinalSet(s);
      validateSet(qs, def.max_marks, `${def.slug} s${s}`);
      setBatch.push({ assessment_id: def.id, set_number: s, questions: qs });
      if (setBatch.length >= 40) await flush();
    }
  }
  await flush();

  // Exact live verification scoped strictly to Artificial Intelligence course
  const defIds = savedDefs.map((d) => d.id);
  const { count: liveSetCount, error: setCountErr } = await supabase
    .from("assessment_sets")
    .select("id", { count: "exact", head: true })
    .in("assessment_id", defIds);
  if (setCountErr) throw setCountErr;

  const modExamCount = savedDefs.filter((d) => d.assessment_type === "module_exam").length;
  const labAssCount = savedDefs.filter((d) => d.assessment_type === "lab_assessment").length;
  const finalCount = savedDefs.filter((d) => d.assessment_type === "course_final").length;

  console.log("=== AI Assessment Live Verification ===");
  console.log(`grading_config              : null (Standard 3-Tier 45/20/35)`);
  console.log(`AI assessment_definitions   : ${savedDefs.length} (Module Exams: ${modExamCount}, Lab Assessments: ${labAssCount}, Course Final: ${finalCount})`);
  console.log(`AI assessment_sets upserted : ${totalUpserted}`);
  console.log(`Live AI assessment_sets     : ${liveSetCount}`);
  console.log(`Clean-language scan         : 0 forbidden tokens, 0 emojis`);

  if (savedDefs.length !== 37 || liveSetCount !== 740) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
