import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Phases 3 & 4 Content Seeder (M08-M11, 16 Sub-Modules 8.1-11.4 + 4 Labs).
 *
 * Usage:
 *   node web/scripts/seed-ai-part3.mjs --dry-run
 *   node web/scripts/seed-ai-part3.mjs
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
// Module Overviews (M08 - M11)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 8,
    overviewSlug: "ai-m08-overview",
    title: "Adversarial Search: Minimax & Alpha-Beta Pruning",
    summary:
      "Model turn-taking zero-sum games, propagate Minimax optimal paths, prune subtrees via Alpha-Beta bounds, and handle real-time cutoffs with Expectiminimax and MCTS (8.1-8.4).",
    content_markdown: String.raw`## Chapter Overview: Adversarial Search

In single-agent search, the environment cooperates passively: once you compute a plan, nothing actively sabotages it. In **adversarial search**, an intelligent opponent chooses moves specifically to minimize your payoff. Every decision must anticipate worst-case optimal counter-play.

### How the Four Sub-Modules Connect

1. **8.1 Zero-Sum Games & Game Trees** formalizes deterministic, perfect-information two-player games and maps branching factor $b$ and depth $m$ on Tic-Tac-Toe and Nim.
2. **8.2 The Minimax Algorithm** computes recursively backed-up equilibrium utilities across MAX and MIN plies in $O(b^m)$ time and $O(bm)$ space.
3. **8.3 Alpha-Beta Pruning & Move Ordering** discards provably irrelevant branches whenever $\beta \le \alpha$, doubling searchable depth to $O(b^{m/2})$ under ideal ordering.
4. **8.4 Real-Time Decisions, Stochastic Games & MCTS** introduces linear evaluation functions, quiescence checks, Expectiminimax chance nodes, and Monte Carlo Tree Search (UCT).`,
    key_takeaways: [
      "Zero-sum game utilities sum to zero across players: MAX's gain equals MIN's loss.",
      "Alpha-Beta always returns the exact same root decision as full Minimax.",
      "Optimal move ordering reduces effective node expansion from $O(b^m)$ to $O(b^{m/2})$.",
      "UCT balances exploitation and exploration in MCTS when heuristic board evaluations are hard to hand-craft.",
    ],
  },
  {
    moduleNumber: 9,
    overviewSlug: "ai-m09-overview",
    title: "Game Theory & Strategic Equilibrium",
    summary:
      "Analyze normal-form payoff matrices, dominance elimination, pure and mixed Nash equilibria, Pareto optimality, subgame perfection, and mechanism design (9.1-9.4).",
    content_markdown: String.raw`## Chapter Overview: Game Theory & Strategic Equilibrium

When multiple self-interested agents act simultaneously or strategically without zero-sum opposition, maximizing against an imaginary worst-case adversary becomes overly pessimistic. **Game theory** provides exact mathematical concepts of rational stability—predicting which strategy profiles hold when every player optimizes best responses to the others.

### How the Four Sub-Modules Connect

1. **9.1 Normal-Form Games & Dominant Strategies** builds bimatrix representations and eliminates strictly dominated actions iteratively (IESDS).
2. **9.2 Pure-Strategy Nash Equilibrium & Pareto Optimality** distinguishes individually stable equilibria from collectively efficient outcomes.
3. **9.3 Mixed-Strategy Nash Equilibrium & Indifference Principle** solves exact randomized equilibrium probabilities via linear indifference equations.
4. **9.4 Extensive-Form Games, Subgame Perfection & Mechanism Design** eliminates non-credible threats via backward induction, studies iterated cooperation, and designs truthful auctions.`,
    key_takeaways: [
      "IESDS never removes any strategy belonging to a Nash equilibrium.",
      "A Nash equilibrium need not be Pareto optimal (as proven by the Prisoner's Dilemma).",
      "Every finite game possesses at least one Nash equilibrium in mixed strategies.",
      "Second-price (Vickrey) auctions make truthful valuation bidding a weakly dominant strategy.",
    ],
  },
  {
    moduleNumber: 10,
    overviewSlug: "ai-m10-overview",
    title: "Propositional Reasoning & Definite Clauses",
    summary:
      "Represent declarative rules with propositional logic and definite clauses, trace forward and backward chaining proofs, and solve general CNF formulas with Resolution and DPLL (10.1-10.4).",
    content_markdown: String.raw`## Chapter Overview: Propositional Reasoning & Definite Clauses

Knowledge-based agents separate **what the agent knows** (a declarative knowledge base $KB$) from **how the agent draws conclusions** (a domain-independent inference engine). Rather than rewriting procedural code whenever a new fact arrives, operators simply ${B}TELL${B} the knowledge base a new clause and ${B}ASK${B} logical queries.

### How the Four Sub-Modules Connect

1. **10.1 Knowledge-Based Agents & Propositional Logic** defines syntax, models, semantic entailment ($KB \models \alpha$), soundness, and completeness.
2. **10.2 Propositional Definite Clauses & Knowledge Representation** structures fast Horn rule bases ($h \leftarrow b_1 \land \dots \land b_k$) for real engineering domains.
3. **10.3 Bottom-Up & Top-Down Proof Procedures** compares linear-time Forward Chaining fixed points against goal-directed Backward Chaining SLD proofs side by side.
4. **10.4 Resolution, CNF Conversion & SAT Solvers** handles general non-Horn propositional logic via proof by refutation and DPLL backtracking.`,
    key_takeaways: [
      "Entailment ($KB \\models \\alpha$) is semantic across all truth assignments; derivation ($KB \\vdash \\alpha$) is syntactic.",
      "Definite clauses guarantee a unique minimal model computed in linear $O(|KB|)$ time.",
      "Forward chaining reacts to arriving facts; backward chaining targets specific queries.",
      "Resolution refutation ($KB \\land \\neg\\alpha \\vdash \\square$) is refutation-complete for all propositional logic.",
    ],
  },
  {
    moduleNumber: 11,
    overviewSlug: "ai-m11-overview",
    title: "Knowledge-Level Debugging & Consistency-Based Diagnosis",
    summary:
      "Build interactive ask-the-user expert systems with how/why explanations, debug missing or false rules systematically, and isolate hardware faults via minimal conflicts and hitting sets (11.1-11.4).",
    content_markdown: String.raw`## Chapter Overview: Debugging & Consistency-Based Diagnosis

Real rule bases contain bugs, incomplete observations, and silent hardware failures. This module upgrades static deduction into **interactive, self-explaining, fault-diagnosing reasoning** capable of asking targeted operator questions, justifying answers transparently, and pinpointing minimal component failures consistent with live telemetry.

### How the Four Sub-Modules Connect

1. **11.1 Ask-the-User & Query-Driven Inference** adds askable literals, answer caching, ${B}how${B} proof-tree justifications, and ${B}why${B} active-rule chains.
2. **11.2 Knowledge-Level Debugging** systematically isolates faulty rules (false positives) and missing facts/clauses (false negatives) using oracle queries.
3. **11.3 Integrity Constraints, Assumables & Conflict Sets** models normal health hypotheses (${B}ok(c)${B}) and derives minimal contradictory assumption subsets.
4. **11.4 Consistency-Based Diagnosis & Minimal Hitting Sets** converts minimal conflict sets into single-fault and multi-fault diagnoses via Reiter's Hitting Set algorithm.`,
    key_takeaways: [
      "Caching operator answers prevents redundant prompts across shared proof sub-trees.",
      "Algorithmic debugging locates a buggy clause in logarithmic oracle questions along proof depth.",
      "A minimal conflict set proves at least one member component inside that set must be faulty.",
      "Every minimal diagnosis is a minimal hitting set intersecting all minimal conflict sets.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 16 Sub-Modules (8.1 - 11.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // ========================= MODULE 8 =========================
  {
    code: "8.1",
    slug: "ai-8-1-multi-agent-games-game-trees",
    title: "Multi-Agent Games vs. Single-Agent Search & Game Trees",
    summary:
      "Formalize deterministic perfect-information two-player zero-sum games and measure game-tree complexity across Tic-Tac-Toe and Nim.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **competitive board games (Chess, Go, Checkers) and cyber-defense attack-graph simulation**, two agents hold strictly opposite objectives—every legal move by one side reshapes the feasible reply space of an adversary trying to minimize the other side's score.`,
    formulas_markdown: String.raw`### Formal Two-Player Zero-Sum Game Tuple

$$\mathcal{G} = \langle S_0, \; \text{Player}(s), \; \text{Actions}(s), \; \text{Result}(s, a), \; \text{Terminal-Test}(s), \; \text{Utility}(s, p) \rangle$$

- **Zero-Sum Invariant:** $\text{Utility}(s, \text{MAX}) + \text{Utility}(s, \text{MIN}) = 0$ (or constant sum $c$) for every terminal state $s$.
- **Naive Game Tree Size:** $\approx b^m$ terminal leaves ($b$ legal moves per turn, $m$ plies max depth).`,
    content_markdown: String.raw`## Why Adversarial Search Differs From Single-Agent Search

Single-agent search outputs a **static sequence of actions** (a path from $s_0$ to a goal). In a two-player game, the agent does not control every turn: after MAX moves, MIN responds unpredictably to hurt MAX's outcome. Therefore, a solution is **not a path**, but a **conditional strategy (policy)** specifying MAX's best action for *every* possible reply MIN can make!

## Formal Game Definition

A deterministic, perfect-information, turn-taking, zero-sum game specifies:
1. **$S_0$:** Initial board configuration.
2. **$\text{Player}(s)$:** Returns which player moves in state $s$ (${B}MAX${B} or ${B}MIN${B}).
3. **$\text{Actions}(s)$:** Set of legal moves available at state $s$.
4. **$\text{Result}(s, a)$:** Deterministic successor state produced by move $a$.
5. **$\text{Terminal-Test}(s)$:** True when the game has ended (win, loss, or draw).
6. **$\text{Utility}(s, p)$:** Numeric payoff assigned to player $p$ at terminal state $s$ (e.g., $+1$ win, $0$ draw, $-1$ loss).

Note the **zero-sum** property: one player's gain exactly equals the other player's loss, so a single scalar utility from MAX's perspective fully encodes both players' incentives.

## Comparing Game Tree Scales

| Game | Approx. Branching Factor $b$ | Typical Depth $m$ | Rough Leaf Count $b^m$ |
| --- | --- | --- | --- |
| **Tic-Tac-Toe** | $\approx 5$ avg ($9$ start) | $\le 9$ | $\le 9! = 362{,}880$ (19,683 valid states) |
| **Connect-4** | $\le 7$ | $\le 42$ | $\sim 10^{31}$ (4.5 trillion states, solved!) |
| **Chess** | $\approx 35$ | $\approx 80$ | $\sim 10^{123}$ (far exceeds atoms in universe) |
| **Go ($19 \times 19$)** | $\approx 250$ | $\approx 150$ | $\sim 10^{360}$ |

## Worked Example 1: Complete Game Tree for Subtraction Nim (Start = 4 Stones)

Rules: Players MAX and MIN alternate removing **1 or 2 stones** from a pile. The player who takes the **last stone wins** ($+1$ for MAX, $-1$ for MIN).
- Root: ${B}(4, \text{MAX})${B}
  - Take 1 $\to (3, \text{MIN})$
    - Take 1 $\to (2, \text{MAX})$: take 2 wins ($+1$), take 1 $\to (1, \text{MIN})$ (MIN takes 1, $-1$). So MAX picks 2 $\implies$ **$+1$**.
    - Take 2 $\to (1, \text{MAX})$: MAX takes 1 wins $\implies$ **$+1$**.
    - Thus MIN at $(3, \text{MIN})$ gets $+1$ no matter what!
  - Take 2 $\to (2, \text{MIN})$
    - MIN takes 2 $\to$ **$0$ (MIN wins, $-1$)**.
- **Result:** MAX has a **forced winning strategy** by taking exactly **1 stone** (leaving the losing multiple of 3!).

## Worked Example 2: Tic-Tac-Toe Symmetry Reduction

At the empty root board, $9$ legal squares exist. Exploiting rotational and reflectional symmetry collapses $9$ root openings down to just **$3$ unique strategic classes**: **center**, **corner**, and **edge** — shrinking early tree breadth by $3\times$ with zero loss of optimality!

## Practice Problems & Solutions

1. **Problem:** In standard Chess, why is a pure lookup table of all legal positions infeasible?
   - **Solution:** Rough reachable state count exceeds $10^{44}$, astronomically larger than all digital storage built on Earth.
2. **Problem:** In Subtraction Nim allowing $\{1, 2\}$ stones removed, which starting pile sizes are losing positions for the first player?
   - **Solution:** Multiples of $3$ ($0, 3, 6, 9, \dots$), because whatever $k \in \{1,2\}$ the first player removes, the opponent removes $3 - k$ to restore a multiple of $3$.

## Common Pitfalls & Key Takeaways

- **Confusing States with Tree Nodes:** Transpositions (reaching the same board via different move orders) duplicate huge sub-trees unless cached in a **transposition table**.
- **Key Takeaway:** Always separate game *rules* cleanly from search *strategy* so Minimax, Alpha-Beta, or MCTS plug straight into one interface.`,
  },
  {
    code: "8.2",
    slug: "ai-8-2-minimax-algorithm-optimal-paths",
    title: "The Minimax Algorithm & Optimal Decision Paths",
    summary:
      "Compute recursively backed-up equilibrium utilities across MAX and MIN plies, compare optimal vs. suboptimal play, and analyze O(b^m) time and O(bm) space.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **exact endgame tablebases for chess and checkers** plus **automated cyber-incident response planners**, **Minimax** guarantees a provably unbroken lower bound on outcome utility regardless of how cleverly an opponent reacts.`,
    formulas_markdown: String.raw`### Recursive Minimax Value Equation

$$\text{Minimax}(s) = \begin{cases}
\text{Utility}(s, \text{MAX}) & \text{if } \text{Terminal-Test}(s) \\
\displaystyle\max_{a \in \text{Actions}(s)} \text{Minimax}(\text{Result}(s, a)) & \text{if } \text{Player}(s) = \text{MAX} \\
\displaystyle\min_{a \in \text{Actions}(s)} \text{Minimax}(\text{Result}(s, a)) & \text{if } \text{Player}(s) = \text{MIN}
\end{cases}$$

- **Time Complexity:** $O(b^m)$ (visits every leaf in depth-first traversal)
- **Space Complexity:** $O(bm)$ (stores only active DFS path and sibling choices)`,
    content_markdown: String.raw`## Propagating Worst-Case Optimal Play Upward

**Minimax** assumes both players play flawlessly: **MAX** selects the action leading to the highest backed-up value; **MIN** selects the action leading to the lowest backed-up value. Evaluating recursively via DFS computes exact optimal play in linear memory $O(bm)$ yet exponential time $O(b^m)$.

## Pseudocode: Minimax Decision

${F}text
function MINIMAX-DECISION(state):
  return argmax_{a in ACTIONS(state)} MIN-VALUE(RESULT(state, a))

function MAX-VALUE(state):
  if TERMINAL-TEST(state): return UTILITY(state)
  v <- -infinity
  for each a in ACTIONS(state):
    v <- max(v, MIN-VALUE(RESULT(state, a)))
  return v

function MIN-VALUE(state):
  if TERMINAL-TEST(state): return UTILITY(state)
  v <- +infinity
  for each a in ACTIONS(state):
    v <- min(v, MAX-VALUE(RESULT(state, a)))
  return v
${F}

## Complete Worked Depth-3 Game Tree Trace

Tree structure: Root ${B}R${B} (MAX) has two moves ${B}L${B} and ${B}R1${B} (MIN). Each MIN node has two MAX children (${B}A, B${B} under ${B}L${B}; ${B}C, D${B} under ${B}R1${B}), and each MAX node at depth 2 has two terminal leaves:
- Under ${B}L${B} (MIN):
  - ${B}A${B} (MAX): leaves ${B}[3, 7]${B} $\implies \text{MAX}(3, 7) = \mathbf{7}$
  - ${B}B${B} (MAX): leaves ${B}[2, 5]${B} $\implies \text{MAX}(2, 5) = \mathbf{5}$
  - Backed-up value at ${B}L${B} (MIN): $\min(7, 5) = \mathbf{5}$ (MIN picks ${B}B${B}!)
- Under ${B}R1${B} (MIN):
  - ${B}C${B} (MAX): leaves ${B}[1, 9]${B} $\implies \text{MAX}(1, 9) = \mathbf{9}$
  - ${B}D${B} (MAX): leaves ${B}[4, 6]${B} $\implies \text{MAX}(4, 6) = \mathbf{6}$
  - Backed-up value at ${B}R1${B} (MIN): $\min(9, 6) = \mathbf{6}$ (MIN picks ${B}D${B}!)
- Backed-up value at Root ${B}R${B} (MAX): $\max(5, 6) = \mathbf{6}$!

**Optimal Principal Variation (PV):** ${B}R -> R1 -> D -> leaf(6)${B}.
Total leaves evaluated by raw Minimax: **all 8 leaves** ($2^3 = 8$).

## Optimal vs. Suboptimal Opponents

What if MIN makes a blunder (say plays ${B}C${B} instead of ${B}D${B} under ${B}R1${B})? MAX's guaranteed outcome only **improves** (rising from $6$ to $9$). However, Minimax may *miss* traps that exploit a known weak human opponent: if Move X guarantees $+1$ against perfect play and $+1$ against blunders, whereas Move Y gives $0$ against perfect play yet $+10$ against a likely mistake, pure Minimax strictly picks Move X.

## Practice Problems & Solutions

1. **Problem:** A game has branching factor $b = 4$ and fixed depth $m = 5$. How many terminal leaf nodes does raw Minimax inspect?
   - **Solution:** $b^m = 4^5 = 1{,}024$ leaves.
2. **Problem:** Suppose MAX wins in $1$ move (utility $+1$) OR wins in $5$ moves (utility $+1$). Which tie-breaker avoids stalling indefinitely?
   - **Solution:** Subtract a tiny ply penalty (e.g., $\text{Utility} - 0.001 \cdot \text{depth}$), so faster forced wins beat slow wins and slower losses beat quick losses.

## Common Pitfalls & Key Takeaways

- **Storing the Whole Game Tree in RAM:** Keep DFS recursion stack only ($O(bm)$), discarding finished sub-trees immediately.
- **Key Takeaway:** Minimax proves exact optimality under perfect play, establishing the baseline decision target that Alpha-Beta accelerates without changing the answer.`,
  },
  {
    code: "8.3",
    slug: "ai-8-3-alpha-beta-pruning-move-ordering",
    title: "Alpha-Beta Pruning: Cutoffs, Move Ordering & Complexity Gains",
    summary:
      "Track alpha and beta bounds to prune dominated subtrees safely, analyze O(b^(m/2)) best-case move ordering, and trace cutoffs step by step.",
    estimated_minutes: 24,
    real_life_example: String.raw`Every classical **Chess and Checkers engine** (from Stockfish prototypes to embedded tournament programs) pairs **Alpha-Beta Pruning** with iterative deepening and **killer-move ordering**—turning an unreachable 6-ply Minimax search into a blazing 12-ply tactical search within the exact same CPU budget!`,
    formulas_markdown: String.raw`### Alpha-Beta Bound Semantics & Cutoff Condition

- **$\alpha$:** Value of the **best (highest)** choice found so far for **MAX** along the path to the root (initialized $-\infty$).
- **$\beta$:** Value of the **best (lowest)** choice found so far for **MIN** along the path to the root (initialized $+\infty$).
- **Pruning Cutoff Rule:** Stop exploring remaining children of the current node whenever:
$$\beta \le \alpha \quad (\text{or equivalently } v \ge \beta \text{ inside MAX},\; v \le \alpha \text{ inside MIN})$$
- **Complexity Bounds:**
  - Worst-case ordering: $O(b^m)$ (zero pruning)
  - Perfect move ordering: **$O(b^{m/2})$** (doubles reachable depth!)
  - Random ordering: $\approx O(b^{3m/4})$`,
    content_markdown: String.raw`## Skipping Subtrees Without Losing Exactness

Raw Minimax inspects *every* leaf even after proving a branch cannot possibly beat an alternative already discovered. **Alpha-Beta Pruning** passes two running bounds down the DFS recursion:
- **$\alpha$**: highest score MAX is already guaranteed elsewhere.
- **$\beta$**: lowest score MIN is already guaranteed elsewhere.

Whenever the current node guarantees a value worse for the parent than what the parent can already force ($\beta \le \alpha$), **no rational opponent will ever enter this node**, so remaining siblings are pruned safely! The root move chosen is **100% identical** to raw Minimax.

## Pseudocode: Alpha-Beta Search

${F}text
function MAX-VALUE(state, alpha, beta):
  if TERMINAL-TEST(state): return UTILITY(state)
  v <- -infinity
  for each a in ACTIONS(state):
    v <- max(v, MIN-VALUE(RESULT(state, a), alpha, beta))
    if v >= beta: return v            // beta cutoff (MIN parent already has <= beta)
    alpha <- max(alpha, v)
  return v

function MIN-VALUE(state, alpha, beta):
  if TERMINAL-TEST(state): return UTILITY(state)
  v <- +infinity
  for each a in ACTIONS(state):
    v <- min(v, MAX-VALUE(RESULT(state, a), alpha, beta))
    if v <= alpha: return v           // alpha cutoff (MAX parent already has >= alpha)
    beta <- min(beta, v)
  return v
${F}

## Complete Step-by-Step Alpha-Beta Trace

Root ${B}R${B} (MAX) with 3 MIN children ${B}B, C, D${B} (each holding 3 terminal leaves):
- ${B}B${B}: ${B}[3, 12, 8]${B}
- ${B}C${B}: ${B}[2, 4, 6]${B}
- ${B}D${B}: ${B}[14, 5, 2]${B}

1. Call ${B}MAX(R, alpha=-inf, beta=+inf)${B}.
2. Enter ${B}MIN(B, -inf, +inf)${B}:
   - Leaf ${B}3${B}: $v = 3$, $\beta = 3$.
   - Leaf ${B}12${B}: $v = 3$, $\beta = 3$.
   - Leaf ${B}8${B}: $v = 3$, $\beta = 3$.
   - Returns **3** to ${B}R${B}. At ${B}R${B}: $v = 3$, **$\alpha$ updates to $3$**!
3. Enter ${B}MIN(C, alpha=3, beta=+inf)${B}:
   - Leaf ${B}2${B}: $v = 2$. Check **$v \le \alpha$**: $2 \le 3$ **TRUE $\implies$ PRUNE ${B}4${B} and ${B}6${B}!**
   - Returns **2** to ${B}R${B}. ${B}R${B} keeps $v = 3, \alpha = 3$.
4. Enter ${B}MIN(D, alpha=3, beta=+inf)${B}:
   - Leaf ${B}14${B}: $v = 14$, $\beta = 14$ ($14 > 3$, keep going).
   - Leaf ${B}5${B}: $v = 5$, $\beta = 5$ ($5 > 3$, keep going).
   - Leaf ${B}2${B}: $v = 2$. Returns **2** to ${B}R${B}.
5. Root ${B}R${B} picks **${B}B${B} with value $3$**. Evaluated **7 leaves instead of 9** (2 leaves pruned!).

Now reorder ${B}C${B}'s leaves as ${B}[6, 4, 2]${B}: zero pruning occurs inside ${B}C${B}! **Move ordering drives pruning efficiency.**

## Move Ordering & Killer-Move Heuristic

To approach the ideal $O(b^{m/2})$ bound:
- **Iterative Deepening Ordering:** Search depth $d-1$ first and explore the Principal Variation (PV) move *first* at depth $d$.
- **Killer-Move Heuristic:** Record non-capture moves that caused immediate $\alpha/\beta$ cutoffs at depth $k$ and try them first in sibling positions at the same depth!
- **Captures / Threats First (MVV-LVA):** Evaluate high-value forcing captures before quiet positional moves.

## Practice Problems & Solutions

1. **Problem:** With $b = 16$ and a budget of $4{,}096$ leaf evaluations, how deep can Minimax vs. perfect Alpha-Beta search?
   - **Solution:** Minimax: $16^m = 4{,}096 \implies m = 3$ plies. Perfect Alpha-Beta: $16^{m/2} = 4{,}096 \implies m/2 = 3 \implies m = \mathbf{6}$ **plies** (exact depth doubling!).
2. **Problem:** Why must the cutoff check be ${B}v <= alpha${B} (non-strict) rather than ${B}v < alpha${B}?
   - **Solution:** Even tying $\alpha$ cannot strictly *improve* the MAX parent's choice; returning immediately safely preserves the exact minimax value while pruning more leaves.

## Common Pitfalls & Key Takeaways

- **Storing Exact Values From Cutoffs in Transposition Tables:** A pruned node returns only an *upper or lower bound* (${B}FLAG_LOWER${B}/${B}FLAG_UPPER${B}), never necessarily the exact value.
- **Key Takeaway:** Alpha-Beta plus strong move ordering is the single largest exact speedup in classical game-playing AI.`,
  },
  {
    code: "8.4",
    slug: "ai-8-4-depth-limited-eval-horizon-effects",
    title: "Depth-Limited Search, Evaluation Functions & Horizon Effects",
    summary:
      "Score non-terminal boards with weighted linear heuristics, mitigate horizon blunders via quiescence search, handle dice via Expectiminimax, and run UCT-based MCTS.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **Go and modern game AI (like AlphaGo/AlphaZero)**, hand-crafted static evaluations struggle to capture subtle board shapes—so **Monte Carlo Tree Search (MCTS)** paired with learned value priors replaces rigid fixed-depth cutoffs with smart adaptive sampling.`,
    formulas_markdown: String.raw`### Evaluation, Expectiminimax & UCT Formulas

- **Weighted Linear Evaluation:** $\text{Eval}(s) = \sum_{i=1}^k w_i\,f_i(s)$ (must preserve terminal utility ordering!)
- **Expectiminimax (Chance Node):**
$$\text{Value}(s) = \sum_{r \in \text{Outcomes}(s)} P(r)\,\text{Value}(\text{Result}(s, r))$$
- **MCTS UCT Selection Criterion** ($w_i$ wins, $n_i$ visits, $N$ parent visits, $c = \sqrt{2}$ default):
$$\text{UCT}(i) = \frac{w_i}{n_i} + c\sqrt{\frac{\ln N}{n_i}}$$`,
    content_markdown: String.raw`## Real-Time Limits: Cutting Off Search Early

A tournament clock allows only milliseconds to seconds per move—making full search to terminal leaves impossible. Real-time engines replace ${B}TERMINAL-TEST(s)${B} with a ${B}CUTOFF-TEST(s, depth)${B} and evaluate frontier positions with a heuristic **evaluation function** $\text{Eval}(s)$.

### Quiescence Search & The Horizon Effect

Cutting off strictly at fixed depth $d$ creates severe **horizon blunders**: if depth $d$ lands right after White captures a pawn, White looks $+1$ ahead—missing that Black recaptures White's *queen* on ply $d + 1$!
- **Quiescence Search:** Refuse to evaluate noisy tactical positions (mid-capture, checks); extend search selectively across forcing moves until the board becomes **quiet**!
- **Horizon Effect:** An unavoidable disaster (e.g., losing a rook) gets pushed past depth $d$ by burning pointless delaying checks—making a worse overall line look artificially safe.

## Stochastic Games: Expectiminimax

Dice games (Backgammon) or random card draws inject **CHANCE** layers between MAX and MIN plies. **Expectiminimax** averages outcomes weighted by exact transition probabilities $P(r)$:
- Notice a subtle hazard: **positive affine rescaling only!** Multiplying utility by $2$ preserves optimal play, whereas squaring utility distorts chance averages!
- Alpha-Beta pruning cannot trivially discard chance siblings unless strict utility bounds $[U_{\min}, U_{\max}]$ are known beforehand.

## Monte Carlo Tree Search (MCTS)

When branching factors explode (e.g., Go, $b \approx 250$), **MCTS** avoids uniform fixed-depth trees by iteratively executing four phases inside its time budget:

1. **Selection:** Walk from root down expanded nodes picking the child maximizing **UCT** ($\text{Exploitation} + \text{Exploration}$).
2. **Expansion:** Add one unvisited legal child node to the tree.
3. **Simulation (Rollout):** Play out randomly (or via fast policy) from the new node to a terminal outcome $z \in \{0, 1\}$.
4. **Backpropagation:** Update $n_i \leftarrow n_i + 1$ and $w_i \leftarrow w_i + z$ back up to the root.

### Worked Numerical Example: UCT Node Selection

Parent node has $N = 100$ visits, constant $c = 1.4$:
- Child A: $w_A = 45, n_A = 60$ $\implies \text{UCT}_A = \frac{45}{60} + 1.4\sqrt{\frac{\ln 100}{60}} = 0.750 + 1.4(0.277) = \mathbf{1.138}$.
- Child B: $w_B = 7, n_B = 10$ $\implies \text{UCT}_B = \frac{7}{10} + 1.4\sqrt{\frac{\ln 100}{10}} = 0.700 + 1.4(0.679) = \mathbf{1.651}$!

Even though Child A currently boasts a higher win rate ($75\%$ vs. $70\%$), **MCTS picks Child B** because its uncertainty term is much larger (fewer visits).

## Practice Problems & Solutions

1. **Problem:** What happens in MCTS if exploration constant $c = 0$?
   - **Solution:** Selection becomes pure greedy win-rate exploitation—one lucky early simulation locks the tree onto a suboptimal move forever.
2. **Problem:** Why must an evaluation function $\text{Eval}(s)$ take microseconds per call?
   - **Solution:** At depth $8$ with $b = 10$, millions of frontier calls execute per move; an overly complex evaluator cuts reachable depth drastically.

## Common Pitfalls & Key Takeaways

- **Evaluating Non-Quiet Boards:** Never truncate Alpha-Beta inside an active capture exchange; always layer quiescence extensions.
- **Key Takeaway:** Combine quiescence + linear features for tactical games (Chess/Connect-4); choose MCTS/UCT when branching factor or complex evaluation defies hand-crafted heuristics.`,
  },

  // ========================= MODULE 9 =========================
  {
    code: "9.1",
    slug: "ai-9-1-payoff-matrices-dominant-strategies",
    title: "Normal-Form Payoff Matrices & Dominant Strategies",
    summary:
      "Construct strategic normal-form bimatrices, identify strictly and weakly dominant strategies, and run Iterated Elimination of Strictly Dominated Strategies (IESDS).",
    estimated_minutes: 22,
    real_life_example: String.raw`In **cloud-provider pricing wars, network bandwidth contention (TCP backoff vs. aggressive streaming), and ad-auction bidding**, **normal-form payoff tables** predict competitive incentives before deploying pricing or protocol rules into production.`,
    formulas_markdown: String.raw`### Dominance Definitions (Player $i$, opponent profile $s_{-i}$)

- **Strict Dominance:** $s_i$ strictly dominates $s_i'$ iff:
$$u_i(s_i, s_{-i}) > u_i(s_i', s_{-i}) \quad \forall s_{-i} \in A_{-i}$$
- **Weak Dominance:** $u_i(s_i, s_{-i}) \ge u_i(s_i', s_{-i})$ for all $s_{-i}$, with strict $>$ for at least one $s_{-i}$.
- **IESDS Invariant:** Removing strictly dominated strategies iteratively preserves *every* Nash equilibrium (elimination order does not change the surviving set!).`,
    content_markdown: String.raw`## Simultaneous Strategic Games (Normal Form)

A finite **normal-form game** specifies:
- Set of players $N = \{1, 2, \dots, n\}$.
- Finite pure action sets $A_i$ for each player.
- Payoff (utility) functions $u_i(a_1, \dots, a_n) \in \mathbb{R}$.

For 2 players, we write a **bimatrix** where each cell contains ${B}(Row Payoff, Column Payoff)${B}.

## Three Canonical 2x2 Games

### 1. Prisoner's Dilemma (Social Conflict)
| Player 1 \ Player 2 | Cooperate ($C$) | Defect ($D$) |
| --- | --- | --- |
| **Cooperate ($C$)** | $(-1, -1)$ | $(-5, 0)$ |
| **Defect ($D$)** | $(0, -5)$ | $(-3, -3)$ |

Check Player 1: against $C$, $0 > -1$ ($D$ wins); against $D$, $-3 > -5$ ($D$ wins). So **$D$ strictly dominates $C$** for *both* players, yielding rational outcome $(D, D) = (-3, -3)$ even though $(C, C) = (-1, -1)$ is better for both!

### 2. Stag Hunt (Coordination / Trust)
| Player 1 \ Player 2 | Stag ($S$) | Hare ($H$) |
| --- | --- | --- |
| **Stag ($S$)** | $(4, 4)$ | $(0, 3)$ |
| **Hare ($H$)** | $(3, 0)$ | $(2, 2)$ |

No dominant strategy exists! $(S, S)$ is **payoff-dominant** (mutual trust yields $4$), while $(H, H)$ is **risk-dominant** (guaranteed at least $2$ regardless of partner!).

### 3. Battle of the Sexes (Asymmetric Coordination)
| Player 1 \ Player 2 | Opera ($O$) | Football ($F$) |
| --- | --- | --- |
| **Opera ($O$)** | $(3, 2)$ | $(0, 0)$ |
| **Football ($F$)** | $(0, 0)$ | $(2, 3)$ |

Both prefer coordinating over missing each other, yet disagree on *which* venue to attend.

## Worked Trace: Iterated Elimination of Strictly Dominated Strategies (IESDS)

| P1 \ P2 | $L$ | $M$ | $R$ |
| --- | --- | --- | --- |
| **$T$** | $(3, 1)$ | $(2, 0)$ | $(1, 2)$ |
| **$B$** | $(2, 3)$ | $(1, 2)$ | $(0, 1)$ |

1. **Round 1 (Check P1):** Against $L$: $3 > 2$; against $M$: $2 > 1$; against $R$: $1 > 0$. Strategy **$B$ is strictly dominated by $T$** $\implies$ delete row $B$!
2. **Round 2 (Check P2 on surviving row $T$):** Payoffs to P2 are $L: 1$, $M: 0$, $R: 2$. Both **$L$ and $M$ are strictly dominated by $R$** $\implies$ delete columns $L$ and $M$!
3. **Surviving Unique Solution:** **$(T, R)$ with payoffs $(1, 2)$!** Notice before deleting $B$, $R$ did *not* dominate $L$ (since at row $B$, $L$ gave $3 > 1$)!

## Practice Problems & Solutions

1. **Problem:** Does deletion order affect the final surviving set under **strict** dominance vs. **weak** dominance?
   - **Solution:** Strict dominance elimination is strictly **order-independent**; weak dominance elimination **can depend on deletion order** and may discard valid Nash equilibria!
2. **Problem:** Why do real software teams avoid pricing wars resembling the Prisoner's Dilemma?
   - **Solution:** Repeated interactions, transparent contracts, and product differentiation change payoffs away from one-shot defection dominance.

## Common Pitfalls & Key Takeaways

- **Forgetting to Compare Only Within the Same Player:** Never compare Row payoff to Column payoff; always check player $i$'s own payoffs holding opponent choices fixed.
- **Key Takeaway:** Always apply IESDS first to shrink payoff matrices before searching for Nash equilibria.`,
  },
  {
    code: "9.2",
    slug: "ai-9-2-pure-nash-pareto-optimality",
    title: "Pure-Strategy Nash Equilibrium & Pareto Optimality",
    summary:
      "Locate all pure-strategy Nash equilibria via best-response underlining and contrast individual Nash stability against collective Pareto efficiency.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **traffic routing (Braess's Paradox)**, adding an express shortcut road can make *every single driver's commute slower*: drivers settle into a stable **Nash equilibrium** where no individual can gain by switching routes, yet the collective outcome is **Pareto inferior** to closing the shortcut!`,
    formulas_markdown: String.raw`### Formal Equilibrium & Efficiency Definitions

- **Pure-Strategy Nash Equilibrium ($s^*$):**
$$u_i(s_i^*, s_{-i}^*) \ge u_i(s_i, s_{-i}^*) \quad \forall i \in N,\;\; \forall s_i \in A_i$$
- **Best-Response Correspondence:** $BR_i(s_{-i}) = \arg\max_{s_i \in A_i} u_i(s_i, s_{-i})$
- **Pareto Dominance:** Profile $s$ Pareto-dominates $s'$ iff $u_i(s) \ge u_i(s')$ for all $i$ AND strictly $u_j(s) > u_j(s')$ for at least one $j$.
- **Pareto Optimal:** No alternative profile Pareto-dominates $s$.`,
    content_markdown: String.raw`## Stability vs. Efficiency: Two Distinct Concepts

A **Nash Equilibrium (NE)** captures **individual stability**: assuming all other players stick to their choices, *no single player* regrets their move or gains by unilaterally deviating.

**Pareto Optimality** captures **collective efficiency**: no alternative outcome exists that makes at least one player strictly better off *without harming anyone else*.

Crucially, **Nash stability does NOT imply Pareto optimality**!

## Cell-by-Cell Best-Response Underlining Method

To find *every* pure-strategy Nash equilibrium in a bimatrix:
1. For each **column** (fix P2's move), find P1's maximum payoff(s) and mark them with ${B}*${B}.
2. For each **row** (fix P1's move), find P2's maximum payoff(s) and mark them with ${B}*${B}.
3. Every cell where **BOTH payoffs carry ${B}*${B}** is a **pure-strategy Nash equilibrium**!

## Worked Trace 1: Finding All Pure NE & Pareto Set

Consider a symmetric $3 \times 3$ coordination/conflict game:

| P1 \ P2 | $A$ | $B$ | $C$ |
| --- | --- | --- | --- |
| **$A$** | $(4*, 4*)$ | $(0, 3)$ | $(2, 1)$ |
| **$B$** | $(3, 0)$ | $(2*, 2*)$ | $(1, 1)$ |
| **$C$** | $(1, 2)$ | $(1, 1)$ | $(5*, 5*)$ |

Check columns for P1 best responses:
- Col $A$: max(4, 3, 1) = $4 \implies$ ${B}(A, A)${B} P1 marked ${B}*${B}.
- Col $B$: max(0, 2, 1) = $2 \implies$ ${B}(B, B)${B} P1 marked ${B}*${B}.
- Col $C$: max(2, 1, 5) = $5 \implies$ ${B}(C, C)${B} P1 marked ${B}*${B}.

By symmetry, P2 marks the diagonal identically.
- **Pure Nash Equilibria (3):** $(A,A) = (4,4)$, $(B,B) = (2,2)$, and $(C,C) = (5,5)$.
- **Pareto Optimal Outcomes (1):** **only $(C,C) = (5,5)$**! Both $(A,A)$ and $(B,B)$ are strictly Pareto-dominated by $(C,C)$—yet if both players distrust each other, they can still get stuck inside $(B,B)$!

## Worked Trace 2: Zero Pure NE (Matching Pennies)

| P1 \ P2 | Heads | Tails |
| --- | --- | --- |
| **Heads** | $(+1*, -1)$ | $(-1, +1*)$ |
| **Tails** | $(-1, +1*)$ | $(+1*, -1)$ |

Zero cells carry two stars! **Matching Pennies has NO pure-strategy Nash equilibrium** — motivating randomized mixed strategies in Sub-Module 9.3.

## Practice Problems & Solutions

1. **Problem:** In the Prisoner's Dilemma: $(C,C)=(-1,-1)$, $(C,D)=(-5,0)$, $(D,C)=(0,-5)$, $(D,D)=(-3,-3)$. List all Pareto-optimal outcomes.
   - **Solution:** **$(C,C)$, $(C,D)$, and $(D,C)$** are all Pareto optimal (improving one player from any of these hurts the other!). Only the Nash equilibrium $(D,D)$ is Pareto *inefficient*!
2. **Problem:** Can a game have a strict dominant strategy equilibrium that is not unique?
   - **Solution:** No! If every player has a unique *strictly* dominant strategy, that combination is the unique Nash equilibrium.

## Common Pitfalls & Key Takeaways

- **Assuming "Best Total Sum" = Only Pareto Optimal:** Outcome $(0, -5)$ is Pareto optimal too because shifting to $(-1, -1)$ hurts P1 from $0$ down to $-1$!
- **Key Takeaway:** Always compute best responses systematically; Nash checks *unilateral deviation*, while Pareto checks *joint improvement*.`,
  },
  {
    code: "9.3",
    slug: "ai-9-3-mixed-nash-expected-payoffs",
    title: "Mixed-Strategy Nash Equilibrium & Expected Payoffs",
    summary:
      "Compute randomized equilibrium distributions using the indifference principle and Nash's Existence Theorem with complete derivations for Matching Pennies and Battle of the Sexes.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **cyber-defense honey-token placement, sports penalty kicks, and random airport security screening**, playing any predictable pure strategy guarantees exploitation by an observant adversary—**mixed-strategy equilibria** eliminate predictability by keeping the opponent indifferent.`,
    formulas_markdown: String.raw`### Mixed Strategy & Indifference Principle

- **Mixed Strategy:** Probability vector $\sigma_i \in \Delta(A_i)$ ($\sigma_i(a) \ge 0$, $\sum_a \sigma_i(a) = 1$).
- **Expected Utility:** $u_i(\sigma_i, \sigma_{-i}) = \sum_{a \in A} u_i(a) \prod_j \sigma_j(a_j)$.
- **Nash's Existence Theorem (1950):** Every finite game (finite players, finite action sets) has **at least one** Nash equilibrium in mixed strategies.
- **Indifference Principle:** In any mixed NE where player $i$ plays actions $a, b$ with positive probability:
$$u_i(a, \sigma_{-i}^*) = u_i(b, \sigma_{-i}^*)$$`,
    content_markdown: String.raw`## Why Randomizing Stabilizes Competitive Games

When a game has no pure-strategy Nash equilibrium (like Matching Pennies or Rock-Paper-Scissors), deterministic plans leak exploitable patterns. A **mixed strategy** assigns probabilities across pure actions so the player samples randomly each round.

Notice the counter-intuitive **Indifference Principle**: **Player 1 chooses her mixing probability $p$ to make *Player 2* indifferent** between Player 2's pure strategies (not to equalize Player 1's own payoffs!). Why? If Player 2 strictly preferred one column, Player 2 would switch $100\%$ to that column—immediately destroying the mixed balance!

## Worked Derivation 1: Matching Pennies

Payoffs: ${B}(H,H): (+1,-1)${B}, ${B}(H,T): (-1,+1)${B}, ${B}(T,H): (-1,+1)${B}, ${B}(T,T): (+1,-1)${B}.
Let P1 play Heads with probability $p$ (Tails $1-p$), and P2 play Heads with probability $q$ (Tails $1-q$).

1. **Find $q$ (make P1 indifferent between $H$ and $T$):**
   $$E[u_1(H, q)] = 1(q) + (-1)(1 - q) = 2q - 1$$
   $$E[u_1(T, q)] = (-1)(q) + 1(1 - q) = 1 - 2q$$
   Set equal: $2q - 1 = 1 - 2q \implies 4q = 2 \implies \mathbf{q = 0.5}$.
2. **Find $p$ (make P2 indifferent between $H$ and $T$):**
   $$E[u_2(p, H)] = (-1)p + 1(1 - p) = 1 - 2p$$
   $$E[u_2(p, T)] = 1(p) + (-1)(1 - p) = 2p - 1$$
   Set equal: $1 - 2p = 2p - 1 \implies \mathbf{p = 0.5}$.
3. **Expected Payoff:** Both earn $E[u_1] = E[u_2] = \mathbf{0.0}$.

## Worked Derivation 2: Battle of the Sexes (3rd Equilibrium!)

Payoffs: ${B}(O,O): (3,2)${B}, ${B}(O,F): (0,0)${B}, ${B}(F,O): (0,0)${B}, ${B}(F,F): (2,3)${B}.
Pure equilibria already exist: ${B}(O,O)${B} and ${B}(F,F)${B}. Now find the **hidden mixed equilibrium** where P1 plays Opera with prob $p$ and P2 plays Opera with prob $q$:

1. **Make P1 indifferent between Opera ($O$) and Football ($F$):**
   $$3q + 0(1-q) = 0(q) + 2(1-q) \implies 3q = 2 - 2q \implies 5q = 2 \implies \mathbf{q = 0.4}$$
2. **Make P2 indifferent between Opera ($O$) and Football ($F$):**
   $$2p + 0(1-p) = 0(p) + 3(1-p) \implies 2p = 3 - 3p \implies 5p = 3 \implies \mathbf{p = 0.6}$$
3. **Expected Payoffs at Mixed NE $(p=0.6, q=0.4)$:**
   - $E[u_1] = 3(0.4) = \mathbf{1.2}$
   - $E[u_2] = 2(0.6) = \mathbf{1.2}$
   - Probability they *fail to coordinate* $= 0.6(0.6) + 0.4(0.4) = \mathbf{52\%}$! Notice how coordination failure drops expected utility below *either* pure equilibrium!

## Practice Problems & Solutions

1. **Problem:** In an asymmetric Matching Pennies where ${B}(H,H)${B} gives P1 $+3$ and P2 $-3$ (other cells unchanged: ${B}-1,+1${B} / ${B}+1,-1${B}), solve P2's mixing probability $q$ that makes P1 indifferent.
   - **Solution:** $3q - (1 - q) = -q + (1 - q) \implies 4q - 1 = 1 - 2q \implies 6q = 2 \implies q = 1/3$ (P2 plays Heads less often to counter P1's juicy $+3$ payoff!).
2. **Problem:** What happens if solving the indifference equation gives $p = 1.4$ (outside $[0, 1]$)?
   - **Solution:** No interior mixed equilibrium exists using those two actions—check pure equilibria or dominated actions instead.

## Common Pitfalls & Key Takeaways

- **Mixing Up $p$ and $q$:** Always double-check that *P2's probabilities ($q$)* enter *P1's indifference equation*!
- **Key Takeaway:** Finite games always admit a Nash equilibrium once randomized mixed strategies are allowed.`,
  },
  {
    code: "9.4",
    slug: "ai-9-4-coordination-mechanism-design-repeated",
    title: "Extensive-Form Games, Subgame Perfection & Mechanism Design",
    summary:
      "Solve sequential games by backward induction, eliminate non-credible threats via Subgame Perfect Equilibrium, analyze repeated cooperation, and prove Vickrey auction truthfulness.",
    estimated_minutes: 23,
    real_life_example: String.raw`Modern **online ad exchanges, cloud spot-instance markets, and spectrum auctions** apply **mechanism design (Vickrey / VCG auctions)** so self-interested bidders maximize personal profit strictly by bidding their **true private value**—eliminating wasteful strategic bluffing!`,
    formulas_markdown: String.raw`### Repeated Payoffs & Second-Price (Vickrey) Auction

- **Discounted Repeated Game Utility** (discount factor $\delta \in (0, 1)$):
$$U = \sum_{t=0}^{\infty} \delta^t u_t$$
- **Grim-Trigger Cooperation Condition (Prisoner's Dilemma with Temptation $T$, Reward $R$, Punishment $P$):**
$$\frac{R}{1 - \delta} \ge T + \frac{\delta P}{1 - \delta} \;\iff\; \delta \ge \frac{T - R}{T - P}$$
- **Vickrey (2nd-Price Sealed-Bid) Utility** for winner $i$ with valuation $v_i$, bid $b_i$, highest rival bid $p = \max_{j \ne i} b_j$:
$$u_i = \begin{cases} v_i - p & \text{if } b_i > p \\ 0 & \text{if } b_i < p \end{cases}$$`,
    content_markdown: String.raw`## Sequential Games & Non-Credible Threats

Normal-form matrices hide *turn timing*. **Extensive-form games** represent sequential decisions as trees where players observe previous choices before moving.

A classic Nash equilibrium can include **non-credible threats**: e.g., an incumbent monopolist threatens "if you enter, I will cut prices and lose money!"—if the entrant stays out, that threat is never tested, so ${B}(Stay Out, Fight)${B} is formally a Nash equilibrium.

**Backward Induction** solves from terminal leaves upward to isolate **Subgame Perfect Equilibria (SPE)**: every player's strategy must remain optimal inside *every* reachable subgame! Once the entrant actually enters, the incumbent prefers accepting competition (profit $+2$) over fighting (profit $-1$), proving ${B}(Enter, Accommodate)${B} is the unique SPE.

## Ultimatum & Centipede Games

- **Ultimatum Game:** Proposer splits $100$ units as $(100 - x, x)$; Responder accepts (both keep share) or rejects (both get $0$). Under strict self-interest, backward induction predicts Responder accepts even $x = 1$ (since $1 > 0$), so Proposer offers $(99, 1)$! Real experiments show offers below $30$ are often rejected to punish unfairness.
- **Centipede Game:** Two players alternate choosing *Take* (larger immediate share, ends game) or *Pass* (doubles total pot). Backward induction unwinds from the final node straight back to **Take at round 1**.

## Repeated Games: Sustaining Cooperation

In a **finitely repeated** Prisoner's Dilemma with known horizon $K$, backward induction forces defection at round $K$, unwinding back to round $1$. In **infinitely repeated** games (or random stopping probability $1 - \delta$), **Grim Trigger** (cooperate until opponent defects, then defect forever) and **Tit-for-Tat** (mirror opponent's previous move) sustain mutual cooperation whenever players value the future sufficiently!

### Worked Calculation: Grim Trigger Threshold

Prisoner's Dilemma payoffs: $T = 5$ (exploit), $R = 3$ (mutual coop), $P = 1$ (mutual defect), $S = 0$ (sucker).
$$\delta \ge \frac{T - R}{T - P} = \frac{5 - 3}{5 - 1} = \frac{2}{4} = \mathbf{0.50}.$$
Whenever future continuation factor $\delta \ge 0.50$, cooperating forever earns $\frac{3}{1-0.5} = 6$, matching or beating the one-shot temptation $5 + \frac{0.5(1)}{0.5} = 6$!

## Mechanism Design: Vickrey Second-Price Auction

Standard game theory asks: *"given rules, what do agents do?"* **Mechanism design** reverses the question: *"how do we design rules so self-interested agents achieve a socially desired outcome?"*

In a **Vickrey (second-price sealed-bid) auction**, the highest bidder wins and pays the **second-highest bid** $p = \max_{j \ne i} b_j$.
**Proof that bidding truthfully ($b_i = v_i$) is weakly dominant:**
- **Overbidding ($b_i > v_i$):** Changes outcome only when $v_i < p < b_i$, forcing you to win and pay *more* than your value ($v_i - p < 0$). Worse!
- **Underbidding ($b_i < v_i$):** Changes outcome only when $b_i < p < v_i$, causing you to *lose* a profitable item ($0$ instead of $v_i - p > 0$). Worse!
- Therefore **$b_i = v_i$ dominates every untruthful bid** regardless of rival strategies!

## Practice Problems & Solutions

1. **Problem:** Why is Tit-for-Tat vulnerable to a single noisy mistake compared to Generous Tit-for-Tat?
   - **Solution:** One accidental defection locks pure Tit-for-Tat players into alternating retaliation cycles ${B}(D,C), (C,D), ...${B} indefinitely; forgiving occasionally restores mutual cooperation.
2. **Problem:** If your true value is $v = 80$ and rival bids are $60$ and $72$, what do you pay by bidding truthfully in a Vickrey auction, and what is your utility?
   - **Solution:** You win ($80 > 72$), pay the second-highest bid **$72$**, and gain utility $80 - 72 = \mathbf{+8}$.

## Common Pitfalls & Key Takeaways

- **Confusing Second-Price Truthfulness with First-Price Auctions:** In a first-price auction, truthful bidding yields zero surplus ($v_i - v_i = 0$); bidders shade bids downward!
- **Key Takeaway:** Backward induction enforces credible dynamic plans, repeated games unlock cooperation, and Vickrey rules turn self-interest into honest revelation.`,
  },

  // ========================= MODULE 10 =========================
  {
    code: "10.1",
    slug: "ai-10-1-knowledge-based-agents-semantics",
    title: "Knowledge-Based Agents, Syntax & Propositional Semantics",
    summary:
      "Separate declarative TELL/ASK interfaces from inference engines and formalize models, validity, satisfiability, entailment, soundness, and completeness.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **hardware circuit verification, legal compliance policy checkers, and automated firewall rule auditors**, declarative propositional models verify invariants exhaustively ("can port 22 ever be reachable while isolated?") without risking overlooked ${B}if/else${B} code branches.`,
    formulas_markdown: String.raw`### Core Logical Relations

- **Entailment (Semantic):** $KB \models \alpha$ iff **every** model $m$ making $KB$ true also makes $\alpha$ true ($M(KB) \subseteq M(\alpha)$).
- **Soundness of Inference $\vdash_i$:** $KB \vdash_i \alpha \implies KB \models \alpha$ (never invents false conclusions!).
- **Completeness of Inference $\vdash_i$:** $KB \models \alpha \implies KB \vdash_i \alpha$ (proves every entailed fact!).
- **Key Equivalents:**
  - Implication: $p \to q \equiv \neg p \lor q$
  - Contrapositive: $p \to q \equiv \neg q \to \neg p$
  - De Morgan: $\neg(p \land q) \equiv \neg p \lor \neg q$, $\quad \neg(p \lor q) \equiv \neg p \land \neg q$`,
    content_markdown: String.raw`## The TELL / ASK Knowledge-Based Agent

A **knowledge-based agent** maintains an explicit **Knowledge Base (KB)** of logical sentences encoding background domain facts and newly sensed observations:
1. ${B}TELL(KB, MAKE-PERCEPT-SENTENCE(percept, t))${B}
2. ${B}action <- ASK(KB, MAKE-ACTION-QUERY(t))${B}
3. ${B}TELL(KB, MAKE-ACTION-SENTENCE(action, t))${B}

This architecture lets developers update rules declaratively without rewriting the inference algorithm.

## Syntax, Semantics & Model Theory

- **Syntax:** Well-formed formulas built from atomic propositions ($p, q, r$) and connectives ($\neg, \land, \lor, \to, \leftrightarrow$).
- **Interpretation (Model) $m$:** A truth assignment mapping every atomic symbol to ${B}true${B} or ${B}false${B}. With $n$ symbols, exactly $2^n$ models exist.
- **Validity (Tautology):** True in **all** $2^n$ models (e.g., $p \lor \neg p$).
- **Satisfiability:** True in **at least one** model (e.g., $p \land q$).
- **Unsatisfiability (Contradiction):** True in **zero** models (e.g., $p \land \neg p$).

Notice the fundamental equivalence:
$$KB \models \alpha \iff (KB \to \alpha) \text{ is valid} \iff (KB \land \neg \alpha) \text{ is unsatisfiable!}$$

## Worked Trace: Truth-Table Entailment Check

Let $KB = \{ p \to q,\; p \}$. Check whether $KB \models q$ and whether $KB \models (q \to r)$:

| $p$ | $q$ | $r$ | $p \to q$ | $KB$ True? | $q$ | $q \to r$ |
| --- | --- | --- | --- | --- | --- | --- |
| T | T | T | T | **YES** | T | T |
| T | T | F | T | **YES** | T | **F** |
| T | F | * | F | NO | F | T |
| F | * | * | T | NO | * | * |

- Across **every** model where $KB$ is true (rows 1 & 2), $q$ is **true** $\implies$ **$KB \models q$ holds!**
- In row 2, $KB$ is true yet $q \to r$ is **false** $\implies$ **$KB \not\models (q \to r)$** (counterexample model found!).

## Soundness vs. Completeness

Think of inference as fishing for truth inside the ocean of sentences entailed by $KB$:
- **Soundness:** Every fish you catch genuinely belongs in the entailed set (no hallucinations!).
- **Completeness:** You eventually catch *every* fish in the entailed set (nothing missed!).
- **Decidability:** Propositional entailment is **decidable** (finite $2^n$ models), though general checking is **co-NP-complete** in the worst case.

## Practice Problems & Solutions

1. **Problem:** Prove $p \to q \equiv \neg p \lor q$ using truth assignments.
   - **Solution:** Both expressions evaluate to ${B}false${B} *solely* when $p = T, q = F$, and ${B}true${B} on all other three rows $(T,T), (F,T), (F,F)$.
2. **Problem:** Is an inference algorithm that always replies "NO" sound or complete?
   - **Solution:** It is vacuously **sound** (never derives a falsehood), yet wildly **incomplete** (misses every true entailment!).

## Common Pitfalls & Key Takeaways

- **Confusing Material Implication with Causation:** In logic, ${B}false -> anything${B} is always **true**, regardless of whether the two statements relate physically.
- **Key Takeaway:** Entailment checks all models mathematically; practical AI builds sound, complete syntactic procedures that avoid enumerating all $2^n$ truth-table rows.`,
  },
  {
    code: "10.2",
    slug: "ai-10-2-definite-clauses-horn-kbs",
    title: "Propositional Definite Clauses & Horn Knowledge Bases",
    summary:
      "Express rule-based expert domains using definite clauses (atomic facts and single-head implications) and compare Horn clauses against general propositional logic.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **industrial electrical wiring diagnostics, clinical triage protocols, and business-rule engines**, **definite-clause knowledge bases** model thousands of physical dependencies transparently while guaranteeing blazing **$O(|KB|)$ linear-time inference**.`,
    formulas_markdown: String.raw`### Clause Classification Hierarchy

- **Definite Clause:** Disjunction with **EXACTLY ONE** positive literal:
$$h \lor \neg b_1 \lor \dots \lor \neg b_k \;\equiv\; h \leftarrow b_1 \land \dots \land b_k$$
  - Atomic fact ($k = 0$): $h$ (unconditionally true)
  - Rule ($k \ge 1$): head $h$ implied by positive body atoms $b_1, \dots, b_k$
- **Goal / Integrity Constraint:** Zero positive literals ($\bot \leftarrow b_1 \land \dots \land b_k$)
- **Horn Clause:** Disjunction with **AT MOST ONE** positive literal (definite clauses $\cup$ goal clauses).`,
    content_markdown: String.raw`## Trading Expressiveness for Linear Speed

General propositional SAT solving is NP-complete, requiring exponential time in the worst case. Restricting rules to **propositional definite clauses** eliminates disjunctions inside rule heads ("either $A$ or $B$ is true")—and immediately drops entailment complexity from exponential down to **linear time $O(|KB|)$**!

| Clause Type | Max Positive Literals | Example | Allows "OR" Uncertainty? |
| --- | --- | --- | --- |
| **Definite Clause** | Exactly 1 | ${B}light_on <- power_ok AND switch_closed${B} | No (unique minimal model) |
| **Horn Clause** | At most 1 (0 or 1) | ${B}false <- overloaded AND breaker_stuck${B} | No (adds integrity constraints) |
| **General CNF Clause** | Any ($\ge 0$) | ${B}fault_a OR fault_b${B} | Yes (requires Resolution / SAT) |

## Modeling Real Domains: Multi-Room Electrical Wiring KB

Consider a clean building wiring diagnostic domain:
- **Rules (Static Topology):**
  - ${B}l1 <- w0${B} (light 1 powered if wire 0 live)
  - ${B}w0 <- w1 AND up_s2${B}
  - ${B}w0 <- w2 AND down_s2${B}
  - ${B}w1 <- w3 AND up_s1${B}
  - ${B}w2 <- w3 AND down_s1${B}
  - ${B}w3 <- w5 AND ok_cb1${B}
  - ${B}l2 <- w4${B}
  - ${B}w4 <- w3 AND up_s3${B}
  - ${B}w5 <- outside_power${B}
- **Observed Facts (Mutable State):**
  - ${B}outside_power${B}, ${B}ok_cb1${B}, ${B}up_s1${B}, ${B}up_s2${B}, ${B}down_s3${B}.

Every definite clause represents a clear **single-direction physical mechanism**: asking whether ${B}l1${B} shines requires only checking upstream rule bodies—no truth tables!

## What Definite Clauses Cannot Express

Because definite clauses forbid negation and multi-head disjunctions:
1. You **cannot** say "either fuse $F_1$ or fuse $F_2$ is blown" (${B}blown_1 OR blown_2${B}) directly.
2. You **cannot** assert negative facts like ${B}NOT power_ok${B} directly (unless upgraded to integrity constraints or Negation-as-Failure).
3. **Closed-World Assumption:** Any atom *not* derivable from definite clauses is implicitly treated as **false** inside the unique minimal model.

## Worked Representation Check: Which Sentences Are Definite?

Classify each formula:
1. ${B}alarm <- smoke AND heat${B} $\equiv \text{alarm} \lor \neg\text{smoke} \lor \neg\text{heat}$ $\implies$ **YES (1 positive literal: alarm)**.
2. ${B}smoke OR steam <- sensor_high${B} $\equiv \text{smoke} \lor \text{steam} \lor \neg\text{sensor\_high}$ $\implies$ **NO (2 positive literals!)**.
3. ${B}ok_cb1${B} $\implies$ **YES (1 positive literal, empty body = atomic fact)**.
4. ${B}NOT (hot AND open_door)${B} $\equiv \neg\text{hot} \lor \neg\text{open\_door}$ $\implies$ **Horn YES, Definite NO (0 positive literals = integrity constraint)**.

## Practice Problems & Solutions

1. **Problem:** Rewrite ${B}(A AND B) -> C${B} and ${B}A -> (B -> C)${B} as definite clauses.
   - **Solution:** Both simplify identically to **${B}C <- A AND B${B}** (since $\neg A \lor \neg B \lor C$).
2. **Problem:** Why does every definite-clause KB have a guaranteed *unique minimal* model?
   - **Solution:** The intersection of any two models of a definite-clause KB is itself a model, guaranteeing a single smallest set of entailed true atoms!

## Common Pitfalls & Key Takeaways

- **Cyclic Rule Dependencies:** Writing ${B}a <- b${B} and ${B}b <- a${B} is syntactically valid in definite clauses—ensure top-down provers include cycle checking!
- **Key Takeaway:** Definite clauses trade away disjunctive ambiguity to unlock transparent human-readable rules and guaranteed linear-time deductive engines.`,
  },
  {
    code: "10.3",
    slug: "ai-10-3-forward-chaining-bottom-up",
    title: "Bottom-Up (Forward Chaining) & Top-Down (Backward Chaining) Proofs",
    summary:
      "Compare fixed-point Forward Chaining against goal-directed Backward Chaining SLD resolution with complete side-by-side worked proof traces on one shared KB.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **network SIEM alert correlation and real-time factory monitoring**, **Forward Chaining** fires rules automatically the instant sensor telemetry arrives. Conversely, **medical diagnostic assistants and build tools (Make/Bazel)** run **Backward Chaining** to resolve only the dependencies needed for one target query or artifact.`,
    formulas_markdown: String.raw`### Soundness, Completeness & Complexity

- **Forward Chaining (Bottom-Up):** Starts from facts $C_0 = \{ h \mid h \leftarrow \top \in KB \}$; repeats adding $h$ whenever all $b_i \in C$ until fixed point $C^*$.
  - Sound & complete for definite clauses!
  - Time: **$O(|KB|)$** using per-rule unsatisfied-premise counters.
- **Backward Chaining (Top-Down SLD Resolution):** Starts with query goal list $G = [q]$; pops atom $a$, replaces with body $b_1,\dots,b_k$ of a rule $a \leftarrow b_1 \land \dots \land b_k$; succeeds when $G = []$.
  - Sound & complete (with cycle detection on cyclic KBs).`,
    content_markdown: String.raw`## Two Complementary Proof Directions

Both **Forward Chaining** (data-driven) and **Backward Chaining** (goal-driven) derive the **exact same entailed atoms** from a definite-clause KB—yet differ sharply in work performed.

### Forward Chaining (Linear-Time Count-Based Pseudocode)

${F}text
function FORWARD-CHAINING(KB, query):
  inferred <- set()
  agenda   <- queue of all atomic facts known in KB
  count[c] <- number of premises in body of rule c
  while agenda not empty:
    p <- agenda.pop()
    if p == query: return true
    if p not in inferred:
      inferred.add(p)
      for each rule c where p appears in body(c):
        count[c] <- count[c] - 1
        if count[c] == 0:
          agenda.push(head(c))
  return false
${F}

### Backward Chaining (Top-Down Goal Stack Pseudocode)

${F}text
function BACKWARD-CHAIN(KB, goal, visiting=set()):
  if goal is an atomic fact in KB: return true
  if goal in visiting: return false               // prevents infinite rule cycles!
  visiting.add(goal)
  for each rule (goal <- b1, b2, ..., bk) in KB:
    if ALL bi satisfy BACKWARD-CHAIN(KB, bi, visiting):
      visiting.remove(goal)
      return true
  visiting.remove(goal)
  return false
${F}

## Side-by-Side Worked Proof Trace (Shared Wiring KB)

Knowledge Base:
- Facts: ${B}outside_power${B}, ${B}ok_cb1${B}, ${B}up_s1${B}, ${B}up_s2${B}
- Rules:
  - R1: ${B}w5 <- outside_power${B}
  - R2: ${B}w3 <- w5 AND ok_cb1${B}
  - R3: ${B}w1 <- w3 AND up_s1${B}
  - R4: ${B}w0 <- w1 AND up_s2${B}
  - R5: ${B}l1 <- w0${B}
  - R6: ${B}w4 <- w3 AND up_s3${B} (distractor branch, ${B}up_s3${B} missing!)
- Query: **${B}l1${B}**?

**Forward Chaining (Bottom-Up Consequence Set $C$):**
1. $C_0 = \{ \text{outside\_power, ok\_cb1, up\_s1, up\_s2} \}$
2. Fire R1 $\to$ add ${B}w5${B}
3. Fire R2 $\to$ add ${B}w3${B} (note R6 count drops from 2 to 1, waits)
4. Fire R3 $\to$ add ${B}w1${B}
5. Fire R4 $\to$ add ${B}w0${B}
6. Fire R5 $\to$ add **${B}l1${B}** $\implies$ **TRUE (Fixed point check stopped on match!)**

**Backward Chaining (Top-Down Answer Clause / Goal Stack):**
1. Goal: ${B}[l1]${B} $\xrightarrow{\text{R5}}$ ${B}[w0]${B}
2. Goal: ${B}[w0]${B} $\xrightarrow{\text{R4}}$ ${B}[w1, up\_s2]${B}
3. Goal: ${B}[w1, up\_s2]${B} $\xrightarrow{\text{R3}}$ ${B}[w3, up\_s1, up\_s2]${B}
4. Goal: ${B}[w3, up\_s1, up\_s2]${B} $\xrightarrow{\text{R2}}$ ${B}[w5, ok\_cb1, up\_s1, up\_s2]${B}
5. Goal: ${B}[w5, ok\_cb1, up\_s1, up\_s2]${B} $\xrightarrow{\text{R1}}$ ${B}[outside\_power, ok\_cb1, up\_s1, up\_s2]${B}
6. Pop all 4 known facts $\implies$ **${B}[]${B} (EMPTY!) $\implies$ TRUE!** Notice **R6 was never even touched!**

## Practice Problems & Solutions

1. **Problem:** A KB has $10{,}000$ rules deriving unrelated alerts from $500$ sensor facts, and you want to verify **one single target atom $q$**. Which direction is faster?
   - **Solution:** **Backward chaining**, because it traverses only rules whose heads chain directly back from $q$ without computing unrelated consequences!
2. **Problem:** What happens if a rule base has ${B}a <- b${B} and ${B}b <- a${B} in naive recursive Backward Chaining without a ${B}visiting${B} set?
   - **Solution:** Infinite recursion (${B}StackOverflowError${B})! Forward chaining terminates automatically because ${B}inferred${B} blocks duplicates.

## Common Pitfalls & Key Takeaways

- **Forgetting Negated Rule Counters in Forward Chaining:** Scanning all rules on every pass wastes $O(|KB|^2)$ time; premise counters drop it straight to linear $O(|KB|)$.
- **Key Takeaway:** Forward chaining finds *all* implied facts linearly; backward chaining proves *specific* queries while skipping irrelevant sub-graphs.`,
  },
  {
    code: "10.4",
    slug: "ai-10-4-backward-chaining-top-down",
    title: "Resolution, CNF Conversion & DPLL SAT Solvers",
    summary:
      "Convert arbitrary propositional logic into Conjunctive Normal Form, run Resolution proof by refutation, and accelerate SAT solving via DPLL unit propagation and pure literals.",
    estimated_minutes: 23,
    real_life_example: String.raw`Modern **package dependency resolvers (pip/Cargo/apt), compiler verifiers, and formal hardware checkers** reduce complex constraint systems to CNF and run conflict-driven **DPLL-family SAT solvers** scaling across millions of boolean clauses in seconds.`,
    formulas_markdown: String.raw`### Resolution Inference & Refutation Rule

- **Propositional Resolution Rule:** Given two clauses sharing complementary literals $l$ and $\neg l$:
$$\frac{(A \lor l) \qquad (\neg l \lor B)}{A \lor B}$$
- **Proof by Refutation:** Show $KB \models \alpha$ by proving $KB \land \neg\alpha \vdash_{\text{res}} \square$ (deriving the **empty clause** $\square$ = contradiction!).
- **Unit Propagation:** A single-literal clause $(l)$ forces $l = \text{true}$, shortening clauses containing $\neg l$ and satisfying clauses containing $l$.`,
    content_markdown: String.raw`## Handling General Propositional Logic (Beyond Definite Clauses)

When a domain contains disjunctive clues like "either Switch A or Switch B failed" (${B}fault_a OR fault_b${B}), definite-clause chaining cannot solve it. **Resolution** generalizes inference completely to *all* propositional logic using one single inference rule applied to **Conjunctive Normal Form (CNF)**.

## Four-Step CNF Conversion Procedure

Any propositional formula converts equivalently into a conjunction of disjunctions (CNF):
1. **Eliminate $\leftrightarrow$:** Replace $\alpha \leftrightarrow \beta$ with $(\alpha \to \beta) \land (\beta \to \alpha)$.
2. **Eliminate $\to$:** Replace $\alpha \to \beta$ with $\neg \alpha \lor \beta$.
3. **Push $\neg$ inward (De Morgan & Double Negation):** $\neg(\alpha \land \beta) \equiv \neg\alpha \lor \neg\beta$, $\neg(\alpha \lor \beta) \equiv \neg\alpha \land \neg\beta$, $\neg\neg\alpha \equiv \alpha$.
4. **Distribute $\lor$ over $\land$:** $\alpha \lor (\beta \land \gamma) \equiv (\alpha \lor \beta) \land (\alpha \lor \gamma)$.

## Worked Trace 1: CNF + Resolution Proof by Refutation

$KB$: (1) $p \to q$, (2) $q \to r$, (3) $p$. Prove **$\alpha = r$**.

1. **Convert $KB \land \neg \alpha$ to CNF clauses:**
   - $C_1$: $\neg p \lor q$
   - $C_2$: $\neg q \lor r$
   - $C_3$: $p$
   - $C_4$: $\neg r$ *(negated query!)*
2. **Apply Resolution:**
   - Resolve $C_1$ and $C_3$ (cancel $p$): **$C_5 = q$**
   - Resolve $C_2$ and $C_5$ (cancel $q$): **$C_6 = r$**
   - Resolve $C_4$ and $C_6$ (cancel $r$): **$\square$ (EMPTY CLAUSE — CONTRADICTION!)**
3. Therefore $KB \land \neg r$ is unsatisfiable $\implies$ **$KB \models r$ proved!**

## Modern SAT Solving: DPLL Algorithm

Truth tables take $2^n$ rows blindly; **DPLL** improves backtracking SAT solving dramatically with two exact polynomial simplifications at every node:
1. **Unit Propagation:** Any clause with **1 remaining unassigned literal** forces that literal true immediately—cascading simplifications without branching!
2. **Pure Literal Elimination:** Any variable appearing *only* positively (or *only* negatively) across all remaining clauses can be assigned immediately to satisfy every clause containing it!

${F}text
function DPLL(clauses, symbols, model):
  if every clause in clauses is true under model: return true
  if some clause in clauses is false under model: return false
  (p, val) <- FIND-PURE-SYMBOL(symbols, clauses, model)
  if found: return DPLL(clauses, symbols \ {p}, model U {p: val})
  (p, val) <- FIND-UNIT-CLAUSE(clauses, model)
  if found: return DPLL(clauses, symbols \ {p}, model U {p: val})
  p <- first remaining symbol in symbols
  return DPLL(clauses, symbols \ {p}, model U {p: true})
      or DPLL(clauses, symbols \ {p}, model U {p: false})
${F}

## Worked Trace 2: DPLL Simplification

Clauses: $\{ (A \lor B),\; (\neg A \lor C),\; (\neg C),\; (\neg B \lor D) \}$.
1. **Unit clause $(\neg C)$:** forces $C = F$! Remove clause $(\neg C)$; simplify $(\neg A \lor C) \to (\neg A)$.
2. **Unit clause $(\neg A)$:** forces $A = F$! Simplify $(A \lor B) \to (B)$.
3. **Unit clause $(B)$:** forces $B = T$! Simplify $(\neg B \lor D) \to (D)$.
4. **Unit clause $(D)$:** forces $D = T$! All clauses satisfied with **zero branching!**

## Practice Problems & Solutions

1. **Problem:** Why must we resolve **only ONE** pair of complementary literals per Resolution step?
   - **Solution:** Resolving $(p \lor q)$ with $(\neg p \lor \neg q)$ by cancelling *both* at once erroneously yields $\square$ even though $(p=T, q=F)$ satisfies both clauses! Cancelling one pair yields valid tautology $(q \lor \neg q)$.
2. **Problem:** Convert $\neg(p \to (q \land r))$ into CNF.
   - **Solution:** $\neg(\neg p \lor (q \land r)) \equiv p \land (\neg q \lor \neg r)$.

## Common Pitfalls & Key Takeaways

- **Forgetting to Negate the Query $\alpha$:** Resolution refutation always starts from $KB \land \neg\alpha$, not $KB \land \alpha$.
- **Key Takeaway:** Resolution gives complete inference for arbitrary propositional logic; DPLL turns it into fast practical SAT solving via unit propagation and pure literals.`,
  },

  // ========================= MODULE 11 =========================
  {
    code: "11.1",
    slug: "ai-11-1-ask-the-user-missing-rule-debugging",
    title: "Ask-the-User Interactive Querying & Explanation (how / why)",
    summary:
      "Extend top-down proof procedures with askable atoms, memoized answer caching, proof-tree 'how' explanations, and active-goal 'why' justifications.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **clinical triage wizards, automated network troubleshooting bots, and tax-preparation assistants**, asking users every possible question upfront drives abandonment. **Query-driven Ask-the-User engines** prompt only when a literal genuinely blocks the active proof—and immediately justify **why** each question is asked!`,
    formulas_markdown: String.raw`### Interactive Query Extension Rules

- **Partition of Atoms:** $\mathcal{A} = \mathcal{A}_{\text{derived}} \cup \mathcal{A}_{\text{askable}}$ (observable facts not inferred from rules).
- **Memoization Cache:** $\text{cache}[a] \in \{\text{true}, \text{false}, \text{unknown}\}$ — every askable atom is asked **at most once**.
- **Explanation Primitives:**
  - ${B}why(a)${B}: prints the active rule stack explaining *which target goal* currently needs atom $a$.
  - ${B}how(a)${B}: prints the recorded child proof tree explaining *which rule and premises* established $a$.`,
    content_markdown: String.raw`## Moving From Static Proofs to Interactive Assistants

In many diagnostic problems, facts live inside a human operator's environment (e.g., "is the breaker LED glowing green?"). Storing every possible fact ahead of time is impossible. Instead, we declare a subset of atoms **askable** and modify our top-down Backward Chaining prover to query the user *on demand*—only when no known fact proves the atom and it actively blocks the current query.

## Preventing Redundant Prompts: Answer Caching

If atom ${B}up_s1${B} appears inside five different rule bodies, naive prompting annoys the operator five times! Recording every answer inside ${B}cache[atom] = true | false${B} guarantees **at most one prompt per askable atom** throughout the entire diagnostic session.

## Transparent Reasoning: ${B}why${B} vs. ${B}how${B} Explanations

Trustworthy AI systems explain both their *questions* and their *conclusions*:

| Command | Asked When? | Walks Which Structure? | Example Answer |
| --- | --- | --- | --- |
| **${B}why${B}** | Operator puzzled by a question during search | **Active recursion stack** (upward toward main query) | "Checking ${B}ok_cb1${B} to prove ${B}w3${B} via rule ${B}w3 <- w5 AND ok_cb1${B}, needed for ${B}l1${B}." |
| **${B}how${B}** | Operator verifies a derived answer after success | **Recorded proof tree** (downward to leaves) | "${B}l1${B} proved via ${B}l1 <- w0${B}; ${B}w0${B} proved via ${B}w1 AND up_s2${B}..." |

## Pseudocode: Ask-the-User Top-Down Prover

${F}text
function PROVE-ASKABLE(KB, goal, rule_stack, cache):
  if goal in facts(KB): return (true, proof_leaf(goal, "fact"))
  if goal in cache:
    return (cache[goal], proof_leaf(goal, "user_answer"))
  if goal in askable(KB):
    loop:
      ans <- prompt_user("Is " + goal + " true? [yes/no/why]")
      if ans == "why": print_stack(rule_stack)
      else:
        cache[goal] <- (ans == "yes")
        return (cache[goal], proof_leaf(goal, "user_answer"))
  for each rule r = (goal <- b1..bk) in KB:
    children <- []
    all_ok <- true
    for each bi in body(r):
      (ok, tree_i) <- PROVE-ASKABLE(KB, bi, rule_stack + [r], cache)
      if not ok: all_ok <- false; break
      children.append(tree_i)
    if all_ok: return (true, proof_node(goal, r, children))
  return (false, null)
${F}

## Worked Interactive Trace

Query: **${B}l1${B}** on wiring KB (askables: ${B}up_s1, up_s2, ok_cb1${B}).
1. System: ${B}Is up_s2 true?${B}
   User: ${B}why${B}
   System: ${B}I need up_s2 to prove w0 using (w0 <- w1 AND up_s2) in order to establish l1.${B}
2. User: ${B}yes${B} (${B}cache[up_s2] = true${B}).
3. System checks ${B}w1${B}, asks ${B}up_s1${B} $\to$ user enters ${B}yes${B}; checks ${B}w3${B}, asks ${B}ok_cb1${B} $\to$ user enters ${B}yes${B}.
4. System concludes: **${B}l1 = true${B}**. User asks **${B}how l1${B}** $\to$ engine prints the exact derivation tree anchored at ${B}user_answer${B} leaves and facts!

## Practice Problems & Solutions

1. **Problem:** What happens if a rule asks an expensive lab test vs. a free visual check inside the same rule body ${B}r: d <- free_check AND expensive_test${B}?
   - **Solution:** Order **cheaper/more-likely-to-fail** askables first! If ${B}free_check${B} returns ${B}false${B}, short-circuit evaluation skips the expensive test completely.
2. **Problem:** Why must ${B}how${B} return cached user answers distinctly from deduced facts?
   - **Solution:** If a conclusion later proves wrong, auditors must immediately see whether the error came from a faulty rule or an incorrect user observation!

## Common Pitfalls & Key Takeaways

- **Infinite ${B}why${B} Crashes:** Keep the active stack explicitly bounded and show root query clearly once the user steps all the way up.
- **Key Takeaway:** Ask-the-User turns static logic into auditable, minimal-prompt diagnostic assistants with full ${B}why${B} and ${B}how${B} transparency.`,
  },
  {
    code: "11.2",
    slug: "ai-11-2-proof-by-contradiction-assumables",
    title: "Knowledge-Level Debugging (Missing & Incorrect Answers)",
    summary:
      "Diagnose false-positive conclusions by walking proof trees against an oracle and isolate false-negative missing answers across failed rule clauses.",
    estimated_minutes: 22,
    real_life_example: String.raw`When a **corporate fraud-rule engine flags a legitimate invoice** (false positive) or **misses a genuine outage alert** (false negative), **algorithmic knowledge-level debugging** isolates the exact broken rule out of thousands in just $O(\text{proof depth})$ oracle checks—instead of scanning every rule line by line.`,
    formulas_markdown: String.raw`### Algorithmic Debugging Decision Criteria (Oracle $O(a) \in \{T, F\}$)

- **Incorrect Answer (False Positive: $KB \vdash a$ yet $O(a) = F$):**
  Walk the proof tree of $a$ driven by rule $a \leftarrow b_1 \land \dots \land b_k$:
  - If **every** $b_i$ is actually true in $O$ $\implies$ **Rule $a \leftarrow b_1 \land \dots \land b_k$ is BUGGY!**
  - If some $b_j$ is false in $O$ $\implies$ **Recurse into the proof sub-tree of $b_j$!**
- **Missing Answer (False Negative: $KB \not\vdash a$ yet $O(a) = T$):**
  Inspect all rules with head $a$; if a rule's failing premise $b_j$ is actually *true* in $O$, recurse on $b_j$; if *no* rule has all premises true in $O$, a **rule/fact for $a$ is MISSING!**`,
    content_markdown: String.raw`## Debugging Knowledge Bases Scientifically

A knowledge base can fail in exactly two ways relative to the real world (modeled as an **oracle**—a domain expert or simulator who answers "is atom $a$ genuinely true in reality?"):
1. **Incorrect Answer (False Positive / Unsound KB):** The KB proves an atom $a$ that is **actually false** in the intended domain.
2. **Missing Answer (False Negative / Incomplete KB):** The KB *fails* to prove an atom $a$ that is **actually true** in the intended domain.

## 1. Debugging an Incorrect Answer (Proof-Tree Localization)

Suppose rule $a \leftarrow b_1 \land b_2$ concluded $a$ (actually **false**!). By logic, a valid implication cannot derive a false head from all-true premises—therefore **either** the rule itself is wrong, **or** at least one premise $b_j$ was wrongly concluded true!

${F}text
function DEBUG-WRONG-ANSWER(atom, proof_tree, oracle):
  if atom has no rule (it is a stored fact):
    return "Erroneous fact: " + atom
  rule <- proof_tree.rule
  for each child_tree in proof_tree.children:
    if oracle(child_tree.atom) == FALSE:
      return DEBUG-WRONG-ANSWER(child_tree.atom, child_tree, oracle)
  return "Buggy rule (all premises true, head false): " + rule
${F}

### Worked Trace 1: Locating a Faulty Wiring Rule

Suppose KB proves ${B}l1 = true${B} via:
- ${B}l1 <- w0${B}
- ${B}w0 <- w1 AND up_s2${B}
- ${B}w1 <- ok_cb1${B} *(Wait: forgot ${B}AND up_s1${B}!)*
- Facts: ${B}ok_cb1 = true${B}, ${B}up_s2 = true${B}, yet physically switch ${B}s1${B} is **down** so **${B}l1${B} is OFF (false)!**

Oracle debug trace:
1. Check premise of ${B}l1 <- w0${B}: oracle checks ${B}w0${B} $\to$ **FALSE** (no power at wire 0!). Recurse into ${B}w0${B}.
2. Check premises of ${B}w0 <- w1 AND up_s2${B}: ${B}up_s2${B} is **TRUE**, ${B}w1${B} is **FALSE**! Recurse into ${B}w1${B}.
3. Check premise of ${B}w1 <- ok_cb1${B}: ${B}ok_cb1${B} is **TRUE**! **ALL premises true, yet head ${B}w1${B} is false!**
4. **Diagnosis:** Buggy rule isolated cleanly: ${B}w1 <- ok_cb1${B} is missing condition ${B}up_s1${B}! (Only 4 queries!)

## 2. Debugging a Missing Answer (False Negative)

Suppose ${B}l2${B} is actually **ON** (${B}oracle(l2) = true${B}) yet KB cannot prove ${B}l2${B}:
1. Find all rules with head ${B}l2${B} whose bodies are *true* in the oracle.
   - If **zero** such rules exist $\implies$ **MISSING RULE** (or missing atomic fact if ${B}l2${B} is an observable input!).
   - Otherwise, pick a rule whose every premise is true in the oracle, locate a premise $b_j$ that the KB failed to prove, and recurse on $b_j$!

## Worked Trace 2: Missing Fact vs. Missing Rule

Query ${B}l2${B} fails. Rule ${B}l2 <- w4${B}: ask oracle ${B}w4${B}? TRUE $\implies$ recurse into ${B}w4${B}.
Rule ${B}w4 <- w3 AND up_s3${B}: oracle confirms ${B}w3${B} TRUE, ${B}up_s3${B} TRUE. KB already proves ${B}w3${B} yet has **no rule or fact** for ${B}up_s3${B} $\implies$ **Missing atomic fact: ${B}up_s3${B}!**

## Practice Problems & Solutions

1. **Problem:** If a false-positive proof tree has $100$ nodes and maximum depth $6$, roughly how many oracle queries does debugging need in the worst case along a single binary chain?
   - **Solution:** At most $2 \times 6 = 12$ queries (proportional to proof depth $\times$ branching, never full KB size!).
2. **Problem:** Can a false positive ever happen when every rule is true in the domain and every stored fact is true?
   - **Solution:** No! Because definite-clause inference is **sound**, true rules + true facts can never entail a false conclusion.

## Common Pitfalls & Key Takeaways

- **Editing Rules Randomly:** Patching downstream heads hides upstream faulty rules and breaks unrelated queries.
- **Key Takeaway:** Always debug *at the knowledge level* against domain truth—separate faulty rules (false positives) from missing clauses/facts (false negatives).`,
  },
  {
    code: "11.3",
    slug: "ai-11-3-minimal-conflict-sets-abduction",
    title: "Proof by Contradiction, Integrity Constraints & Minimal Conflict Sets",
    summary:
      "Represent normal component assumptions explicitly via Horn integrity constraints and compute minimal conflict sets whenever observations contradict expected behavior.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **spacecraft avionics health monitoring and industrial power-grid relay protection**, engineers write declarative rules assuming every sensor and valve works normally (${B}ok(c)${B}); when real measurements violate an integrity constraint, the solver isolates **minimal conflict sets** revealing which component groups *cannot all be healthy simultaneously*.`,
    formulas_markdown: String.raw`### Integrity Constraints, Assumables & Conflicts

- **Integrity Constraint (Horn Rule with Empty/False Head):**
$$\text{false} \leftarrow b_1 \land b_2 \land \dots \land b_k$$
- **Conflict Set $C \subseteq \mathcal{A}_{\text{assumables}}$:**
$$KB \cup \text{OBS} \cup C \models \text{false}$$
- **Minimal Conflict Set:** A conflict set $C$ such that **no proper subset** $C' \subsetneq C$ is also a conflict set!
- **Abductive Explanation** for observation $g$: Minimal $E \subseteq \mathcal{A}$ such that $KB \cup E \models g$ and $KB \cup E \not\models \text{false}$.`,
    content_markdown: String.raw`## From Positive Deduction to Contradiction Detection

Definite clauses cannot express "sensor reads zero AND breaker is on is **impossible**." Extending the KB with **integrity constraints** ($\text{false} \leftarrow b_1 \land \dots \land b_k$) creates **Horn clauses**, unlocking contradiction-based reasoning while preserving efficient chaining!

## Modeling Normal Behavior With Assumables

Introduce a dedicated set of **assumable** hypotheses $\mathcal{A}$ representing "assume component $c$ works normally" (e.g., ${B}ok_cb1${B}, ${B}ok_s1${B}, ${B}ok_l1${B}):
- ${B}l1_lit <- w0 AND ok_l1${B} *(if wire 0 is live AND bulb 1 is healthy, light 1 is lit)*
- ${B}w3 <- w5 AND ok_cb1${B} *(if breaker 1 is healthy and fed by live wire 5, wire 3 is live)*
- **Integrity Constraint from Observation:** Observing light 1 is **DARK** adds ${B}false <- l1_lit${B}!

Now ask: **can we prove ${B}false${B} by relying on assumables?** Every minimal subset of assumables sufficient to derive ${B}false${B} is a **minimal conflict set**!

## Worked Trace: Computing Minimal Conflict Sets

System KB:
- ${B}false <- l1_lit${B} *(observed dark!)*
- ${B}l1_lit <- w0 AND ok_l1${B}
- ${B}w0 <- w1 AND ok_s2${B}
- ${B}w1 <- w5 AND ok_cb1${B}
- Fact: ${B}w5${B} (outside power confirmed!).

Run top-down proof for **${B}false${B}**, collecting assumables instead of asking the user:
1. ${B}[false]${B} $\to$ ${B}[l1_lit]${B}
2. $\to$ ${B}[w0, ok_l1]${B}
3. $\to$ ${B}[w1, ok_s2, ok_l1]${B}
4. $\to$ ${B}[w5, ok_cb1, ok_s2, ok_l1]${B}
5. ${B}w5${B} is a confirmed fact $\implies$ **Conflict Set $C_1 = \{ \text{ok\_cb1},\; \text{ok\_s2},\; \text{ok\_l1} \}$**!

Interpretation: **it is logically impossible for all three components (${B}cb1${B}, ${B}s2${B}, ${B}l1${B}) to be healthy simultaneously!** At least one *must* be broken.

Now suppose an electrician observes **light 2 (downstream of ${B}cb1${B}, independent of ${B}s2${B} and ${B}l1${B}) is ALSO dark**, adding rule ${B}false <- l2_lit${B} and ${B}l2_lit <- w5 AND ok_cb1 AND ok_l2${B}:
- **Conflict Set $C_2 = \{ \text{ok\_cb1},\; \text{ok\_l2} \}$**!

Notice **subsumption pruning**: if a derivation also yields super-set $C_3 = \{\text{ok\_cb1}, \text{ok\_l2}, \text{ok\_aux}\}$, discard $C_3$ immediately because $C_2 \subsetneq C_3$ already captures the stronger contradiction!

## Consistency vs. Abduction

- **Consistency-Based Conflict:** What *cannot* all be healthy without contradicting observations? ($KB \cup C \models \text{false}$)
- **Abductive Explanation:** What *fault hypotheses* actively entail the observed symptom? ($KB \cup E \models \text{symptom}$) — requires explicit fault models like ${B}fever <- flu${B}.

## Practice Problems & Solutions

1. **Problem:** If conflict sets discovered are $\{a, b\}$ and $\{a, b, c\}$, which set(s) are **minimal** conflict sets?
   - **Solution:** Only **$\{a, b\}$**, because $\{a, b\} \subsetneq \{a, b, c\}$ makes $\{a, b, c\}$ non-minimal!
2. **Problem:** Can a single component appear in zero conflict sets and still be considered consistent with normal operation?
   - **Solution:** Yes! Components never implicated in any contradiction remain plausibly healthy under parsimonious diagnosis.

## Common Pitfalls & Key Takeaways

- **Forgetting to Collect *All* Minimal Conflicts:** Stopping after the very first proof of ${B}false${B} misses sharper smaller conflicts (like $C_2$ above).
- **Key Takeaway:** Recording assumable sets inside Horn contradiction proofs cleanly transforms raw sensor anomalies into exact logical conflicts.`,
  },
  {
    code: "11.4",
    slug: "ai-11-4-consistency-based-fault-diagnosis",
    title: "Consistency-Based Fault Diagnosis & Minimal Hitting Sets",
    summary:
      "Formalize diagnostic triples (SD, COMP, OBS), apply Reiter's Hitting Set algorithm to convert minimal conflicts into minimal single- and multi-fault diagnoses, and solve a full circuit diagnosis.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **automotive ECU fault isolation, datacenter root-cause analysis, and automated satellite recovery**, **consistency-based diagnosis (CBD)** pinpoints the smallest set of failed parts consistent with every gauge reading—avoiding costly blind part swaps.`,
    formulas_markdown: String.raw`### Formal Diagnostic System & Reiter's Theorem

$$\text{System} = \langle SD, \; \text{COMP}, \; OBS \rangle$$

- **Consistency-Based Diagnosis $\Delta \subseteq \text{COMP}$:**
$$SD \cup OBS \cup \{\neg\text{ab}(c) \mid c \in \text{COMP} \setminus \Delta\} \cup \{\text{ab}(c) \mid c \in \Delta\} \;\not\models\; \text{false}$$
- **Reiter's Hitting Set Theorem:** $\Delta$ is a **minimal diagnosis** iff $\Delta$ is a **minimal hitting set** of the family of all minimal conflict sets $\mathcal{C} = \{C_1, \dots, C_m\}$:
$$\forall C_k \in \mathcal{C}, \;\; \Delta \cap C_k \neq \emptyset$$`,
    content_markdown: String.raw`## Mapping Conflict Sets to Actionable Diagnoses

A minimal conflict set tells us *"at least one of these components is broken."* When multiple symptoms trigger multiple conflicts simultaneously, **Reiter's Hitting Set algorithm** finds every **minimal diagnosis** $\Delta$—the smallest subsets of faulty components whose breakdown restores complete logical consistency with all observations!

Notice why minimal diagnoses matter operationally (**Occam's Razor**): single-fault diagnoses ($|\Delta| = 1$) are exponentially more likely than simultaneous independent triple faults ($|\Delta| = 3$), so maintenance teams inspect minimal single faults first.

## Reiter's Hitting Set Algorithm (BFS for Minimal Cardinality)

${F}text
function MINIMAL-DIAGNOSES(conflict_sets):
  // BFS queue of candidate hitting sets guarantees smallest cardinality first!
  candidates <- FIFO_QUEUE([ empty_set ])
  diagnoses  <- []
  while candidates not empty:
    D <- candidates.dequeue()
    if any existing diag in diagnoses is a subset of D:
      continue                                     // prune non-minimal superset!
    uncovered <- first C in conflict_sets such that (D intersect C) == empty
    if no uncovered conflict exists:
      diagnoses.append(D)                          // D hits EVERY conflict -> minimal diagnosis!
    else:
      for each component c in uncovered:
        candidates.enqueue(D union {c})
  return diagnoses
${F}

## Complete Worked Example: Multi-Component Cooling Controller Fault

Components: $\text{COMP} = \{\text{VALVE-A}, \text{PUMP-1}, \text{RELAY-2}, \text{SENSOR-1}\}$.
Observed anomalies trigger **two minimal conflict sets**:
- $C_1 = \{ \text{VALVE-A},\; \text{PUMP-1} \}$
- $C_2 = \{ \text{VALVE-A},\; \text{RELAY-2} \}$

Run BFS Hitting Set trace:
1. Pop $\emptyset$: uncovered = $C_1$ $\to$ enqueue ${B}{VALVE-A}${B}, ${B}{PUMP-1}${B}.
2. Pop ${B}{VALVE-A}${B}: intersects $C_1$ **AND** intersects $C_2$! No uncovered conflict $\implies$ **Minimal Diagnosis $\Delta_1 = \{ \text{VALVE-A} \}$ (single fault!)**.
3. Pop ${B}{PUMP-1}${B}: hits $C_1$, misses $C_2$ $\to$ enqueue ${B}{PUMP-1, VALVE-A}${B}, ${B}{PUMP-1, RELAY-2}${B}.
4. Pop ${B}{PUMP-1, VALVE-A}${B}: **superset of $\Delta_1 = \{\text{VALVE-A}\}$ $\implies$ PRUNED!**
5. Pop ${B}{PUMP-1, RELAY-2}${B}: hits both $C_1$ and $C_2$, not a superset of $\Delta_1$ $\implies$ **Minimal Diagnosis $\Delta_2 = \{ \text{PUMP-1},\; \text{RELAY-2} \}$ (double fault!)**.

**Final Minimal Diagnoses:**
- **Single-fault explanation:** ${B}{VALVE-A}${B} *(inspect this first — Occam's Razor!)*
- **Double-fault explanation:** ${B}{PUMP-1, RELAY-2}${B} *(only if ${B}VALVE-A${B} tests healthy!)*

Notice how this works **purely from normal-behavior models**—we did *not* need to anticipate every weird broken failure mode beforehand!

## Worked Example 2: Adding a Discriminating Measurement

Suppose technicians test ${B}VALVE-A${B} and verify it opens properly (adding ${B}ok(VALVE-A)${B} as confirmed fact!). Now ${B}VALVE-A${B} vanishes from both conflicts, shrinking them to:
- $C_1' = \{\text{PUMP-1}\}$
- $C_2' = \{\text{RELAY-2}\}$
Unique minimal diagnosis becomes **$\{\text{PUMP-1}, \text{RELAY-2}\}$** immediately!

## Practice Problems & Solutions

1. **Problem:** Compute *all* minimal hitting sets for conflicts $C_1 = \{A, B\}$, $C_2 = \{B, C\}$, $C_3 = \{A, C\}$.
   - **Solution:** No single element hits all 3 conflicts. Minimal hitting sets are all **three double faults**: **$\{A, B\}$, $\{B, C\}$, $\{A, C\}$**!
2. **Problem:** Why does BFS (over DFS) find single-fault diagnoses cleanly before checking double or triple faults?
   - **Solution:** BFS explores subsets in strictly non-decreasing size $|D| = 0, 1, 2, \dots$, ensuring any smaller diagnosis $\Delta_1$ is already registered to prune supersets immediately.

## Common Pitfalls & Key Takeaways

- **Confusing Single-Fault Absence with No Solution:** Some multi-sensor contradictions admit *only* double- or triple-fault diagnoses (as in Practice Problem 1).
- **Key Takeaway:** Consistency-based diagnosis pairs declarative normal models with Reiter's minimal hitting sets to deliver principled, ranked fault isolation.`,
  },
];

// ---------------------------------------------------------------------------
// 4 Full Hands-On Labs (M08 - M11)
// ---------------------------------------------------------------------------

const LABS_PART3 = [
  {
    moduleNumber: 8,
    slug: "lab-ai-m08-minimax-alphabeta-lab",
    title: "Minimax & Alpha-Beta Pruning Agent Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 8: Unbeatable Game AI — Minimax vs. Alpha-Beta Pruning (Python + Trace Console)

Implement an unbeatable **Tic-Tac-Toe** or **Connect-4** agent in Python comparing raw Minimax against Alpha-Beta Pruning (with center-first / winning-move ordering), then verify the cutoff trace in the console below.

### Python Benchmark Tasks
1. Track exact leaf evaluations ${B}nodes_visited${B}, pruning percentage, and average move latency (ms).
2. Compare default row-major move ordering vs. center-and-threat move ordering (target $>60\%$ fewer evaluations).
3. Run the terminal commands below to inspect the reference tree cutoffs and submit the flag.

### Reference Alpha-Beta Function (Python)
${F}python
def alphabeta(state, depth, alpha, beta, maximizing):
    if is_terminal(state) or depth == 0:
        return evaluate(state), 1
    nodes = 0
    if maximizing:
        v = float("-inf")
        for a in ordered_actions(state):
            score, sub = alphabeta(result(state, a), depth - 1, alpha, beta, False)
            nodes += sub
            v = max(v, score)
            alpha = max(alpha, v)
            if beta <= alpha:
                break
        return v, nodes
    v = float("inf")
    for a in ordered_actions(state):
        score, sub = alphabeta(result(state, a), depth - 1, alpha, beta, True)
        nodes += sub
        v = min(v, score)
        beta = min(beta, v)
        if beta <= alpha:
            break
    return v, nodes
${F}`,
    config: {
      device: "linux",
      console_name: "Alpha-Beta Game Tree Trace",
      prompt_prefix: "agent@minimax:~$",
      privileged_prefix: "agent@minimax:#",
      suggested_commands: [
        "help",
        "show leaves",
        "run alphabeta",
        "show complexity",
        "clear",
      ],
      objectives: [
        {
          id: "leaves",
          command_match: "show leaves",
          label: "Inspect terminal payoffs under left and right MIN children",
        },
        {
          id: "ab",
          command_match: "run alphabeta",
          label: "Observe beta cutoff skipping remaining right siblings",
        },
        {
          id: "comp",
          command_match: "show complexity",
          label: "Compare raw Minimax vs. ideal Alpha-Beta branching",
        },
      ],
      command_responses: {
        "show leaves":
          "Left MIN node  : [3, 12, 8] -> MIN chooses 3 (sets root alpha = 3)\nRight MIN node : [2, 4, 6]  -> first leaf is 2 <= alpha(3) -> PRUNED!",
        "run alphabeta":
          "Beta cutoff triggers after evaluating 2 under Right MIN.\n2 sibling leaves skipped.\nOptimal root MAX value = 3",
        "show complexity":
          "Raw Minimax: O(b^m) | Ideal Alpha-Beta ordering: O(b^(m/2)) (doubles searchable depth!)",
      },
      flag_instruction:
        "Submit ORION{MINIMAX_<ROOT_VALUE>_PRUNED<SKIPPED>}.",
    },
    flag_plaintext: "ORION{MINIMAX_3_PRUNED2}",
  },
  {
    moduleNumber: 9,
    slug: "lab-ai-m09-game-theory-nash-quiz",
    title: "Normal-Form Game Solver & Nash Equilibrium Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 9: IESDS, Nash Equilibria & Iterated Prisoner's Dilemma (Python Solver)

Build a Python solver accepting arbitrary $2 \times 2$ and $m \times n$ bimatrices to run **IESDS**, locate **Pure-Strategy Nash Equilibria**, compute analytical $2 \times 2$ **Mixed-Strategy Equilibria**, and run an **Iterated Prisoner's Dilemma** tournament (Tit-for-Tat vs. Always-Defect vs. Grim-Trigger). Then complete the verification check below (80% pass).

### Reference 2x2 Mixed Equilibrium Solver (Python)
${F}python
def mixed_nash_2x2(P1, P2):
    # P1[r][c], P2[r][c] for r, c in {0, 1}
    q_num = P1[1][1] - P1[0][1]
    q_den = (P1[0][0] - P1[1][0]) + (P1[1][1] - P1[0][1])
    p_num = P2[1][1] - P2[1][0]
    p_den = (P2[0][0] - P2[0][1]) + (P2[1][1] - P2[1][0])
    if q_den == 0 or p_den == 0:
        return None
    p, q = p_num / p_den, q_num / q_den
    return (p, q) if (0 <= p <= 1 and 0 <= q <= 1) else None
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim9q1",
          topic: "Nash Equilibrium",
          question: "What defines a pure-strategy Nash Equilibrium?",
          options: [
            "No player can raise their payoff by unilaterally changing only their own action",
            "Every player earns the maximum possible sum of payoffs",
            "Both players pick identical labels",
          ],
          correctIndex: 0,
          explanation:
            "Nash stability holds when every player's strategy is already a best response to the others.",
        },
        {
          id: "aim9q2",
          topic: "Pareto",
          question:
            "In the Prisoner's Dilemma, mutual cooperation (C,C) compared to mutual defection (D,D) is:",
          options: [
            "Pareto superior yet not a Nash equilibrium",
            "Strictly dominated by defection for society",
            "An unstable mixed equilibrium",
          ],
          correctIndex: 0,
          explanation:
            "Both players do better at (C,C), yet each individually profits by deviating to D.",
        },
        {
          id: "aim9q3",
          topic: "Mixed Strategy",
          question:
            "How do you solve Player 1's mixing probability p in a 2x2 game?",
          options: [
            "Set Player 2's expected payoffs equal across Player 2's active pure strategies",
            "Set Player 1's own payoffs equal ignoring Player 2",
            "Always choose p = 0.5 regardless of payoffs",
          ],
          correctIndex: 0,
          explanation:
            "The indifference principle links each player's mix to the opponent's expected utility.",
        },
        {
          id: "aim9q4",
          topic: "Vickrey Auction",
          question:
            "What is the weakly dominant strategy in a second-price sealed-bid (Vickrey) auction?",
          options: [
            "Bid your exact true private valuation",
            "Bid half your valuation",
            "Bid double your valuation",
          ],
          correctIndex: 0,
          explanation:
            "Payment depends solely on the second-highest bid, making truthful revelation weakly dominant.",
        },
        {
          id: "aim9q5",
          topic: "Repeated Games",
          question:
            "With payoffs T=5, R=3, P=1, what minimum discount factor delta sustains Grim-Trigger cooperation?",
          options: ["delta >= 0.50", "delta >= 0.99", "delta >= 0.10"],
          correctIndex: 0,
          explanation:
            "(T - R) / (T - P) = (5 - 3) / (5 - 1) = 2 / 4 = 0.50.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 10,
    slug: "lab-ai-m10-propositional-chaining-quiz",
    title: "Definite Clauses & Chaining Inference Engine Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 10: Forward & Backward Chaining Inference Engine (Python)

Implement a definite-clause inference engine in Python supporting both **Forward Chaining** (bottom-up fixed-point with premise counters) and **Backward Chaining** (top-down goal stack with cycle detection), tested against a multi-room electrical wiring KB. Then complete the verification check below (80% pass).

### Reference Forward-Chaining Skeleton (Python)
${F}python
def forward_chain(facts, rules, query):
    inferred, agenda = set(), list(facts)
    count = [len(body) for _, body in rules]
    while agenda:
        p = agenda.pop(0)
        if p == query:
            return True
        if p in inferred:
            continue
        inferred.add(p)
        for idx, (head, body) in enumerate(rules):
            if p in body:
                count[idx] -= 1
                if count[idx] == 0:
                    agenda.append(head)
    return False
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim10q1",
          topic: "Definite Clause",
          question:
            "Which logical statement qualifies as a propositional definite clause?",
          options: [
            "(p AND q) -> r (exactly one positive head atom)",
            "(p OR q OR r) with three positive literals",
            "NOT (p AND q) with zero positive literals",
          ],
          correctIndex: 0,
          explanation:
            "Definite clauses contain exactly one positive literal head.",
        },
        {
          id: "aim10q2",
          topic: "Forward vs. Backward",
          question:
            "When does Backward Chaining typically beat Forward Chaining in work performed?",
          options: [
            "When answering one specific query inside a massive KB full of unrelated rules",
            "When enumerating all entailed alerts as new telemetry streams arrive",
            "When zero rules exist",
          ],
          correctIndex: 0,
          explanation:
            "Backward chaining explores strictly rules tied to the target query.",
        },
        {
          id: "aim10q3",
          topic: "Soundness",
          question: "What does soundness guarantee for an inference engine?",
          options: [
            "Every derived atom is genuinely entailed by the KB",
            "Every true statement is derived in O(1) time",
            "Cyclic rules automatically vanish",
          ],
          correctIndex: 0,
          explanation:
            "Soundness prohibits deriving false sentences not entailed by KB.",
        },
        {
          id: "aim10q4",
          topic: "Resolution",
          question:
            "How does Resolution prove KB |= alpha using Proof by Refutation?",
          options: [
            "Add NOT alpha to CNF(KB) and derive the empty clause (contradiction)",
            "Add alpha to KB and stop immediately",
            "Delete all clauses containing negations",
          ],
          correctIndex: 0,
          explanation:
            "KB AND NOT alpha unsatisfiable is logically equivalent to KB |= alpha.",
        },
        {
          id: "aim10q5",
          topic: "DPLL",
          question:
            "Which DPLL optimization simplifies a clause containing only one remaining unassigned literal?",
          options: [
            "Unit propagation",
            "Beam search pooling",
            "Roulette-wheel scaling",
          ],
          correctIndex: 0,
          explanation:
            "A unit clause forces its sole literal true immediately without branching.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 11,
    slug: "lab-ai-m11-consistency-fault-diagnosis",
    title: "Ask-the-User, Conflict Sets & Fault Diagnosis Lab",
    lab_type: "ctf",
    instructions_markdown: String.raw`## Lab 11: Interactive Diagnostic Assistant & Minimal Hitting Sets (Python + Fault Triage)

Extend your Lab 10 top-down prover in Python with **askable caching**, **${B}how${B}/${B}why${B} explanations**, and **Reiter's BFS Minimal Hitting Set solver**, then isolate the single-fault component inside the cooling controller conflict table below and submit the flag.

### Reference BFS Minimal Hitting Set Skeleton (Python)
${F}python
from collections import deque

def minimal_diagnoses(conflicts):
    queue, diags = deque([frozenset()]), []
    while queue:
        d = queue.popleft()
        if any(prev.issubset(d) for prev in diags):
            continue
        uncovered = next((c for c in conflicts if not (d & c)), None)
        if uncovered is None:
            diags.append(d)
        else:
            for comp in uncovered:
                queue.append(d | {comp})
    return diags
${F}`,
    config: {
      mode: "log_triage",
      difficulty: "intermediate",
      table_title: "Consistency-Based Diagnosis Conflict Table",
      alerts: [
        {
          host: "SENSOR-1",
          service: "OK",
          status: "PASS",
          metric: "Consistent",
          tone: "verified",
          note: "Matches independent redundant gauge within 0.2 C.",
        },
        {
          host: "VALVE-A",
          service: "FAULTY",
          status: "CRITICAL",
          metric: "In Conflict",
          tone: "amber",
          note: "Appears in both minimal conflict sets {VALVE-A, PUMP-1} and {VALVE-A, RELAY-2}.",
        },
        {
          host: "PUMP-1",
          service: "OK",
          status: "PASS",
          metric: "Flow Normal",
          tone: "verified",
          note: "RPM telemetry matches command signal.",
        },
        {
          host: "RELAY-2",
          service: "OK",
          status: "PASS",
          metric: "Voltage Normal",
          tone: "verified",
          note: "24 V output confirmed across coil.",
        },
      ],
      diagnosis: {
        service_options: ["OK", "FAULTY", "UNVERIFIED", "TIMEOUT"],
        host_options: ["SENSOR-1", "VALVE-A", "PUMP-1", "RELAY-2"],
        expected_service: "FAULTY",
        expected_host: "VALVE-A",
        success_message:
          "Minimal single-fault hitting set confirmed! Submit ORION{<COMPONENT_NO_DASH>_<STATUS>} uppercase.",
        failure_message:
          "Look for the component present in every minimal conflict set.",
      },
      hints: [
        "A single-fault diagnosis must intersect every minimal conflict set.",
        "Format without hyphen: ORION{<COMPONENT>_<STATUS>}.",
      ],
    },
    flag_plaintext: "ORION{VALVEA_FAULTY}",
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

  if (SUB_MODULES.length !== 16) {
    throw new Error(`Expected 16 sub-modules (8.1-11.4), found ${SUB_MODULES.length}.`);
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

  if (LABS_PART3.length !== 4) {
    throw new Error(`Expected 4 labs (M08-M11), found ${LABS_PART3.length}.`);
  }

  for (const lab of LABS_PART3) {
    assertCleanText(`Lab M${lab.moduleNumber} title`, lab.title);
    assertCleanText(`Lab M${lab.moduleNumber} instructions`, lab.instructions_markdown);
    assertCleanObject(`Lab M${lab.moduleNumber} config`, lab.config);
    if (lab.flag_plaintext) {
      const cfgStr = JSON.stringify(lab.config);
      if (cfgStr.includes(lab.flag_plaintext)) {
        throw new Error(`Plaintext flag leaked into Lab M${lab.moduleNumber} config!`);
      }
    }
  }
}

function printVerificationTable(rows) {
  console.log("\n=== AI Phases 3 & 4 Sub-Modules (8.1-11.4) ===");
  console.log("Code | Chars | Status | Title");
  console.log("-----+-------+--------+----------------------------------------------------------------------");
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
      `\nDRY RUN PASSED: ${SUB_MODULES.length} sub-modules, ${MODULE_OVERVIEWS.length} overviews, ${LABS_PART3.length} labs. Clean-language check: 0 forbidden tokens, 0 emojis.`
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

  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [8, 9, 10, 11]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 4) {
    throw new Error("Could not find Modules 8-11 for artificial-intelligence.");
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
      `Module M${String(ov.moduleNumber).padStart(2, "0")} overview updated (summary + lesson '${ov.overviewSlug}').`
    );
  }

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

  console.log("\n=== AI Phases 3 & 4 Labs (M08-M11) ===");
  for (const lab of LABS_PART3) {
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
      `Lab M${String(lab.moduleNumber).padStart(2, "0")} | ${labRes.data.lab_type.padEnd(12)} | ${String(labRes.data.instructions_markdown.length).padStart(4)} chars | OK | ${labRes.data.slug}`
    );
  }

  printVerificationTable(verificationRows);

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
