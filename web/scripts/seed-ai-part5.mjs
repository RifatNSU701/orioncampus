import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Phase 6 Content Seeder (M15-M18, 16 Sub-Modules 15.1-18.4 + 4 Labs)
 * plus full-course 72/72 sub-module and 18/18 lab live Supabase verification audit.
 *
 * Usage:
 *   node web/scripts/seed-ai-part5.mjs --dry-run
 *   node web/scripts/seed-ai-part5.mjs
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

function scanStringViolations(text) {
  const hits = [];
  if (typeof text !== "string") return hits;
  if (EMOJI_REGEX.test(text)) hits.push("EMOJI");
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) hits.push(rule.label);
  }
  return hits;
}

function assertCleanObject(label, obj) {
  assertCleanText(label, JSON.stringify(obj));
}

// ---------------------------------------------------------------------------
// Module Overviews (M15 - M18)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 15,
    overviewSlug: "ai-m15-overview",
    title: "Learning in AI & Machine Learning Fundamentals",
    summary:
      "Frame inductive learning, derive linear and logistic regression, split decision trees via entropy and information gain, and manage bias-variance, regularization, and evaluation metrics (15.1-15.4).",
    content_markdown: String.raw`## Chapter Overview: Machine Learning Fundamentals

Hand-coding rules becomes impossible when relationships hide inside millions of noisy records. **Machine learning** replaces explicit programming with data-driven optimization over a parameterized hypothesis space $\mathcal{H}$, validated rigorously on held-out unseen data.

### How the Four Sub-Modules Connect

1. **15.1 Learning Paradigms & Hypothesis Spaces** defines supervised, unsupervised, semi-supervised, and reinforcement learning alongside inductive bias and leak-free $k$-fold cross-validation.
2. **15.2 Linear & Logistic Regression** derives MSE, the Normal Equation, sigmoid probabilities, binary cross-entropy loss, and gradient updates.
3. **15.3 Decision Trees, Entropy & Information Gain** computes Shannon entropy, IG, Gini impurity, and tree pruning against memorization.
4. **15.4 Bias-Variance Tradeoff, Regularization & Evaluation Metrics** decomposes generalization error, contrasts $L_1/L_2$ penalties, and defends against imbalanced accuracy traps.`,
    key_takeaways: [
      "Fit scalers and feature selectors strictly inside each training fold to stop data leakage.",
      "Binary cross-entropy aligns gradients linearly with prediction error for logistic regression.",
      "Unpruned decision trees memorize training noise (low bias, high variance).",
      "Precision, Recall, F1, and PR-AUC expose rare-class failures hidden by plain accuracy.",
    ],
  },
  {
    moduleNumber: 16,
    overviewSlug: "ai-m16-overview",
    title: "Neural Networks & Backpropagation",
    summary:
      "Overcome linear boundaries with MLPs, analyze activations and losses, execute exact chain-rule backpropagation, and stabilize deep training with Adam, He/Xavier init, BatchNorm, and Dropout (16.1-16.4).",
    content_markdown: String.raw`## Chapter Overview: Neural Networks & Backpropagation

Single linear hyperplanes fail on even trivial non-separable relations like XOR. Stacking linear projections interleaved with non-linear activations creates **Multi-Layer Perceptrons (MLPs)** capable of approximating arbitrary smooth mappings, trained end-to-end via exact **backpropagation**.

### How the Four Sub-Modules Connect

1. **16.1 Perceptrons & Multilayer Perceptrons** proves XOR linear inseparability and states the Universal Approximation Theorem.
2. **16.2 Activation Functions & Loss Landscapes** compares Sigmoid, Tanh, ReLU, Leaky ReLU, GELU, and Softmax alongside vanishing/exploding gradients.
3. **16.3 Forward Pass & Backpropagation via Chain Rule** derives exact layer deltas and walks through a complete numerical 2-2-1 weight update.
4. **16.4 Optimization, Initialization & Regularization** introduces Momentum, RMSProp, Adam, Xavier/He init, BatchNorm, Dropout, and cosine schedules.`,
    key_takeaways: [
      "Without non-linear activations, any stack of dense layers collapses mathematically to one linear matrix.",
      "ReLU preserves unit gradients on positive activations, resolving deep sigmoid saturation.",
      "Numerical finite-difference gradient checking verifies analytical backpropagation reliably.",
      "He initialization pairs with ReLU; Xavier/Glorot initialization pairs with Tanh/Sigmoid.",
    ],
  },
  {
    moduleNumber: 17,
    overviewSlug: "ai-m17-overview",
    title: "Convolutional Neural Networks & Computer Vision",
    summary:
      "Exploit spatial translation equivariance via 2D convolutions, pooling, receptive-field scaling, residual backbones, transfer learning, and augmentation (17.1-17.4).",
    content_markdown: String.raw`## Chapter Overview: Convolutional Neural Networks

Connecting every RGB pixel of a $224 \times 224$ photo directly into a dense layer destroys 2D spatial neighborhood structure and explodes parameter counts past 150 million in one layer alone. **CNNs** share small spatial kernels across every location, learning hierarchical edges, textures, parts, and objects efficiently.

### How the Four Sub-Modules Connect

1. **17.1 Spatial Convolutions, Kernels & Feature Maps** covers output size math, parameter counts across channels, and an explicit edge-detection kernel calculation.
2. **17.2 Pooling Layers, Receptive Fields & Heads** contrasts Max, Average, and Global Average Pooling while tracing tensor shapes across a 5-layer CNN.
3. **17.3 Landmark CNN Architectures & Residual Connections** follows LeNet, AlexNet, VGG, Inception, ResNet skip connections, and MobileNet separable convolutions.
4. **17.4 Transfer Learning, Fine-Tuning & Augmentation** adapts pretrained backbones to domain datasets using differential learning rates and Mixup/CutMix.`,
    key_takeaways: [
      "Output spatial dimension equals $\\lfloor (W - K + 2P)/S \\rfloor + 1$ along height and width.",
      "Global Average Pooling replaces bloated dense heads and slashes overfitting parameters.",
      "ResNet identity shortcuts create unimpeded gradient highways across 100+ layers.",
      "Staged fine-tuning prevents large random head gradients from erasing useful pretrained filters.",
    ],
  },
  {
    moduleNumber: 18,
    overviewSlug: "ai-m18-overview",
    title: "Attention, Vision Transformers & Explainable AI",
    summary:
      "Derive scaled dot-product and multi-head attention, patch images into Vision Transformers, explain decisions with LIME/SHAP, and localize visual evidence with Grad-CAM (18.1-18.4).",
    content_markdown: String.raw`## Chapter Overview: Attention & Explainable AI

Convolutional kernels aggregate pixels locally; recurrent networks compress long sequences through narrow hidden-state bottlenecks. **Self-attention** connects *every* pair of tokens or image patches directly in one step, while **Explainable AI (XAI)** and **Grad-CAM** audit whether high-performing models rely on true domain cues or spurious background shortcuts.

### How the Four Sub-Modules Connect

1. **18.1 Sequence Modeling to Scaled Dot-Product Attention** motivates Q-K-V weighting, proves the $1/\\sqrt{d_k}$ scaling stabilization, and computes a $2 \\times 2$ attention matrix by hand.
2. **18.2 Multi-Head Attention, Transformers & ViT** introduces positional encodings, LayerNorm residual blocks, causal masking, and $16 \\times 16$ patch tokenization.
3. **18.3 Explainable AI & Saliency Methods** contrasts intrinsic vs. post-hoc explanations, vanilla gradients, LIME surrogates, and Shapley values (SHAP).
4. **18.4 Grad-CAM & Visual Model Auditing** derives gradient-weighted localization maps to expose Clever Hans artifacts and discusses Grad-CAM++.`,
    key_takeaways: [
      "Dividing dot products by $\\sqrt{d_k}$ prevents variance growth from saturating softmax gradients.",
      "Vision Transformers drop inductive locality bias, thriving with large datasets or pretraining.",
      "SHAP derives unique locally consistent feature attributions from cooperative game theory.",
      "Grad-CAM exposes spurious background correlations before high-stakes visual models ship.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 16 Sub-Modules (15.1 - 18.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // ========================= MODULE 15 =========================
  {
    code: "15.1",
    slug: "ai-15-1-learning-paradigms-inductive",
    title: "Learning Paradigms, Hypothesis Spaces & Cross-Validation",
    summary:
      "Compare supervised, unsupervised, semi-supervised, and reinforcement learning; formalize empirical risk minimization and inductive bias; and enforce leak-free k-fold CV.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **hospital readmission prediction and credit-card fraud detection**, teams split historical data chronologically or with stratified **5-fold cross-validation** so every scaling step, imputation, and threshold choice is evaluated strictly on unseen patient or transaction records.`,
    formulas_markdown: String.raw`### Empirical Risk Minimization & Cross-Validation

- **True Risk (Expected Generalization Loss):** $R(h) = \mathbb{E}_{(x,y)\sim \mathcal{D}}\big[L(h(x), y)\big]$
- **Empirical Risk (Training Average):**
$$\hat{R}_S(h) = \frac{1}{m} \sum_{i=1}^m L\big(h(x_i), y_i\big), \qquad \hat{h} = \arg\min_{h \in \mathcal{H}} \hat{R}_S(h)$$
- **$k$-Fold CV Estimate** (validation fold $V_j$):
$$\text{CV}_k = \frac{1}{k} \sum_{j=1}^k \text{Metric}(h_{-j},\; V_j)$$`,
    content_markdown: String.raw`## Four Core Machine Learning Paradigms

A computer program *learns* from experience $E$ with respect to task $T$ and performance metric $P$ when its performance on $T$ improves with $E$.

| Paradigm | Training Signal | Typical Tasks | Classic Algorithms |
| --- | --- | --- | --- |
| **Supervised** | Input-label pairs $(x_i, y_i)$ | Classification, regression | Logistic/Linear Reg, Trees, CNNs |
| **Unsupervised** | Unlabeled inputs $x_i$ only | Clustering, dimensionality reduction | $k$-Means, PCA, Autoencoders |
| **Semi-Supervised** | Few labels + vast unlabeled pool | Web/medical tagging under label scarcity | Self-training, consistency reg |
| **Reinforcement** | Delayed scalar reward $r_t$ from actions | Robotics control, games, bidding | Q-Learning, Policy Gradients |

## Hypothesis Spaces & Inductive Bias

The **hypothesis space $\mathcal{H}$** is the set of all candidate functions the learning algorithm can express (e.g., straight lines in 2D, depth-3 decision trees, or 5-layer MLPs).

**No Free Lunch Theorem:** Averaged uniformly over *all* possible data-generating functions, no learning algorithm beats random guessing! Learning succeeds in reality purely because of **inductive bias**—assumptions favoring smooth, low-complexity, or locally consistent functions matching real-world physics.

## Leak-Free Splitting & $k$-Fold Cross-Validation

Never evaluate final model quality on data seen during training *or* hyperparameter tuning:
1. **Training Split (60–70%):** Fits model parameters $\mathbf{w}$.
2. **Validation Split (15–20%):** Selects hyperparameters ($\lambda$, tree depth, learning rate) and early stopping.
3. **Held-Out Test Split (15–20%):** Touched **once** at the very end for an unbiased generalization estimate.

When datasets are small (e.g., $n = 1{,}000$), **$k$-fold Cross-Validation** (typically $k = 5$ or $10$) splits the training pool into $k$ disjoint folds, training $k$ models each holding out one distinct fold and reporting mean $\pm$ standard deviation!

**Critical Leakage Rule:** Fit feature scalers (mean/std), imputers, and PCA projections **strictly inside each fold's training split**—never across the full dataset prior to splitting!

## Worked Example: Parameter Counting vs. Sample Size

Suppose a binary problem has $n = 100$ training examples and $d = 500$ noisy features. Fitting an unregularized linear model over $\mathcal{H}$ solves an underdetermined system achieving **0.0% training error** while memorizing pure noise—yielding near-random **50% test error**. Constraining $\mathcal{H}$ via regularization or feature selection is mandatory.

## Practice Problems & Solutions

1. **Problem:** Why use *stratified* $k$-fold CV on a medical dataset containing $3\%$ positive cases?
   - **Solution:** Plain random splits can produce a fold containing zero positive samples; stratification preserves the exact $3\%$ class ratio across every fold.
2. **Problem:** Why shouldn't temporal stock or IoT time-series data use shuffled random $k$-fold CV?
   - **Solution:** Shuffling places future timestamps inside training to predict past validation windows (**lookahead leakage**); always use forward rolling/expanding time splits.

## Common Pitfalls & Key Takeaways

- **Tuning Hyperparameters on the Test Set:** Repeatedly picking whichever model scores highest on the test split leaks test info and inflates reported accuracy optimistically.
- **Key Takeaway:** Honest evaluation separates parameters (train), choices (validation/CV), and final unbiased scoring (untouched test).`,
  },
  {
    code: "15.2",
    slug: "ai-15-2-generalization-bias-variance",
    title: "Linear & Logistic Regression: Closed-Form vs. Gradient Descent",
    summary:
      "Formulate OLS regression, the Normal Equation, sigmoid logistic probability modeling, binary cross-entropy loss, and worked gradient descent updates.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **click-through rate (CTR) prediction, credit scoring, and medical risk estimation**, **regularized Logistic Regression** delivers calibrated probabilities at microsecond latency across billions of sparse features—remaining a production workhorse alongside deep nets.`,
    formulas_markdown: String.raw`### Regression & Classification Core Equations

- **OLS Linear Model & MSE Loss:** $\hat{y} = \mathbf{w}^\top \mathbf{x} + b, \qquad J_{\text{MSE}}(\mathbf{w}) = \frac{1}{m}\sum_{i=1}^m (\hat{y}_i - y_i)^2$
- **Normal Equation (Closed Form):** $\mathbf{w}^* = (\mathbf{X}^\top \mathbf{X})^{-1}\mathbf{X}^\top \mathbf{y}$
- **Logistic Sigmoid & Binary Cross-Entropy (BCE):**
$$\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}}, \qquad L_{\text{BCE}} = -\big[y\ln\hat{y} + (1 - y)\ln(1 - \hat{y})\big]$$
- **Clean BCE Gradient:** $\dfrac{\partial L_{\text{BCE}}}{\partial \mathbf{w}} = (\hat{y} - y)\,\mathbf{x}, \qquad \dfrac{\partial L_{\text{BCE}}}{\partial b} = (\hat{y} - y)$`,
    content_markdown: String.raw`## Linear Regression: Exact Normal Equation vs. Gradient Descent

For continuous targets $y \in \mathbb{R}$, Ordinary Least Squares minimizes convex quadratic MSE loss. Setting $\nabla_{\mathbf{w}} J = \mathbf{0}$ yields the **Normal Equation** $\mathbf{w}^* = (\mathbf{X}^\top \mathbf{X})^{-1}\mathbf{X}^\top \mathbf{y}$ (augment $\mathbf{X}$ with a column of $1$s for intercept $b$).

| Method | Time Complexity | Feature Scaling Needed? | Works When $d > 50{,}000$? |
| --- | --- | --- | --- |
| **Normal Equation** | $O(d^3)$ matrix inverse | No | No (memory & inverse blow up!) |
| **Gradient Descent** | $O(k \cdot m \cdot d)$ | **Yes** (stops oval contours) | Yes (scales to millions!) |

Note: if columns are collinear, $\mathbf{X}^\top \mathbf{X}$ is singular (non-invertible)—add small ridge term $\lambda \mathbf{I}$ or use pseudoinverse.

## Logistic Regression: Linear Model for Probabilities

Predicting class probabilities $y \in \{0, 1\}$ with unbounded linear output breaks $[0, 1]$ bounds. Wrapping $z = \mathbf{w}^\top \mathbf{x} + b$ inside the **sigmoid** $\sigma(z) = \frac{1}{1 + e^{-z}}$ squashes scores cleanly onto $(0, 1)$ while staying strictly monotonic ($\sigma(0) = 0.5$).

Why use **Binary Cross-Entropy (BCE)** instead of MSE for logistic regression?
- Pairing sigmoid with MSE creates a **non-convex** rippled surface with flat saturated plateaus!
- Pairing sigmoid with BCE yields a **strictly convex** loss derived directly from Maximum Likelihood Estimation, AND the sigmoid derivative $\sigma'(z) = \sigma(z)(1-\sigma(z))$ cancels cleanly against the log denominator leaving the crisp linear error $(\hat{y} - y)\mathbf{x}$!

## Worked Numerical Gradient Descent Step (Logistic Regression)

Single training example: $x = 2.0$, true label $y = 1$. Initial weights: $w = 0.0$, $b = 0.0$, learning rate $\eta = 0.5$.

1. **Forward Pass:**
   - $z = (0.0)(2.0) + 0.0 = 0.0$
   - $\hat{y} = \sigma(0.0) = \mathbf{0.500}$
   - Loss: $L = -\ln(0.500) = \mathbf{0.6931}$.
2. **Gradients:**
   - $\frac{\partial L}{\partial w} = (\hat{y} - y)x = (0.5 - 1.0)(2.0) = \mathbf{-1.00}$
   - $\frac{\partial L}{\partial b} = (\hat{y} - y) = \mathbf{-0.50}$
3. **Parameter Update:**
   - $w \leftarrow 0.0 - 0.5(-1.00) = \mathbf{+0.50}$
   - $b \leftarrow 0.0 - 0.5(-0.50) = \mathbf{+0.25}$
4. **Verify Improvement:**
   - New $z = (0.50)(2.0) + 0.25 = 1.25 \implies \hat{y} = \sigma(1.25) \approx \mathbf{0.7773}$
   - New loss: $L = -\ln(0.7773) \approx \mathbf{0.2519}$ (**loss dropped $63.7\%$ in 1 step!**).

## Practice Problems & Solutions

1. **Problem:** For logistic regression, what linear equation defines the $P(y=1 \mid \mathbf{x}) = 0.5$ decision boundary?
   - **Solution:** $\sigma(z) = 0.5 \iff z = 0 \iff \mathbf{w}^\top \mathbf{x} + b = 0$ (a hyperplane!).
2. **Problem:** Why does feature standardization ($x' = (x - \mu)/\sigma$) dramatically speed up gradient descent?
   - **Solution:** Matching feature scales turns stretched narrow ravine contours into nearly circular bowls, letting larger stable learning rates march straight toward the minimum without zigzagging!

## Common Pitfalls & Key Takeaways

- **Forgetting Bias Column in Normal Equation:** Omitting the leading $1$ column forces the fitted line through origin $(0,0)$.
- **Key Takeaway:** Use closed-form Normal Equation for small $d$; use scaled Gradient Descent + BCE for high-dimensional probabilistic classification.`,
  },
  {
    code: "15.3",
    slug: "ai-15-3-loss-functions-gradient-descent-scaling",
    title: "Decision Trees, Entropy, Gini Impurity & Information Gain",
    summary:
      "Split tabular features greedily with Shannon entropy, Information Gain, and Gini impurity, prune overfitting leaves, and trace an exact split calculation.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **fraud review, credit underwriting, and clinical decision pathways**, **decision trees and gradient-boosted tree ensembles** dominate structured tabular data while exposing transparent human-readable ${B}if/else${B} split paths.`,
    formulas_markdown: String.raw`### Impurity & Splitting Criteria

- **Shannon Entropy** (class proportions $p_c$ in set $S$, $0 \log_2 0 := 0$):
$$H(S) = -\sum_{c=1}^K p_c \log_2 p_c$$
- **Information Gain (ID3 / C4.5):**
$$\text{IG}(S, A) = H(S) - \sum_{v \in \text{Values}(A)} \frac{|S_v|}{|S|}\,H(S_v)$$
- **Gini Impurity (CART):**
$$\text{Gini}(S) = 1 - \sum_{c=1}^K p_c^2$$`,
    content_markdown: String.raw`## Recursive Greedy Tree Induction

A **Decision Tree** partitions feature space recursively via axis-aligned tests at internal nodes and predicts class labels (or mean values in regression) at leaves. Classic builders (**ID3**, **C4.5**, **CART**) select whichever feature yields the **purest child subsets** greedily at each node—no global lookahead!

| Metric | Pure Set ($[1, 0]$) | 50/50 Binary Split | Used In | Log Needed? |
| --- | --- | --- | --- | --- |
| **Shannon Entropy** | $0.0$ bits | $1.0$ bit | ID3, C4.5 | Yes ($\log_2$) |
| **Gini Impurity** | $0.0$ | $0.5$ | CART (default sklearn) | No (faster!) |

Notice **Gain Ratio** (C4.5) divides $\text{IG}(S, A)$ by intrinsic **SplitInfo** to stop raw Information Gain from favoring unique high-cardinality ID columns (like ${B}TransactionID${B}, which achieves pure 1-row leaves with zero generalization!).

## Complete Worked Numerical Split Calculation

Parent dataset $S$ has **$8$ examples**: **$4$ Positive ($+$), $4$ Negative ($-$)**.
- **Parent Entropy:**
  $$H(S) = -\left(\frac{4}{8}\log_2\frac{4}{8} + \frac{4}{8}\log_2\frac{4}{8}\right) = -( -0.5 - 0.5 ) = \mathbf{1.000\text{ bit}}.$$

Compare two candidate binary attributes **Feature $A$** vs. **Feature $B$**:

**Candidate A:** splits into $S_{\text{low}} = [3+, 1-]$ ($4$ rows) and $S_{\text{high}} = [1+, 3-]$ ($4$ rows):
- $H(S_{\text{low}}) = -\left(\frac{3}{4}\log_2\frac{3}{4} + \frac{1}{4}\log_2\frac{1}{4}\right) = -(-0.3113 - 0.5000) = \mathbf{0.8113}$ bits.
- By symmetry, $H(S_{\text{high}}) = \mathbf{0.8113}$ bits.
- Weighted child entropy: $\frac{4}{8}(0.8113) + \frac{4}{8}(0.8113) = 0.8113$ bits.
- **$\text{IG}(S, A) = 1.000 - 0.8113 = \mathbf{0.1887\text{ bits}}$**.

**Candidate B:** splits into $S_1 = [4+, 0-]$ ($4$ rows) and $S_2 = [0+, 4-]$ ($4$ rows):
- $H(S_1) = 0$, $H(S_2) = 0$.
- **$\text{IG}(S, B) = 1.000 - 0 = \mathbf{1.000\text{ bit}}$!**

**Decision:** Pick **Feature $B$** as the root split (instant pure leaves!).

Check **Gini Impurity** for Candidate A as well:
- $\text{Gini}(S) = 1 - (0.5^2 + 0.5^2) = 0.500$.
- $\text{Gini}(S_{\text{low}}) = 1 - (0.75^2 + 0.25^2) = 1 - 0.625 = 0.375$.
- Gini gain $= 0.500 - 0.375 = 0.125$ (vs. $0.500$ for Feature $B$!).

## Preventing Overfitting: Pre- & Post-Pruning

Unrestricted trees keep splitting until every leaf holds $1$ sample (memorizing noise!).
- **Pre-Pruning:** Cap ${B}max_depth${B}, ${B}min_samples_leaf${B}, or minimum impurity decrease.
- **Post-Pruning (Cost-Complexity):** Grow deep first, then collapse subtrees back into leaves whenever $\text{Error} + \alpha |\text{leaves}|$ improves on validation!

## Practice Problems & Solutions

1. **Problem:** Why might a shallow greedy tree miss an XOR pattern with $50\%$ class balance along each individual feature?
   - **Solution:** Individual marginals along $x_1$ and $x_2$ both show $\text{IG} = 0$, stalling greedy 1-step splitting!
2. **Problem:** Compute Gini impurity for a 3-class node containing $[3, 3, 3]$ samples.
   - **Solution:** $p_c = 1/3 \implies \text{Gini} = 1 - 3(1/9) = \mathbf{2/3 \approx 0.667}$.

## Common Pitfalls & Key Takeaways

- **Splitting on Unique IDs:** Raw Information Gain loves high-cardinality IDs; always drop IDs or apply Gain Ratio / minimum leaf counts.
- **Key Takeaway:** Trees partition tabular data cleanly without feature scaling; pair depth control or ensembles to curb high variance.`,
  },
  {
    code: "15.4",
    slug: "ai-15-4-cross-validation-regularization-challenges",
    title: "Bias-Variance Tradeoff, Regularization & Evaluation Metrics",
    summary:
      "Decompose expected MSE into Bias^2 + Variance + irreducible noise, compare L1 (Lasso) vs. L2 (Ridge) regularization, and evaluate imbalanced data with Precision, Recall, F1, and ROC-AUC.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **cancer screening and rare industrial defect detection** (where only $0.5\%$ of items are defective), a trivial classifier predicting "healthy" always scores **$99.5\%$ accuracy** while missing **100% of defects**—making Precision, Recall, $F_1$, and PR-AUC mandatory production metrics.`,
    formulas_markdown: String.raw`### Bias-Variance Decomposition, Regularization & Metrics

- **MSE Decomposition:**
$$\mathbb{E}\big[(y - \hat{f}(x))^2\big] = \underbrace{\big(\mathbb{E}[\hat{f}(x)] - f(x)\big)^2}_{\text{Bias}^2} + \underbrace{\text{Var}\big(\hat{f}(x)\big)}_{\text{Variance}} + \underbrace{\sigma_\epsilon^2}_{\text{Irreducible Noise}}$$
- **Ridge ($L_2$) vs. Lasso ($L_1$):**
$$J_{\text{Ridge}} = J(\mathbf{w}) + \lambda \|\mathbf{w}\|_2^2, \qquad J_{\text{Lasso}} = J(\mathbf{w}) + \lambda \|\mathbf{w}\|_1$$
- **Classification Metrics:**
$$\text{Precision} = \frac{TP}{TP + FP}, \quad \text{Recall} = \frac{TP}{TP + FN}, \quad F_1 = \frac{2 \cdot P \cdot R}{P + R}$$`,
    content_markdown: String.raw`## Diagnosing Generalization via Bias & Variance

- **High Bias (Underfitting):** Model is too simple to capture true pattern; *both* training error and validation error stay high (adding more data barely helps—increase capacity or features!).
- **High Variance (Overfitting):** Model memorizes random noise; training error is near zero while validation error spikes (collect more data, simplify capacity, or add **regularization**!).
- **Irreducible Noise ($\sigma_\epsilon^2$):** Fundamental randomness or unmeasured variables capping the best achievable test error.

## Regularization: $L_2$ (Ridge) vs. $L_1$ (Lasso)

Adding a norm penalty $\lambda \Omega(\mathbf{w})$ restricts weight magnitudes (do **not** penalize bias intercept $b$!):

| Regularizer | Penalty Term | Geometric Constraint Ball | Effect on Weights |
| --- | --- | --- | --- |
| **Ridge ($L_2$)** | $\lambda \sum_j w_j^2$ | Smooth circle / sphere | Shrinks correlated weights smoothly toward 0 (keeps all) |
| **Lasso ($L_1$)** | $\lambda \sum_j |w_j|$ | Diamond with sharp axis corners | Forces weak weights to **exact $0$** (feature selection!) |
| **Elastic Net** | $\alpha \lambda L_1 + (1-\alpha)\lambda L_2$ | Rounded diamond | Sparsity + stability with correlated features |

## Confusion Matrix & Imbalanced Metrics (Worked Calculation)

A rare-defect scanner audits $1{,}000$ parts ($20$ truly defective, $980$ healthy):
- $TP = 16$ (caught defects), $FN = 4$ (missed defects)
- $FP = 24$ (false alarms), $TN = 956$ (cleared healthy parts)

Compute every metric explicitly:
- **Accuracy:** $(16 + 956) / 1000 = \mathbf{97.2\%}$ *(misleading — dummy "all healthy" scores $98.0\%$!)*
- **Precision:** $16 / (16 + 24) = 16 / 40 = \mathbf{0.400}$ ($40\%$ of alerts are real)
- **Recall (Sensitivity / TPR):** $16 / (16 + 4) = 16 / 20 = \mathbf{0.800}$ ($80\%$ of defects caught)
- **F1-Score (Harmonic Mean):** $2(0.40)(0.80) / (0.40 + 0.80) = 0.64 / 1.20 = \mathbf{0.533}$
- **False Positive Rate (FPR):** $24 / (24 + 956) = 24 / 980 = \mathbf{0.0245}$.

**ROC-AUC vs. PR-AUC:** **ROC-AUC** plots TPR vs. FPR across all probability thresholds (random $= 0.5$, perfect $= 1.0$). Under steep $1\%$ imbalance, thousands of true negatives keep FPR tiny—so **PR-AUC** (Precision vs. Recall) gives an even stricter picture!

## Practice Problems & Solutions

1. **Problem:** Why is the **harmonic mean** ($F_1$) preferred over the simple arithmetic mean of Precision and Recall?
   - **Solution:** A dummy model predicting Positive on everything gets Recall $= 1.0$ and Precision $= 0.01$: arithmetic mean $= 0.505$ (deceptively high!), whereas harmonic mean $F_1 = \mathbf{0.0198}$ punishes extreme collapse properly!
2. **Problem:** Training loss $= 0.25$, Validation loss $= 0.27$ (both higher than human benchmark $0.03$). Bias or variance problem?
   - **Solution:** **High bias (underfitting)**—both errors are high with tiny gap.

## Common Pitfalls & Key Takeaways

- **Forgetting to Scale Features Before Ridge/Lasso:** Large-unit features pay tiny weights and escape penalties unfairly unless standardized first.
- **Key Takeaway:** Always read confusion matrices, PR/ROC curves, and training-validation gaps together before declaring a model ready for production.`,
  },

  // ========================= MODULE 16 =========================
  {
    code: "16.1",
    slug: "ai-16-1-perceptrons-linear-separability-activations",
    title: "Perceptrons, Linear Separability & Multilayer Perceptrons",
    summary:
      "Prove why a single-layer perceptron cannot compute XOR, examine hidden-layer feature warps, and state the Universal Approximation Theorem.",
    estimated_minutes: 23,
    real_life_example: String.raw`Modern **speech acoustics, tabular deep learning heads, and robotic torque controllers** embed stacked **MLPs** inside nearly every deep architecture—transforming raw inseparable coordinates into linearly separable latent features.`,
    formulas_markdown: String.raw`### Perceptron Decision Rule & XOR Proof

- **Artificial Neuron:** $y = g\big(\mathbf{w}^\top \mathbf{x} + b\big)$
- **Linear Boundary Condition:** $\mathbf{w}^\top \mathbf{x} + b = 0$
- **Universal Approximation Theorem:** A feed-forward network with **one hidden layer** of finite width and a non-polynomial activation approximates *any* continuous function on a compact subset of $\mathbb{R}^n$ to arbitrary accuracy $\varepsilon > 0$.`,
    content_markdown: String.raw`## From Single Artificial Neuron to Deep Networks

Inspired loosely by biological dendrites summing electrical signals, a **perceptron** computes a weighted sum $z = \sum_j w_j x_j + b$ and fires $1$ if $z \ge 0$, else $0$. Geometrically, $z = 0$ splits input space along a single **straight line (or hyperplane)**.

## Formal Proof: A Single Perceptron Cannot Solve XOR

Suppose weights $(w_1, w_2, b)$ separate $\text{XOR}$:
- $(0, 0) \to 0$: $b < 0$ *(1)*
- $(1, 0) \to 1$: $w_1 + b \ge 0$ *(2)*
- $(0, 1) \to 1$: $w_2 + b \ge 0$ *(3)*
- $(1, 1) \to 0$: $w_1 + w_2 + b < 0$ *(4)*

Add inequalities **(2) and (3)**:
$$w_1 + w_2 + 2b \ge 0.$$
Add **(1)** ($b < 0$) to **(4)**:
$$w_1 + w_2 + 2b < 0.$$
**DIRECT CONTRADICTION** ($0 \le w_1 + w_2 + 2b < 0$)! No single linear boundary can ever solve XOR!

## How a Hidden Layer Solves XOR Geometrically

Compose two linear gates (${B}OR${B} and ${B}NAND${B}) inside a **2-neuron hidden layer**, followed by ${B}AND${B} at the output:
- $h_1 = \text{step}(x_1 + x_2 - 0.5)$ (${B}OR${B}: fires on $(0,1),(1,0),(1,1)$)
- $h_2 = \text{step}(-x_1 - x_2 + 1.5)$ (${B}NAND${B}: fires on $(0,0),(0,1),(1,0)$)
- $\hat{y} = \text{step}(h_1 + h_2 - 1.5)$ (${B}AND${B} of $h_1, h_2$!)

Map all four inputs into hidden space $(h_1, h_2)$:
- $(0, 0) \to (0, 1) \implies 0$
- $(1, 1) \to (1, 0) \implies 0$
- $(0, 1)$ and $(1, 0) \to (1, 1) \implies \mathbf{1}$!

The hidden layer **warped** the 2D plane so both positive points collapsed onto $(1, 1)$, cleanly separable by one straight line!

## Why Depth Beats Extreme Width

Although the **Universal Approximation Theorem** guarantees a single enormously wide hidden layer can represent continuous targets, required neuron count can grow **exponentially** with input complexity. **Deep hierarchical layers** reuse intermediate concepts exponentially more compactly (pixels $\to$ edges $\to$ parts $\to$ objects).

## Practice Problems & Solutions

1. **Problem:** Can a 10-layer neural network with **linear** activations $g(z) = z$ solve XOR?
   - **Solution:** **NO!** Composing linear matrices collapses mathematically into one single matrix: $W_{10} \cdots W_1 \mathbf{x} = W_{\text{eq}}\mathbf{x}$! Non-linearity is strictly essential.
2. **Problem:** Show weights $(w_1, w_2, b)$ for a single perceptron computing Boolean ${B}AND${B}.
   - **Solution:** $w_1 = 1, w_2 = 1, b = -1.5$ (only $(1,1)$ gives $2 - 1.5 = +0.5 \ge 0$).

## Common Pitfalls & Key Takeaways

- **Treating Universal Approximation as Guarantee of Learnability:** Existence of good weights does not promise SGD finds them easily from small noisy samples!
- **Key Takeaway:** Hidden layers plus non-linear activations bend input space into linearly separable representations.`,
  },
  {
    code: "16.2",
    slug: "ai-16-2-feed-forward-mlp-architecture",
    title: "Activation Functions, Softmax & Loss Landscapes",
    summary:
      "Compare Sigmoid, Tanh, ReLU, Leaky ReLU, GELU, and Softmax activations; analyze vanishing gradients and dying ReLU; and pair outputs with matching losses.",
    estimated_minutes: 23,
    real_life_example: String.raw`Modern **computer vision backbones use ReLU/SiLU** for fast non-saturating gradients, while **Transformer LLMs and ViTs use GELU** for smooth probabilistic gating paired with **Softmax + Cross-Entropy** heads.`,
    formulas_markdown: String.raw`### Core Activation Functions & Derivatives

| Activation | Formula $g(z)$ | Derivative $g'(z)$ | Range |
| --- | --- | --- | --- |
| **Sigmoid** | $\frac{1}{1+e^{-z}}$ | $g(z)(1-g(z)) \le 0.25$ | $(0, 1)$ |
| **Tanh** | $\frac{e^z - e^{-z}}{e^z + e^{-z}}$ | $1 - g(z)^2 \le 1$ | $(-1, 1)$ |
| **ReLU** | $\max(0, z)$ | $1$ if $z > 0$, else $0$ | $[0, \infty)$ |
| **Leaky ReLU** | $\max(\alpha z, z)$ ($\alpha=0.01$) | $1$ if $z > 0$, else $\alpha$ | $(-\infty, \infty)$ |
| **Softmax** | $\frac{e^{z_i}}{\sum_j e^{z_j}}$ | coupled Jacobian | $(0,1),\;\sum = 1$ |

- **Categorical Cross-Entropy (CE):** $L = -\sum_{c=1}^K y_c \ln \hat{y}_c$`,
    content_markdown: String.raw`## Vanishing Gradients & Activation Selection

During backpropagation through an $L$-layer network, gradients multiply by the activation derivative $g'(z^{[l]})$ at **every layer**:
- **Sigmoid:** Maximum derivative is **$0.25$** (at $z=0$)! Across 10 layers, $(0.25)^{10} \approx \mathbf{9.5 \times 10^{-7}}$ — early layers stop learning completely (**vanishing gradient**!). Worse, sigmoid outputs are strictly positive (not zero-centered), causing zigzag gradient updates.
- **Tanh:** Zero-centered with peak derivative $1.0$, yet still saturates near $0$ for large $|z|$.
- **ReLU ($\max(0, z)$):** Derivative equals **exactly $1.0$** on the entire positive half-line—fast, sparse, and immune to positive-side vanishing!
  - *Hazard (**Dying ReLU**):* A large negative step pushes a neuron permanently into $z < 0$ where gradient $= 0$ forever! **Leaky ReLU** ($\alpha = 0.01$) keeps a small slope alive.
- **GELU ($z \cdot \Phi(z)$):** Smoothly weights inputs by Gaussian CDF; default in modern Transformers.

## Output-Layer & Loss Pairing Rules

| Task | Output Activation | Matching Loss Function | Combined $\partial L / \partial \mathbf{z}$ |
| --- | --- | --- | --- |
| **Regression ($y \in \mathbb{R}$)** | Linear (Identity) | MSE / Huber | $\hat{y} - y$ |
| **Binary Class ($y \in \{0,1\}$)** | Sigmoid | Binary Cross-Entropy | $\hat{y} - y$ |
| **Multi-Class ($K$ exclusive)** | Softmax | Categorical Cross-Entropy | $\hat{\mathbf{y}} - \mathbf{y}$ |
| **Multi-Label ($K$ independent)** | $K$ Sigmoids | Sum of BCEs | $\hat{\mathbf{y}} - \mathbf{y}$ |

**Numerical Stability Trick for Softmax:** Computing $e^{1000}$ overflows float64 to ${B}NaN${B}! Always subtract the row maximum first:
$$\text{softmax}(z_i) = \frac{e^{z_i - m}}{\sum_j e^{z_j - m}}, \qquad m = \max_k z_k$$
(algebraically identical, zero overflow!).

## Worked Example: Softmax + Categorical Cross-Entropy

Logits $\mathbf{z} = [2.0,\; 1.0,\; 0.1]$; true class = index $0$ ($\mathbf{y} = [1, 0, 0]$):
1. Shift by max $m = 2.0$: $\mathbf{z} - m = [0.0,\; -1.0,\; -1.9]$.
2. Exponentials: $[1.000,\; 0.3679,\; 0.1496]$; sum $= \mathbf{1.5175}$.
3. Probabilities: $\hat{\mathbf{y}} = [0.6590,\; 0.2424,\; 0.0986]$.
4. Cross-Entropy Loss: $L = -\ln(0.6590) = \mathbf{0.4170}$.
5. Output logit gradient: $\hat{\mathbf{y}} - \mathbf{y} = [-0.3410,\; +0.2424,\; +0.0986]$!

## Practice Problems & Solutions

1. **Problem:** Why shouldn't you use **Softmax** for tagging a photo that can simultaneously contain *both* a dog AND a tree?
   - **Solution:** Softmax forces probabilities to sum to $1.0$ (mutually exclusive classes!). Use **independent Sigmoid** outputs + BCE loss instead.
2. **Problem:** How many trainable parameters sit in an MLP shaped ${B}784 -> 128 -> 10${B} (with biases)?
   - **Solution:** $(784 \times 128 + 128) + (128 \times 10 + 10) = 100{,}480 + 1{,}290 = \mathbf{101{,}770}$ parameters.

## Common Pitfalls & Key Takeaways

- **Passing Softmax Probabilities Into ${B}CrossEntropyLoss${B}:** PyTorch's ${B}CrossEntropyLoss${B} expects **raw logits** (applies LogSoftmax internally); feeding probabilities breaks numerical accuracy!
- **Key Takeaway:** Use ReLU/GELU internally and match output activations cleanly with cross-entropy or MSE.`,
  },
  {
    code: "16.3",
    slug: "ai-16-3-backpropagation-chain-rule",
    title: "Forward Pass & Backpropagation via the Chain Rule",
    summary:
      "Derive exact vectorized backpropagation matrix equations over computational graphs and walk through a complete numerical 2-2-1 weight update.",
    estimated_minutes: 24,
    real_life_example: String.raw`Every modern framework (**PyTorch Autograd, JAX, TensorFlow**) executes reverse-mode automatic differentiation (**backpropagation**), computing exact gradients across **billions of parameters** in roughly the same compute cost as **one single forward pass**!`,
    formulas_markdown: String.raw`### Vectorized Backpropagation Equations (Layer $l$)

**Forward Pass:**
$$\mathbf{z}^{[l]} = \mathbf{W}^{[l]}\mathbf{a}^{[l-1]} + \mathbf{b}^{[l]}, \qquad \mathbf{a}^{[l]} = g^{[l]}(\mathbf{z}^{[l]})$$

**Backward Error Deltas ($\delta^{[l]} = \partial L / \partial \mathbf{z}^{[l]}$):**
$$\delta^{[L]} = \nabla_{\mathbf{a}^{[L]}} L \odot g'^{[L]}(\mathbf{z}^{[L]}), \qquad \delta^{[l]} = \Big((\mathbf{W}^{[l+1]})^\top \delta^{[l+1]}\Big) \odot g'^{[l]}(\mathbf{z}^{[l]})$$

**Parameter Gradients:**
$$\frac{\partial L}{\partial \mathbf{W}^{[l]}} = \delta^{[l]}\,(\mathbf{a}^{[l-1]})^\top, \qquad \frac{\partial L}{\partial \mathbf{b}^{[l]}} = \delta^{[l]}$$`,
    content_markdown: String.raw`## Why Reverse-Mode Differentiation Is Fast

Computing finite-difference gradients $\frac{L(\theta_i + \epsilon) - L(\theta_i - \epsilon)}{2\epsilon}$ separately for $10^7$ weights requires **$20{,}000{,}000$ forward passes per step**. **Backpropagation** caches intermediate activations during *one* forward pass and propagates scalar loss sensitivities backward via the multivariable **chain rule**, computing *every* weight gradient in just **one backward pass**!

## Complete Hand-Worked Numerical 2-2-1 MLP Update

Architecture: 2 inputs $\to$ 2 Sigmoid hidden units $\to$ 1 Sigmoid output. Loss $L = \frac{1}{2}(\hat{y} - y)^2$, learning rate $\eta = 0.5$.
- Input: $x_1 = 1.0,\; x_2 = 0.5$; Target: $y = 1.0$.
- Hidden weights: $w_{11}=0.4, w_{12}=0.2, b_1=0$; $\; w_{21}=0.3, w_{22}=0.5, b_2=0$.
- Output weights: $v_1 = 0.6, v_2 = 0.4, b_o = 0$.

### Step 1 — Forward Pass
- $z_1 = 0.4(1.0) + 0.2(0.5) = 0.50 \implies a_1 = \sigma(0.50) = \mathbf{0.6225}$
- $z_2 = 0.3(1.0) + 0.5(0.5) = 0.55 \implies a_2 = \sigma(0.55) = \mathbf{0.6341}$
- $z_o = 0.6(0.6225) + 0.4(0.6341) = 0.3735 + 0.2536 = \mathbf{0.6271}$
- $\hat{y} = \sigma(0.6271) = \mathbf{0.6518}$
- Loss: $L = \frac{1}{2}(0.6518 - 1.0)^2 = \mathbf{0.0606}$.

### Step 2 — Backward Output Layer
- $\delta_o = (\hat{y} - y) \cdot \hat{y}(1 - \hat{y}) = (-0.3482)(0.6518 \times 0.3482) = (-0.3482)(0.2269) = \mathbf{-0.0790}$.
- $\frac{\partial L}{\partial v_1} = \delta_o a_1 = (-0.0790)(0.6225) = \mathbf{-0.0492} \implies v_1 \leftarrow 0.6 - 0.5(-0.0492) = \mathbf{0.6246}$.
- $\frac{\partial L}{\partial v_2} = \delta_o a_2 = (-0.0790)(0.6341) = \mathbf{-0.0501} \implies v_2 \leftarrow 0.4 - 0.5(-0.0501) = \mathbf{0.4250}$.
- $b_o \leftarrow 0 - 0.5(-0.0790) = \mathbf{0.0395}$.

### Step 3 — Backward Hidden Layer ($h_1$)
- $\delta_1 = (v_1^{\text{old}} \delta_o) \cdot a_1(1 - a_1) = (0.6 \times -0.0790)(0.6225 \times 0.3775) = (-0.0474)(0.2350) = \mathbf{-0.0111}$.
- $\frac{\partial L}{\partial w_{11}} = \delta_1 x_1 = -0.0111 \implies w_{11} \leftarrow 0.4 - 0.5(-0.0111) = \mathbf{0.4056}$.
- $\frac{\partial L}{\partial w_{12}} = \delta_1 x_2 = -0.0056 \implies w_{12} \leftarrow 0.2 - 0.5(-0.0056) = \mathbf{0.2028}$.

Always use **${B}v_1^{old}${B}** (pre-update!) when computing $\delta_1$!

## Gradient Checking (Debugging Insurance)

Verify custom backpropagation by comparing analytical gradient $g_i$ against centered finite difference ($\epsilon = 10^{-5}$):
$$\hat{g}_i = \frac{L(\theta_i + \epsilon) - L(\theta_i - \epsilon)}{2\epsilon}, \qquad \text{rel\_err} = \frac{\|\mathbf{g} - \hat{\mathbf{g}}\|_2}{\|\mathbf{g}\|_2 + \|\hat{\mathbf{g}}\|_2} < 10^{-7}.$$

## Practice Problems & Solutions

1. **Problem:** Check matrix shapes for $\frac{\partial L}{\partial \mathbf{W}^{[l]}} = \delta^{[l]} (\mathbf{a}^{[l-1]})^\top$ when layer $l$ has $n_l = 64$ units, $n_{l-1} = 128$ inputs.
   - **Solution:** $(64 \times 1) \cdot (1 \times 128) = (64 \times 128)$, matching $\mathbf{W}^{[l]}$ identically!
2. **Problem:** What happens if you update $\mathbf{W}^{[2]}$ *before* computing $\delta^{[1]}$?
   - **Solution:** You corrupt the chain-rule gradient using modified weights rather than the weights that generated the forward loss!

## Common Pitfalls & Key Takeaways

- **Forgetting Batch Averaging:** Over a mini-batch of size $B$, average parameter gradients by $1/B$ so optimal learning rate stays roughly independent of $B$.
- **Key Takeaway:** Backpropagation propagates cached local derivatives backward once per layer—always double-check custom layers with numerical gradient checking.`,
  },
  {
    code: "16.4",
    slug: "ai-16-4-initialization-vanishing-gradients-optimizers",
    title: "Optimization, Initialization & Regularization in Deep Nets",
    summary:
      "Stabilize deep neural training using SGD Momentum, RMSProp, Adam with bias correction, Xavier/He initialization, BatchNorm, Dropout, and LR schedules.",
    estimated_minutes: 24,
    real_life_example: String.raw`Production **deep vision and language training pipelines** pair **He/Xavier initialization, BatchNorm/LayerNorm, AdamW (decoupled weight decay), and cosine LR decay with warmup** to train hundreds of layers reliably without manual per-layer tuning.`,
    formulas_markdown: String.raw`### Adam Optimizer & Weight Initialization

- **Adam Moments & Bias Correction** ($\beta_1 = 0.9, \beta_2 = 0.999, \epsilon = 10^{-8}$):
$$m_t = \beta_1 m_{t-1} + (1-\beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1-\beta_2) g_t^2$$
$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}, \qquad \hat{v}_t = \frac{v_t}{1 - \beta_2^t}, \qquad \theta_t = \theta_{t-1} - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$
- **Xavier / Glorot (Tanh, Sigmoid):** $\text{Var}(W) = \frac{2}{n_{\text{in}} + n_{\text{out}}}$
- **He / Kaiming (ReLU):** $\text{Var}(W) = \frac{2}{n_{\text{in}}}$`,
    content_markdown: String.raw`## Why Careful Weight Initialization Matters

- **All-Zero Initialization (Symmetry Trap):** Every neuron inside a hidden layer receives the exact same input, outputs the exact same value, and receives identical gradients—training fails to break symmetry!
- **Too Large Weights:** Activations explode forward and saturate/overflow backward.
- **Too Small Weights:** Activations and gradients shrink exponentially to zero across depth.
- **Fix:** **Xavier** keeps variance stable for symmetric linear/Tanh layers; **He initialization** multiplies variance by $2$ to compensate for ReLU zeroing out half its inputs!

## Modern Optimizer Progression

| Optimizer | Core Idea | Advantage | Watch Out For |
| --- | --- | --- | --- |
| **SGD + Momentum** | Exponential moving average of past gradients | Damps ravine oscillations, sharp generalization | Needs careful LR tuning |
| **RMSProp** | Divides step by $\sqrt{\text{EMA}(g^2)}$ | Adapts per-parameter step scale | Lacks momentum direction smoothing |
| **Adam** | Combines Momentum ($\hat{m}_t$) + RMSProp ($\hat{v}_t$) | Fast convergence out of the box | Use **AdamW** for proper $L_2$ decay |

**Why Bias Correction Matters:** Both $m_0 = 0$ and $v_0 = 0$. At step $t = 1$ with $\beta_2 = 0.999$, raw $v_1 = 0.001 g_1^2$ is $1{,}000\times$ too small! Dividing by $1 - \beta_2^1 = 0.001$ restores unbiased scale instantly!

## Normalization & Regularization

1. **Batch Normalization:** Standardizes each channel across the mini-batch ($\hat{x} = (x - \mu_B)/\sqrt{\sigma_B^2 + \epsilon}$) and applies learnable shift/scale $\gamma \hat{x} + \beta$. Smooths loss curvature and allows much higher learning rates. *(Switch to running mean/var at test time via ${B}model.eval()${B}!)*
2. **Inverted Dropout (rate $p$):** Randomly zeros neurons with probability $p$ during *training* and divides surviving activations by $(1 - p)$ so *inference* needs zero rescaling—preventing fragile co-adaptation across neurons!
3. **Early Stopping & Cosine Annealing:** Monitor validation loss, save the best checkpoint, and decay learning rate smoothly via warmup + cosine schedule.

## Worked Calculation: One Adam Step ($t = 1$)

Let $\theta_0 = 2.0$, $g_1 = 0.5$, $\eta = 0.1$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$:
- $m_1 = 0.1(0.5) = 0.05 \implies \hat{m}_1 = 0.05 / (1 - 0.9) = \mathbf{0.50}$.
- $v_1 = 0.001(0.25) = 0.00025 \implies \hat{v}_1 = 0.00025 / (1 - 0.999) = \mathbf{0.25}$.
- Update: $\theta_1 = 2.0 - 0.1 \cdot \frac{0.50}{\sqrt{0.25} + 10^{-8}} = 2.0 - 0.1(1.0) = \mathbf{1.90}$! *(Notice step size at $t=1$ is cleanly $\pm\eta$ regardless of gradient magnitude!)*

## Practice Problems & Solutions

1. **Problem:** Why must you call ${B}model.eval()${B} before running validation on a network containing BatchNorm and Dropout?
   - **Solution:** Leaving ${B}train()${B} mode active drops random neurons during testing and normalizes predictions using small noisy validation batch stats instead of frozen running stats!
2. **Problem:** Compare He init variance for a ReLU layer with $n_{\text{in}} = 256$ vs. $n_{\text{in}} = 1024$.
   - **Solution:** $2/256 = 0.00781$ ($\sigma \approx 0.088$) vs. $2/1024 = 0.00195$ ($\sigma \approx 0.044$) — wider layers get smaller initial weights automatically.

## Common Pitfalls & Key Takeaways

- **Coupled $L_2$ Inside Standard Adam:** Standard Adam scales weight decay asymmetrically by $1/\sqrt{\hat{v}_t}$; use **AdamW** for decoupled decay.
- **Key Takeaway:** Good initialization + normalization + AdamW + Dropout + Cosine LR turns brittle deep networks into reliable engineering workflows.`,
  },

  // ========================= MODULE 17 =========================
  {
    code: "17.1",
    slug: "ai-17-1-visual-representation-convolution-layers",
    title: "Spatial Convolutions, Kernels & Feature Maps",
    summary:
      "Explain why MLPs fail on images, formulate 2D convolutions with stride and padding, calculate output shapes and channel parameters, and compute an edge-detection convolution by hand.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **medical radiograph screening, autonomous lane detection, and agricultural leaf-disease diagnostics**, **2D convolutional filters** detect identical visual lesions or edges anywhere across a high-resolution frame while sharing just dozens of weights per kernel.`,
    formulas_markdown: String.raw`### 2D Convolution Output Shape & Parameter Count

- **Spatial Output Dimension** (input $W$, kernel $K$, zero-padding $P$, stride $S$):
$$O = \left\lfloor \frac{W - K + 2P}{S} \right\rfloor + 1$$
- **Same Padding ($S = 1$, odd $K$):** $P = \frac{K - 1}{2}$ preserves $O = W$!
- **Trainable Parameters** ($C_{\text{in}}$ input channels $\to$ $C_{\text{out}}$ filters, with biases):
$$\text{Params} = C_{\text{out}} \cdot \big(C_{\text{in}} \cdot K_H \cdot K_W + 1\big)$$`,
    content_markdown: String.raw`## Why Dense Layers Fail on High-Resolution Images

Feed a modest $256 \times 256 \times 3$ RGB image ($196{,}608$ pixels) into a dense layer of just $1{,}024$ neurons:
- Parameters in **layer 1 alone**: $196{,}608 \times 1{,}024 \approx \mathbf{201\text{ million}}$!
- Worse, dense layers throw away **spatial locality** and **translation equivariance** (a cat shifted 20 pixels right hits completely unrelated weights!).

**Convolutional layers** solve both via **local connectivity** (tiny $3 \times 3$ receptive patches) and **weight sharing** (sliding the exact same kernel across every spatial position).

## Worked Hand Calculation: $4 \times 4$ Input + $3 \times 3$ Edge Kernel

Input grayscale patch $I$ (bright left half ${B}10${B}, dark right half ${B}0${B}):
$$I = \begin{bmatrix} 10 & 10 & 0 & 0 \\ 10 & 10 & 0 & 0 \\ 10 & 10 & 0 & 0 \\ 10 & 10 & 0 & 0 \end{bmatrix}, \qquad K = \begin{bmatrix} 1 & 0 & -1 \\ 1 & 0 & -1 \\ 1 & 0 & -1 \end{bmatrix}$$

With $P = 0, S = 1$: output size $O = \lfloor (4 - 3 + 0) / 1 \rfloor + 1 = \mathbf{2 \times 2}$.
(Note deep learning libraries implement **cross-correlation**, sliding $K$ directly without flipping $180^\circ$!)

- **Top-Left $(0, 0)$:** columns ${B}[10, 10, 0]${B} dotted with ${B}[1, 0, -1]${B} across 3 rows $= 3 \times (10 - 0) = \mathbf{30}$.
- **Top-Right $(0, 1)$:** columns ${B}[10, 0, 0]${B} $= 3 \times (10 - 0) = \mathbf{30}$.
- **Bottom-Left $(1, 0)$:** $\mathbf{30}$.
- **Bottom-Right $(1, 1)$:** $\mathbf{30}$.

Output feature map $= \begin{bmatrix} 30 & 30 \\ 30 & 30 \end{bmatrix}$ — lighting up strongly across the vertical contrast boundary! On a flat uniform patch (${B}10, 10, 10${B}), the kernel outputs **$0$**!

## Multi-Channel Output & Parameter Counting

For an RGB input ($C_{\text{in}} = 3$) feeding $C_{\text{out}} = 16$ filters of size $3 \times 3$ with $P = 1, S = 2$ on a $32 \times 32$ image:
- Output height/width: $\lfloor (32 - 3 + 2(1))/2 \rfloor + 1 = \lfloor 31/2 \rfloor + 1 = 15 + 1 = \mathbf{16}$.
- Output tensor shape: **$16 \times 16 \times 16$** (channels $\times H \times W$).
- Trainable parameters: $16 \times (3 \cdot 3 \cdot 3 + 1) = 16 \times 28 = \mathbf{448}$ parameters (vs. $3{,}072 \times 4{,}096 \approx 12.6$M for a dense layer!).

## Practice Problems & Solutions

1. **Problem:** Input $224 \times 224 \times 3$, Conv with $64$ kernels of $K = 7, S = 2, P = 3$. Compute output shape and parameters.
   - **Solution:** $O = \lfloor(224 - 7 + 6)/2\rfloor + 1 = \lfloor 223/2 \rfloor + 1 = 111 + 1 = \mathbf{112}$ $\implies 64 \times 112 \times 112$. Params $= 64(3 \cdot 49 + 1) = 64 \times 148 = \mathbf{9{,}472}$.
2. **Problem:** What happens to border pixels without zero-padding ($P = 0$)?
   - **Solution:** Border pixels contribute to far fewer sliding windows than interior pixels, shrinking spatial maps rapidly across deep stacks.

## Common Pitfalls & Key Takeaways

- **Forgetting Each Filter Spans *All* Input Channels:** A $3 \times 3$ kernel on a $64$-channel feature map is actually a $3 \times 3 \times 64$ 3D tensor!
- **Key Takeaway:** Always verify tensor shapes and parameter budgets analytically before launching GPU training.`,
  },
  {
    code: "17.2",
    slug: "ai-17-2-pooling-receptive-fields-hierarchy",
    title: "Pooling Layers, Receptive Fields & CNN Tensor Tracing",
    summary:
      "Contrast Max Pooling, Average Pooling, and Global Average Pooling; calculate hierarchical receptive field growth; and trace exact shapes through a 5-layer CNN.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **ResNet, MobileNet, and modern medical imaging classifiers**, replacing giant dense flattening heads with **Global Average Pooling (GAP)** slashes millions of overfitting parameters while preserving direct spatial class-activation maps for **Grad-CAM**!`,
    formulas_markdown: String.raw`### Receptive Field Growth Formula

- **Recursive Receptive Field ($RF_l$)** with jump/effective stride $j_l = j_{l-1} \cdot S_l$:
$$RF_l = RF_{l-1} + (K_l - 1)\,j_{l-1}$$
- **Two stacked $3 \times 3$ convs ($S=1$):** $RF = 1 + 2(1) + 2(1) = \mathbf{5 \times 5}$ (same field as one $5 \times 5$ conv, **28% fewer params**: $2(9C^2) = 18C^2$ vs. $25C^2$!).`,
    content_markdown: String.raw`## Pooling Operators: Summarizing Space Safely

**Pooling layers** carry **zero trainable parameters** and downsample spatial resolution to cut memory, widen downstream receptive fields, and inject mild local **translation invariance**:

| Pooling Type | Action per Window | Best Role | Parameter Count |
| --- | --- | --- | --- |
| **Max Pooling ($2 \times 2, S=2$)** | Outputs peak activation | Halves $H, W$; retains sharpest edge/feature evidence | $0$ |
| **Average Pooling ($2 \times 2, S=2$)** | Outputs mean activation | Smooth background / subtle intensity retention | $0$ |
| **Global Average Pooling (GAP)** | Averages entire $H \times W$ map to $1$ scalar per channel | Replaces giant flatten-to-FC head! | $0$ |

Consider an output map of shape $512 \times 7 \times 7$ feeding $1{,}000$ classes:
- **Flattening + Dense Head:** $(512 \cdot 7 \cdot 7) \times 1{,}000 \approx \mathbf{25.1\text{ million}}$ parameters!
- **GAP + Dense Head:** $512 \times 1{,}000 = \mathbf{512{,}000}$ parameters (**$49\times$ smaller!**).

## Complete Worked 5-Layer CNN Tensor-Shape Trace

Input image: **$64 \times 64 \times 3$** (RGB). Track ${B}(C, H, W)${B} and parameters:

| Layer | Config | Output ${B}(C, H, W)${B} | Trainable Params |
| --- | --- | --- | --- |
| **Input** | RGB image | ${B}(3, 64, 64)${B} | $0$ |
| **1. Conv1 + ReLU** | ${B}16${B} filters, $K=3, P=1, S=1$ | ${B}(16, 64, 64)${B} | $16(3\cdot 9 + 1) = \mathbf{448}$ |
| **2. MaxPool1** | $K=2, S=2$ | ${B}(16, 32, 32)${B} | $0$ |
| **3. Conv2 + ReLU** | ${B}32${B} filters, $K=3, P=1, S=1$ | ${B}(32, 32, 32)${B} | $32(16\cdot 9 + 1) = \mathbf{4{,}640}$ |
| **4. MaxPool2** | $K=2, S=2$ | ${B}(32, 16, 16)${B} | $0$ |
| **5. GAP + Linear(10)** | Mean over $16 \times 16 \to 32 \to 10$ | ${B}(10,)${B} logits | $32\cdot 10 + 10 = \mathbf{330}$ |

Total parameters across the entire classifier: **just $5{,}418$ parameters!**

## Receptive Field Calculation Across Those Layers

- Input: $RF_0 = 1$, $j_0 = 1$.
- After Conv1 ($K=3, S=1$): $RF_1 = 1 + (3-1)(1) = \mathbf{3}$, $j_1 = 1$.
- After MaxPool1 ($K=2, S=2$): $RF_2 = 3 + (2-1)(1) = \mathbf{4}$, $j_2 = 2$.
- After Conv2 ($K=3, S=1$): $RF_3 = 4 + (3-1)(2) = \mathbf{8}$, $j_3 = 2$.
- After MaxPool2 ($K=2, S=2$): $RF_4 = 8 + (2-1)(2) = \mathbf{10}$, $j_4 = 4$.

Every spatial activation entering GAP integrates visual context over a **$10 \times 10$ pixel patch** of the original image!

## Practice Problems & Solutions

1. **Problem:** Compare parameter count of three stacked $3 \times 3$ convs ($C \to C$) vs. one single $7 \times 7$ conv ($C \to C$) (ignoring biases). Both achieve identical $7 \times 7$ receptive field!
   - **Solution:** Three $3 \times 3$: $3(9C^2) = \mathbf{27C^2}$ params + **3 ReLU non-linearities**! One $7 \times 7$: $\mathbf{49C^2}$ params (**$45\%$ parameter savings** with richer expressiveness!).
2. **Problem:** When can excessive MaxPooling hurt semantic segmentation or tiny-object detection?
   - **Solution:** Repeated $S=2$ downsampling blurs fine pixel coordinates; detectors preserve resolution via skip/U-Net paths or dilated convolutions.

## Common Pitfalls & Key Takeaways

- **Mismatched Flatten Size Error:** Hardcoding dense input dimensions fails whenever input resolution changes—use GAP or dynamic shape queries!
- **Key Takeaway:** Stack small $3 \times 3$ filters for wide receptive fields cheaply, and prefer GAP over bloated flattened FC heads.`,
  },
  {
    code: "17.3",
    slug: "ai-17-3-fc-heads-dimension-math-blocks",
    title: "Landmark CNN Architectures, Residual Connections & MobileNet",
    summary:
      "Trace architectural evolution from LeNet-5 and VGG to Inception 1x1 bottlenecks, ResNet identity skip connections, and MobileNet depthwise separable convolutions.",
    estimated_minutes: 24,
    real_life_example: String.raw`On **smartphones, drones, and edge defect cameras**, **MobileNet** runs real-time frame classification in milliseconds using depthwise separable convolutions ($8\times$–$9\times$ fewer FLOPs), while cloud servers deploy **ResNet / ConvNeXt** residual backbones scaling past 100 layers.`,
    formulas_markdown: String.raw`### Residual Block & Depthwise Separable Cost

- **ResNet Skip Connection:**
$$\mathbf{y} = \mathcal{F}(\mathbf{x}, \{W_i\}) + \mathbf{x}, \qquad \frac{\partial \mathbf{y}}{\partial \mathbf{x}} = \frac{\partial \mathcal{F}}{\partial \mathbf{x}} + \mathbf{I}$$
- **Standard vs. Depthwise Separable Conv Cost Ratio** (kernel $K$, output channels $C_{\text{out}}$):
$$\frac{\text{Depthwise} + \text{Pointwise } 1\times 1}{\text{Standard Conv}} = \frac{1}{C_{\text{out}}} + \frac{1}{K^2}$$
  - For $K = 3, C_{\text{out}} = 256$: $\approx \mathbf{0.115}$ (**$\sim 8.7\times$ fewer multiply-adds!**)`,
    content_markdown: String.raw`## Evolution of Landmark Vision Architectures

| Architecture | Year | Key Innovation | Big Lesson |
| --- | --- | --- | --- |
| **LeNet-5** | 1998 | Conv + AvgPool + FC for digits | End-to-end learned filters beat hand-crafted edges |
| **AlexNet** | 2012 | ReLU, Dropout, GPU scaling | Deep CNNs leapfrog classical vision on ImageNet |
| **VGG-16/19** | 2014 | Uniform stacked $3 \times 3$ filters | Depth + small kernels beat huge $11 \times 11$ filters |
| **Inception** | 2014 | Parallel multi-scale + $1 \times 1$ bottlenecks | $1 \times 1$ convs slash channel depth cheaply |
| **ResNet-50/152** | 2015 | Identity skip connections $\mathcal{F}(\mathbf{x}) + \mathbf{x}$ | Solves deep **degradation** & vanishing gradients |
| **MobileNet** | 2017 | Depthwise separable convolutions | Real-time edge inference with tiny FLOP budget |

## The Degradation Problem & ResNet Skip Connections

Counter-intuitively, stacking a **56-layer plain CNN** yielded *higher training error* than a **20-layer plain CNN**! That was **not overfitting** (training error itself worsened)—deep plain layers struggled to learn even the simple *identity mapping*.

**ResNet** reformulates each block to learn only the **residual perturbation** $\mathcal{F}(\mathbf{x}) = \mathcal{H}(\mathbf{x}) - \mathbf{x}$:
$$\mathbf{y} = \mathcal{F}(\mathbf{x}, \{W_i\}) + \mathbf{x}.$$
Look at the backward gradient derivative:
$$\frac{\partial L}{\partial \mathbf{x}} = \frac{\partial L}{\partial \mathbf{y}} \left(1 + \frac{\partial \mathcal{F}}{\partial \mathbf{x}}\right).$$
That **"$+ 1$" term** acts as an unobstructed **gradient highway** straight back to layer 1—enabling effortless optimization across $150+$ layers!

## $1 \times 1$ Bottlenecks & Depthwise Separable Convolutions

- **$1 \times 1$ Convolution (Pointwise):** Shrinks or expands *channel depth* at each pixel without touching height/width! Reducing $256 \to 64$ channels before a $3 \times 3$ conv shrinks compute $4\times$.
- **Depthwise Separable Conv (MobileNet):** Splits spatial filtering and channel mixing:
  1. *Depthwise:* one separate $K \times K$ filter per input channel ($C_{\text{in}} K^2$).
  2. *Pointwise:* $1 \times 1$ conv mixing across channels ($C_{\text{in}} C_{\text{out}}$).

## Worked FLOP Calculation: Standard vs. Depthwise Separable

Input channels $C_{\text{in}} = 64$, output $C_{\text{out}} = 128$, kernel $K = 3$ (per spatial output pixel):
- **Standard Conv:** $64 \times 128 \times 3 \times 3 = \mathbf{73{,}728}$ MACs.
- **Depthwise + Pointwise:** $(64 \times 9) + (64 \times 128) = 576 + 8{,}192 = \mathbf{8{,}768}$ MACs (**$8.4\times$ cheaper!**).

## Practice Problems & Solutions

1. **Problem:** When adding skip connection $\mathcal{F}(\mathbf{x}) + \mathbf{x}$, what must you add if $\mathcal{F}(\mathbf{x})$ halves spatial size ($S=2$) or doubles channels ($64 \to 128$)?
   - **Solution:** A **projection shortcut** ($1 \times 1$ conv with $S=2$ and $128$ filters) on the $\mathbf{x}$ branch so both tensor shapes match identically for elementwise addition!
2. **Problem:** Why did VGG-16 use $138$M parameters despite tiny $3 \times 3$ filters?
   - **Solution:** Over **$120$M parameters** sat inside the final flattened dense layers (${B}25088 -> 4096 -> 4096 -> 1000${B})—which modern ResNets replaced with GAP!

## Common Pitfalls & Key Takeaways

- **Adding Residuals Without Checking Channel/Stride Match:** Shape mismatches crash elementwise ${B}+${B}; use $1\times 1$ projection skips cleanly at stage transitions.
- **Key Takeaway:** Modern vision stacks blend $1 \times 1$ bottlenecks, residual highways, and depthwise efficiency.`,
  },
  {
    code: "17.4",
    slug: "ai-17-4-transfer-learning-finetuning-vision",
    title: "Transfer Learning, Fine-Tuning & Data Augmentation",
    summary:
      "Adapt pretrained vision backbones using frozen feature extraction, staged differential learning rates, geometric/photometric augmentations, and domain shift checks.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **agricultural leaf-pathology screening and rare medical X-ray detection** (where labeled domain photos often number only $1{,}000$–$5{,}000$), **fine-tuning a pretrained ResNet or EfficientNet** reaches $>95\%$ accuracy in minutes—versus failing catastrophically training from scratch.`,
    formulas_markdown: String.raw`### Mixup Augmentation & Differential Learning Rates

- **Mixup Linear Blending** ($\lambda \sim \text{Beta}(\alpha, \alpha)$):
$$\tilde{\mathbf{x}} = \lambda \mathbf{x}_i + (1 - \lambda)\mathbf{x}_j, \qquad \tilde{\mathbf{y}} = \lambda \mathbf{y}_i + (1 - \lambda)\mathbf{y}_j$$
- **Differential Learning Rates (Typical Staged Fine-Tuning):**
$$\eta_{\text{backbone}} \approx 10^{-5}\text{--}10^{-4} \;\ll\; \eta_{\text{head}} \approx 10^{-3}$$`,
    content_markdown: String.raw`## Why Transfer Learning Dominates Real-World Vision

Early CNN layers learn **universal visual primitives** (Gabor edges, color blobs, textures) shared across natural photos, satellite tiles, and leaf diseases. Training those layers from random noise on a tiny $1{,}500$-image dataset causes severe overfitting. **Transfer learning** reuses ImageNet-pretrained backbones and replaces only the final classification head!

## Transfer Strategy Matrix

| Dataset Size | Domain Similarity to ImageNet | Recommended Strategy |
| --- | --- | --- |
| **Small ($< 2{,}000$)** | High (pets, plants, tools) | **Freeze entire backbone**; train new linear/GAP head only |
| **Small ($< 2{,}000$)** | Low (MRI, radar, microscopy) | Freeze early layers; fine-tune last 1–2 stages carefully |
| **Medium ($2{,}000$–$50{,}000$)** | High / Moderate | **Staged fine-tuning:** warm up head first, then unfreeze with $\eta_{\text{backbone}} = \eta_{\text{head}} / 10$ |
| **Very Large ($> 100{,}000$)** | Any | Full fine-tuning (still faster & better than random init!) |

**Why Two-Stage Warmup?** Immediately unfreezing a pretrained backbone under a randomly initialized head blasts huge chaotic gradients backward—**destroying useful pretrained filters** before the head settles!

## Data Augmentation: Free Label-Preserving Diversity

- **Geometric:** Random horizontal flip, random resized crop, mild rotation ($\pm 15^\circ$), affine shifts.
- **Photometric:** Color jitter (brightness, contrast, saturation), mild Gaussian blur.
- **Advanced Mixing:** **Mixup** (blends images + soft labels linearly) and **CutMix** (pastes a random patch from image $B$ onto $A$, weighting labels by area fraction!).

**Domain-Safety Check:** Never blindly copy default augmentations!
- Horizontal flipping turns digit ${B}6${B}? No, vertically flipping turns ${B}6${B} into ${B}9${B}, and horizontal flipping swaps **left-lung vs. right-lung medical annotations** or flips text OCR backwards!
- Heavy hue jitter destroys **agricultural leaf-disease chlorosis cues** where subtle yellow vs. healthy green distinguishes blight from healthy tissue!

## Preprocessing & Domain Shift Discipline

1. Always normalize inputs using the **exact pretrained backbone mean & std** (e.g., ImageNet RGB mean ${B}[0.485, 0.456, 0.406]${B}, std ${B}[0.229, 0.224, 0.225]${B}).
2. Guard against **batch-level leakage**: split photos captured in the *same field/patient/camera session* into the same split (group split) so background soil or hospital borders do not leak across train and test!

## Practice Problems & Solutions

1. **Problem:** A plant-leaf classifier hits $98\%$ test accuracy on lab white-background photos yet plunges to $52\%$ on real outdoor farm photos. Diagnose the failure.
   - **Solution:** **Domain shift & background shortcut overfitting!** Collect outdoor field images or apply aggressive background/lighting augmentation and verify attention via **Grad-CAM** (Module 18.4).
2. **Problem:** Compute CutMix target label when a $50 \times 50$ patch of class B replaces part of a $100 \times 100$ image of class A.
   - **Solution:** Patch area $= 2{,}500 / 10{,}000 = 0.25 \implies \tilde{\mathbf{y}} = 0.75\,\mathbf{y}_A + 0.25\,\mathbf{y}_B$.

## Common Pitfalls & Key Takeaways

- **Augmenting Validation / Test Splits:** Validation uses deterministic resize + center crop + normalization only (except intentional Test-Time Augmentation experiments!).
- **Key Takeaway:** Always start vision projects with a normalized pretrained backbone, safe domain-appropriate augmentations, and two-stage differential fine-tuning.`,
  },

  // ========================= MODULE 18 =========================
  {
    code: "18.1",
    slug: "ai-18-1-class-imbalance-pr-f1-roc-auc",
    title: "Sequence Modeling to Scaled Dot-Product Attention",
    summary:
      "Analyze RNN/LSTM fixed-context bottlenecks, formulate Query-Key-Value scaled dot-product attention, prove why 1/sqrt(d_k) stabilizes gradients, and trace a 2x2 matrix example.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **machine translation, document summarization, and time-series forecasting**, **self-attention** connects words or sensor spikes separated by thousands of steps directly in **$O(1)$ path length**—eliminating the information bottleneck of sequential RNN hidden states.`,
    formulas_markdown: String.raw`### Scaled Dot-Product Attention

$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^\top}{\sqrt{d_k}}\right) V$$

- **Shapes** ($n$ queries, $m$ keys/values, key dim $d_k$, value dim $d_v$):
  - $Q \in \mathbb{R}^{n \times d_k}, \quad K \in \mathbb{R}^{m \times d_k}, \quad V \in \mathbb{R}^{m \times d_v}$
  - Attention Weight Matrix: $A \in \mathbb{R}^{n \times m}$ (every row sums to $1$)
- **Variance Proof:** If entries $q_i, k_i$ are independent with mean $0$ and variance $1$:
$$\text{Var}(q \cdot k) = \sum_{i=1}^{d_k} 1 = d_k \;\implies\; \text{Var}\!\left(\frac{q \cdot k}{\sqrt{d_k}}\right) = 1$$`,
    content_markdown: String.raw`## Why Fixed-Context RNNs Struggled

Classic Encoder-Decoder RNNs / LSTMs squeeze an entire 200-word paragraph into **one single fixed-size vector $h_T$** before generating the first translated word—causing long-range details to decay and preventing parallel GPU training across sequence positions.

**Attention** replaces that bottleneck with **soft dictionary lookup**: every token emits three learned projections:
- **Query ($Q$):** *"What information am I looking for?"*
- **Key ($K$):** *"What content label do I advertise?"*
- **Value ($V$):** *"What actual payload vector do I return if matched?"*

## Why Divide by $\sqrt{d_k}$?

When key dimension $d_k = 512$, dot products $q \cdot k$ have standard deviation $\sqrt{512} \approx 22.6$. Feeding extreme logits like $[+30, -25, +2]$ into **softmax** saturates the output to near one-hot $[1.0, 0.0, 0.0]$ where **gradients vanish to zero**! Dividing by $\sqrt{d_k}$ restores unit variance, keeping softmax smoothly trainable.

## Complete Worked $2 \times 2$ Scaled Dot-Product Attention Calculation

Let $n = m = 2$, $d_k = 4$ ($\sqrt{d_k} = 2$), $d_v = 2$:
$$Q = \begin{bmatrix} 2 & 0 & 0 & 0 \\ 0 & 2 & 0 & 0 \end{bmatrix}, \quad K = \begin{bmatrix} 2 & 0 & 0 & 0 \\ 0 & 2 & 0 & 0 \end{bmatrix}, \quad V = \begin{bmatrix} 1 & 0 \\ 0 & 3 \end{bmatrix}$$

1. **Compute Raw Scores $QK^\top$:**
   $$QK^\top = \begin{bmatrix} 4 & 0 \\ 0 & 4 \end{bmatrix}$$
2. **Scale by $1 / \sqrt{4} = 0.5$:**
   $$S = \begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$$
3. **Row-Wise Softmax ($e^2 \approx 7.3891, \; e^0 = 1$):**
   - $\frac{e^2}{e^2 + 1} = \frac{7.3891}{8.3891} = \mathbf{0.8808}$
   - $\frac{1}{e^2 + 1} = \mathbf{0.1192}$
   $$A = \begin{bmatrix} 0.881 & 0.119 \\ 0.119 & 0.881 \end{bmatrix}$$
4. **Weighted Value Sum $A V$:**
   - Row 1: $0.881\,[1, 0] + 0.119\,[0, 3] = \mathbf{[0.881,\; 0.357]}$
   - Row 2: $0.119\,[1, 0] + 0.881\,[0, 3] = \mathbf{[0.119,\; 2.643]}$

Each output token dynamically blends relevant value vectors weighted by normalized compatibility!

## Complexity Trade-Off

Self-attention parallelizes effortlessly across GPUs yet requires **$O(n^2 d_k)$ time and $O(n^2)$ memory** for the full $n \times n$ attention matrix—explaining why very long contexts adopt sparse/flash/windowed attention optimizations.

## Practice Problems & Solutions

1. **Problem:** Doubling sequence length $n$ from $1{,}000$ to $2{,}000$ tokens multiplies naive attention memory by what factor?
   - **Solution:** **$4\times$** (quadratic $O(n^2)$ scaling!).
2. **Problem:** If a query aligns identically with all $4$ keys ($[c, c, c, c]$), what is the attention output?
   - **Solution:** Softmax outputs uniform $[0.25, 0.25, 0.25, 0.25]$, returning the exact **mean** of all $4$ value vectors.

## Common Pitfalls & Key Takeaways

- **Applying Softmax Column-Wise:** Always normalize along the **last (key) axis** so each query's attention weights sum to $1.0$.
- **Key Takeaway:** Scaled Q-K-V attention gives every token direct differentiable global access while stabilizing softmax gradients via $1/\sqrt{d_k}$.`,
  },
  {
    code: "18.2",
    slug: "ai-18-2-attention-mechanisms-vision-transformers",
    title: "Multi-Head Attention, Transformers & Vision Transformers (ViT)",
    summary:
      "Extend self-attention into multi-head projections, positional encodings, residual LayerNorm blocks, causal masking, and 16x16 image patching in Vision Transformers.",
    estimated_minutes: 24,
    real_life_example: String.raw`Modern **foundation vision models (ViT, DINOv2, CLIP) and large language models** stack identical **Multi-Head Self-Attention + FFN Transformer blocks**—processing text tokens, $16 \times 16$ image patches, and audio frames with one unified architecture.`,
    formulas_markdown: String.raw`### Multi-Head Attention & ViT Patch Count

- **Multi-Head Concatenation** ($h$ heads, $d_k = d_{\text{model}} / h$):
$$\text{MHA}(X) = \text{Concat}(\text{head}_1, \dots, \text{head}_h)\,W^O, \qquad \text{head}_i = \text{Attn}(X W_i^Q, X W_i^K, X W_i^V)$$
- **ViT Patch Token Count** (image $H \times W$, patch $P \times P$):
$$N = \frac{H \cdot W}{P^2} \quad (+1 \text{ learnable } [\text{CLS}] \text{ token})$$`,
    content_markdown: String.raw`## Why Multiple Heads Beat One Attention Map

One single attention matrix computes only one weighted average per token—making it hard to simultaneously track *syntactic subjects*, *long-range pronouns*, and *spatial geometry*. **Multi-Head Attention (MHA)** splits embedding dimension $d_{\text{model}}$ into $h$ parallel lower-dimensional subspaces ($d_k = d_{\text{model}}/h$), allowing distinct heads to specialize in complementary relationships at virtually identical total FLOPs!

## Core Transformer Block Anatomy

Every encoder layer wraps two sub-layers inside **residual skip connections + LayerNorm**:
1. **Multi-Head Self-Attention:** $\mathbf{x} \leftarrow \mathbf{x} + \text{MHA}(\text{LayerNorm}(\mathbf{x}))$ (Pre-LN form improves deep stability!).
2. **Position-Wise FFN:** $\mathbf{x} \leftarrow \mathbf{x} + \text{FFN}(\text{LayerNorm}(\mathbf{x}))$ (two linear layers expanding $d \to 4d \to d$ with GELU).

### Positional Encoding & Causal Masking
- Pure self-attention is **permutation-equivariant** (treats tokens like an unordered bag!). Adding **sinusoidal or learned positional embeddings** (or RoPE) injects exact order coordinates.
- **Autoregressive Decoders** add $-\infty$ to upper-triangular future positions $(j > i)$ *before* softmax (**causal mask**), forcing predicted probabilities on future tokens to exact **${B}0.0${B}**.

## Vision Transformers (ViT): Images as Token Sequences

Rather than applying $3 \times 3$ conv slides everywhere, **ViT** slices an image into non-overlapping square patches and projects each flattened patch linearly into a token embedding:
- Image: **$224 \times 224 \times 3$**, patch size **$P = 16$**.
- Number of patches: $(224 / 16) \times (224 / 16) = 14 \times 14 = \mathbf{196}$ **patch tokens**!
- Each patch vector raw length: $16 \times 16 \times 3 = \mathbf{768}$ floats $\xrightarrow{\text{linear}} d_{\text{model}}$.
- Prepend one learnable **${B}[CLS]${B}** token ($197$ tokens total), add 1D positional embeddings, pass through $L$ Transformer encoder blocks, and classify using the final ${B}[CLS]${B} vector!

**Inductive Bias Trade-Off:** CNNs bake locality + translation equivariance directly into weights (beating ViTs on small datasets). ViTs drop rigid locality constraints, allowing global image reasoning that surpasses CNNs once pretrained on large corpora.

## Practice Problems & Solutions

1. **Problem:** Compute total patch tokens (including ${B}[CLS]${B}) for a $384 \times 384$ ViT using patch size $P = 16$.
   - **Solution:** $(384/16)^2 + 1 = 24^2 + 1 = 576 + 1 = \mathbf{577}$ tokens. (Self-attention matrix grows $(577/197)^2 \approx \mathbf{8.6\times}$ larger!)
2. **Problem:** Why must decoder causal masking inject $-\infty$ *before* softmax rather than multiplying weights by $0$ *after* softmax?
   - **Solution:** Zeroing after softmax breaks row normalization (remaining past weights no longer sum to $1.0$); masking with $-\infty$ before softmax makes remaining weights sum cleanly to $1$.

## Common Pitfalls & Key Takeaways

- **Forgetting LayerNorm vs. BatchNorm:** Transformers normalize across the *feature dimension per token* (**LayerNorm**), avoiding variable-length sequence batch statistics.
- **Key Takeaway:** MHA + positional encodings + Pre-LN residuals power both modern NLP and global patch-based Vision Transformers.`,
  },
  {
    code: "18.3",
    slug: "ai-18-3-explainable-ai-grad-cam",
    title: "Explainable AI (XAI), Saliency, LIME & SHAP",
    summary:
      "Distinguish intrinsic vs. post-hoc and local vs. global explanations, compare vanilla input gradients, and formalize LIME surrogate fitting and SHAP Shapley values.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **regulated banking loan approvals, clinical triage warnings, and autonomous safety audits**, black-box scores alone cannot be deployed or legally contested—**SHAP feature attributions and LIME explanations** tell analysts *which* concrete input factors pushed a prediction positive or negative.`,
    formulas_markdown: String.raw`### SHAP Shapley Value & LIME Surrogate

- **SHAP (Shapley Additive Explanation — exact unique fair attribution):**
$$\phi_i(f, x) = \sum_{S \subseteq F \setminus \{i\}} \frac{|S|!\,(|F| - |S| - 1)!}{|F|!}\,\Big[\, f_{S \cup \{i\}}(x_{S \cup \{i\}}) - f_S(x_S) \,\Big]$$
- **LIME Local Surrogate Objective:**
$$\xi(x) = \arg\min_{g \in G} \; \mathcal{L}\big(f, g, \pi_x\big) + \Omega(g)$$
  - Fits simple interpretable model $g$ (e.g., sparse linear) near instance $x$ using proximity kernel $\pi_x$.`,
    content_markdown: String.raw`## Taxonomy of Explainable AI (XAI)

| Dimension | Option A | Option B |
| --- | --- | --- |
| **Timing** | **Intrinsic:** interpretable by construction (shallow trees, linear models, GAMs) | **Post-Hoc:** explains trained black-box models (LIME, SHAP, Grad-CAM) |
| **Scope** | **Global:** summarizes model behavior across whole dataset | **Local:** explains *one single prediction* $f(x)$ |
| **Access** | **Model-Agnostic:** queries only input-output $f(x)$ | **Model-Specific:** uses internal gradients/weights (Grad-CAM, TreeSHAP) |

## Three Core Attribution Methods

### 1. Vanilla Input Saliency Gradients
Differentiate the target class score directly with respect to raw pixels: $S = \left|\frac{\partial y^c}{\partial x}\right|$. Fast (one backward pass!), yet notoriously **noisy and grain-speckled** because raw ReLU derivatives fluctuate rapidly across tiny pixel shifts.

### 2. LIME (Local Interpretable Model-Agnostic Explanations)
Explains any single decision $x$ without opening the black box:
1. Perturb $x$ into hundreds of nearby synthetic neighbors (masking words or image superpixels).
2. Query the black-box model $f$ on every perturbed sample.
3. Weight samples by proximity $\pi_x(z)$ to $x$ and fit a **sparse linear model** $g$.
4. The linear weights reveal which local features pushed $f(x)$ up or down!

*Caveat:* Random sampling variance means running LIME twice on identical inputs can yield slightly different top features.

### 3. SHAP (Shapley Values from Cooperative Game Theory)
Treats features as cooperative players sharing the "payout" $f(x) - \mathbb{E}[f]$. Averaging feature $i$'s marginal contribution across *all* coalition subsets $S$ uniquely satisfies **Efficiency** ($\sum_i \phi_i = f(x) - \mathbb{E}[f]$), **Symmetry**, **Dummy** (zero effect $\implies \phi_i = 0$), and **Additivity**!

## Worked 2-Feature Shapley Value Calculation

Base average prediction (no features): $f(\emptyset) = 20$.
- Only ${B}Age${B} known: $f(\{\text{Age}\}) = 30$.
- Only ${B}Income${B} known: $f(\{\text{Income}\}) = 50$.
- Both known: $f(\{\text{Age}, \text{Income}\}) = 70$ (total surplus over baseline $= \mathbf{+50}$).

Compute **$\phi_{\text{Age}}$** across the $2! = 2$ possible feature arrival orders:
- Order ${B}(Age, Income)${B}: Age contributes $30 - 20 = +10$.
- Order ${B}(Income, Age)${B}: Age contributes $70 - 50 = +20$.
- **$\phi_{\text{Age}} = (10 + 20) / 2 = \mathbf{+15}$**!

By symmetry, **$\phi_{\text{Income}} = ((50-20) + (70-30)) / 2 = (30 + 40)/2 = \mathbf{+35}$**!
**Efficiency Check:** $\phi_{\text{Age}} + \phi_{\text{Income}} = 15 + 35 = \mathbf{+50} = 70 - 20$!

## Practice Problems & Solutions

1. **Problem:** Why is exact naive Shapley computation intractable for $d = 50$ raw features?
   - **Solution:** Summing over all subsets requires $2^{50} \approx 10^{15}$ coalition evaluations—practitioners use fast approximations like **KernelSHAP**, **DeepSHAP**, or exact polynomial **TreeSHAP**!
2. **Problem:** Why should high-stakes domains sometimes prefer a shallow *intrinsic* model over a black box + LIME?
   - **Solution:** Post-hoc approximations can be unfaithful locally; intrinsic models guarantee the explanation *is* the exact decision rule.

## Common Pitfalls & Key Takeaways

- **Treating Feature Attribution as Causation:** SHAP explains what the *model* used (including correlated proxies like postal code), never true real-world causality!
- **Key Takeaway:** Combine fast local attribution with rigorous fairness checks; reserve SHAP when mathematical consistency guarantees matter.`,
  },
  {
    code: "18.4",
    slug: "ai-18-4-experimental-evaluation-ablations-production",
    title: "Grad-CAM, Visual Model Auditing & Rigorous Ablations",
    summary:
      "Derive Grad-CAM class-discriminative saliency maps to uncover Clever Hans shortcuts, summarize Grad-CAM++ improvements, and design controlled production ablations.",
    estimated_minutes: 24,
    real_life_example: String.raw`In classic **medical X-ray and wildlife classifier audits**, **Grad-CAM** exposed models earning $96\%$ test accuracy by reading **hospital corner metadata tags** or **snowy backgrounds** rather than lung lesions or wolves—saving teams from disastrous field failures!`,
    formulas_markdown: String.raw`### Exact Grad-CAM Equations

Given target class logit $y^c$ (pre-softmax!) and last convolutional feature maps $A^k \in \mathbb{R}^{H \times W}$ ($Z = H \cdot W$):

1. **Channel Importance Weights (Global Average Pooled Gradients):**
$$\alpha_k^c = \frac{1}{Z} \sum_{i=1}^H \sum_{j=1}^W \frac{\partial y^c}{\partial A^k_{ij}}$$
2. **ReLU-Filtered Class-Discriminative Heatmap:**
$$L^c_{\text{Grad-CAM}} = \text{ReLU}\!\left(\sum_{k} \alpha_k^c\, A^k\right)$$
3. **Overlay:** Bilinearly upsample $L^c_{\text{Grad-CAM}}$ from $(H, W)$ back to original input image resolution.`,
    content_markdown: String.raw`## Why Grad-CAM Targets the *Last* Convolutional Layer

Deeper convolutional feature maps strike the optimal balance for visual explanation:
- Early layers capture sharp edges with zero high-level semantic meaning.
- Dense FC layers discard all spatial $(i, j)$ coordinates completely.
- The **last convolutional layer** retains **high-level semantic object parts** *and* **spatial grid geometry** ($H \times W$, e.g., $7 \times 7$)!

## Why Apply ReLU at the Final Step?

Some pixels carry *negative* weighted sum $\sum_k \alpha_k^c A^k < 0$—meaning those regions push the score *away* from class $c$ (likely belonging to a competing class!). Applying **$\text{ReLU}(\cdot)$** keeps strictly features exhibiting a **positive influence** supporting class $c$, sharply highlighting the target object!

## Worked Numerical 2-Channel Grad-CAM Step ($2 \times 2$ Maps)

Suppose last conv layer has $K = 2$ channels ($Z = 2 \times 2 = 4$):
- $A^1 = \begin{bmatrix} 3 & 1 \\ 0 & 2 \end{bmatrix}$ (detects lesion), $\quad \frac{\partial y^c}{\partial A^1} = \begin{bmatrix} 0.4 & 0.2 \\ 0.0 & 0.2 \end{bmatrix}$
- $A^2 = \begin{bmatrix} 0 & 1 \\ 4 & 2 \end{bmatrix}$ (detects border tag), $\quad \frac{\partial y^c}{\partial A^2} = \begin{bmatrix} -0.2 & 0.0 \\ -0.2 & 0.0 \end{bmatrix}$

1. **Compute weights $\alpha_k^c$:**
   - $\alpha_1^c = \frac{0.4 + 0.2 + 0.0 + 0.2}{4} = \frac{0.8}{4} = \mathbf{+0.20}$
   - $\alpha_2^c = \frac{-0.2 + 0.0 - 0.2 + 0.0}{4} = \frac{-0.4}{4} = \mathbf{-0.10}$
2. **Weighted Sum $\sum_k \alpha_k^c A^k$:**
   - Top-Left: $0.20(3) - 0.10(0) = \mathbf{+0.60}$
   - Top-Right: $0.20(1) - 0.10(1) = \mathbf{+0.10}$
   - Bottom-Left: $0.20(0) - 0.10(4) = \mathbf{-0.40}$
   - Bottom-Right: $0.20(2) - 0.10(2) = \mathbf{+0.20}$
3. **Apply ReLU:**
   $$L^c_{\text{Grad-CAM}} = \begin{bmatrix} \mathbf{0.60} & 0.10 \\ \mathbf{0.00} & 0.20 \end{bmatrix}$$

Peak heat focuses cleanly at Top-Left (the true lesion!), zeroing out the distracting border corner!

## Grad-CAM++ & Clever Hans Auditing

- **Clever Hans Effect:** Model produces the *right label* for the *wrong spurious reason* (e.g., classifying boats by water reflections or diseased leaves by dark greenhouse pots). Always audit high-confidence **errors** AND **random successes** with Grad-CAM!
- **Grad-CAM++:** Replaces uniform average pooling of gradients with pixel-wise second-/third-order positive gradient weights—improving localization when **multiple instances** of the same object sit inside one photo.

## Rigorous Experimental Reporting & Ablation Checklist

1. **Single-Factor Ablations:** Change *one* design choice at a time (e.g., baseline CNN $\to$ +augmentation $\to$ +transfer learning $\to$ +attention) under identical splits and fixed random seeds.
2. **Multi-Seed Variance:** Report mean $\pm$ standard deviation across $\ge 3$–$5$ seeds rather than cherry-picking a single lucky run.
3. **Slice & Latency Budgets:** Report worst-subgroup performance (rare classes, low light) alongside parameter count, FLOPs, and p95 inference latency (ms).

## Practice Problems & Solutions

1. **Problem:** Why must Grad-CAM backpropagate from the **raw class logit $y^c$** rather than the post-softmax probability $p^c$?
   - **Solution:** Post-softmax probabilities saturate near $1.0$ causing vanishing gradients, and increasing competing logits can shrink $p^c$ ambiguously even when evidence for class $c$ rose!
2. **Problem:** A model gains $+0.3\%$ accuracy after swapping optimizer, augmentations, image size, and dropout simultaneously. Can you credit the optimizer?
   - **Solution:** No! Confounded multi-factor changes destroy attribution; run controlled single-factor ablations instead.

## Common Pitfalls & Key Takeaways

- **Treating Coarse $7\times 7$ Heatmaps as Pixel-Exact Segmentations:** Upsampled Grad-CAM localizes broad semantic regions—not millimeter outlines.
- **Key Takeaway:** Always pair benchmark metrics with Grad-CAM shortcut audits and controlled single-factor ablation studies before deploying vision models.`,
  },
];

// ---------------------------------------------------------------------------
// 4 Full Hands-On Labs (M15 - M18)
// ---------------------------------------------------------------------------

const LABS_PART5 = [
  {
    moduleNumber: 15,
    slug: "lab-ai-m15-ml-generalization-quiz",
    title: "ML Pipeline: Regression, Trees, CV & Bias-Variance Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 15: End-to-End Scikit-Learn Classification & Bias-Variance Benchmark (Python)

Build a leak-free Python ML pipeline comparing **Logistic Regression** (L1 vs. L2 regularization), **Decision Trees** (${B}max_depth in [1..12]${B}), and **5-fold stratified CV**. Plot train vs. validation learning curves, report confusion matrix, Precision, Recall, F1, and ROC-AUC. Then complete the verification check below (80% pass).

### Reference Leak-Free Pipeline Skeleton (Python)
${F}python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_validate

pipe = Pipeline([
    ("scaler", StandardScaler()),         # fit strictly inside each fold!
    ("clf", LogisticRegression(penalty="l2", C=1.0, max_iter=500)),
])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_validate(pipe, X, y, cv=cv, scoring=["f1", "roc_auc"])
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim15q1",
          topic: "Overfitting",
          question:
            "A model hits 99.4% training accuracy and 68.1% validation accuracy. What is the clearest diagnosis?",
          options: [
            "High variance (overfitting) memorizing training noise",
            "Severe underfitting (high bias)",
            "Ideal calibrated generalization",
          ],
          correctIndex: 0,
          explanation:
            "A wide training-to-validation gap indicates overfitting; add data, regularization, or simpler capacity.",
        },
        {
          id: "aim15q2",
          topic: "Data Leakage",
          question:
            "Where should feature scalers (mean/std normalization) be fitted during k-fold cross-validation?",
          options: [
            "Strictly inside each fold on the training split only",
            "Once on the combined train plus test set before splitting",
            "On the held-out test labels",
          ],
          correctIndex: 0,
          explanation:
            "Fitting scalers before splitting leaks validation distribution statistics into training.",
        },
        {
          id: "aim15q3",
          topic: "Regularization",
          question:
            "Which penalty encourages sparse weights driving weak coefficients exactly to zero?",
          options: [
            "L1 (Lasso) regularization",
            "Zero regularization",
            "Increasing learning rate 100x",
          ],
          correctIndex: 0,
          explanation:
            "L1 diamond constraint corners drive irrelevant feature coefficients to exact zero.",
        },
        {
          id: "aim15q4",
          topic: "Information Gain",
          question:
            "What is the Shannon entropy H(S) of a balanced binary set containing 4 positive and 4 negative examples?",
          options: ["1.0 bit", "0.0 bits", "0.5 bits"],
          correctIndex: 0,
          explanation:
            "-(0.5 log2 0.5 + 0.5 log2 0.5) = 1.0 bit (maximum binary uncertainty).",
        },
        {
          id: "aim15q5",
          topic: "Imbalanced Metrics",
          question:
            "With TP=16, FP=24, FN=4, TN=956, what are Precision and Recall?",
          options: [
            "Precision = 0.40, Recall = 0.80",
            "Precision = 0.80, Recall = 0.40",
            "Precision = 0.97, Recall = 0.97",
          ],
          correctIndex: 0,
          explanation:
            "Precision = 16/(16+24) = 0.40; Recall = 16/(16+4) = 0.80.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 16,
    slug: "lab-ai-m16-neural-backprop-quiz",
    title: "NumPy 2-Layer MLP, Backprop & Gradient Check Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 16: 2-Layer MLP From Scratch in NumPy (With Finite-Difference Gradient Check)

Implement a 2-layer neural network in pure **NumPy** solving nonlinear 2D classification (XOR or two-moons): analytical forward pass, backpropagation via chain rule, **centered finite-difference gradient check** ($\epsilon = 10^{-5}$, relative error $< 10^{-7}$), and **Adam vs. SGD** convergence plot. Then complete the verification check below (80% pass).

### Reference Gradient Check Snippet (Python)
${F}python
def rel_grad_error(analytic, numeric):
    num = np.linalg.norm(analytic - numeric)
    den = np.linalg.norm(analytic) + np.linalg.norm(numeric) + 1e-12
    return num / den  # expect < 1e-7 for verified backpropagation!
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim16q1",
          topic: "Parameters",
          question:
            "How many trainable parameters (weights + biases) are in a dense layer mapping 128 inputs to 64 outputs?",
          options: [
            "8,256 parameters (128*64 + 64)",
            "192 parameters",
            "8,192 with no bias",
          ],
          correctIndex: 0,
          explanation:
            "Each of the 64 neurons holds 128 weights plus 1 bias: 64 * 129 = 8,256.",
        },
        {
          id: "aim16q2",
          topic: "Vanishing Gradients",
          question:
            "Why did deep sigmoid networks stall historically during backpropagation?",
          options: [
            "Sigmoid derivatives peak at 0.25, shrinking multiplied gradients exponentially across layers",
            "Sigmoid outputs negative infinity everywhere",
            "Backpropagation cannot compute derivatives for smooth curves",
          ],
          correctIndex: 0,
          explanation:
            "Repeatedly multiplying factors <= 0.25 vanishes early-layer gradient updates.",
        },
        {
          id: "aim16q3",
          topic: "XOR",
          question: "Why can a single-layer perceptron never solve XOR?",
          options: [
            "XOR is not linearly separable by any single straight decision boundary",
            "XOR has too many inputs",
            "Learning rates must be negative",
          ],
          correctIndex: 0,
          explanation:
            "A hidden layer with non-linear activation transforms input space so XOR becomes linearly separable.",
        },
        {
          id: "aim16q4",
          topic: "Initialization",
          question:
            "Which weight initialization variance is designed specifically to preserve signal variance across deep ReLU layers?",
          options: [
            "He / Kaiming init: Var(W) = 2 / n_in",
            "All-zero initialization",
            "Constant +5.0 initialization",
          ],
          correctIndex: 0,
          explanation:
            "The factor of 2 offsets variance lost when ReLU zeros out negative pre-activations.",
        },
        {
          id: "aim16q5",
          topic: "Adam",
          question:
            "Why does Adam divide its moment estimates by (1 - beta^t) during early steps?",
          options: [
            "To correct zero-initialization bias that otherwise shrinks early m_t and v_t estimates dramatically",
            "To disable momentum after step 1",
            "To replace the need for backpropagation",
          ],
          correctIndex: 0,
          explanation:
            "Bias correction removes startup lag from initializing m_0 = 0 and v_0 = 0.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 17,
    slug: "lab-ai-m17-cnn-output-shape-lab",
    title: "CNN Architecture, Tensor Shapes & Transfer Learning Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 17: Custom CNN vs. Pretrained Transfer Learning (PyTorch + Tensor Shape Verifier)

Build a compact **custom CNN** in PyTorch from scratch and compare it against a **fine-tuned ResNet18 / MobileNetV2** backbone with safe data augmentation on a multi-class image dataset (logging parameter count, FLOPs, convergence epoch, and validation accuracy). Then verify the exact convolution output tensor shape in the console below and submit the flag.

### Reference Two-Stage Fine-Tuning Snippet (Python)
${F}python
model = models.resnet18(weights="DEFAULT")
for p in model.parameters():
    p.requires_grad = False                  # Stage 1: freeze backbone
model.fc = nn.Linear(model.fc.in_features, num_classes)
# Stage 2: unfreeze with differential LR:
# optimizer = AdamW([{"params": backbone_params, "lr": 1e-4}, {"params": model.fc.parameters(), "lr": 1e-3}])
${F}`,
    config: {
      device: "linux",
      console_name: "CNN Tensor Shape Verifier",
      prompt_prefix: "agent@cnn-lab:~$",
      privileged_prefix: "agent@cnn-lab:#",
      suggested_commands: [
        "help",
        "show layer",
        "compute shape",
        "count params",
        "clear",
      ],
      objectives: [
        {
          id: "layer",
          command_match: "show layer",
          label: "Inspect input width W, kernel K, padding P, and stride S",
        },
        {
          id: "shape",
          command_match: "compute shape",
          label: "Evaluate spatial output width/height after convolution",
        },
        {
          id: "params",
          command_match: "count params",
          label: "Verify exact parameter count including biases",
        },
      ],
      command_responses: {
        "show layer":
          "Input tensor : 32 x 32 x 3\nConv2D       : 16 filters, K=3, P=1, S=2",
        "compute shape":
          "Out = floor((32 - 3 + 2*1) / 2) + 1 = floor(31 / 2) + 1 = 15 + 1 = 16\nOutput tensor: 16 x 16 x 16",
        "count params":
          "Params = C_out * (C_in * K * K + 1) = 16 * (3 * 9 + 1) = 16 * 28 = 448 trainable parameters.",
      },
      flag_instruction:
        "Submit ORION{CNN_OUT_<DIM>X<DIM>} using the verified spatial output dimension.",
    },
    flag_plaintext: "ORION{CNN_OUT_16X16}",
  },
  {
    moduleNumber: 18,
    slug: "lab-ai-m18-attention-xai-metrics-quiz",
    title: "Scaled Attention, Grad-CAM Auditing & Ablations Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 18: Scaled Dot-Product Attention & Grad-CAM Hook Auditing (Python)

Implement **Scaled Dot-Product Attention** in NumPy/PyTorch and attach forward/backward hooks to the last convolutional layer of a trained CNN to render **Grad-CAM** overlays auditing whether predictions focus on true objects or background shortcuts. Then complete the verification check below (80% pass).

### Reference Grad-CAM Core (Python)
${F}python
def grad_cam(activations, gradients):
    # activations, gradients shape: (C, H, W)
    weights = gradients.mean(axis=(1, 2), keepdims=True)
    cam = (weights * activations).sum(axis=0)
    cam = np.maximum(cam, 0.0)                      # ReLU positive evidence only
    return cam / (cam.max() + 1e-8)
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim18q1",
          topic: "Class Imbalance",
          question:
            "A rare-defect detector sees only 1% positive examples. Why is plain accuracy dangerous?",
          options: [
            "Always predicting negative scores 99% accuracy while catching zero defects",
            "Accuracy ignores true negatives completely",
            "Accuracy is always lower than F1",
          ],
          correctIndex: 0,
          explanation:
            "Use Precision, Recall, F1, and PR-AUC under steep class imbalance.",
        },
        {
          id: "aim18q2",
          topic: "Grad-CAM",
          question:
            "How does Grad-CAM decide which convolutional feature maps matter most for a predicted class?",
          options: [
            "Global-average-pooling the gradients of the class logit with respect to the last conv feature maps",
            "Randomly highlighting bright white pixels in the input",
            "Removing all non-linear activations at inference",
          ],
          correctIndex: 0,
          explanation:
            "Gradient weights score each channel's positive contribution before applying ReLU.",
        },
        {
          id: "aim18q3",
          topic: "Ablation Studies",
          question: "What makes an ablation study scientifically rigorous?",
          options: [
            "Changing one architectural or training factor at a time under identical splits and seeds",
            "Swapping optimizer, dataset, and resolution simultaneously",
            "Reporting only the best single seed after discarding failures",
          ],
          correctIndex: 0,
          explanation:
            "Controlled single-factor changes isolate real improvements from noise.",
        },
        {
          id: "aim18q4",
          topic: "Scaled Attention",
          question:
            "Why does Scaled Dot-Product Attention divide Q K^T by sqrt(d_k) before softmax?",
          options: [
            "To keep dot-product variance near 1 so softmax does not saturate with vanishing gradients",
            "To guarantee matrices become symmetric",
            "To skip computing value projections V",
          ],
          correctIndex: 0,
          explanation:
            "Variance scales linearly with d_k; dividing by sqrt(d_k) stabilizes gradient flow.",
        },
        {
          id: "aim18q5",
          topic: "ViT Patching",
          question:
            "How many patch tokens (excluding [CLS]) are produced by slicing a 224x224 image into 16x16 patches?",
          options: ["196 tokens (14 x 14)", "16 tokens", "768 tokens"],
          correctIndex: 0,
          explanation:
            "(224 / 16) * (224 / 16) = 14 * 14 = 196 non-overlapping patch tokens.",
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
    assertCleanText(`M${ov.moduleNumber} title`, ov.title);
    assertCleanText(`M${ov.moduleNumber} summary`, ov.summary);
    assertCleanText(`M${ov.moduleNumber} content_markdown`, ov.content_markdown);
    for (const tk of ov.key_takeaways) {
      assertCleanText(`M${ov.moduleNumber} takeaway`, tk);
    }
  }

  if (SUB_MODULES.length !== 16) {
    throw new Error(`Expected 16 sub-modules (15.1-18.4), found ${SUB_MODULES.length}.`);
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

  if (LABS_PART5.length !== 4) {
    throw new Error(`Expected 4 labs (M15-M18), found ${LABS_PART5.length}.`);
  }

  for (const lab of LABS_PART5) {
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
  console.log("\n=== AI Phase 6 Sub-Modules (15.1-18.4) ===");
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
      `\nDRY RUN PASSED: ${SUB_MODULES.length} sub-modules, ${MODULE_OVERVIEWS.length} overviews, ${LABS_PART5.length} labs. Clean-language check: 0 forbidden tokens, 0 emojis.`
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
    .in("module_number", [15, 16, 17, 18]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 4) {
    throw new Error("Could not find Modules 15-18 for artificial-intelligence.");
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

  console.log("\n=== AI Phase 6 Labs (M15-M18) ===");
  for (const lab of LABS_PART5) {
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

  // Full-course live Supabase audit across ALL 72 sub-modules & ALL 18 labs
  const allSubsRes = await supabase
    .from("sub_modules")
    .select("code, title, summary, content_markdown, formulas_markdown, real_life_example")
    .eq("course_id", courseId)
    .order("global_order", { ascending: true });

  if (allSubsRes.error) {
    throw new Error(`Audit sub_modules query failed: ${allSubsRes.error.message}`);
  }
  const allSubs = allSubsRes.data || [];
  const emptySubs = allSubs.filter(
    (r) => typeof r.content_markdown !== "string" || r.content_markdown.trim().length < MIN_CONTENT_CHARS
  );

  const allModsRes = await supabase
    .from("modules")
    .select("id")
    .eq("course_id", courseId);
  const modIds = (allModsRes.data || []).map((m) => m.id);

  const allLabsRes = await supabase
    .from("labs")
    .select("slug, title, instructions_markdown, config")
    .in("module_id", modIds)
    .order("slug", { ascending: true });

  if (allLabsRes.error) {
    throw new Error(`Audit labs query failed: ${allLabsRes.error.message}`);
  }
  const allLabs = allLabsRes.data || [];
  const emptyLabs = allLabs.filter(
    (l) => typeof l.instructions_markdown !== "string" || l.instructions_markdown.trim().length < 200
  );

  // Full-course clean-language scan directly from live DB rows
  const violations = [];
  for (const r of allSubs) {
    for (const field of ["title", "summary", "content_markdown", "formulas_markdown", "real_life_example"]) {
      const hits = scanStringViolations(r[field]);
      if (hits.length > 0) violations.push(`sub_module ${r.code}.${field}: ${hits.join(", ")}`);
    }
  }
  for (const l of allLabs) {
    for (const [k, v] of [
      ["title", l.title],
      ["instructions_markdown", l.instructions_markdown],
      ["config", JSON.stringify(l.config)],
    ]) {
      const hits = scanStringViolations(v);
      if (hits.length > 0) violations.push(`lab ${l.slug}.${k}: ${hits.join(", ")}`);
    }
  }

  const totalChars = allSubs.reduce((sum, r) => sum + (r.content_markdown?.length || 0), 0);

  console.log("\n=== FINAL ARTIFICIAL INTELLIGENCE LIVE AUDIT ===");
  console.log(`Populated AI sub-modules : ${allSubs.length - emptySubs.length} / ${allSubs.length}`);
  console.log(`Empty/short sub-modules  : ${emptySubs.length}${emptySubs.length ? ` (${emptySubs.map((e) => e.code).join(", ")})` : ""}`);
  console.log(`Total lesson characters  : ${totalChars.toLocaleString()}`);
  console.log(`Populated AI full labs   : ${allLabs.length - emptyLabs.length} / ${allLabs.length}`);
  console.log(`Empty/placeholder labs   : ${emptyLabs.length}${emptyLabs.length ? ` (${emptyLabs.map((e) => e.slug).join(", ")})` : ""}`);
  console.log(`Clean-language scan      : ${violations.length} violations (0 forbidden tokens, 0 emojis required)`);
  if (violations.length > 0) {
    console.log("VIOLATIONS:\n" + violations.join("\n"));
    process.exit(1);
  }
  if (emptySubs.length > 0 || emptyLabs.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
