import type { ComponentType } from "react";
import {
  AdmissibilityWeightSim,
  AgentArchitectureGridSim,
  AgentPeasLoopSim,
  BfsDfsRaceSim,
  DepthLimitedIdsBidirectionalSim,
  EnvironmentPropertiesSim,
  ForwardBackwardPlanningSim,
  GraphPlanBuilderSim,
  GreedyVsAStarSim,
  HeuristicGridSim,
  HierarchicalControlSim,
  IdaStarContourSim,
  PopCausalLinksSim,
  StateSpaceGraphSim,
  StripsBlocksPlanningSim,
  UniformCostSearchSim,
} from "@/components/ai-sims/Phase1Mod1To4Sims";
import {
  Ac3PropagationSim,
  BacktrackingOrderingSim,
  BeamTabuSearchSim,
  ChromosomeFitnessSim,
  CspConstraintGraphSim,
  DifferentialEvolutionSim,
  GaEvolutionSim,
  GradientDescentSim,
  HillClimbingLandscapeSim,
  MinConflictsQueensSim,
  SelectionCrossoverSim,
  SimulatedAnnealingSim,
} from "@/components/ai-sims/Phase2Mod5To7Sims";
import {
  AlphaBetaPruningSim,
  ExpectiminimaxMctsSim,
  ExtensiveRepeatedGamesSim,
  GameTreeUtilitySim,
  MinimaxBackpropSim,
  MixedNashCurvesSim,
  NormalFormIesdsSim,
  PureNashParetoSim,
} from "@/components/ai-sims/Phase3Mod8To9Sims";
import {
  AskTheUserExplainerSim,
  AssumablesConflictSim,
  CircuitKbClausesSim,
  ForwardBackwardChainSim,
  KnowledgeDebuggerSim,
  ReiterDiagnosisSim,
  ResolutionDpllSim,
  TruthTableEntailmentSim,
} from "@/components/ai-sims/Phase4Mod10To11Sims";
import {
  BayesBaseRateSim,
  BurglaryBayesNetSim,
  DSeparationSim,
  DecisionTreeMeuSim,
  HmmFilterSmoothSim,
  JointMarginalSim,
  KalmanFilter1dSim,
  MarkovChainStationarySim,
  NaiveBayesLaplaceSim,
  SamplingConvergenceSim,
  VariableEliminationSim,
  ViterbiTrellisSim,
} from "@/components/ai-sims/Phase5Mod12To14Sims";
import {
  ActivationDerivativeSim,
  BackpropChainRuleSim,
  BiasVarianceRocSim,
  ConvolutionKernelSim,
  DecisionTreeEntropySim,
  GradCamAuditSim,
  KFoldCrossValSim,
  LimeShapExplorerSim,
  LinearLogisticGdSim,
  MultiHeadVitSim,
  OptimizerRaceSim,
  PerceptronVsMlpXorSim,
  PoolingReceptiveFieldSim,
  ResidualGradientFlowSim,
  ScaledDotProductAttentionSim,
  TransferAugmentationSim,
} from "@/components/ai-sims/Phase6Mod15To18Sims";

export interface AISimulationEntry {
  id: string;
  title: string;
  Component: ComponentType;
}

export const AI_SIMULATION_REGISTRY: Record<string, AISimulationEntry[]> = {
  // Phase 1: Intelligent Agents, Classical Search & Planning (M01-M04)
  "1.1": [
    {
      id: "ai-sim-1-1-peas-loop",
      title: "Agent-Environment PEAS Loop",
      Component: AgentPeasLoopSim,
    },
  ],
  "1.2": [
    {
      id: "ai-sim-1-2-env-properties",
      title: "Environment Properties Matrix Explorer",
      Component: EnvironmentPropertiesSim,
    },
  ],
  "1.3": [
    {
      id: "ai-sim-1-3-agent-architectures",
      title: "Reflex vs. Model-Based vs. Utility-Based Agent Grid",
      Component: AgentArchitectureGridSim,
    },
  ],
  "1.4": [
    {
      id: "ai-sim-1-4-hierarchical-control",
      title: "Hierarchical Control Architecture",
      Component: HierarchicalControlSim,
    },
  ],
  "2.1": [
    {
      id: "ai-sim-2-1-state-space-graph",
      title: "State-Space Graph & Search Tree Explorer",
      Component: StateSpaceGraphSim,
    },
  ],
  "2.2": [
    {
      id: "ai-sim-2-2-bfs-dfs-race",
      title: "BFS vs. DFS Frontier Race",
      Component: BfsDfsRaceSim,
    },
  ],
  "2.3": [
    {
      id: "ai-sim-2-3-uniform-cost-search",
      title: "Uniform-Cost Search (UCS) Weighted Graph",
      Component: UniformCostSearchSim,
    },
  ],
  "2.4": [
    {
      id: "ai-sim-2-4-dls-ids-bidirectional",
      title: "Depth-Limited, Iterative Deepening & Bidirectional Search",
      Component: DepthLimitedIdsBidirectionalSim,
    },
  ],
  "3.1": [
    {
      id: "ai-sim-3-1-heuristic-grid",
      title: "Heuristic Grid Visualizer",
      Component: HeuristicGridSim,
    },
  ],
  "3.2": [
    {
      id: "ai-sim-3-2-greedy-vs-astar",
      title: "Greedy Best-First vs. A* Search",
      Component: GreedyVsAStarSim,
    },
  ],
  "3.3": [
    {
      id: "ai-sim-3-3-admissibility-weight",
      title: "Admissibility & Consistency Checker (Weighted A*)",
      Component: AdmissibilityWeightSim,
    },
  ],
  "3.4": [
    {
      id: "ai-sim-3-4-idastar-contours",
      title: "IDA* & Memory-Bounded f-Cost Contours",
      Component: IdaStarContourSim,
    },
  ],
  "4.1": [
    {
      id: "ai-sim-4-1-strips-blocks",
      title: "Classical Planning State-Transition Graph (STRIPS)",
      Component: StripsBlocksPlanningSim,
    },
  ],
  "4.2": [
    {
      id: "ai-sim-4-2-forward-backward-planning",
      title: "Forward vs. Backward (Regression) Planning Search",
      Component: ForwardBackwardPlanningSim,
    },
  ],
  "4.3": [
    {
      id: "ai-sim-4-3-graphplan-builder",
      title: "Planning Graph (GraphPlan) Level Builder",
      Component: GraphPlanBuilderSim,
    },
  ],
  "4.4": [
    {
      id: "ai-sim-4-4-pop-causal-links",
      title: "Partial-Order Planning (POP) Causal Links & Threats",
      Component: PopCausalLinksSim,
    },
  ],

  // Phase 2: Metaheuristics & Constraint Satisfaction (M05-M07)
  "5.1": [
    {
      id: "ai-sim-5-1-hill-climbing",
      title: "Hill Climbing on a Multi-Peak Landscape",
      Component: HillClimbingLandscapeSim,
    },
  ],
  "5.2": [
    {
      id: "ai-sim-5-2-beam-tabu-search",
      title: "Local Beam Search & Tabu Tenure Explorer",
      Component: BeamTabuSearchSim,
    },
  ],
  "5.3": [
    {
      id: "ai-sim-5-3-simulated-annealing",
      title: "Simulated Annealing Boltzmann Explorer",
      Component: SimulatedAnnealingSim,
    },
  ],
  "5.4": [
    {
      id: "ai-sim-5-4-gradient-descent",
      title: "Gradient Descent & Learning-Rate Stability",
      Component: GradientDescentSim,
    },
  ],
  "6.1": [
    {
      id: "ai-sim-6-1-chromosome-fitness",
      title: "Chromosome Encoding & Fitness Landscape",
      Component: ChromosomeFitnessSim,
    },
  ],
  "6.2": [
    {
      id: "ai-sim-6-2-selection-crossover",
      title: "Roulette-Wheel Selection, Crossover & Mutation",
      Component: SelectionCrossoverSim,
    },
  ],
  "6.3": [
    {
      id: "ai-sim-6-3-ga-evolution",
      title: "Genetic Algorithm Multi-Generation Evolution",
      Component: GaEvolutionSim,
    },
  ],
  "6.4": [
    {
      id: "ai-sim-6-4-differential-evolution",
      title: "Differential Evolution (DE/rand/1/bin) Vector Geometry",
      Component: DifferentialEvolutionSim,
    },
  ],
  "7.1": [
    {
      id: "ai-sim-7-1-csp-constraint-graph",
      title: "CSP Constraint Graph Builder (3-Coloring)",
      Component: CspConstraintGraphSim,
    },
  ],
  "7.2": [
    {
      id: "ai-sim-7-2-backtracking-ordering",
      title: "Backtracking Search: Naive vs. MRV + Degree + LCV",
      Component: BacktrackingOrderingSim,
    },
  ],
  "7.3": [
    {
      id: "ai-sim-7-3-ac3-propagation",
      title: "AC-3 Arc Consistency Propagator",
      Component: Ac3PropagationSim,
    },
  ],
  "7.4": [
    {
      id: "ai-sim-7-4-min-conflicts-queens",
      title: "Min-Conflicts N-Queens Local Search",
      Component: MinConflictsQueensSim,
    },
  ],

  // Phase 3: Adversarial Search & Game Theory (M08-M09)
  "8.1": [
    {
      id: "ai-sim-8-1-game-tree-utility",
      title: "Zero-Sum Game Tree & Utility Explorer (Nim)",
      Component: GameTreeUtilitySim,
    },
  ],
  "8.2": [
    {
      id: "ai-sim-8-2-minimax-backprop",
      title: "Minimax Backpropagation Animator",
      Component: MinimaxBackpropSim,
    },
  ],
  "8.3": [
    {
      id: "ai-sim-8-3-alpha-beta-pruning",
      title: "Alpha-Beta Pruning Visualizer",
      Component: AlphaBetaPruningSim,
    },
  ],
  "8.4": [
    {
      id: "ai-sim-8-4-expectiminimax-mcts",
      title: "Expectiminimax & MCTS (UCT) Tree Explorer",
      Component: ExpectiminimaxMctsSim,
    },
  ],
  "9.1": [
    {
      id: "ai-sim-9-1-normal-form-iesds",
      title: "Normal-Form Payoff Matrix & IESDS Eliminator",
      Component: NormalFormIesdsSim,
    },
  ],
  "9.2": [
    {
      id: "ai-sim-9-2-pure-nash-pareto",
      title: "Pure Nash Equilibrium & Pareto Frontier Finder",
      Component: PureNashParetoSim,
    },
  ],
  "9.3": [
    {
      id: "ai-sim-9-3-mixed-nash-curves",
      title: "Mixed-Strategy Nash Equilibrium & Best-Response Curves",
      Component: MixedNashCurvesSim,
    },
  ],
  "9.4": [
    {
      id: "ai-sim-9-4-extensive-repeated-games",
      title: "Backward Induction & Iterated Prisoner's Dilemma",
      Component: ExtensiveRepeatedGamesSim,
    },
  ],

  // Phase 4: Knowledge-Based Systems & Logical Reasoning (M10-M11)
  "10.1": [
    {
      id: "ai-sim-10-1-truth-table-entailment",
      title: "Truth-Table Model Checker & Entailment Explorer",
      Component: TruthTableEntailmentSim,
    },
  ],
  "10.2": [
    {
      id: "ai-sim-10-2-circuit-kb-clauses",
      title: "Definite-Clause Electrical Circuit Knowledge Base",
      Component: CircuitKbClausesSim,
    },
  ],
  "10.3": [
    {
      id: "ai-sim-10-3-forward-backward-chain",
      title: "Forward Chaining vs. Backward Chaining Tracer",
      Component: ForwardBackwardChainSim,
    },
  ],
  "10.4": [
    {
      id: "ai-sim-10-4-resolution-dpll",
      title: "Resolution Refutation & DPLL SAT Solver",
      Component: ResolutionDpllSim,
    },
  ],
  "11.1": [
    {
      id: "ai-sim-11-1-ask-the-user-explainer",
      title: "Ask-the-User Interactive Query & how/why Explainer",
      Component: AskTheUserExplainerSim,
    },
  ],
  "11.2": [
    {
      id: "ai-sim-11-2-knowledge-debugger",
      title: "Knowledge-Level Debugger (False Positive Isolator)",
      Component: KnowledgeDebuggerSim,
    },
  ],
  "11.3": [
    {
      id: "ai-sim-11-3-assumables-conflict",
      title: "Integrity Constraints, Assumables & Conflict Sets",
      Component: AssumablesConflictSim,
    },
  ],
  "11.4": [
    {
      id: "ai-sim-11-4-reiter-diagnosis",
      title: "Consistency-Based Diagnosis & Reiter HS-Tree",
      Component: ReiterDiagnosisSim,
    },
  ],

  // Phase 5: Probabilistic Reasoning & Temporal Models (M12-M14)
  "12.1": [
    {
      id: "ai-sim-12-1-joint-marginal",
      title: "Joint Probability Grid & Marginalization Explorer",
      Component: JointMarginalSim,
    },
  ],
  "12.2": [
    {
      id: "ai-sim-12-2-bayes-base-rate",
      title: "Bayes' Theorem & Base-Rate Paradox Simulator",
      Component: BayesBaseRateSim,
    },
  ],
  "12.3": [
    {
      id: "ai-sim-12-3-naive-bayes-laplace",
      title: "Naive Bayes Classifier & Laplace Smoothing",
      Component: NaiveBayesLaplaceSim,
    },
  ],
  "12.4": [
    {
      id: "ai-sim-12-4-decision-tree-meu",
      title: "Decision Tree & Maximum Expected Utility (MEU)",
      Component: DecisionTreeMeuSim,
    },
  ],
  "13.1": [
    {
      id: "ai-sim-13-1-burglary-bayes-net",
      title: "Burglary-Earthquake-Alarm Bayesian Network",
      Component: BurglaryBayesNetSim,
    },
  ],
  "13.2": [
    {
      id: "ai-sim-13-2-d-separation",
      title: "d-Separation & Explaining-Away Path Analyzer",
      Component: DSeparationSim,
    },
  ],
  "13.3": [
    {
      id: "ai-sim-13-3-variable-elimination",
      title: "Variable Elimination Factor Stepper",
      Component: VariableEliminationSim,
    },
  ],
  "13.4": [
    {
      id: "ai-sim-13-4-sampling-convergence",
      title: "Rejection vs. Likelihood Weighting vs. Gibbs Sampling",
      Component: SamplingConvergenceSim,
    },
  ],
  "14.1": [
    {
      id: "ai-sim-14-1-markov-stationary",
      title: "Markov Chain & Stationary Distribution Simulator",
      Component: MarkovChainStationarySim,
    },
  ],
  "14.2": [
    {
      id: "ai-sim-14-2-hmm-filter-smooth",
      title: "HMM Forward Filtering & Forward-Backward Smoothing",
      Component: HmmFilterSmoothSim,
    },
  ],
  "14.3": [
    {
      id: "ai-sim-14-3-viterbi-trellis",
      title: "Viterbi Trellis & Optimal Path Backtracker",
      Component: ViterbiTrellisSim,
    },
  ],
  "14.4": [
    {
      id: "ai-sim-14-4-kalman-filter-1d",
      title: "1D Kalman Filter Predict-Update Tracker",
      Component: KalmanFilter1dSim,
    },
  ],

  // Phase 6: Machine Learning, Neural Networks & Computer Vision (M15-M18)
  "15.1": [
    {
      id: "ai-sim-15-1-kfold-cross-val",
      title: "Hypothesis Space & k-Fold Cross-Validation",
      Component: KFoldCrossValSim,
    },
  ],
  "15.2": [
    {
      id: "ai-sim-15-2-linear-logistic-gd",
      title: "Linear & Logistic Regression Gradient Descent",
      Component: LinearLogisticGdSim,
    },
  ],
  "15.3": [
    {
      id: "ai-sim-15-3-decision-tree-entropy",
      title: "Decision Tree Entropy & Information Gain Splitter",
      Component: DecisionTreeEntropySim,
    },
  ],
  "15.4": [
    {
      id: "ai-sim-15-4-bias-variance-roc",
      title: "Bias-Variance Tradeoff, L2 Penalty & ROC Threshold",
      Component: BiasVarianceRocSim,
    },
  ],
  "16.1": [
    {
      id: "ai-sim-16-1-perceptron-vs-mlp-xor",
      title: "Single Perceptron vs. 2-Layer MLP on XOR",
      Component: PerceptronVsMlpXorSim,
    },
  ],
  "16.2": [
    {
      id: "ai-sim-16-2-activation-derivative",
      title: "Activation Function & Derivative Explorer",
      Component: ActivationDerivativeSim,
    },
  ],
  "16.3": [
    {
      id: "ai-sim-16-3-backprop-chain-rule",
      title: "Forward Pass & Backpropagation Chain-Rule Animator",
      Component: BackpropChainRuleSim,
    },
  ],
  "16.4": [
    {
      id: "ai-sim-16-4-optimizer-race",
      title: "Optimizer Race (SGD, Momentum, RMSProp, Adam) & Dropout",
      Component: OptimizerRaceSim,
    },
  ],
  "17.1": [
    {
      id: "ai-sim-17-1-convolution-kernel",
      title: "2D Spatial Convolution Sliding-Kernel Lab",
      Component: ConvolutionKernelSim,
    },
  ],
  "17.2": [
    {
      id: "ai-sim-17-2-pooling-receptive-field",
      title: "Max/Avg Pooling & Effective Receptive Field",
      Component: PoolingReceptiveFieldSim,
    },
  ],
  "17.3": [
    {
      id: "ai-sim-17-3-residual-gradient-flow",
      title: "Residual Skip Connection Gradient-Flow Lab",
      Component: ResidualGradientFlowSim,
    },
  ],
  "17.4": [
    {
      id: "ai-sim-17-4-transfer-augmentation",
      title: "Transfer Learning & Data Augmentation Studio",
      Component: TransferAugmentationSim,
    },
  ],
  "18.1": [
    {
      id: "ai-sim-18-1-scaled-dot-product-attention",
      title: "Scaled Dot-Product Attention (Q, K, V) Explorer",
      Component: ScaledDotProductAttentionSim,
    },
  ],
  "18.2": [
    {
      id: "ai-sim-18-2-multi-head-vit",
      title: "Multi-Head Attention & ViT Patch Tokenizer",
      Component: MultiHeadVitSim,
    },
  ],
  "18.3": [
    {
      id: "ai-sim-18-3-lime-shap-explorer",
      title: "LIME & SHAP Additive Attribution Waterfall",
      Component: LimeShapExplorerSim,
    },
  ],
  "18.4": [
    {
      id: "ai-sim-18-4-grad-cam-audit",
      title: "Grad-CAM Class Activation Heatmap & Shortcut Auditor",
      Component: GradCamAuditSim,
    },
  ],
};

export function getAISimulations(code: string): AISimulationEntry[] {
  return AI_SIMULATION_REGISTRY[code.trim()] ?? [];
}
