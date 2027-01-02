-- OrionCampus Artificial Intelligence Schema & Complete 6-Phase / 18-Module / 72-Sub-Module Skeleton
-- Idempotent migration: safe to re-run (uses ON CONFLICT ... DO UPDATE / DO NOTHING).
-- Uses the standard OrionCampus three-tier grading model (grading_config = NULL):
--   module_exam    : 45%
--   lab_assessment : 20%
--   course_final   : 35%
--   Pass course >= 70% overall AND >= 60% on Course Final Exam.
--
-- Seeds:
--   Sector     : Artificial Intelligence (slug: artificial-intelligence, active)
--   Course     : Artificial Intelligence (slug: artificial-intelligence, grading_config = NULL)
--   6 Phases, 18 Modules (M01-M18), 72 Sub-Modules (1.1-18.4, 4 per module), 18 Hands-On Labs (1 per module)
--   Course Final Exam metadata in public.exams (slug: ai-course-final)
--   Course Broadcast Room in public.chat_rooms ('Artificial Intelligence — Course Room')

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Defensive Schema Guard
-- ---------------------------------------------------------------------------

alter table public.courses
  add column if not exists grading_config jsonb;

alter table public.modules
  add column if not exists year_number int not null default 1;

-- ---------------------------------------------------------------------------
-- 2. Activate Artificial Intelligence Sector & Seed Flagship Course
-- ---------------------------------------------------------------------------

insert into public.sectors (slug, title, subtitle, status, display_order)
values (
  'artificial-intelligence',
  'Artificial Intelligence',
  'Rigorous foundations across rational agents, classical search, metaheuristics, constraint satisfaction, game theory, logical inference, probabilistic temporal models, neural networks, and computer vision.',
  'active',
  5
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

insert into public.courses (
  sector_id,
  slug,
  title,
  description,
  level_range,
  is_published,
  grading_config
)
select
  s.id,
  'artificial-intelligence',
  'Artificial Intelligence',
  'An institutional 6-Phase, 18-Module, 72-Sub-Module curriculum spanning rational intelligent agents, uninformed and heuristic search, classical planning, local search and evolutionary metaheuristics, constraint satisfaction, adversarial game playing and strategic equilibrium, propositional logical reasoning and fault diagnosis, Bayesian networks and probabilistic temporal models, machine learning fundamentals, backpropagation neural networks, convolutional computer vision, attention architectures, and explainable AI.',
  'Foundations to Advanced Systems',
  true,
  null
from public.sectors s
where s.slug = 'artificial-intelligence'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  description = excluded.description,
  level_range = excluded.level_range,
  is_published = excluded.is_published,
  grading_config = excluded.grading_config;

-- ---------------------------------------------------------------------------
-- 3. Seed 6 Phases & 18 Modules (M01-M18)
-- ---------------------------------------------------------------------------

insert into public.modules (
  course_id,
  year_number,
  phase_title,
  module_number,
  title,
  summary,
  estimated_minutes
)
select
  c.id,
  v.year_number,
  v.phase_title,
  v.module_number,
  v.title,
  v.summary,
  v.estimated_minutes
from public.courses c
cross join (
  values
    -- Phase 1: Intelligent Agents, Classical Search & Planning (M01-M04)
    (1, 'Phase 1: Intelligent Agents, Classical Search & Planning', 1, 'Artificial Intelligence & Intelligent Agents', 'Define rational intelligence, specify PEAS task environments, compare core agent architectures, and structure layered hierarchical control.', 80),
    (1, 'Phase 1: Intelligent Agents, Classical Search & Planning', 2, 'Uninformed Search Strategies', 'Formulate state-space problems and analyze breadth-first, depth-first, uniform-cost, depth-limited, iterative deepening, and bidirectional search.', 85),
    (1, 'Phase 1: Intelligent Agents, Classical Search & Planning', 3, 'Informed (Heuristic) Search Strategies', 'Design admissible and consistent heuristics, evaluate greedy best-first search, prove A* optimality, and bound memory with IDA*.', 90),
    (1, 'Phase 1: Intelligent Agents, Classical Search & Planning', 4, 'Classical Planning & Planning Algorithms', 'Represent declarative action schemas, compare forward and backward progression, extract planning-graph heuristics, and decompose hierarchical tasks.', 85),

    -- Phase 2: Metaheuristics & Constraint Satisfaction (M05-M07)
    (1, 'Phase 2: Metaheuristics & Constraint Satisfaction', 5, 'Local Search & Simulated Annealing', 'Navigate non-convex state-space landscapes using hill climbing variants, cooling schedules, acceptance probabilities, and asymptotic temperature limits.', 85),
    (1, 'Phase 2: Metaheuristics & Constraint Satisfaction', 6, 'Evolutionary Algorithms: Genetic Algorithms & Differential Evolution', 'Formulate chromosomal encodings, selection mechanisms, variation operators, population sizing trade-offs, and continuous differential evolution.', 90),
    (1, 'Phase 2: Metaheuristics & Constraint Satisfaction', 7, 'Constraint Satisfaction Problems', 'Model structured combinatorial constraints, accelerate backtracking via MRV/Degree/LCV heuristics, run forward checking, and enforce AC-3 arc consistency.', 90),

    -- Phase 3: Adversarial Search & Game Theory (M08-M09)
    (1, 'Phase 3: Adversarial Search & Game Theory', 8, 'Adversarial Search: Minimax & Alpha-Beta Pruning', 'Model multi-agent game trees, compute optimal minimax decisions, prune dominated subtrees via alpha-beta bounds, and mitigate horizon effects.', 90),
    (1, 'Phase 3: Adversarial Search & Game Theory', 9, 'Game Theory & Strategic Equilibrium', 'Analyze normal-form payoff matrices, dominance, pure and mixed Nash equilibria, Pareto optimality, mechanism design, and repeated strategic play.', 90),

    -- Phase 4: Knowledge-Based Systems & Logical Reasoning (M10-M11)
    (1, 'Phase 4: Knowledge-Based Systems & Logical Reasoning', 10, 'Propositional Reasoning & Definite Clauses', 'Construct propositional knowledge bases with definite Horn clauses and execute sound, complete forward-chaining and backward-chaining proofs.', 85),
    (1, 'Phase 4: Knowledge-Based Systems & Logical Reasoning', 11, 'Knowledge-Level Debugging & Consistency-Based Diagnosis', 'Debug incomplete rules interactively, track assumables via proof by contradiction, isolate minimal conflict sets, and diagnose engineered faults.', 90),

    -- Phase 5: Probabilistic Reasoning & Temporal Models (M12-M14)
    (1, 'Phase 5: Probabilistic Reasoning & Temporal Models', 12, 'Uncertainty, Probability & Bayes'' Rule', 'Quantify belief under uncertainty using probability axioms, marginalization, conditional independence, Bayes'' rule, and smoothed Naive Bayes models.', 85),
    (1, 'Phase 5: Probabilistic Reasoning & Temporal Models', 13, 'Bayesian Networks & Graphical Inference', 'Build directed acyclic graphical models, read d-separation and Markov blankets, run exact variable elimination, and apply Monte Carlo sampling.', 95),
    (1, 'Phase 5: Probabilistic Reasoning & Temporal Models', 14, 'Probabilistic Reasoning Over Time: HMMs & Kalman Filters', 'Model sequential dynamics via stationary Markov chains, Hidden Markov Model filtering and smoothing, Viterbi decoding, and 1D Kalman estimation.', 95),

    -- Phase 6: Machine Learning, Neural Networks & Deep Computer Vision (M15-M18)
    (1, 'Phase 6: Machine Learning, Neural Networks & Deep Computer Vision', 15, 'Learning in AI & Machine Learning Fundamentals', 'Compare learning paradigms, diagnose bias-variance trade-offs, optimize loss objectives with gradient descent, and enforce disciplined cross-validation.', 90),
    (1, 'Phase 6: Machine Learning, Neural Networks & Deep Computer Vision', 16, 'Neural Networks & Backpropagation', 'Overcome linear limits with multi-layer architectures, non-linear activations, chain-rule backpropagation, careful initialization, and adaptive optimizers.', 95),
    (1, 'Phase 6: Machine Learning, Neural Networks & Deep Computer Vision', 17, 'Convolutional Neural Networks & Computer Vision', 'Extract hierarchical visual representations using kernels, stride, padding, pooling, receptive-field math, and transfer learning on vision backbones.', 95),
    (1, 'Phase 6: Machine Learning, Neural Networks & Deep Computer Vision', 18, 'Advanced Deep Learning, Attention & Explainable AI', 'Evaluate imbalanced classification rigorously, deploy spatial/channel attention and Vision Transformers, interpret predictions via Grad-CAM, and run clean ablations.', 95)
) as v(year_number, phase_title, module_number, title, summary, estimated_minutes)
where c.slug = 'artificial-intelligence'
on conflict (course_id, module_number) do update set
  year_number = excluded.year_number,
  phase_title = excluded.phase_title,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 4. Seed All 72 Sub-Modules (1.1 through 18.4, 4 per module)
-- ---------------------------------------------------------------------------

insert into public.sub_modules (
  course_id,
  module_id,
  order_index,
  global_order,
  slug,
  code,
  title,
  summary,
  estimated_minutes
)
select
  c.id,
  m.id,
  v.order_index,
  v.global_order,
  v.slug,
  v.code,
  v.title,
  v.summary,
  v.estimated_minutes
from public.courses c
join public.modules m on m.course_id = c.id
join (
  values
    -- Module 1: Artificial Intelligence & Intelligent Agents
    (1, 1, 1, 'ai-1-1-scope-foundations-rational-ai', '1.1', 'Scope & Foundations of Rational AI', 'Distinguish acting humanly, thinking humanly, thinking rationally, and acting rationally across modern artificial intelligence disciplines.', 20),
    (1, 2, 2, 'ai-1-2-peas-task-environment-properties', '1.2', 'PEAS & Task Environment Properties', 'Specify Performance measure, Environment, Actuators, and Sensors and classify observability, determinism, episodes, dynamics, and agency.', 20),
    (1, 3, 3, 'ai-1-3-agent-architectures-reflex-utility', '1.3', 'Agent Architectures: Reflex, Model, Goal & Utility', 'Compare simple reflex, model-based, goal-based, utility-based, and learning agent structures by adaptability and decision quality.', 20),
    (1, 4, 4, 'ai-1-4-hierarchical-control-layered-agents', '1.4', 'Hierarchical Control & Layered Agent Systems', 'Separate high-level strategic deliberation from reactive low-level perception-action loops inside scalable layered architectures.', 20),

    -- Module 2: Uninformed Search Strategies
    (2, 1, 5, 'ai-2-1-state-space-formulation-graphs', '2.1', 'State-Space Problem Formulation & Search Graphs', 'Define initial states, actions, transition models, goal tests, and step costs while preventing repeated-state loops via explored sets.', 21),
    (2, 2, 6, 'ai-2-2-bfs-dfs-analysis', '2.2', 'Breadth-First & Depth-First Search Analysis', 'Compare FIFO queue and LIFO stack frontiers across completeness, optimality, time complexity, and memory consumption.', 21),
    (2, 3, 7, 'ai-2-3-uniform-cost-depth-limited-search', '2.3', 'Uniform-Cost Search & Depth-Limited Search', 'Guarantee least-cost paths under positive step costs with priority queues and bound runaway recursion using fixed depth limits.', 21),
    (2, 4, 8, 'ai-2-4-iterative-deepening-bidirectional', '2.4', 'Iterative Deepening & Bidirectional Search', 'Combine linear memory with shallowest-goal optimality via iterative deepening and cut search branching exponentially from both ends.', 22),

    -- Module 3: Informed (Heuristic) Search Strategies
    (3, 1, 9, 'ai-3-1-heuristics-admissibility-consistency', '3.1', 'Heuristic Functions, Admissibility & Consistency', 'Construct informed distance estimates, verify non-overestimation and triangle inequalities, and connect consistency to graph search.', 22),
    (3, 2, 10, 'ai-3-2-greedy-best-first-dominance', '3.2', 'Greedy Best-First Search & Dominance', 'Examine fast goal-directed expansion using h(n), failure cases around local traps, and when one admissible heuristic dominates another.', 22),
    (3, 3, 11, 'ai-3-3-astar-optimality-complexity', '3.3', 'A* Search: Optimality, Graph Search & Complexity', 'Combine path cost g(n) and estimate h(n) into f(n), proving tree/graph optimality and measuring node-expansion efficiency.', 23),
    (3, 4, 12, 'ai-3-4-memory-bounded-search-idastar', '3.4', 'Memory-Bounded Search & Iterative Deepening A* (IDA*)', 'Scale optimal search onto tight memory budgets using f-cost cutoff iterations, RBFS, and simplified memory-bounded strategies.', 23),

    -- Module 4: Classical Planning & Planning Algorithms
    (4, 1, 13, 'ai-4-1-classical-planning-action-schemas', '4.1', 'The Classical Planning Problem & Action Schemas', 'Encode factored state predicates, preconditions, and add/delete effects declaratively using structured action schema notation.', 21),
    (4, 2, 14, 'ai-4-2-forward-backward-state-space', '4.2', 'Forward & Backward State-Space Search', 'Compare forward progression from the initial state against goal-directed backward regression while handling irrelevant branching factors.', 21),
    (4, 3, 15, 'ai-4-3-planning-graphs-heuristic-extraction', '4.3', 'Planning Graphs & Heuristic Extraction', 'Construct alternating state and action levels with mutex relations to derive fast delete-relaxation and level-cost planning heuristics.', 22),
    (4, 4, 16, 'ai-4-4-partial-order-hierarchical-planning', '4.4', 'Partial-Order & Hierarchical Task Planning', 'Defer unnecessary action ordering constraints and organize large multi-step procedures using hierarchical task network refinements.', 21),

    -- Module 5: Local Search & Simulated Annealing
    (5, 1, 17, 'ai-5-1-state-space-landscapes', '5.1', 'State-Space Landscapes: Local Optima, Plateaus & Ridges', 'Map objective functions over neighborhood topologies and diagnose shoulders, flat plateaus, narrow ridges, and deceptive local peaks.', 21),
    (5, 2, 18, 'ai-5-2-hill-climbing-variations', '5.2', 'Hill Climbing & Its Variations (Steepest, Stochastic, Random-Restart)', 'Analyze steepest-ascent, first-choice, stochastic, sideways-move, and random-restart hill climbing across completeness and speed.', 21),
    (5, 3, 19, 'ai-5-3-simulated-annealing-cooling', '5.3', 'Simulated Annealing: Cooling Schedules & Acceptance Probability', 'Escape local optima by accepting worsening moves probabilistically with exp(Delta E / T) along geometric or logarithmic cooling schedules.', 22),
    (5, 4, 20, 'ai-5-4-temperature-limits-non-convex', '5.4', 'Temperature Limits ($T \to \infty$, $T \to 0$) & Non-Convex Optimization', 'Interpret asymptotic acceptance behavior as temperature approaches infinity versus zero and apply annealing to continuous non-convex losses.', 21),

    -- Module 6: Evolutionary Algorithms: Genetic Algorithms & Differential Evolution
    (6, 1, 21, 'ai-6-1-ga-representation-fitness-terminology', '6.1', 'Genetic Algorithm Representation, Fitness & Terminology', 'Encode candidate solutions as bitstrings, permutations, or real vectors and design smooth fitness objectives free of premature dominance.', 22),
    (6, 2, 22, 'ai-6-2-selection-mechanisms-roulette-tournament', '6.2', 'Selection Mechanisms: Roulette-Wheel, Rank & Tournament', 'Balance exploration against exploitation pressure using fitness-proportionate, rank-scaled, elitist, and tournament selection strategies.', 22),
    (6, 3, 23, 'ai-6-3-crossover-mutation-population-sizing', '6.3', 'Crossover, Mutation & Population Sizing Trade-Offs', 'Tune single-point, uniform, and order crossover alongside mutation rates and population budgets to avoid premature convergence.', 23),
    (6, 4, 24, 'ai-6-4-differential-evolution-operators', '6.4', 'Differential Evolution: Mutation Vectors, Crossover & Greedy Selection', 'Optimize continuous spaces using scaled vector differences, binomial recombination, and one-to-one greedy survivor replacement.', 23),

    -- Module 7: Constraint Satisfaction Problems
    (7, 1, 25, 'ai-7-1-formal-csp-formulation', '7.1', 'Formal CSP Formulation: Variables, Domains & Constraints ($k$-Knights, N-Queens, Map Coloring)', 'Model combinatorial puzzles and scheduling assignments cleanly via finite variable domains and unary, binary, or global constraints.', 22),
    (7, 2, 26, 'ai-7-2-backtracking-variable-value-ordering', '7.2', 'Backtracking Search & Variable/Value Ordering (MRV, Degree, LCV)', 'Prune exponential backtracking trees with fail-first Minimum Remaining Values, Degree tie-breaking, and Least Constraining Value selection.', 22),
    (7, 3, 27, 'ai-7-3-forward-checking-inference', '7.3', 'Forward Checking & Inference During Search', 'Propagate assignments immediately to neighboring unassigned domains to detect dead ends long before leaf nodes are reached.', 23),
    (7, 4, 28, 'ai-7-4-constraint-propagation-ac3', '7.4', 'Constraint Propagation & Arc Consistency (AC-3)', 'Maintain directed arc consistency across constraint queues using the AC-3 revision loop and analyze worst-case runtime.', 23),

    -- Module 8: Adversarial Search: Minimax & Alpha-Beta Pruning
    (8, 1, 29, 'ai-8-1-multi-agent-games-game-trees', '8.1', 'Multi-Agent Games vs. Single-Agent Search & Game Trees', 'Formalize deterministic zero-sum turn-taking environments with initial state, player function, legal moves, transition, and terminal utility.', 22),
    (8, 2, 30, 'ai-8-2-minimax-algorithm-optimal-paths', '8.2', 'The Minimax Algorithm & Optimal Decision Paths', 'Propagate worst-case optimal utilities recursively upward across MAX and MIN plies to identify guaranteed equilibrium strategies.', 22),
    (8, 3, 31, 'ai-8-3-alpha-beta-pruning-move-ordering', '8.3', 'Alpha-Beta Pruning: Cutoffs, Move Ordering & Complexity Gains', 'Track lower and upper path bounds to discard provably irrelevant branches and double reachable ply depth under strong move ordering.', 23),
    (8, 4, 32, 'ai-8-4-depth-limited-eval-horizon-effects', '8.4', 'Depth-Limited Search, Evaluation Functions & Horizon Effects', 'Score non-terminal boards with weighted linear features, add quiescence checks, and prevent deceptive tactical horizon blunders.', 23),

    -- Module 9: Game Theory & Strategic Equilibrium
    (9, 1, 33, 'ai-9-1-payoff-matrices-dominant-strategies', '9.1', 'Normal-Form Payoff Matrices & Dominant Strategies', 'Represent simultaneous multi-agent games in strategic form and eliminate strictly dominated choices iteratively.', 22),
    (9, 2, 34, 'ai-9-2-pure-nash-pareto-optimality', '9.2', 'Pure-Strategy Nash Equilibrium & Pareto Optimality', 'Locate mutually best responses in payoff tables and distinguish individually stable equilibria from collectively optimal Pareto outcomes.', 22),
    (9, 3, 35, 'ai-9-3-mixed-nash-expected-payoffs', '9.3', 'Mixed-Strategy Nash Equilibrium & Expected Payoffs', 'Solve indifference equations over probability distributions to compute randomized equilibria when no pure strategy holds stable.', 23),
    (9, 4, 36, 'ai-9-4-coordination-mechanism-design-repeated', '9.4', 'Multi-Agent Coordination, Mechanism Design & Repeated Games', 'Analyze iterated cooperation incentives, folk-theorem dynamics, auction truth-telling rules, and aligned multi-agent incentives.', 23),

    -- Module 10: Propositional Reasoning & Definite Clauses
    (10, 1, 37, 'ai-10-1-knowledge-based-agents-semantics', '10.1', 'Knowledge-Based Agents, Syntax & Propositional Semantics', 'Separate declarative knowledge from inference engines and evaluate models, truth tables, validity, satisfiability, and entailment.', 21),
    (10, 2, 38, 'ai-10-2-definite-clauses-horn-kbs', '10.2', 'Propositional Definite Clauses & Horn Knowledge Bases', 'Express efficient rule-based systems with atomic facts and implication heads to support linear-time deductive inference.', 21),
    (10, 3, 39, 'ai-10-3-forward-chaining-bottom-up', '10.3', 'Bottom-Up (Forward Chaining) Proof Procedures', 'Compute minimal fixed-point consequence sets iteratively from known facts whenever new observations arrive.', 21),
    (10, 4, 40, 'ai-10-4-backward-chaining-top-down', '10.4', 'Top-Down (Backward Chaining) Proof Procedures & Soundness/Completeness', 'Verify target queries recursively via goal-directed rule expansion and confirm soundness, completeness, and termination guarantees.', 22),

    -- Module 11: Knowledge-Level Debugging & Consistency-Based Diagnosis
    (11, 1, 41, 'ai-11-1-ask-the-user-missing-rule-debugging', '11.1', 'Ask-the-User Interactive Querying & Missing-Rule Debugging', 'Gather missing environmental facts interactively from domain operators and trace false positives or missing conclusions to faulty clauses.', 22),
    (11, 2, 42, 'ai-11-2-proof-by-contradiction-assumables', '11.2', 'Proof by Contradiction & Assumables', 'Represent normal component health assumptions explicitly and infer conflicts when observed symptoms contradict expected behavior.', 22),
    (11, 3, 43, 'ai-11-3-minimal-conflict-sets-abduction', '11.3', 'Minimal Conflict Sets & Abductive Reasoning', 'Compute hitting sets over minimal inconsistent assumption groups to synthesize parsimonious explanatory diagnoses for observed failures.', 23),
    (11, 4, 44, 'ai-11-4-consistency-based-fault-diagnosis', '11.4', 'Consistency-Based Fault Diagnosis in Engineered Systems', 'Diagnose multi-component electrical, sensor, and software faults systematically by contrasting expected models against live telemetry.', 23),

    -- Module 12: Uncertainty, Probability & Bayes' Rule
    (12, 1, 45, 'ai-12-1-uncertainty-axioms-probability', '12.1', 'Acting Under Uncertainty & Axioms of Probability', 'Explain why rigid logic breaks under partial knowledge and apply Kolmogorov axioms, random variables, and expected utility.', 21),
    (12, 2, 46, 'ai-12-2-joint-distributions-marginalization', '12.2', 'Joint Distributions, Marginalization & Conditional Independence', 'Sum out unobserved variables accurately, apply the chain rule, and exploit conditional independence to curb exponential table sizes.', 21),
    (12, 3, 47, 'ai-12-3-bayes-rule-posterior-updating', '12.3', 'Bayes'' Rule & Posterior Belief Updating', 'Update prior beliefs proportionally to observation likelihoods and normalize posteriors cleanly across diagnostic hypotheses.', 21),
    (12, 4, 48, 'ai-12-4-naive-bayes-laplace-smoothing', '12.4', 'Naive Bayes Classification & Laplace Smoothing', 'Build fast probabilistic classifiers under conditional feature independence using log-probabilities and additive smoothing against zero counts.', 22),

    -- Module 13: Bayesian Networks & Graphical Inference
    (13, 1, 49, 'ai-13-1-dags-conditional-probability-tables', '13.1', 'Directed Acyclic Graphs & Conditional Probability Tables (CPTs)', 'Factor complex joint distributions compactly using causal parent-child DAG edges and local conditional probability tables.', 23),
    (13, 2, 50, 'ai-13-2-local-semantics-markov-blanket-dsep', '13.2', 'Local Semantics, Markov Blanket & d-Separation', 'Test graphical independence across chains, forks, and colliders (explaining away) and isolate any node''s minimal Markov blanket.', 24),
    (13, 3, 51, 'ai-13-3-exact-inference-variable-elimination', '13.3', 'Exact Inference by Enumeration & Variable Elimination', 'Eliminate redundant exponential sub-computations via factor multiplication, pointwise summing out, and smart elimination orderings.', 24),
    (13, 4, 52, 'ai-13-4-approximate-inference-sampling-mcmc', '13.4', 'Approximate Inference: Rejection, Likelihood Weighting & Gibbs Sampling', 'Estimate posterior queries on dense networks using prior sampling, rejection, weighted evidence clamping, and Markov chain Gibbs sweeps.', 24),

    -- Module 14: Probabilistic Reasoning Over Time: HMMs & Kalman Filters
    (14, 1, 53, 'ai-14-1-stationary-markov-chains', '14.1', 'Stationary Markov Chains & Transition Models', 'Model discrete sequential state evolutions with first-order Markov assumptions, transition matrices, and stationary distributions.', 23),
    (14, 2, 54, 'ai-14-2-hmm-filtering-prediction-smoothing', '14.2', 'Hidden Markov Models: Filtering, Prediction & Smoothing', 'Separate latent state dynamics from noisy emissions and compute online belief states, future rollouts, and hindsight smoothed posteriors.', 24),
    (14, 3, 55, 'ai-14-3-viterbi-most-likely-sequence', '14.3', 'Most Likely Sequence Decoding via the Viterbi Algorithm', 'Recover the single highest-probability hidden state trajectory over noisy observation streams using dynamic programming backpointers.', 24),
    (14, 4, 56, 'ai-14-4-continuous-state-1d-kalman-filter', '14.4', 'Continuous-State Estimation & 1D Kalman Filtering', 'Track noisy continuous position and velocity via predict-update Gaussian cycles, Kalman gain weighting, and uncertainty covariance contraction.', 24),

    -- Module 15: Learning in AI & Machine Learning Fundamentals
    (15, 1, 57, 'ai-15-1-learning-paradigms-inductive', '15.1', 'Supervised, Unsupervised & Inductive Learning Paradigms', 'Frame classification, regression, clustering, and representation problems while understanding inductive bias and hypothesis spaces.', 22),
    (15, 2, 58, 'ai-15-2-generalization-bias-variance', '15.2', 'Generalization, Overfitting, Underfitting & Bias-Variance Trade-Off', 'Diagnose training-validation gaps cleanly and balance model capacity against noise sensitivity to minimize expected test error.', 22),
    (15, 3, 59, 'ai-15-3-loss-functions-gradient-descent-scaling', '15.3', 'Loss Functions, Gradient Descent & Feature Scaling', 'Optimize MSE and cross-entropy losses iteratively with batch, stochastic, and mini-batch gradient updates after proper normalization.', 23),
    (15, 4, 60, 'ai-15-4-cross-validation-regularization-challenges', '15.4', 'Cross-Validation, Regularization & Core Challenges in Learning Algorithms', 'Prevent data leakage with k-fold splits, apply L1/L2 penalties and early stopping, and address noisy, sparse, or shifted datasets.', 23),

    -- Module 16: Neural Networks & Backpropagation
    (16, 1, 61, 'ai-16-1-perceptrons-linear-separability-activations', '16.1', 'Perceptrons, Linear Separability & Non-Linear Activations', 'See why single-layer linear units fail on XOR and compare Sigmoid, Tanh, ReLU, Leaky ReLU, and GELU non-linearities.', 23),
    (16, 2, 62, 'ai-16-2-feed-forward-mlp-architecture', '16.2', 'Feed-Forward Multi-Layer Neural Network Architecture', 'Trace matrix forward passes across input, hidden, and softmax/linear output layers while counting trainable parameters accurately.', 24),
    (16, 3, 63, 'ai-16-3-backpropagation-chain-rule', '16.3', 'Backpropagation: Chain Rule & Gradient Computation Walkthrough', 'Propagate error deltas backward layer by layer through computational graphs to compute exact weight and bias gradients.', 24),
    (16, 4, 64, 'ai-16-4-initialization-vanishing-gradients-optimizers', '16.4', 'Weight Initialization, Vanishing Gradients & Modern Optimizers', 'Stabilize deep training with Xavier/He initialization, normalization, residual paths, Momentum, RMSProp, and AdamW.', 24),

    -- Module 17: Convolutional Neural Networks & Computer Vision
    (17, 1, 65, 'ai-17-1-visual-representation-convolution-layers', '17.1', 'Visual Representation & Convolution Layers (Kernels, Stride, Padding)', 'Apply spatial filters across multi-channel image tensors using local weight sharing, stride intervals, and valid or same padding.', 23),
    (17, 2, 66, 'ai-17-2-pooling-receptive-fields-hierarchy', '17.2', 'Pooling Layers, Receptive Fields & Feature Hierarchy', 'Aggregate local activations via max and global average pooling while tracking how effective receptive fields grow from edges to objects.', 24),
    (17, 3, 67, 'ai-17-3-fc-heads-dimension-math-blocks', '17.3', 'Fully Connected Heads, Output Dimension Math & Architectural Blocks', 'Compute exact tensor dimensions using (W - K + 2P)/S + 1 and assemble residual, bottleneck, and inverted-residual building blocks.', 24),
    (17, 4, 68, 'ai-17-4-transfer-learning-finetuning-vision', '17.4', 'Transfer Learning & Fine-Tuning Pretrained Vision Backbones', 'Adapt pretrained image encoders via frozen feature extraction, differential learning rates, augmentation, and careful domain shift checks.', 24),

    -- Module 18: Advanced Deep Learning, Attention & Explainable AI
    (18, 1, 69, 'ai-18-1-class-imbalance-pr-f1-roc-auc', '18.1', 'Handling Class Imbalance, Precision-Recall, F1 & ROC-AUC', 'Move past misleading accuracy using confusion matrices, class weighting, focal loss, threshold tuning, F1, PR-AUC, and ROC-AUC.', 23),
    (18, 2, 70, 'ai-18-2-attention-mechanisms-vision-transformers', '18.2', 'Spatial & Channel Attention Mechanisms & Vision Transformers', 'Compare squeeze-excitation channel weighting, spatial masks, patch embeddings, and multi-head scaled dot-product self-attention.', 24),
    (18, 3, 71, 'ai-18-3-explainable-ai-grad-cam', '18.3', 'Explainable AI (XAI) & Grad-CAM Visual Attribution', 'Generate class-discriminative saliency maps via gradient-weighted feature activations to catch spurious shortcuts and build trust.', 24),
    (18, 4, 72, 'ai-18-4-experimental-evaluation-ablations-production', '18.4', 'Rigorous Experimental Evaluation, Ablations & Production AI Reporting', 'Design controlled ablation studies, confidence intervals, error slicing, latency budgets, and reproducible deployment evaluations.', 24)
) as v(module_number, order_index, global_order, slug, code, title, summary, estimated_minutes)
  on m.module_number = v.module_number
where c.slug = 'artificial-intelligence'
on conflict (slug) do update set
  course_id = excluded.course_id,
  module_id = excluded.module_id,
  order_index = excluded.order_index,
  global_order = excluded.global_order,
  code = excluded.code,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 5. Seed 18 Hands-On Labs (1 per module, matching public.labs schema)
-- ---------------------------------------------------------------------------

insert into public.labs (
  module_id,
  slug,
  title,
  lab_type,
  instructions_markdown,
  config,
  flag_sha256
)
select
  m.id,
  v.slug,
  v.title,
  v.lab_type,
  v.instructions_markdown,
  v.config::jsonb,
  v.flag_sha256
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    (
      1,
      'lab-ai-m01-peas-agent-architectures',
      'PEAS Environment & Agent Architecture Lab',
      'quiz',
      'Classify real-world task environments across observability, determinism, episodes, and dynamics, then match them to the right agent architecture.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim1q1",
            "topic": "Environment Properties",
            "question": "How is an autonomous city delivery drone''s task environment best classified?",
            "options": [
              "Partially observable, stochastic, sequential, dynamic, continuous",
              "Fully observable, deterministic, episodic, static, discrete",
              "Single-agent, static, discrete, fully observable"
            ],
            "correctIndex": 0,
            "explanation": "Weather, traffic, and sensor noise make city flight dynamic, stochastic, continuous, and only partially observable."
          },
          {
            "id": "aim1q2",
            "topic": "Agent Architecture",
            "question": "Which agent type explicitly trades off conflicting criteria like travel time versus battery safety?",
            "options": [
              "Utility-based agent",
              "Simple reflex agent",
              "Stateless lookup table"
            ],
            "correctIndex": 0,
            "explanation": "Utility functions map outcomes onto a real scale so agents balance speed, cost, and safety rationally."
          },
          {
            "id": "aim1q3",
            "topic": "PEAS",
            "question": "In a PEAS specification for a warehouse sorting robot, what belongs under Performance Measure?",
            "options": [
              "Packages sorted accurately per hour with zero damage",
              "Overhead depth camera and barcode scanner",
              "Gripper arm and conveyor diverter"
            ],
            "correctIndex": 0,
            "explanation": "Cameras are sensors and grippers are actuators; throughput and accuracy measure performance."
          }
        ]
      }',
      null
    ),
    (
      2,
      'lab-ai-m02-uninformed-search-trace',
      'Uninformed Search Frontier & Complexity Lab',
      'cli_terminal',
      'Inspect the route graph trace comparing BFS, DFS, UCS, and Iterative Deepening to confirm the optimal path cost and submit the verification flag.',
      '{
        "device": "linux",
        "console_name": "Search Frontier Trace Shell",
        "prompt_prefix": "agent@search-lab:~$",
        "privileged_prefix": "agent@search-lab:#",
        "suggested_commands": ["help", "show graph", "run bfs", "run ucs", "clear"],
        "objectives": [
          { "id": "graph", "command_match": "show graph", "label": "Inspect weighted directed edges" },
          { "id": "bfs", "command_match": "run bfs", "label": "Check fewest-hops path found by BFS" },
          { "id": "ucs", "command_match": "run ucs", "label": "Check least-cost path found by UCS" }
        ],
        "command_responses": {
          "show graph": "Start S -> A (cost 8), S -> B (cost 2)\nA -> G (cost 4)\nB -> C (cost 3), C -> G (cost 2)",
          "run bfs": "BFS fewest-hops path: S -> A -> G (2 hops, total cost = 12) [SUBOPTIMAL for cost!]",
          "run ucs": "UCS least-cost path : S -> B -> C -> G (3 hops, total cost = 7) [OPTIMAL]"
        },
        "flag_instruction": "Submit ORION{UCS_COST_<LOWEST_COST>} using the exact optimal total path cost reported by UCS."
      }',
      encode(digest(convert_to('ORION{UCS_COST_7}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      3,
      'lab-ai-m03-astar-heuristic-lab',
      'A* Heuristic Admissibility & Node Expansion Lab',
      'cli_terminal',
      'Audit heuristic estimates h(n) against true remaining costs h*(n) to identify admissibility and submit the optimal A* cost flag.',
      '{
        "device": "linux",
        "console_name": "A* Heuristic Verifier",
        "prompt_prefix": "agent@astar-lab:~$",
        "privileged_prefix": "agent@astar-lab:#",
        "suggested_commands": ["help", "show heuristics", "run astar", "clear"],
        "objectives": [
          { "id": "heur", "command_match": "show heuristics", "label": "Verify h(n) <= h*(n) for every state" },
          { "id": "astar", "command_match": "run astar", "label": "Inspect optimal A* expansion order and final cost" }
        ],
        "command_responses": {
          "show heuristics": "Node  h(n)  h*(n)  Admissible\nS     6     9      YES\nA     4     5      YES\nB     2     4      YES\nG     0     0      YES",
          "run astar": "Expand order: S(f=6) -> B(g=5,h=2,f=7) -> A(g=4,h=4,f=8) -> G(g=9,h=0,f=9)\nOptimal path confirmed: S -> A -> G (total cost = 9)"
        },
        "flag_instruction": "Submit ORION{ASTAR_OPTIMAL_<COST>} with the confirmed optimal path cost."
      }',
      encode(digest(convert_to('ORION{ASTAR_OPTIMAL_9}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      4,
      'lab-ai-m04-classical-planning-quiz',
      'Classical Planning & Planning Graph Lab',
      'quiz',
      'Validate preconditions, add/delete effects, and planning-graph mutex rules across declarative action schemas.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim4q1",
            "topic": "Mutex",
            "question": "Two actions in a planning graph cannot run at the same level if one deletes a precondition of the other. What is this mutex called?",
            "options": ["Interference", "Admissibility", "Stationarity"],
            "correctIndex": 0,
            "explanation": "Interference marks two actions where one clobbers a literal required by the other."
          },
          {
            "id": "aim4q2",
            "topic": "Regression",
            "question": "Why does backward state-space search often beat forward search on large domains?",
            "options": [
              "It considers only actions relevant to achieving the goal literals",
              "It skips precondition checks completely",
              "It removes all memory usage"
            ],
            "correctIndex": 0,
            "explanation": "Goal-directed regression ignores irrelevant actions that do not affect unresolved goal facts."
          },
          {
            "id": "aim4q3",
            "topic": "Heuristics",
            "question": "How is a simple admissible planning heuristic extracted from a problem?",
            "options": [
              "Delete relaxation (ignoring all negative delete effects)",
              "Removing every goal literal",
              "Doubling all step costs randomly"
            ],
            "correctIndex": 0,
            "explanation": "Dropping delete effects only makes the relaxed problem easier, never overestimating true plan length."
          }
        ]
      }',
      null
    ),
    (
      5,
      'lab-ai-m05-simulated-annealing-quiz',
      'Local Search & Simulated Annealing Lab',
      'quiz',
      'Evaluate landscape traps, hill-climbing restarts, and Boltzmann acceptance probabilities across high and low temperature limits.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim5q1",
            "topic": "Temperature Limits",
            "question": "As temperature T approaches infinity in Simulated Annealing, how does the algorithm behave?",
            "options": [
              "It accepts almost every uphill or downhill move like a random walk",
              "It freezes immediately at the starting state",
              "It turns into strict greedy steepest-ascent hill climbing"
            ],
            "correctIndex": 0,
            "explanation": "When T is huge, exp(Delta E / T) approaches 1 so worsening moves are accepted freely."
          },
          {
            "id": "aim5q2",
            "topic": "Zero Temperature",
            "question": "As T approaches 0, Simulated Annealing converges toward which behavior?",
            "options": [
              "Greedy local search accepting only improving moves",
              "Uniform random sampling",
              "Breadth-first tree expansion"
            ],
            "correctIndex": 0,
            "explanation": "At near-zero temperature, exp(Delta E / T) approaches 0 for negative Delta E, blocking worsening steps."
          },
          {
            "id": "aim5q3",
            "topic": "Random Restarts",
            "question": "Why does random-restart hill climbing solve many non-convex problems effectively?",
            "options": [
              "Independent starting states escape local maxima probabilistically",
              "It guarantees visiting every state in sorted order",
              "It eliminates evaluation cost completely"
            ],
            "correctIndex": 0,
            "explanation": "If each trial succeeds with probability p, expected restarts scale as 1/p."
          }
        ]
      }',
      null
    ),
    (
      6,
      'lab-ai-m06-evolutionary-ga-de-quiz',
      'Genetic Algorithms & Differential Evolution Lab',
      'quiz',
      'Tune selection pressure, crossover/mutation balance, and Differential Evolution mutation scaling for continuous optimization.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim6q1",
            "topic": "Selection",
            "question": "Which risk increases when roulette-wheel selection uses raw unscaled fitness values dominated by one super-individual?",
            "options": [
              "Premature convergence and rapid loss of diversity",
              "Infinite memory growth from search frontiers",
              "Exact completeness guarantee"
            ],
            "correctIndex": 0,
            "explanation": "One outlier takes nearly all selection slots, collapsing genetic diversity too early."
          },
          {
            "id": "aim6q2",
            "topic": "DE Mutation",
            "question": "How does Differential Evolution form a mutant vector from population members?",
            "options": [
              "Adding a scaled vector difference F * (x_b - x_c) to a base vector x_a",
              "Swapping ASCII bitstrings at random",
              "Computing exact analytical Hessians"
            ],
            "correctIndex": 0,
            "explanation": "DE perturbs vectors proportionally to population spread via v = x_a + F(x_b - x_c)."
          },
          {
            "id": "aim6q3",
            "topic": "DE Selection",
            "question": "When does a trial vector replace its target parent in Differential Evolution?",
            "options": [
              "Only when its objective fitness is equal to or better than the parent (greedy selection)",
              "Always unconditionally after every generation",
              "Only if its mutation rate exceeds 0.9"
            ],
            "correctIndex": 0,
            "explanation": "Pairwise greedy replacement ensures best-individual quality never degrades across generations."
          }
        ]
      }',
      null
    ),
    (
      7,
      'lab-ai-m07-csp-ac3-propagation',
      'CSP Backtracking, MRV & AC-3 Propagation Lab',
      'cli_terminal',
      'Inspect a 3-region map coloring CSP after applying Forward Checking and AC-3 arc consistency to find the surviving color for region C and submit the flag.',
      '{
        "device": "linux",
        "console_name": "CSP Solver & AC-3 Trace",
        "prompt_prefix": "agent@csp-lab:~$",
        "privileged_prefix": "agent@csp-lab:#",
        "suggested_commands": ["help", "show csp", "run ac3", "clear"],
        "objectives": [
          { "id": "csp", "command_match": "show csp", "label": "Inspect variables, domains, and inequality edges" },
          { "id": "ac3", "command_match": "run ac3", "label": "Run AC-3 pruning queue to consistency" }
        ],
        "command_responses": {
          "show csp": "Variables: A={Red}, B={Red, Green}, C={Red, Green, Blue}\nConstraints: A!=B, B!=C, A!=C",
          "run ac3": "Revise(B,A): remove Red -> B={Green}\nRevise(C,A): remove Red -> C={Green, Blue}\nRevise(C,B): remove Green -> C={Blue}\nAC-3 converged: A=Red, B=Green, C=Blue"
        },
        "flag_instruction": "Submit ORION{AC3_C_<FINAL_COLOR_UPPER>} using the unique color surviving in domain C."
      }',
      encode(digest(convert_to('ORION{AC3_C_BLUE}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      8,
      'lab-ai-m08-minimax-alphabeta-lab',
      'Minimax & Alpha-Beta Cutoff Trace Lab',
      'cli_terminal',
      'Walk through an adversarial MAX-MIN-MAX game tree trace to verify the optimal root minimax value and how many leaf evaluations alpha-beta prunes.',
      '{
        "device": "linux",
        "console_name": "Alpha-Beta Game Tree Trace",
        "prompt_prefix": "agent@minimax:~$",
        "privileged_prefix": "agent@minimax:#",
        "suggested_commands": ["help", "show leaves", "run alphabeta", "clear"],
        "objectives": [
          { "id": "leaves", "command_match": "show leaves", "label": "Inspect terminal payoffs under left and right MIN children" },
          { "id": "ab", "command_match": "run alphabeta", "label": "Observe beta cutoff skipping remaining right siblings" }
        ],
        "command_responses": {
          "show leaves": "Left MIN node  : [3, 12, 8] -> MIN chooses 3 (sets root alpha = 3)\nRight MIN node : [2, 4, 6]  -> first leaf is 2 <= alpha(3) -> PRUNED!",
          "run alphabeta": "Beta cutoff triggers after evaluating 2 under Right MIN.\n2 sibling leaves skipped.\nOptimal root MAX value = 3"
        },
        "flag_instruction": "Submit ORION{MINIMAX_<ROOT_VALUE>_PRUNED<SKIPPED>}."
      }',
      encode(digest(convert_to('ORION{MINIMAX_3_PRUNED2}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      9,
      'lab-ai-m09-game-theory-nash-quiz',
      'Payoff Matrices & Nash Equilibrium Lab',
      'quiz',
      'Identify dominant strategies, pure Nash equilibria, Pareto efficiency, and mixed-strategy indifference probabilities.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim9q1",
            "topic": "Nash Equilibrium",
            "question": "What defines a pure-strategy Nash Equilibrium?",
            "options": [
              "No player can raise their payoff by unilaterally changing only their own action",
              "Every player earns the maximum possible sum of payoffs",
              "Both players pick completely identical actions"
            ],
            "correctIndex": 0,
            "explanation": "A strategy profile is Nash-stable when every player''s move is already a best response to the others."
          },
          {
            "id": "aim9q2",
            "topic": "Pareto",
            "question": "In the classic Prisoner''s Dilemma, mutual cooperation compared to mutual defection is:",
            "options": [
              "Pareto superior yet not a Nash equilibrium",
              "Strictly dominated by defection for society",
              "A mixed-strategy equilibrium"
            ],
            "correctIndex": 0,
            "explanation": "Both players are better off cooperating, yet each has an individual incentive to defect."
          },
          {
            "id": "aim9q3",
            "topic": "Mixed Strategy",
            "question": "How do you solve a player''s equilibrium mixing probability in a 2x2 zero-sum or general game?",
            "options": [
              "Make the opponent indifferent between their own pure strategies",
              "Set every probability to zero",
              "Always pick the highest single cell regardless of row"
            ],
            "correctIndex": 0,
            "explanation": "Mixing makes the opponent''s expected payoffs equal across active pure options."
          }
        ]
      }',
      null
    ),
    (
      10,
      'lab-ai-m10-propositional-chaining-quiz',
      'Definite Clauses & Chaining Inference Lab',
      'quiz',
      'Compare forward-chaining data-driven reasoning against backward-chaining goal-driven proofs on Horn knowledge bases.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim10q1",
            "topic": "Definite Clause",
            "question": "Which logical statement qualifies as a propositional definite clause?",
            "options": [
              "(p AND q) -> r (body conjunction implying a single positive atom)",
              "(p OR q OR r) with three positive literals",
              "NOT (p AND q) without any positive head"
            ],
            "correctIndex": 0,
            "explanation": "A definite clause has exactly one positive literal head implied by zero or more positive atoms."
          },
          {
            "id": "aim10q2",
            "topic": "Forward Chaining",
            "question": "When is bottom-up forward chaining generally preferred over backward chaining?",
            "options": [
              "When monitoring streams of new facts to derive all entailed alerts",
              "When verifying one specific narrow query inside a massive rule base",
              "When no facts exist at all"
            ],
            "correctIndex": 0,
            "explanation": "Forward chaining naturally reacts to arriving sensor observations; backward chaining targets specific queries."
          },
          {
            "id": "aim10q3",
            "topic": "Soundness",
            "question": "What does soundness guarantee for a proof procedure?",
            "options": [
              "Every derived atom is genuinely entailed by the knowledge base",
              "Every true statement in the universe is enumerated in O(1)",
              "No rule ever contains variables"
            ],
            "correctIndex": 0,
            "explanation": "Soundness prevents false derivations; completeness ensures every entailed atom is eventually provable."
          }
        ]
      }',
      null
    ),
    (
      11,
      'lab-ai-m11-consistency-fault-diagnosis',
      'Conflict Sets & Consistency-Based Diagnosis Lab',
      'ctf',
      'Inspect the conflicting assumption telemetry from a dual-valve cooling controller, identify the faulty component ID and diagnosis class, and submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Consistency-Based Diagnosis Conflict Table",
        "alerts": [
          { "host": "SENSOR-1", "service": "OK", "status": "PASS", "metric": "Consistent", "tone": "verified", "note": "Matches independent redundant gauge within 0.2 C." },
          { "host": "VALVE-A", "service": "FAULTY", "status": "CRITICAL", "metric": "In Conflict", "tone": "amber", "note": "Appears in both minimal conflict sets {VALVE-A, PUMP-1} and {VALVE-A, RELAY-2}." },
          { "host": "PUMP-1", "service": "OK", "status": "PASS", "metric": "Flow Normal", "tone": "verified", "note": "RPM telemetry matches command signal." },
          { "host": "RELAY-2", "service": "OK", "status": "PASS", "metric": "Voltage Normal", "tone": "verified", "note": "24 V output confirmed across coil." }
        ],
        "diagnosis": {
          "service_options": ["OK", "FAULTY", "UNVERIFIED", "TIMEOUT"],
          "host_options": ["SENSOR-1", "VALVE-A", "PUMP-1", "RELAY-2"],
          "expected_service": "FAULTY",
          "expected_host": "VALVE-A",
          "success_message": "Minimal single-fault hitting set confirmed! Submit ORION{<COMPONENT_NO_DASH>_<STATUS>} uppercase.",
          "failure_message": "Look for the component present in every minimal conflict set."
        },
        "hints": [
          "A single-fault diagnosis must intersect every minimal conflict set.",
          "Format without hyphen: ORION{<COMPONENT>_<STATUS>}."
        ]
      }',
      encode(digest(convert_to('ORION{VALVEA_FAULTY}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      12,
      'lab-ai-m12-bayes-rule-posterior-lab',
      'Bayes'' Rule & Naive Bayes Diagnostic Lab',
      'cli_terminal',
      'Verify a medical screening Bayes update where prior prevalence is low, confirm the rounded posterior percentage, and submit the flag.',
      '{
        "device": "linux",
        "console_name": "Bayesian Posterior Calculator",
        "prompt_prefix": "agent@bayes-lab:~$",
        "privileged_prefix": "agent@bayes-lab:#",
        "suggested_commands": ["help", "show priors", "compute posterior", "clear"],
        "objectives": [
          { "id": "priors", "command_match": "show priors", "label": "Inspect prevalence, sensitivity, and false-positive rate" },
          { "id": "post", "command_match": "compute posterior", "label": "Normalize P(Disease | Positive)" }
        ],
        "command_responses": {
          "show priors": "P(D) = 0.01 (1%)\nP(Pos | D) = 0.90\nP(Pos | not D) = 0.09",
          "compute posterior": "Numerator   = 0.90 * 0.01 = 0.009\nDenominator = 0.009 + (0.09 * 0.99) = 0.009 + 0.0891 = 0.0981\nP(D | Pos)  = 0.009 / 0.0981 = 0.0917 (approx 9%)"
        },
        "flag_instruction": "Submit ORION{BAYES_<WHOLE_PERCENT>PCT} using the rounded posterior percentage."
      }',
      encode(digest(convert_to('ORION{BAYES_9PCT}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      13,
      'lab-ai-m13-bayesian-networks-dsep-quiz',
      'Bayesian Networks, d-Separation & Inference Lab',
      'quiz',
      'Identify active versus blocked trails across chains, forks, and colliders and compare exact variable elimination with sampling.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim13q1",
            "topic": "Collider",
            "question": "In a collider A -> C <- B (explaining away), when are A and B conditionally dependent?",
            "options": [
              "When C or any descendant of C is observed",
              "Only when C is completely unobserved",
              "Never under any evidence"
            ],
            "correctIndex": 0,
            "explanation": "Observing a shared effect activates the path between independent causes."
          },
          {
            "id": "aim13q2",
            "topic": "Markov Blanket",
            "question": "Which nodes make up a variable X''s Markov blanket inside a Bayesian network?",
            "options": [
              "Parents, children, and children''s other parents (co-parents)",
              "Only root nodes with zero parents",
              "Every leaf node across the DAG"
            ],
            "correctIndex": 0,
            "explanation": "Given parents, children, and co-parents, X is conditionally independent of all remaining nodes."
          },
          {
            "id": "aim13q3",
            "topic": "Sampling",
            "question": "How does Likelihood Weighting improve on naive Rejection Sampling under rare evidence?",
            "options": [
              "It fixes evidence nodes and weights each sample by its evidence probability instead of discarding it",
              "It drops all CPT tables completely",
              "It ignores prior distributions"
            ],
            "correctIndex": 0,
            "explanation": "Every generated sample stays usable, avoiding huge discard rates on unlikely observations."
          }
        ]
      }',
      null
    ),
    (
      14,
      'lab-ai-m14-hmm-viterbi-kalman-quiz',
      'HMM Filtering, Viterbi & Kalman Gain Lab',
      'quiz',
      'Contrast online filtering, hindsight smoothing, Viterbi dynamic programming, and continuous 1D Kalman updates.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim14q1",
            "topic": "Viterbi",
            "question": "What distinguishes the Viterbi algorithm from per-step HMM smoothing?",
            "options": [
              "Viterbi finds the single globally most likely joint hidden state sequence",
              "Viterbi ignores observation emissions completely",
              "Viterbi applies only to continuous Gaussian velocities"
            ],
            "correctIndex": 0,
            "explanation": "Pointwise smoothing maximizes marginal probability at each step, whereas Viterbi maximizes the whole path."
          },
          {
            "id": "aim14q2",
            "topic": "Kalman Gain",
            "question": "In a 1D Kalman filter, what happens when sensor measurement noise variance R is tiny relative to predicted state variance?",
            "options": [
              "Kalman gain K approaches 1, trusting the fresh measurement heavily",
              "Kalman gain K approaches 0, ignoring the sensor",
              "State variance jumps to infinity"
            ],
            "correctIndex": 0,
            "explanation": "Low measurement noise gives high gain K, pulling the estimate tightly toward the accurate sensor."
          },
          {
            "id": "aim14q3",
            "topic": "Markov Property",
            "question": "What does a first-order stationary Markov assumption state?",
            "options": [
              "The next state depends only on the current state via fixed transition rules over time",
              "Transitions depend equally on every step since t = 0",
              "Observations must be noiseless"
            ],
            "correctIndex": 0,
            "explanation": "Conditioned on X_t, X_{t+1} is independent of earlier history with time-invariant probabilities."
          }
        ]
      }',
      null
    ),
    (
      15,
      'lab-ai-m15-ml-generalization-quiz',
      'Bias-Variance, Regularization & CV Lab',
      'quiz',
      'Diagnose overfitting versus underfitting, choose proper cross-validation discipline, and prevent validation leakage.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim15q1",
            "topic": "Overfitting",
            "question": "A model hits 99.4% training accuracy and 68.1% validation accuracy. What is the clearest diagnosis?",
            "options": [
              "High variance (overfitting) memorizing training noise",
              "Severe underfitting (high bias)",
              "Optimal calibrated generalization"
            ],
            "correctIndex": 0,
            "explanation": "A wide training-to-validation gap indicates overfitting; add data, regularization, or simpler capacity."
          },
          {
            "id": "aim15q2",
            "topic": "Leakage",
            "question": "Where should feature scalers (mean/std normalization) be fitted during k-fold cross-validation?",
            "options": [
              "Strictly inside each fold on the training split only",
              "Once on the combined train plus test set before splitting",
              "On the held-out test labels"
            ],
            "correctIndex": 0,
            "explanation": "Fitting scalers before splitting leaks validation distribution statistics into training."
          },
          {
            "id": "aim15q3",
            "topic": "Regularization",
            "question": "Which penalty encourages sparse feature weights driving weak coefficients exactly to zero?",
            "options": ["L1 (Lasso) regularization", "Zero regularization", "Increasing learning rate 100x"],
            "correctIndex": 0,
            "explanation": "L1 penalty geometry drives non-informative parameters to exact zeros."
          }
        ]
      }',
      null
    ),
    (
      16,
      'lab-ai-m16-neural-backprop-quiz',
      'MLP Architecture & Backpropagation Lab',
      'quiz',
      'Verify parameter counts, chain-rule error deltas, vanishing-gradient fixes, and adaptive optimization choices.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim16q1",
            "topic": "Parameters",
            "question": "How many trainable parameters (weights + biases) are in a dense layer mapping 128 inputs to 64 outputs?",
            "options": ["8,256 parameters (128*64 + 64)", "192 parameters", "8,192 with no bias"],
            "correctIndex": 0,
            "explanation": "Each of the 64 neurons has 128 weights plus 1 bias: 64 * 129 = 8,256."
          },
          {
            "id": "aim16q2",
            "topic": "Vanishing Gradients",
            "question": "Why did deep sigmoid networks stall historically during backpropagation?",
            "options": [
              "Sigmoid derivatives peak at 0.25, shrinking multiplied gradients exponentially across layers",
              "Sigmoid outputs negative infinity everywhere",
              "Backpropagation cannot compute derivatives for smooth curves"
            ],
            "correctIndex": 0,
            "explanation": "Repeatedly multiplying values <= 0.25 vanishes early-layer gradient updates."
          },
          {
            "id": "aim16q3",
            "topic": "XOR",
            "question": "Why can a single-layer perceptron never solve XOR?",
            "options": [
              "XOR is not linearly separable by any single straight decision boundary",
              "XOR has too many inputs",
              "Learning rates must be negative"
            ],
            "correctIndex": 0,
            "explanation": "A hidden layer with non-linear activation warps input space so XOR becomes linearly separable."
          }
        ]
      }',
      null
    ),
    (
      17,
      'lab-ai-m17-cnn-output-shape-lab',
      'CNN Output Tensor Dimension & Pooling Lab',
      'cli_terminal',
      'Calculate the exact spatial output size of a convolutional layer using (W - K + 2P) / S + 1 and submit the verified dimension flag.',
      '{
        "device": "linux",
        "console_name": "CNN Tensor Shape Verifier",
        "prompt_prefix": "agent@cnn-lab:~$",
        "privileged_prefix": "agent@cnn-lab:#",
        "suggested_commands": ["help", "show layer", "compute shape", "clear"],
        "objectives": [
          { "id": "layer", "command_match": "show layer", "label": "Inspect input width W, kernel K, padding P, and stride S" },
          { "id": "shape", "command_match": "compute shape", "label": "Evaluate spatial output width/height after convolution" }
        ],
        "command_responses": {
          "show layer": "Input tensor : 32 x 32 x 3\nConv2D       : 16 filters, K=3, P=1, S=2",
          "compute shape": "Out = floor((32 - 3 + 2*1) / 2) + 1 = floor(31 / 2) + 1 = 15 + 1 = 16\nOutput tensor: 16 x 16 x 16"
        },
        "flag_instruction": "Submit ORION{CNN_OUT_<DIM>X<DIM>} using the verified spatial output dimension."
      }',
      encode(digest(convert_to('ORION{CNN_OUT_16X16}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      18,
      'lab-ai-m18-attention-xai-metrics-quiz',
      'Imbalanced Metrics, Attention & Grad-CAM Lab',
      'quiz',
      'Select honest evaluation metrics under class imbalance, interpret Grad-CAM attribution maps, and design clean ablation studies.',
      '{
        "passing_score": 80,
        "questions_count": 3,
        "questions": [
          {
            "id": "aim18q1",
            "topic": "Imbalance",
            "question": "A rare-defect detector sees only 1% positive examples. Why is plain accuracy dangerous?",
            "options": [
              "Always predicting negative scores 99% accuracy while catching 0 defects",
              "Accuracy ignores true negatives completely",
              "Accuracy is always lower than F1"
            ],
            "correctIndex": 0,
            "explanation": "Use Precision-Recall curves, F1, recall at fixed precision, and PR-AUC under steep imbalance."
          },
          {
            "id": "aim18q2",
            "topic": "Grad-CAM",
            "question": "How does Grad-CAM decide which convolutional feature maps matter most for a predicted class?",
            "options": [
              "Global-average-pooling the gradients of the class score with respect to the last conv feature maps",
              "Randomly highlighting bright white pixels in the input",
              "Removing all non-linear activations at inference"
            ],
            "correctIndex": 0,
            "explanation": "Gradient weights score each channel''s positive contribution before applying ReLU to localize salient regions."
          },
          {
            "id": "aim18q3",
            "topic": "Ablations",
            "question": "What makes an ablation study scientifically rigorous?",
            "options": [
              "Changing one architectural or training factor at a time under identical splits and seeds",
              "Swapping optimizer, dataset, and resolution simultaneously",
              "Reporting only the best single seed after discarding failures"
            ],
            "correctIndex": 0,
            "explanation": "Controlled single-factor changes isolate real gains from noise or accidental hyperparameter luck."
          }
        ]
      }',
      null
    )
) as v(module_number, slug, title, lab_type, instructions_markdown, config, flag_sha256)
  on m.module_number = v.module_number
where c.slug = 'artificial-intelligence'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  lab_type = excluded.lab_type,
  instructions_markdown = excluded.instructions_markdown,
  config = excluded.config,
  flag_sha256 = excluded.flag_sha256;

-- ---------------------------------------------------------------------------
-- 6. Seed Course Final Exam Metadata in public.exams
-- ---------------------------------------------------------------------------

insert into public.exams (
  course_id,
  slug,
  title,
  exam_type,
  class_number,
  sequence_order,
  min_module_completion_pct,
  pass_score_pct,
  question_count,
  time_limit_minutes,
  unlocks_certificate
)
select
  c.id,
  'ai-course-final',
  'Artificial Intelligence Course Final Exam',
  'course_final',
  null,
  1,
  80,
  60,
  35,
  60,
  true
from public.courses c
where c.slug = 'artificial-intelligence'
on conflict (slug) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  exam_type = excluded.exam_type,
  class_number = excluded.class_number,
  sequence_order = excluded.sequence_order,
  min_module_completion_pct = excluded.min_module_completion_pct,
  pass_score_pct = excluded.pass_score_pct,
  question_count = excluded.question_count,
  time_limit_minutes = excluded.time_limit_minutes,
  unlocks_certificate = excluded.unlocks_certificate;

-- ---------------------------------------------------------------------------
-- 7. Seed Course Broadcast Room in public.chat_rooms
-- ---------------------------------------------------------------------------

insert into public.chat_rooms (room_type, course_id, title, description)
select
  'course_broadcast',
  c.id,
  'Artificial Intelligence — Course Room',
  'Official course room for announcements and discussion among enrolled Artificial Intelligence students.'
from public.courses c
where c.slug = 'artificial-intelligence'
on conflict (course_id) where (room_type = 'course_broadcast') do nothing;

commit;
