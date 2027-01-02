import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

/**
 * Artificial Intelligence Phase 5 Content Seeder (M12-M14, 12 Sub-Modules 12.1-14.4 + 3 Labs).
 *
 * Usage:
 *   node web/scripts/seed-ai-part4.mjs --dry-run
 *   node web/scripts/seed-ai-part4.mjs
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
// Module Overviews (M12 - M14)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 12,
    overviewSlug: "ai-m12-overview",
    title: "Uncertainty, Probability & Bayes' Rule",
    summary:
      "Quantify partial belief with Kolmogorov probability axioms, conditional independence, Bayes' Rule, Laplace-smoothed Naive Bayes, and Maximum Expected Utility decision theory (12.1-12.4).",
    content_markdown: String.raw`## Chapter Overview: Uncertainty, Probability & Bayes' Rule

Rigid Boolean logic collapses the moment sensors drop packets, symptoms overlap across diseases, or rare exceptions intrude. **Probability theory** replaces brittle true/false assertions with calibrated degrees of belief, while **decision theory** couples beliefs to utilities so agents act rationally despite irreducible uncertainty.

### How the Four Sub-Modules Connect

1. **12.1 Acting Under Uncertainty & Probability Axioms** identifies why logic breaks down (qualification problem, laziness, ignorance) and establishes Kolmogorov axioms, joint tables, and normalization.
2. **12.2 Conditional Probability, Independence & Bayes' Rule** applies product/chain rules, conditional independence, and Bayes posterior updating while guarding against the base-rate fallacy.
3. **12.3 Naive Bayes Classification & Laplace Smoothing** builds fast log-probability classifiers safeguarded against zero-frequency unseen words.
4. **12.4 Expected Utility & Decision Theory** unites beliefs and preferences through MEU, Value of Perfect Information (VPI), and risk attitude curves.`,
    key_takeaways: [
      "Normalization constant $\\alpha$ removes the need to compute marginal evidence $P(\\mathbf{e})$ separately.",
      "Ignoring low base-rate priors produces catastrophic false-positive misdiagnosis.",
      "Log-probability summation prevents floating-point underflow in high-dimensional Naive Bayes.",
      "Value of Perfect Information quantifies the exact maximum worth of querying an extra sensor or test.",
    ],
  },
  {
    moduleNumber: 13,
    overviewSlug: "ai-m13-overview",
    title: "Bayesian Networks & Graphical Inference",
    summary:
      "Factor high-dimensional joint distributions compactly using DAGs, CPTs, d-separation, Markov blankets, exact Variable Elimination, and sampling approximations (13.1-13.4).",
    content_markdown: String.raw`## Chapter Overview: Bayesian Networks

A full joint table over $n = 30$ binary variables demands $2^{30} - 1 \approx 10^9$ parameters—impossible to estimate or store. **Bayesian Networks** exploit sparse causal conditional independence via Directed Acyclic Graphs (DAGs), shrinking storage exponentially while enabling exact and approximate probabilistic inference.

### How the Four Sub-Modules Connect

1. **13.1 Directed Acyclic Graphs & Local Semantics** defines $(G, \\Theta)$, CPT factorization, and parameter savings across the Burglary-Earthquake-Alarm network.
2. **13.2 Conditional Independence & d-Separation** analyzes causal chains, forks, colliders (explaining away), and each node's minimal Markov blanket.
3. **13.3 Exact Inference: Enumeration & Variable Elimination** replaces redundant nested sums with dynamic-programming factor multiplication and smart elimination orderings.
4. **13.4 Approximate Inference: Sampling & MCMC** scales inference to dense networks via Direct, Rejection, Likelihood Weighting, and Gibbs Sampling.`,
    key_takeaways: [
      "A node is conditionally independent of its non-descendants given its parents.",
      "Observing a collider (or its descendant) opens a path between previously independent causes.",
      "Variable elimination complexity is exponential in the elimination order's induced treewidth.",
      "Likelihood weighting fixes evidence nodes directly, eliminating wasted rejections on rare observations.",
    ],
  },
  {
    moduleNumber: 14,
    overviewSlug: "ai-m14-overview",
    title: "Probabilistic Reasoning Over Time: HMMs & Kalman Filters",
    summary:
      "Track evolving latent states from noisy observation streams using Markov chains, HMM Forward-Backward smoothing, Viterbi decoding, and continuous Kalman/Particle Filters (14.1-14.4).",
    content_markdown: String.raw`## Chapter Overview: Temporal Probabilistic Models

Real environments evolve step by step: robots drift across hallways, weather fronts shift, and radar blips jitter continuously. **Temporal probabilistic models** pair a latent transition model with a noisy sensor emission model to track belief states online, smooth histories in hindsight, and decode the most probable hidden trajectory.

### How the Four Sub-Modules Connect

1. **14.1 Markov Chains & Temporal Probability Models** introduces first-order transition matrices, stationary distributions, and the four core temporal queries.
2. **14.2 Hidden Markov Models: Forward, Backward & Smoothing** implements recursive filtering and Forward-Backward smoothing with a complete numerical trace.
3. **14.3 Viterbi Decoding & Most Likely Sequence** uses dynamic programming backpointers and log-space sums to recover the optimal joint state sequence.
4. **14.4 Continuous State Estimation: Kalman & Particle Filters** derives exact linear-Gaussian predict-update equations, Kalman Gain, EKF, and Particle Filtering.`,
    key_takeaways: [
      "Filtering answers $P(X_t \\mid e_{1:t})$; smoothing incorporates future evidence $P(X_k \\mid e_{1:t})$.",
      "Pointwise smoothed MAP states can form impossible jumps; Viterbi always yields a valid optimal path.",
      "Kalman gain balances prior uncertainty against sensor variance $R$ optimally for linear-Gaussian systems.",
      "Particle filters generalize state estimation cleanly to nonlinear, multimodal, non-Gaussian beliefs.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Sub-Modules (12.1 - 14.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // ========================= MODULE 12 =========================
  {
    code: "12.1",
    slug: "ai-12-1-uncertainty-axioms-probability",
    title: "Acting Under Uncertainty & Axioms of Probability",
    summary:
      "Explain why pure logic breaks under noisy partial knowledge and apply Kolmogorov axioms, random variables, full joint distributions, marginalization, and normalization.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **autonomous vehicle perception and airport scheduling**, a brittle logical rule like "if green light, never stop" fails on icy roads, sensor dropouts, and jaywalking pedestrians. **Probabilistic belief tables** let planners weigh every plausible state proportionally to its likelihood.`,
    formulas_markdown: String.raw`### Kolmogorov Axioms & Marginalization

- **Non-negativity & Bounds:** $0 \le P(a) \le 1$
- **Tautology & Contradiction:** $P(\top) = 1, \qquad P(\bot) = 0$
- **Inclusion-Exclusion:** $P(a \lor b) = P(a) + P(b) - P(a \land b)$
- **Marginalization (Summing Out):** $P(\mathbf{Y}) = \sum_{\mathbf{z}} P(\mathbf{Y}, \mathbf{z})$
- **Conditioning:** $P(X \mid \mathbf{e}) = \alpha \sum_{\mathbf{y}} P(X, \mathbf{e}, \mathbf{y})$, where $\alpha = 1 / P(\mathbf{e})$ ensures entries sum to $1$.`,
    content_markdown: String.raw`## Three Reasons Pure First-Order Logic Fails in Reality

Attempting to enumerate hard logical rules for real-world diagnosis (e.g., $\text{Toothache} \to \text{Cavity}$) breaks down for three fundamental reasons:
1. **Laziness:** Listing every conceivable exception (gum disease, sinus infection, cracked crown) requires too much human effort.
2. **Theoretical Ignorance:** Medicine and engineering lack complete deterministic causal laws for every phenomenon.
3. **Practical Ignorance:** Even if complete rules existed, we rarely have time or invasive tests to verify every precondition on a live patient.

Probability supplies a principled **numerical degree of belief** summarizing unmodeled exceptions without demanding omniscience.

## Kolmogorov's Axioms & Probability Spaces

Given sample space $\Omega$ (mutually exclusive, collectively exhaustive atomic worlds):
1. $0 \le P(\omega) \le 1$ for every world $\omega \in \Omega$.
2. $\sum_{\omega \in \Omega} P(\omega) = 1$ (so $P(\top) = 1$ and $P(\bot) = 0$).
3. For any two events $a, b$: $P(a \lor b) = P(a) + P(b) - P(a \land b)$.

Any **inconsistent** belief assignment violating these axioms leaves an agent vulnerable to a **Dutch Book**—a guaranteed-loss sequence of bets!

## Full Joint Probability Distribution (Worked Table)

Three binary random variables: **Cavity** ($C$), **Toothache** ($T$), and **Catch** ($K$, dentist probe catches):

| | $T = \text{true}, K = T$ | $T = \text{true}, K = F$ | $T = \text{false}, K = T$ | $T = \text{false}, K = F$ |
| --- | --- | --- | --- | --- |
| **$C = \text{true}$** | $0.108$ | $0.012$ | $0.072$ | $0.008$ |
| **$C = \text{false}$** | $0.016$ | $0.064$ | $0.144$ | $0.576$ |

Verify Axiom 2: row sums are $0.200$ ($C=T$) and $0.800$ ($C=F$); total $= \mathbf{1.000}$.

## Worked Numerical Inference: Marginalization & Normalization

1. **Marginal Probability $P(\text{Toothache})$:**
   $$P(T) = 0.108 + 0.012 + 0.016 + 0.064 = \mathbf{0.200}.$$
2. **Disjunction $P(C \lor T)$ (Inclusion-Exclusion):**
   - $P(C) = 0.200$, $P(T) = 0.200$, $P(C \land T) = 0.108 + 0.012 = 0.120$.
   - $P(C \lor T) = 0.200 + 0.200 - 0.120 = \mathbf{0.280}$.
3. **Posterior Query $\mathbf{P}(C \mid T = \text{true})$ via Normalization $\alpha$:**
   $$\mathbf{P}(C \mid T) = \alpha \big\langle P(C, T),\; P(\neg C, T) \big\rangle = \alpha \langle 0.108 + 0.012,\; 0.016 + 0.064 \rangle = \alpha \langle 0.120,\; 0.080 \rangle$$
   Since $0.120 + 0.080 = 0.200$, $\alpha = 1/0.200 = 5$, yielding **$\langle 0.60,\; 0.40 \rangle$**!

## Scalability Wall of Joint Tables

With $n$ binary random variables, a full joint table requires $2^n - 1$ independent numbers ($n = 30 \implies 1{,}073{,}741{,}823$ entries!), motivating **conditional independence** and **Bayesian networks**.

## Practice Problems & Solutions

1. **Problem:** Using the table above, compute $P(\neg C \mid T = F, K = T)$.
   - **Solution:** Unnormalized vector $\langle P(C, \neg T, K), P(\neg C, \neg T, K) \rangle = \langle 0.072, 0.144 \rangle$. Sum $= 0.216$. Thus $P(\neg C \mid \neg T, K) = 0.144 / 0.216 = \mathbf{2/3 \approx 0.667}$.
2. **Problem:** Prove $P(\neg a) = 1 - P(a)$ directly from Kolmogorov axioms.
   - **Solution:** $a \lor \neg a = \top$ and $a \land \neg a = \bot$, so $1 = P(\top) = P(a) + P(\neg a) - 0 \implies P(\neg a) = 1 - P(a)$.

## Common Pitfalls & Key Takeaways

- **Double-Counting Overlaps:** Adding $P(a) + P(b)$ without subtracting $P(a \land b)$ violates $P \le 1$ whenever events share outcomes.
- **Key Takeaway:** Every probabilistic query reduces algebraically to summing out hidden variables and normalizing with $\alpha$—the rest of Phase 5 makes those sums fast.`,
  },
  {
    code: "12.2",
    slug: "ai-12-2-joint-distributions-marginalization",
    title: "Conditional Probability, Independence & Bayes' Rule",
    summary:
      "Apply the product rule, chain rule, marginal vs. conditional independence, and Bayes' theorem while eliminating base-rate fallacy errors.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **medical screening, network intrusion detection, and fraud alerts**, even a $90\%$-accurate detector flags mostly **false alarms** when true attacks occur in only $1\%$ of traffic—a classic consequence of **Bayes' Rule and the base-rate fallacy**.`,
    formulas_markdown: String.raw`### Product, Chain, Independence & Bayes' Rule

- **Product Rule:** $P(a \land b) = P(a \mid b)\,P(b) = P(b \mid a)\,P(a)$
- **Chain Rule:** $P(X_1, \dots, X_n) = \prod_{i=1}^n P(X_i \mid X_1, \dots, X_{i-1})$
- **Conditional Independence ($X \perp Y \mid Z$):**
$$P(X, Y \mid Z) = P(X \mid Z)\,P(Y \mid Z)$$
- **Bayes' Theorem:**
$$P(H \mid E) = \frac{P(E \mid H)\,P(H)}{P(E)} = \alpha\,P(E \mid H)\,P(H)$$`,
    content_markdown: String.raw`## Conditioning Refines Belief With New Evidence

Prior probability $P(H)$ reflects baseline belief before observing evidence. Once event $E$ ($P(E) > 0$) is observed, all worlds where $E$ is false drop out and remaining worlds re-normalize by $1 / P(E)$:
$$P(H \mid E) = \frac{P(H \land E)}{P(E)}.$$

## Marginal Independence vs. Conditional Independence

- **Marginal (Absolute) Independence ($X \perp Y$):** $P(X, Y) = P(X) P(Y)$ (e.g., coin flip and die roll).
- **Conditional Independence ($X \perp Y \mid Z$):** Once $Z$ is known, learning $Y$ gives zero extra info about $X$!
  - Example: **Toothache** and **Probe Catch** are *NOT* marginally independent (knowing Toothache raises probability of Cavity, which raises probability of Catch!). Yet **given Cavity**, Toothache and Catch become conditionally independent:
    $$P(T, K \mid C) = P(T \mid C)\,P(K \mid C).$$
  - This single assumption collapses the joint table from $2^3 - 1 = 7$ parameters down to just $1 + 2 + 2 = 5$ (and for $n$ independent symptoms, from $2^{n+1} - 1$ down to **$2n + 1$ linear parameters!**).

## Bayes' Theorem & The Base-Rate Fallacy

Combining $P(H \mid E) P(E) = P(E \mid H) P(H)$ gives **Bayes' Rule**—the cornerstone formula inverting diagnostic causal models ($P(\text{symptom} \mid \text{disease})$) into actionable posteriors ($P(\text{disease} \mid \text{symptom})$).

### Complete Worked Diagnostic Calculation

A rare disease affects $1\%$ of the population:
- Prior prevalence: $P(D) = 0.01$, $P(\neg D) = 0.99$.
- Test sensitivity (true positive): $P(\text{Pos} \mid D) = 0.90$.
- False positive rate: $P(\text{Pos} \mid \neg D) = 0.09$.

Find **$P(D \mid \text{Pos})$** using normalization:
1. **Unnormalized Disease Term:** $P(\text{Pos} \mid D)\,P(D) = 0.90 \times 0.01 = \mathbf{0.0090}$.
2. **Unnormalized Healthy Term:** $P(\text{Pos} \mid \neg D)\,P(\neg D) = 0.09 \times 0.99 = \mathbf{0.0891}$.
3. **Total Evidence Marginal $P(\text{Pos})$:** $0.0090 + 0.0891 = \mathbf{0.0981}$.
4. **Normalize:**
   $$P(D \mid \text{Pos}) = \frac{0.0090}{0.0981} = \mathbf{0.0917} \;(9.17\%), \qquad P(\neg D \mid \text{Pos}) = \frac{0.0891}{0.0981} = \mathbf{0.9083} \;(90.83\%).$$

Over **$90\%$ of positive tests are FALSE POSITIVES**, purely because healthy people ($99\%$) massively outnumber sick people ($1\%$)!

### Sequential Evidence Updating

Suppose the patient now takes a **second independent test** and tests positive *again*! Today's posterior $P(D) = 0.0917$ becomes the **new prior**:
- $0.90 \times 0.0917 = 0.08253$
- $0.09 \times 0.9083 = 0.08175$
- New posterior $= 0.08253 / (0.08253 + 0.08175) = \mathbf{50.2\%}$! One confirmation jumps belief from $9.2\%$ straight past $50\%$!

## Practice Problems & Solutions

1. **Problem:** Can two variables be marginally independent yet conditionally *dependent* given a third variable $Z$?
   - **Solution:** **YES!** Example: two independent fair coin flips $X, Y$ and $Z = (X == Y)$. Given $Z = \text{true}$, knowing $X$ determines $Y$ with certainty! (This is a **collider**.)
2. **Problem:** Express $P(A \mid B, C)$ using Bayes' rule conditioning throughout on $C$.
   - **Solution:** $P(A \mid B, C) = \dfrac{P(B \mid A, C)\,P(A \mid C)}{P(B \mid C)}$.

## Common Pitfalls & Key Takeaways

- **Prosecutor's Fallacy:** Confusing $P(\text{Evidence} \mid \text{Innocent})$ with $P(\text{Innocent} \mid \text{Evidence})$ ignores the prior entirely.
- **Key Takeaway:** Always multiply likelihood by the prior before interpreting sensor alarms or screening alerts.`,
  },
  {
    code: "12.3",
    slug: "ai-12-3-bayes-rule-posterior-updating",
    title: "Naive Bayes Classification & Laplace Smoothing",
    summary:
      "Construct fast Naive Bayes classifiers using conditional feature independence, Laplace additive smoothing for unseen tokens, and numerically stable log-probabilities.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **high-throughput email spam filtering, news categorization, and sentiment triage**, **Multinomial Naive Bayes** classifies thousands of documents per millisecond with tiny memory footprints—serving as an unbeatable fast baseline before deploying transformers.`,
    formulas_markdown: String.raw`### Naive Bayes Classifier & Laplace Smoothing

- **MAP Classification Rule:**
$$\hat{c} = \arg\max_{c \in \mathcal{C}} \left[\, P(c) \prod_{i=1}^n P(f_i \mid c) \,\right]$$
- **Log-Space Stability (avoids floating-point underflow!):**
$$\hat{c} = \arg\max_{c \in \mathcal{C}} \left[\, \ln P(c) + \sum_{i=1}^n \ln P(f_i \mid c) \,\right]$$
- **Laplace / Additive Smoothing** (smoothing $k \ge 1$, vocabulary size $|V|$, total class tokens $N_c$):
$$\widehat{P}(w \mid c) = \frac{\text{count}(w, c) + k}{N_c + k\,|V|}$$`,
    content_markdown: String.raw`## Scaling Bayes' Rule to High-Dimensional Features

Suppose an email contains $|V| = 10{,}000$ possible vocabulary words. Estimating the full joint likelihood $P(w_1, \dots, w_n \mid c)$ directly is statistically impossible. **Naive Bayes** makes one bold simplifying assumption: **given the class label $c$, all features $F_1, \dots, F_n$ are conditionally independent!**

Surprisingly, even when features correlate strongly (like words in natural text), Naive Bayes *decision rankings* remain remarkably accurate because errors often cancel or shift probabilities smoothly across classes.

## Two Practical Hazards & Their Exact Fixes

### 1. The Zero-Frequency Problem $\implies$ Laplace Smoothing
If the word ${B}"invoice"${B} never appeared in spam during training, MLE gives $P(\text{"invoice"} \mid \text{Spam}) = 0$—multiplying the *entire product* to zero regardless of ten strong spam words like ${B}"wire transfer"${B}!
**Laplace smoothing** ($k = 1$) adds $k$ pseudo-counts to every vocabulary word:
$$\widehat{P}(w \mid c) = \frac{\text{count}(w, c) + k}{N_c + k|V|}.$$
Note $\sum_{w \in V} \widehat{P}(w \mid c) = \frac{N_c + k|V|}{N_c + k|V|} = 1$ (valid probability distribution preserved!).

### 2. Floating-Point Underflow $\implies$ Log-Probability Sums
Multiplying $500$ probabilities each near $0.001$ gives $10^{-1500}$, which **underflows IEEE-754 double precision ($\sim 10^{-308}$) straight to exact ${B}0.0${B}**! Taking $\ln(\cdot)$ converts products into numerically safe sums while preserving $\arg\max$ strictly (since $\ln$ is monotonically increasing).

## Complete Worked Spam Classification Trace

Training corpus ($4$ documents, $|V| = 6$: ${B}{free, offer, win, meeting, project, report}${B}):
- **Spam ($2$ docs, $P(S) = 0.5$):** ${B}"free offer free"${B}, ${B}"offer win"${B} $\implies N_S = 5$ tokens (${B}free:2, offer:2, win:1${B}).
- **Ham ($2$ docs, $P(H) = 0.5$):** ${B}"meeting project"${B}, ${B}"project report"${B} $\implies N_H = 4$ tokens (${B}meeting:1, project:2, report:1${B}).

**Smoothed Conditional Table ($k = 1, |V| = 6$):**

| Word | $\widehat{P}(w \mid \text{Spam})$ ($N_S + 6 = 11$) | $\widehat{P}(w \mid \text{Ham})$ ($N_H + 6 = 10$) |
| --- | --- | --- |
| ${B}free${B} | $(2+1)/11 = 3/11$ | $(0+1)/10 = 1/10$ |
| ${B}offer${B} | $(2+1)/11 = 3/11$ | $(0+1)/10 = 1/10$ |
| ${B}win${B} | $(1+1)/11 = 2/11$ | $(0+1)/10 = 1/10$ |
| ${B}meeting${B} | $(0+1)/11 = 1/11$ | $(1+1)/10 = 2/10$ |
| ${B}project${B} | $(0+1)/11 = 1/11$ | $(2+1)/10 = 3/10$ |
| ${B}report${B} | $(0+1)/11 = 1/11$ | $(1+1)/10 = 2/10$ |

**Classify query document $d = \text{"free offer meeting"}$:**
- **Spam score:** $0.5 \times \frac{3}{11} \times \frac{3}{11} \times \frac{1}{11} = \frac{4.5}{1331} \approx \mathbf{0.003381}$
- **Ham score:** $0.5 \times \frac{1}{10} \times \frac{1}{10} \times \frac{2}{10} = \frac{1}{1000} = \mathbf{0.001000}$
- **Normalized posterior:** $P(\text{Spam} \mid d) = \frac{0.003381}{0.003381 + 0.001000} = \mathbf{77.2\%}$ $\implies$ **Predict SPAM!**

## Practice Problems & Solutions

1. **Problem:** What happens to predicted class probabilities if smoothing parameter $k \to \infty$?
   - **Solution:** Every word likelihood approaches uniform $1 / |V|$, forcing predictions to depend purely on the class prior $P(c)$ (underfitting!).
2. **Problem:** Distinguish **Multinomial Naive Bayes** from **Gaussian Naive Bayes**.
   - **Solution:** Multinomial models discrete word counts/frequencies; Gaussian models continuous real features via per-class mean $\mu_{j,c}$ and variance $\sigma_{j,c}^2$.

## Common Pitfalls & Key Takeaways

- **Using Out-of-Vocabulary Words Incorrectly:** Ignore completely unknown test tokens unseen in training (or reserve an explicit ${B}<UNK>${B} bucket) rather than breaking $|V|$.
- **Key Takeaway:** Naive Bayes pairs Laplace smoothing and log sums into a blazingly fast, interpretable probabilistic baseline.`,
  },
  {
    code: "12.4",
    slug: "ai-12-4-naive-bayes-laplace-smoothing",
    title: "Expected Utility & Decision Theory",
    summary:
      "Unite probability and utility via Maximum Expected Utility (MEU), compute Value of Perfect Information (VPI), and model risk-averse, neutral, and risk-seeking attitudes.",
    estimated_minutes: 22,
    real_life_example: String.raw`In **automated medical test ordering, financial portfolio hedging, and grid reserve dispatch**, **decision theory (MEU + VPI)** tells the agent not only which action to pick now, but also the exact dollar ceiling it should pay for an additional diagnostic scan or weather forecast!`,
    formulas_markdown: String.raw`### MEU Principle & Value of Perfect Information

- **Expected Utility of Action $a$ Given Evidence $e$:**
$$EU(a \mid e) = \sum_{s'} P\big(\text{Result}(a) = s' \mid a, e\big)\,U(s')$$
- **Maximum Expected Utility (MEU) Action:** $a^* = \arg\max_a EU(a \mid e)$
- **Value of Perfect Information (VPI) for Observable $E_j$:**
$$\text{VPI}_e(E_j) = \left[\, \sum_k P(E_j = e_{jk} \mid e)\, \max_a EU(a \mid e, e_{jk}) \,\right] - \max_a EU(a \mid e)$$
- **Key Property:** $\text{VPI}_e(E_j) \ge 0$ always (information can never hurt expected utility if freely ignorable!).`,
    content_markdown: String.raw`## Decision Theory = Probability Theory + Utility Theory

Probability answers *"how likely is each outcome?"*; **utility theory** answers *"how desirable is each outcome?"* Combining them defines rational action quantitatively via **Maximum Expected Utility (MEU)**.

## Utility Curves & Risk Attitudes

People do not value money linearly! Consider a fair coin flip paying ${B}$1,000${B} (Heads) or ${B}$0${B} (Tails) vs. a guaranteed ${B}$450${B}:
- Expected monetary value (EMV) of gamble $= 0.5(1000) + 0.5(0) = \mathbf{500}$.
- **Risk-Averse Agent** (concave $U$, e.g., $U(w) = \sqrt{w}$): $U(450) \approx 21.21 > 0.5\sqrt{1000} + 0.5(0) \approx 15.81$ $\implies$ prefers **certain ${B}$450${B}**! (**Certainty equivalent** $< \text{EMV}$.)
- **Risk-Neutral Agent** (linear $U(w) = w$): prefers **gamble** ($500 > 450$).
- **Risk-Seeking Agent** (convex $U$, e.g., $U(w) = w^2$): prefers **gamble** even against guaranteed ${B}$600${B}!

## Complete Worked Decision-Tree & VPI Calculation

A farmer must choose whether to **Harvest Early** (guaranteed utility $100$) or **Wait for Full Yield** (utility $180$ if Dry, probability $0.7$; utility $20$ if Heavy Rain, probability $0.3$).

**Step 1 — Current Best Action (No Forecast):**
- $EU(\text{Harvest Early}) = \mathbf{100}$.
- $EU(\text{Wait}) = 0.7(180) + 0.3(20) = 126 + 6 = \mathbf{132}$.
- Optimal choice now: **Wait**, expected utility $= \mathbf{132}$.

**Step 2 — Value of a Perfect Weather Forecast ($\text{VPI}$):**
- If Forecast says **Dry** (prob $0.7$): pick **Wait** ($\max(100, 180) = 180$).
- If Forecast says **Rain** (prob $0.3$): pick **Harvest Early** ($\max(100, 20) = 100$).
- Expected utility *with* forecast: $0.7(180) + 0.3(100) = 126 + 30 = \mathbf{156}$.
- **$\text{VPI}(\text{Forecast}) = 156 - 132 = \mathbf{24}$ utility units!**

**Decision Rule:** Buying the forecast is rational *if and only if* its price is strictly $\le 24$ units. If a forecast never changes the optimal action under *any* outcome (say Early paid $0$), $\text{VPI} = 0$!

## Practice Problems & Solutions

1. **Problem:** Can Value of Perfect Information ever be negative?
   - **Solution:** No! Because $\max_a EU(a \mid e, e_{jk}) \ge EU(a^* \mid e, e_{jk})$ for every outcome $e_{jk}$, averaging over $P(e_{jk} \mid e)$ guarantees $\text{VPI} \ge 0$ (Jensen's inequality).
2. **Problem:** Why do real insurance markets exist?
   - **Solution:** Customers are typically **risk-averse** (concave utility) and happily pay slightly above expected claim cost to eliminate catastrophic losses; large insurers pool thousands of uncorrelated risks and behave nearly **risk-neutral**.

## Common Pitfalls & Key Takeaways

- **Confusing Probability Ranking With Optimal Action:** A rare outcome ($1\%$) with utility $-1{,}000{,}000$ demands mitigation even when $99\%$ of flights succeed.
- **Key Takeaway:** Always multiply probability by consequence utility; use VPI to stop paying for useless extra measurements.`,
  },

  // ========================= MODULE 13 =========================
  {
    code: "13.1",
    slug: "ai-13-1-dags-conditional-probability-tables",
    title: "Directed Acyclic Graphs & Conditional Probability Tables (CPTs)",
    summary:
      "Represent full joint distributions compactly using Bayesian Network DAGs and CPT factorization, quantifying exponential parameter savings on the Burglary-Earthquake-Alarm network.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **medical differential diagnosis engines, hardware fault diagnostics, and industrial sensor fusion**, **Bayesian Networks** encode domain causal knowledge compactly so engineers need specify only local parent-to-child probabilities instead of millions of global joint rows.`,
    formulas_markdown: String.raw`### Bayesian Network Factorization & Parameter Count

$$\mathcal{B} = (G, \Theta), \qquad G = (V, E) \text{ is a DAG}$$

- **Joint Distribution Factorization:**
$$P(X_1, X_2, \dots, X_n) = \prod_{i=1}^n P\big(X_i \mid \text{Parents}(X_i)\big)$$
- **Parameter Savings** (binary variables, max in-degree $k \ll n$):
  - Full Joint Table: $2^n - 1$ parameters
  - Bayesian Network: $\le n \cdot 2^k$ parameters`,
    content_markdown: String.raw`## Compact Factorization via Directed Acyclic Graphs

A **Bayesian Network (BN)** combines:
1. **Qualitative Structure ($G$):** A **Directed Acyclic Graph (DAG)** whose nodes are random variables and directed edges encode direct probabilistic dependencies (usually causal influences).
2. **Quantitative Parameters ($\Theta$):** One **Conditional Probability Table (CPT)** per node $X_i$ specifying $P(X_i \mid \text{Parents}(X_i))$ for every combination of parent values.

Notice **acyclicity is mandatory**: cycles prevent defining a consistent topological ordering for the chain-rule factorization.

## Exponential Parameter Savings

Consider $n = 30$ binary variables where each node has at most $k = 4$ parents:
- **Full Joint Table:** $2^{30} - 1 = 1{,}073{,}741{,}823$ parameters (over 1 billion!).
- **Bayesian Network:** at most $30 \times 2^4 = \mathbf{480}$ parameters (**over $2{,}000{,}000\times$ smaller!**).

## Complete Worked Network: Burglary - Earthquake - Alarm

Causal DAG:
- ${B}Burglary (B)${B} $\to$ ${B}Alarm (A)${B}
- ${B}Earthquake (E)${B} $\to$ ${B}Alarm (A)${B}
- ${B}Alarm (A)${B} $\to$ ${B}JohnCalls (J)${B}
- ${B}Alarm (A)${B} $\to$ ${B}MaryCalls (M)${B}

**CPTs ($1 + 1 + 4 + 2 + 2 = \mathbf{10}$ parameters vs. $2^5 - 1 = 31$ full table!):**
- $P(B=T) = 0.001$, $\quad P(E=T) = 0.002$
- $P(A=T \mid B, E)$: $(T,T) \to 0.95$, $(T,F) \to 0.94$, $(F,T) \to 0.29$, $(F,F) \to 0.001$
- $P(J=T \mid A)$: $T \to 0.90$, $F \to 0.05$
- $P(M=T \mid A)$: $T \to 0.70$, $F \to 0.01$

### Exact Joint Probability Calculation

Compute $P(J=T, M=T, A=T, B=F, E=F)$ (both neighbors call on a false alarm!):
$$P(j, m, a, \neg b, \neg e) = P(j \mid a)\,P(m \mid a)\,P(a \mid \neg b, \neg e)\,P(\neg b)\,P(\neg e)$$
$$= 0.90 \times 0.70 \times 0.001 \times 0.999 \times 0.998 \approx \mathbf{0.000628}.$$

## Variable Ordering Sensitivity

Choosing edges in **causal order** (causes $\to$ effects) yields compact sparse DAGs. Building the exact same distribution in *reverse* (symptom-first) order introduces artificial cross-edges between otherwise independent causes, bloating CPT size dramatically!

## Practice Problems & Solutions

1. **Problem:** How many independent parameters specify a binary node with $3$ binary parents?
   - **Solution:** $2^3 = 8$ rows (each row gives $P(X=T \mid \text{parents})$, since $P(X=F) = 1 - P(X=T)$).
2. **Problem:** Why must $G$ remain acyclic?
   - **Solution:** Cycles create circular self-conditioning where $P(A \mid B)$ and $P(B \mid A)$ cannot multiply coherently to define a normalized joint distribution summing to $1$.

## Common Pitfalls & Key Takeaways

- **Assuming Edge = Deterministic Causation:** Edges encode probabilistic conditional dependence; adding missing arcs falsely asserts conditional independence.
- **Key Takeaway:** Always order nodes causally when constructing a Bayesian Network to achieve minimal CPT parameter count.`,
  },
  {
    code: "13.2",
    slug: "ai-13-2-local-semantics-markov-blanket-dsep",
    title: "Local Semantics, Markov Blanket & d-Separation",
    summary:
      "Determine conditional independence directly from DAG topology using chains, forks, colliders (explaining away), active/blocked trails, and Markov blankets.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **causal discovery and feature selection for tabular ML**, **d-separation and Markov blankets** identify the *minimal* subset of sensors sufficient to predict a target variable—dropping redundant or leaky features cleanly without hurting accuracy.`,
    formulas_markdown: String.raw`### Three Canonical Triples & d-Separation

Given observed evidence set $\mathbf{Z}$, an undirected trail between $A$ and $C$ is **BLOCKED** if *any* triple along the trail is blocked:

| Triple Type | Structure | Unobserved Middle ($B \notin \mathbf{Z}$) | Observed Middle ($B \in \mathbf{Z}$) |
| --- | --- | --- | --- |
| **Causal Chain** | $A \to B \to C$ | **Active** (dependent) | **Blocked** (independent) |
| **Common Cause (Fork)** | $A \leftarrow B \to C$ | **Active** (dependent) | **Blocked** (independent) |
| **Collider (V-Structure)** | $A \to B \leftarrow C$ | **Blocked** (independent) | **Active!** (or if descendant of $B$ observed!) |

- **Markov Blanket $\text{MB}(X)$:** $\text{Parents}(X) \cup \text{Children}(X) \cup \text{Co-Parents}(X)$`,
    content_markdown: String.raw`## Reading Conditional Independence Directly From the Graph

Bayesian Networks guarantee far more independence statements than those written in individual CPTs. **d-separation** (*directional separation*) is a purely graphical test proving whether $X \perp Y \mid \mathbf{Z}$ holds across *all* parameter assignments $\Theta$!

## The Counter-Intuitive Collider: "Explaining Away"

Chains ($A \to B \to C$) and forks ($A \leftarrow B \to C$) behave intuitively: observing the middle variable $B$ **blocks** information flow between $A$ and $C$.

**Colliders ($A \to B \leftarrow C$) flip that rule upside down!**
- Example: **Burglary ($B$) $\to$ Alarm ($A$) $\leftarrow$ Earthquake ($E$)**.
- **Before hearing the alarm** ($A$ unobserved): Burglary and Earthquake are **independent**! Learning an earthquake hit across town says nothing about burglars.
- **After hearing the alarm** ($A = T$ observed): Suddenly $B$ and $E$ become **conditionally dependent**! If the news confirms an earthquake just shook the house, the probability of a burglary drops sharply because the earthquake **explains away** the alarm!
- The same activation happens if *any descendant* of $A$ (such as ${B}JohnCalls = T${B}) is observed!

## Markov Blanket

A node $X$'s **Markov Blanket** $\text{MB}(X)$ is the minimal shield isolating $X$ from the entire rest of the network:
$$P\big(X \mid V \setminus \{X\}\big) = P\big(X \mid \text{MB}(X)\big).$$
It consists of exactly **three sets**:
1. $X$'s **parents**.
2. $X$'s **children**.
3. $X$'s children's **other parents** (co-parents — needed because observing a child activates collider links to co-parents!).

## Step-by-Step Worked d-Separation Exercises

Use the Burglary–Earthquake–Alarm–John–Mary network (${B}B -> A <- E${B}, ${B}A -> J${B}, ${B}A -> M${B}):

1. **Is $J \perp M \mid A$?**
   - Only trail: $J \leftarrow A \to M$ (a **fork**). Middle node $A$ is **observed** $\implies$ **BLOCKED** $\implies$ **TRUE (independent)!**
2. **Is $J \perp M \mid \emptyset$?**
   - Fork $J \leftarrow A \to M$ with $A$ *unobserved* $\implies$ **ACTIVE** $\implies$ **FALSE (dependent)!**
3. **Is $B \perp E \mid \emptyset$?**
   - Collider $B \to A \leftarrow E$ with $A$ and all descendants ($J, M$) *unobserved* $\implies$ **BLOCKED** $\implies$ **TRUE (independent)!**
4. **Is $B \perp E \mid J$?**
   - Collider $B \to A \leftarrow E$ has **descendant $J$ observed!** $\implies$ **ACTIVE** $\implies$ **FALSE (dependent — explaining away)!**
5. **What is $\text{MB}(B)$?**
   - Parents: $\emptyset$. Children: $\{A\}$. Co-parents of $A$: $\{E\}$. Total: **$\{A, E\}$**!

## Practice Problems & Solutions

1. **Problem:** Find $\text{MB}(A)$ in the Alarm network.
   - **Solution:** Parents $\{B, E\}$, children $\{J, M\}$, co-parents $\emptyset \implies \mathbf{\{B, E, J, M\}}$.
2. **Problem:** In $A \to B \to C \leftarrow D$, with evidence $\mathbf{Z} = \{C\}$, is $A \perp D \mid C$?
   - **Solution:** No! Triple $(A, B, C)$ is active ($B$ unobserved); triple $(B, C, D)$ is a collider with $C$ observed (active!). All triples active $\implies$ trail is **ACTIVE (dependent)**.

## Common Pitfalls & Key Takeaways

- **Forgetting Co-Parents in Markov Blankets:** Leaving out co-parents breaks conditional independence because of collider activation!
- **Key Takeaway:** Always inspect *every* undirected trail between $X$ and $Y$; $X$ and $Y$ are d-separated only when **every single trail** contains at least one blocked triple.`,
  },
  {
    code: "13.3",
    slug: "ai-13-3-exact-inference-variable-elimination",
    title: "Exact Inference: Enumeration & Variable Elimination",
    summary:
      "Replace redundant exponential enumeration sums with factor multiplication and summing out via Variable Elimination, analyzing elimination ordering and treewidth.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **genomic pedigree linkage analysis and turbo/LDPC wireless error-correcting decoders**, exact **Variable Elimination (and belief propagation)** turns intractable sums over hundreds of variables into tractable factor updates exploiting sparse graph treewidth.`,
    formulas_markdown: String.raw`### Factor Operations in Variable Elimination

- **Enumeration Formula:** $\mathbf{P}(X \mid \mathbf{e}) = \alpha \sum_{\mathbf{y}} \prod_{i=1}^n P(X_i \mid \text{Parents}(X_i))$
- **Pointwise Product of Factors:** $(f_1 \times f_2)(A, B, C) = f_1(A, B)\,f_2(B, C)$
- **Summing Out Variable $V$:** $\left(\sum_V f\right)(A) = \sum_{v \in D_V} f(A, V = v)$
- **Complexity:** Exponential in the **size of the largest intermediate factor** (governed by elimination order / **induced treewidth** $w$).`,
    content_markdown: String.raw`## Why Enumeration Repeats Exponential Work

Compute $\mathbf{P}(B \mid j, m)$ on the Alarm network by naive **Enumeration**:
$$\mathbf{P}(B \mid j, m) = \alpha \sum_e \sum_a \mathbf{P}(B)\,P(e)\,P(a \mid B, e)\,P(j \mid a)\,P(m \mid a).$$
Pulling terms outside sums irrelevant to them already saves work:
$$= \alpha\,\mathbf{P}(B) \sum_e P(e) \sum_a P(a \mid B, e)\,P(j \mid a)\,P(m \mid a).$$
Naive tree recursion **recomputes** the inner sum $P(j \mid a) P(m \mid a)$ repeatedly across every $(B, E)$ combination! **Variable Elimination (VE)** evaluates each sub-expression **once**, caching intermediate tables called **factors**.

## Variable Elimination Algorithm (Pseudocode)

${F}text
function VARIABLE-ELIMINATION(query_X, evidence_e, bn):
  factors <- [ make_factor(cpt, evidence_e) for cpt in bn.cpts ]
  for each hidden var Y in elimination_order(bn):
    relevant <- [ f for f in factors if Y in scope(f) ]
    other    <- [ f for f in factors if Y not in scope(f) ]
    prod     <- pointwise_product(relevant)
    summed   <- sum_out(Y, prod)
    factors  <- other + [ summed ]
  final_factor <- pointwise_product(factors)
  return normalize(final_factor)
${F}

## Complete Worked Numerical Variable Elimination Trace (4-Node Chain)

Network: **Rain ($R$) $\to$ Traffic ($T$) $\to$ Late ($L$) $\to$ Missed ($M$)** (all binary).
- $P(R=T) = 0.2$
- $P(T=T \mid R)$: $T \to 0.8$, $F \to 0.1$
- $P(L=T \mid T)$: $T \to 0.7$, $F \to 0.2$
- $P(M=T \mid L)$: $T \to 0.5$, $F \to 0.1$

**Query:** Compute $P(R \mid M = T)$ by eliminating **$L$**, then **$T$**!

1. **Restrict evidence $M = T$:**
   - $f_1(R) = [0.2, 0.8]$ (${B}T, F${B})
   - $f_2(R, T)$: ${B}(T,T):0.8, (T,F):0.2, (F,T):0.1, (F,F):0.9${B}
   - $f_3(T, L)$: ${B}(T,T):0.7, (T,F):0.3, (F,T):0.2, (F,F):0.8${B}
   - $f_4(L) = P(M=T \mid L) = [0.5, 0.1]$ (${B}L=T, L=F${B})
2. **Eliminate $L$:** multiply $f_3(T, L) \times f_4(L)$ and sum out $L$:
   - $f_5(T=T) = 0.7(0.5) + 0.3(0.1) = 0.35 + 0.03 = \mathbf{0.38}$
   - $f_5(T=F) = 0.2(0.5) + 0.8(0.1) = 0.10 + 0.08 = \mathbf{0.18}$
3. **Eliminate $T$:** multiply $f_2(R, T) \times f_5(T)$ and sum out $T$:
   - $f_6(R=T) = 0.8(0.38) + 0.2(0.18) = 0.304 + 0.036 = \mathbf{0.340}$
   - $f_6(R=F) = 0.1(0.38) + 0.9(0.18) = 0.038 + 0.162 = \mathbf{0.200}$
4. **Multiply remaining $f_1(R) \times f_6(R)$ and normalize:**
   - $R=T$: $0.2 \times 0.340 = \mathbf{0.068}$
   - $R=F$: $0.8 \times 0.200 = \mathbf{0.160}$
   - Sum $= 0.228 \implies P(R=T \mid M=T) = 0.068 / 0.228 = \mathbf{0.298}$ ($29.8\%$)!

Notice the largest factor created had size **just 4 entries**—exact linear scaling on any chain length $n$!

## Elimination Ordering & Hardness

Exact inference in general polytrees is **polynomial**, yet in multiply-connected DAGs it is **#P-hard**. A poor ordering creates massive factors spanning many variables; greedy **min-fill / min-degree** ordering keeps intermediate factors tiny.

## Practice Problems & Solutions

1. **Problem:** Before eliminating hidden variables in VE, what should you always do to CPTs mentioning observed evidence variables?
   - **Solution:** Clamp evidence values immediately (shrinking factor dimensions before multiplying anything!).
2. **Problem:** In the 4-node chain above, what is the largest factor size created if you eliminate $T$ first, then $L$?
   - **Solution:** Eliminating $T$ joins $(R,T)$ and $(T,L)$ into a factor over $(R, L)$ (size 4) — still small here, though on high-degree hub nodes eliminating the hub first causes massive factor blow-up!

## Common Pitfalls & Key Takeaways

- **Normalizing Early Inside Intermediate Factors:** Never normalize prematurely *before* finishing all pointwise products—keep unnormalized factors and normalize **once at the very end**! (Or scale constants carefully only if preventing underflow.)
- **Key Takeaway:** Variable Elimination turns nested duplicate sums into crisp linear-algebraic factor contractions controlled by smart elimination ordering.`,
  },
  {
    code: "13.4",
    slug: "ai-13-4-approximate-inference-sampling-mcmc",
    title: "Approximate Inference: Rejection, Likelihood Weighting & Gibbs Sampling",
    summary:
      "Estimate posterior queries on dense Bayesian networks using Prior Sampling, Rejection Sampling, Likelihood Weighting, and Markov chain Gibbs Sampling with worked weight updates.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **epidemiological forecasting, large Bayesian deep-learning calibration, and high-treewidth diagnostic networks**, exact Variable Elimination hits out-of-memory limits—making **Likelihood Weighting and MCMC (Gibbs Sampling)** essential workhorse inference engines.`,
    formulas_markdown: String.raw`### Importance Weights & Gibbs Transition

- **Likelihood Weighting (clamping evidence variables $e_i$):**
$$w(\mathbf{x}) = \prod_{e_i \in \mathbf{e}} P\big(e_i \mid \text{Parents}(E_i)\big)$$
  - Posterior estimate: $\widehat{P}(X = x \mid \mathbf{e}) = \dfrac{\sum_{\mathbf{x}: X=x} w(\mathbf{x})}{\sum_{\mathbf{x}} w(\mathbf{x})}$
- **Gibbs Sampling Conditional Resampling:**
$$P\big(X_i \mid \mathbf{x}_{-i}\big) = \alpha\,P\big(X_i \mid \text{Parents}(X_i)\big) \prod_{Y_j \in \text{Children}(X_i)} P\big(y_j \mid \text{Parents}(Y_j)\big)$$`,
    content_markdown: String.raw`## Why Approximate Inference Matters

When a network's treewidth reaches $w = 40$, even optimal Variable Elimination creates factors with $2^{40}$ entries. **Monte Carlo sampling** draws random full assignments proportional to the distribution and estimates queries by empirical frequency—trading exactness for anytime memory safety.

## Comparing the Four Sampling Algorithms

| Algorithm | Handles Evidence? | Wastes Samples? | Exact in Limit $N \to \infty$? | Major Limitation |
| --- | --- | --- | --- | --- |
| **Prior (Direct) Sampling** | No | No | Yes (joint) | Cannot answer rare $P(X \mid e)$ efficiently |
| **Rejection Sampling** | Yes (discard mismatch) | **Severe** ($1 - P(e)$ lost!) | Yes | Collapses when $P(e) = 0.001$ ($99.9\%$ thrown away!) |
| **Likelihood Weighting** | Yes (clamp + weight $w$) | Zero discarded | Yes | Variance grows if evidence sits at *leaves* far below roots |
| **Gibbs Sampling (MCMC)** | Yes (clamp + resample) | Zero discarded | Yes (after burn-in) | Correlated consecutive samples, slow mixing on near-deterministic CPTs |

## Worked Numerical Trace: Likelihood Weighting

Use the 3-node Sprinkler network: ${B}Cloudy (C) -> Sprinkler (S)${B}, ${B}Cloudy (C) -> Rain (R)${B}, ${B}S, R -> WetGrass (W)${B}.
- $P(C=T) = 0.5$
- $P(S=T \mid C)$: $T \to 0.1, F \to 0.5$
- $P(R=T \mid C)$: $T \to 0.8, F \to 0.2$
- $P(W=T \mid S, R)$: $(T,T) \to 0.99$, $(T,F) \to 0.90$, $(F,T) \to 0.90$, $(F,F) \to 0.00$.

**Query:** Estimate $P(R=T \mid S=T, W=T)$ (**clamp evidence $S=T, W=T$**, start weight $w = 1.0$).

- **Sample 1:** Sample $C \sim P(C) \to C=T$.
  - $S$ is **evidence ($T$)**: multiply weight $w \leftarrow 1.0 \times P(S=T \mid C=T) = 0.10$.
  - Sample $R \sim P(R \mid C=T) \to R=T$.
  - $W$ is **evidence ($T$)**: multiply weight $w \leftarrow 0.10 \times P(W=T \mid S=T, R=T) = 0.10 \times 0.99 = \mathbf{0.099}$. *(Counted toward $R=T$!)*
- **Sample 2:** Sample $C \to C=F$.
  - $S=T$: $w \leftarrow 1.0 \times 0.50 = 0.50$.
  - Sample $R \sim P(R \mid C=F) \to R=F$.
  - $W=T$: $w \leftarrow 0.50 \times P(W=T \mid S=T, R=F) = 0.50 \times 0.90 = \mathbf{0.450}$. *(Counted toward $R=F$!)*
- **Sample 3:** Sample $C \to C=F$.
  - $S=T$: $w \leftarrow 0.50$. Sample $R \to R=T$.
  - $W=T$: $w \leftarrow 0.50 \times 0.99 = \mathbf{0.495}$. *(Counted toward $R=T$!)*

**Estimate from just 3 weighted samples:**
- Weight sum for $R=T$: $0.099 + 0.495 = 0.594$
- Weight sum for $R=F$: $0.450$
- $\widehat{P}(R=T \mid S=T, W=T) = \frac{0.594}{0.594 + 0.450} = \mathbf{0.569}$!

## Gibbs Sampling (MCMC)

Fix all evidence variables permanently. Initialize all non-evidence variables arbitrarily, then cycle repeatedly through each non-evidence node $X_i$, resampling $X_i$ from its **Markov Blanket conditional** $P(X_i \mid \text{MB}(X_i))$! After discarding initial **burn-in** iterations, the Markov chain reaches stationary distribution $P(\mathbf{X} \setminus \mathbf{E} \mid \mathbf{e})$—propagating *downstream* leaf evidence backward cleanly unlike Likelihood Weighting!

## Practice Problems & Solutions

1. **Problem:** Why must we multiply sample counts by *weight $w$* rather than counting every Likelihood-Weighted sample equally as $+1$?
   - **Solution:** Because sampling ignored evidence constraints at clamped nodes, raw frequencies reflect $P(\text{non-evidence} \mid \text{root})$ instead of the true joint; multiplying by $w = \prod P(e_i \mid \text{parents})$ corrects the exact importance ratio!
2. **Problem:** What happens to Rejection Sampling if $P(\mathbf{e}) = 0.0001$ and you draw $N = 10{,}000$ samples?
   - **Solution:** Only $\approx 1$ sample survives on average—huge estimation variance!

## Common Pitfalls & Key Takeaways

- **Forgetting Burn-In / Thinning in MCMC:** Early Gibbs samples remember arbitrary bad starting states; discard burn-in iterations before tallying histograms.
- **Key Takeaway:** Likelihood Weighting crushes Rejection Sampling on rare root/mid evidence; Gibbs Sampling propagates downstream leaf evidence effectively across deep dense graphs.`,
  },

  // ========================= MODULE 14 =========================
  {
    code: "14.1",
    slug: "ai-14-1-stationary-markov-chains",
    title: "Stationary Markov Chains & Transition Models",
    summary:
      "Formulate discrete-time Markov chains, transition matrices, stationary distributions, sensor Markov assumptions, and the four temporal inference queries.",
    estimated_minutes: 23,
    real_life_example: String.raw`In **speech recognition, server load forecasting, web click-stream modeling, and robot localization**, **stationary Markov chains** capture temporal persistence compactly using fixed transition rules rather than tracking ever-growing historical sequences.`,
    formulas_markdown: String.raw`### Markov Assumptions & Stationary Distribution

- **First-Order Transition Markov Assumption:**
$$P(X_t \mid X_{0:t-1}) = P(X_t \mid X_{t-1})$$
- **Sensor Markov Assumption:**
$$P(E_t \mid X_{0:t}, E_{0:t-1}) = P(E_t \mid X_t)$$
- **Stationary Distribution ($\pi$):**
$$\pi\,\mathbf{T} = \pi, \qquad \sum_i \pi_i = 1 \qquad (\text{rows of } \mathbf{T} \text{ sum to } 1)$$`,
    content_markdown: String.raw`## Modeling Sequential Worlds Without Exploding History

A **temporal process** evolves across discrete steps $t = 0, 1, 2, \dots$ with latent state $X_t$ and noisy observation $E_t$. Conditioning directly on the *entire past* $P(X_t \mid X_0, \dots, X_{t-1})$ requires an exponentially growing table!

Two independence assumptions make dynamic reasoning tractable:
1. **First-Order Markov Property:** The present state $X_{t-1}$ summarizes everything relevant from the past ($P(X_t \mid X_{0:t-1}) = P(X_t \mid X_{t-1})$).
2. **Stationarity (Time-Homogeneity):** Transition matrix $\mathbf{T}_{ij} = P(X_t = j \mid X_{t-1} = i)$ stays identical at every step $t$.

## Four Core Temporal Inference Tasks

| Task | Probability Query | Real-World Use Case |
| --- | --- | --- |
| **Filtering (State Estimation)** | $P(X_t \mid e_{1:t})$ | Online robot localization right now |
| **Prediction** | $P(X_{t+k} \mid e_{1:t}),\; k > 0$ | Weather forecast 3 days ahead |
| **Smoothing (Hindsight)** | $P(X_k \mid e_{1:t}),\; 0 \le k < t$ | Offline replay refining past vehicle path |
| **Most Likely Explanation** | $\arg\max_{x_{1:t}} P(x_{1:t} \mid e_{1:t})$ | Speech-to-text word sequence (Viterbi) |

## Complete Worked Numerical Example: Weather Markov Chain

States: ${B}Sunny (S)${B}, ${B}Rainy (R)${B}. Transition matrix $\mathbf{T}$:
$$\mathbf{T} = \begin{bmatrix} P(S \mid S) & P(R \mid S) \\ P(S \mid R) & P(R \mid R) \end{bmatrix} = \begin{bmatrix} 0.8 & 0.2 \\ 0.4 & 0.6 \end{bmatrix}$$

1. **Two-Step Prediction** given today is Sunny ($\mathbf{p}_0 = [1, 0]$):
   - $\mathbf{p}_1 = \mathbf{p}_0 \mathbf{T} = [0.8, 0.2]$.
   - $\mathbf{p}_2 = \mathbf{p}_1 \mathbf{T} = [0.8(0.8) + 0.2(0.4),\; 0.8(0.2) + 0.2(0.6)] = \mathbf{[0.72,\; 0.28]}$.
2. **Exact Stationary Distribution $\pi = [\pi_S, \pi_R]$:**
   Solve $\pi_S = 0.8\pi_S + 0.4\pi_R$ with $\pi_S + \pi_R = 1$:
   $$0.2\pi_S = 0.4\pi_R \implies \pi_S = 2\pi_R \implies 3\pi_R = 1 \implies \mathbf{\pi = \left[\frac{2}{3},\; \frac{1}{3}\right]}.$$
   Verify: $[2/3, 1/3]\mathbf{T} = [1.6/3 + 0.4/3,\; 0.4/3 + 0.6/3] = [2/3, 1/3]$!
   No matter whether day $0$ was Sunny or Rainy, far-future predictions converge smoothly to $[66.7\%\text{ Sunny},\; 33.3\%\text{ Rainy}]$!

## Practice Problems & Solutions

1. **Problem:** How can you represent a **second-order** Markov chain (depending on $X_{t-1}$ and $X_{t-2}$) using first-order tools?
   - **Solution:** Augment the state tuple to $Y_t = (X_t, X_{t-1})$! Now $Y_t$ depends strictly on $Y_{t-1}$ (first-order Markov!).
2. **Problem:** What happens to a prediction distribution $P(X_{t+k} \mid e_{1:t})$ as horizon $k \to \infty$ for an ergodic (irreducible, aperiodic) Markov chain?
   - **Solution:** All memory of $e_{1:t}$ washes out and the distribution converges identically to the stationary distribution $\pi$!

## Common Pitfalls & Key Takeaways

- **Transposing $\mathbf{T}$ Silently:** Confirm whether rows sum to $1$ ($\mathbf{p}\mathbf{T}$) or columns sum to $1$ ($\mathbf{T}\mathbf{p}$) before multiplying!
- **Key Takeaway:** Markov chains compress unbounded histories into fixed-size transition matrices; the next step adds hidden states and noisy observations.`,
  },
  {
    code: "14.2",
    slug: "ai-14-2-hmm-filtering-prediction-smoothing",
    title: "Hidden Markov Models: Forward, Backward & Smoothing",
    summary:
      "Formalize Hidden Markov Models (S, O, T, E, pi) and trace the recursive Forward filtering and Forward-Backward smoothing equations step by step.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **bioinformatics (gene sequence tagging), indoor Wi-Fi localization, and wearable activity recognition**, **HMM Forward-Backward smoothing** fuses *both* past and future noisy sensor readings to reconstruct hidden states accurately.`,
    formulas_markdown: String.raw`### HMM Matrix Equations (Binary / $S$-State)

- **HMM Tuple:** $\lambda = \langle S, O, \mathbf{T}, \mathbf{E}, \pi \rangle$
  - $\mathbf{O}_t = \text{diag}\big(P(e_t \mid X_t = 1), \dots, P(e_t \mid X_t = S)\big)$
- **Forward Filtering Recursion:**
$$\mathbf{f}_{1:t+1} = \alpha\,\mathbf{O}_{t+1}\,\mathbf{T}^\top\,\mathbf{f}_{1:t}$$
- **Backward Recursion (initialized $\mathbf{b}_{t+1:t} = \mathbf{1}$):**
$$\mathbf{b}_{k+1:t} = \mathbf{T}\,\mathbf{O}_{k+1}\,\mathbf{b}_{k+2:t}$$
- **Smoothing Combination:**
$$\mathbf{P}(X_k \mid e_{1:t}) = \alpha\,\big(\mathbf{f}_{1:k} \odot \mathbf{b}_{k+1:t}\big)$$`,
    content_markdown: String.raw`## Separating Latent Reality From Noisy Sensors

In a **Hidden Markov Model (HMM)**, the true state $X_t$ is **unobservable**; we see only noisy emission evidence $E_t$ drawn from emission matrix $P(E_t \mid X_t)$.

Remarkably, recursive **Forward Filtering** computes exact online belief states in **$O(S^2)$ time and $O(S)$ space per timestep**—never touching history older than $t - 1$!

## Complete Worked 2-Day Rain & Umbrella Numerical Trace

Model parameters:
- Prior: $P(R_0) = \langle 0.50,\; 0.50 \rangle$ (${B}Rain=T, Rain=F${B}).
- Transition: $P(R_t=T \mid R_{t-1}=T) = 0.7$, $P(R_t=T \mid R_{t-1}=F) = 0.3$.
- Sensor (Umbrella $U_t$): $P(U_t=T \mid R_t=T) = 0.9$, $P(U_t=T \mid R_t=F) = 0.2$.

**Observations:** Day 1 Umbrella = **True**, Day 2 Umbrella = **True**.

### Forward Filtering Pass ($\mathbf{f}_{1:t}$)

- **Day 1 ($U_1 = T$):**
  1. Predict: $\langle 0.7(0.5)+0.3(0.5),\; 0.3(0.5)+0.7(0.5) \rangle = \langle 0.500,\; 0.500 \rangle$.
  2. Sensor update: $\langle 0.9(0.500),\; 0.2(0.500) \rangle = \langle 0.450,\; 0.100 \rangle$.
  3. Normalize (sum $= 0.550$): **$\mathbf{f}_{1:1} = \langle 0.818,\; 0.182 \rangle$**.
- **Day 2 ($U_2 = T$):**
  1. Predict: $\langle 0.7(0.818)+0.3(0.182),\; 0.3(0.818)+0.7(0.182) \rangle = \langle 0.627,\; 0.373 \rangle$.
  2. Sensor update: $\langle 0.9(0.627),\; 0.2(0.373) \rangle = \langle 0.564,\; 0.0746 \rangle$.
  3. Normalize (sum $= 0.6386$): **$\mathbf{f}_{1:2} = \langle 0.883,\; 0.117 \rangle$**.

### Backward Smoothing Pass ($\mathbf{P}(R_1 \mid u_{1:2})$)

Initialize $\mathbf{b}_{3:2} = \langle 1.0,\; 1.0 \rangle$. Compute $\mathbf{b}_{2:2}$ (evidence $U_2 = T$ conditioned on $R_1$):
- $b_{2:2}(R_1=T) = P(U_2|R_2=T)P(R_2=T|R_1=T)(1) + P(U_2|R_2=F)P(R_2=F|R_1=T)(1) = 0.9(0.7) + 0.2(0.3) = \mathbf{0.690}$.
- $b_{2:2}(R_1=F) = 0.9(0.3) + 0.2(0.7) = 0.270 + 0.140 = \mathbf{0.410}$.

Combine pointwise ($\mathbf{f}_{1:1} \odot \mathbf{b}_{2:2}$):
- $R_1 = T$: $0.818 \times 0.690 = \mathbf{0.5644}$
- $R_1 = F$: $0.182 \times 0.410 = \mathbf{0.0746}$
- Normalize (sum $= 0.6390$): **$\mathbf{P}(R_1 \mid u_{1:2}) = \langle 0.883,\; 0.117 \rangle$**!

Seeing the umbrella *again* on Day 2 retroactively raised Day 1's rain probability from **$81.8\%$ up to $88.3\%$**!

## Complexity of Forward-Backward Smoothing

Computing smoothed posteriors for *every* timestep $k = 1..t$ takes **$O(S^2 t)$ time and $O(St)$ space**—vastly superior to running backward passes independently from scratch ($O(S^2 t^2)$).

## Practice Problems & Solutions

1. **Problem:** What happens to the belief state at step $t = 3$ if the Day 3 umbrella observation is *missing*?
   - **Solution:** Simply skip the sensor update (set $\mathbf{O}_3 = \mathbf{I}$ identity matrix): $\mathbf{f}_{1:3} = \mathbf{T}^\top \mathbf{f}_{1:2}$ (pure prediction step!).
2. **Problem:** Why must long sequences normalize $\mathbf{f}_{1:t}$ at every step?
   - **Solution:** Multiplying hundreds of probabilities $< 1$ without scaling underflows double precision straight to ${B}0.0${B}!

## Common Pitfalls & Key Takeaways

- **Forgetting to Store Intermediate $\mathbf{f}_{1:k}$ Vectors:** Smoothing requires combining forward messages with backward messages at matching indices $k$.
- **Key Takeaway:** Forward filtering tracks the present online in constant memory; Forward-Backward refines historical estimates using hindsight evidence.`,
  },
  {
    code: "14.3",
    slug: "ai-14-3-viterbi-most-likely-sequence",
    title: "Most Likely Sequence Decoding via the Viterbi Algorithm",
    summary:
      "Recover the globally most probable hidden state trajectory using dynamic programming backpointers and log-space arithmetic, contrasting Viterbi against pointwise smoothing.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **voice-to-text phoneme decoding, DNA exon/intron gene annotation, and part-of-speech tagging**, **Viterbi decoding** guarantees the single most coherent valid path across thousands of noisy observations in linear sequence time $O(S^2 t)$.`,
    formulas_markdown: String.raw`### Viterbi Dynamic Programming Recurrence

- **Max-Product Recurrence:**
$$m_{1:t+1}(x_{t+1}) = P(e_{t+1} \mid x_{t+1}) \max_{x_t} \Big[\, P(x_{t+1} \mid x_t)\,m_{1:t}(x_t) \,\Big]$$
- **Backpointer:** $\psi_{t+1}(x_{t+1}) = \arg\max_{x_t} \big[ P(x_{t+1} \mid x_t)\,m_{1:t}(x_t) \big]$
- **Numerically Stable Log-Space Form:**
$$\ell_{1:t+1}(x_{t+1}) = \ln P(e_{t+1} \mid x_{t+1}) + \max_{x_t} \Big[\, \ln P(x_{t+1} \mid x_t) + \ell_{1:t}(x_t) \,\Big]$$`,
    content_markdown: String.raw`## Why Per-Step Smoothing != Most Likely Sequence

A subtle trap trips beginners: picking $\arg\max_x P(X_k = x \mid e_{1:t})$ independently at every timestep $k$ can produce a **physically impossible path** (e.g., jumping from State A to State C when transition $P(C \mid A) = 0$!).

**Viterbi Decoding** replaces the Forward algorithm's **sum** ($\sum_{x_t}$) with a **max** ($\max_{x_t}$) and saves **backpointers** $\psi_t(x_t)$—guaranteeing the single highest-probability *joint* trajectory $\arg\max_{x_{1:t}} P(x_{1:t} \mid e_{1:t})$!

## Viterbi Algorithm (Log-Space Pseudocode)

${F}text
function VITERBI(obs, states, pi, T, E):
  // Initialize t = 0
  V[0][s] <- log(pi[s]) + log(E[s][obs[0]]) for s in states
  back[0][s] <- null
  // Dynamic programming forward trellis
  for t <- 1 to len(obs) - 1:
    for s in states:
      best_prev, best_score <- argmax_{p in states} (V[t-1][p] + log(T[p][s]))
      V[t][s]    <- best_score + log(E[s][obs[t]])
      back[t][s] <- best_prev
  // Backtrack from best final state
  cur <- argmax_{s in states} V[len(obs)-1][s]
  path <- [cur]
  for t <- len(obs) - 1 down to 1:
    cur <- back[t][cur]
    path.prepend(cur)
  return path
${F}

Time complexity: **$O(S^2 \cdot |obs|)$**; Space complexity: **$O(S \cdot |obs|)$** for backpointers.

## Complete Worked Viterbi Trellis Trace

Same Rain/Umbrella HMM:
- $P(R_1=T) = 0.5$, $P(R_1=F) = 0.5$ (after step 0 transition)
- $T$: ${B}T->T: 0.7${B}, ${B}T->F: 0.3${B}, ${B}F->T: 0.3${B}, ${B}F->F: 0.7${B}
- $E$: ${B}T->U: 0.9${B}, ${B}T->noU: 0.1${B}, ${B}F->U: 0.2${B}, ${B}F->noU: 0.8${B}

**Observation Sequence:** ${B}[U=True, U=True, U=False]${B}.

| Step | State | Candidate Paths (Transition $\times$ Prev) | Winning $m$ ($\times$ Emission) | Backpointer $\psi$ |
| --- | --- | --- | --- | --- |
| **t=1 ($U=T$)** | ${B}Rain=T${B} | init $0.5 \times 0.9$ | **$0.4500$** | ${B}START${B} |
| **t=1 ($U=T$)** | ${B}Rain=F${B} | init $0.5 \times 0.2$ | **$0.1000$** | ${B}START${B} |
| **t=2 ($U=T$)** | ${B}Rain=T${B} | $\max(0.45\cdot 0.7=\mathbf{0.315},\; 0.10\cdot 0.3=0.030) \times 0.9$ | **$0.2835$** | ${B}T${B} |
| **t=2 ($U=T$)** | ${B}Rain=F${B} | $\max(0.45\cdot 0.3=\mathbf{0.135},\; 0.10\cdot 0.7=0.070) \times 0.2$ | **$0.0270$** | ${B}T${B} |
| **t=3 ($U=F$)** | ${B}Rain=T${B} | $\max(0.2835\cdot 0.7=\mathbf{0.1985},\; 0.0270\cdot 0.3=0.0081) \times 0.1$ | **$0.01985$** | ${B}T${B} |
| **t=3 ($U=F$)** | ${B}Rain=F${B} | $\max(0.2835\cdot 0.3=\mathbf{0.0851},\; 0.0270\cdot 0.7=0.0189) \times 0.8$ | **$0.06804$** | ${B}T${B} |

**Backtrack from highest $t=3$ winner (${B}Rain=F${B}, $0.06804 > 0.01985$):**
- $t=3$: **${B}F${B}** $\xleftarrow{\psi}$ $t=2$: **${B}T${B}** $\xleftarrow{\psi}$ $t=1$: **${B}T${B}**!
- **Most Likely Sequence:** **${B}[Rain, Rain, Dry]${B}**!

Notice the astonishing log-space equivalent: replacing $\max$ + $\times$ with $\max$ + $+$ works cleanly for sequences of length $t = 100{,}000$ with zero underflow!

## Practice Problems & Solutions

1. **Problem:** Why can Viterbi *ignore* dividing by the normalization constant $\alpha$ at each timestep?
   - **Solution:** Multiplying all entries at step $t$ by the same positive scalar $\alpha$ preserves $\arg\max$ strictly!
2. **Problem:** What is the asymptotic speedup of Viterbi over brute-force enumeration of all state sequences of length $T$ over $S$ states?
   - **Solution:** From exponential **$O(S^T)$** down to polynomial **$O(S^2 T)$**!

## Common Pitfalls & Key Takeaways

- **Summing Instead of Taking Max:** Mixing Forward sums into Viterbi computes marginal probabilities rather than the single best trajectory.
- **Key Takeaway:** Always run Viterbi in **log-probability space** and store backpointers cleanly when decoding long discrete streams.`,
  },
  {
    code: "14.4",
    slug: "ai-14-4-continuous-state-1d-kalman-filter",
    title: "Continuous-State Estimation, Kalman Filters & Particle Filters",
    summary:
      "Track continuous noisy trajectories using linear-Gaussian predict-update equations, Kalman gain, EKF linearization, and nonlinear Particle Filters.",
    estimated_minutes: 24,
    real_life_example: String.raw`In **rocket guidance, GPS+IMU smartphone fusion, drone altitude hold, and autonomous radar tracking**, **Kalman Filters** fuse noisy position measurements with physics-based motion predictions thousands of times per second in closed form.`,
    formulas_markdown: String.raw`### Linear-Gaussian State Space & Kalman Equations

**System Model:** $\mathbf{x}_t = \mathbf{F}\mathbf{x}_{t-1} + \mathbf{B}\mathbf{u}_t + \mathbf{w}_t \;(\mathbf{w}_t \sim \mathcal{N}(0, \mathbf{Q})), \quad \mathbf{z}_t = \mathbf{H}\mathbf{x}_t + \mathbf{v}_t \;(\mathbf{v}_t \sim \mathcal{N}(0, \mathbf{R}))$

**Predict Step:**
$$\hat{\mathbf{x}}_{t|t-1} = \mathbf{F}\hat{\mathbf{x}}_{t-1|t-1} + \mathbf{B}\mathbf{u}_t, \qquad \Sigma_{t|t-1} = \mathbf{F}\Sigma_{t-1|t-1}\mathbf{F}^\top + \mathbf{Q}$$

**Update Step (Innovation & Kalman Gain):**
$$\mathbf{K}_t = \Sigma_{t|t-1}\mathbf{H}^\top\big(\mathbf{H}\Sigma_{t|t-1}\mathbf{H}^\top + \mathbf{R}\big)^{-1}$$
$$\hat{\mathbf{x}}_{t|t} = \hat{\mathbf{x}}_{t|t-1} + \mathbf{K}_t(\mathbf{z}_t - \mathbf{H}\hat{\mathbf{x}}_{t|t-1}), \qquad \Sigma_{t|t} = (\mathbf{I} - \mathbf{K}_t\mathbf{H})\Sigma_{t|t-1}$$`,
    content_markdown: String.raw`## Exact Continuous Filtering With Gaussians

Discretizing 3D drone position, velocity, and attitude into grid cells blows up HMM state count $|S|$ immediately. **Kalman Filters** handle continuous vectors $\mathbf{x}_t \in \mathbb{R}^n$ *exactly* whenever dynamics and sensor models are **linear with additive Gaussian noise**—because linear transforms and products of Gaussians stay Gaussian forever!

The **Kalman Gain** $K_t \in [0, 1]$ (in 1D with $H = 1$) acts as an optimal adaptive blend weight between **physics prediction** and **noisy measurement**:
- If sensor noise **$R \to 0$** (ultra-accurate sensor): $K_t \to 1 \implies$ trust the fresh measurement completely!
- If sensor noise **$R \to \infty$** (broken/noisy sensor): $K_t \to 0 \implies$ trust the physics model prediction completely!

## Complete Worked 1D Numerical Kalman Cycle

Track a cart moving right at constant displacement $u_1 = +2.0$ m per step ($F = 1, H = 1$):
- Initial belief: $\hat{x}_{0|0} = 10.0$ m, prior variance $\sigma_{0|0}^2 = 4.0\text{ m}^2$.
- Motion process noise variance: $Q = 1.0\text{ m}^2$.
- Sensor measurement noise variance: $R = 2.0\text{ m}^2$.
- Fresh noisy sensor reading: $z_1 = \mathbf{13.0}\text{ m}$.

**1. Predict Step (Motion adds uncertainty!):**
$$\hat{x}_{1|0} = 10.0 + 2.0 = \mathbf{12.0\text{ m}}, \qquad \sigma_{1|0}^2 = 4.0 + 1.0 = \mathbf{5.0\text{ m}^2}$$

**2. Update Step (Measurement shrinks uncertainty!):**
- **Kalman Gain:**
  $$K_1 = \frac{\sigma_{1|0}^2}{\sigma_{1|0}^2 + R} = \frac{5.0}{5.0 + 2.0} = \frac{5}{7} \approx \mathbf{0.7143}$$
- **Innovation (Surprise):** $y_1 = z_1 - \hat{x}_{1|0} = 13.0 - 12.0 = \mathbf{+1.0\text{ m}}$.
- **Posterior Mean:**
  $$\hat{x}_{1|1} = 12.0 + 0.7143(+1.0) = \mathbf{12.714\text{ m}}$$
- **Posterior Variance:**
  $$\sigma_{1|1}^2 = (1 - 0.7143)(5.0) = \mathbf{1.429\text{ m}^2}$$

Notice the posterior variance **$1.429$** is strictly **smaller than *both* the predicted variance ($5.0$) AND the sensor variance ($2.0$)** — combining two noisy sources always beats relying on either alone!

## Beyond Linear-Gaussian: EKF & Particle Filters

| Filter | Nonlinear Dynamics? | Multimodal Beliefs? | Core Mechanism |
| --- | --- | --- | --- |
| **Standard Kalman** | No | No (single Gaussian) | Exact matrix predict-update |
| **Extended Kalman (EKF)** | Yes (smooth) | No | First-order Jacobian linearization |
| **Particle Filter (SMC)** | Yes (arbitrary) | **Yes!** (multi-hypothesis) | Weighted sample cloud + resampling |

A **Particle Filter** propagates $M$ weighted state samples ("particles"): predict each through nonlinear physics, weight each by sensor likelihood $P(z_t \mid x_t^{(i)})$, and **resample** proportionally to weights—tracking ambiguous robot locations ("two identical hallways!") effortlessly.

## Practice Problems & Solutions

1. **Problem:** In a 1D Kalman update with $\sigma_{1|0}^2 = 2.0$ and $R = 2.0$ (equal trust!), what are $K_1$ and posterior variance $\sigma_{1|1}^2$?
   - **Solution:** $K_1 = 2 / (2 + 2) = \mathbf{0.50}$ (exact midpoint average!), and $\sigma_{1|1}^2 = (1 - 0.5)(2.0) = \mathbf{1.0}$ (uncertainty halved!).
2. **Problem:** Why can an EKF diverge catastrophically if a robot faces two identical rooms?
   - **Solution:** Gaussians remain strictly **unimodal** (one peak)—averaging Room A and Room B places the robot inside the solid wall between them!

## Common Pitfalls & Key Takeaways

- **Setting $Q = 0$ (Overconfident Model):** If process noise is zero, variance collapses to zero and $K_t \to 0$, causing the filter to ignore real sensor shifts permanently!
- **Key Takeaway:** Kalman Filters deliver optimal closed-form linear-Gaussian tracking; use EKF for mildly nonlinear physics and Particle Filters for multimodal global localization.`,
  },
];

// ---------------------------------------------------------------------------
// 3 Full Hands-On Labs (M12 - M14)
// ---------------------------------------------------------------------------

const LABS_PART4 = [
  {
    moduleNumber: 12,
    slug: "lab-ai-m12-bayes-rule-posterior-lab",
    title: "Bayes' Rule, Naive Bayes & Laplace Smoothing Lab",
    lab_type: "cli_terminal",
    instructions_markdown: String.raw`## Lab 12: Naive Bayes Classifier (Multinomial & Gaussian) + Bayes Posterior Audit

Build a Python **Multinomial Naive Bayes** text classifier with **Laplace smoothing ($k$)** and **log-probabilities** (and a Gaussian variant for tabular continuous features). Evaluate confusion matrix, precision, recall, F1, and sensitivity to $k \in \{0.1, 1.0, 5.0\}$. Then audit the low-prevalence Bayes screening update inside the interactive console below.

### Reference Multinomial Naive Bayes Skeleton (Python)
${F}python
import math
from collections import Counter

class MultinomialNB:
    def __init__(self, k=1.0):
        self.k = k
    def fit(self, docs, labels):
        self.vocab = {w for d in docs for w in d}
        self.priors, self.cond = {}, {}
        for c in set(labels):
            c_docs = [d for d, y in zip(docs, labels) if y == c]
            counts = Counter(w for d in c_docs for w in d)
            total = sum(counts.values())
            self.priors[c] = math.log(len(c_docs) / len(docs))
            self.cond[c] = (counts, total)
    def predict(self, doc):
        V = len(self.vocab)
        return max(self.priors, key=lambda c: self.priors[c] + sum(
            math.log((self.cond[c][0][w] + self.k) / (self.cond[c][1] + self.k * V))
            for w in doc if w in self.vocab
        ))
${F}`,
    config: {
      device: "linux",
      console_name: "Bayesian Posterior Calculator",
      prompt_prefix: "agent@bayes-lab:~$",
      privileged_prefix: "agent@bayes-lab:#",
      suggested_commands: [
        "help",
        "show priors",
        "compute posterior",
        "show sequential",
        "clear",
      ],
      objectives: [
        {
          id: "priors",
          command_match: "show priors",
          label: "Inspect prevalence, sensitivity, and false-positive rate",
        },
        {
          id: "post",
          command_match: "compute posterior",
          label: "Normalize P(Disease | Positive)",
        },
        {
          id: "seq",
          command_match: "show sequential",
          label: "Observe posterior after a second independent positive test",
        },
      ],
      command_responses: {
        "show priors":
          "P(D) = 0.01 (1%)\nP(Pos | D) = 0.90\nP(Pos | not D) = 0.09",
        "compute posterior":
          "Numerator   = 0.90 * 0.01 = 0.009\nDenominator = 0.009 + (0.09 * 0.99) = 0.009 + 0.0891 = 0.0981\nP(D | Pos)  = 0.009 / 0.0981 = 0.0917 (approx 9%)",
        "show sequential":
          "Updated prior P(D) = 0.0917 | Second independent Pos:\n0.90*0.0917 / (0.90*0.0917 + 0.09*0.9083) = 0.502 (50.2%)",
      },
      flag_instruction:
        "Submit ORION{BAYES_<WHOLE_PERCENT>PCT} using the rounded posterior percentage from the first positive test.",
    },
    flag_plaintext: "ORION{BAYES_9PCT}",
  },
  {
    moduleNumber: 13,
    slug: "lab-ai-m13-bayesian-networks-dsep-quiz",
    title: "Bayesian Networks, Variable Elimination & Sampling Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 13: Variable Elimination vs. Likelihood Weighting & Gibbs Sampling (Python)

Implement exact **Variable Elimination** alongside **Likelihood Weighting** and **Gibbs Sampling** on a 5-node diagnostic Bayesian Network (e.g., Burglary-Earthquake-Alarm). Measure L1 posterior estimation error across sample budgets $N \in \{10^2, 10^3, 10^4, 10^5\}$, then complete the verification check below (80% pass).

### Reference Likelihood Weighting Skeleton (Python)
${F}python
def likelihood_weight(topo_nodes, evidence, cpt_sample, cpt_prob):
    sample, w = {}, 1.0
    for node in topo_nodes:
        if node in evidence:
            val = evidence[node]
            sample[node] = val
            w *= cpt_prob(node, val, sample)
        else:
            sample[node] = cpt_sample(node, sample)
    return sample, w
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim13q1",
          topic: "Collider",
          question:
            "In a collider A -> C <- B (explaining away), when are A and B conditionally dependent?",
          options: [
            "When C or any descendant of C is observed",
            "Only when C is completely unobserved",
            "Never under any evidence",
          ],
          correctIndex: 0,
          explanation:
            "Observing a shared effect or its descendant activates the path between independent causes.",
        },
        {
          id: "aim13q2",
          topic: "Markov Blanket",
          question:
            "Which nodes make up a variable X's Markov blanket inside a Bayesian network?",
          options: [
            "Parents, children, and children's other parents (co-parents)",
            "Only root nodes with zero parents",
            "Every leaf node across the DAG",
          ],
          correctIndex: 0,
          explanation:
            "Conditioned on parents, children, and co-parents, X is independent of all other nodes.",
        },
        {
          id: "aim13q3",
          topic: "Likelihood Weighting",
          question:
            "How does Likelihood Weighting improve on Rejection Sampling under rare evidence?",
          options: [
            "It clamps evidence nodes and weights each sample by P(e_i | parents) instead of discarding samples",
            "It deletes all CPT tables",
            "It ignores prior distributions",
          ],
          correctIndex: 0,
          explanation:
            "Zero samples are discarded, preventing collapse when P(evidence) is very small.",
        },
        {
          id: "aim13q4",
          topic: "Variable Elimination",
          question: "What determines the worst-case runtime of Variable Elimination?",
          options: [
            "Size of the largest intermediate factor (driven by elimination order / treewidth)",
            "Alphabetical length of variable names",
            "Total number of queries stored in memory",
          ],
          correctIndex: 0,
          explanation:
            "Smart elimination ordering minimizes intermediate factor scope and induced treewidth.",
        },
        {
          id: "aim13q5",
          topic: "Parameter Count",
          question:
            "How many independent parameters describe a binary DAG node with 4 binary parents?",
          options: ["16 parameters (2^4)", "4 parameters", "32 parameters"],
          correctIndex: 0,
          explanation:
            "Each of the 2^4 = 16 parent assignments stores one P(X=T | parents) value.",
        },
      ],
    },
    flag_plaintext: null,
  },
  {
    moduleNumber: 14,
    slug: "lab-ai-m14-hmm-viterbi-kalman-quiz",
    title: "HMM Forward/Viterbi & 1D Kalman Filter Tracking Lab",
    lab_type: "quiz",
    instructions_markdown: String.raw`## Lab 14: Discrete HMM Decoding & Continuous 1D/2D Kalman Tracking (Python)

Implement (a) **Forward Filtering + Log-Space Viterbi Decoding** for a discrete HMM (noisy corridor robot or weather-umbrella sequence) and (b) a **1D/2D Kalman Filter** tracking a moving target under Gaussian measurement noise, comparing raw-sensor RMSE vs. Kalman-filtered RMSE. Then complete the verification check below (80% pass).

### Reference 1D Kalman Step (Python)
${F}python
def kalman_1d_step(x, var, u, z, Q=1.0, R=2.0):
    x_pred = x + u
    var_pred = var + Q
    K = var_pred / (var_pred + R)
    x_new = x_pred + K * (z - x_pred)
    var_new = (1.0 - K) * var_pred
    return x_new, var_new, K
${F}`,
    config: {
      passing_score: 80,
      questions_count: 5,
      questions: [
        {
          id: "aim14q1",
          topic: "Viterbi",
          question:
            "What distinguishes Viterbi decoding from per-step HMM smoothing?",
          options: [
            "Viterbi finds the single globally most likely joint hidden state sequence",
            "Viterbi ignores observation emissions completely",
            "Viterbi applies only to continuous Gaussian velocities",
          ],
          correctIndex: 0,
          explanation:
            "Pointwise smoothing maximizes individual marginals; Viterbi maximizes the joint trajectory.",
        },
        {
          id: "aim14q2",
          topic: "Kalman Gain",
          question:
            "In a 1D Kalman filter, what happens when sensor noise variance R is tiny relative to predicted variance?",
          options: [
            "Kalman gain K approaches 1, trusting the fresh measurement heavily",
            "Kalman gain K approaches 0, ignoring the sensor",
            "Posterior variance explodes to infinity",
          ],
          correctIndex: 0,
          explanation:
            "K = var_pred / (var_pred + R) approaches 1 as R -> 0.",
        },
        {
          id: "aim14q3",
          topic: "Markov Property",
          question: "What does a first-order stationary Markov assumption state?",
          options: [
            "The next state depends only on the current state via fixed transition probabilities over time",
            "Transitions depend equally on every step since t = 0",
            "Observations must be noiseless",
          ],
          correctIndex: 0,
          explanation:
            "Conditioned on X_t, X_{t+1} is independent of earlier history with time-invariant T.",
        },
        {
          id: "aim14q4",
          topic: "Smoothing",
          question:
            "Which query matches Forward-Backward smoothing at past step k < t?",
          options: ["P(X_k | e_{1:t})", "P(X_{t+k} | e_{1:t})", "P(e_t | X_t)"],
          correctIndex: 0,
          explanation:
            "Smoothing uses both past and future observations up to t to refine belief at earlier step k.",
        },
        {
          id: "aim14q5",
          topic: "Numerical Stability",
          question:
            "Why is Viterbi implemented in log-probability space on long observation streams?",
          options: [
            "Adding log probabilities prevents IEEE-754 floating-point underflow to zero",
            "Log space reduces time complexity from O(S^2 T) to O(1)",
            "Log space removes the need for backpointers",
          ],
          correctIndex: 0,
          explanation:
            "Multiplying thousands of small probabilities underflows float64; summing logs remains accurate.",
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

  if (SUB_MODULES.length !== 12) {
    throw new Error(`Expected 12 sub-modules (12.1-14.4), found ${SUB_MODULES.length}.`);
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

  if (LABS_PART4.length !== 3) {
    throw new Error(`Expected 3 labs (M12-M14), found ${LABS_PART4.length}.`);
  }

  for (const lab of LABS_PART4) {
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
  console.log("\n=== AI Phase 5 Sub-Modules (12.1-14.4) ===");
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
      `\nDRY RUN PASSED: ${SUB_MODULES.length} sub-modules, ${MODULE_OVERVIEWS.length} overviews, ${LABS_PART4.length} labs. Clean-language check: 0 forbidden tokens, 0 emojis.`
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
    .in("module_number", [12, 13, 14]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 12-14 for artificial-intelligence.");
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

  console.log("\n=== AI Phase 5 Labs (M12-M14) ===");
  for (const lab of LABS_PART4) {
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
