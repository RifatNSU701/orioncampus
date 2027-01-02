import type { InterviewQuestion } from "./interview-bank";

export const AI_INTERVIEW_BANK: InterviewQuestion[] = [
  // =========================================================================
  // Track 1: AI Engineer (10 Q&As) — Agents, Search, Planning, Logic & CSP
  // =========================================================================
  {
    id: "ai-eng-01",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Foundational",
    question:
      "How do you define rationality for an intelligent agent, and why is it different from omniscience?",
    modelAnswer:
      "A rational agent chooses the action that maximizes its expected performance measure given its percept sequence so far and its built-in knowledge. Omniscience assumes perfect foreknowledge of actual future outcomes, which is impossible in stochastic or partially observable worlds. Rationality maximizes expected utility, not guaranteed hindsight perfection.",
    keyTalkingPoints: [
      "Depends on four factors: performance measure, prior knowledge, possible actions, and percept history",
      "Rational agents still explore (information gathering) to improve future expected reward",
      "Specify PEAS before selecting an agent architecture",
    ],
    deepDive:
      "Formal choice: $a^* = \\arg\\max_a \\mathbb{E}[U(s') \\mid P^*, a]$. Even a rational street-crossing agent cannot foresee a random meteor, yet it still looks both ways before stepping off the curb.",
    followUpTrap:
      "Follow-up: Can a simple reflex agent be rational in a partially observable room? Answer: Only if the sensor tells it everything needed—otherwise lack of internal state causes infinite oscillation.",
    relatedLessonSlug: "ai-m01-overview",
  },
  {
    id: "ai-eng-02",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Foundational",
    question:
      "Compare Breadth-First Search, Uniform-Cost Search, and Iterative Deepening DFS across optimality and memory.",
    modelAnswer:
      "BFS uses a FIFO queue, finding shallowest-hop goals optimally on unweighted graphs but consuming $O(b^d)$ memory. Uniform-Cost Search orders a priority queue by cumulative path cost $g(n)$, guaranteeing optimal paths for positive variable step costs while also needing $O(b^{1+\\lfloor C^*/\\epsilon\\rfloor})$ memory. Iterative Deepening DFS repeats depth-limited DFS ($l = 0,1,2,\\dots$) to retain BFS's shallowest optimality with linear $O(bd)$ memory.",
    keyTalkingPoints: [
      "BFS is optimal only when all step costs are equal",
      "UCS checks goal state on dequeue (pop), never on enqueue",
      "IDS re-expands upper levels, adding only a small constant overhead factor $b/(b-1)$",
    ],
    deepDive:
      "For branching factor $b = 10$, depth $d = 5$, IDS expands roughly 11% more nodes than BFS while shrinking peak RAM from gigabytes to kilobytes.",
    followUpTrap:
      "Follow-up: Why does UCS fail if you test goal on generation instead of expansion? Answer: A higher-cost shortcut generated early could block a cheaper multi-hop path sitting later in the priority queue.",
    relatedLessonSlug: "ai-m02-overview",
  },
  {
    id: "ai-eng-03",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "What is the difference between admissibility and consistency in A* heuristics, and why does consistency matter for graph search?",
    modelAnswer:
      "A heuristic $h(n)$ is admissible if it never overestimates the true optimal remaining cost: $0 \\le h(n) \\le h^*(n)$. It is consistent (monotone) if it obeys the triangle inequality $h(n) \\le c(n, a, n') + h(n')$ for every edge. Consistency guarantees $f(n) = g(n) + h(n)$ never decreases along any path, so Graph-Search A* pops every state at its optimal $g^*(n)$ the very first time without needing re-expansions.",
    keyTalkingPoints: [
      "Every consistent heuristic with $h(G) = 0$ is automatically admissible",
      "Admissible-only heuristics stay optimal on Tree A*, or on Graph A* only if reopened",
      "Weighted A* ($g + w\\cdot h, w > 1$) bounds path cost by $w \\cdot C^*$",
    ],
    deepDive:
      "If $h(n)$ is inconsistent, a node might be closed via a suboptimal route and later reached more cheaply, requiring an open-set reopen step to preserve optimality.",
    followUpTrap:
      "Follow-up: Does Manhattan distance stay consistent on an 8-way grid with diagonal cost 1? Answer: No—it overestimates a single diagonal step (2 > 1), breaking both consistency and admissibility. Use Chebyshev instead.",
    relatedLessonSlug: "ai-m03-overview",
  },
  {
    id: "ai-eng-04",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "Why does backward regression planning typically outperform forward progression in logistics domains?",
    modelAnswer:
      "Forward progression starts from the initial world and tries every applicable action across all objects, causing branching factors to explode with irrelevant distractors. Backward regression starts from the goal conjunction and restricts expansion strictly to relevant actions whose Add-list satisfies a needed goal literal while preserving consistency with the Delete-list.",
    keyTalkingPoints: [
      "Goal regression strips achieved Add-list literals and adds action Preconditions",
      "Delete-list conflict check immediately rejects inconsistent actions",
      "Partial-Order Planning resolves causal-link threats via Promotion or Demotion",
    ],
    deepDive:
      "In an airport domain with 50 cargo crates, forwarding enumerates loading/unloading all 50, whereas regressing on `At(C1, SFO)` touches only actions moving `C1`.",
    followUpTrap:
      "Follow-up: When can a regression step fail? Answer: If an action's Delete-list contradicts another literal still required in the subgoal set.",
    relatedLessonSlug: "ai-m04-overview",
  },
  {
    id: "ai-eng-05",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "Explain how Simulated Annealing avoids local optima and describe its behavior as temperature $T \\to \\infty$ and $T \\to 0^+$.",
    modelAnswer:
      "Simulated Annealing evaluates a random neighbor move with gain $\\Delta E = f(x') - f(x)$. Improving moves ($\\Delta E \\ge 0$) are always accepted; worsening moves are accepted with Metropolis probability $P = \\exp(\\Delta E / T)$. As $T \\to \\infty$, $P \\to 1$ so the chain executes an unbiased random walk escaping every basin. As $T \\to 0^+$, $P \\to 0$ so it behaves identically to greedy hill climbing.",
    keyTalkingPoints: [
      "Geometric schedules $T_{t+1} = \\alpha T_t$ balance exploration and runtime practically",
      "Too-fast cooling freezes the state inside a poor local peak",
      "Only theoretical logarithmic cooling $T(t) \\propto 1/\\log t$ guarantees global optimum asymptotically",
    ],
    deepDive:
      "For $\\Delta E = -6$ and $T = 10$, acceptance is $e^{-0.6} \\approx 54.9\\%$; once $T$ cools to $0.5$, acceptance drops to $e^{-12} \\approx 0.0006\\%$.",
    followUpTrap:
      "Follow-up: What should you return at the end of annealing? Answer: Always return the best state seen across the entire run, not necessarily the final iteration if a late downhill hop was accepted.",
    relatedLessonSlug: "ai-m05-overview",
  },
  {
    id: "ai-eng-06",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "Compare MRV, Degree, and LCV heuristics in CSP backtracking alongside AC-3 arc consistency.",
    modelAnswer:
      "MRV (Minimum Remaining Values) picks the unassigned variable with the fewest legal values so dead ends surface immediately (fail-first). Degree breaks ties by choosing the variable constraining the most unassigned neighbors. LCV (Least Constraining Value) orders values to rule out the fewest choices in neighbors (fail-last for values). AC-3 enforces directed arc consistency across a queue of pairs $(X_i, X_j)$, shrinking domains before or during search.",
    keyTalkingPoints: [
      "Whenever REVISE shrinks $D(X_i)$, re-enqueue all neighbor arcs $(X_k, X_i)$",
      "AC-3 runs in worst-case $O(c \\cdot d^3)$ where $c$ is constraint count and $d$ is max domain size",
      "Empty domain immediately triggers backtrack with zero leaf search",
    ],
    deepDive:
      "On Australia 3-coloring, selecting high-degree hub SA first cuts downstream choices across five neighbors immediately, often solving with zero backtracks.",
    followUpTrap:
      "Follow-up: If AC-3 finishes with non-empty domains everywhere, is a solution guaranteed? Answer: No—pairwise consistency does not catch global cycles like 3-coloring a 4-clique $K_4$.",
    relatedLessonSlug: "ai-m07-overview",
  },
  {
    id: "ai-eng-07",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Foundational",
    question:
      "Why does Alpha-Beta pruning produce the exact same decision as Minimax, and how sensitive is it to move ordering?",
    modelAnswer:
      "Alpha tracks MAX's best guaranteed lower bound on the active path, and beta tracks MIN's best guaranteed upper bound. Whenever $\\beta \\le \\alpha$, exploring remaining siblings cannot possibly influence an ancestor's final choice, so pruning those subtrees leaves the Minimax root value unchanged. With ideal move ordering, branching drops effectively from $b^m$ to $O(b^{m/2})$, doubling reachable search depth; with worst ordering, zero cutoffs occur.",
    keyTalkingPoints: [
      "Effective branching drops from $b$ to $\\sqrt{b}$ under perfect ordering",
      "Iterative deepening passes previous killer/PV moves first to realize near-optimal cuts",
      "Depth-limited engines pair alpha-beta with quiescence search to reduce horizon effects",
    ],
    deepDive:
      "At depth 8 with $b = 35$, plain Minimax visits $\\sim 2.2 \\times 10^{12}$ nodes; well-ordered Alpha-Beta visits roughly $2 \\times 35^4 \\approx 3 \\times 10^6$ nodes.",
    followUpTrap:
      "Follow-up: Can Alpha-Beta prune across a Chance node in Expectiminimax directly? Answer: Only if leaf utilities are strictly bounded so partial expectations already rule out improving the current bound.",
    relatedLessonSlug: "ai-m08-overview",
  },
  {
    id: "ai-eng-08",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "How does a mixed-strategy Nash equilibrium differ from a pure-strategy Nash equilibrium, and how do you solve for it in a 2x2 game?",
    modelAnswer:
      "In a pure Nash equilibrium, each player commits deterministically to a single best response. In games without pure equilibria (like Matching Pennies), players randomize across strategies so that no unilateral probability shift raises expected payoff. You compute Row's mixing probability $p^*$ by setting Column's two expected payoffs equal (making Column indifferent), and vice versa for $q^*$.",
    keyTalkingPoints: [
      "Every finite strategic game has at least one mixed-strategy Nash equilibrium (Nash's theorem)",
      "Your mixing weights depend on your opponent's payoffs, not your own",
      "A pure Nash cell need not be Pareto-optimal (e.g., mutual defection in Prisoner's Dilemma)",
    ],
    deepDive:
      "In Battle of the Sexes `[[(3,2),(0,0)],[(0,0),(2,3)]]`, $q^* = 2/(3+2) = 0.40$ makes Row indifferent, and $p^* = 3/(2+3) = 0.60$ makes Column indifferent.",
    followUpTrap:
      "Follow-up: In sequential games, why does backward induction reject some Nash equilibria? Answer: Some Nash profiles rely on non-credible threats off the equilibrium path; backward induction isolates Subgame Perfect Equilibria.",
    relatedLessonSlug: "ai-m09-overview",
  },
  {
    id: "ai-eng-09",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Intermediate",
    question:
      "When should an inference engine use Forward Chaining versus Backward Chaining on a Horn knowledge base?",
    modelAnswer:
      "Both procedures are sound and complete for propositional definite Horn clauses and run in linear time $O(|KB|)$ with smart indexing. Choose Forward Chaining (data-driven) when new facts arrive continuously and you need all entailed alerts or consequences. Choose Backward Chaining (goal-driven) when validating one specific query, because it touches only rules relevant to that goal and ignores unrelated facts.",
    keyTalkingPoints: [
      "Definite clauses allow at most one positive literal (the head)",
      "General propositional entailment requires Resolution refutation or DPLL/CDCL SAT solving",
      "Ask-the-User systems attach `why` rule chains and `how` proof trees to backward chaining",
    ],
    deepDive:
      "Proof by refutation shows $KB \\models \\alpha$ by proving $KB \\land \\neg\\alpha$ is unsatisfiable—deriving the empty clause $\\square$.",
    followUpTrap:
      "Follow-up: Is Backward Chaining guaranteed to terminate if rules contain cycles like `A <- B` and `B <- A`? Answer: Only if you track the active ancestor goal stack (loop checking).",
    relatedLessonSlug: "ai-m10-overview",
  },
  {
    id: "ai-eng-10",
    sector: "artificial-intelligence",
    role: "ai-engineer",
    difficulty: "Scenario",
    question:
      "Your diagnostic rule engine observes two alarms yielding minimal conflict sets {s1, v1} and {v1, p1}. How does Reiter's Hitting Set Tree compute minimal diagnoses?",
    modelAnswer:
      "Model-based diagnosis assumes every component works normally (`ok(c)`). When telemetry contradicts those assumptions via integrity constraints, conflict sets identify subsets that cannot all be healthy simultaneously. Reiter's HS-Tree branches over elements of each unresolved conflict: picking `v1` hits both conflicts immediately (single-fault diagnosis `{v1}`), while picking `s1` leaves `{v1, p1}` unresolved—yielding `{s1, p1}` (minimal dual-fault) and pruning superset `{s1, v1}`.",
    keyTalkingPoints: [
      "A valid diagnosis must intersect every minimal conflict set",
      "Supersets of already minimal diagnoses are pruned immediately for parsimony",
      "Single faults are usually ranked higher under independent low failure probabilities",
    ],
    deepDive:
      "If a third pairwise conflict `{s1, p1}` also triggers, no single component hits all three—leaving minimal dual-fault diagnoses `{s1, v1}`, `{v1, p1}`, and `{s1, p1}`.",
    followUpTrap:
      "Follow-up: Does every hitting set prove a component is physically broken? Answer: It proves the component failure is logically consistent with observations; active probing narrows candidates further.",
    relatedLessonSlug: "ai-m11-overview",
  },

  // =========================================================================
  // Track 2: Machine Learning Engineer (10 Q&As) — Probability, BNs, ML, Optimizers
  // =========================================================================
  {
    id: "ml-eng-01",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Foundational",
    question:
      "Explain the base-rate paradox using Bayes' Theorem and why 99% test sensitivity can still yield low positive precision.",
    modelAnswer:
      "Bayes' rule computes $P(H \\mid E) = \\frac{P(E\\mid H)P(H)}{P(E\\mid H)P(H) + P(E\\mid \\neg H)P(\\neg H)}$. When prior prevalence $P(H)$ is tiny (e.g., 1%), even a modest 5% false-positive rate acts on 99% healthy cases, generating roughly five false alarms for every true case—pulling posterior precision down near 16.5% despite 99% sensitivity.",
    keyTalkingPoints: [
      "Never confuse sensitivity $P(E\\mid H)$ with posterior precision $P(H\\mid E)$",
      "Natural frequencies per 1,000 subjects expose false-positive volume intuitively",
      "Second independent tests multiply odds and restore high posterior confidence",
    ],
    deepDive:
      "Out of 1,000 people: 10 sick (9.9 TP), 990 healthy (49.5 FP) $\\implies P(H\\mid E) = 9.9 / (9.9 + 49.5) \\approx 16.7\\%$.",
    followUpTrap:
      "Follow-up: In imbalanced fraud ML, which metric flags this exact base-rate trap? Answer: Precision-Recall AUC and precision at target recall—plain accuracy stays deceptively above 99%.",
    relatedLessonSlug: "ai-m12-overview",
  },
  {
    id: "ml-eng-02",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Foundational",
    question:
      "Why do Naive Bayes text classifiers apply log-probabilities and Laplace smoothing?",
    modelAnswer:
      "Multiplying hundreds of small token likelihoods quickly underflows IEEE 754 floating-point numbers to zero; taking logs converts unstable products into numerically safe sums without altering the argmax class. Without Laplace additive smoothing ($k > 0$), a single unseen word yields likelihood 0 and wipes out the entire posterior regardless of all other evidence.",
    keyTalkingPoints: [
      "Smoothed estimate: $\\hat{P}(w\\mid c) = (\\text{count}(w,c)+k) / (N_c + k|V|)$",
      "Conditional independence assumption is rarely exact yet surprisingly strong for high-dimensional sparse text",
      "Increasing $k$ aggressively pulls posteriors toward the uniform prior",
    ],
    deepDive:
      "For vocabulary size $|V| = 10{,}000$ and $k = 1$, an unseen token receives small positive probability $1 / (N_c + 10{,}000)$ instead of crushing $\\log(0) = -\\infty$.",
    followUpTrap:
      "Follow-up: Are Naive Bayes probability outputs well calibrated? Answer: Usually pushed toward 0 and 1 because correlated words get double-counted—apply Platt scaling or isotonic calibration if probabilities matter.",
    relatedLessonSlug: "ai-m12-overview",
  },
  {
    id: "ml-eng-03",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Intermediate",
    question:
      "Walk through the three d-separation motifs (chain, fork, collider) and explain what 'explaining away' means in a Bayesian Network.",
    modelAnswer:
      "In a causal chain ($A \\to B \\to C$) or common-cause fork ($A \\leftarrow B \\to C$), observing the middle node $B$ blocks influence, making $A$ and $C$ conditionally independent. In a collider/V-structure ($A \\to B \\leftarrow C$), $A$ and $C$ are marginally independent until you observe $B$ or any descendant of $B$, which opens the trail. Observing an alternative cause then lowers belief in the first cause—known as explaining away.",
    keyTalkingPoints: [
      "Markov blanket of node $X$: parents, children, and children's other parents (co-parents)",
      "In Burglary-Earthquake-Alarm, observing `Earthquake=T` given `Alarm=T` collapses `P(Burglary)`",
      "Bayesian Networks factor full joints from $O(2^n)$ down to local CPTs $O(\\sum 2^{k_i})$",
    ],
    deepDive:
      "Missing a collider during causal feature selection induces spurious correlation (Berkson's paradox), corrupting downstream ML inference.",
    followUpTrap:
      "Follow-up: If we observe a child of a collider (not the collider itself), does the trail open? Answer: Yes—any observed descendant carries evidence about the collider and opens the trail.",
    relatedLessonSlug: "ai-m13-overview",
  },
  {
    id: "ml-eng-04",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Intermediate",
    question:
      "Compare HMM Filtering, Smoothing, and Viterbi decoding on sequential observations.",
    modelAnswer:
      "Filtering computes the online latent state belief $P(X_t \\mid e_{1:t})$ from observations seen so far. Smoothing computes hindsight belief $P(X_k \\mid e_{1:T})$ for $k < T$ using a forward-backward pass that integrates future evidence. Viterbi replaces sums with `max` and retains backpointers to recover the single highest-probability joint trajectory $\\arg\\max_{x_{1:T}} P(x_{1:T} \\mid e_{1:T})$.",
    keyTalkingPoints: [
      "All three run in $O(T |S|^2)$ time via dynamic programming",
      "Per-step argmax of smoothed marginals can produce an illegal zero-transition path; Viterbi cannot",
      "Use log-probabilities in Viterbi to avoid floating-point underflow on long sequences",
    ],
    deepDive:
      "For continuous linear-Gaussian states, the exact analogue of HMM filtering is the Kalman Filter predict-update loop governed by gain $K_t = P_{\\text{pred}} / (P_{\\text{pred}} + R)$.",
    followUpTrap:
      "Follow-up: What happens to Kalman Gain as measurement variance $R \\to \\infty$? Answer: $K_t \\to 0$, so the filter ignores noisy sensor spikes and trusts its physics prediction.",
    relatedLessonSlug: "ai-m14-overview",
  },
  {
    id: "ml-eng-05",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Foundational",
    question:
      "Decompose expected generalization error into Bias, Variance, and Irreducible Noise, and explain how L1 vs L2 regularization helps.",
    modelAnswer:
      "Expected MSE decomposes as $\\text{Bias}^2 + \\text{Variance} + \\sigma^2$. High bias underfits true structure (too simple model), whereas high variance memorizes training noise (too expressive model). L2 (Ridge) shrinks large weights smoothly toward zero to tame variance while retaining correlated features; L1 (Lasso) adds a non-differentiable corner at zero that forces weak weights exactly to zero for built-in feature selection.",
    keyTalkingPoints: [
      "Always tune regularization strength $\\lambda$ on cross-validation folds, never the final test set",
      "Fit scalers/imputers inside each fold to prevent data leakage",
      "Double descent can appear in overparameterized regimes with implicit regularization",
    ],
    deepDive:
      "Ridge closed-form: $\\mathbf{w} = (\\mathbf{X}^\\top\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^\\top\\mathbf{y}$; adding $\\lambda\\mathbf{I}$ guarantees invertibility even with collinear columns.",
    followUpTrap:
      "Follow-up: Should you regularize the bias intercept term $b$? Answer: Usually no—penalizing the intercept shifts predictions artificially away from the target mean.",
    relatedLessonSlug: "ai-m15-overview",
  },
  {
    id: "ml-eng-06",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Intermediate",
    question:
      "How does a Decision Tree choose its split feature using Entropy and Information Gain, and how do you stop trees from overfitting?",
    modelAnswer:
      "At each node, the tree evaluates candidate thresholds maximizing Information Gain: $IG(S, A) = H(S) - \\sum_v \\frac{|S_v|}{|S|} H(S_v)$, where binary entropy $H(S) = -p\\log_2 p - (1-p)\\log_2(1-p)$. Unconstrained trees grow down to 1-sample leaves that memorize noise. Prevent overfitting via `max_depth`, `min_samples_leaf`, cost-complexity pruning, or ensembling via Random Forests and Gradient Boosted Trees.",
    keyTalkingPoints: [
      "Gini impurity $1 - \\sum p_i^2$ avoids logs and yields nearly identical splits to Entropy",
      "Information Gain favors high-cardinality columns like IDs unless Gain Ratio or limits apply",
      "Bagging reduces variance; boosting sequentially lowers bias",
    ],
    deepDive:
      "A pure split yields child entropy 0 bits, producing maximum $IG = H(S)$ immediately.",
    followUpTrap:
      "Follow-up: Do decision trees require feature standardization (z-score scaling)? Answer: No—monotonic scaling does not change sort order or threshold splits.",
    relatedLessonSlug: "ai-m15-overview",
  },
  {
    id: "ml-eng-07",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Intermediate",
    question:
      "Compare SGD, Momentum, RMSProp, and AdamW for training deep neural networks.",
    modelAnswer:
      "Plain SGD steps directly down the instantaneous noisy gradient, zig-zagging across steep anisotropic valleys. Momentum smooths updates with an exponential velocity buffer. RMSProp rescales each coordinate by its running RMS gradient magnitude. Adam combines both first and second moments with bias correction; AdamW decouples weight decay from the adaptive denominator so L2 shrinkage stays consistent across high- and low-gradient weights.",
    keyTalkingPoints: [
      "Bias correction matters in early steps when zero-initialized moving averages underestimate true variance",
      "SGD + cosine Momentum often generalizes slightly tighter on mature vision recipes",
      "AdamW dominates Transformers and NLP due to sharp gradient-scale differences across layers",
    ],
    deepDive:
      "Adam bias-corrected moments: $\\hat{m}_t = m_t/(1-\\beta_1^t)$ and $\\hat{v}_t = v_t/(1-\\beta_2^t)$, with standard defaults $\\beta_1=0.9, \\beta_2=0.999$.",
    followUpTrap:
      "Follow-up: Why is L2 penalty inside classic Adam not equivalent to decoupled weight decay? Answer: Adaptive scaling divides L2 gradients by $\\sqrt{\\hat{v}_t}$, weakening decay on large-gradient parameters.",
    relatedLessonSlug: "ai-m16-overview",
  },
  {
    id: "ml-eng-08",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Intermediate",
    question:
      "Why do Sigmoid networks suffer from vanishing gradients, and how do ReLU, He initialization, and BatchNorm/LayerNorm fix it?",
    modelAnswer:
      "Sigmoid's derivative peaks at 0.25 and vanishes near 0 for large $|z|$. Multiplying dozens of small derivatives exponentially collapses Layer-1 gradients. ReLU maintains slope 1 for positive activations; He initialization sets weight variance to $2/n_{\\text{in}}$ to preserve activation variance through ReLU; normalization layers keep pre-activations centered inside healthy non-saturated ranges.",
    keyTalkingPoints: [
      "Xavier/Glorot ($1/n_{\\text{in}}$ or $2/(n_{\\text{in}}+n_{\\text{out}})$) suits Tanh/Sigmoid",
      "He/Kaiming ($2/n_{\\text{in}}$) compensates for ReLU zeroing half the inputs",
      "Leaky ReLU and GELU eliminate permanently 'dead' negative neurons",
    ],
    deepDive:
      "With 20 sigmoid layers at max derivative 0.25, gradient amplitude shrinks by at least $0.25^{20} \\approx 9 \\times 10^{-13}$.",
    followUpTrap:
      "Follow-up: Why is BatchNorm tricky at batch size 1 or inside variable-length autoregressive LLMs? Answer: Mini-batch statistics become noisy or break causality—Transformers prefer LayerNorm or RMSNorm.",
    relatedLessonSlug: "ai-m16-overview",
  },
  {
    id: "ml-eng-09",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Scenario",
    question:
      "Your fraud classifier sees 0.5% positive transactions. Walk through how you would evaluate, threshold, and re-balance it.",
    modelAnswer:
      "Discard raw accuracy because predicting 'legitimate' everywhere hits 99.5% while catching zero fraud. Measure PR-AUC, Recall at fixed False Positive Rate, and cost-weighted business loss. Tune the decision threshold on validation probabilities rather than defaulting to 0.50, and evaluate class weighting or focal loss—keeping validation/test sets at the real-world 0.5% distribution.",
    keyTalkingPoints: [
      "Never oversample (SMOTE) before splitting train and validation—causes leakage",
      "Report confusion-matrix dollar cost alongside F1 and PR-AUC",
      "Check probability calibration before using predicted risk scores downstream",
    ],
    deepDive:
      "PR-AUC baseline equals the positive prevalence (0.005), making real model skill immediately visible compared to ROC-AUC.",
    followUpTrap:
      "Follow-up: Why can ROC-AUC look misleadingly optimistic under 0.5% imbalance? Answer: Its denominator uses all 99.5% negatives, so thousands of false alarms nudge FPR only slightly.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "ml-eng-10",
    sector: "artificial-intelligence",
    role: "ml-engineer",
    difficulty: "Scenario",
    question:
      "A tabular credit model gets approved for deployment only if individual declines are auditable. How do you explain predictions using SHAP vs LIME?",
    modelAnswer:
      "LIME perturbs inputs locally around a single instance and fits a weighted sparse linear surrogate; it is fast and model-agnostic but sensitive to kernel width and random sampling jitter. SHAP computes Shapley values grounded in cooperative game theory, guaranteeing local accuracy (additivity): base expectation plus all feature attributions $\\phi_i$ sum identically to the exact prediction $f(x)$.",
    keyTalkingPoints: [
      "TreeSHAP runs in polynomial time for tree ensembles (XGBoost/LightGBM)",
      "Always verify whether correlated features share or distort local surrogate credit",
      "Audit protected attributes and proxy features carefully for fairness drift",
    ],
    deepDive:
      "Additivity identity: $f(x) = \\mathbb{E}[f(X)] + \\sum_{i=1}^d \\phi_i$, enabling clean waterfall explanations.",
    followUpTrap:
      "Follow-up: Does a large SHAP weight prove real-world causation? Answer: No—it reflects observational model attribution, not causal intervention effects.",
    relatedLessonSlug: "ai-m18-overview",
  },

  // =========================================================================
  // Track 3: Computer Vision Engineer (10 Q&As) — CNNs, ResNets, Transfer, ViT, Grad-CAM
  // =========================================================================
  {
    id: "cv-eng-01",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Foundational",
    question:
      "Calculate the spatial output dimension and trainable parameter count of a 2D convolutional layer.",
    modelAnswer:
      "Given input width $W$, kernel size $K$, padding $P$, and stride $S$, output spatial width is $O = \\lfloor (W - K + 2P) / S \\rfloor + 1$. With $C_{\\text{in}}$ input channels and $C_{\\text{out}}$ filters plus one bias per filter, total trainable parameters equal $C_{\\text{out}} \\times (K \\times K \\times C_{\\text{in}} + 1)$, independent of image resolution $H \\times W$.",
    keyTalkingPoints: [
      "Spatial weight sharing slashes parameter count compared to dense MLP layers",
      "'Same' padding at $S=1, K=3$ uses $P=1$ to keep spatial dimensions intact",
      "1x1 convolutions adjust channel depth cheaply before expensive 3x3 blocks",
    ],
    deepDive:
      "Example: input $224 \\times 224 \\times 3$ with 64 filters of $7 \\times 7$, $S=2, P=3$ outputs $112 \\times 112 \\times 64$ using $64(49 \\cdot 3 + 1) = 9{,}472$ parameters.",
    followUpTrap:
      "Follow-up: If you double input resolution from 224 to 448, do convolutional layer parameter counts change? Answer: No—parameters depend only on kernel and channel sizes, though compute (FLOPs) quadruples.",
    relatedLessonSlug: "ai-m17-overview",
  },
  {
    id: "cv-eng-02",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Foundational",
    question:
      "How does a CNN's effective receptive field grow with depth, and why do modern architectures stack multiple 3x3 layers over one 7x7?",
    modelAnswer:
      "Each stacked 3x3 convolution expands the receptive field by 2 pixels at stride 1: two 3x3 layers cover $5 \\times 5$, and three cover $7 \\times 7$. Three 3x3 layers use only $3 \\cdot 9 C^2 = 27 C^2$ parameters versus $49 C^2$ for one 7x7 (45% fewer) while inserting two extra non-linear activations for richer feature abstraction.",
    keyTalkingPoints: [
      "Pooling and strided convolutions multiply effective receptive field jump rapidly",
      "Early layers capture edges and textures; deep layers capture object parts and semantics",
      "Global Average Pooling aggregates full-image context without dense parameter bloat",
    ],
    deepDive:
      "Formula: $r_{\\text{out}} = r_{\\text{in}} + (K - 1) \\cdot j_{\\text{in}}$, where jump $j_{\\text{out}} = j_{\\text{in}} \\cdot S$.",
    followUpTrap:
      "Follow-up: Is effective receptive field uniform across all pixels inside the theoretical box? Answer: No—effective sensitivity decays roughly like a Gaussian concentrated near the center.",
    relatedLessonSlug: "ai-m17-overview",
  },
  {
    id: "cv-eng-03",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Intermediate",
    question:
      "Explain why ResNet skip connections ($y = \\mathcal{F}(x) + x$) solved the degradation problem in very deep CNNs.",
    modelAnswer:
      "Before ResNets, stacking 50+ plain convolutional layers raised even training error—not from overfitting, but optimization difficulty. Adding an identity shortcut guarantees gradients carry an unimpeded '+1' term backward: $\\frac{\\partial y}{\\partial x} = I + \\frac{\\partial \\mathcal{F}}{\\partial x}$. Any unneeded layer can simply learn residual $\\mathcal{F}(x) \\approx 0$ instead of reconstructing an exact identity mapping through non-linear layers.",
    keyTalkingPoints: [
      "Use a 1x1 projection shortcut when spatial resolution or channel count changes",
      "Skip pathways allow seamless gradient flow across 100+ layers",
      "Bottleneck blocks (1x1 -> 3x3 -> 1x1) cut compute on wide stages",
    ],
    deepDive:
      "Residual design creates an implicit ensemble of exponential path lengths from input to classifier head.",
    followUpTrap:
      "Follow-up: Should you place final ReLU before or after adding $x$? Pre-activation ResNet-v2 moves BN+ReLU inside $\\mathcal{F}$ so the identity highway stays completely unobstructed.",
    relatedLessonSlug: "ai-m17-overview",
  },
  {
    id: "cv-eng-04",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Foundational",
    question:
      "How does MobileNet's depthwise separable convolution achieve massive speedups with minimal accuracy drop?",
    modelAnswer:
      "Standard convolution mixes spatial filtering and cross-channel combination in one dense kernel. Depthwise separable convolution splits it into two stages: a lightweight $K \\times K$ spatial filter per individual channel, followed by a $1 \\times 1$ pointwise convolution mixing channels. Parameter and FLOP reduction approaches $\\frac{1}{C_{\\text{out}}} + \\frac{1}{K^2}$—roughly 8x to 9x faster for $3 \\times 3$ kernels.",
    keyTalkingPoints: [
      "Ideal for edge CPUs, mobile cameras, and real-time robotics inference",
      "Inverted residual bottlenecks (MobileNetV2) keep shortcuts on narrow channels",
      "Pair with quantization (INT8) for further deployment throughput",
    ],
    deepDive:
      "For $K=3, C_{\\text{out}}=256$: cost ratio is $1/256 + 1/9 \\approx 0.115$ (~8.7x fewer multiply-adds).",
    followUpTrap:
      "Follow-up: What is the practical bottleneck on modern GPUs for depthwise convolutions? Answer: Memory bandwidth intensity—lower FLOPs do not always translate linearly to equal GPU wall-clock speedup.",
    relatedLessonSlug: "ai-m17-overview",
  },
  {
    id: "cv-eng-05",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Intermediate",
    question:
      "When adapting a pretrained vision backbone to a small medical imaging dataset, how do you decide between linear probing and full fine-tuning?",
    modelAnswer:
      "With very small datasets (<1,000 scans) and significant domain shift, start by freezing the backbone and training only the classification head (linear probing) to prevent destroying pretrained edge/texture filters. Gradually unfreeze upper semantic blocks using a much lower learning rate (differential LR, e.g., $10^{-5}$ backbone vs $10^{-3}$ head) paired with domain-valid augmentations—avoiding label-breaking flips when laterality matters.",
    keyTalkingPoints: [
      "Always match pretrained channel normalization (mean/std) strictly",
      "Verify class balance and patient-level train/val splits to eliminate leakage",
      "Monitor validation gap to choose when to stop unfreezing deeper layers",
    ],
    deepDive:
      "For chest X-rays, horizontal flipping can swap heart situs anatomy; mild affine jitter or brightness shifts stay anatomically faithful.",
    followUpTrap:
      "Follow-up: Why should BatchNorm running stats often stay frozen during small-batch fine-tuning? Answer: Tiny batches corrupt carefully estimated ImageNet running means and variances.",
    relatedLessonSlug: "ai-m17-overview",
  },
  {
    id: "cv-eng-06",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Intermediate",
    question:
      "How does a Vision Transformer (ViT) tokenize an image, and how do its inductive biases differ from a CNN?",
    modelAnswer:
      "ViT splits an $H \\times W \\times C$ image into non-overlapping $P \\times P$ patches, flattens and linearly projects each patch into a $D$-dim embedding, prepends a learnable `[CLS]` token, and adds positional embeddings before standard Transformer self-attention blocks. Unlike CNNs—which hardcode translation equivariance and locality—ViT starts with weak spatial bias and connects distant regions globally from layer 1, needing more data or strong pretraining/augmentation to beat CNNs.",
    keyTalkingPoints: [
      "Patch count $N = (H/P)(W/P)$; self-attention cost scales quadratically $O(N^2 D)$",
      "Windowed/hierarchical designs (Swin) restore linear scaling for high-res detection",
      "Positional embeddings are interpolated when transferring to higher image resolution",
    ],
    deepDive:
      "A $224 \\times 224$ image with $P = 16$ produces $14 \\times 14 = 196$ patch tokens plus 1 `[CLS]` token = sequence length 197.",
    followUpTrap:
      "Follow-up: Why does removing positional embeddings degrade ViT badly? Answer: Self-attention is permutation-equivariant, treating the image as an unordered bag of patches.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "cv-eng-07",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Intermediate",
    question:
      "Contrast Squeeze-and-Excitation (channel attention) against spatial attention masks.",
    modelAnswer:
      "Channel attention (like SE blocks) squeezes each feature map globally with average pooling, passes the vector through a small bottleneck MLP + sigmoid, and rescales whole channels ('what' semantic concepts matter). Spatial attention pools across channels to output an $H \\times W$ mask highlighting 'where' salient regions sit. Modules like CBAM apply both sequentially at negligible parameter cost.",
    keyTalkingPoints: [
      "Global average pooling aggregates channel-wide presence cleanly",
      "Sigmoid gates allow soft multi-feature emphasis rather than hard winner-take-all",
      "Zero spatial-shape change makes SE/CBAM drop-in upgrades for ResNets",
    ],
    deepDive:
      "SE overhead for $C$ channels with reduction ratio $r=16$ is only $2 C^2 / r$ parameters.",
    followUpTrap:
      "Follow-up: Does channel attention capture exact pixel geometry by itself? Answer: No—squeezing averages out spatial location, so pair it with convolutions or spatial masks.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "cv-eng-08",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Foundational",
    question:
      "Walk through the exact steps of computing a Grad-CAM heatmap on a CNN classifier.",
    modelAnswer:
      "Pick a target class logit $y^c$ and the final convolutional feature maps $A^k$. Backpropagate to get $\\partial y^c / \\partial A_{ij}^k$, then global-average-pool each channel's gradient to obtain importance weights $\\alpha_k^c = \\frac{1}{Z}\\sum_{i,j}\\frac{\\partial y^c}{\\partial A_{ij}^k}$. Take the weighted combination $\\sum_k \\alpha_k^c A^k$, apply ReLU to retain only features with positive influence on class $c$, and upsample onto the input image.",
    keyTalkingPoints: [
      "Works on standard CNNs without altering architecture or retraining",
      "ReLU suppresses pixels supporting competing classes",
      "Use the last conv layer for the sharpest balance of semantic class specificity and spatial layout",
    ],
    deepDive:
      "Because feature maps in late conv stages are coarse (e.g. $7 \\times 7$), bilinear upsampling gives region-level localization rather than crisp pixel edges.",
    followUpTrap:
      "Follow-up: Should you differentiate the post-softmax probability or pre-softmax logit $y^c$? Answer: Use the pre-softmax logit so competing classes do not squash gradients via saturation.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "cv-eng-09",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Scenario",
    question:
      "Your wildlife classifier hits 97% validation accuracy, yet Grad-CAM consistently lights up the bottom-right corner timestamp instead of animals. How do you fix it?",
    modelAnswer:
      "That proves spurious shortcut learning: timestamps correlate with camera locations housing specific species. First audit dataset metadata and split validation by camera site/location rather than random frames. Remove/crop/mask timestamps during preprocessing, apply random crop and background augmentation, and re-verify Grad-CAM focus shifts strictly onto animal anatomy across unseen camera traps.",
    keyTalkingPoints: [
      "Random frame splits leak site backgrounds between train and test",
      "Measure object-mask IoU or pointing-game accuracy against human segmentation boxes",
      "Always test out-of-distribution (new camera sites/lighting) before shipping",
    ],
    deepDive:
      "Even one strongly correlated 10-pixel watermark is easier for SGD to exploit than learning feathered wing geometry.",
    followUpTrap:
      "Follow-up: If you only inspect loss curves and accuracy, will you catch this bug? Answer: Never—both train and IID validation metrics celebrate the shortcut equally.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "cv-eng-10",
    sector: "artificial-intelligence",
    role: "cv-engineer",
    difficulty: "Scenario",
    question:
      "Design a latency-budgeted real-time inspection pipeline running on edge hardware under 20 ms per frame.",
    modelAnswer:
      "Profile end-to-end latency first (decode, preprocess, inference, postprocess). Select an efficient backbone (MobileNetV3 / ConvNeXt-Tiny / compact ViT), export via ONNX or TensorRT, fuse Conv+BN+ReLU layers, and benchmark FP16 then calibrated INT8 quantization while tracking recall on rare defects. Validate worst-case p99 latency under sustained thermal throttling rather than single warm-cache averages.",
    keyTalkingPoints: [
      "Image decoding and CPU-GPU transfers often dominate total wall-clock latency",
      "INT8 post-training calibration requires representative defect frames to avoid clipping small activations",
      "Keep a shadow accuracy gate comparing quantized outputs against FP32 reference",
    ],
    deepDive:
      "Typical 20 ms split: 3 ms resize/normalize, 12 ms TensorRT INT8 inference, 2 ms NMS/thresholding, 3 ms safety margin.",
    followUpTrap:
      "Follow-up: Should you benchmark only mean FPS? Answer: No—factory lines drop parts on tail-latency spikes, so report p95/p99 latency alongside mean.",
    relatedLessonSlug: "ai-m18-overview",
  },

  // =========================================================================
  // Track 4: AI Research Scientist (10 Q&As) — Math, Transformers, Theory, Ablations
  // =========================================================================
  {
    id: "ai-sci-01",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "Prove why Scaled Dot-Product Attention divides $QK^\\top$ by $\\sqrt{d_k}$ assuming unit-variance queries and keys.",
    modelAnswer:
      "Suppose components $q_i, k_i$ are independent zero-mean unit-variance random variables. Each dot product $q \\cdot k = \\sum_{i=1}^{d_k} q_i k_i$ has mean 0 and variance $\\text{Var}(q \\cdot k) = d_k$. Dividing by $\\sqrt{d_k}$ restores unit variance regardless of head dimension, preventing extreme logits from saturating softmax into near-one-hot peaks with vanishing gradients.",
    keyTalkingPoints: [
      "Softmax Jacobian diagonal entries $p_i(1 - p_i)$ collapse to 0 when $p_i \\to 1$",
      "Multi-head attention projects into $h$ lower-rank subspaces $d_k = D/h$ to capture diverse relationships",
      "Causal masking sets future upper-triangular logits to $-\\infty$ before softmax",
    ],
    deepDive:
      "At $d_k = 512$, unscaled variance is 512 (std $\\approx 22.6$), sending $\\exp(22.6) \\sim 6.5 \\times 10^9$ straight into floating saturation.",
    followUpTrap:
      "Follow-up: Does scaling change expressivity mathematically? Answer: No—it only improves optimization conditioning at initialization and during gradient propagation.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "ai-sci-02",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "Explain the exploration-exploitation trade-off mathematically in both MCTS (UCT) and Evolutionary Algorithms.",
    modelAnswer:
      "In MCTS, UCT chooses child $j$ maximizing $\\frac{w_j}{n_j} + c\\sqrt{\\frac{\\ln N}{n_j}}$: the empirical win rate exploits promising lines while the optimism bonus forces under-sampled actions to be revisited logarithmically. In evolutionary search, elitism and tight tournament selection amplify exploitation, while mutation, diversity maintenance, and scaled difference vectors $F(x_{r_2} - x_{r_3})$ in Differential Evolution sustain global exploration.",
    keyTalkingPoints: [
      "UCT derives directly from UCB1 regret bounds in multi-armed bandits",
      "Population premature convergence occurs when selection pressure outruns mutation/recombination diversity",
      "Differential Evolution adapts step size automatically as population spread narrows",
    ],
    deepDive:
      "If $n_j = 0$, UCT treats score as $+\\infty$ so every legal move is sampled at least once before ranking.",
    followUpTrap:
      "Follow-up: What happens if MCTS constant $c = 0$? Answer: It becomes pure greedy rollout exploitation and misses deep winning refutations hidden behind early noisy losses.",
    relatedLessonSlug: "ai-m08-overview",
  },
  {
    id: "ai-sci-03",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "Why is exact inference in arbitrary Bayesian Networks #P-hard, and how does Variable Elimination treewidth relate to runtime?",
    modelAnswer:
      "Inference sums products over exponentially many hidden assignments. Exact Variable Elimination orders variables sequentially to factorize sums, achieving complexity $O(n \\cdot d^{w+1})$ where $w$ is the induced treewidth of the chosen elimination ordering. On polytrees or chains, $w$ is small and exact inference is fast; on densely looped grids, finding optimal elimination ordering is NP-hard and high $w$ triggers exponential factor tables—requiring sampling or variational approximations.",
    keyTalkingPoints: [
      "Eliminating high-degree hub nodes early spikes factor table sizes exponentially",
      "Likelihood weighting improves over rejection sampling by clamping evidence directly",
      "Gibbs MCMC samples each variable conditioned solely on its Markov blanket",
    ],
    deepDive:
      "In a 10x10 Ising grid, induced treewidth is 10, making exact factors manageable only until dimensions scale past ~20x20.",
    followUpTrap:
      "Follow-up: Does Likelihood Weighting handle rare evidence at leaf nodes effortlessly? Answer: No—nearly all samples receive tiny weights, raising variance catastrophically; MCMC/SMC performs better there.",
    relatedLessonSlug: "ai-m13-overview",
  },
  {
    id: "ai-sci-04",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "When does a finite Markov Chain converge to a unique stationary distribution $\\pi^*$, and what breaks uniqueness?",
    modelAnswer:
      "A finite Markov chain converges to a unique stationary vector $\\pi^* = \\pi^* T$ from any initial state $\\pi_0$ if it is both **irreducible** (every state can reach every other state) and **aperiodic** (gcd of return-cycle lengths is 1). Reducible chains split into disconnected basins with multiple stationary mixtures; periodic chains (like deterministic 2-state flip-flops) oscillate forever without pointwise convergence.",
    keyTalkingPoints: [
      "Ergodic theorem justifies using long MCMC traces to approximate expectations",
      "Mixing time depends on the spectral gap $1 - |\\lambda_2|$ of transition matrix $T$",
      "Detailed balance $\\pi_i T_{ij} = \\pi_j T_{ji}$ is sufficient (not necessary) for stationarity",
    ],
    deepDive:
      "PageRank forces irreducibility and aperiodicity across the web graph via a small random-teleportation damping factor $(1 - \\alpha)/N$.",
    followUpTrap:
      "Follow-up: In Gibbs sampling, why do practitioners discard an initial burn-in prefix? Answer: Early draws reflect arbitrary initialization before the chain mixes into the stationary posterior.",
    relatedLessonSlug: "ai-m14-overview",
  },
  {
    id: "ai-sci-05",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Foundational",
    question:
      "Derive the gradient of Binary Cross-Entropy with Sigmoid output and explain why it avoids saturation slowdown compared to MSE.",
    modelAnswer:
      "For $z = w^\\top x + b$, $\\hat{y} = \\sigma(z)$, and $\\mathcal{L} = -[y\\log\\hat{y} + (1-y)\\log(1-\\hat{y})]$, the chain rule cancels $\\sigma'(z) = \\hat{y}(1-\\hat{y})$ cleanly against the log denominator, yielding $\\frac{\\partial\\mathcal{L}}{\\partial z} = \\hat{y} - y$. With MSE, $\\frac{\\partial\\mathcal{L}}{\\partial z} = (\\hat{y}-y)\\hat{y}(1-\\hat{y})$, stalling near 0 whenever a confident prediction is completely wrong.",
    keyTalkingPoints: [
      "Cross-entropy yields maximum-likelihood estimation for Bernoulli labels",
      "Linear error term $\\hat{y} - y$ delivers strong corrective gradient even at large mistakes",
      "Softmax + Categorical Cross-Entropy generalize the exact same clean cancellation to $K$ classes",
    ],
    deepDive:
      "Compute numerically with the fused `log-sum-exp` trick (`BCEWithLogitsLoss`) to guarantee overflow/underflow stability.",
    followUpTrap:
      "Follow-up: Why can training with `BCEWithLogitsLoss` still destabilize if target labels are corrupted (label noise)? Answer: Unbounded log loss heavily penalizes confident outliers unless label smoothing or robust loss is applied.",
    relatedLessonSlug: "ai-m16-overview",
  },
  {
    id: "ai-sci-06",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "Analyze the convergence criterion of Gradient Descent on an $L$-smooth convex quadratic objective.",
    modelAnswer:
      "For a convex quadratic $f(\\theta) = \\frac{1}{2}\\theta^\\top H \\theta$, stability along eigendirection $\\lambda_i$ requires $|1 - \\eta \\lambda_i| < 1$, giving strict upper step bound $\\eta < 2 / \\lambda_{\\max}$. Convergence speed is bottlenecked by the condition number $\\kappa = \\lambda_{\\max} / \\lambda_{\\min}$: steep ill-conditioned canyons force tiny $\\eta$ that crawl agonizingly along flat directions.",
    keyTalkingPoints: [
      "Feature standardization lowers condition number $\\kappa$, speeding up convergence directly",
      "Optimal fixed step size sets $\\eta^* = 2/(\\lambda_{\\max}+\\lambda_{\\min})$",
      "Momentum shrinks effective oscillation rate from $(\\kappa-1)/(\\kappa+1)$ to $(\\sqrt{\\kappa}-1)/(\\sqrt{\\kappa}+1)$",
    ],
    deepDive:
      "For $f(x,y) = 0.5x^2 + 2.5y^2$, eigenvalues are $1$ and $5$, setting exact divergence boundary $\\eta = 2/5 = 0.40$.",
    followUpTrap:
      "Follow-up: What does a sudden NaN loss after 10 epochs usually mean? Answer: Learning rate exceeded local curvature stability—apply warmup, gradient clipping, or lower $\\eta$.",
    relatedLessonSlug: "ai-m05-overview",
  },
  {
    id: "ai-sci-07",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Intermediate",
    question:
      "Contrast GraphPlan's mutex heuristics against delete-relaxation heuristics ($h_{\\text{add}}, h_{\\text{max}}, h_{FF}$) in classical planning.",
    modelAnswer:
      "Ignoring action Delete-lists turns planning into a monotonic reachability problem solved in polynomial time. $h_{\\text{max}}$ takes the max level cost among goal literals (admissible but loose); $h_{\\text{add}}$ sums them (tighter but inadmissible when actions achieve multiple goals jointly); $h_{FF}$ extracts a relaxed plan length. GraphPlan retains pairwise mutexes (inconsistent effects, interference, competing needs) to tighten admissibility further.",
    keyTalkingPoints: [
      "Domain-independent heuristics unlock modern planners without hand-crafted rules",
      "Admissible heuristics feed A*; fast inadmissible ones like $h_{FF}$ feed greedy best-first planning",
      "Planning graphs expand monotonically until levels stabilize (fixed point)",
    ],
    deepDive:
      "Two actions are mutex if one deletes the precondition/effect of the other, or their preconditions are mutually exclusive at the prior layer.",
    followUpTrap:
      "Follow-up: If all goal literals appear non-mutex in level $S_k$, is a valid $k$-step plan guaranteed? Answer: No—pairwise non-mutexness is necessary but not sufficient for 3+ way compatibility; backward extraction must verify.",
    relatedLessonSlug: "ai-m04-overview",
  },
  {
    id: "ai-sci-08",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Foundational",
    question:
      "What are the four axioms behind Shapley values in XAI, and why does computing them exactly scale exponentially?",
    modelAnswer:
      "Shapley values are the unique attribution scheme satisfying Efficiency (sum equals $f(x)-\\mathbb{E}[f]$), Symmetry (equal contributors get equal credit), Dummy (zero marginal effect yields zero credit), and Additivity across combined models. Exact evaluation averages a feature's marginal contribution over all $2^d$ feature subsets/coalitions, so practical toolkits use TreeSHAP for trees or weighted sampling (KernelSHAP) for black-box networks.",
    keyTalkingPoints: [
      "Marginals depend on the baseline/background distribution used to mask missing features",
      "Off-manifold masked combinations can query unrealistic input points",
      "Always pair post-hoc attribution with perturbation sanity checks",
    ],
    deepDive:
      "Complexity drops from $O(2^d)$ to $O(T L D^2)$ for ensembles of $T$ trees of depth $D$ and leaves $L$.",
    followUpTrap:
      "Follow-up: If two identical features appear duplicated, how do Shapley values split credit? Answer: Symmetry splits the joint contribution evenly (50/50) between them.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "ai-sci-09",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Scenario",
    question:
      "You propose a new attention block claiming +2.1% accuracy over a baseline. Design a rigorous ablation and statistical verification protocol.",
    modelAnswer:
      "Freeze exact train/val/test splits, augmentation pipeline, optimizer schedule, and FLOP/parameter budget (match baseline capacity fairly). Vary exactly one component per row in the ablation table, run at least 3–5 independent random seeds reporting mean $\\pm$ std and paired significance/bootstrap CIs, evaluate error slices across rare classes, and measure inference latency alongside accuracy.",
    keyTalkingPoints: [
      "Isolating parameter count prevents mistaking extra capacity for architectural gain",
      "Report negative ablations and failure slices honestly",
      "Never tune hyperparameters extensively on the test set or report only the luckiest seed",
    ],
    deepDive:
      "A clean 5-seed paired bootstrap test distinguishes a genuine +2.1% architectural win from $\\pm 0.8\\%$ training variance.",
    followUpTrap:
      "Follow-up: What is a common hidden confounder in papers comparing a new model to an older baseline? Answer: Training the new model with stronger augmentations, cosine decay, or longer schedules than the baseline.",
    relatedLessonSlug: "ai-m18-overview",
  },
  {
    id: "ai-sci-10",
    sector: "artificial-intelligence",
    role: "ai-research-scientist",
    difficulty: "Scenario",
    question:
      "Explain why Value of Perfect Information (VPI) is always non-negative and why information can still have negative net utility in practice.",
    modelAnswer:
      "By Jensen's inequality, taking `max` after observing $E$ gives $\\mathbb{E}_E[\\max_a \\mathbb{E}[U\\mid a,E]] \\ge \\max_a \\mathbb{E}[U\\mid a]$, so VPI is strictly $\\ge 0$ (equal to 0 only when the optimal action never changes across observations). However, real-world sensing costs money, latency, or privacy exposure; if sensing cost exceeds VPI (or noise makes it imperfect, VOI < VPI), gathering the measurement reduces net utility.",
    keyTalkingPoints: [
      "VPI sets the hard upper ceiling price for any noisy sensor or survey",
      "When the prior already dominates strongly, VPI shrinks near zero",
      "Information is worth paying for only when it can flip the chosen decision",
    ],
    deepDive:
      "Value of Imperfect Information satisfies $0 \\le \\text{VOI}(E_{\\text{noisy}}) \\le \\text{VPI}(E_{\\text{exact}})$.",
    followUpTrap:
      "Follow-up: Is it possible for a totally reliable test to have VPI = 0? Answer: Yes—if every possible test outcome still recommends the exact same action.",
    relatedLessonSlug: "ai-m12-overview",
  },
];
