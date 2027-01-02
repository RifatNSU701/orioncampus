import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Topic Library & Interview Prep Verification Seeder.
 *
 * - Upserts 18 searchable AI Topic Cards into public.topics (linked to sector
 *   'artificial-intelligence' and lesson overview slugs 'ai-m01-overview' .. 'ai-m18-overview').
 * - Validates all 40 AI/ML role-based Q&As inside web/src/lib/interview-bank-ai.ts
 *   (OrionCampus serves /interview-prep directly from TypeScript banks; there is no interviews table).
 *
 * Usage:
 *   node web/scripts/seed-ai-topics-interviews.mjs
 *   node web/scripts/seed-ai-topics-interviews.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const B = "`";
const SECTOR_SLUG = "artificial-intelligence";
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
      throw new Error(`Guardrail failed: forbidden term "${rule.label}" in ${label}`);
    }
  }
}

const AI_TOPICS = [
  {
    slug: "ai-intelligent-agents-peas-control",
    title: "Intelligent Agents, PEAS & Hierarchical Control",
    summary: "Specify task environments with PEAS, compare reflex/model/goal/utility agents, and structure scalable layered robot controllers.",
    tags: ["ai", "agents", "peas", "architecture"],
    read_count: 512,
    lesson_slug: "ai-m01-overview",
    content_markdown: String.raw`## Core Framework

A rational agent maps its percept history $P^*$ to actions maximizing expected performance measure: $a^* = \arg\max_a \mathbb{E}[U(s') \mid P^*, a]$. Every system specification begins with **PEAS** (Performance measure, Environment, Actuators, Sensors).

## Environment Properties & Architectures

| Property | Simple End | Complex End |
| :--- | :--- | :--- |
| Observability | Fully observable | Partially observable (needs belief state) |
| Determinism | Deterministic | Stochastic (needs expected utility) |
| Dynamics | Static | Dynamic (world changes mid-plan) |
| Agency | Single-agent | Multi-agent (game theory) |

## Practical Takeaway

Separate slow strategic deliberation (0.5 Hz) from fast reactive safety loops (50 Hz) via hierarchical layered control so robots respond instantaneously to obstacles without waiting for global replanning.`,
  },
  {
    slug: "ai-uninformed-search-strategies",
    title: "Uninformed Search: BFS, DFS, UCS & Iterative Deepening",
    summary: "Compare FIFO queue, LIFO stack, priority queue g(n), depth limits, IDS linear memory, and bidirectional frontier search.",
    tags: ["ai", "search", "bfs", "dfs", "ucs"],
    read_count: 498,
    lesson_slug: "ai-m02-overview",
    content_markdown: String.raw`## Complexity Comparison

| Algorithm | Time | Space | Optimal? |
| :--- | :--- | :--- | :--- |
| **BFS** (FIFO) | $O(b^d)$ | $O(b^d)$ | Unit costs only |
| **DFS** (LIFO) | $O(b^m)$ | $O(bm)$ | No |
| **UCS** (min $g(n)$) | $O(b^{1+\lfloor C^*/\epsilon\rfloor})$ | $O(b^{1+\lfloor C^*/\epsilon\rfloor})$ | Yes ($c > 0$) |
| **IDS** | $O(b^d)$ | $O(bd)$ | Unit costs only |
| **Bidirectional** | $O(b^{d/2})$ | $O(b^{d/2})$ | Unit costs |

## Key Rule

Always maintain an **Explored Set** in Graph Search to prevent infinite cycles, and in UCS test the goal condition on **dequeue (expansion)** rather than enqueue to guarantee true minimum path cost.`,
  },
  {
    slug: "ai-informed-search-astar-idastar",
    title: "Informed Search: Heuristics, A* Optimality & IDA*",
    summary: "Design admissible and consistent heuristics, prove A* optimality, bound suboptimality with Weighted A*, and cap RAM via IDA*.",
    tags: ["ai", "astar", "heuristics", "idastar"],
    read_count: 540,
    lesson_slug: "ai-m03-overview",
    content_markdown: String.raw`## Evaluation Function & Properties

A* ranks frontier nodes by $f(n) = g(n) + h(n)$, combining exact cost-so-far $g(n)$ with remaining estimate $h(n)$.

- **Admissible**: $0 \le h(n) \le h^*(n)$ (never overestimates).
- **Consistent (Monotone)**: $h(n) \le c(n,a,n') + h(n')$ (ensures non-decreasing $f$).
- **Weighted A***: $f_w(n) = g(n) + w\cdot h(n)$ yields cost $\le w \cdot C^*$ for $w > 1$.

## Memory-Bounded Search

Standard A* exhausts RAM storing the entire frontier. **IDA*** executes repeated DFS sweeps bounded by $f(n) \le \text{threshold}$, raising the threshold to the smallest pruned $f$-value while using only $O(bd)$ stack memory.`,
  },
  {
    slug: "ai-classical-planning-strips-graphplan",
    title: "Classical Planning, STRIPS & GraphPlan",
    summary: "Represent factored states with preconditions and add/delete lists, compare progression vs. regression, and extract mutex-aware heuristics.",
    tags: ["ai", "planning", "strips", "graphplan"],
    read_count: 421,
    lesson_slug: "ai-m04-overview",
    content_markdown: String.raw`## STRIPS State Transitions

Action schemas specify **Preconditions**, **Add-List**, and **Delete-List**, transforming state sets cleanly:

$$s' = (s \setminus \text{Del}(a)) \cup \text{Add}(a)$$

## Planning Strategies

- **Backward Regression**: Expands only relevant actions whose Add-list achieves an unsatisfied goal literal, slashing distractor branching dramatically.
- **GraphPlan**: Alternates state and action levels tracking pairwise **mutex** conflicts (inconsistent effects, interference, competing needs) to extract tight reachability heuristics.
- **Partial-Order Planning (POP)**: Defers ordering commitments and resolves causal-link threats via **Promotion** or **Demotion**.`,
  },
  {
    slug: "ai-local-search-simulated-annealing",
    title: "Local Search, Hill Climbing & Simulated Annealing",
    summary: "Escape local optima, plateaus, and ridges using random restarts, local beam search, tabu tenure, and Boltzmann annealing schedules.",
    tags: ["ai", "optimization", "annealing", "gradient-descent"],
    read_count: 477,
    lesson_slug: "ai-m05-overview",
    content_markdown: String.raw`## Acceptance Probability

Simulated Annealing accepts every improving step ($\Delta E \ge 0$) and accepts worsening steps with Boltzmann probability:

$$P(\text{accept}) = \exp\!\left(\frac{\Delta E}{T}\right)$$

- **$T \to \infty$**: $P \to 1$ (unbiased random walk escaping any trap).
- **$T \to 0^+$**: $P \to 0$ (greedy hill climbing locking onto peak).

## Continuous Stability

On quadratic objective $f(\theta) = \frac{1}{2}\theta^\top H\theta$, gradient descent $\theta_{t+1} = \theta_t - \eta \nabla f$ stays stable only when $\eta < 2 / \lambda_{\max}$.`,
  },
  {
    slug: "ai-evolutionary-ga-differential-evolution",
    title: "Genetic Algorithms & Differential Evolution",
    summary: "Encode genotypes, apply roulette/tournament selection, tune crossover and mutation, and optimize continuous vectors with DE/rand/1/bin.",
    tags: ["ai", "genetic-algorithms", "evolutionary", "metaheuristics"],
    read_count: 455,
    lesson_slug: "ai-m06-overview",
    content_markdown: String.raw`## Selection & Variation

Fitness-proportionate roulette selection assigns parent probability $p_i = f_i / \sum_j f_j$, while tournament selection adjusts pressure cleanly via group size $k$. Crossover recombines short high-fitness schemas; bit-flip mutation restores lost alleles.

## Differential Evolution (DE/rand/1/bin)

For continuous optimization, DE forms mutant donor vectors directly from population spread:

$$\mathbf{v}_i = \mathbf{x}_{r_1} + F(\mathbf{x}_{r_2} - \mathbf{x}_{r_3})$$

Recombining with crossover rate $CR$ produces trial vector $\mathbf{u}_i$, replacing $\mathbf{x}_i$ strictly under greedy selection $f(\mathbf{u}_i) < f(\mathbf{x}_i)$.`,
  },
  {
    slug: "ai-csp-backtracking-ac3",
    title: "Constraint Satisfaction Problems & AC-3 Propagation",
    summary: "Accelerate combinatorial constraint solving using MRV, Degree, LCV, forward checking, AC-3 arc consistency, and Min-Conflicts.",
    tags: ["ai", "csp", "ac3", "backtracking"],
    read_count: 468,
    lesson_slug: "ai-m07-overview",
    content_markdown: String.raw`## Variable & Value Ordering

- **MRV (Fail-First)**: Pick unassigned variable with smallest remaining legal domain.
- **Degree Tie-Break**: Pick the variable touching the most unassigned constraints.
- **LCV (Fail-Last)**: Try the value eliminating the fewest choices across neighbors.

## AC-3 Arc Consistency

AC-3 pops directed arcs $(X_i, X_j)$, deleting values of $D(X_i)$ lacking a consistent partner in $D(X_j)$. Whenever $D(X_i)$ shrinks, every neighbor arc $(X_k, X_i)$ returns to the queue. Worst-case time is $O(c \cdot d^3)$. For huge complete boards like $N$-Queens, **Min-Conflicts** local search repairs violations in near-constant steps.`,
  },
  {
    slug: "ai-adversarial-search-minimax-mcts",
    title: "Adversarial Search: Minimax, Alpha-Beta Pruning & MCTS",
    summary: "Compute optimal zero-sum game trees, slice subtrees safely with alpha-beta cutoffs, handle chance nodes, and balance UCT in MCTS.",
    tags: ["ai", "minimax", "alpha-beta", "mcts"],
    read_count: 519,
    lesson_slug: "ai-m08-overview",
    content_markdown: String.raw`## Pruning & Branching Complexity

Alpha tracks MAX's guaranteed lower bound; beta tracks MIN's guaranteed upper bound. Triggering a cutoff whenever $\beta \le \alpha$ preserves the exact Minimax root value while shrinking search from $O(b^m)$ down toward $O(b^{m/2})$ under strong move ordering.

## Monte Carlo Tree Search (UCT)

MCTS loops four phases—**Selection, Expansion, Simulation, Backpropagation**—ranking children by:

$$\text{UCT}(j) = \frac{w_j}{n_j} + c\sqrt{\frac{\ln N}{n_j}}$$

Large $c$ emphasizes under-visited exploration; small $c$ exploits proven high-win branches.`,
  },
  {
    slug: "ai-game-theory-nash-equilibrium",
    title: "Game Theory: Pure & Mixed-Strategy Nash Equilibrium",
    summary: "Apply IESDS dominance elimination, find Pure Nash and Pareto frontiers, solve 2x2 mixed equilibria, and prune sequential threats.",
    tags: ["ai", "game-theory", "nash", "pareto"],
    read_count: 443,
    lesson_slug: "ai-m09-overview",
    content_markdown: String.raw`## Key Equilibrium Concepts

- **IESDS**: Iteratively removes strictly dominated rows/columns that never beat an alternative.
- **Pure Nash Equilibrium**: Strategy profile where every player's choice is a mutual best response.
- **Pareto Optimality**: No outcome can improve one player without harming another. Note: Nash equilibria need not be Pareto-optimal (e.g., Prisoner's Dilemma ${B}(1,1)${B} vs ${B}(3,3)${B}).

## Mixed Indifference & Sequential Play

In $2 \times 2$ games without pure Nash, each player sets mixing probabilities to make their opponent indifferent. In extensive-form games, **Backward Induction** eliminates non-credible threats to isolate **Subgame Perfect Equilibria**.`,
  },
  {
    slug: "ai-propositional-logic-resolution",
    title: "Propositional Logic, Definite Clauses & Resolution",
    summary: "Test semantic entailment with truth tables, chain forward/backward over Horn rules, and prove unsatisfiability via CNF Resolution.",
    tags: ["ai", "logic", "horn-clauses", "resolution", "sat"],
    read_count: 432,
    lesson_slug: "ai-m10-overview",
    content_markdown: String.raw`## Semantic Entailment & Definite Clauses

$KB \models \alpha$ holds iff every truth-table world satisfying $KB$ also satisfies $\alpha$. **Definite (Horn) clauses** restrict rules to at most one positive head atom ($h \leftarrow b_1 \land \dots \land b_k$), supporting linear-time $O(|KB|)$ inference:

- **Forward Chaining**: Data-driven bottom-up consequence closure.
- **Backward Chaining**: Goal-driven top-down SLD proof stack.

## Resolution Refutation & DPLL

To prove $KB \models \alpha$ for general CNF formulas, negate the query ($KB \land \neg\alpha$) and resolve complementary literals until deriving the empty clause $\square$ (contradiction). DPLL accelerates SAT search with **unit propagation** and backtracking.`,
  },
  {
    slug: "ai-knowledge-debugging-diagnosis",
    title: "Knowledge-Level Debugging & Consistency-Based Diagnosis",
    summary: "Build interactive ask-the-user explainers, isolate buggy clauses via oracle queries, and compute minimal diagnoses with Reiter HS-Trees.",
    tags: ["ai", "diagnosis", "debugging", "knowledge-systems"],
    read_count: 389,
    lesson_slug: "ai-m11-overview",
    content_markdown: String.raw`## Interactive Explanation & Clause Debugging

- **Why?**: Reveals the parent rule chain requiring the currently asked atom.
- **How?**: Displays the completed proof tree supporting a derived conclusion.
- **False Positive Walk**: The first rule whose head is false in reality while every body atom is true is guaranteed faulty.

## Consistency-Based Diagnosis

Tag component health explicitly as ${B}ok(c)${B} assumables. When telemetry triggers integrity constraints (${B}false <- ...${B}), extract **minimal conflict sets** $\{C_1, C_2, \dots\}$. Reiter's **Hitting Set Tree** branches over conflicts to return parsimonious single-fault and dual-fault minimal diagnoses while pruning supersets.`,
  },
  {
    slug: "ai-probability-bayes-naive-bayes",
    title: "Probability, Bayes' Theorem & Naive Bayes Smoothing",
    summary: "Marginalize joint tables, defeat the base-rate paradox with Bayes' rule, stabilize Naive Bayes with Laplace smoothing, and compute VPI.",
    tags: ["ai", "probability", "bayes", "naive-bayes", "decision-theory"],
    read_count: 528,
    lesson_slug: "ai-m12-overview",
    content_markdown: String.raw`## Bayes' Rule & Natural Frequencies

$$P(H \mid E) = \frac{P(E \mid H)P(H)}{P(E \mid H)P(H) + P(E \mid \neg H)P(\neg H)}$$

Small base rates $P(H)$ cause even 98% sensitive tests to produce abundant false positives unless false-alarm rate is tiny.

## Naive Bayes & Laplace Smoothing

Sum log-probabilities to stop numerical underflow and apply additive smoothing ($k > 0$) against zero-count collapse:

$$\hat{P}(w \mid c) = \frac{\text{count}(w, c) + k}{N_c + k|V|}$$

In decision theory, **VPI** $= \mathbb{E}_E[\max_a \mathbb{E}[U\mid a, E]] - \text{MEU}$ sets the maximum rational budget for sensing.`,
  },
  {
    slug: "ai-bayesian-networks-dsep-ve",
    title: "Bayesian Networks, d-Separation & Variable Elimination",
    summary: "Factor high-dimensional joints into DAG CPTs, diagnose active trails and colliders, run variable elimination, and converge with MCMC.",
    tags: ["ai", "bayesian-networks", "d-separation", "mcmc"],
    read_count: 495,
    lesson_slug: "ai-m13-overview",
    content_markdown: String.raw`## Compact DAG Factorization

$$P(X_1, \dots, X_n) = \prod_{i=1}^n P(X_i \mid \text{Parents}(X_i))$$

## d-Separation Rules

- **Chain ($A \to B \to C$) & Fork ($A \leftarrow B \to C$)**: Blocked when $B$ is observed.
- **Collider ($A \to B \leftarrow C$)**: Blocked by default; **opened** when $B$ or any descendant is observed (**explaining away**).

## Inference Trade-Offs

**Variable Elimination** efficiency depends heavily on ordering (avoid eliminating high-degree hubs early). When treewidth grows too large, **Likelihood Weighting** and **Gibbs Sampling** estimate posteriors without full joint tables.`,
  },
  {
    slug: "ai-temporal-hmms-viterbi-kalman",
    title: "Temporal Models: HMMs, Viterbi & Kalman Filters",
    summary: "Track evolving hidden states via stationary Markov chains, forward-backward smoothing, Viterbi DP decoding, and 1D Kalman updates.",
    tags: ["ai", "hmm", "viterbi", "kalman-filter", "markov"],
    read_count: 482,
    lesson_slug: "ai-m14-overview",
    content_markdown: String.raw`## Discrete HMM Tasks ($O(T|S|^2)$)

- **Filtering**: Online belief $P(X_t \mid e_{1:t})$.
- **Smoothing**: Hindsight belief $P(X_k \mid e_{1:T})$ via forward-backward messages.
- **Viterbi Decoding**: Max-product DP + backpointers yielding optimal trajectory $\arg\max P(x_{1:T} \mid e_{1:T})$.

## Continuous 1D Kalman Filter

Predict state and variance ($P_{\text{pred}} = P + Q$), then blend measurement $z_t$ via Kalman Gain:

$$K_t = \frac{P_{\text{pred}}}{P_{\text{pred}} + R}, \qquad x_t = x_{\text{pred}} + K_t(z_t - x_{\text{pred}})$$`,
  },
  {
    slug: "ai-ml-fundamentals-entropy-bias-variance",
    title: "Machine Learning Fundamentals, Entropy & Bias-Variance",
    summary: "Run leak-free k-fold CV, fit linear/logistic losses, split decision trees via Information Gain, and tune L1/L2 regularization.",
    tags: ["ai", "machine-learning", "entropy", "bias-variance", "roc"],
    read_count: 556,
    lesson_slug: "ai-m15-overview",
    content_markdown: String.raw`## Error Decomposition & Validation

Expected MSE decomposes into $\text{Bias}^2 + \text{Variance} + \sigma^2$. Fit preprocessing transforms strictly inside each $k$-fold training split to prevent validation leakage. Use **L2** for smooth weight shrinkage and **L1** for sparse feature selection.

## Splits & Imbalanced Metrics

Decision trees maximize **Information Gain**: $IG(S,A) = H(S) - \sum \frac{|S_v|}{|S|} H(S_v)$. Under skewed classes, prioritize **Precision-Recall AUC**, **F1**, and threshold tuning over deceptive raw accuracy.`,
  },
  {
    slug: "ai-neural-networks-backpropagation",
    title: "Neural Networks, Activations & Backpropagation",
    summary: "Overcome XOR limits with MLPs, select ReLU/GELU activations, compute chain-rule gradients, initialize with He/Xavier, and train with AdamW.",
    tags: ["ai", "neural-networks", "backprop", "adamw", "relu"],
    read_count: 571,
    lesson_slug: "ai-m16-overview",
    content_markdown: String.raw`## Forward & Backward Pass

Backpropagation applies the chain rule right-to-left caching pre-activations and activations so every weight gradient costs only one reverse pass:

$$\delta^{[l]} = (W^{[l+1]\top}\delta^{[l+1]}) \odot g'(z^{[l]}), \qquad \frac{\partial \mathcal{L}}{\partial W^{[l]}} = \delta^{[l]} a^{[l-1]\top}$$

## Modern Stability Stack

- **Activations**: Prefer **ReLU / Leaky ReLU / GELU** over saturating Sigmoid inside hidden layers.
- **Initialization**: **He** ($2/n_{\text{in}}$) for ReLU; **Xavier** for Tanh/Sigmoid.
- **Optimizers**: **AdamW** pairs bias-corrected moment estimates with decoupled weight decay.`,
  },
  {
    slug: "ai-cnns-resnets-transfer-learning",
    title: "Convolutional Neural Networks, ResNets & Transfer Learning",
    summary: "Compute conv output shapes, grow receptive fields with 3x3 stacks, defeat vanishing depth with residual skips, and fine-tune vision backbones.",
    tags: ["ai", "cnn", "resnet", "computer-vision", "transfer-learning"],
    read_count: 534,
    lesson_slug: "ai-m17-overview",
    content_markdown: String.raw`## Spatial Dimension Formula

$$O = \left\lfloor \frac{W - K + 2P}{S} \right\rfloor + 1$$

Parameter count is $C_{\text{out}}(K^2 C_{\text{in}} + 1)$—independent of spatial resolution $H \times W$. Depthwise separable blocks (**MobileNet**) cut compute roughly 8–9x for edge deployment.

## Residual Learning & Transfer

**ResNets** compute $y = \mathcal{F}(x) + x$, guaranteeing an unimpeded gradient highway ($I + \mathcal{F}'(x)$) across dozens or hundreds of layers. When fine-tuning pretrained backbones on small datasets, start with a frozen head and gradually unfreeze top blocks at differential learning rates alongside domain-valid augmentation.`,
  },
  {
    slug: "ai-attention-transformers-gradcam-xai",
    title: "Scaled Dot-Product Attention, Transformers & Grad-CAM XAI",
    summary: "Scale attention logits by 1/sqrt(d_k), tokenize images for ViTs, verify local SHAP additivity, and audit shortcuts using Grad-CAM.",
    tags: ["ai", "transformers", "attention", "vit", "xai", "grad-cam"],
    read_count: 590,
    lesson_slug: "ai-m18-overview",
    content_markdown: String.raw`## Scaled Dot-Product Self-Attention

$$\text{Attn}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$$

Dividing by $\sqrt{d_k}$ keeps dot-product variance near 1 so softmax avoids saturating gradients. **Vision Transformers (ViT)** slice images into $P \times P$ patches, add positional embeddings, and prepend ${B}[CLS]${B}.

## Explainability & Shortcut Auditing

- **SHAP**: Exact additive attribution guaranteeing $f(x) = \mathbb{E}[f] + \sum \phi_i$.
- **Grad-CAM**: Computes channel weights $\alpha_k^c = \text{GAP}(\partial y^c / \partial A^k)$ and renders $\text{ReLU}(\sum_k \alpha_k^c A^k)$ to expose spurious background shortcuts before production deployment.`,
  },
];

function validateInterviewBankTs() {
  const bankPath = path.resolve(WEB_ROOT, "src", "lib", "interview-bank-ai.ts");
  if (!fs.existsSync(bankPath)) {
    throw new Error(`Missing interview bank file: ${bankPath}`);
  }
  const source = fs.readFileSync(bankPath, "utf8");
  assertCleanText("interview-bank-ai.ts", source);

  const idMatches = [...source.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);
  const roleCounts = {
    "ai-engineer": [...source.matchAll(/role:\s*"ai-engineer"/g)].length,
    "ml-engineer": [...source.matchAll(/role:\s*"ml-engineer"/g)].length,
    "cv-engineer": [...source.matchAll(/role:\s*"cv-engineer"/g)].length,
    "ai-research-scientist": [...source.matchAll(/role:\s*"ai-research-scientist"/g)].length,
  };
  const uniqueIds = new Set(idMatches).size;
  if (idMatches.length !== 40 || uniqueIds !== 40) {
    throw new Error(`Expected 40 unique AI interview Q&As, found ${idMatches.length} (${uniqueIds} unique).`);
  }
  return { totalQ: idMatches.length, roleCounts };
}

async function main() {
  loadEnvLocal();

  if (AI_TOPICS.length !== 18) {
    throw new Error(`Expected 18 AI topics, got ${AI_TOPICS.length}`);
  }
  for (const t of AI_TOPICS) {
    assertCleanText(`topic ${t.slug} title`, t.title);
    assertCleanText(`topic ${t.slug} summary`, t.summary);
    assertCleanText(`topic ${t.slug} content`, t.content_markdown);
  }
  const qaCounts = validateInterviewBankTs();

  console.log("=== AI Topics & Interview Bank Validation ===");
  console.log(`Topics validated : ${AI_TOPICS.length} / 18`);
  console.log(
    `Q&As validated   : ${qaCounts.totalQ} / 40 ` +
      `(AI Eng: ${qaCounts.roleCounts["ai-engineer"]}, ML Eng: ${qaCounts.roleCounts["ml-engineer"]}, ` +
      `CV Eng: ${qaCounts.roleCounts["cv-engineer"]}, Research Sci: ${qaCounts.roleCounts["ai-research-scientist"]})`
  );
  console.log("Clean-language   : 0 forbidden tokens, 0 emojis.\n");

  if (DRY_RUN) {
    for (const t of AI_TOPICS) console.log(`DRY_OK | ${t.slug.padEnd(44)} | ${t.title}`);
    console.log("\nDry-run complete. No DB writes performed.");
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

  const { data: sectorRow, error: sectorErr } = await supabase
    .from("sectors")
    .select("id, slug, title")
    .eq("slug", SECTOR_SLUG)
    .maybeSingle();
  if (sectorErr || !sectorRow) {
    throw new Error(`Sector '${SECTOR_SLUG}' not found in Supabase. Apply migration 023 first.`);
  }

  const { data: lessonRows, error: lessonErr } = await supabase
    .from("lessons")
    .select("id, slug")
    .in("slug", AI_TOPICS.map((t) => t.lesson_slug));
  if (lessonErr) throw lessonErr;
  const lessonIdBySlug = new Map((lessonRows ?? []).map((l) => [l.slug, l.id]));

  for (const topic of AI_TOPICS) {
    const { error } = await supabase.from("topics").upsert(
      {
        sector_id: sectorRow.id,
        slug: topic.slug,
        title: topic.title,
        summary: topic.summary,
        content_markdown: topic.content_markdown,
        tags: topic.tags,
        read_count: topic.read_count,
        related_lesson_id: lessonIdBySlug.get(topic.lesson_slug) ?? null,
      },
      { onConflict: "slug" }
    );
    if (error) throw new Error(`Failed upserting topic ${topic.slug}: ${error.message}`);
    console.log(`OK | ${topic.slug.padEnd(44)} | ${topic.title}`);
  }

  const { count, error: countErr } = await supabase
    .from("topics")
    .select("id", { count: "exact", head: true })
    .eq("sector_id", sectorRow.id);
  if (countErr) throw countErr;

  console.log(`\nLive Supabase verification: ${count ?? 0} AI topics in public.topics.`);
  console.log(`Interview Prep Bank: ${qaCounts.totalQ} Q&As active in web/src/lib/interview-bank-ai.ts (served at /interview-prep).`);
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
