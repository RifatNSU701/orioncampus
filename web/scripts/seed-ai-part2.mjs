import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Phase 2 Content Seeder (M05-M07, Sub-Modules 5.1-7.4 + Labs 5-7).
 *
 * Usage:
 *   node web/scripts/seed-ai-part2.mjs --dry-run
 *   node web/scripts/seed-ai-part2.mjs
 *   (or from web/: node scripts/seed-ai-part2.mjs)
 */

const DRY_RUN = process.argv.includes("--dry-run");
const COURSE_SLUG = "artificial-intelligence";
const MIN_CONTENT_CHARS = 2200;
const F = "```";
const B = "`";

const FORBIDDEN_PATTERNS = [
  { label: "EWU", regex: /\bewu\b/i },
  { label: "CSE366", regex: /\bcse366\b/i },
  { label: "ICE476", regex: /\bice476\b/i },
  { label: "ICE475", regex: /\bice475\b/i },
  { label: "CO1", regex: /\bco1\b/i },
  { label: "CO2", regex: /\bco2\b/i },
  { label: "CO3", regex: /\bco3\b/i },
  { label: "CO4", regex: /\bco4\b/i },
  { label: "Midterm", regex: /\bmidterm\b/i },
  { label: "Viva", regex: /\bviva\b/i },
  { label: "HSC", regex: /\bhsc\b/i },
  { label: "NCTB", regex: /\bnctb\b/i },
  { label: "Raihan", regex: /\braihan\b/i },
  { label: "Al-Imran", regex: /al[-\s]*imran/i },
  { label: "Zero to Hero", regex: /zero\s+to\s+hero/i },
  { label: "Mastery", regex: /\bmastery\b/i },
];

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}\u{FE0F}]/u;

function sha256Hex(value) {
  return crypto.createHash("sha256").update(value.trim(), "utf8").digest("hex");
}

function loadEnvLocal() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "web/.env.local"),
    path.resolve(scriptDir, "../.env.local"),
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
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function assertCleanText(label, text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error(`Guardrail failed: empty text in ${label}`);
  }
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

function assertCleanObject(label, obj) {
  assertCleanText(label, JSON.stringify(obj));
}

// ---------------------------------------------------------------------------
// Module Overviews (M05 - M07)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 5,
    overviewSlug: "ai-m05-overview",
    title: "Local Search & Simulated Annealing",
    summary:
      "Optimize large state-space landscapes using hill climbing variants, beam and tabu search, simulated annealing cooling schedules, and continuous gradient methods (5.1-5.4).",
    content_markdown: String.raw`## Chapter Overview: Local Search & Simulated Annealing

Many combinatorial and engineering problems care strictly about the final configuration rather than the path taken to reach it: integrated-circuit floorplanning, airline gate assignment, timetable scheduling, and continuous parameter tuning. Local search maintains only a small current state (or beam) in memory and iteratively improves an objective function directly on the state-space landscape.

### How the Four Sub-Modules Connect

1. **5.1 State-Space Landscapes & Hill Climbing** formalizes objective surfaces, local extrema, plateaus, shoulders, and ridges alongside Steepest-Ascent, First-Choice, Stochastic, and Random-Restart Hill Climbing.
2. **5.2 Escaping Local Optima: Beam Search & Tabu Search** moves beyond single-trajectory myopia using $k$-state cooperative beams and short-term tabu memory lists.
3. **5.3 Simulated Annealing & Boltzmann Acceptance** introduces controlled uphill/downhill escapes governed by temperature schedules and exact Metropolis acceptance probabilities.
4. **5.4 Temperature Limits & Continuous-Space Optimization** analyzes $T \to \infty$ and $T \to 0^+$ asymptotics and connects discrete local search to gradient descent, momentum, and Newton-Raphson updates.

### Engineering Guideline

Always pair single-state local search with an escape mechanism (random restarts, tabu tenure, or cooling schedules) and log objective value against iteration count so plateau stagnation becomes visible immediately.`,
    key_takeaways: [
      "Local search keeps constant $O(1)$ memory per trajectory by discarding path history.",
      "Random-restart hill climbing succeeds with expected trials $1/p$ when single-run success probability is $p$.",
      "Simulated annealing interpolates smoothly between random walk ($T \to \infty$) and greedy search ($T \to 0^+$).",
      "Continuous differentiable landscapes favor gradient-based and second-order Newton updates over blind finite perturbations.",
    ],
  },
  {
    moduleNumber: 6,
    overviewSlug: "ai-m06-overview",
    title: "Genetic Algorithms & Differential Evolution",
    summary:
      "Apply population-based evolutionary optimization across encodings, selection/variation operators, Holland's Schema Theorem, and continuous DE/rand/1/bin (6.1-6.4).",
    content_markdown: String.raw`## Chapter Overview: Evolutionary Algorithms

When objective surfaces are non-convex, noisy, discrete, or non-differentiable, population-based metaheuristics explore multiple basins of attraction simultaneously and exchange useful structural building blocks across candidates.

### How the Four Sub-Modules Connect

1. **6.1 Evolutionary Computing & Chromosome Representation** separates genotype from phenotype across binary, permutation, and real-valued encodings while maintaining population diversity.
2. **6.2 Selection, Crossover & Mutation Operators** implements Roulette-Wheel, Rank, and Tournament selection alongside 1-point, 2-point, uniform, and Order Crossover (OX) plus mutation schemes.
3. **6.3 Schema Theorem & Genetic Algorithm Dynamics** derives Holland's lower bound on building-block propagation, explains premature convergence, and walks through a full four-chromosome generation by hand.
4. **6.4 Differential Evolution (DE)** introduces self-scaling continuous mutation vectors (${B}DE/rand/1/bin${B}), binomial crossover, and monotonic greedy replacement.`,
    key_takeaways: [
      "Encoding design determines whether crossover creates valid, meaningful offspring.",
      "Fitness scaling and tournament selection curb premature dominance by outlier individuals.",
      "Short, low-order, above-average schemata grow exponentially early in a well-tuned GA run.",
      "Differential Evolution adapts step sizes automatically from population spread without manual variance tuning.",
    ],
  },
  {
    moduleNumber: 7,
    overviewSlug: "ai-m07-overview",
    title: "Constraint Satisfaction Problems",
    summary:
      "Model factored variables, domains, and constraints; accelerate backtracking with MRV, Degree, LCV, Forward Checking, and AC-3; and exploit graph structure (7.1-7.4).",
    content_markdown: String.raw`## Chapter Overview: Constraint Satisfaction Problems

Constraint Satisfaction Problems (CSPs) expose the internal anatomy of each state as a collection of variables $X_i$ taking values from finite domains $D_i$ subject to declarative constraints $C_j$. Rather than waiting until all variables are assigned to discover a conflict, general-purpose CSP solvers prune impossible values dynamically during search.

### How the Four Sub-Modules Connect

1. **7.1 CSP Formulation & Constraint Graphs** defines $(X, D, C)$, constraint binarization, and classic models including Map Coloring, Cryptarithmetic, Sudoku, $k$-Knights, and $N$-Queens.
2. **7.2 Backtracking Search & Variable/Value Heuristics** exploits commutativity and combines fail-first MRV + Degree ordering with fail-last LCV value selection.
3. **7.3 Constraint Propagation & Arc Consistency (AC-3)** enforces Node Consistency, Forward Checking, MAC, and the $O(cd^3)$ AC-3 revision loop.
4. **7.4 Problem Structure, Tree CSPs & Min-Conflicts** leverages acyclic trees ($O(nd^2)$), cycle cutsets, tree decompositions, and large-scale Min-Conflicts repair.`,
    key_takeaways: [
      "Variable assignments commute, collapsing backtracking order from $O(n! d^n)$ down to $O(d^n)$.",
      "MRV fails fast on constrained variables; LCV leaves maximal flexibility for neighbors.",
      "AC-3 removes locally inconsistent values before branching, cutting exponential search trees dramatically.",
      "Exploiting tree or nearly-tree constraint structure turns intractable problems polynomial.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Sub-Modules (5.1 - 7.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // ========================= MODULE 5 =========================
  {
    code: "5.1",
    slug: "ai-5-1-state-space-landscapes",
    title: "State-Space Landscapes: Local Optima, Plateaus & Ridges",
    summary:
      "Map objective and cost surfaces over neighborhood topologies and diagnose local extrema, ridges, shoulders, and flat plateaus using hill climbing variants.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **VLSI chip floorplanning and cellular tower antenna tuning**, engineers optimize millions of layouts where only the final configuration matters. Visualizing the objective surface exposes flat plateaus (unchanged signal gain across adjacent tilt angles) and narrow diagonal ridges where single-axis steps stall immediately.`,
    formulas_markdown: String.raw`### Landscape & Hill Climbing Equations

- **Objective Function:** Maximize $f(s)$ (or minimize cost $h(s) = -f(s)$) over neighborhood $\mathcal{N}(s)$.
- **Steepest-Ascent Transition:**
$$s_{t+1} = \arg\max_{s' \in \mathcal{N}(s_t)} f(s') \quad \text{if } f(s_{t+1}) > f(s_t)$$
- **Random-Restart Expected Trials:** With single-run success probability $p$:
$$\mathbb{E}[\text{restarts}] = \frac{1}{p}, \qquad \mathbb{E}[\text{steps}] \approx c_{\text{fail}}\frac{1-p}{p} + c_{\text{success}}$$
- **8-Queens Attacking-Pairs Cost:** $h(s) = \sum_{i < j} \mathbb{I}[\text{queen } i \text{ attacks queen } j]$ (goal: $h = 0$).`,
    content_markdown: String.raw`## Understanding State-Space Landscapes

Single-trajectory **local search** operates directly on a **state-space landscape**: horizontal coordinates represent candidate states $s \in \mathcal{S}$ linked by a neighborhood operator $\mathcal{N}(s)$, and vertical elevation measures objective value $f(s)$ (or cost $h(s)$ for minimization).

Four geometric features dominate real optimization landscapes:

| Landscape Feature | Mathematical Condition | Effect on Greedy Search |
| --- | --- | --- |
| **Global Maximum / Minimum** | $f(s^*) \ge f(s) \;\forall s \in \mathcal{S}$ | Desired optimal target |
| **Local Maximum / Minimum** | $f(s) \ge f(s') \;\forall s' \in \mathcal{N}(s)$, yet $f(s) < f(s^*)$ | Traps greedy climbers permanently |
| **Flat Plateau (Local Max)** | $f(s') = f(s)$ for all neighbors $s' \in \mathcal{N}(s)$ | Zero gradient; blind wandering |
| **Shoulder** | Flat region with an uphill exit along one edge | Sideways moves can escape |
| **Ridge** | Sequence of local peaks linked along a diagonal axis | Axis-aligned steps oscillate or stall |

## Hill Climbing Algorithm Variants

**Hill Climbing** maintains a single current state and greedily moves to a better neighbor without storing any search tree ($O(1)$ space).

1. **Steepest-Ascent Hill Climbing:** Evaluates *all* neighbors in $\mathcal{N}(s)$ and selects the strictly best one. Stops at any local extremum or flat region.
2. **First-Choice Hill Climbing:** Generates neighbors randomly one by one and accepts the *first* improving move immediately—ideal when $|\mathcal{N}(s)|$ is huge.
3. **Stochastic Hill Climbing:** Selects randomly among *all* uphill neighbors, often weighted proportionally to their improvement $\Delta f$.
4. **Random-Restart Hill Climbing:** Repeats greedy hill climbing from fresh random initial states until a goal is reached or budget expires.

${F}text
function STEEPEST-ASCENT-HILL-CLIMB(initial_state, objective):
  current <- initial_state
  loop:
    neighbor <- argmax_{n in NEIGHBORS(current)} objective(n)
    if objective(neighbor) <= objective(current):
      return current                  // local peak or plateau reached
    current <- neighbor
${F}

## Worked Example 1: 8-Queens Attacking-Pairs Cost $h(s)$

Represent an $8$-Queens board as an array $s = [r_1, r_2, \dots, r_8]$ giving the row of the queen in each column (eliminating column conflicts automatically). Moving one queen within its column creates $8 \times 7 = 56$ neighbors.

Consider the compact $4$-Queens state $s_0 = [1, 3, 2, 4]$ (rows $1$–$4$ indexed from top):
- Row conflicts: none (all distinct).
- Diagonal conflicts ($|r_i - r_j| = |i - j|$):
  - Queens $(1, 1)$ and $(4, 4)$: $|1-4| = 3 = |1-4|$ (conflict!).
  - Queens $(2, 3)$ and $(3, 2)$: $|3-2| = 1 = |2-3|$ (conflict!).
  - Total cost $h(s_0) = 2$ attacking pairs.
- Test neighbor $s_1 = [2, 3, 2, 4]$: row conflict $(1,3)$ plus diagonals $(1,2)$ and $(2,3)$ $\implies h = 3$ (worse).
- Test neighbor $s_2 = [1, 3, 4, 2]$: check all $\binom{4}{2} = 6$ pairs: no equal rows, no $|r_i - r_j| = |i - j|$? Check $(1,2)$: $|1-3|=2 \ne 1$; $(1,3)$: $3 \ne 2$; $(1,4)$: $1 \ne 3$; $(2,3)$: $1 = 1$ (diagonal conflict!) $\implies h = 1$.
- Moving queen $1$ to row $3$ yields $[3, 1, 4, 2]$ with **$h = 0$** (global optimum!).

On the full $8$-Queens problem, steepest-ascent gets stuck $86\%$ of the time ($p = 0.14$) in just $\sim 4$ steps. Allowing up to $100$ consecutive sideways moves pushes success to **$94\%$** ($p = 0.94$) across an average of $\sim 21$ steps per success!

## Worked Example 2: 1D Multimodal Objective Surface

Maximize $f(x) = -x^4 + 4x^2 + x$ with step size $\Delta x = 0.5$:
- Start at $x = -1.5$: $f(-1.5) = -5.0625 + 9 - 1.5 = 2.4375$.
  - $f(-2.0) = -16 + 16 - 2 = -2.0$ (worse).
  - $f(-1.0) = -1 + 4 - 1 = 2.0$ (worse).
  - Steepest-ascent halts at **$x = -1.5$ (local peak, $f = 2.44$)**!
- Random restart at $x = +1.0$: $f(1.0) = 4.0 \to f(1.5) = 5.4375$ (**global peak!**).

## Practice Problems & Solutions

1. **Problem:** If random-restart hill climbing succeeds on a single trial with $p = 0.14$, taking $4$ steps on success and $3$ steps on failure, compute expected restarts and total steps.
   - **Solution:** $\mathbb{E}[\text{restarts}] = 1/0.14 \approx 7.14$ trials. $\mathbb{E}[\text{steps}] = 4 + 3 \cdot \frac{0.86}{0.14} = 4 + 18.43 \approx 22.4$ steps.
2. **Problem:** Why are sideways moves dangerous without an explicit counter limit?
   - **Solution:** On a flat local-maximum plateau (no uphill exit), unlimited sideways moves cause an infinite loop.

## Common Pitfalls & Key Takeaways

- **Forgetting Neighborhood Choice Shapes Peaks:** A local optimum under 1-queen moves may *not* be a local optimum under 2-queen swaps.
- **Key Takeaway:** Hill climbing is blazingly fast and memory-frugal, yet requires restarts, sideways limits, or stochastic escapes on multimodal landscapes.`,
  },
  {
    code: "5.2",
    slug: "ai-5-2-hill-climbing-variations",
    title: "Hill Climbing & Its Variations (Beam Search & Tabu Search)",
    summary:
      "Escape local optima using cooperative Local Beam Search, Stochastic Beam Search, and memory-guided Tabu Search with aspiration criteria.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **vehicle routing, university exam timetabling, and compiler register allocation**, **Tabu Search** consistently outperforms naive restarts by maintaining a short-term forbidden-move tenure list that forces the solver out of recently visited local basins while allowing rare high-value overrides (**aspiration criteria**).`,
    formulas_markdown: String.raw`### Beam & Tabu Control Rules

- **Local Beam Pool Size:** Track $k$ states $\{s^{(1)}, \dots, s^{(k)}\}$; pool all $\sum_{i=1}^k |\mathcal{N}(s^{(i)})|$ successors and retain top $k$.
- **Stochastic Beam Selection Probability:**
$$P(\text{keep } s') = \frac{\exp(f(s') / T)}{\sum_{u \in \text{Pool}} \exp(f(u) / T)}$$
- **Tabu Move Admissibility:** Move $m$ is allowed at step $t$ iff:
$$m \notin \text{TabuList}(t) \quad \text{OR} \quad f(s \oplus m) > f(s_{\text{best}}) \;\;(\text{aspiration criterion})$$`,
    content_markdown: String.raw`## Moving Beyond Single-State Amnesia

Running $k$ independent random-restart hill climbers in parallel wastes effort when $k - 1$ trajectories stall in barren valleys while one trajectory uncovers a fertile ridge. **Local Beam Search** and **Tabu Search** tackle this inefficiency through **information sharing** and **short-term memory**, respectively.

## 1. Local Beam Search vs. Independent Restarts

**Local Beam Search** maintains $k$ active states simultaneously:
1. Initialize $k$ random states.
2. Generate *all* successors of *all* $k$ states into one combined candidate pool.
3. If any candidate is a goal, terminate.
4. Otherwise, select the **$k$ best candidates overall** (not one per parent!).

| Strategy | Parallel States | Shares Progress Across Paths? | Major Failure Mode |
| --- | --- | --- | --- |
| **$k$ Random Restarts** | $k$ | No (completely isolated) | Wastes compute in dead basins |
| **Deterministic Beam Search** | $k$ | Yes (all $k$ focus on best region) | Diversity collapse onto one cluster |
| **Stochastic Beam Search** | $k$ | Yes (probabilistic sampling) | Slight slower peak refinement |

**Stochastic Beam Search** fixes diversity collapse by sampling $k$ distinct successors with probability increasing with objective value $f(s')$—conceptually mirroring asexual natural selection!

## 2. Tabu Search: Short-Term Memory Escapes

**Tabu Search** stays on a single trajectory yet *refuses to retreat* into recently visited solutions. After stepping from state $s$ to neighbor $s'$ via move attribute $m$, it places the reverse move $m^{-1}$ into a fixed-length **Tabu List** for $\tau$ iterations (**tabu tenure**).

Even if *every* non-tabu neighbor degrades the objective ($f(s') < f(s)$), Tabu Search **accepts the best admissible non-tabu move**, deliberately walking downhill out of a local peak without cycling immediately back up!

### Pseudocode: Tabu Search

${F}text
function TABU-SEARCH(initial_state, objective, tenure, max_iters):
  current <- initial_state
  best    <- initial_state
  tabu    <- map {}                        // move_attr -> expiration_iter
  for t <- 1 to max_iters:
    best_cand <- null
    best_move <- null
    for each (cand, move_attr) in NEIGHBORS(current):
      is_tabu <- (tabu.get(move_attr, 0) > t)
      aspirated <- objective(cand) > objective(best)
      if (not is_tabu or aspirated):
        if best_cand == null or objective(cand) > objective(best_cand):
          best_cand <- cand
          best_move <- move_attr
    if best_cand == null: break
    current <- best_cand
    tabu[INVERSE(best_move)] <- t + tenure
    if objective(current) > objective(best):
      best <- current
  return best
${F}

### Intensification vs. Diversification

- **Intensification:** Focus search tightly around elite solutions (e.g., short tenure, neighborhood refinement, restarting near $s_{\text{best}}$).
- **Diversification:** Force visits to unexplored regions (e.g., long tenure, frequency penalties discouraging repeatedly flipped variables).

## Worked Example: 4-Bit Tabu Trace (Maximize $f$)

Start at $s_0 = 0100$ ($f=6$), tenure $\tau = 2$. Single-bit flip neighbors at $s_0$:
- Flip bit 0: $1100$ ($f=4$)
- Flip bit 1: $0000$ ($f=2$)
- Flip bit 2: $0110$ ($f=5$)
- Flip bit 3: $0101$ ($f=3$)
- Notice $s_0$ is a **local maximum** ($f=6$). Hill climbing stops immediately!
- **Tabu Step $t=1$:** Best non-tabu move is flip bit 2 $\to s_1 = 0110$ ($f=5$). Ban flipping bit 2 back until $t = 1 + 2 = 3$.
- **Tabu Step $t=2$:** Flip bit 2 back to $0100$ is **TABU**! Suppose flipping bit 3 yields $s_2 = 0111$ ($f=9 > f_{\text{best}}=6$). Global optimum discovered!
- If instead $0100$ were $f=10$ (strictly beating $f_{\text{best}}$), the **aspiration criterion** overrides the tabu ban safely.

## Practice Problems & Solutions

1. **Problem:** What happens to Tabu Search if tabu tenure $\tau$ is too small (e.g., $\tau = 1$)?
   - **Solution:** The solver escapes a local maximum at step $t$ and can immediately bounce back at $t+2$, causing short-cycle oscillation.
2. **Problem:** Explain why deterministic Local Beam Search often degrades into hill climbing around one peak after 2 iterations.
   - **Solution:** If one state $s^{(1)}$ spawns $k$ neighbors all scoring slightly higher than any other branch, all $k$ beam slots cluster tightly inside $s^{(1)}$'s single neighborhood.

## Common Pitfalls & Key Takeaways

- **Storing Full States in the Tabu List:** Hashing entire states is expensive; store compact **move attributes** (e.g., swapped vertex pair $(u, v)$) instead.
- **Key Takeaway:** Combine beam sharing or short-term tabu memory with aspiration overrides to break cycles and explore multiple basins reliably.`,
  },
  {
    code: "5.3",
    slug: "ai-5-3-simulated-annealing-cooling",
    title: "Simulated Annealing: Cooling Schedules & Acceptance Probability",
    summary:
      "Escape local optima via Metropolis acceptance probabilities, geometric/logarithmic cooling schedules, and exact step-by-step numerical traces.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **semiconductor chip placement and combinatorial routing**, **Simulated Annealing** mirrors metallurgical annealing: heated metal atoms rearrange freely across energy barriers, then slow cooling locks them into a low-energy defect-free crystal lattice—escaping local strain minima that trap fast quenching.`,
    formulas_markdown: String.raw`### Metropolis Acceptance & Cooling Schedules

- **For Maximization** ($\Delta E = f(s_{\text{next}}) - f(s_{\text{curr}})$):
$$P(\text{accept}) = \begin{cases} 1 & \text{if } \Delta E > 0 \\ \exp\!\left(\dfrac{\Delta E}{T}\right) & \text{if } \Delta E \le 0 \end{cases}$$
- **For Minimization** ($\Delta E = C(s_{\text{next}}) - C(s_{\text{curr}})$):
$$P(\text{accept}) = \begin{cases} 1 & \text{if } \Delta E < 0 \\ \exp\!\left(-\dfrac{\Delta E}{T}\right) & \text{if } \Delta E \ge 0 \end{cases}$$
- **Geometric Cooling:** $T_{k+1} = \alpha T_k$ ($\alpha \in [0.85, 0.99]$)
- **Logarithmic Cooling (Theoretical Convergence):** $T_k = \dfrac{T_0}{\ln(k + 2)}$`,
    content_markdown: String.raw`## Escaping Traps Probabilistically

Hill climbing never accepts a worse move; pure random walk accepts every move blindly. **Simulated Annealing (SA)** bridges the two extremes using a decaying control parameter called **temperature** $T > 0$.

At each iteration, SA draws a **single random neighbor** $s'$ of current state $s$ and computes the objective change $\Delta E = f(s') - f(s)$ (for maximization):
- If $\Delta E > 0$ (improvement): **always accept** $s'$.
- If $\Delta E \le 0$ (worsening): **accept with Metropolis probability** $p = e^{\Delta E / T}$.

Observe the exact sensitivity to *both* variables:
- A **small drop** (small $|\Delta E|$) is accepted far more often than a **cliff drop** (large $|\Delta E|$).
- Early in the run (**high $T$**), worsening moves pass easily so the chain explores globally.
- Late in the run (**low $T$**), only tiny or improving moves survive so the chain settles sharply into a deep basin.

## Pseudocode: Simulated Annealing

${F}text
function SIMULATED-ANNEALING(initial_state, objective, schedule):
  current <- initial_state
  best    <- initial_state
  for t <- 0 to infinity:
    T <- schedule(t)
    if T <= 1e-9:
      return best                        // track best-ever state seen!
    next <- RANDOM-NEIGHBOR(current)
    dE   <- objective(next) - objective(current)
    if dE > 0 or UNIFORM(0, 1) < exp(dE / T):
      current <- next
      if objective(current) > objective(best):
        best <- current
${F}

Note an important implementation habit: **always cache ${B}best${B} separately** from ${B}current${B}, because an accepted worsening move right before termination could otherwise overwrite a superior state visited earlier.

## Cooling Schedule Comparison

| Schedule | Update Equation | Theoretical Guarantee | Practical Speed |
| --- | --- | --- | --- |
| **Linear** | $T_k = T_0 - \beta k$ | None | Fast, risks premature freeze |
| **Geometric** | $T_{k+1} = \alpha T_k$ ($\alpha \in [0.85, 0.99]$) | Approximate | Industry default |
| **Logarithmic** | $T_k = T_0 / \ln(k + 2)$ | Global optimum with prob $\to 1$ | Impractically slow |
| **Adaptive / Reheating** | Raise $T$ if stalled | Heuristic | Strong on rugged landscapes |

## Worked Step-by-Step Numerical Trace (Maximization)

Suppose a maximization step faces a worsening move $\Delta E = -4$ under geometric cooling $T_0 = 20$, $\alpha = 0.5$:

| Step $k$ | Temp $T_k$ | $\Delta E / T_k$ | Acceptance Prob $e^{\Delta E / T_k}$ | Random Draw $u$ | Decision |
| --- | --- | --- | --- | --- | --- |
| 0 | $20.00$ | $-0.200$ | $e^{-0.20} = 0.8187$ ($81.9\%$) | $0.63$ | Accept ($0.63 < 0.819$) |
| 1 | $10.00$ | $-0.400$ | $e^{-0.40} = 0.6703$ ($67.0\%$) | $0.71$ | Reject ($0.71 \ge 0.670$) |
| 2 | $5.00$ | $-0.800$ | $e^{-0.80} = 0.4493$ ($44.9\%$) | $0.40$ | Accept ($0.40 < 0.449$) |
| 3 | $2.50$ | $-1.600$ | $e^{-1.60} = 0.2019$ ($20.2\%$) | $0.55$ | Reject |
| 4 | $1.25$ | $-3.200$ | $e^{-3.20} = 0.0408$ ($4.1\%$) | $0.08$ | Reject |
| 5 | $0.625$ | $-6.400$ | $e^{-6.40} = 0.0017$ ($0.17\%$) | $0.02$ | Reject |

Notice how cleanly the exact same downhill penalty ($\Delta E = -4$) shifts from **$81.9\%$ accepted** at high heat to **$0.17\%$ accepted** after just 5 halving steps!

## Choosing Initial Temperature $T_0$

A practical rule sets $T_0$ so typical bad moves ($\overline{\Delta E} < 0$) initially pass with $\approx 80\%$ probability:
$$e^{\overline{\Delta E} / T_0} = 0.80 \;\implies\; T_0 = \frac{\overline{\Delta E}}{\ln(0.80)} \approx -4.48\,\overline{\Delta E}.$$

## Practice Problems & Solutions

1. **Problem:** For a minimization problem, $C(s) = 12$ and $C(s') = 15$ ($\Delta E = +3$) at $T = 6$. Compute $P(\text{accept})$.
   - **Solution:** $P = \exp(-3 / 6) = \exp(-0.5) \approx 0.6065$ ($60.7\%$).
2. **Problem:** If $T_0 = 100$ and $\alpha = 0.90$, after how many iterations does $T_k$ drop below $10$?
   - **Solution:** $100(0.9)^k < 10 \implies k > \frac{\ln(0.1)}{\ln(0.9)} \approx 21.85 \implies k = 22$ iterations.

## Common Pitfalls & Key Takeaways

- **Sign Errors Between Min vs. Max:** Always verify that worse moves yield a *negative* exponent inside $\exp(\cdot)$ so probabilities always lie in $(0, 1]$!
- **Key Takeaway:** Slow geometric cooling paired with tracking the best-ever solution lets SA escape deep local traps in $O(1)$ space.`,
  },
  {
    code: "5.4",
    slug: "ai-5-4-temperature-limits-non-convex",
    title: "Temperature Limits (T -> inf, T -> 0) & Non-Convex Optimization",
    summary:
      "Analyze asymptotic temperature regimes of Simulated Annealing and compare derivative-free local search against gradient descent, momentum, and Newton-Raphson.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **deep neural network training and robotics trajectory optimization**, engineers routinely blend concepts from both worlds: **cosine learning-rate annealing** mimics cooling $T$ over a non-convex loss surface, while **gradient descent with momentum** replaces blind random neighbors with exact slope vectors $\nabla f(\mathbf{x})$ across millions of continuous parameters.`,
    formulas_markdown: String.raw`### Asymptotic Regimes & Continuous Update Rules

- **High-Temperature Limit:** $\displaystyle\lim_{T \to \infty} \exp\!\left(\frac{\Delta E}{T}\right) = e^0 = 1$ (uniform random walk)
- **Zero-Temperature Limit:** $\displaystyle\lim_{T \to 0^+} \exp\!\left(\frac{\Delta E}{T}\right) = 0$ for any $\Delta E < 0$ (greedy hill climbing)
- **Gradient Descent (Minimization):** $\mathbf{x}_{t+1} = \mathbf{x}_t - \eta \nabla f(\mathbf{x}_t)$
- **Classical Momentum:** $\mathbf{v}_{t+1} = \beta \mathbf{v}_t - \eta \nabla f(\mathbf{x}_t), \quad \mathbf{x}_{t+1} = \mathbf{x}_t + \mathbf{v}_{t+1}$
- **Newton-Raphson (Second-Order):** $\mathbf{x}_{t+1} = \mathbf{x}_t - \mathbf{H}_f(\mathbf{x}_t)^{-1} \nabla f(\mathbf{x}_t)$`,
    content_markdown: String.raw`## Boundary Analysis of Simulated Annealing Temperatures

Evaluating the Metropolis probability across both mathematical extremes clarifies exactly why cooling works:

1. **As $T \to \infty$:** For any finite worsening change $\Delta E < 0$, the ratio $\Delta E / T \to 0^-$, so $e^{\Delta E / T} \to 1$. Every candidate move is accepted regardless of quality. The algorithm reduces to a **pure uniform random walk**, achieving maximal **exploration** and zero convergence.
2. **As $T \to 0^+$:** For any finite worsening change $\Delta E < 0$, the ratio $\Delta E / T \to -\infty$, so $e^{\Delta E / T} \to 0$. Improving moves ($\Delta E > 0$) still have acceptance probability $1$. The algorithm reduces to **pure first-choice greedy hill climbing**, achieving maximal **exploitation** and zero trap escape.

In stationary Markov-chain theory, the equilibrium distribution over states at temperature $T$ follows the **Boltzmann (Gibbs) distribution**:
$$\pi_T(s) = \frac{\exp(f(s)/T)}{\sum_{s' \in \mathcal{S}} \exp(f(s')/T)}.$$
As $T \to 0^+$, probability mass concentrates sharply onto the **global maxima** $s^*$.

## Continuous-Space Optimization: Gradient Methods

When state variables are continuous and differentiable ($\mathbf{x} \in \mathbb{R}^n$), sampling blind random neighbors wastes dimensions. Instead, calculus points directly along the steepest descent direction $-\nabla f(\mathbf{x})$:

- **Gradient Descent:** $\mathbf{x}_{t+1} = \mathbf{x}_t - \eta \nabla f(\mathbf{x}_t)$. For a convex $L$-smooth function, convergence requires learning rate $0 < \eta < 2/L$; too large causes **divergence**, too small stalls slowly.
- **Momentum:** Accumulates an exponentially decayed velocity $\mathbf{v}_t$ ($\beta \approx 0.9$), damping sideways zigzag oscillations along narrow valleys and pushing gently past shallow saddle plateaus.
- **Newton-Raphson:** Multiplies the gradient by the inverse **Hessian** curvature matrix $\mathbf{H}^{-1}$, jumping straight to the exact minimum of any positive-definite quadratic in **one single step**—at the steep cost of $O(n^2)$ storage and $O(n^3)$ matrix inversion!

| Method | Derivatives Needed | Handles Discrete? | Escapes Local Optima? | Step Cost |
| --- | --- | --- | --- | --- |
| **Simulated Annealing** | None | Yes | Yes (probabilistic) | $O(1)$ eval |
| **Gradient Descent** | 1st order ($\nabla f$) | No | Weak (saddles only via noise) | $O(n)$ |
| **Momentum** | 1st order ($\nabla f$) | No | Moderate (inertia) | $O(n)$ |
| **Newton-Raphson** | 2nd order ($\mathbf{H}_f$) | No | No (attracted to saddles too!) | $O(n^3)$ |

## Worked Numerical Example: GD vs. Newton-Raphson

Minimize $f(x) = (x - 3)^2 + 1$ starting at $x_0 = 0$:
- Derivatives: $f'(x) = 2(x - 3)$, $f''(x) = 2$.
- **Gradient Descent ($\eta = 0.25$):**
  - $x_1 = 0 - 0.25(2(-3)) = 1.5$, $f(1.5) = 3.25$.
  - $x_2 = 1.5 - 0.25(2(-1.5)) = 2.25$, $f(2.25) = 1.5625$.
  - $x_3 = 2.25 - 0.25(-1.5) = 2.625$ (approaches $3$ geometrically).
- **Newton-Raphson:**
  - $x_1 = 0 - \dfrac{f'(0)}{f''(0)} = 0 - \dfrac{-6}{2} = 3.0$ (**exact minimum in 1 step!**).
- **Unstable GD ($\eta = 1.2 > 2/L = 1.0$):**
  - $x_1 = 0 - 1.2(-6) = 7.2$; $x_2 = 7.2 - 1.2(8.4) = -2.88$ (**diverging oscillation!**).

## Practice Problems & Solutions

1. **Problem:** For $f(x) = 5x^2$, what is the maximum stable learning rate $\eta$ for gradient descent?
   - **Solution:** $L = f''(x) = 10$, so stability requires $0 < \eta < 2/10 = 0.20$.
2. **Problem:** Why can Newton-Raphson fail on non-convex functions?
   - **Solution:** Near a local maximum or saddle where $f''(x) \le 0$, dividing by $f''$ jumps *uphill* toward the maximum or explodes near zero curvature.

## Common Pitfalls & Key Takeaways

- **Cooling Faster Than Mixing:** In SA, quenching $T \to 0$ quickly traps chains in suboptimal basins even if $T_0$ was high.
- **Key Takeaway:** Choose derivative-free metaheuristics for discrete/noisy/black-box objectives; choose gradient/momentum or Newton variants for smooth differentiable continuous losses.`,
  },

  // ========================= MODULE 6 =========================
  {
    code: "6.1",
    slug: "ai-6-1-ga-representation-fitness-terminology",
    title: "Genetic Algorithm Representation, Fitness & Terminology",
    summary:
      "Encode candidate solutions as binary, permutation, or real-valued chromosomes; distinguish genotype from phenotype; and design smooth fitness objectives.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **aerodynamic wing-airfoil shaping and automated logistics routing**, **Genetic Algorithms (GAs)** evolve populations of candidate shapes or route permutations evaluated directly inside physics simulators or travel-time engines—requiring zero closed-form derivatives.`,
    formulas_markdown: String.raw`### Core Evolutionary Terminology

- **Individual / Chromosome:** $\mathbf{x} = (g_1, g_2, \dots, g_L)$ (a length-$L$ **genotype** vector)
- **Decoding Map:** $\phi : \mathcal{G} \to \mathcal{P}_{\text{pheno}}$ (maps genotype to physical **phenotype**)
- **Population at Generation $t$:** $\mathcal{P}^{(t)} = \{\mathbf{x}_1, \dots, \mathbf{x}_N\}$ (size $N$)
- **Minimization-to-Fitness Conversion:** $f(\mathbf{x}) = \dfrac{1}{1 + C(\mathbf{x})}$ or $f(\mathbf{x}) = C_{\max} - C(\mathbf{x})$
- **Hamming Distance (Binary Diversity):** $d_H(\mathbf{x}, \mathbf{y}) = \sum_{j=1}^L \mathbb{I}[x_j \ne y_j]$`,
    content_markdown: String.raw`## Population-Based Evolution as Parallel Search

Whereas local search walks one state at a time, **Genetic Algorithms (GAs)** evolve a **population** of $N$ candidate solutions in parallel, combining selection pressure with recombination (crossover) and random mutation. Every generation repeats four steps: **Evaluate Fitness $\to$ Select Parents $\to$ Crossover $\to$ Mutate**.

## Genotype vs. Phenotype

Separating internal representation from real-world meaning makes evolutionary algorithms clean and modular:
- **Genotype (Chromosome):** The encoded data structure manipulated by crossover and mutation (e.g., bitstring ${B}10110${B}, permutation ${B}[3, 1, 4, 2]${B}, or float vector ${B}[1.4, -0.7]${B}). Each slot is a **locus**; each value stored there is an **allele**.
- **Phenotype (Solution):** The decoded object evaluated by the domain objective (e.g., integer $22$, a valid TSP city tour, or neural hyperparameters).

## Comparing Chromosome Encodings

| Encoding | Best Domain | Example Chromosome | Invalid-Offspring Risk |
| --- | --- | --- | --- |
| **Binary Bitstring** | Subset selection, knapsack, small ints | ${B}[1, 0, 1, 1, 0]${B} | Low (watch Hamming cliffs) |
| **Permutation** | TSP, job-shop scheduling, routing | ${B}[4, 1, 3, 2, 5]${B} | High if naive 1-pt crossover used! |
| **Real-Valued Vector** | Continuous engineering / control | ${B}[2.31, -0.84, 5.12]${B} | None with box clamping |

Note **Hamming cliffs** in standard binary encoding: integers $7 = {B}0111${B}$ and $8 = {B}1000${B}$ differ by just $1$ numerically yet require flipping **all 4 bits** simultaneously! **Gray coding** removes Hamming cliffs so every adjacent integer differs by strictly $1$ bit.

## Worked Example: Knapsack Encoding & Penalty Fitness

Capacity $W = 10$ kg, items: values $v = [6, 10, 12, 8]$, weights $w = [2, 4, 6, 5]$.
Encode chromosome $\mathbf{x} \in \{0,1\}^4$:
- **$\mathbf{x}_1 = 1100$:** value $= 16$, weight $= 6 \le 10$ (feasible!) $\implies f = 16$.
- **$\mathbf{x}_2 = 1110$:** value $= 28$, weight $= 12 > 10$ (overweight by $2$ kg!).
  - **Hard Death Penalty ($f = 0$):** destroys useful genes like item 2 and item 3!
  - **Graded Linear Penalty ($f = \max(0, V - \lambda \max(0, W_{\text{used}} - W))$ with $\lambda = 5$):**
    $f(1110) = 28 - 5(12 - 10) = 18$ — keeps promising near-feasible building blocks alive while rewarding feasibility repairs!

## Exploration vs. Exploitation Balance

- **Exploration:** Sampling diverse unvisited regions via mutation, crossover, and large population size $N$.
- **Exploitation:** Focusing search budget around top-scoring parents via strong selection pressure and elitism.

## Practice Problems & Solutions

1. **Problem:** Why does ordinary 1-point crossover break a permutation TSP tour?
   - **Solution:** Splicing prefixes/suffixes duplicates some cities and omits others, producing illegal tours unless a permutation-preserving operator (like Order Crossover) is used.
2. **Problem:** Convert raw minimization error $C \in [0, \infty)$ into a strictly positive bounded maximization fitness $f \in (0, 1]$.
   - **Solution:** Use $f = 1 / (1 + C)$, which equals $1$ at $C = 0$ and remains smooth and strictly positive everywhere.

## Common Pitfalls & Key Takeaways

- **Cliff Fitness Functions:** Flat zero-fitness regions give selection zero gradient to distinguish near-misses from terrible guesses—always provide smooth graded feedback.
- **Key Takeaway:** Half the craft of evolutionary computing lies in choosing a clean representation and a smooth, penalty-aware fitness function.`,
  },
  {
    code: "6.2",
    slug: "ai-6-2-selection-mechanisms-roulette-tournament",
    title: "Selection Mechanisms: Roulette-Wheel, Rank & Tournament",
    summary:
      "Balance selection pressure using Roulette-Wheel probability tables, Rank Selection, Tournament Selection, Elitism, and domain-safe crossover and mutation operators.",
    estimated_minutes: 23,
    real_life_example: String.raw`Modern **hyperparameter-tuning frameworks and automated circuit evolution libraries** default to **Tournament Selection + Elitism** rather than raw Roulette-Wheel because tournament selection requires zero fitness scaling, resists outlier takeover, and works identically on negative or unnormalized scores.`,
    formulas_markdown: String.raw`### Selection Probability Formulas

- **Roulette-Wheel (Fitness-Proportionate):**
$$p_i = \frac{f_i}{\sum_{j=1}^N f_j}, \qquad F_i = \sum_{j=1}^i p_j \quad (\text{cumulative wheel interval})$$
- **Linear Rank Selection** (ranks $r_i \in \{1, \dots, N\}$, worst = $1$, best = $N$, pressure $s \in (1, 2]$):
$$p_i = \frac{2 - s}{N} + \frac{2(r_i - 1)(s - 1)}{N(N - 1)}$$
- **Tournament Selection (size $k$):** Draw $k$ individuals uniformly; pick the fittest. Larger $k \implies$ stronger selection pressure.`,
    content_markdown: String.raw`## Parent Selection Operators

Selection decides which individuals reproduce—directly controlling **selection pressure** (how aggressively top chromosomes crowd out weaker ones).

### Worked Roulette-Wheel Probability Table

Suppose 4 chromosomes have raw fitness scores $[f_1, f_2, f_3, f_4] = [10, 20, 30, 40]$ (sum $\sum f_j = 100$):

| Individual | Genotype | Fitness $f_i$ | Probability $p_i = f_i / 100$ | Cumulative $F_i$ | Wheel Interval |
| --- | --- | --- | --- | --- | --- |
| $A$ | ${B}0101${B} | $10$ | $0.10$ | $0.10$ | $[0.00, 0.10)$ |
| $B$ | ${B}1010${B} | $20$ | $0.20$ | $0.30$ | $[0.10, 0.30)$ |
| $C$ | ${B}1100${B} | $30$ | $0.30$ | $0.60$ | $[0.30, 0.60)$ |
| $D$ | ${B}1111${B} | $40$ | $0.40$ | $1.00$ | $[0.60, 1.00]$ |

If four uniform spins draw $u = [0.73, 0.22, 0.58, 0.04]$, the selected parents are **$D, B, C, A$**. Notice Roulette-Wheel breaks immediately if one outlier has $f = 10{,}000$ (monopolizing $99\%$ of spins!) or if fitness is negative.

### Comparing Alternative Selectors

- **Rank Selection:** Replaces raw scores with sorted ranks $1..N$ so selection pressure remains steady regardless of extreme outliers or flat late-stage fitness values.
- **Tournament Selection:** Samples $k$ random contenders (typically $k = 2$ or $3$) and returns the winner. Works with negative fitness, requires $O(k)$ time without sorting, and tunes pressure directly via $k$.
- **Elitism:** Copies the top $e$ individuals ($e = 1$ or $2$) unchanged into generation $t + 1$, guaranteeing the population's best score **never regresses** due to unlucky crossover/mutation.

## Crossover (Recombination) Operators

1. **Single-Point Crossover (Binary/Real):** Pick cut point $c$; swap tails of parents $P_1, P_2$.
   - $P_1 = 101|110$, $P_2 = 010|001 \implies O_1 = 101001$, $O_2 = 010110$.
2. **Two-Point Crossover:** Swap middle slice between cuts $c_1, c_2$.
3. **Uniform Crossover:** Flip a fair coin at each gene index to choose parent $P_1$ or $P_2$ independently (zero positional bias!).
4. **Order Crossover (OX) for Permutations:** Copy a contiguous slice from $P_1$ into $O_1$, then fill remaining slots in the cyclic order cities appear in $P_2$ (skipping duplicates!).
   - $P_1 = [1, 2 \mid 3, 4, 5 \mid 6, 7]$, $P_2 = [5, 7, 2, 1, 6, 3, 4]$:
     - Copy slice from $P_1$: ${B}[_, _, 3, 4, 5, _, _]${B}.
     - Starting after cut in $P_2$: sequence is ${B}3, 4, 5, 7, 2, 1, 6${B}; skip already-placed ${B}3,4,5${B} $\implies$ fill remaining ${B}7, 2, 1, 6${B} wrapping around $\implies O_1 = [1, 6, 3, 4, 5, 7, 2]$. **Valid permutation guaranteed!**

## Mutation Operators

- **Bit-Flip Mutation (Binary):** Flip each bit independently with low probability $p_m \approx 1/L$.
- **Swap Mutation (Permutation):** Swap two randomly chosen indices so validity is preserved.
- **Gaussian Mutation (Real-Valued):** Add zero-mean noise $x_j' = x_j + \mathcal{N}(0, \sigma^2)$ clipped to domain bounds.

## Practice Problems & Solutions

1. **Problem:** Using the table above, which parent is chosen for spin $u = 0.30$?
   - **Solution:** Interval for $C$ starts at $0.30$ ($[0.30, 0.60)$), so **Parent $C$** is selected.
2. **Problem:** Why is $p_m \approx 1/L$ a reliable default for bit-flip mutation?
   - **Solution:** In expectation, exactly $L \cdot (1/L) = 1$ bit mutates per chromosome—enough to maintain novelty without erasing useful parent structure.

## Common Pitfalls & Key Takeaways

- **Zero Elitism with High Crossover:** Without elitism, destructive recombination can erase the single best solution discovered so far.
- **Key Takeaway:** Tournament selection + elitism + representation-matched crossover/mutation produces reliable convergence without fragile fitness rescaling.`,
  },
  {
    code: "6.3",
    slug: "ai-6-3-crossover-mutation-population-sizing",
    title: "Schema Theorem & Genetic Algorithm Dynamics",
    summary:
      "Derive Holland's Schema Theorem, balance crossover/mutation rates and population sizing, diagnose premature convergence, and trace one full GA generation by hand.",
    estimated_minutes: 24,
    real_life_example: String.raw`When tuning **large-scale scheduling GAs**, practitioners often observe fitness plateauing early even with huge mutation rates—Holland's Schema Theorem pinpoints why: long, high-order patterns break under aggressive single-point crossover (${B}p_c \delta / (L-1)${B}), while tiny populations lose rare alleles permanently via genetic drift.`,
    formulas_markdown: String.raw`### Holland's Schema Theorem

For a binary schema $H \in \{0, 1, *\}^L$ with **order** $o(H)$ (count of fixed $0/1$ bits) and **defining length** $\delta(H)$ (index distance between first and last fixed bit):

$$E\big[m(H, t+1)\big] \;\ge\; m(H, t)\,\frac{\hat{f}(H)}{\bar{f}}\left[\,1 - p_c\frac{\delta(H)}{L - 1} - o(H)\,p_m\,\right]$$

- **Building-Block Hypothesis:** Short ($\delta$ small), low-order ($o$ small), above-average ($\hat{f}(H) > \bar{f}$) schemata grow exponentially across early generations.`,
    content_markdown: String.raw`## Mathematical Theory of GA Dynamics: Schemata

A **schema** $H$ is a bitstring template containing wildcard symbol ${B}*${B} (matches either $0$ or $1$). For example, over length $L = 6$, schema $H = 1\ *\ *\ 0\ *\ *$ matches $2^4 = 16$ distinct individuals:
- **Order $o(H)$:** number of fixed positions $\implies o(H) = 2$ (positions 1 and 4).
- **Defining Length $\delta(H)$:** distance between outermost fixed positions $\implies \delta(H) = 4 - 1 = 3$.

Holland's **Schema Theorem** lower-bounds how many copies $m(H, t+1)$ survive from generation $t$ into $t+1$ under fitness-proportionate selection, 1-point crossover ($p_c$), and bit-flip mutation ($p_m$):
1. **Selection factor:** Copies scale by $\hat{f}(H) / \bar{f}$ (mean schema fitness vs. population mean fitness).
2. **Crossover disruption bound:** One random cut among $L - 1$ gaps splits $H$ with probability $\le p_c \frac{\delta(H)}{L - 1}$.
3. **Mutation disruption bound:** Survival across $o(H)$ fixed bits is $(1 - p_m)^{o(H)} \approx 1 - o(H) p_m$ for small $p_m$.

## Worked Numerical Check of Schema Survival

Let $L = 6$, $H = 1\ 0\ *\ *\ *\ *$, $p_c = 0.8$, $p_m = 0.02$, $m(H, t) = 3$, $\hat{f}(H) = 24$, $\bar{f} = 16$:
- $o(H) = 2$, $\delta(H) = 2 - 1 = 1$.
- Survival bracket:
  $$1 - 0.8 \cdot \frac{1}{5} - 2(0.02) = 1 - 0.16 - 0.04 = 0.80.$$
- Lower bound:
  $$E[m(H, t+1)] \ge 3 \cdot \frac{24}{16} \cdot 0.80 = 3 \cdot 1.5 \cdot 0.80 = 3.60 \text{ copies}.$$

## Complete One-Generation Hand-Worked GA Trace ($N = 4, L = 5$)

Objective: maximize $f(x) = x^2$ on integers $0..31$ (5-bit binary).

**Step 1 — Evaluate Initial Population:**

| ID | Chromosome | Decimal $x$ | $f(x) = x^2$ | $p_i = f_i / \sum f$ | Expected Copies $4 p_i$ |
| --- | --- | --- | --- | --- | --- |
| 1 | ${B}01101${B} | $13$ | $169$ | $0.144$ | $0.58$ |
| 2 | ${B}11000${B} | $24$ | $576$ | $0.492$ | $1.97$ |
| 3 | ${B}01000${B} | $8$ | $64$ | $0.055$ | $0.22$ |
| 4 | ${B}10011${B} | $19$ | $361$ | $0.309$ | $1.23$ |

Sum $\sum f = 1170$, mean $\bar{f} = 292.5$, best $= 576$.

**Step 2 — Selection (Mating Pool):** Wheel spins pick pairs $(2, 1)$ and $(2, 4)$:
- Pair A: ${B}11000${B} and ${B}01101${B}.
- Pair B: ${B}11000${B} and ${B}10011${B}.

**Step 3 — Single-Point Crossover ($p_c = 1.0$):**
- Pair A cut after bit 4: ${B}1100|0${B} $\times$ ${B}0110|1${B} $\to$ ${B}11001${B} ($25$) and ${B}01100${B} ($12$).
- Pair B cut after bit 2: ${B}11|000${B} $\times$ ${B}10|011${B} $\to$ ${B}11011${B} ($27$) and ${B}10000${B} ($16$).

**Step 4 — Mutation ($p_m = 0.05$):** Suppose only bit 1 of child ${B}01100${B} flips $\to$ ${B}11100${B} ($28$)? No, keep a single small realistic flip on child 2's rightmost bit: ${B}01100 \to 01101$ ($13$).
**Step 5 — New Generation Evaluation:**
- ${B}11001${B} ($25 \implies f = 625$)
- ${B}01101${B} ($13 \implies f = 169$)
- ${B}11011${B} ($27 \implies f = 729$)
- ${B}10000${B} ($16 \implies f = 256$)
- **New sum $= 1779$**, **mean $\bar{f} = 444.75$ ($+52\%$!)**, **new best $= 729$ ($+26.6\%$!)**.

## Population Sizing & Premature Convergence

- **Too small $N$:** Genetic drift erases beneficial alleles quickly; solver freezes on a suboptimal chromosome.
- **Too large $N$:** High diversity yet huge evaluation runtime per generation. Typical engineering rule: $N \in [30, 200]$ depending on chromosome length $L$, with **sigma scaling** $f' = \max(0, f - (\bar{f} - 2\sigma_f))$ to prevent early dominance.

## Practice Problems & Solutions

1. **Problem:** Compute $o(H)$ and $\delta(H)$ for $H = *\ 1\ *\ 0\ 1\ *$.
   - **Solution:** Fixed bits at indices $2, 4, 5 \implies o(H) = 3$, $\delta(H) = 5 - 2 = 3$.
2. **Problem:** Why can excessively high $p_m$ (e.g., $0.3$) destroy GA convergence?
   - **Solution:** The mutation term $o(H) p_m$ wipes out high-fitness schemata faster than selection multiplies them, turning the GA into a random walk.

## Common Pitfalls & Key Takeaways

- **Evaluating Schema Bound as Equality:** Holland's theorem is a *lower bound* ignoring *constructive* crossover that creates $H$ from parents lacking it.
- **Key Takeaway:** Keep $p_c \in [0.6, 0.9]$, $p_m \approx 1/L$, moderate population size $N$, and monitor diversity (unique alleles) alongside best fitness.`,
  },
  {
    code: "6.4",
    slug: "ai-6-4-differential-evolution-operators",
    title: "Differential Evolution: Mutation Vectors, Crossover & Greedy Selection",
    summary:
      "Optimize continuous non-convex spaces with DE/rand/1/bin scaled vector differences, binomial crossover, forced index preservation, and greedy replacement.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **antenna array geometry design, PID controller auto-tuning, and orbital trajectory optimization**, **Differential Evolution (DE)** routinely beats real-coded GAs because scaled difference vectors $F(\mathbf{x}_{r_2} - \mathbf{x}_{r_3})$ shrink step sizes automatically as the population converges toward a basin.`,
    formulas_markdown: String.raw`### Classic ${B}DE/rand/1/bin${B} Equations (Minimization)

1. **Mutation (Distinct random $r_1, r_2, r_3 \ne i$):**
$$\mathbf{v}_i = \mathbf{x}_{r_1} + F\,(\mathbf{x}_{r_2} - \mathbf{x}_{r_3}), \qquad F \in (0, 2]$$
2. **Binomial Crossover (with random forced index $j_{\text{rand}} \in \{1,\dots,D\}$):**
$$u_{i,j} = \begin{cases} v_{i,j} & \text{if } \text{rand}_j \le CR \;\text{ or }\; j = j_{\text{rand}} \\ x_{i,j} & \text{otherwise} \end{cases}, \qquad CR \in [0, 1]$$
3. **Greedy One-to-One Selection:**
$$\mathbf{x}_i^{(t+1)} = \begin{cases} \mathbf{u}_i & \text{if } f(\mathbf{u}_i) \le f(\mathbf{x}_i^{(t)}) \\ \mathbf{x}_i^{(t)} & \text{otherwise} \end{cases}$$`,
    content_markdown: String.raw`## Why Differential Evolution Excels in Continuous Spaces

Standard binary GAs struggle on continuous $\mathbb{R}^D$ functions due to encoding precision limits and fixed Gaussian mutation scales $\sigma$. **Differential Evolution (DE)** works directly on floating-point vectors and generates perturbations *from the population itself*.

Look at the intuition behind $\mathbf{v}_i = \mathbf{x}_{r_1} + F(\mathbf{x}_{r_2} - \mathbf{x}_{r_3})$:
- **Early generations:** Population members sit spread widely across $\mathbb{R}^D$, so difference vectors $(\mathbf{x}_{r_2} - \mathbf{x}_{r_3})$ are **large**, driving global exploration!
- **Late generations:** Members cluster inside the optimal valley, so $(\mathbf{x}_{r_2} - \mathbf{x}_{r_3})$ automatically shrinks toward zero, performing fine local polishing!

## Pseudocode: ${B}DE/rand/1/bin${B}

${F}text
function DIFFERENTIAL-EVOLUTION(f, bounds, N, F=0.8, CR=0.9, max_gen):
  pop <- N random vectors uniformly inside bounds (require N >= 4)
  for gen <- 1 to max_gen:
    next_pop <- copy(pop)
    for i <- 0 to N - 1:
      pick distinct indices r1, r2, r3 != i from {0..N-1}
      v <- clip(pop[r1] + F * (pop[r2] - pop[r3]), bounds)
      j_rand <- random_int(0, D - 1)
      u <- array(D)
      for j <- 0 to D - 1:
        if UNIFORM(0, 1) <= CR or j == j_rand:
          u[j] <- v[j]
        else:
          u[j] <- pop[i][j]
      if f(u) <= f(pop[i]):                  // greedy replacement
        next_pop[i] <- u
    pop <- next_pop
  return argmin_{x in pop} f(x)
${F}

## Complete Worked 2D Vector Arithmetic Example

Minimize Sphere function $f(x_1, x_2) = x_1^2 + x_2^2$ with $F = 0.8$, $CR = 0.7$.
Target parent $\mathbf{x}_i = (3.0, -2.0) \implies f(\mathbf{x}_i) = 9 + 4 = 13.0$.
Three distinct donors:
- $\mathbf{x}_{r_1} = (1.0, 1.0)$
- $\mathbf{x}_{r_2} = (2.0, 0.5)$
- $\mathbf{x}_{r_3} = (4.0, 2.5)$

**Step 1 — Differential Mutation:**
$$\mathbf{x}_{r_2} - \mathbf{x}_{r_3} = (2.0 - 4.0,\; 0.5 - 2.5) = (-2.0,\; -2.0)$$
$$F(\mathbf{x}_{r_2} - \mathbf{x}_{r_3}) = 0.8(-2.0,\; -2.0) = (-1.6,\; -1.6)$$
$$\mathbf{v}_i = (1.0, 1.0) + (-1.6, -1.6) = (-0.6,\; -0.6)$$

**Step 2 — Binomial Crossover:**
Suppose random draws are $\text{rand}_0 = 0.85 > 0.7$, $\text{rand}_1 = 0.42 \le 0.7$, and forced index $j_{\text{rand}} = 0$!
- Coordinate $j = 0$: even though $0.85 > 0.7$, **$j = j_{\text{rand}}$ forces mutant gene** $\implies u_{i,0} = v_{i,0} = -0.6$.
- Coordinate $j = 1$: $0.42 \le 0.7$ $\implies u_{i,1} = v_{i,1} = -0.6$.
- Trial vector: $\mathbf{u}_i = (-0.6, -0.6)$.

**Step 3 — Greedy Selection:**
$$f(\mathbf{u}_i) = (-0.6)^2 + (-0.6)^2 = 0.72 \le 13.0 = f(\mathbf{x}_i) \;\implies\; \mathbf{x}_i^{(t+1)} = (-0.6,\; -0.6)!$$

## Parameter Sensitivity Guide

| Parameter | Typical Default | Too Low Effect | Too High Effect |
| --- | --- | --- | --- |
| **Scale Factor $F$** | $0.5$–$0.9$ | Premature stagnation, tiny steps | Erratic overshooting, slows convergence |
| **Crossover $CR$** | $0.7$–$0.95$ (coupled) / $0.1$–$0.3$ (separable) | Only 1D moves per step | Destroys good coordinate sub-blocks |
| **Population $N$** | $5D$ to $10D$ ($N \ge 4$) | Insufficient difference vectors | Slow evaluation budget |

## Practice Problems & Solutions

1. **Problem:** Why must $N \ge 4$ in ${B}DE/rand/1/bin${B}?
   - **Solution:** Computing the mutant for target $i$ requires $3$ *distinct* other vectors $r_1, r_2, r_3 \ne i$, needing at least $4$ individuals total.
2. **Problem:** What problem does the forced index $j_{\text{rand}}$ prevent?
   - **Solution:** When $CR$ is small, all coordinates could reject $\mathbf{v}_i$, creating an exact duplicate $\mathbf{u}_i = \mathbf{x}_i$ that wastes a function evaluation.

## Common Pitfalls & Key Takeaways

- **Updating ${B}pop[i]${B} In-Place:** Mutating asynchronously alters donor pool distribution mid-generation (though sometimes intentional, keep synchronous copies clean when benchmarking).
- **Key Takeaway:** DE achieves strong continuous optimization with just two hyperparameters ($F, CR$) and strictly monotonic best-score improvement.`,
  },

  // ========================= MODULE 7 =========================
  {
    code: "7.1",
    slug: "ai-7-1-formal-csp-formulation",
    title: "Formal CSP Formulation: Variables, Domains & Constraints ($k$-Knights, N-Queens, Map Coloring)",
    summary:
      "Define CSP triples (X, D, C), classify unary/binary/higher-order constraints, apply hidden-variable binarization, and model classic puzzles.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **university exam scheduling, flight crew rostering, and hardware register allocation**, engineers model thousands of hard rules as **CSPs**—turning custom spaghetti heuristics into clean declarative constraint graphs solved by reusable propagation engines.`,
    formulas_markdown: String.raw`### Formal CSP Triple & Constraint Types

$$\text{CSP} = \langle X, \; D, \; C \rangle$$

- **Variables:** $X = \{X_1, \dots, X_n\}$
- **Domains:** $D = \{D_1, \dots, D_n\}$ (each variable $X_i$ draws values from finite $D_i$)
- **Constraints:** $C = \{C_1, \dots, C_m\}$, each $C_j = \langle \text{scope}_j, \text{rel}_j \rangle$ specifying allowed value tuples
  - **Unary:** 1 variable ($X_1 \ne \text{Red}$)
  - **Binary:** 2 variables ($X_1 \ne X_2$)
  - **Global / Higher-Order:** $k \ge 3$ variables (e.g., $\text{Alldiff}(X_1, \dots, X_9)$ in Sudoku)`,
    content_markdown: String.raw`## Opening the Black Box: Factored CSPs

Standard search treats a state as an opaque blob. A **Constraint Satisfaction Problem (CSP)** exposes internal structure as variable assignments $\{X_i = v_i\}$ satisfying every constraint simultaneously. A **solution** is a **consistent, total assignment** (every variable assigned, zero constraints violated).

## Converting Higher-Order Constraints to Binary (Binarization)

Any finite-domain CSP with higher-order constraints can be rewritten as an equivalent **binary CSP** via:
- **Dual Graph Encoding:** Create one variable per original *constraint* whose domain contains all valid tuples; add binary equality constraints on shared original variables.
- **Hidden-Variable Encoding:** Keep all original variables, add one auxiliary hidden variable $H_c$ per $k$-ary constraint $c$, and connect each $X_i \in \text{scope}(c)$ to $H_c$ via binary projection constraints.

## Four Canonical CSP Formulations

### 1. Australia Map Coloring
- $X = \{WA, NT, Q, NSW, V, SA, T\}$
- $D_i = \{\text{Red}, \text{Green}, \text{Blue}\}$
- $C = \{WA \ne NT,\; WA \ne SA,\; NT \ne SA,\; NT \ne Q,\; SA \ne Q,\; SA \ne NSW,\; SA \ne V,\; Q \ne NSW,\; NSW \ne V\}$.
- Notice Tasmania ($T$) is an **isolated component** with zero constraints—it can pick any color independently!

### 2. Cryptarithmetic: ${B}SEND + MORE = MONEY${B}
- $X = \{S, E, N, D, M, O, R, Y\}$ plus carry bits $\{C_1, C_2, C_3, C_4\}$.
- $D = \{0..9\}$ for letters ($S \ne 0, M \ne 0$ unary rules!), $\{0,1\}$ for carries.
- Global rule: $\text{Alldiff}(S, E, N, D, M, O, R, Y)$.
- Column equations:
  - $D + E = Y + 10C_1$
  - $C_1 + N + R = E + 10C_2$
  - $C_2 + E + O = N + 10C_3$
  - $C_3 + S + M = O + 10C_4$, with $C_4 = M \implies M = 1$ immediately!
- Unique solution: $9567 + 1085 = 10652$.

### 3. Sudoku ($9 \times 9$)
- $81$ cell variables $X_{r,c} \in \{1..9\}$ (pre-filled clues become singleton domains $\{v\}$).
- $27$ global $\text{Alldiff}$ constraints ($9$ rows, $9$ columns, $9$ $3 \times 3$ boxes) — equivalent to $810$ pairwise binary $\ne$ constraints.

### 4. $N$-Queens & $k$-Knights CSP
- **$N$-Queens:** One variable per column $Q_i \in \{1..N\}$. Binary constraints for all $i < j$: $Q_i \ne Q_j$ AND $|Q_i - Q_j| \ne |i - j|$.
- **$k$-Knights Placement (on an $n \times n$ board):** Variables $K_1, \dots, K_k$ each taking board coordinates $(r, c)$, with binary constraints $K_i \ne K_j$ AND $(|r_i - r_j|, |c_i - c_j|) \notin \{(1,2), (2,1)\}$.

## Practice Problems & Solutions

1. **Problem:** How many distinct binary edges does a single $\text{Alldiff}$ constraint over $9$ Sudoku row cells expand into?
   - **Solution:** $\binom{9}{2} = \frac{9 \times 8}{2} = 36$ binary inequality edges.
2. **Problem:** In ${B}SEND + MORE = MONEY${B}, why must $M = 1$?
   - **Solution:** Two single digits $S + M + C_3$ (with $C_3 \le 1$) sum to at most $9 + 1 + 1 = 11$ (or before knowing $M$, $9+8+1=18$), forcing carry $C_4 \le 1$. Since leading letter $M \ne 0$, $M = C_4 = 1$.

## Common Pitfalls & Key Takeaways

- **Leaving Unary Constraints Unpruned:** Always eliminate unary violations directly from initial domains *before* running backtracking search.
- **Key Takeaway:** Choosing the tightest variable encoding (e.g., 1 queen per column instead of 64 boolean tiles) collapses CSP search complexity exponentially.`,
  },
  {
    code: "7.2",
    slug: "ai-7-2-backtracking-variable-value-ordering",
    title: "Backtracking Search & Variable/Value Ordering (MRV, Degree, LCV)",
    summary:
      "Exploit variable commutativity in DFS backtracking and accelerate pruning using MRV (fail-first), Degree tie-breaking, and LCV (fail-last) heuristics.",
    estimated_minutes: 22,
    real_life_example: String.raw`Industrial **SAT and CP-SAT schedulers** decide *which variable to branch on next* using fail-first heuristics equivalent to **MRV**—catching unsolvable conflicts near the root of the search tree saves billions of wasted leaf checks.`,
    formulas_markdown: String.raw`### Core Backtracking Heuristics

- **Commutativity Reduction:** Choosing one fixed variable per depth cuts leaf count from $n!\,d^n$ to $d^n$.
- **MRV (Minimum Remaining Values — Fail-First):**
$$X^* = \arg\min_{X_i \text{ unassigned}} |D_i^{\text{legal}}|$$
- **Degree Heuristic (Tie-Breaker):** Pick $X_i$ involved in the **most constraints with remaining unassigned variables**.
- **LCV (Least Constraining Value — Fail-Last):** Order values $v \in D_{X^*}$ to **maximize** remaining legal values across unassigned neighbors.`,
    content_markdown: String.raw`## Why Plain DFS Explodes — And How Commutativity Helps

Consider a naive state-space search over $n$ variables of domain size $d$. Assigning variables in *any* order generates $n!\,d^n$ leaves! Yet CSP variable assignments are **commutative**: setting $WA = \text{Red}$ then $NT = \text{Green}$ yields the exact same state as $NT = \text{Green}$ then $WA = \text{Red}$.

**Backtracking Search** therefore picks **only one unassigned variable** at each depth level and tests its domain values recursively, cutting worst-case leaves from $n!\,d^n$ to $d^n$.

## Three Domain-Independent Ordering Heuristics

| Heuristic | Chooses | Philosophy | Why It Works |
| --- | --- | --- | --- |
| **MRV** | Variable with *fewest* legal values | **Fail-first** | Exposes dead ends immediately near the top |
| **Degree** | Variable with *most* unassigned neighbor edges | **Fail-first** (tie-breaker) | Tightens remaining graph fastest |
| **LCV** | Value ruling out *fewest* neighbor choices | **Fail-last** | Preserves maximum room to succeed on the first try |

Note the sharp contrast in philosophy: to find *one* solution, you **must assign every variable eventually** (so tackle the hardest variable first to prune hopeless branches early!), whereas you only need **one working value** (so try the friendliest value first!).

## Pseudocode: Backtracking Search with Heuristics

${F}text
function BACKTRACKING-SEARCH(csp, assignment):
  if length(assignment) == length(csp.variables):
    return assignment
  var <- SELECT-UNASSIGNED-VAR(csp, assignment)     // MRV, break ties by Degree
  for each val in ORDER-DOMAIN-VALUES(var, csp, assignment):   // LCV order
    if val is consistent with assignment:
      assignment[var] <- val
      result <- BACKTRACKING-SEARCH(csp, assignment)
      if result != FAILURE: return result
      delete assignment[var]
  return FAILURE
${F}

## Worked Trace: Australia Map Coloring (MRV + Degree + LCV)

Start with all domains $\{R, G, B\}$ (tie in MRV = 3 for all 7 regions).
1. **Pick Variable 1 (Degree):** South Australia (${B}SA${B}) borders **$5$** unassigned regions (${B}WA, NT, Q, NSW, V${B}) — highest degree! Pick ${B}SA = R${B}.
2. **Neighbors after assigning ${B}SA = R${B}:** ${B}WA, NT, Q, NSW, V${B} all drop to size $2$ ($\{G, B\}$). ${B}T${B} still has $3$.
3. **Pick Variable 2 (MRV=2 tie, Degree tie-break):** ${B}NT, Q, NSW${B} each border $2$ unassigned neighbors. Pick ${B}NT = G${B}.
4. **Neighbors drop:** ${B}WA${B} drops to **$\{B\}$ (size 1)**; ${B}Q${B} drops to **$\{B\}$ (size 1)**.
5. **LCV Check Example:** Suppose ${B}Q${B} and ${B}NSW${B} currently allow $\{G, B\}$, and we assign ${B}Q${B} while ${B}NSW${B} borders ${B}Q${B} and ${B}SA=R${B}. Assigning ${B}Q = B${B} leaves ${B}NSW = {G}${B} ($1$ choice); if ${B}V${B} also had $\{B\}$ already fixed, trying ${B}G${B} vs. ${B}B${B} ranks whichever removes fewer total options across *all* unassigned neighbors first!
6. **Zero Backtracks Needed:** ${B}WA = B${B}, ${B}Q = B${B}, ${B}NSW = G${B}, ${B}V = B${B}, ${B}T = R${B} solves Australia on the very first path!

Compare that against unguided static order starting at Tasmania (${B}T${B}), ${B}WA${B}, ${B}NT${B}, ${B}Q${B}, ${B}NSW${B}, ${B}V${B}, ${B}SA${B}: assigning ${B}V${B} and ${B}Q${B} independently easily forces conflicting colors around ${B}SA${B}, triggering repeated exponential rollbacks near the bottom.

## Practice Problems & Solutions

1. **Problem:** Why shouldn't LCV be applied when counting *all* valid solutions instead of finding *one* solution?
   - **Solution:** Finding all solutions requires visiting every consistent subtree regardless of order, so LCV's lookahead overhead yields zero savings.
2. **Problem:** Which variable wins under MRV immediately after a variable domain shrinks to $0$ values?
   - **Solution:** The empty-domain variable wins immediately ($\text{MRV} = 0$), forcing an instant backtrack instead of wasting depth assigning unrelated variables!

## Common Pitfalls & Key Takeaways

- **Static Degree vs. Dynamic Degree:** Count edges only to *unassigned* neighbors; edges to already-assigned regions no longer propagate branching pressure.
- **Key Takeaway:** Fail-first variable ordering (MRV + Degree) and fail-last value ordering (LCV) routinely convert minutes of backtracking into milliseconds.`,
  },
  {
    code: "7.3",
    slug: "ai-7-3-forward-checking-inference",
    title: "Forward Checking & Inference During Search (AC-3)",
    summary:
      "Enforce Node Consistency, Forward Checking, Maintaining Arc Consistency (MAC), and the exact O(cd^3) AC-3 queue algorithm with step-by-step domain pruning.",
    estimated_minutes: 24,
    real_life_example: String.raw`Modern **Sudoku solvers and automated chip verification engines** eliminate most guessing entirely by interleaving **AC-3 / MAC** after every variable assignment: setting one digit ripples outward instantly, shrinking dozens of peer domains until forced singles fall out automatically.`,
    formulas_markdown: String.raw`### Consistency Definitions & AC-3 Complexity

- **Node Consistency (1-consistency):** Every $v \in D_i$ satisfies all unary constraints on $X_i$.
- **Arc Consistency (2-consistency):** Directed arc $(X_i \to X_j)$ is consistent iff:
$$\forall x \in D_i, \;\; \exists y \in D_j \text{ such that } (x, y) \in C_{ij}$$
- **Path Consistency (3-consistency):** For every consistent pair $(X_i=x, X_j=y)$, every third variable $X_m$ admits a consistent value $z \in D_m$.
- **AC-3 Worst-Case Complexity** ($n$ vars, $c$ binary constraints, max domain size $d$):
$$O(c\,d^3)$$`,
    content_markdown: String.raw`## Detecting Failures Before Reaching Leaves

Wait-and-see backtracking checks constraints only *after* assigning both endpoints of an edge. **Inference during search** pushes constraints forward into unassigned domains immediately:

1. **Forward Checking (FC):** Whenever $X_i$ is assigned value $v$, delete every inconsistent value from the domains of $X_i$'s unassigned neighbors $X_j$. If any neighbor domain empties, backtrack right away.
   - *Limitation:* FC checks **only 1 hop away** — it never notices two unassigned neighbors both being squeezed down to the exact same singleton $\{Blue\}$!
2. **Arc Consistency (AC-3):** Propagates deletions *transitively across the entire graph* until no directed arc $(X_i \to X_j)$ violates support.
3. **Maintaining Arc Consistency (MAC):** Runs AC-3 (initialized with arcs pointing to newly assigned $X_i$) after **every** recursive backtracking assignment—stronger than FC and standard inside modern CSP solvers.

## Exact AC-3 Algorithm (Pseudocode)

${F}text
function AC-3(csp):
  queue <- all directed arcs (Xi, Xj) for every binary constraint in csp
  while queue not empty:
    (Xi, Xj) <- queue.pop()
    if REVISE(csp, Xi, Xj):
      if D[Xi] is empty: return false         // inconsistency proved!
      for each Xk in NEIGHBORS(Xi) \ {Xj}:
        queue.push((Xk, Xi))                  // re-check arcs pointing INTO Xi
  return true

function REVISE(csp, Xi, Xj):
  revised <- false
  for each x in copy(D[Xi]):
    if NO y in D[Xj] satisfies constraint(Xi=x, Xj=y):
      remove x from D[Xi]
      revised <- true
  return revised
${F}

### Why Complexity Is $O(c\,d^3)$

- At most $2c$ directed arcs exist.
- Each variable domain can shrink at most $d$ times, so any arc $(X_i, X_j)$ enters the queue at most $d$ times $\implies$ $O(cd)$ calls to ${B}REVISE${B}.
- Each ${B}REVISE${B} loops over $|D_i| \le d$ values and checks up to $|D_j| \le d$ supports $\implies O(d^2)$ per call.
- Total worst-case runtime: $O(cd \cdot d^2) = \mathbf{O(cd^3)}$!

## Complete Step-by-Step AC-3 Queue Trace

Triangle map coloring CSP: $A \ne B$, $B \ne C$, $A \ne C$.
Initial domains: $D_A = \{R\}$, $D_B = \{R, G\}$, $D_C = \{R, G, B\}$.
Initial queue: ${B}[(B,A), (A,B), (C,A), (A,C), (C,B), (B,C)]${B}.

| Step | Popped Arc | Check & Action | Domain Change | Re-Enqueued Arcs |
| --- | --- | --- | --- | --- |
| 1 | $(B, A)$ | $R \in D_B$ has no diff partner in $\{R\}$ $\to$ remove $R$ | $D_B = \{G\}$ | $(C, B)$ (skip $(A,B)$) |
| 2 | $(A, B)$ | $R \in D_A$ supported by $G \in D_B$ | None | — |
| 3 | $(C, A)$ | $R \in D_C$ has no partner in $\{R\}$ $\to$ remove $R$ | $D_C = \{G, B\}$ | $(B, C)$ |
| 4 | $(A, C)$ | $R \in D_A$ supported by $G, B$ | None | — |
| 5 | $(C, B)$ | $G \in D_C$ has no partner in $\{G\}$ $\to$ remove $G$ | $D_C = \{B\}$ | $(A, C)$ |
| 6 | $(B, C)$ | $G \in D_B$ supported by $B \in D_C$ | None | — |
| 7–9 | remaining | All supported | None | Queue empty! |

**Result:** AC-3 returns ${B}true${B} with unique solution **$A=R, B=G, C=B$** — zero guessing needed!

## Practice Problems & Solutions

1. **Problem:** Give a tiny CSP that is *arc-consistent* yet still has **NO solution**.
   - **Solution:** Triangle $A \ne B, B \ne C, A \ne C$ with $D_A = D_B = D_C = \{R, G\}$! Every pair supports the other, yet $3$ mutually adjacent nodes cannot be $2$-colored (path consistency detects this immediately!).
2. **Problem:** Why does ${B}REVISE(X_i, X_j)$ skip re-adding $(X_j, X_i)$ to the queue?
   - **Solution:** Every value removed from $D_i$ had *no* legal support in $D_j$ anyway, so removing it cannot break support for any value in $D_j$!

## Common Pitfalls & Key Takeaways

- **Forgetting Queue Re-Insertion:** Skipping the ${B}for each Xk in NEIGHBORS(Xi) \ {Xj}${B} loop degrades AC-3 into weak one-pass pruning.
- **Key Takeaway:** Interleaving AC-3 (MAC) catches transitive dead ends exponentially earlier than plain backtracking or 1-hop Forward Checking.`,
  },
  {
    code: "7.4",
    slug: "ai-7-4-constraint-propagation-ac3",
    title: "Problem Structure, Tree CSPs & Local Search for CSPs",
    summary:
      "Solve tree-structured CSPs in O(nd^2) via Topological Sort + Directed Arc Consistency, apply Cycle Cutset conditioning, and repair massive CSPs using Min-Conflicts.",
    estimated_minutes: 23,
    real_life_example: String.raw`Scheduling **1,000,000 queens on a chessboard** or repairing live **airline gate assignments after a weather delay** stalls exact backtracking—yet **Min-Conflicts** repairs the conflict count to zero in roughly $50$ steps regardless of board size $n$!`,
    formulas_markdown: String.raw`### Structural Complexity Speedups

- **Connected Components ($k$ subproblems of size $n/k$):** $O\!\left(k \cdot d^{n/k}\right)$ instead of $O(d^n)$
- **Tree-Structured CSP (Topological Sort + DAC + Sweep):**
$$O(n\,d^2)$$
- **Cycle Cutset Conditioning (cutset size $c$ leaves a tree):**
$$O\!\left(d^c \cdot (n - c)\,d^2\right)$$
- **Tree Decomposition (treewidth $w$):** $O(n\,d^{w+1})$`,
    content_markdown: String.raw`## Exploiting Graph Topology to Beat Exponential Walls

Even strong heuristics cannot escape $O(d^n)$ worst-case complexity on dense arbitrary constraint graphs. Fortunately, real-world constraint graphs often split into **nearly independent pieces** or **sparse trees** that drop complexity straight to polynomial time.

## 1. Independent Subproblems & Tree-Structured CSPs ($O(nd^2)$)

- **Connected Components:** If Australia excludes ${B}SA${B} or isolates ${B}T${B}, solve each component independently: solving four $20$-variable components takes $4 \cdot d^{20}$ instead of $d^{80}$!
- **Tree-Structured CSPs (No Cycles):** Any tree solves with **ZERO backtracking** in $O(nd^2)$:
  1. Pick any root $X_1$ and **topologically sort** variables $X_1, X_2, \dots, X_n$ so every node's single parent precedes it.
  2. **Backward Pass (Directed Arc Consistency):** For $j = n$ down to $2$, call ${B}REVISE(\text{Parent}(X_j), X_j)${B}. If any domain empties, no solution exists.
  3. **Forward Pass (Greedy Assignment):** For $j = 1$ up to $n$, pick *any* remaining value in $D_{X_j}$ consistent with its already-assigned parent. Guaranteed never to hit a dead end!

## 2. Nearly-Tree Graphs: Cycle Cutset & Tree Decomposition

Real graphs rarely have zero cycles—so remove the smallest **cycle cutset** $S \subseteq X$ (size $c$) such that removing $S$ leaves a pure tree!
1. Loop over all valid assignments to the $c$ cutset variables ($O(d^c)$).
2. Remove incompatible values from the remaining tree's domains.
3. Solve the remaining tree in $O((n - c)d^2)$.

Total runtime: **$O(d^c \cdot (n-c)d^2)$**! On Australia Map Coloring, picking **$S = \{SA\}$** ($c = 1$!) turns the entire rest of the continent into a simple chain ${B}WA - NT - Q - NSW - V${B}! Only $3$ trials for ${B}SA${B} solve the whole map instantly.

**Tree Decomposition** generalizes this idea by grouping variables into overlapping subproblem *mega-nodes* arranged as a tree, achieving $O(n d^{w+1})$ where $w = (\text{largest bag size} - 1)$ is the graph's **treewidth**.

## 3. Local Search for Massive CSPs: Min-Conflicts

For giant CSPs (like $10^6$-Queens or live timetable repair), start with a *complete* (possibly conflicting) assignment and iteratively repair violated variables using **Min-Conflicts**:

${F}text
function MIN-CONFLICTS(csp, max_steps):
  current <- random complete assignment to all variables in csp
  for step <- 1 to max_steps:
    if current satisfies all constraints: return current
    var <- random variable participating in >= 1 violated constraint
    val <- argmin_{v in D[var]} count_conflicts(var, v, current)
    current[var] <- val
  return FAILURE
${F}

Because Min-Conflicts greedily minimizes constraint violations one variable at a time, its runtime on $N$-Queens is astonishingly **nearly independent of $N$** (solving $N = 1{,}000{,}000$ in roughly $50$ repair flips on average!).

## Worked Numerical Example: Component & Cutset Savings

Suppose $n = 30$, $d = 3$:
- General backtracking: $3^{30} \approx 2.06 \times 10^{14}$ operations.
- With cycle cutset size $c = 4$: $3^4 \times 26 \times 3^2 = 81 \times 234 = \mathbf{18{,}954}$ operations (**over $10^{10}\times$ speedup!**).

## Practice Problems & Solutions

1. **Problem:** In the Tree-CSP backward pass, why must we iterate *from leaves back to the root* rather than root to leaves?
   - **Solution:** Pruning a parent based on its children guarantees that when we assign top-down from root to leaves, *every* parent choice retains at least one valid child value without backtracking.
2. **Problem:** When is **Min-Conflicts** typically weak?
   - **Solution:** Near the critical **phase-transition ratio** of tightly constrained random CSPs (e.g., hard random 3-SAT/3-coloring), where deep flat plateaus trap greedy single-variable repairs unless paired with random-walk noise or restarts.

## Common Pitfalls & Key Takeaways

- **Forgetting Cutset Consistency:** Before invoking the tree solver, you must verify no two variables *inside* the cutset violate a constraint between themselves.
- **Key Takeaway:** Always inspect constraint graph structure first—small cutsets, isolated components, and Min-Conflicts repairs routinely outperform brute-force heuristics by orders of magnitude.`,
  },
];

// ---------------------------------------------------------------------------
// 3 Full Hands-On Labs (M05 - M07)
// ---------------------------------------------------------------------------

const LABS_PART2 = [
  {
    moduleNumber: 5,
    slug: "lab-ai-m05-simulated-annealing-quiz",
    title: "Local Search & Simulated Annealing Benchmark Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 5: Random-Restart Hill Climbing vs. Simulated Annealing (Python Benchmark)

Implement and benchmark **Random-Restart Hill Climbing (RRHC)** against **Simulated Annealing (SA)** on the **N-Queens problem** ($N = 8, 12, 16$) or **20-city Traveling Salesperson Problem (TSP)**, then complete the verification check below (80% passing score).

### Hands-On Python Experiment Tasks
1. Encode N-Queens as a permutation/column-row array with attacking-pairs cost $h(s)$.
2. Run **20 independent seeds** of RRHC vs. SA using three geometric cooling factors $\alpha \in \{0.85, 0.95, 0.99\}$ with $T_0 = 20$.
3. Log and compare:
   - Success rate reaching $h = 0$ (or best tour length for TSP)
   - Number of uphill/worsening moves accepted during early vs. late cooling
   - Mean wall-clock runtime and convergence curve $h(t)$

### Reference Starter Skeleton (Python)
${F}python
import math, random

def sa_nqueens(n=8, t0=20.0, alpha=0.95, max_steps=5000):
    state = [random.randrange(n) for _ in range(n)]
    cur_h = conflicts(state)
    best_h, T = cur_h, t0
    for _ in range(max_steps):
        if cur_h == 0 or T < 1e-6:
            break
        col, row = random.randrange(n), random.randrange(n)
        nxt = state[:]
        nxt[col] = row
        dE = conflicts(nxt) - cur_h      # minimization: dE < 0 is better
        if dE < 0 or random.random() < math.exp(-dE / T):
            state, cur_h = nxt, cur_h + dE
            best_h = min(best_h, cur_h)
        T *= alpha
    return best_h
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim5q1",
          topic: "Temperature Limits",
          question:
            "As temperature T approaches infinity in Simulated Annealing, how does the algorithm behave?",
          options: [
            "It accepts almost every uphill or downhill move like a uniform random walk",
            "It freezes immediately at the starting state",
            "It reduces to strict greedy steepest-ascent hill climbing",
          ],
          correctIndex: 0,
          explanation:
            "When T -> infinity, exp(-dE / T) -> exp(0) = 1 so worsening moves pass freely.",
        },
        {
          id: "aim5q2",
          topic: "Zero Temperature",
          question:
            "As T approaches 0+, Simulated Annealing converges toward which behavior?",
          options: [
            "Greedy local search accepting only improving moves",
            "Uniform random sampling",
            "Breadth-first tree expansion",
          ],
          correctIndex: 0,
          explanation:
            "At near-zero temperature, exp(-dE / T) -> 0 for worsening dE > 0, blocking uphill regressions.",
        },
        {
          id: "aim5q3",
          topic: "Random Restarts",
          question:
            "If single-trial hill climbing succeeds with p = 0.14, roughly how many restarts are expected to reach a global optimum?",
          options: ["About 7.1 trials (1/p)", "Exactly 1 trial", "About 71 trials"],
          correctIndex: 0,
          explanation:
            "Geometric trial expectation equals 1 / p = 1 / 0.14 = 7.14 restarts.",
        },
        {
          id: "aim5q4",
          topic: "Cooling Rate",
          question:
            "Comparing alpha = 0.85 vs. alpha = 0.99 under identical T0, which trade-off holds?",
          options: [
            "alpha = 0.99 cools slower, escaping more local traps at higher runtime cost",
            "alpha = 0.85 cools slower and explores more states",
            "Both decay identically to 0 after 10 steps",
          ],
          correctIndex: 0,
          explanation:
            "Higher alpha keeps temperature elevated longer, lowering premature quench risk.",
        },
        {
          id: "aim5q5",
          topic: "Tabu Search",
          question:
            "When may Tabu Search override its short-term forbidden-move list?",
          options: [
            "When a tabu move satisfies the aspiration criterion by strictly beating the best-ever objective",
            "Whenever the iteration counter is even",
            "Never under any condition",
          ],
          correctIndex: 0,
          explanation:
            "Aspiration prevents tabu memory from blocking a newly discovered global best solution.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 6,
    slug: "lab-ai-m06-evolutionary-ga-de-quiz",
    title: "Genetic Algorithms & Differential Evolution Benchmark Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 6: GA vs. Differential Evolution (${B}DE/rand/1/bin${B}) Continuous Optimization (Python)

Implement a real-coded **Genetic Algorithm** (comparing Roulette-Wheel vs. Tournament selection) alongside **${B}DE/rand/1/bin${B}** to minimize the non-convex **Rastrigin** or **Rosenbrock** benchmark function in $D = 5$ dimensions, then complete the verification check below (80% passing score).

### Hands-On Python Experiment Tasks
1. Benchmark the 5D Rastrigin function: $f(\mathbf{x}) = 10D + \sum_{i=1}^D [x_i^2 - 10\cos(2\pi x_i)]$ over $x_i \in [-5.12, 5.12]$.
2. Sweep DE scale factor $F \in \{0.4, 0.7, 1.0\}$ and crossover rate $CR \in \{0.3, 0.7, 0.9\}$.
3. Record median best fitness, convergence generation, and diversity (mean Euclidean spread) across 15 random seeds.

### Reference DE Mutation & Crossover Skeleton (Python)
${F}python
def de_step(pop, f, F=0.8, CR=0.9, lo=-5.12, hi=5.12):
    N, D = len(pop), len(pop[0])
    nxt = [p[:] for p in pop]
    for i in range(N):
        r1, r2, r3 = random.sample([k for k in range(N) if k != i], 3)
        j_rand = random.randrange(D)
        u = [
            max(lo, min(hi, pop[r1][j] + F * (pop[r2][j] - pop[r3][j])))
            if (random.random() <= CR or j == j_rand) else pop[i][j]
            for j in range(D)
        ]
        if f(u) <= f(pop[i]):
            nxt[i] = u
    return nxt
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim6q1",
          topic: "Roulette Selection",
          question:
            "Which failure risk spikes when raw unscaled roulette-wheel selection faces one outlier with 100x higher fitness?",
          options: [
            "Premature convergence and rapid collapse of population diversity",
            "Infinite memory expansion of BFS frontiers",
            "Guaranteed exact global optimum in 1 generation",
          ],
          correctIndex: 0,
          explanation:
            "One outlier claims nearly every parent slot, wiping out alternative genetic building blocks.",
        },
        {
          id: "aim6q2",
          topic: "DE Mutation",
          question:
            "How does DE/rand/1/bin construct its mutant vector v_i?",
          options: [
            "v_i = x_r1 + F * (x_r2 - x_r3) using three distinct members r1, r2, r3 != i",
            "Flipping random binary bits at rate p_m",
            "Solving the exact inverse Hessian matrix",
          ],
          correctIndex: 0,
          explanation:
            "Population difference vectors self-scale step size smoothly from exploration to fine local polish.",
        },
        {
          id: "aim6q3",
          topic: "DE Selection",
          question:
            "When does trial vector u_i replace target parent x_i in Differential Evolution?",
          options: [
            "Only when f(u_i) is equal to or better than f(x_i) (greedy pairwise selection)",
            "Unconditionally at the end of every generation",
            "Only when u_i matches x_i exactly",
          ],
          correctIndex: 0,
          explanation:
            "Greedy pairwise replacement guarantees best-solution quality never worsens.",
        },
        {
          id: "aim6q4",
          topic: "Schema Theorem",
          question:
            "For schema H = 1 * * 0 * * over length L = 6, what are order o(H) and defining length delta(H)?",
          options: ["o(H) = 2, delta(H) = 3", "o(H) = 4, delta(H) = 6", "o(H) = 2, delta(H) = 5"],
          correctIndex: 0,
          explanation:
            "Fixed symbols sit at positions 1 and 4: 2 fixed symbols, distance 4 - 1 = 3.",
        },
        {
          id: "aim6q5",
          topic: "Order Crossover",
          question:
            "Why is Order Crossover (OX) used instead of 1-point crossover for permutation TSP chromosomes?",
          options: [
            "OX preserves a contiguous slice and fills remaining cities without duplicates or omissions",
            "OX runs faster by deleting half the cities",
            "OX requires binary encoding of coordinates",
          ],
          correctIndex: 0,
          explanation:
            "Naive 1-point cuts produce invalid tours with repeated and missing cities.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 7,
    slug: "lab-ai-m07-csp-ac3-propagation",
    title: "CSP Backtracking, MRV, LCV & AC-3 Propagation Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 7: CSP Solver with Backtracking + MRV + LCV + AC-3 (MAC) & Min-Conflicts

Build a reusable Python CSP solver supporting **MRV + Degree**, **LCV**, **Forward Checking / AC-3 (MAC)**, and **Min-Conflicts**, benchmark backtracks avoided across Map Coloring, Sudoku, and $k$-Knights, then verify the AC-3 pruning trace inside the interactive console below.

### Python Benchmark Tasks
1. Compare naive DFS backtracking vs. MRV+LCV vs. MAC on hard 9x9 Sudoku puzzles (log backtracks and runtime).
2. Solve $N$-Queens for $N = 100$ and $N = 1000$ using **Min-Conflicts** (log repair steps to zero conflicts).
3. Run the terminal commands below to verify AC-3 transitive pruning on the triangle coloring CSP and submit the flag.

### Reference AC-3 Revision Function (Python)
${F}python
def revise(domains, xi, xj, constraint_ok):
    removed = False
    for x in list(domains[xi]):
        if not any(constraint_ok(x, y) for y in domains[xj]):
            domains[xi].remove(x)
            removed = True
    return removed
${F}`,
    config: {
      device: "linux",
      console_name: "CSP Solver & AC-3 Trace",
      prompt_prefix: "agent@csp-lab:~$",
      privileged_prefix: "agent@csp-lab:#",
      suggested_commands: [
        "help",
        "show csp",
        "run ac3",
        "show complexity",
        "clear",
      ],
      objectives: [
        {
          id: "csp",
          command_match: "show csp",
          label: "Inspect variables, domains, and inequality edges",
        },
        {
          id: "ac3",
          command_match: "run ac3",
          label: "Run AC-3 pruning queue to arc consistency",
        },
        {
          id: "comp",
          command_match: "show complexity",
          label: "Confirm AC-3 worst-case runtime bound",
        },
      ],
      command_responses: {
        "show csp":
          "Variables: A={Red}, B={Red, Green}, C={Red, Green, Blue}\nConstraints: A!=B, B!=C, A!=C",
        "run ac3":
          "Revise(B,A): remove Red -> B={Green} (enqueue (C,B))\nRevise(C,A): remove Red -> C={Green, Blue} (enqueue (B,C))\nRevise(C,B): remove Green -> C={Blue} (enqueue (A,C))\nAC-3 converged: A=Red, B=Green, C=Blue",
        "show complexity":
          "Directed arcs: 2c | Max revisions per arc: d | Support check per revise: d^2\nWorst-case AC-3 runtime: O(c * d^3) | Tree CSP: O(n * d^2)",
      },
      flag_instruction:
        "Submit ORION{AC3_C_<FINAL_COLOR_UPPER>} using the unique color surviving in domain C.",
    },
    flag_plaintext: "ORION{AC3_C_BLUE}",
  },
];

// ---------------------------------------------------------------------------
// Pre-Write Guardrail Validation & Runner
// ---------------------------------------------------------------------------

function validateAll() {
  for (const ov of MODULE_OVERVIEWS) {
    assertCleanText(`M0${ov.moduleNumber} title`, ov.title);
    assertCleanText(`M0${ov.moduleNumber} summary`, ov.summary);
    assertCleanText(`M0${ov.moduleNumber} content_markdown`, ov.content_markdown);
    for (const tk of ov.key_takeaways) {
      assertCleanText(`M0${ov.moduleNumber} takeaway`, tk);
    }
  }

  if (SUB_MODULES.length !== 12) {
    throw new Error(`Expected 12 sub-modules (5.1-7.4), found ${SUB_MODULES.length}.`);
  }

  for (const sm of SUB_MODULES) {
    assertCleanText(`${sm.code} title`, sm.title);
    assertCleanText(`${sm.code} summary`, sm.summary);
    assertCleanText(`${sm.code} content_markdown`, sm.content_markdown);
    assertCleanText(`${sm.code} formulas_markdown`, sm.formulas_markdown);
    assertCleanText(`${sm.code} real_life_example`, sm.real_life_example);
    if (sm.content_markdown.length < MIN_CONTENT_CHARS) {
      throw new Error(
        `Sub-module ${sm.code} content_markdown too short: ${sm.content_markdown.length} < ${MIN_CONTENT_CHARS}`
      );
    }
  }

  if (LABS_PART2.length !== 3) {
    throw new Error(`Expected 3 labs (M05-M07), found ${LABS_PART2.length}.`);
  }

  for (const lab of LABS_PART2) {
    assertCleanText(`Lab M0${lab.moduleNumber} title`, lab.title);
    assertCleanText(`Lab M0${lab.moduleNumber} instructions`, lab.instructions_markdown);
    assertCleanObject(`Lab M0${lab.moduleNumber} config`, lab.config);
    if (lab.flag_plaintext) {
      const cfgStr = JSON.stringify(lab.config);
      if (cfgStr.includes(lab.flag_plaintext)) {
        throw new Error(`Plaintext flag leaked into Lab M0${lab.moduleNumber} config!`);
      }
    }
  }
}

function printVerificationTable(rows) {
  console.log("\n=== AI Phase 2 Sub-Modules (5.1-7.4) ===");
  console.log("Code | Chars | Status | Title");
  console.log("-----+-------+--------+--------------------------------------------------------------------");
  for (const r of rows) {
    console.log(
      `${r.code.padEnd(4)} | ${String(r.chars).padStart(5)} | ${r.status.padEnd(6)} | ${r.title}`
    );
  }
}

async function main() {
  validateAll();

  if (DRY_RUN) {
    printVerificationTable(
      SUB_MODULES.map((sm) => ({
        code: sm.code,
        chars: sm.content_markdown.length,
        status: "DRY_OK",
        title: sm.title,
      }))
    );
    console.log(
      `\nDRY RUN PASSED: ${SUB_MODULES.length} sub-modules, ${MODULE_OVERVIEWS.length} overviews, ${LABS_PART2.length} labs. Clean-language check: 0 forbidden tokens, 0 emojis.`
    );
    return;
  }

  loadEnvLocal();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local"
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Lookup Artificial Intelligence course
  const courseRes = await supabase
    .from("courses")
    .select("id, slug, title")
    .eq("slug", COURSE_SLUG)
    .maybeSingle();

  if (courseRes.error) {
    throw new Error(`Supabase query failed: ${courseRes.error.message}`);
  }
  if (!courseRes.data) {
    throw new Error(
      `Course '${COURSE_SLUG}' not found. Run supabase/migrations/023_artificial_intelligence_schema_and_skeleton.sql first.`
    );
  }

  const courseId = courseRes.data.id;

  // 2. Lookup Modules 5-7 and update summary + upsert overview lesson
  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [5, 6, 7]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 5-7 for artificial-intelligence.");
  }

  const modByNum = new Map(modsRes.data.map((m) => [m.module_number, m]));

  for (const ov of MODULE_OVERVIEWS) {
    const mod = modByNum.get(ov.moduleNumber);
    if (!mod) throw new Error(`Missing Module ${ov.moduleNumber} in DB.`);

    const sumRes = await supabase
      .from("modules")
      .update({ summary: ov.summary })
      .eq("id", mod.id);
    if (sumRes.error) {
      throw new Error(
        `Failed updating Module ${ov.moduleNumber} summary: ${sumRes.error.message}`
      );
    }

    const lessonRes = await supabase.from("lessons").upsert(
      {
        module_id: mod.id,
        slug: ov.overviewSlug,
        title: `${ov.title} — Chapter Overview`,
        content_markdown: ov.content_markdown,
        key_takeaways: ov.key_takeaways,
        order_index: 1,
      },
      { onConflict: "slug" }
    );
    if (lessonRes.error) {
      throw new Error(
        `Failed upserting overview lesson for Module ${ov.moduleNumber}: ${lessonRes.error.message}`
      );
    }
    console.log(
      `Module M0${ov.moduleNumber} overview updated (summary + lesson '${ov.overviewSlug}').`
    );
  }

  // 3. Update all 12 Sub-Modules (5.1 - 7.4)
  const verificationRows = [];
  for (const sm of SUB_MODULES) {
    const updateRes = await supabase
      .from("sub_modules")
      .update({
        title: sm.title,
        summary: sm.summary,
        content_markdown: sm.content_markdown,
        formulas_markdown: sm.formulas_markdown,
        real_life_example: sm.real_life_example,
        estimated_minutes: sm.estimated_minutes,
      })
      .eq("course_id", courseId)
      .eq("slug", sm.slug)
      .select("id, code, slug, content_markdown")
      .single();

    if (updateRes.error || !updateRes.data) {
      throw new Error(
        `Failed updating sub-module ${sm.code} (${sm.slug}): ${updateRes.error?.message || "Row not found"}`
      );
    }

    verificationRows.push({
      code: updateRes.data.code,
      chars: updateRes.data.content_markdown.length,
      status: "OK",
      title: sm.title,
    });
  }

  // 4. Upsert all 3 Hands-On Labs (M05 - M07)
  console.log("\n=== AI Phase 2 Labs (M05-M07) ===");
  for (const lab of LABS_PART2) {
    const mod = modByNum.get(lab.moduleNumber);
    if (!mod) throw new Error(`Missing Module ${lab.moduleNumber} for lab.`);

    const flagHash = lab.flag_plaintext ? sha256Hex(lab.flag_plaintext) : null;
    const labRes = await supabase
      .from("labs")
      .upsert(
        {
          module_id: mod.id,
          slug: lab.slug,
          title: lab.title,
          lab_type: lab.lab_type,
          instructions_markdown: lab.instructions_markdown,
          config: lab.config,
          flag_sha256: flagHash,
        },
        { onConflict: "slug" }
      )
      .select("slug, lab_type, instructions_markdown")
      .single();

    if (labRes.error || !labRes.data) {
      throw new Error(
        `Failed upserting lab '${lab.slug}': ${labRes.error?.message || "Unknown error"}`
      );
    }
    console.log(
      `Lab M0${lab.moduleNumber} | ${labRes.data.lab_type.padEnd(12)} | ${String(labRes.data.instructions_markdown.length).padStart(4)} chars | OK | ${labRes.data.slug}`
    );
  }

  printVerificationTable(verificationRows);

  // 5. Running totals across entire AI course
  const allSubsRes = await supabase
    .from("sub_modules")
    .select("code, content_markdown")
    .eq("course_id", courseId);
  if (allSubsRes.error) {
    throw new Error(`Verification sub_modules query failed: ${allSubsRes.error.message}`);
  }
  const populatedSubs = (allSubsRes.data || []).filter(
    (r) => typeof r.content_markdown === "string" && r.content_markdown.trim().length > 0
  ).length;

  const allModsRes = await supabase
    .from("modules")
    .select("id")
    .eq("course_id", courseId);
  const modIds = (allModsRes.data || []).map((m) => m.id);
  const allLabsRes = await supabase
    .from("labs")
    .select("slug, instructions_markdown")
    .in("module_id", modIds);
  if (allLabsRes.error) {
    throw new Error(`Verification labs query failed: ${allLabsRes.error.message}`);
  }
  const populatedLabs = (allLabsRes.data || []).filter(
    (l) => typeof l.instructions_markdown === "string" && l.instructions_markdown.length >= 200
  ).length;

  console.log("\n=== Running Course Totals ===");
  console.log(`Populated AI sub-modules : ${populatedSubs} / ${(allSubsRes.data || []).length}`);
  console.log(`Populated AI full labs   : ${populatedLabs} / ${(allLabsRes.data || []).length}`);
  console.log("Clean-language guardrail : 0 forbidden tokens, 0 emojis.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
