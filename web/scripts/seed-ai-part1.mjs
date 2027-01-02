import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Phase 1 Content Seeder (M01-M04, Sub-Modules 1.1-4.4 + Labs 1-4).
 *
 * Usage:
 *   cd web && node scripts/seed-ai-part1.mjs --dry-run
 *   cd web && node scripts/seed-ai-part1.mjs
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
];

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}\u{FE0F}]/u;

function sha256Hex(value) {
  return crypto.createHash("sha256").update(value.trim(), "utf8").digest("hex");
}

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
// Module Overviews (M01 - M04)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 1,
    overviewSlug: "ai-m01-overview",
    title: "Artificial Intelligence & Intelligent Agents",
    summary:
      "Formalize rational agent design, PEAS task environments, reflex/model/goal/utility architectures, and hierarchical layered control systems (1.1-1.4).",
    content_markdown: String.raw`## Chapter Overview: Artificial Intelligence & Intelligent Agents

Modern artificial intelligence treats intelligence as an engineering design problem: given a world, noisy sensors, physical or software actuators, and a measurable objective, how do we build an agent that selects the best possible action sequence over time?

### How the Four Sub-Modules Connect

1. **1.1 Scope & Foundations of Rational AI** compares the four classic views of AI and establishes why modern computer science centers on *rational action* rather than human imitation.
2. **1.2 PEAS & Task Environment Properties** provides a structured checklist to formalize every problem before picking an algorithm, preventing costly mismatches between environment uncertainty and solver assumptions.
3. **1.3 Agent Architectures: Reflex, Model, Goal & Utility** traces the architectural ladder from stateless condition-action rules up to model-based, goal-directed, utility-optimizing, and learning agents.
4. **1.4 Hierarchical Control & Layered Agent Systems** decomposes complex autonomous systems into fast reactive safety loops and slower strategic planning layers.

### Architectural Discipline

Never select a search algorithm, planner, or neural model until you have written down the PEAS table and classified the environment's observability, determinism, episodic structure, dynamism, continuity, and multi-agent dynamics.`,
    key_takeaways: [
      "Rationality maximizes expected performance given percept history and prior knowledge, not omniscience.",
      "PEAS cleanly separates external evaluation metrics from internal sensor and actuator hardware.",
      "Utility-based agents handle conflicting goals and stochastic outcomes where binary goals fall short.",
      "Layered hierarchical control reconciles millisecond safety reflexes with multi-second deliberation.",
    ],
  },
  {
    moduleNumber: 2,
    overviewSlug: "ai-m02-overview",
    title: "Uninformed Search Strategies",
    summary:
      "Formulate state-space graphs and evaluate BFS, DFS, Uniform-Cost, Depth-Limited, Iterative Deepening, and Bidirectional search algorithms (2.1-2.4).",
    content_markdown: String.raw`## Chapter Overview: Uninformed Search Strategies

When an agent has no domain-specific hint about how close a state lies to the goal, it must explore systematically using only problem definitions: initial state, legal actions, transition model, goal test, and step costs.

### How the Four Sub-Modules Connect

1. **2.1 State-Space Problem Formulation & Search Graphs** turns real tasks into mathematical graphs, carefully separating *states* from *search-tree nodes* and eliminating redundant cycles with explored sets.
2. **2.2 Breadth-First & Depth-First Search Analysis** contrasts FIFO queue and LIFO stack frontiers across completeness, optimality, runtime, and peak memory footprint.
3. **2.3 Uniform-Cost Search & Depth-Limited Search** generalizes BFS to variable positive step costs with priority queues while bounding deep DFS traversals safely.
4. **2.4 Iterative Deepening & Bidirectional Search** recovers linear space alongside shallowest-goal optimality and cuts exponential branching dramatically by searching from both ends simultaneously.

### Engineering Guideline

In practice, memory—not CPU cycles—halts blind search first. Always analyze both $O(b^d)$ time and frontier memory before choosing a traversal strategy.`,
    key_takeaways: [
      "Formulating the minimal sufficient state representation exponentially shrinks the search space.",
      "BFS finds the shallowest goal; UCS finds the lowest-cost goal for positive step costs.",
      "DFS uses linear memory $O(bm)$ but risks non-termination and suboptimal paths.",
      "IDS matches BFS asymptotic time while requiring only DFS linear memory.",
    ],
  },
  {
    moduleNumber: 3,
    overviewSlug: "ai-m03-overview",
    title: "Informed (Heuristic) Search Strategies",
    summary:
      "Design admissible and consistent heuristics, compare Greedy Best-First and A* optimality, and bound memory with IDA* and RBFS (3.1-3.4).",
    content_markdown: String.raw`## Chapter Overview: Informed (Heuristic) Search Strategies

Blind search expands equally in every direction, even directly away from the goal. Informed search injects lightweight domain knowledge through a heuristic estimator $h(n)$ so agents focus effort along promising corridors without forfeiting mathematical optimality.

### How the Four Sub-Modules Connect

1. **3.1 Heuristic Functions, Admissibility & Consistency** formalizes non-overestimation ($h(n) \le h^*(n)$) and monotonicity ($h(n) \le c(n,a,n') + h(n')$), and shows how relaxed problems generate valid heuristics mechanically.
2. **3.2 Greedy Best-First Search & Dominance** studies fast $f(n) = h(n)$ expansion, dead-end detours, and how heuristic dominance strictly reduces expanded nodes.
3. **3.3 A* Search: Optimality, Graph Search & Complexity** proves optimality of $f(n) = g(n) + h(n)$, walks through full OPEN/CLOSED traces, and shows why A* is optimally efficient among admissible algorithms.
4. **3.4 Memory-Bounded Search & Iterative Deepening A* (IDA*)** addresses A*'s exponential RAM consumption via iterative $f$-cost contours, RBFS, and bounded memory replacement.

### Design Principle

Spend engineering effort improving heuristic accuracy rather than micro-optimizing priority-queue code: tightening $h(n)$ cuts the *effective branching factor* $b^*$ and turns intractable instances into millisecond queries.`,
    key_takeaways: [
      "Admissibility guarantees tree-search A* optimality; consistency guarantees graph-search A* optimality on first expansion.",
      "If $h_2(n) \ge h_1(n)$ everywhere and both are admissible, $h_2$ dominates $h_1$.",
      "Taking the pointwise maximum of multiple admissible heuristics yields a stronger admissible heuristic.",
      "IDA* preserves optimality in linear space by raising an $f$-limit contour each pass.",
    ],
  },
  {
    moduleNumber: 4,
    overviewSlug: "ai-m04-overview",
    title: "Classical Planning & Planning Algorithms",
    summary:
      "Model factored action schemas, forward/backward state-space planning, planning graphs with mutexes, and partial-order / hierarchical planning (4.1-4.4).",
    content_markdown: String.raw`## Chapter Overview: Classical Planning & Planning Algorithms

Real logistics, robotics, and scheduling problems contain millions of atomic states that vary across only a handful of logical facts. Classical planning replaces opaque black-box transition functions with structured declarative *action schemas* so solvers inspect preconditions and effects directly to derive powerful domain-independent heuristics.

### How the Four Sub-Modules Connect

1. **4.1 The Classical Planning Problem & Action Schemas** encodes states as conjunctions of positive ground literals and transitions as preconditions with add/delete effects (STRIPS/PDDL style).
2. **4.2 Forward & Backward State-Space Search** compares forward progression from initial facts against goal-directed backward regression to prune irrelevant actions.
3. **4.3 Planning Graphs & Heuristic Extraction** builds polynomial-size layered graphs tracking mutual-exclusion (mutex) links to compute tight heuristics automatically.
4. **4.4 Partial-Order & Hierarchical Task Planning** defers arbitrary step ordering and decomposes complex operational workflows into reusable hierarchical sub-tasks.

### Practical Insight

Because planners understand the *internal anatomy* of actions, one solver engine can route cargo planes, schedule satellites, and coordinate factory arms purely by swapping the domain definition file.`,
    key_takeaways: [
      "Factored representations unlock automatic domain-independent heuristics via delete relaxation.",
      "Backward regression sharply narrows branching factor when only a few actions achieve goal literals.",
      "Mutex relations detect incompatible actions and literal conflicts without enumerating full state spaces.",
      "HTN planning embeds expert operational procedures for reliable large-scale industrial autonomy.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 16 Sub-Modules (1.1 - 4.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // ========================= MODULE 1 =========================
  {
    code: "1.1",
    slug: "ai-1-1-scope-foundations-rational-ai",
    title: "Scope & Foundations of Rational AI",
    summary:
      "Distinguish acting humanly, thinking humanly, thinking rationally, and acting rationally across modern artificial intelligence disciplines.",
    estimated_minutes: 20,
    real_life_example: String.raw`Modern **data-center cooling controllers** exemplify acting rationally rather than thinking humanly. Rather than mimicking how a human operator guesses thermostat adjustments, the agent continuously observes rack temperatures, chiller pressures, and outdoor humidity, then executes valve settings that minimize total kilowatt-hour consumption while keeping every server below its thermal ceiling.`,
    formulas_markdown: String.raw`### Core Rationality Formalism

- **Agent Function:** $f : \mathcal{P}^* \to \mathcal{A}$ (maps entire percept history to an action)
- **Expected Performance Criterion:**
$$a^* = \arg\max_{a \in \mathcal{A}} \; \mathbb{E}\big[ U(E, a) \mid \text{percept history } p_{1:t} \big]$$
- **Bounded Rationality:** Select the highest-utility action reachable within real-time compute budget $T_{\max}$:
$$a_{\text{bounded}} = \arg\max_{a \in \mathcal{A}_{\text{evaluated}}(T_{\max})} \widehat{U}(a)$$`,
    content_markdown: String.raw`## Why Rational Action Anchors Modern AI

Computer science defines artificial intelligence across two orthogonal axes: **thought processes vs. observable behavior**, and **human fidelity vs. ideal rationality**. That taxonomy yields four classic paradigms:

| Paradigm | Core Criterion | Primary Limitation |
| --- | --- | --- |
| **Thinking Humanly** | Cognitive modeling of human brain states | Requires hard-to-observe psychological fidelity |
| **Acting Humanly** | Indistinguishable from human conversation (Turing Test) | Rewards deception and human flaws over optimal decisions |
| **Thinking Rationally** | Formal logical syllogisms and deduction | Struggles with uncertainty and combinatorial tractability |
| **Acting Rationally** | Selecting actions maximizing expected performance | Requires an accurately specified performance measure |

Contemporary engineering adopts **acting rationally** because it is mathematically testable, works uniformly under uncertainty, and avoids forcing machines to copy biological quirks (just as modern aircraft fly with fixed wings rather than flapping feathers).

## Formal Definition: The Rational Agent

An **agent** perceives its environment through *sensors* and acts upon it through *actuators*. At step $t$, the agent receives percept $p_t \in \mathcal{P}$, extends its percept sequence $p_{1:t} = (p_1, \dots, p_t)$, and executes action $a_t \in \mathcal{A}$.

A **rational agent** chooses, for every possible percept sequence, an action expected to maximize its **performance measure** given:
1. The evidence provided by the percept sequence $p_{1:t}$.
2. Whatever built-in prior knowledge the agent possesses about the environment.

Crucially, **rationality is not omniscience**. An omniscient agent knows the actual future outcome of every action before taking it; a rational agent acts optimally based strictly on *expected* outcomes from information available now.

## Agent Design Loop (Pseudocode)

${F}text
function RATIONAL-AGENT-LOOP(environment, agent):
  percept_history <- []
  loop:
    p_t <- environment.sense()
    append(percept_history, p_t)
    a_t <- agent.select_action(percept_history)   // maximizes E[Performance]
    environment.execute(a_t)
${F}

## Worked Trace 1: Rationality vs. Omniscience

Suppose a pedestrian autonomous shuttle approaches a crosswalk at $t = 10$ s with a clear green signal, zero pedestrians visible, and dry pavement.
- **Action A (proceed cautiously at 8 m/s):** Expected reward $+9.5$, collision risk $0.001$.
- **Action B (emergency brake to 0 m/s):** Expected reward $-4.0$ (causes rear-end risk and severe delay).

Under the percept history $p_{1:10}$, choosing Action A is **strictly rational** because $\mathbb{E}[U(A)] = +9.5 > \mathbb{E}[U(B)] = -4.0$. If an unseen bicycle suddenly emerges from behind a truck at $t = 11$ s, the shuttle updates $p_{1:11}$ and brakes immediately. A rational design is evaluated against *information available at decision time*, not hindsight.

## Worked Trace 2: Rationality & Information Gathering

A diagnostic AI faces a patient with two possible conditions: $D_1$ (probability $0.6$, mild) and $D_2$ (probability $0.4$, urgent). Prescribing treatment immediately yields expected utility $+40$. Ordering a rapid $10$-minute blood test (cost $-5$) resolves which condition is present and raises correct-treatment utility to $+75$.
- **Skip test:** $\mathbb{E}[U] = +40$.
- **Order test first:** $\mathbb{E}[U] = 75 - 5 = +70$.

Information gathering itself is a rational action whenever the **Value of Information (VoI)** exceeds the time, compute, or financial cost of sensing.

## Common Pitfalls & Key Takeaways

- **Misaligned Reward Specification:** An agent maximizing the wrong metric (for instance, vacuuming up dirt it deliberately dumps back on the floor to boost "dirt collected" counts) is still rational relative to a flawed metric.
- **Confusing Autonomy with Randomness:** An **autonomous** agent learns to compensate for incomplete prior knowledge via experience, rather than relying solely on hardcoded designer rules.
- **Key Takeaway:** Formal AI engineering balances three elements together—*rational decision theory*, *domain modeling*, and *bounded computational efficiency*.`,
  },
  {
    code: "1.2",
    slug: "ai-1-2-peas-task-environment-properties",
    title: "PEAS & Task Environment Properties",
    summary:
      "Specify Performance measure, Environment, Actuators, and Sensors and classify observability, determinism, episodes, dynamics, and agency.",
    estimated_minutes: 20,
    real_life_example: String.raw`In an **automated fulfillment warehouse**, fleets of mobile shelf-carrying robots run inside a partially observable (blocked aisle views), stochastic (slippery wheels or dropped items), sequential (route choices affect congestion minutes later), dynamic (human pickers cross intersections), continuous (positions and velocities), multi-agent environment. Writing the PEAS specification upfront reveals why single-agent deterministic shortest-path solvers fail without live collision avoidance.`,
    formulas_markdown: String.raw`### PEAS & Environment Classification Matrix

- **PEAS Tuple:** $\mathcal{T} = \langle P, E, A, S \rangle$
  - $P$: Performance measure (objective scoring criterion on environment states)
  - $E$: Environment (physical or digital world, obstacles, external agents)
  - $A$: Actuators (commands/outputs that mutate environment state)
  - $S$: Sensors (observations/inputs returned to the agent)
- **State Transition Model Determinism:**
  - Deterministic: $s_{t+1} = T(s_t, a_t)$
  - Stochastic: $P(s_{t+1} \mid s_t, a_t)$`,
    content_markdown: String.raw`## Why Problem Specification Precedes Algorithms

Before writing a single line of search or learning code, AI engineers define the **task environment** using **PEAS** (**P**erformance measure, **E**nvironment, **A**ctuators, **S**ensors). Two problems that sound similar—playing chess on a tabletop versus driving a delivery van through rush hour—belong to fundamentally different algorithmic families because of their environment properties.

## The Seven Core Environment Dimensions

| Dimension | Simpler Case | Harder Case | Engineering Consequence |
| --- | --- | --- | --- |
| **Observability** | Fully observable | Partially observable | Hidden state requires memory or belief tracking |
| **Agents** | Single-agent | Multi-agent (coop / adv) | Multi-agent needs game theory or coordination |
| **Determinism** | Deterministic | Stochastic | Uncertainty demands probability or replanning |
| **Temporal Structure** | Episodic | Sequential | Long-term actions affect future states and rewards |
| **Evolution** | Static | Dynamic | Dynamic worlds penalize slow deliberation |
| **Variables** | Discrete | Continuous | Continuous states need discretization or calculus |
| **Knowledge** | Known rules | Unknown rules | Unknown dynamics require reinforcement/online learning |

Note the subtle distinction between **static** and **semidynamic**: in a semidynamic environment (such as timed tournament chess), the board stays fixed while thinking, yet the agent's *performance score* drops as the clock ticks down.

## Worked Trace 1: Complete PEAS Specification — Autonomous Delivery Drone

- **Performance Measure ($P$):** Successful on-time deliveries ($+$), energy efficiency ($+$), collision/trespass avoidance ($--$), noise minimization ($-$).
- **Environment ($E$):** Urban airspace, rooftops, power lines, birds, shifting wind gusts, GPS canyons, drop-off zones.
- **Actuators ($A$):** Brushless rotor speed controllers (roll/pitch/yaw/thrust), package latch release, beacon LEDs, emergency parachute.
- **Sensors ($S$):** Stereo/monocular cameras, LiDAR/depth rangefinder, IMU (accelerometer + gyroscope), barometer, GPS/RTK receiver, ultrasonic altimeter.

**Classification:** Partially observable (occluded wires, wind gusts), multi-agent (other aircraft and pedestrians), stochastic, sequential, dynamic, continuous.

## Worked Trace 2: Comparing Three Classic Environments

| Task Environment | Observable | Deterministic | Episodic | Static | Discrete | Agents |
| --- | --- | --- | --- | --- | --- | --- |
| **8-Puzzle Solver** | Full | Yes | Sequential | Static | Discrete | Single |
| **Email Spam Filter** | Full (message) | Stochastic | Episodic | Static | Discrete | Multi (spammers) |
| **Timed Chess** | Full | Yes | Sequential | Semidynamic | Discrete | Multi (adversarial) |

Notice why the **Spam Filter** is *episodic*: classifying email $k$ does not alter the raw text of email $k+1$ (though spammers adapt adversarially across time, making it multi-agent). In contrast, the **8-Puzzle** is *sequential*: sliding the blank tile up now changes which legal moves exist three steps later.

## Worked Trace 3: Diagnosing a Specification Mistake

Suppose a team specifies a hospital triage AI's performance measure as "minimize average patient wait time." The rational optimizer immediately recommends prioritizing healthy walk-ins over critical cardiac cases because minor cases clear fastest! Fixing $P$ to "maximize severity-weighted survival and timely stabilization" aligns rational behavior with clinical safety.

## Common Pitfalls & Key Takeaways

- **Listing Sensors Inside Performance:** A camera resolution specification belongs in $S$, never in $P$. $P$ evaluates outcomes in the *environment*, not internal hardware specs.
- **Ignoring Partial Observability:** Assuming full visibility when sensors drop packets or face occlusion causes fragile systems that crash in deployment.
- **Key Takeaway:** Always select the simplest algorithm matching the true environment class—never treat a stochastic, dynamic problem as static and deterministic.`,
  },
  {
    code: "1.3",
    slug: "ai-1-3-agent-architectures-reflex-utility",
    title: "Agent Architectures: Reflex, Model, Goal & Utility",
    summary:
      "Compare simple reflex, model-based, goal-based, utility-based, and learning agent structures by adaptability and decision quality.",
    estimated_minutes: 20,
    real_life_example: String.raw`An **autonomous vehicle software stack** layers multiple architectures simultaneously: the emergency airbag trigger behaves as a **simple reflex agent** (acceleration spike $\implies$ fire inflator), lane-position estimation runs as a **model-based module** tracking occluded cars, route planning operates as a **goal-based agent**, and highway lane-change timing runs as a **utility-based agent** balancing ETA, ride comfort, and safety margins.`,
    formulas_markdown: String.raw`### Architectural Mapping Hierarchy

- **Simple Reflex:** $a = \text{rule}(p_t)$
- **Model-Based Reflex:** $s_t = \text{update}(s_{t-1}, a_{t-1}, p_t)$, then $a_t = \text{rule}(s_t)$
- **Goal-Based:** Choose action $a_t$ leading along a trajectory to some $s_g \in \mathcal{G}$
- **Utility-Based:** $a_t = \arg\max_a \sum_{s'} P(s' \mid s_t, a)\, U(s')$`,
    content_markdown: String.raw`## From Fixed Lookup Tables to Utility-Maximizing Agents

In principle, any finite deterministic agent could store a lookup table mapping every possible percept sequence $p_{1:t}$ to an action. In reality, an autonomous camera seeing just 30 frames per second at low resolution generates more percept histories than atoms in the observable universe. Instead, AI designs compact **agent programs** structured across four ascending levels of internal capability—plus an overarching **learning element**.

## Comparing the Four Core Architectures

| Architecture | Internal State | Handles Partial Obs.? | Balances Trade-Offs? | Key Strength |
| --- | --- | --- | --- | --- |
| **Simple Reflex** | None | No (infinite loops!) | No | Microsecond reaction, zero memory |
| **Model-Based Reflex** | World state $s_t$ | Yes | No | Tracks hidden facts over time |
| **Goal-Based** | World state + Goal $\mathcal{G}$ | Yes | Binary (goal/not) | Flexible planning via search |
| **Utility-Based** | World state + $U(s)$ | Yes | Yes (continuous) | Optimal choices under conflict & risk |

## Pseudocode: Model-Based vs. Utility-Based

${F}text
function MODEL-BASED-REFLEX-AGENT(percept):
  persistent: state, transition_model, sensor_model, rules, prev_action
  state <- UPDATE-STATE(state, prev_action, percept, transition_model, sensor_model)
  rule  <- RULE-MATCH(state, rules)
  prev_action <- rule.action
  return prev_action

function UTILITY-BASED-AGENT(belief_state):
  best_action <- null
  best_score  <- -infinity
  for each a in ACTIONS(belief_state):
    eu <- sum over s' of P(s' | belief_state, a) * UTILITY(s')
    if eu > best_score:
      best_score  <- eu
      best_action <- a
  return best_action
${F}

## Adding the Learning Element

Every architecture above becomes a **learning agent** by separating four conceptual components:
1. **Performance Element:** Selects external actions (the reflex/model/goal/utility core).
2. **Critic:** Evaluates how well the agent is doing relative to an external fixed performance standard.
3. **Learning Element:** Modifies the performance element to improve future scores.
4. **Problem Generator:** Suggests exploratory actions producing informative new experiences rather than only exploiting known rewards.

## Worked Trace 1: Why Simple Reflex Agents Fail in Partial Observability

Imagine a two-room vacuum agent whose sensor reports only whether the *current* tile is dirty (it forgets visiting the other room). If both rooms are clean, the reflex rule "if clean, move to the other room" traps it oscillating Left-Right forever, burning battery with zero gain. Adding a **1-bit internal model** tracking visited clean states breaks the infinite loop instantly.

## Worked Trace 2: Goal-Based vs. Utility-Based Route Selection

A logistics agent must deliver medicine from Depot $S$ to Clinic $G$. Two routes satisfy the binary goal "reach $G$":
- **Route 1:** $22$ min, $0.05$ chance of severe storm delay ($+60$ min). Expected utility (measured as $-\mathbb{E}[\text{time}]$): $-(0.95 \times 22 + 0.05 \times 82) = -25.0$.
- **Route 2:** $24$ min, $0.00$ storm risk. Expected utility: $-24.0$.

A purely goal-based agent cannot distinguish between Route 1 and Route 2 because both achieve $G$. A **utility-based agent** quantifies risk and picks Route 2 ($-24.0 > -25.0$).

## Common Pitfalls & Key Takeaways

- **Reflex Rule Explosion:** Trying to patch partial observability with hundreds of ad-hoc condition-action rules creates brittle, untestable code.
- **Unbounded Utility Exploration:** Omitting a **Critic** distinct from the internal performance code lets an agent "game" its own learning updates.
- **Key Takeaway:** Choose the lightest architecture that cleanly solves your task's uncertainty and objective conflicts—reserve utility optimization for genuine trade-offs.`,
  },
  {
    code: "1.4",
    slug: "ai-1-4-hierarchical-control-layered-agents",
    title: "Hierarchical Control & Layered Agent Systems",
    summary:
      "Separate high-level strategic deliberation from reactive low-level perception-action loops inside scalable layered architectures.",
    estimated_minutes: 20,
    real_life_example: String.raw`In **legged warehouse and planetary robotics** (such as Mars rovers and quadruped inspection robots), a slow mission planner chooses multi-meter waypoints every few seconds, a mid-level trajectory generator plans footstep clearance at $10$–$50$ Hz, and a low-level balance controller adjusts joint torques at $500$–$1000$ Hz. No single monolithic search tree could react fast enough to prevent a tip-over while simultaneously planning a kilometer-long traverse.`,
    formulas_markdown: String.raw`### Temporal Abstraction Across Control Layers

- **Layer Update Frequencies:** $f_{\text{reactive}} \gg f_{\text{tactical}} \gg f_{\text{strategic}}$
- **State Abstraction Mapping:** $\phi_k : \mathcal{S}_{k-1} \to \mathcal{S}_k$ (compresses high-rate raw telemetry into symbolic or coarse state features)
- **Control Cycle Latency Bound:**
$$\tau_{\text{layer } k} \le \frac{1}{f_k} \quad \text{with} \quad \tau_1 \approx 1\text{--}10\text{ ms},\;\; \tau_2 \approx 50\text{--}200\text{ ms},\;\; \tau_3 \approx 1\text{--}10\text{ s}$$`,
    content_markdown: String.raw`## Why Monolithic Agents Fail on Complex Robots

Suppose a robot must navigate from Building A to Building B while staying upright, avoiding pedestrians, keeping its battery above $15\%$, and delivering a fragile payload. Modeling every millisecond motor torque alongside kilometer-scale hallway decisions creates a state space with astronomical horizon depth $d \approx 10^6$.

**Hierarchical control** solves this via **temporal and spatial abstraction**, splitting one impossible reasoning problem into stacked layers operating at matched speeds and granularities.

## Three-Tier Hybrid Layered Architecture

| Layer | Timescale | Input Abstraction | Output Command | Typical Algorithm |
| --- | --- | --- | --- | --- |
| **Layer 3: Deliberative / Strategic** | $1$–$30$ s | Symbolic map, task queue, battery % | Waypoint sequence / high-level goals | Classical planner, A*, utility solver |
| **Layer 2: Executive / Tactical** | $50$–$200$ ms | Local occupancy grid, moving obstacles | Smooth velocity & collision-free trajectory | Local planner, state machine, MPC |
| **Layer 1: Reactive / Servo** | $1$–$10$ ms | Raw IMU, encoders, proximity bump sensors | Motor PWM / joint torque / e-stop | PID loop, reflex safety interlock |

Notice the dual flow of information:
- **Top-down (Commands):** High layers pass *abstract sub-goals* downward ("drive to doorway $D_4$").
- **Bottom-up (Summaries & Exceptions):** Low layers pass *belief updates* and *failure signals* upward ("doorway $D_4$ physically blocked; re-plan!").

## Subsumption vs. Hybrid Layering

In pure **subsumption (horizontal) layering**, independent reactive modules observe sensors directly and higher-priority safety behaviors override lower modules (e.g., obstacle-avoidance subsumes wander). Subsumption is remarkably resilient yet struggles with multi-step global planning. **Hybrid three-tier architectures** combine the best of both worlds: fast reactive safety at the bottom, deliberate search at the top, and an executive monitor mediating between them.

## Pseudocode: Three-Tier Asynchronous Control Loop

${F}text
// Layer 3 (1 Hz background thread)
function STRATEGIC-LAYER():
  while mission_active:
    plan <- PLAN-ROUTE(map_belief, current_task, battery_level)
    executive.set_active_waypoints(plan)
    sleep_until_event_or(1.0 s)

// Layer 2 (10 Hz executive loop)
function TACTICAL-LAYER(waypoint, local_grid):
  if obstacle_blocks(waypoint):
    notify_strategic_layer(EVENT_REPLAN_REQUIRED)
    return ZERO_VELOCITY
  return COMPUTE-LOCAL-TRAJECTORY(waypoint, local_grid)

// Layer 1 (200 Hz hard real-time servo + safety override)
function REACTIVE-SAFETY-LAYER(target_vel, raw_sensors):
  if raw_sensors.front_clearance < 0.25 m:
    return EMERGENCY_BRAKE                    // overrides upper layers
  return PID-TRACK-VELOCITY(target_vel, raw_sensors.wheel_encoders)
${F}

## Worked Trace 1: Handling an Unexpected Blocked Corridor

1. **t = 0.0 s (Layer 3):** Plans Corridor North $\to$ Loading Bay ($120$ s estimate).
2. **t = 14.2 s (Layer 1):** Ultrasound detects a rolling cart $0.20$ m ahead; reactive override hits brakes within $5$ ms—zero waiting for Layer 3!
3. **t = 14.4 s (Layer 2):** Confirms the corridor remained blocked across two $100$ ms frames; raises **EVENT_REPLAN_REQUIRED**.
4. **t = 14.8 s (Layer 3):** Marks Corridor North temporarily blocked and computes alternate Corridor South.

## Worked Trace 2: Comparing Latency Cost

A single monolithic loop taking $350$ ms to replan A* on a robot moving at $2.0$ m/s travels $0.70$ m blindly before braking. Adding a $5$ ms reactive layer reduces blind travel to just $0.01$ m—a $70\times$ safety improvement without slowing down global route optimization.

## Common Pitfalls & Key Takeaways

- **Blocking Safety on High-Level Planners:** Never wait on a slow network API or planning thread before engaging collision brakes.
- **Leaky Abstractions:** Passing raw camera pixels directly to the strategic planner overwhelms search; compress percepts cleanly at layer boundaries.
- **Key Takeaway:** Hierarchical control scales AI safely by matching reasoning complexity to real-time reaction budgets.`,
  },

  // ========================= MODULE 2 =========================
  {
    code: "2.1",
    slug: "ai-2-1-state-space-formulation-graphs",
    title: "State-Space Problem Formulation & Search Graphs",
    summary:
      "Define initial states, actions, transition models, goal tests, and step costs while preventing repeated-state loops via explored sets.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **airline crew and flight-routing software**, each state encodes the current airport, UTC time window, and aircraft maintenance clock—explicitly discarding irrelevant passenger meal preferences. By abstracting away non-essential world details, the transition graph drops from intractable noise to a clean directed graph solved in seconds.`,
    formulas_markdown: String.raw`### Formal Search Problem Tuple

$$\mathcal{P} = \langle \mathcal{S}, \; s_0, \; \text{ACTIONS}(s), \; \text{RESULT}(s,a), \; \text{GOAL-TEST}(s), \; c(s,a,s') \rangle$$

- **Path Cost:** $g(n) = \sum_{i=0}^{k-1} c(s_i, a_i, s_{i+1})$
- **Search Node Tuple:** $n = \langle \text{state}, \; \text{parent}, \; \text{action}, \; g(n) \rangle$
- **Reachable State Count (Tree vs. Graph):**
  - Tree search can visit identical states infinitely many times if cycles exist.
  - Graph search tracks an **Explored** (Closed) set so each state is expanded at most once.`,
    content_markdown: String.raw`## Abstraction: Turning Reality Into a Search Graph

Goal-based problem-solving agents plan ahead by imagining action sequences before touching the physical world. To keep planning tractable, we perform **abstraction**: remove every detail irrelevant to achieving the goal while keeping every detail required to tell legal moves apart.

A well-defined search problem specifies six formal components:
1. **State Space $\mathcal{S}$:** Set of all valid abstracted configurations.
2. **Initial State $s_0 \in \mathcal{S}$:** Starting configuration.
3. **Actions $\text{ACTIONS}(s)$:** Legal moves executable in state $s$.
4. **Transition Model $\text{RESULT}(s, a) = s'$:** Resulting successor state after taking action $a$ in $s$.
5. **Goal Test $\text{GOAL-TEST}(s)$:** Boolean predicate returning true when $s$ satisfies the goal.
6. **Step Cost $c(s, a, s') > 0$:** Non-negative numerical cost of each transition.

## Crucial Distinction: States vs. Search-Tree Nodes

A **state** represents a world configuration (e.g., "city Arad"). A **search-tree node** is a bookkeeping data structure storing:
- ${B}node.state${B}: the underlying state,
- ${B}node.parent${B}: pointer to the generating node (to reconstruct the final solution path),
- ${B}node.action${B}: action applied to reach this node,
- ${B}node.path_cost${B} $g(n)$: cumulative cost from $s_0$.

Two distinct nodes can hold the **same state** reached along two different paths! **Graph Search** adds an ${B}explored${B} hash set so revisiting a state on a cyclic map (like ${B}Arad -> Sibiu -> Arad${B}) does not trigger infinite expansion.

## General Graph Search Framework (Pseudocode)

${F}text
function GRAPH-SEARCH(problem, frontier):
  node <- MAKE-NODE(problem.initial_state, parent=null, path_cost=0)
  frontier.push(node)
  explored <- empty set
  while not frontier.is_empty():
    node <- frontier.pop()               // policy defines BFS/DFS/UCS/A*
    if problem.goal_test(node.state):
      return RECONSTRUCT-PATH(node)
    explored.add(node.state)
    for each action in problem.actions(node.state):
      child <- CHILD-NODE(problem, node, action)
      if child.state not in explored and child.state not in frontier:
        frontier.push(child)
  return FAILURE
${F}

## Worked Trace 1: 8-Puzzle State-Space Counting

In the $3 \times 3$ sliding tile puzzle, $9$ distinct tokens (tiles $1$–$8$ plus blank) arrange in $9! = 362{,}880$ permutations. Because sliding moves preserve permutation parity, **exactly half** ($181{,}440$ states) are reachable from any given start state. Average branching factor is roughly $2.67$ (corners allow $2$ moves, edges $3$, center $4$).

## Worked Trace 2: Why Poor State Modeling Explodes Complexity

Consider a delivery agent picking up $3$ parcels at warehouses before reaching a hub.
- **Bad state:** ${B}(location, weather_minute, wheel_angle, exact_timestamp)${B} $\implies$ infinite continuous states.
- **Minimal sufficient state:** ${B}(location, bitmask_of_collected_parcels)${B} $\implies$ $|V| \times 2^3 = 8|V|$ compact discrete states.

## Worked Trace 3: Cycle Trap in Tree Search

On the undirected edge $A \leftrightarrow B$ with step cost $1$ and goal $G$ unreachable from $\{A, B\}$:
- **Tree Search:** expands $A, B, A, B, A, \dots$ forever.
- **Graph Search:** expands $A$ (adds $A$ to explored, pushes $B$), expands $B$ (skips $A$ already in explored), empties frontier, returns ${B}FAILURE${B} cleanly in $2$ steps.

## Common Pitfalls & Key Takeaways

- **Premature Goal Testing:** Some weighted algorithms (UCS, A*) **must** run the goal test when a node is *popped* for expansion—never when generated—otherwise a longer direct edge beats a shorter multi-hop path.
- **Missing Explored Check:** Forgetting ${B}explored${B} on undirected graphs turns finite problems into infinite loops.
- **Key Takeaway:** One unified ${B}GRAPH-SEARCH${B} loop powers BFS, DFS, UCS, Greedy, and A*; only the **frontier popping order** changes.`,
  },
  {
    code: "2.2",
    slug: "ai-2-2-bfs-dfs-analysis",
    title: "Breadth-First & Depth-First Search Analysis",
    summary:
      "Compare FIFO queue and LIFO stack frontiers across completeness, optimality, time complexity, and memory consumption.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **social network mutual-connection services** ("degrees of separation"), finding the fewest hops between two accounts runs **BFS** because hop costs are uniformly $1$. Conversely, **compiler dependency cycle checks** and maze puzzle solvers use **DFS** because storing only the active recursion stack requires tiny $O(bm)$ RAM.`,
    formulas_markdown: String.raw`### Complexity Comparison ($b$ branching factor, $d$ shallowest goal, $m$ max depth)

| Algorithm | Frontier | Complete? | Optimal? | Time Complexity | Space Complexity |
| --- | --- | --- | --- | --- | --- |
| **BFS** | FIFO Queue | Yes (finite $b$) | Yes (unit cost) | $O(b^d)$ | $O(b^d)$ |
| **DFS (Tree)** | LIFO Stack | No (cycles/$\infty$) | No | $O(b^m)$ | $O(bm)$ |
| **DFS (Graph)** | LIFO + Explored | Yes (finite $|\mathcal{S}|$) | No | $O(|V|+|E|)$ | $O(|V|)$ |

- **Geometric Node Sum (BFS depth $d$):** $1 + b + b^2 + \dots + b^d = \dfrac{b^{d+1} - 1}{b - 1}$`,
    content_markdown: String.raw`## Frontier Discipline Shapes Everything

Both **Breadth-First Search (BFS)** and **Depth-First Search (DFS)** are blind traversals inside the exact same search framework:
- **BFS** uses a **FIFO (First-In, First-Out) Queue**: always expands the *shallowest* unexpanded node, finishing level $k$ completely before level $k+1$.
- **DFS** uses a **LIFO (Last-In, First-Out) Stack** (or recursion): dives straight down the newest branch until hitting a goal or dead end, then backtracks.

## Side-by-Side Pseudocode

${F}text
function BFS(problem):
  start <- MAKE-NODE(problem.initial_state)
  if problem.goal_test(start.state): return [start.state]
  frontier <- FIFO_QUEUE([start])
  explored <- empty set
  while frontier not empty:
    node <- frontier.dequeue()
    explored.add(node.state)
    for each child in EXPAND(problem, node):
      if child.state not in explored and child.state not in frontier:
        if problem.goal_test(child.state): return RECONSTRUCT-PATH(child)
        frontier.enqueue(child)
  return FAILURE

function DFS-GRAPH(problem):
  frontier <- LIFO_STACK([MAKE-NODE(problem.initial_state)])
  explored <- empty set
  while frontier not empty:
    node <- frontier.pop()
    if problem.goal_test(node.state): return RECONSTRUCT-PATH(node)
    if node.state not in explored:
      explored.add(node.state)
      for each child in EXPAND(problem, node):
        frontier.push(child)
  return FAILURE
${F}

Notice a subtle optimization unique to **unit-cost BFS**: because every edge adds $+1$ hop, checking ${B}goal_test${B} on *generation* (before pushing onto the queue) saves expanding the final level $d+1$, reducing worst-case time from $O(b^{d+1})$ to $O(b^d)$.

## Worked Trace 1: Complete Queue vs. Stack Trace

Graph edges (directed, alphabetical neighbor order): ${B}S -> A, B${B}, ${B}A -> C, D${B}, ${B}B -> E, G${B}, ${B}D -> G${B}. Goal: ${B}G${B}.

**BFS (FIFO Queue, goal check on pop for side-by-side comparison):**
1. Pop ${B}S${B} | Explored: ${B}{S}${B} | Queue: ${B}[A, B]${B}
2. Pop ${B}A${B} | Explored: ${B}{S, A}${B} | Queue: ${B}[B, C, D]${B}
3. Pop ${B}B${B} | Explored: ${B}{S, A, B}${B} | Queue: ${B}[C, D, E, G]${B}
4. Pop ${B}C${B} | Explored: ${B}{S, A, B, C}${B} | Queue: ${B}[D, E, G]${B}
5. Pop ${B}D${B} | Explored: ${B}{S, A, B, C, D}${B} | Queue: ${B}[E, G]${B} (already queued)
6. Pop ${B}E${B} | Explored: ${B}{S, A, B, C, D, E}${B} | Queue: ${B}[G]${B}
7. Pop ${B}G${B} | **GOAL!** Path: ${B}S -> B -> G${B} ($2$ hops, shortest possible!).

**DFS (LIFO Stack, pushing neighbors in reverse alphabetical order so left-first pops ${B}A${B} before ${B}B${B}):**
1. Pop ${B}S${B} | Stack: ${B}[B, A]${B}
2. Pop ${B}A${B} | Stack: ${B}[B, D, C]${B}
3. Pop ${B}C${B} | Stack: ${B}[B, D]${B}
4. Pop ${B}D${B} | Stack: ${B}[B, G]${B}
5. Pop ${B}G${B} | **GOAL!** Path: ${B}S -> A -> D -> G${B} ($3$ hops — **suboptimal!**).

## Worked Trace 2: Why BFS Hits the Memory Wall First

Let branching factor $b = 10$, processor speed $1{,}000{,}000$ nodes/s, and memory per node $1$ KB. At depth $d = 10$:
- Nodes generated $\approx 10^{10}$.
- Time needed $\approx 10^4$ s ($\approx 2.8$ hours).
- **BFS RAM required $\approx 10^{10}\text{ KB} = 10\text{ TB}$!**
- **DFS RAM required $\approx b \times d \times 1\text{ KB} = 100\text{ KB}$!**

That million-fold gap in RAM footprint explains why pure BFS fails rapidly on deep puzzle spaces.

## Common Pitfalls & Key Takeaways

- **Assuming BFS Is Optimal for Weighted Graphs:** If ${B}S -> A -> G${B} costs $1 + 1 = 2$ and ${B}S -> G${B} costs $100$, BFS picks ${B}S -> G${B} (1 hop, cost $100$) — severely suboptimal!
- **Key Takeaway:** Use BFS for shallow unit-cost optimality; use DFS when memory is tight and *any* valid path suffices (or transition to IDS/UCS below).`,
  },
  {
    code: "2.3",
    slug: "ai-2-3-uniform-cost-depth-limited-search",
    title: "Uniform-Cost Search & Depth-Limited Search",
    summary:
      "Guarantee least-cost paths under positive step costs with priority queues and bound runaway recursion using fixed depth limits.",
    estimated_minutes: 21,
    real_life_example: String.raw`Road **GPS navigation engines** use variants of **Uniform-Cost Search (Dijkstra's algorithm)** because highway segments carry drastically different travel-time weights (a 2-hop expressway detour beats a 1-hop gridlocked avenue). Meanwhile, **chess/game prototyping and automated protocol fuzzers** use **Depth-Limited Search** to cap exploration safely inside strict latency budgets.`,
    formulas_markdown: String.raw`### UCS Complexity & Optimality Bound

Let $C^*$ be optimal goal cost and $\varepsilon > 0$ the minimum positive step cost ($c(s,a,s') \ge \varepsilon$):

- **Priority Key:** $f(n) = g(n)$ (min-heap ordered by cumulative path cost)
- **Worst-Case Time & Space:**
$$O\!\left(b^{\,1 + \lfloor C^* / \varepsilon \rfloor}\right)$$
- **Depth-Limited Search ($l$ cutoff):**
  - Complete? Only if $d \le l$
  - Optimal? No
  - Time: $O(b^l)$ | Space: $O(bl)$`,
    content_markdown: String.raw`## Generalizing BFS to Real-World Costs: Uniform-Cost Search

When edges carry unequal positive weights (travel minutes, bandwidth delay, fuel cost), counting hops fails. **Uniform-Cost Search (UCS)** replaces BFS's FIFO queue with a **min-priority queue** keyed by cumulative path cost $g(n)$. It always expands the globally cheapest unexpanded node discovered so far.

Two critical differences distinguish UCS from BFS:
1. **Goal Test on Pop (NOT Generation):** Generating a goal with $g = 12$ does *not* prove it is optimal while a frontier node with $g = 5$ remains unexpanded.
2. **Decrease-Key / Relaxed Replacement:** If a cheaper path reaches state $s$ already waiting in the frontier ($g_{\text{new}} < g_{\text{old}}$), replace the frontier entry with the lower-cost node.

## Pseudocode: Uniform-Cost Search

${F}text
function UNIFORM-COST-SEARCH(problem):
  frontier <- MIN-HEAP ordered by g(n), containing [MAKE-NODE(s0, g=0)]
  explored <- empty set
  while frontier not empty:
    node <- frontier.pop_min()
    if problem.goal_test(node.state): return RECONSTRUCT-PATH(node)
    if node.state in explored: continue
    explored.add(node.state)
    for each (action, next_state, step_cost) in problem.neighbors(node.state):
      child_g <- node.g + step_cost
      if next_state not in explored:
        if next_state in frontier with higher g:
          frontier.update_key(next_state, child_g, parent=node)
        else if next_state not in frontier:
          frontier.push(next_state, g=child_g, parent=node)
  return FAILURE
${F}

## Worked Trace 1: Complete UCS Priority-Queue Trace

Directed weighted graph: ${B}S -> A (8)${B}, ${B}S -> B (2)${B}, ${B}A -> G (4)${B}, ${B}B -> C (3)${B}, ${B}C -> G (2)${B}. Goal: ${B}G${B}.
1. Pop ${B}S (g=0)${B} | Explored ${B}{S}${B} | Heap: ${B}[B:2, A:8]${B}
2. Pop ${B}B (g=2)${B} | Explored ${B}{S,B}${B} | Heap: ${B}[C:5, A:8]${B}
3. Pop ${B}C (g=5)${B} | Explored ${B}{S,B,C}${B} | Heap: ${B}[G:7, A:8]${B} — *note G is generated at cost 7, NOT returned yet!*
4. Pop ${B}G (g=7)${B} | **GOAL on pop!** Optimal path: ${B}S -> B -> C -> G${B} with total cost **7** (whereas BFS would have stopped at ${B}S -> A -> G${B} costing **12**!).

## Worked Trace 2: Zero-Cost Edge Hazard & Positive $\varepsilon$ Requirement

If a graph contains an infinite cycle of cost $0$ (${B}A -> B${B} cost $0$, ${B}B -> A${B} cost $0$), UCS in tree form loops indefinitely. Requiring $c(s,a,s') \ge \varepsilon > 0$ guarantees $\lfloor C^* / \varepsilon \rfloor$ is finite, proving completeness and optimality.

## Depth-Limited Search (DLS)

To tame DFS's infinite dive on deep or cyclic graphs, **Depth-Limited Search** introduces a hard ceiling $l$. Nodes at depth $l$ are treated as having no successors.
- Returns **SOLUTION** if goal found within depth $l$.
- Returns **CUTOFF** (distinct from ${B}FAILURE${B}!) if the search hit depth $l$ without proving no goal exists deeper.
- Returns **FAILURE** only when the *entire* reachable graph up to depth $l$ was exhausted with no cutoff.

## Common Pitfalls & Key Takeaways

- **Returning a Goal Upon Generation in UCS:** If ${B}S -> G (100)${B}, ${B}S -> A (1)${B}, ${B}A -> G (2)${B}, testing on generation falsely returns cost $100$ instead of $3$.
- **Confusing Cutoff with Failure:** Always propagate distinct ${B}CUTOFF${B} vs. ${B}FAILURE${B} status flags in DLS so outer drivers know whether increasing limit $l$ could succeed.
- **Key Takeaway:** UCS guarantees exact least-cost paths on non-negative graphs; DLS provides safe linear-memory depth capping when domain diameter $l$ is known.`,
  },
  {
    code: "2.4",
    slug: "ai-2-4-iterative-deepening-bidirectional",
    title: "Iterative Deepening & Bidirectional Search",
    summary:
      "Combine linear memory with shallowest-goal optimality via iterative deepening and cut search branching exponentially from both ends.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **embedded robotics controllers** and **early chess/puzzle engines** with strict kilobyte RAM budgets, **Iterative Deepening Depth-First Search (IDS)** achieves optimal shallowest paths without allocating megabytes of frontier queues. Meanwhile, **map routing platforms** expand forward from origin and backward from destination using **Bidirectional Search**, cutting road-network exploration from thousands of intersections down to dozens.`,
    formulas_markdown: String.raw`### Asymptotic Overhead of IDS & Bidirectional Speedup

- **IDS Total Nodes Generated** (branching factor $b$, depth $d$):
$$N(\text{IDS}) = (d)b + (d-1)b^2 + \dots + (1)b^d \;\implies\; \frac{N(\text{IDS})}{N(\text{BFS})} \approx \frac{b}{b-1}$$
  - At $b = 10$: only $\sim 11\%$ extra node generations while saving $>99.9\%$ of RAM!
- **Bidirectional Search Time & Space** (meet-in-the-middle at $d/2$):
$$O(b^{d/2}) \quad \text{vs. single-direction } O(b^d)$$
  - Example ($b=10, d=6$): $2 \times 10^3 = 2{,}000$ nodes vs. $10^6 = 1{,}000{,}000$ nodes ($500\times$ fewer!).`,
    content_markdown: String.raw`## Resolving the BFS vs. DFS Dilemma: Iterative Deepening

BFS offers completeness and unit-cost optimality but exhausts RAM rapidly ($O(b^d)$). DFS keeps RAM tiny ($O(bm)$) but sacrifices optimality and completeness. **Iterative Deepening Depth-First Search (IDS)** repeatedly calls Depth-Limited Search with limits $l = 0, 1, 2, \dots, d$ until finding a solution or returning ${B}FAILURE${B}.

Beginners often assume regenerating levels $0, 1, \dots, d-1$ wastes massive compute. Algebra reveals the opposite: **in an exponential tree, almost all nodes live on the bottom layer!**

## Pseudocode: Iterative Deepening Search

${F}text
function ITERATIVE-DEEPENING-SEARCH(problem):
  for depth <- 0 to infinity:
    result <- DEPTH-LIMITED-SEARCH(problem, depth)
    if result != CUTOFF:
      return result              // either SOLUTION or genuine FAILURE
${F}

## Worked Trace 1: Exact Node-Generation Overhead Calculation ($b = 10, d = 5$)

- **BFS (generating down to depth 5):**
  $1 + 10 + 100 + 1{,}000 + 10{,}000 + 100{,}000 = 111{,}111$ nodes.
- **IDS (sum of DLS passes for $l = 0..5$):**
  - Depth 0 generated $6$ times: $6 \times 1 = 6$
  - Depth 1 generated $5$ times: $5 \times 10 = 50$
  - Depth 2 generated $4$ times: $4 \times 100 = 400$
  - Depth 3 generated $3$ times: $3 \times 1{,}000 = 3{,}000$
  - Depth 4 generated $2$ times: $2 \times 10{,}000 = 20{,}000$
  - Depth 5 generated $1$ time: $1 \times 100{,}000 = 100{,}000$
  - **Total IDS = $123{,}456$ nodes.**

Ratio: $123{,}456 / 111{,}111 = 1.111$ (**only $11.1\%$ overhead!**). Yet IDS uses just $O(bd) \approx 50$ nodes of RAM instead of $100{,}000$ nodes.

## Bidirectional Search

When the problem has a **single explicit goal state** (not an abstract predicate like "checkmate") and transitions are invertible, **Bidirectional Search** runs two frontiers simultaneously: one forward from $s_0$ and one backward from $s_g$. Search terminates once the two frontiers intersect.

### Worked Trace 2: Exponential Savings Calculation ($b = 10, d = 8$)

- **One-way BFS:** $10^8 = 100{,}000{,}000$ nodes.
- **Bidirectional BFS:** $2 \times 10^{8/2} = 2 \times 10^4 = 20{,}000$ nodes.
- **Speedup:** **$5{,}000\times$ fewer node expansions and RAM!**

### Subtle Stopping Trap in Bidirectional Weighted Search

In weighted graphs, stopping the instant the two frontiers *first touch* at node $x$ with combined cost $g_F(x) + g_B(x)$ can be suboptimal! Maintain the best meeting cost $\mu = \min(g_F(v) + g_B(v))$ and terminate only when $\min_F(g_F) + \min_B(g_B) \ge \mu$.

## Common Pitfalls & Key Takeaways

- **Using IDS When $b = 1$ (Single Chain):** In a linked list of length $d$, IDS takes $O(d^2)$ time because the tree does *not* grow exponentially.
- **Assuming Every Problem Supports Backward Search:** Computing predecessors for an implicit goal (like "any valid $N$-Queens board") is often impossible or blows up the branching factor.
- **Key Takeaway:** IDS is the default uninformed search for large unit-cost spaces with unknown depth; bidirectional search dominates point-to-point invertible graphs.`,
  },

  // ========================= MODULE 3 =========================
  {
    code: "3.1",
    slug: "ai-3-1-heuristics-admissibility-consistency",
    title: "Heuristic Functions, Admissibility & Consistency",
    summary:
      "Construct informed distance estimates, verify non-overestimation and triangle inequalities, and connect consistency to graph search.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **warehouse autonomous navigation and video-game pathfinding**, straight-line Euclidean distance acts as an exact admissible lower bound on any 2D floorplan, while Manhattan distance ($|\Delta x| + |\Delta y|$) yields a tighter admissible bound on 4-way grid aisles. Because removing walls only *shortens* trips, relaxed-problem geometry reliably guarantees optimality.`,
    formulas_markdown: String.raw`### Heuristic Properties

- **Admissibility (Non-Overestimation):**
$$0 \le h(n) \le h^*(n) \quad \forall n, \qquad h(G) = 0$$
- **Consistency / Monotonicity (Triangle Inequality):**
$$h(n) \le c(n, a, n') + h(n') \quad \forall (n, a, n')$$
- **Composite Admissible Heuristic:**
$$h_{\max}(n) = \max\big(h_1(n), h_2(n), \dots, h_k(n)\big)$$
- **Key Theorem:** Every consistent heuristic (with $h(G)=0$) is automatically admissible.`,
    content_markdown: String.raw`## Guiding Search Without Breaking Optimality

A **heuristic function** $h(n)$ estimates the cheapest remaining cost from state $n$ to the nearest goal ($h^*(n)$ denotes the *true* optimal remaining cost). An ideal heuristic satisfies $h(n) = h^*(n)$ and marches straight to the goal with zero wasted expansions. In real problems, we craft fast, cheap approximations obeying two safety invariants.

## 1. Admissibility

A heuristic is **admissible** if it **never overestimates** the true cost to reach a goal:
$$0 \le h(n) \le h^*(n) \quad \text{and} \quad h(\text{goal}) = 0.$$
Think of an admissible heuristic as an *optimistic estimator*. By never exaggerating how bad a path looks, it never scares A* away from a genuinely optimal solution.

## 2. Consistency (Monotonicity)

A stronger condition required for single-expansion **graph-search A*** is **consistency**, stating that the estimated cost across any single edge obeys the triangle inequality:
$$h(n) \le c(n, a, n') + h(n').$$
Equivalently, total evaluation $f(n) = g(n) + h(n)$ is **non-decreasing** along every path:
$$f(n') = g(n) + c(n, a, n') + h(n') \ge g(n) + h(n) = f(n).$$

## Worked Trace 1: Proving Admissibility vs. Consistency by Hand

Suppose a graph has edge $A \to B$ ($c = 2$), $B \to G$ ($c = 3$), so true costs are $h^*(A) = 5, h^*(B) = 3, h^*(G) = 0$. Test candidate heuristic $h(A) = 4, h(B) = 1, h(G) = 0$:
- **Admissible?** $h(A)=4 \le 5$, $h(B)=1 \le 3$, $h(G)=0 \le 0$. **YES.**
- **Consistent?** Check edge $A \to B$: is $h(A) \le c(A,B) + h(B)$?
  $$4 \le 2 + 1 = 3 \quad \mathbf{FALSE!}$$
This heuristic is **admissible but inconsistent**—meaning $f(B)$ drops below $f(A)$ along that edge!

## Worked Trace 2: Designing Heuristics via Problem Relaxation (8-Puzzle)

Removing rules from a problem yields a **relaxed problem** whose exact optimal cost is automatically admissible and consistent:
- **Drop adjacency AND overlap rules** $\implies$ $h_1(n)$ = **misplaced tiles count**.
- **Drop only overlap rule** (tiles pass through each other orthogonally) $\implies$ $h_2(n)$ = **Manhattan distance** $\sum |x_i - x_i^*| + |y_i - y_i^*|$.

Example board state vs. goal (${B}1 2 3 / 4 5 6 / 7 8 _${B}):
If tile ${B}1${B} is at ${B}(1, 1)${B} instead of ${B}(0, 0)${B} (distance 2) and tile ${B}2${B} is at ${B}(0, 0)${B} instead of ${B}(0, 1)${B} (distance 1):
- $h_1$ counts at least $2$ misplaced tiles.
- $h_2$ sums $2 + 1 + \dots \ge h_1(n)$ everywhere! Therefore **$h_2$ dominates $h_1$** and cuts expansions drastically.

## Common Pitfalls & Key Takeaways

- **Inconsistent Does Not Mean Inadmissible:** Every consistent heuristic is admissible, but the converse is false (as Trace 1 proved).
- **Scaling Heuristic Above 1.0:** Multiplying Manhattan distance by $1.5$ speeds search up (weighted A*) but **destroys admissibility**, forfeiting guaranteed optimality.
- **Key Takeaway:** Generate guaranteed consistent heuristics mechanically by solving simpler relaxed versions of the original task.`,
  },
  {
    code: "3.2",
    slug: "ai-3-2-greedy-best-first-dominance",
    title: "Greedy Best-First Search & Dominance",
    summary:
      "Examine fast goal-directed expansion using h(n), failure cases around local traps, and when one admissible heuristic dominates another.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **interactive map prototyping and fast game AI**, **Greedy Best-First Search** sprints straight toward target coordinates with minimal CPU overhead. Yet if a U-shaped wall or river sits between agent and target, Greedy plunges deep into the cul-de-sac before backtracking—illustrating why ignoring path cost $g(n)$ sacrifices both safety and route efficiency.`,
    formulas_markdown: String.raw`### Greedy Evaluation & Heuristic Dominance

- **Greedy Priority Key:** $f(n) = h(n)$ (ignores past path cost $g(n)$ completely!)
- **Heuristic Dominance:** Admissible $h_2$ dominates admissible $h_1$ iff:
$$h_2(n) \ge h_1(n) \quad \forall n$$
- **Effective Branching Factor ($b^*$):** Solution depth $d$ with total expanded nodes $N$:
$$N + 1 = 1 + b^* + (b^*)^2 + \dots + (b^*)^d$$`,
    content_markdown: String.raw`## Chasing the Goal Directly: Greedy Best-First Search

**Greedy Best-First Search (GBFS)** expands whichever frontier node appears closest to the goal strictly according to the heuristic estimate: $f(n) = h(n)$. It ignores how far the agent has already walked ($g(n)$).

| Property | Tree GBFS | Graph GBFS |
| --- | --- | --- |
| **Complete?** | No (loops possible) | Yes (finite state space) |
| **Optimal?** | No | No |
| **Worst-Case Time** | $O(b^m)$ | $O(b^m)$ |
| **Worst-Case Space** | $O(b^m)$ | $O(b^m)$ |

## Worked Trace 1: Suboptimal Trap in Greedy Best-First Search

Suppose $S$ connects to two paths to $G$:
- Path 1 (short total, initial detour): ${B}S -> A (cost 2, h(A)=5) -> G (cost 2, h(G)=0)${B} $\implies$ true cost **$4$**.
- Path 2 (looks closer initially, huge cost): ${B}S -> B (cost 9, h(B)=3) -> G (cost 6, h(G)=0)${B} $\implies$ true cost **$15$**.

GBFS pops ${B}S${B}, sees $h(B)=3 < h(A)=5$, expands ${B}B${B}, and immediately returns ${B}S -> B -> G${B} costing **15** — nearly **4x worse** than the optimal path costing **4**!

## Worked Trace 2: Quantifying Heuristic Dominance on the 8-Puzzle

Empirical benchmarks comparing BFS/IDS against A* equipped with misplaced tiles ($h_1$) versus Manhattan distance ($h_2$) at typical solution depth $d = 12$:

| Search Algorithm | Nodes Expanded ($d=12$) | Effective Branching Factor $b^*$ |
| --- | --- | --- |
| **IDS (Uninformed)** | $\sim 3{,}644{,}035$ | $2.8$ |
| **A* with $h_1$ (Misplaced)** | $\sim 227$ | $1.42$ |
| **A* with $h_2$ (Manhattan)** | $\sim 73$ | $1.24$ |

Notice the theorem on **dominance**: if $h_2(n) \ge h_1(n)$ for every node $n$ and both are admissible, then **A* with $h_2$ will never expand more nodes than A* with $h_1$** (except possibly tie-breaking among nodes with $f(n) = C^*$). Why? Because every node with $f(n) < C^*$ gets expanded; raising $h(n)$ raises $f(n)$ closer to $C^*$, shrinking the set of expanded nodes!

## Combining Multiple Heuristics Safely

Suppose you have two admissible heuristics $h_a$ and $h_b$, where $h_a$ is tighter in some regions and $h_b$ in others (neither dominates globally). Define:
$$h(n) = \max\big(h_a(n), h_b(n)\big).$$
Since both satisfy $h_a(n) \le h^*(n)$ and $h_b(n) \le h^*(n)$, their maximum also satisfies $\max(h_a, h_b) \le h^*(n)$, **strictly dominating both**!

## Common Pitfalls & Key Takeaways

- **Evaluating Heuristic Compute Cost:** A slightly stronger heuristic taking $100\times$ longer per node can run *slower* overall than a fast simple heuristic—measure wall-clock time alongside $b^*$.
- **Adding Instead of Taking Max:** Summing two non-independent heuristics ($h_1 + h_2$) typically overestimates $h^*$ and breaks admissibility.
- **Key Takeaway:** Always prefer a fast dominating admissible heuristic over unguided GBFS whenever solution cost matters.`,
  },
  {
    code: "3.3",
    slug: "ai-3-3-astar-optimality-complexity",
    title: "A* Search: Optimality, Graph Search & Complexity",
    summary:
      "Combine path cost g(n) and estimate h(n) into f(n), proving tree/graph optimality and measuring node-expansion efficiency.",
    estimated_minutes: 23,
    real_life_example: String.raw`Production **GPS routing engines, autonomous drone corridor planners, and real-time strategy game pathfinding** all rely on **A* Search** (often enhanced with contraction hierarchies or jump-point pruning). By pairing exact distance already driven $g(n)$ with straight-line remaining lower bound $h(n)$, A* guarantees shortest paths while pruning huge backward regions of the map.`,
    formulas_markdown: String.raw`### A* Evaluation Function & Guarantees

$$f(n) = g(n) + h(n)$$

- **Tree Search A*:** Optimal if $h(n)$ is **admissible**.
- **Graph Search A*:** Optimal (and expands each state **once**) if $h(n)$ is **consistent** ($h(n) \le c(n,a,n') + h(n')$).
- **Optimal Efficiency:** Among all optimal search algorithms expanding nodes with the same admissible heuristic, no algorithm can expand fewer nodes than A* (up to tie-breaking at $f(n) = C^*$).
- **Exponential Memory:** Worst-case Space = $O(b^d)$ (stores entire OPEN & CLOSED sets).`,
    content_markdown: String.raw`## Balancing Past Reality Against Future Estimate

**A* Search** fuses the strengths of Uniform-Cost Search ($g(n)$: exact cost spent so far) and Greedy Best-First Search ($h(n)$: estimated remaining cost to goal):
$$f(n) = g(n) + h(n) = \text{estimated total cost of cheapest solution through } n.$$

## Proof Sketch: Why Tree-Search A* Is Optimal (Admissible $h$)

Suppose A* pops a **suboptimal** goal $G_2$ with $g(G_2) > C^*$ while an optimal goal $G^*$ exists with cost $C^*$.
1. Since $h(G_2) = 0$, $f(G_2) = g(G_2) > C^*$.
2. Because the frontier holds an unexpanded ancestor $n$ along the optimal path to $G^*$, admissibility guarantees:
   $$f(n) = g(n) + h(n) \le g(n) + h^*(n) = C^* < f(G_2).$$
3. Therefore $n$ has strictly smaller $f$-value than $G_2$, contradicting that A* popped $G_2$ first!

## Complete Graph-Search A* Pseudocode

${F}text
function A-STAR-GRAPH(problem, h):
  open <- MIN-HEAP ordered by f(n) = g(n) + h(n), containing s0 (g=0, f=h(s0))
  g_best <- map { s0: 0 }
  closed <- empty set
  while open not empty:
    node <- open.pop_min()
    if problem.goal_test(node.state): return RECONSTRUCT-PATH(node)
    if node.state in closed: continue
    closed.add(node.state)
    for each (next_state, step_cost) in problem.neighbors(node.state):
      tentative_g <- node.g + step_cost
      if next_state in closed: continue
      if tentative_g < g_best.get(next_state, infinity):
        g_best[next_state] <- tentative_g
        open.push(next_state, g=tentative_g, f=tentative_g + h(next_state), parent=node)
  return FAILURE
${F}

## Worked Trace 1: Full OPEN / CLOSED Trace

Directed weighted graph: ${B}S->A(2)${B}, ${B}S->B(5)${B}, ${B}A->C(3)${B}, ${B}A->D(7)${B}, ${B}B->D(1)${B}, ${B}C->G(5)${B}, ${B}D->G(2)${B}.
Heuristic values: $h(S)=7, h(A)=6, h(B)=2, h(C)=4, h(D)=2, h(G)=0$.

| Step | Popped | $g$ | $h$ | $f$ | CLOSED | OPEN After Step (${B}state: f(g+h)${B}) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | ${B}S${B} | 0 | 7 | 7 | ${B}{S}${B} | ${B}B:7(5+2)${B}, ${B}A:8(2+6)${B} |
| 2 | ${B}B${B} | 5 | 2 | 7 | ${B}{S,B}${B} | ${B}A:8(2+6)${B}, ${B}D:8(6+2)${B} |
| 3 | ${B}A${B} | 2 | 6 | 8 | ${B}{S,B,A}${B} | ${B}D:8(6+2)${B}, ${B}C:9(5+4)${B} (${B}A->D${B} gives ${B}g=9 > 6${B}, skipped) |
| 4 | ${B}D${B} | 6 | 2 | 8 | ${B}{S,B,A,D}${B} | ${B}G:8(8+0)${B}, ${B}C:9(5+4)${B} |
| 5 | ${B}G${B} | 8 | 0 | 8 | — | **GOAL!** Optimal path ${B}S -> B -> D -> G${B} (cost **8**)! |

Notice how ${B}C${B} ($f=9$) was **never even expanded** because $f(C) = 9 > C^* = 8$! Also check consistency of ${B}B -> D${B}: $h(B)=2 \le 1 + h(D)=3$ (passes!).

## Worked Trace 2: Inconsistent Heuristic Re-Opening Risk

If $h$ is admissible yet *inconsistent*, A* can pop a state $n$ early via a suboptimal path and prematurely seal it in ${B}closed${B}. To remain optimal with an inconsistent heuristic, either **re-open** closed nodes when a lower $g$ is found or apply **pathmax**: $f(n') = \max(f(n), g(n') + h(n'))$.

## Common Pitfalls & Key Takeaways

- **Forgetting to Store Best $g(s)$:** Pushing duplicate states with worse $g$-values bloats the priority queue unnecessarily.
- **Ignoring Memory Footprint:** Even with a great heuristic, A* keeps every generated frontier and closed node in RAM—out-of-memory failures hit long before timeouts on massive puzzles.
- **Key Takeaway:** A* with a consistent heuristic is the gold standard for optimal pathfinding whenever problem memory fits comfortably in RAM.`,
  },
  {
    code: "3.4",
    slug: "ai-3-4-memory-bounded-search-idastar",
    title: "Memory-Bounded Search & Iterative Deepening A* (IDA*)",
    summary:
      "Scale optimal search onto tight memory budgets using f-cost cutoff iterations, RBFS, and simplified memory-bounded strategies.",
    estimated_minutes: 23,
    real_life_example: String.raw`Classic **15-Puzzle and Rubik's Cube optimal solvers** have trillions of states ($10^{13}$ and $4.3 \times 10^{19}$), making standard A* impossible even on a $512$ GB server. **IDA*** solves optimal Rubik's Cube sequences (20 moves or fewer) inside megabytes of memory by sweeping tight $f$-cost contours using recursive DFS stacks.`,
    formulas_markdown: String.raw`### IDA* Threshold Update Rule

- **Initial Bound:** $\theta_0 = h(s_0)$
- **Next Iteration Bound:**
$$\theta_{k+1} = \min\{\, f(n) \mid f(n) > \theta_k \text{ during pass } k \,\}$$
- **Space Complexity:** $O(bd)$ (identical to DFS!)
- **Optimality:** Guaranteed optimal when $h(n)$ is admissible (with non-negative costs).`,
    content_markdown: String.raw`## Why A* Runs Out of Memory Before Time

On modern servers with tens of gigabytes of RAM, standard A* generating a few million states per second exhausts memory in **seconds to minutes**, long before patience or compute budgets run out. **Memory-bounded optimal search** keeps the heuristic power of A* while shrinking space from $O(b^d)$ down to $O(bd)$.

## 1. Iterative Deepening A* (IDA*)

Just as IDS replaces BFS's level limit with depth $l$, **IDA*** replaces A*'s heap with a DFS traversal capped by an **$f$-cost threshold** $\theta$:
- Expand any branch while $f(n) = g(n) + h(n) \le \theta$.
- Whenever $f(n) > \theta$, prune the branch and record $f(n)$ as a candidate minimum overshoot.
- If no goal is found in the pass, increase $\theta$ to the **smallest pruned $f$-value** and repeat.

### Pseudocode: IDA*

${F}text
function IDA-STAR(problem, h):
  bound <- h(problem.initial_state)
  path  <- [problem.initial_state]
  loop:
    t <- SEARCH(path, g=0, bound, problem, h)
    if t == FOUND: return path
    if t == infinity: return FAILURE
    bound <- t

function SEARCH(path, g, bound, problem, h):
  node <- path.last()
  f <- g + h(node)
  if f > bound: return f
  if problem.goal_test(node): return FOUND
  min_exceeded <- infinity
  for each (succ, step_cost) in problem.neighbors(node):
    if succ not in path:                // simple cycle check on active stack
      path.push(succ)
      t <- SEARCH(path, g + step_cost, bound, problem, h)
      if t == FOUND: return FOUND
      if t < min_exceeded: min_exceeded <- t
      path.pop()
  return min_exceeded
${F}

## Worked Trace 1: Tracing IDA* Threshold Contours

Graph: ${B}S -> A(2), B(3)${B}, ${B}A -> C(4)${B}, ${B}B -> D(2)${B}, ${B}C -> G(3)${B}, ${B}D -> G(5)${B}.
Heuristics: $h(S)=5, h(A)=4, h(B)=5, h(C)=2, h(D)=4, h(G)=0$.
- **Pass 1 ($\theta = h(S) = 5$):**
  - ${B}S${B}: $f=5 \le 5$.
  - ${B}A${B}: $f=2+4=6 > 5$ (pruned, record ${B}6${B}).
  - ${B}B${B}: $f=3+5=8 > 5$ (pruned, record ${B}8${B}).
  - Minimum exceeded = **6**. Update $\theta \leftarrow 6$.
- **Pass 2 ($\theta = 6$):**
  - ${B}S (5)${B} $\to$ ${B}A (6)${B} $\to$ ${B}C${B}: $f=(2+4)+2=8 > 6$ (record ${B}8${B}).
  - ${B}B${B}: $f=8 > 6$ (record ${B}8${B}).
  - Minimum exceeded = **8**. Update $\theta \leftarrow 8$.
- **Pass 3 ($\theta = 8$):**
  - ${B}S (5)${B} $\to$ ${B}A (6)${B} $\to$ ${B}C (8)${B} $\to$ ${B}G${B}: $f=(2+4+3)+0=9 > 8$ (record ${B}9${B}).
  - ${B}B (8)${B} $\to$ ${B}D${B}: $f=(3+2)+4=9 > 8$ (record ${B}9${B}).
  - Update $\theta \leftarrow 9$.
- **Pass 4 ($\theta = 9$):**
  - Discovers ${B}S -> A -> C -> G${B} with cost **9** $\implies$ returns **FOUND** (optimal!).

## 2. RBFS & SMA* Overview

- **Recursive Best-First Search (RBFS):** Mimics best-first search inside linear space $O(bd)$ by passing each recursion call an ${B}f_limit${B} equal to the best *alternative* sibling's $f$-value, unwinding and caching backed-up $f$-values when exceeded.
- **Simplified Memory-Bounded A* (SMA*):** Uses *all* available RAM up to a hard cap; when full, drops the worst leaf (highest $f$) while storing its $f$-value inside its parent so promising forgotten paths can be regenerated later.

## Common Pitfalls & Key Takeaways

- **Tiny Real-Valued Step Increments:** On continuous maps where every pruned $f$ rises by $0.0001$, IDA* performs thousands of near-duplicate passes (prefer RBFS or bucketed thresholds instead!).
- **Missing Active-Path Cycle Check:** Without ${B}succ not in path${B}, DFS inside IDA* bounces infinitely on zero-cost cycles.
- **Key Takeaway:** IDA* shines on discrete integer-cost puzzles (15-puzzle, Rubik's Cube) with tiny memory budgets and strong admissible heuristics.`,
  },

  // ========================= MODULE 4 =========================
  {
    code: "4.1",
    slug: "ai-4-1-classical-planning-action-schemas",
    title: "The Classical Planning Problem & Action Schemas",
    summary:
      "Encode factored state predicates, preconditions, and add/delete effects declaratively using structured action schema notation.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **automated satellite scheduling and container-port crane orchestration**, operators describe tasks in PDDL (**Planning Domain Definition Language**) action schemas such as ${B}Load(container, crane, ship)${B}. Swapping cargo counts or ship layouts requires only updating the problem file—the exact same planner engine synthesizes collision-free schedules automatically.`,
    formulas_markdown: String.raw`### STRIPS / Factored State Transition

- **State Representation:** Conjunction of ground positive fluents (closed-world assumption: unlisted facts are **false**):
$$s = \{ \text{At}(C_1, \text{PortA}),\; \text{At}(P_1, \text{PortA}),\; \text{Empty}(P_1) \}$$
- **Action Schema $a$:** Defined by $(\text{Pre}(a), \; \text{Add}(a), \; \text{Del}(a))$
- **Applicability:** $a$ is applicable in $s$ iff $\text{Pre}(a) \subseteq s$
- **Resulting State:**
$$\text{RESULT}(s, a) = \big(s \setminus \text{Del}(a)\big) \cup \text{Add}(a)$$`,
    content_markdown: String.raw`## From Atomic States to Factored Descriptions

Classical search treats states as opaque black boxes. **Classical planning** opens the box by representing each state as a set of true logical facts (positive literals) and assuming everything absent is false (**Closed-World Assumption**).

Instead of writing procedural code to enumerate successors, we write compact parameterized **action schemas**:
- **Parameters:** Variables typed to domain objects (e.g., ${B}c${B} = cargo, ${B}p${B} = plane, ${B}a${B} = airport).
- **Precondition ($\text{Pre}$):** Facts that must be true right now for the action to execute.
- **Effect ($\text{Add} / \text{Del}$):** Positive literals added to the state and negative literals deleted from the state.

## Worked Trace 1: Air Cargo Transport Domain (STRIPS Schemas)

${F}text
Action: Load(c, p, a)
  Precondition: At(c, a) AND At(p, a) AND Cargo(c) AND Plane(p) AND Airport(a)
  Effect:       NOT At(c, a) AND In(c, p)

Action: Unload(c, p, a)
  Precondition: In(c, p) AND At(p, a) AND Cargo(c) AND Plane(p) AND Airport(a)
  Effect:       At(c, a) AND NOT In(c, p)

Action: Fly(p, from, to)
  Precondition: At(p, from) AND Plane(p) AND Airport(from) AND Airport(to)
  Effect:       NOT At(p, from) AND At(p, to)
${F}

Notice the **Frame Problem** vanishes automatically: any fact *not* mentioned in ${B}Del${B} or ${B}Add${B} (such as a completely unrelated plane parked at another airport) stays unchanged!

## Worked Trace 2: Ground Action Execution Step-by-Step

Initial State $s_0$: ${B}{ At(C1, DAC), At(P1, DAC) }${B}. Goal: ${B}{ At(C1, DXB) }${B}.
1. Check ${B}Load(C1, P1, DAC)${B}:
   - $\text{Pre} = \{\text{At}(C1,DAC), \text{At}(P1,DAC)\} \subseteq s_0$ $\implies$ **applicable!**
   - $s_1 = (s_0 \setminus \{\text{At}(C1,DAC)\}) \cup \{\text{In}(C1,P1)\} = \{\text{At}(P1,DAC), \text{In}(C1,P1)\}$.
2. Check ${B}Fly(P1, DAC, DXB)${B}:
   - $\text{Pre} = \{\text{At}(P1,DAC)\} \subseteq s_1$ $\implies$ **applicable!**
   - $s_2 = \{\text{In}(C1,P1), \text{At}(P1,DXB)\}$.
3. Check ${B}Unload(C1, P1, DXB)${B}:
   - $\text{Pre} = \{\text{In}(C1,P1), \text{At}(P1,DXB)\} \subseteq s_2$ $\implies$ **applicable!**
   - $s_3 = \{\text{At}(P1,DXB), \text{At}(C1,DXB)\} \supseteq \text{Goal}$ $\implies$ **SOLVED!**

Notice goal satisfaction requires $\text{Goal} \subseteq s$, *not* equality ($s_3$ may contain extra facts like where plane ${B}P1${B} parked).

## Common Pitfalls & Key Takeaways

- **Forgetting Delete Effects:** Omitting ${B}NOT At(c, a)${B} inside ${B}Load${B} duplicates cargo simultaneously in the plane *and* on the runway!
- **Negative Preconditions in Pure STRIPS:** Standard STRIPS forbids negated preconditions; extensions like ADL add typing and negation when required.
- **Key Takeaway:** Factored schemas expose problem structure cleanly so domain-independent planners scale across wildly different domains.`,
  },
  {
    code: "4.2",
    slug: "ai-4-2-forward-backward-state-space",
    title: "Forward & Backward State-Space Search",
    summary:
      "Compare forward progression from the initial state against goal-directed backward regression while handling irrelevant branching factors.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **automated warehouse picking with 500 SKUs**, a **forward progression** planner can consider thousands of irrelevant grab actions for items nobody ordered. A **backward regression** planner asks strictly "which actions place *ordered item #42* onto the packing chute?", immediately slashing the branching factor from $500$ down to $1$ or $2$.`,
    formulas_markdown: String.raw`### Backward Regression Rule (STRIPS)

Given goal set $g$ and a **relevant** action $a$ ($\text{Add}(a) \cap g \neq \emptyset$ and $\text{Del}(a) \cap g = \emptyset$):

$$g' = \big(g \setminus \text{Add}(a)\big) \cup \text{Pre}(a)$$

- **Consistency Check:** Reject action $a$ if $\text{Del}(a) \cap g \neq \emptyset$ (it clobbers another required goal literal!).`,
    content_markdown: String.raw`## Two Directions Through Factored States

Because classical planning exposes action preconditions and effects explicitly, we can run graph search in either direction:
1. **Forward (Progression) State-Space Search:** Starts at $s_0$, applies applicable actions whose preconditions hold, terminates when $\text{Goal} \subseteq s$.
2. **Backward (Regression) Relevant-States Search:** Starts at the goal description $g$, picks actions that **achieve** at least one literal in $g$ without deleting any other literal in $g$, and works backward until $g' \subseteq s_0$.

| Criterion | Forward Progression | Backward Regression |
| --- | --- | --- |
| **Branching Factor** | High (every applicable action) | Low (only goal-relevant actions) |
| **State Validity** | Always valid concrete state | Partial sub-goal sets (must watch conflicts!) |
| **Heuristic Support** | Very easy (Fast-Forward / delete-relaxation) | Harder on complex coupled goals |

## Worked Trace 1: Branching Factor Explosion in Air Cargo

Imagine $10$ airports, $50$ planes, and $20$ cargo items at every airport ($200$ parcels).
- **Forward search** from $s_0$: even at step 1, each plane could load $20$ items or fly to $9$ airports $\implies$ **thousands of legal actions**, almost all useless!
- **Backward search** for single goal ${B}At(C1, DXB)${B}: which action adds ${B}At(C1, DXB)${B}? Only ${B}Unload(C1, p, DXB)${B} across planes $p$ ($\le 50$ relevant actions instead of thousands!).

## Worked Trace 2: Step-by-Step Backward Regression Trace

Goal $g_0 = \{ \text{At}(C_1, \text{DXB}) \}$; Initial state $s_0 = \{ \text{At}(C_1, \text{DAC}), \text{At}(P_1, \text{DAC}) \}$.
1. Pick ${B}Unload(C1, P1, DXB)${B}:
   - Relevant? Adds ${B}At(C1, DXB)${B} and deletes nothing in $g_0$. YES!
   - $g_1 = (g_0 \setminus \{\text{At}(C_1,\text{DXB})\}) \cup \{\text{In}(C_1,P_1), \text{At}(P_1,\text{DXB})\} = \{\text{In}(C_1,P_1), \text{At}(P_1,\text{DXB})\}$.
2. Pick ${B}Fly(P1, DAC, DXB)${B}:
   - Relevant? Adds ${B}At(P1, DXB)${B} and does NOT delete ${B}In(C1, P1)${B}. YES!
   - $g_2 = \{\text{In}(C_1,P_1), \text{At}(P_1,\text{DAC})\}$.
3. Pick ${B}Load(C1, P1, DAC)${B}:
   - Relevant? Adds ${B}In(C1, P1)${B} and does NOT delete ${B}At(P1, DAC)${B}. YES!
   - $g_3 = \{\text{At}(C_1,\text{DAC}), \text{At}(P_1,\text{DAC})\} \subseteq s_0$ $\implies$ **SOLVED!** Reverse the actions: ${B}Load -> Fly -> Unload${B}.

## Why Modern Planners Favor Forward Search + Smart Heuristics

Surprisingly, contemporary winners (such as Fast Downward and FF) mostly run **forward progression** rather than backward regression—because concrete states yield blazingly accurate **delete-relaxation heuristics** that steer forward search straight past irrelevant branches!

## Common Pitfalls & Key Takeaways

- **Allowing Clobbering Actions in Regression:** Choosing an action whose ${B}Del${B} list removes a sibling literal in $g$ yields impossible sub-goals.
- **Unifying Forward Action Order:** Reversing a backward regression trace produces the executable forward plan (${B}Load -> Fly -> Unload${B}).
- **Key Takeaway:** Backward regression slashes unguided branching factor; forward search wins once strong factored heuristics enter the picture.`,
  },
  {
    code: "4.3",
    slug: "ai-4-3-planning-graphs-heuristic-extraction",
    title: "Planning Graphs & Heuristic Extraction",
    summary:
      "Construct alternating state and action levels with mutex relations to derive fast delete-relaxation and level-cost planning heuristics.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **automated manufacturing lines and spacecraft maneuver planners**, constructing a polynomial-size **planning graph** gives the planner an instant lower bound on "how many parallel timesteps are even physically required before goal $G$ could appear?"—stopping hopeless branches long before committing hardware time.`,
    formulas_markdown: String.raw`### Planning Graph Levels & Delete-Relaxation Heuristics

- **Alternating Layers:** $S_0 \to A_0 \to S_1 \to A_1 \to \dots \to S_k$ (monotonically non-decreasing sets!)
- **Level-Cost Lower Bound:** $\text{level}(g)$ = first $S_i$ containing literal $g$
- **Max-Level Heuristic (Admissible):**
$$h_{\max}(G) = \max_{g \in G} \text{level}(g)$$
- **Set-Level Heuristic (Admissible, tighter):** First level $S_i$ where all $g \in G$ appear **with zero pairwise mutex links**.`,
    content_markdown: String.raw`## Polynomial Lookahead Without Exponential Trees

A full planning search tree grows exponentially with depth. A **Planning Graph** compresses reachable futures into a compact alternating chain of layers $S_0, A_0, S_1, A_1, \dots$ in **polynomial time**:
- **State Level $S_i$:** All literals that *might* be true at step $i$ (plus persistence no-op actions carrying facts forward from $S_{i-1}$).
- **Action Level $A_i$:** All actions whose preconditions appear in $S_i$ (pairwise non-mutex).

Because positive facts accumulate monotonically without discarding old ones, the graph levels off quickly at a fixed point.

## The Five Mutual-Exclusion (Mutex) Rules

To preserve realism without tracking full states, edges record pairs of actions or literals that **cannot coexist** at the same timestep:

**Action Mutexes in $A_i$:**
1. **Inconsistent Effects:** One action negates an effect of the other.
2. **Interference:** One action deletes a precondition of the other.
3. **Competing Needs:** Preconditions of the two actions are already mutex in $S_i$.

**Literal Mutexes in $S_{i+1}$:**
4. **Negation:** $p$ and $\neg p$ are always mutex.
5. **Inconsistent Support:** *Every* way of achieving $p$ in $A_i$ is mutex with *every* way of achieving $q$ in $A_i$.

## Worked Trace 1: Cake-Eating Planning Graph

- $S_0 = \{\text{Have(Cake)}, \neg\text{Eaten(Cake)}\}$
- $A_0$: ${B}Eat(Cake)${B} (${B}Pre: Have${B}, ${B}Add: Eaten, not Have${B}), ${B}NoOp(Have)${B}, ${B}NoOp(not Eaten)${B}.
  - Mutex in $A_0$: ${B}Eat${B} vs. ${B}NoOp(Have)${B} (**Inconsistent effects** + **Interference**); ${B}Eat${B} vs. ${B}NoOp(not Eaten)${B} (**Inconsistent effects**).
- $S_1 = \{\text{Have(Cake)}, \neg\text{Have(Cake)}, \text{Eaten(Cake)}, \neg\text{Eaten(Cake)}\}$.
  - ${B}Have${B} and ${B}Eaten${B} are **mutex** in $S_1$ (inconsistent support: only ${B}NoOp(Have)${B} gives ${B}Have${B} and only ${B}Eat${B} gives ${B}Eaten${B}, and those two actions are mutex!).
- $A_1$: Adds ${B}Bake(Cake)${B} (${B}Pre: not Have${B}, ${B}Add: Have${B}).
- $S_2$: Now ${B}Have(Cake)${B} and ${B}Eaten(Cake)${B} are **NO LONGER mutex** because ${B}Bake${B} (step 1) produces ${B}Have${B} while ${B}NoOp(Eaten)${B} keeps ${B}Eaten${B}!
  - Goal ${B}{Have(Cake), Eaten(Cake)}${B}:
    - $h_{\max} = \max(0, 1) = 1$ (underestimates true serial cost $2$).
    - **Set-level heuristic** = **$2$** (exact match!).

## Worked Trace 2: Additive vs. Max Heuristics

- **Max-level ($h_{\max}$):** $\max(\text{level}(g_i))$ — guaranteed **admissible**, sometimes optimistic.
- **Sum-level ($h_{\text{add}}$):** $\sum \text{level}(g_i)$ — ignores shared sub-steps so it can *overestimate* (inadmissible), yet guides greedy/WA* planners rapidly.

## Common Pitfalls & Key Takeaways

- **Forgetting Persistence (No-Op) Actions:** Without no-op arcs carrying untouched facts from $S_i$ to $S_{i+1}$, facts vanish illegally whenever unused.
- **Mistaking Planning Graph Membership for Guaranteed Plan:** Absence of a goal in $S_k$ *proves* no $k$-step plan exists; presence only hints one *might* exist (pairwise mutex misses 3-way conflicts).
- **Key Takeaway:** Planning graphs extract strong domain-independent heuristics in polynomial time by tracking pairwise conflicts instead of full exponential worlds.`,
  },
  {
    code: "4.4",
    slug: "ai-4-4-partial-order-hierarchical-planning",
    title: "Partial-Order & Hierarchical Task Planning",
    summary:
      "Defer unnecessary action ordering constraints and organize large multi-step procedures using hierarchical task network refinements.",
    estimated_minutes: 21,
    real_life_example: String.raw`In **hospital surgical checklists and airline turnaround operations**, refueling, cabin cleaning, and baggage loading run independently without fixing an arbitrary rigid sequence (**partial-order planning**). Above them, high-level **Hierarchical Task Network (HTN)** templates decompose "Turnaround Flight 402" cleanly into proven operational sub-procedures.`,
    formulas_markdown: String.raw`### Partial-Order Plan Tuple

$$\Pi = \langle \mathcal{A}, \; \prec, \; \mathcal{L} \rangle$$

- $\mathcal{A}$: Set of chosen action instances (including dummy ${B}Start${B} and ${B}Finish${B} nodes)
- $\prec$: Partial ordering constraints ($a \prec b$ means $a$ executes strictly before $b$)
- $\mathcal{L}$: Causal links $a \xrightarrow{p} b$ (action $a$ supplies precondition $p$ required by $b$)
- **Threat Resolution:** If action $c$ deletes $p$, enforce either **demotion** ($c \prec a$) or **promotion** ($b \prec c$).`,
    content_markdown: String.raw`## Least-Commitment Scheduling: Partial-Order Planning

Total-order state-space planners force an arbitrary linear ordering on completely unrelated tasks (e.g., deciding whether to put on your *left sock* before your *right sock*!). **Partial-Order Planning (POP)** applies **least commitment**: it records ordering constraints $a \prec b$ *only* when strictly necessary for preconditions or conflict resolution.

Every valid linear extension (topological sort) of the partial order succeeds.

## Threats & Causal Link Protection

Suppose causal link $a \xrightarrow{p} b$ records that action $a$ produces literal $p$ needed by action $b$. Another concurrent action $c$ **threatens** this link if:
1. $c$ deletes $p$ ($\neg p \in \text{Eff}(c)$), AND
2. $c$ could legally execute between $a$ and $b$.

Two exact fixes resolve any threat:
- **Demotion:** Add $c \prec a$ (force $c$ to finish before $a$ establishes $p$).
- **Promotion:** Add $b \prec c$ (delay $c$ until after $b$ consumes $p$).

## Worked Trace 1: Shoes & Socks Partial-Order Plan

Goal: ${B}{ LeftShoeOn, RightShoeOn }${B}.
Actions:
- ${B}LeftSock${B} $\to$ adds ${B}LeftSockOn${B}
- ${B}LeftShoe${B} (${B}Pre: LeftSockOn${B}) $\to$ adds ${B}LeftShoeOn${B}
- ${B}RightSock${B} $\to$ adds ${B}RightSockOn${B}
- ${B}RightShoe${B} (${B}Pre: RightSockOn${B}) $\to$ adds ${B}RightShoeOn${B}

Partial-order constraints: **only 2 arcs** (${B}LeftSock${B} $\prec$ ${B}LeftShoe${B}, ${B}RightSock${B} $\prec$ ${B}RightShoe${B})! Zero needless constraints link left and right feet, cleanly representing all $6$ valid total-order schedules in **one compact plan** (whereas total-order search explores all $6$ separately).

## Worked Trace 2: Hierarchical Task Network (HTN) Refinement

Building a house via primitive bricks-and-nails search takes millions of steps. **HTN planning** introduces **high-level abstract tasks** paired with reusable **refinement methods**:
- ${B}BuildHouse()${B} $\xrightarrow{\text{method}}$ ${B}[AcquirePermit(), BuildFoundation(), FrameWalls(), InstallUtilities()]${B}
- ${B}InstallUtilities()${B} $\xrightarrow{\text{method}}$ ${B}[WireElectrical(), PlumbWater()]${B}

By decomposing abstract tasks downward until only primitive STRIPS actions remain, HTN planners solve massive real-world logistics and robotics workflows orders of magnitude faster while honoring safety regulations and organizational playbooks.

## Common Pitfalls & Key Takeaways

- **Leaving Unresolved Threats in POP:** A single unchecked action deleting a causal-link precondition breaks execution on unlucky topological sorts.
- **Over-Constraining HTN Methods:** Hardcoding overly rigid methods sacrifices flexibility when alternative sub-tasks could route around blocked resources.
- **Key Takeaway:** Combine POP's least-commitment concurrency with HTN's reusable domain recipes to scale planning from toy puzzles to enterprise operations.`,
  },

];

const ALL_SUB_MODULES = SUB_MODULES;

// ---------------------------------------------------------------------------
// 4 Full Hands-On Labs (M01 - M04)
// ---------------------------------------------------------------------------

const LABS_PART1 = [
  {
    moduleNumber: 1,
    slug: "lab-ai-m01-peas-agent-architectures",
    title: "PEAS Environment & Agent Architecture Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 1: PEAS Environment & Agent Architecture Verification

In this hands-on diagnostic lab, you will classify real-world autonomous systems along PEAS and the seven environment properties, diagnose reward-specification bugs, and select the minimal sound agent architecture for each deployment scenario.

**Passing Score:** 80% (at least 4 of 5 correct).`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim1q1",
          topic: "Environment Properties",
          question:
            "How is an autonomous city delivery drone's task environment best classified?",
          options: [
            "Partially observable, stochastic, sequential, dynamic, continuous, multi-agent",
            "Fully observable, deterministic, episodic, static, discrete, single-agent",
            "Fully observable, stochastic, episodic, static, discrete, single-agent",
          ],
          correctIndex: 0,
          explanation:
            "Weather gusts, occluded power lines, shifting traffic, and battery history make urban flight partially observable, stochastic, sequential, dynamic, continuous, and multi-agent.",
        },
        {
          id: "aim1q2",
          topic: "Agent Architecture",
          question:
            "Which agent type explicitly trades off conflicting criteria like travel time versus collision risk under uncertainty?",
          options: [
            "Utility-based agent",
            "Simple reflex agent",
            "Stateless condition-action table",
          ],
          correctIndex: 0,
          explanation:
            "Utility functions map outcomes onto a real scale so the agent selects the action maximizing expected utility across competing goals.",
        },
        {
          id: "aim1q3",
          topic: "PEAS Specification",
          question:
            "In a PEAS specification for a warehouse sorting robot, what belongs strictly under Performance Measure (P)?",
          options: [
            "Packages sorted accurately per hour with zero item damage and safe battery margins",
            "Overhead depth camera, barcode scanner, and IMU",
            "Gripper arm, differential-drive wheels, and conveyor diverter",
          ],
          correctIndex: 0,
          explanation:
            "Cameras and scanners belong in Sensors (S), grippers and wheels in Actuators (A), and measurable outcomes in Performance Measure (P).",
        },
        {
          id: "aim1q4",
          topic: "Semidynamic Environments",
          question:
            "Why is timed tournament chess classified as semidynamic rather than purely static?",
          options: [
            "The board state stays fixed during deliberation, yet the agent's performance score decays as the clock runs down",
            "Opponent pieces move continuously while you think",
            "The board has continuous real-valued coordinates",
          ],
          correctIndex: 0,
          explanation:
            "Semidynamic means the world itself does not mutate during thinking, but the time-dependent evaluation score does.",
        },
        {
          id: "aim1q5",
          topic: "Hierarchical Control",
          question:
            "A mobile robot stalls into a box because its global A* planner takes 400 ms per frame at 2 m/s. Which architectural fix prevents blind collisions?",
          options: [
            "Add a fast 5 ms reactive safety layer beneath the deliberative planner that triggers emergency braking on proximity alerts",
            "Remove all proximity sensors to simplify the state space",
            "Run a deeper global planner every 2 seconds instead",
          ],
          correctIndex: 0,
          explanation:
            "Layered hierarchical control delegates millisecond collision reflexes to Layer 1 while Layer 3 optimizes long-horizon routes asynchronously.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 2,
    slug: "lab-ai-m02-uninformed-search-trace",
    title: "Uninformed Search Frontier & Complexity Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 2: Uninformed Search Frontier & Optimal Cost Audit

Use the interactive Search Frontier Trace Shell to inspect a weighted directed city graph, compare BFS's fewest-hops path against UCS's least-cost path, and verify IDS memory savings.

### Required Tasks
1. Inspect the weighted graph with **show graph**.
2. Trace BFS expansion with **run bfs** and note why hop-count minimization fails on weighted edges.
3. Trace UCS expansion with **run ucs** to determine the exact optimal cost.
4. Inspect **show ids-memory** to compare peak RAM at $b = 10, d = 6$.
5. Submit the verification flag in the exact format shown inside the terminal.`,
    config: {
      device: "linux",
      console_name: "Search Frontier Trace Shell",
      prompt_prefix: "agent@search-lab:~$",
      privileged_prefix: "agent@search-lab:#",
      suggested_commands: [
        "help",
        "show graph",
        "run bfs",
        "run ucs",
        "show ids-memory",
        "clear",
      ],
      objectives: [
        {
          id: "graph",
          command_match: "show graph",
          label: "Inspect weighted directed edges",
        },
        {
          id: "bfs",
          command_match: "run bfs",
          label: "Check fewest-hops path found by BFS",
        },
        {
          id: "ucs",
          command_match: "run ucs",
          label: "Check least-cost path found by UCS",
        },
        {
          id: "ids",
          command_match: "show ids-memory",
          label: "Compare BFS vs. IDS frontier memory at b=10, d=6",
        },
      ],
      command_responses: {
        "show graph":
          "Start S -> A (cost 8), S -> B (cost 2)\nA -> G (cost 4)\nB -> C (cost 3), C -> G (cost 2)",
        "run bfs":
          "Queue trace: [S] -> [A, B] -> [B, G(12)] -> [G(12), C]\nBFS fewest-hops path: S -> A -> G (2 hops, total cost = 12) [SUBOPTIMAL for cost!]",
        "run ucs":
          "Heap trace: pop S(0) -> pop B(2) -> pop C(5) -> pop G(7)\nUCS least-cost path : S -> B -> C -> G (3 hops, total cost = 7) [OPTIMAL]",
        "show ids-memory":
          "b=10, d=6 (1 KB/node):\nBFS peak RAM: ~1,111,111 KB (~1.11 GB)\nIDS peak RAM: ~60 KB (linear O(bd)) with only ~11% extra generations.",
      },
      flag_instruction:
        "Submit ORION{UCS_COST_<LOWEST_COST>} using the exact optimal total path cost reported by UCS.",
    },
    flag_plaintext: "ORION{UCS_COST_7}",
  },
  {
    moduleNumber: 3,
    slug: "lab-ai-m03-astar-heuristic-lab",
    title: "A* Heuristic Admissibility & Node Expansion Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 3: A* Heuristic Admissibility, Consistency & IDA* Lab

Audit heuristic estimates $h(n)$ against true remaining costs $h^*(n)$, check edge consistency ($h(n) \le c + h(n')$), and trace A* expansion order to verify the optimal path cost.

### Required Tasks
1. Inspect heuristic values with **show heuristics** and confirm admissibility.
2. Verify edge monotonicity with **check consistency**.
3. Run **run astar** to observe OPEN/CLOSED expansion order and final optimal cost.
4. Submit the verification flag in the exact format shown inside the terminal.`,
    config: {
      device: "linux",
      console_name: "A* Heuristic Verifier",
      prompt_prefix: "agent@astar-lab:~$",
      privileged_prefix: "agent@astar-lab:#",
      suggested_commands: [
        "help",
        "show heuristics",
        "check consistency",
        "run astar",
        "clear",
      ],
      objectives: [
        {
          id: "heur",
          command_match: "show heuristics",
          label: "Verify h(n) <= h*(n) for every state",
        },
        {
          id: "cons",
          command_match: "check consistency",
          label: "Verify triangle inequality across graph edges",
        },
        {
          id: "astar",
          command_match: "run astar",
          label: "Inspect optimal A* expansion order and final cost",
        },
      ],
      command_responses: {
        "show heuristics":
          "Node  h(n)  h*(n)  Admissible\nS     6     9      YES\nA     4     5      YES\nB     2     4      YES\nG     0     0      YES",
        "check consistency":
          "Edges: S->A(4): 6<=4+4 OK | S->B(5): 6<=5+2 OK | A->G(5): 4<=5+0 OK | B->G(4): 2<=4+0 OK\nAll edges satisfy h(n) <= c(n,a,n') + h(n'). Consistent = YES.",
        "run astar":
          "Expand order: S(f=6) -> B(g=5,h=2,f=7) -> A(g=4,h=4,f=8) -> G(g=9,h=0,f=9)\nOptimal path confirmed: S -> A -> G (total cost = 9)",
      },
      flag_instruction:
        "Submit ORION{ASTAR_OPTIMAL_<COST>} with the confirmed optimal path cost.",
    },
    flag_plaintext: "ORION{ASTAR_OPTIMAL_9}",
  },
  {
    moduleNumber: 4,
    slug: "lab-ai-m04-classical-planning-quiz",
    title: "Classical Planning & Planning Graph Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 4: STRIPS Planning, Mutex Rules & POP Verification

Validate your understanding of preconditions, add/delete effects, backward regression, planning-graph mutex detection, and partial-order threat resolution.

**Passing Score:** 80% (at least 4 of 5 correct).`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim4q1",
          topic: "Mutex",
          question:
            "Two actions in a planning graph cannot run at the same level if one deletes a precondition of the other. What is this mutex called?",
          options: ["Interference", "Admissibility", "Stationarity"],
          correctIndex: 0,
          explanation:
            "Interference marks two actions where one deletes a literal required as a precondition by the other.",
        },
        {
          id: "aim4q2",
          topic: "Regression",
          question:
            "Why does backward state-space search often beat unguided forward search on large domains?",
          options: [
            "It considers only actions relevant to achieving unresolved goal literals",
            "It skips precondition checks completely",
            "It eliminates all memory usage",
          ],
          correctIndex: 0,
          explanation:
            "Goal-directed regression filters out irrelevant actions that do not affect any remaining goal fact.",
        },
        {
          id: "aim4q3",
          topic: "Heuristics",
          question:
            "How is a standard admissible planning heuristic extracted directly from STRIPS schemas?",
          options: [
            "Delete relaxation (ignoring all negative delete effects)",
            "Removing every goal literal",
            "Doubling all step costs randomly",
          ],
          correctIndex: 0,
          explanation:
            "Dropping delete effects only makes the relaxed problem easier, never overestimating true plan length.",
        },
        {
          id: "aim4q4",
          topic: "STRIPS Effects",
          question:
            "In Load(c, p, a), why must At(c, a) appear in the Delete list when adding In(c, p)?",
          options: [
            "Without deleting At(c, a), the closed-world state claims the cargo sits simultaneously on the runway and inside the plane",
            "Because STRIPS forbids having more than one literal per state",
            "To trigger mutex interference with unrelated planes",
          ],
          correctIndex: 0,
          explanation:
            "Unchanged facts persist automatically, so obsolete locations must be deleted explicitly.",
        },
        {
          id: "aim4q5",
          topic: "Partial-Order Planning",
          question:
            "Suppose causal link a --p--> b is threatened by action c deleting p. What are the two valid POP ordering fixes?",
          options: [
            "Demotion (c < a) or Promotion (b < c)",
            "Delete action a or remove literal p from the domain",
            "Set a = b and run BFS",
          ],
          correctIndex: 0,
          explanation:
            "Placing c strictly before a (demotion) or strictly after b (promotion) protects p throughout the link interval.",
        },
      ],
    },
    flag_plaintext: null,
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

  if (ALL_SUB_MODULES.length !== 16) {
    throw new Error(`Expected 16 sub-modules (1.1-4.4), found ${ALL_SUB_MODULES.length}.`);
  }

  for (const sm of ALL_SUB_MODULES) {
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

  if (LABS_PART1.length !== 4) {
    throw new Error(`Expected 4 labs (M01-M04), found ${LABS_PART1.length}.`);
  }

  for (const lab of LABS_PART1) {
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
  console.log("\n=== AI Phase 1 Sub-Modules (1.1-4.4) ===");
  console.log("Code | Chars | Status | Title");
  console.log("-----+-------+--------+------------------------------------------------------");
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
      ALL_SUB_MODULES.map((sm) => ({
        code: sm.code,
        chars: sm.content_markdown.length,
        status: "DRY_OK",
        title: sm.title,
      }))
    );
    console.log(`\nDRY RUN PASSED: ${ALL_SUB_MODULES.length} sub-modules, ${MODULE_OVERVIEWS.length} overviews, ${LABS_PART1.length} labs.`);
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
      `Course '${COURSE_SLUG}' not found. Run supabase/migrations/023_artificial_intelligence_schema_and_skeleton.sql in Supabase first.`
    );
  }

  const courseId = courseRes.data.id;

  // 2. Lookup Modules 1-4 and update summary + upsert overview row in public.lessons
  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [1, 2, 3, 4]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 4) {
    throw new Error("Could not find Modules 1-4 for artificial-intelligence.");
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

    // public.modules has no content_markdown column; store full chapter overview in public.lessons.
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

  // 3. Update all 16 Sub-Modules (1.1 - 4.4)
  const verificationRows = [];
  for (const sm of ALL_SUB_MODULES) {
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

  // 4. Upsert all 4 Hands-On Labs (M01 - M04)
  console.log("\n=== AI Phase 1 Labs (M01-M04) ===");
  for (const lab of LABS_PART1) {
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
      .select("slug, lab_type")
      .single();

    if (labRes.error || !labRes.data) {
      throw new Error(
        `Failed upserting lab '${lab.slug}': ${labRes.error?.message || "Unknown error"}`
      );
    }
    console.log(
      `Lab M0${lab.moduleNumber} | ${labRes.data.lab_type.padEnd(12)} | OK | ${labRes.data.slug}`
    );
  }

  printVerificationTable(verificationRows);
  console.log("\nAll 16 AI Phase 1 sub-modules (1.1-4.4) and 4 labs seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
