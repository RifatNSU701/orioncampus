import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 1 Content Seeder (Modules 1-3, Sub-Modules 1.1-3.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part1.mjs
 *   cd web && node scripts/seed-physics-part1.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const COURSE_SLUG = "elementary-physics";
const MIN_CONTENT_CHARS = 2200;

const FORBIDDEN_PATTERNS = [
  { label: "HSC", regex: /\bhsc\b/i },
  { label: "NCTB", regex: /\bnctb\b/i },
  { label: "Class 11", regex: /\bclass\s*11\b/i },
  { label: "Class 12", regex: /\bclass\s*12\b/i },
  { label: "First Paper", regex: /first\s+paper/i },
  { label: "Second Paper", regex: /second\s+paper/i },
  { label: "Board Exam", regex: /board\s+exam/i },
  { label: "Shahjahan", regex: /\bshahjahan\b/i },
  { label: "Tapan", regex: /\btapan\b/i },
  { label: "CSE", regex: /\bcse\b/i },
  { label: "EWU", regex: /\bewu\b/i },
  { label: "Midterm", regex: /\bmidterm\b/i },
  { label: "Viva", regex: /\bviva\b/i },
];

const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}\u{FE0F}]/u;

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

// ---------------------------------------------------------------------------
// Module Chapter Overviews (M01 - M03)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 1,
    overviewSlug: "ep-m01-overview",
    title: "Physical World and Measurement",
    summary:
      "Build precision in scientific reasoning, SI units, dimensional checks, measuring instruments, and error analysis across four structured lessons (1.1-1.4).",
    content_markdown: String.raw`## Chapter Overview: Physical World and Measurement

Every quantitative discovery in physics begins with a careful measurement. Before you can predict the path of a satellite or design an efficient engine, you must speak the common language of science: reproducible hypotheses, standardized units, trustworthy instruments, and honest uncertainty estimates.

### How the Four Sub-Modules Connect

1. **1.1 Scope of Physics, Scientific Method, Laws, Postulates & Theories** establishes how physicists ask questions, test predictions against experiments, and organize reliable knowledge into postulates, laws, and explanatory theories.
2. **1.2 Fundamental & Derived Quantities, SI Units and Dimensional Analysis** defines the seven base SI dimensions and shows how checking dimensions catches algebraic errors before you ever substitute a single number.
3. **1.3 Measurement Instruments: Vernier Calipers, Screw Gauge & Spherometer** moves into the laboratory to show how clever mechanical scales resolve tenths and hundredths of a millimeter while compensating for zero errors.
4. **1.4 Errors in Measurement, Accuracy, Precision & Significant Figures** teaches you to quantify experimental doubt, propagate uncertainties through formulas, and report final answers with disciplined significant figures.

### Study Strategy

Treat this chapter as a lifelong toolkit rather than memorized definitions. Every later module—from vectors and dynamics to electromagnetism and nuclear physics—relies on clean SI unit conversion, dimensional consistency, and realistic significant-figure rounding.`,
    key_takeaways: [
      "Physics links repeatable observation with testable mathematical models.",
      "Every valid physical equation must remain dimensionally homogeneous on both sides.",
      "Precision instruments like Vernier calipers and screw gauges always require zero-error correction.",
      "Reporting a measured quantity without uncertainty and proper significant figures hides its reliability.",
    ],
  },
  {
    moduleNumber: 2,
    overviewSlug: "ep-m02-overview",
    title: "Vectors",
    summary:
      "Master vector geometry, component resolution, dot and cross products, and introductory vector calculus operators across four structured lessons (2.1-2.4).",
    content_markdown: String.raw`## Chapter Overview: Vectors

Direction matters just as much as size in the physical world. Pushing a door sideways produces no rotation; aiming a boat straight across a fast river lands you far downstream. Vectors give physics a crisp geometric and algebraic language to track magnitude and direction together.

### How the Four Sub-Modules Connect

1. **2.1 Scalar & Vector Quantities, Representation and Types of Vectors** separates quantities described purely by a number from those requiring direction, introducing unit vectors, equal vectors, and null vectors.
2. **2.2 Vector Addition, Subtraction, Parallelogram Law & Resolution** shows how to combine and subtract directed quantities graphically and analytically, including resolving any vector into perpendicular $x$ and $y$ components.
3. **2.3 Cartesian Unit Vectors, Dot Product & Cross Product** translates arrows into clean $\hat{i}, \hat{j}, \hat{k}$ algebra so you can calculate work (dot product) and torque (cross product) in three dimensions effortlessly.
4. **2.4 Vector Calculus: Differentiation, Integration, Gradient, Divergence & Curl** prepares you for continuous motion and field theories by differentiating vector paths and introducing spatial field operators.

### Study Strategy

Always sketch a coordinate axis and vector arrows before writing equations. Almost every sign mistake in mechanics and electromagnetism disappears once your positive axes and angles are drawn clearly.`,
    key_takeaways: [
      "Vector addition obeys the triangle and parallelogram laws, not ordinary scalar addition.",
      "Perpendicular component resolution turns tricky 2D geometry into independent 1D algebra.",
      "The dot product produces a scalar (such as work), whereas the cross product produces a perpendicular vector (such as torque).",
      "Gradient, divergence, and curl describe how scalar and vector fields change across space.",
    ],
  },
  {
    moduleNumber: 3,
    overviewSlug: "ep-m03-overview",
    title: "Dynamics",
    summary:
      "Analyze motion using reference frames, motion graphs, uniformly accelerated kinematics, free fall, projectile trajectories, and circular motion (3.1-3.4).",
    content_markdown: String.raw`## Chapter Overview: Dynamics

Motion defines the visible universe—from a sprinter accelerating off the blocks to a communication satellite sweeping a continuous arc above the equator. Kinematics describes *how* objects move in space and time using clear mathematical relations and graphs.

### How the Four Sub-Modules Connect

1. **3.1 Reference Frames, Displacement, Velocity, Acceleration & Motion Graphs** clarifies why all motion is relative and teaches you to read velocity as the slope of a position-time graph and displacement as the area under a velocity-time graph.
2. **3.2 Equations of Uniformly Accelerated Motion & Free-Falling Bodies** derives the standard constant-acceleration equations and applies them directly to braking distances and vertical motion under gravity.
3. **3.3 Projectile Motion: Trajectory, Time of Flight, Maximum Height & Range** combines independent horizontal and vertical motions to predict parabolic trajectories, hang times, peak altitudes, and landing ranges.
4. **3.4 Uniform Circular Motion, Angular Kinematics & Centripetal Acceleration** moves along curved paths where constant speed still requires continuous inward acceleration toward the center of curvature.

### Study Strategy

Separate dimensions rigorously: time $t$ is the single scalar bridge shared by horizontal and vertical motions. Pick one clear sign convention (for example, upward positive) and keep it consistent across every term in an equation.`,
    key_takeaways: [
      "Displacement and velocity depend on the chosen reference frame and sign convention.",
      "Slope and area of motion graphs instantly link position, velocity, and acceleration.",
      "In projectile motion without air resistance, horizontal velocity stays constant while vertical velocity changes by $-g$ each second.",
      "An object moving at steady speed around a circle constantly accelerates inward with magnitude $v^2 / r$.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Complete Sub-Modules (1.1 through 3.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // =========================================================================
  // MODULE 1: Physical World and Measurement
  // =========================================================================
  {
    code: "1.1",
    slug: "ep-1-1-scope-of-physics",
    title: "Scope of Physics, Scientific Method, Laws, Postulates & Theories",
    summary:
      "See how physics investigates matter, energy, and natural patterns using observation, hypotheses, postulates, laws, and testable theories.",
    estimated_minutes: 20,
    real_life_example:
      "Global Positioning System (GPS) satellites combine orbital mechanics with atomic clocks tuned to parts-per-billion precision; without testing relativistic time corrections experimentally against satellite signals, smartphone map positions would drift by more than 10 kilometers every single day.",
    formulas_markdown: String.raw`- **Order of Magnitude**: Express $N = m \times 10^n$ with $1 \le m < 10$ (if $m \ge \sqrt{10} \approx 3.16$, round order to $10^{n+1}$).
- **Direct Proportionality Scaling**: If $y \propto x^p$, then $\dfrac{y_2}{y_1} = \left(\dfrac{x_2}{x_1}\right)^p$.
- **Speed-Distance-Time Check**: $v = \dfrac{d}{t} \implies t = \dfrac{d}{v}$.
- **Pendulum Scaling Hypothesis**: $T \propto \sqrt{L} \implies \dfrac{T_2}{T_1} = \sqrt{\dfrac{L_2}{L_1}}$.`,
    content_markdown: String.raw`## Why It Matters

Physics is the study of matter, energy, space, time, and the fundamental rules connecting them. Whether you examine how a smartphone touchscreen detects a finger, how a solar panel turns sunlight into current, or how a star stabilizes against gravity, the same core habits of inquiry apply. Rather than accepting explanations on authority, physics demands predictions that any independent laboratory can test and verify.

## Core Concepts: Branches and Scale of Physics

Modern physics operates across an astonishing range of sizes and speeds:

- **Classical Mechanics**: Explains everyday objects moving much slower than light—vehicles, bridges, fluids, and planetary orbits.
- **Thermodynamics & Statistical Physics**: Describes heat, temperature, pressure, entropy, and energy conversion inside engines and atmospheres.
- **Electromagnetism & Optics**: Governs electricity, magnetism, wireless waves, lenses, and lasers.
- **Quantum & Nuclear Physics**: Applies at atomic and subatomic scales where energy and charge appear in discrete packets.
- **Relativity & Astrophysics**: Governs extreme speeds near the speed of light and massive cosmic systems such as black holes and expanding galaxies.

## The Scientific Method in Practice

Physicists follow a disciplined feedback cycle rather than a rigid checklist:

1. **Observation**: Notice a repeatable pattern or discrepancy in nature.
2. **Question & Hypothesis**: Propose a clear, falsifiable explanation—one that could actually be proven wrong by an experiment.
3. **Controlled Experiment**: Vary one factor while holding others steady, collecting calibrated measurements with known uncertainties.
4. **Analysis & Model Building**: Compare measurements with mathematical predictions using graphs, ratios, and scaling checks.
5. **Revision or Publication**: If data disagrees, refine or discard the hypothesis; if independent groups reproduce the result, confidence grows.

### Laws, Postulates, and Theories

These three words have precise scientific meanings that differ sharply from everyday conversation:

| Term | Scientific Meaning | Example |
| :--- | :--- | :--- |
| **Postulate (Axiom)** | A foundational statement accepted as a starting assumption because its consequences consistently match experiment | The speed of light in vacuum is the same for all inertial observers |
| **Physical Law** | A concise mathematical statement describing *what* happens under specified conditions | Newton's second law: $\vec{F}_{\text{net}} = m\vec{a}$ |
| **Scientific Theory** | A broad, thoroughly tested framework explaining *why* many observations and laws fit together | Kinetic theory of gases, connecting temperature to molecular motion |

Notice that a theory does **not** become a law after more evidence. Laws describe patterns; theories explain the underlying mechanism behind those patterns.

## Scaling and Order-of-Magnitude Reasoning

Before computing to five decimals, skilled physicists estimate orders of magnitude—powers of ten—to catch impossible numbers instantly.

If a quantity obeys a power-law hypothesis $y = k x^p$, the unknown constant $k$ cancels when taking ratios:

$$\frac{y_2}{y_1} = \left(\frac{x_2}{x_1}\right)^p$$

This scaling technique lets engineers predict how a bridge, pendulum, or antenna responds before building a full-scale prototype.

## Real-Life Scientific Context

Global Positioning System (GPS) satellites combine orbital mechanics with atomic clocks tuned to parts-per-billion precision. Engineers treated relativistic time shifts not as abstract philosophy, but as a testable hypothesis: atomic clocks flying aboard satellites actually run about $38\text{ }\mu\text{s}$ faster per day relative to ground clocks. Without confirming and correcting that tiny shift, navigation apps would drift by over $10\text{ km}$ daily.

## Worked Numerical Problems

### Worked Example 1: Order-of-Magnitude Travel Time for Light

**Problem:** Earth's mean circumference is approximately $4.0 \times 10^7\text{ m}$. Estimate how long a light pulse takes to travel once around Earth along a hypothetical curved fiber path at speed $c = 3.0 \times 10^8\text{ m/s}$, and how many laps it completes in $1.0\text{ s}$.

**Given:** $d = 4.0 \times 10^7\text{ m}$, $v = 3.0 \times 10^8\text{ m/s}$.

**Formula:** $t = \dfrac{d}{v}$ and $N = \dfrac{1.0\text{ s}}{t}$.

**Calculation:**

$$t = \frac{4.0 \times 10^7\text{ m}}{3.0 \times 10^8\text{ m/s}} = 0.133\text{ s}$$

$$N = \frac{1.0\text{ s}}{0.133\text{ s}} \approx 7.5\text{ laps}$$

**Final Answer:** One full lap takes **$0.13\text{ s}$** (order of magnitude $10^{-1}\text{ s}$), or roughly **$7.5\text{ laps per second}$**.

### Worked Example 2: Testing a Scaling Hypothesis with a Pendulum

**Problem:** A student observes that a simple pendulum of length $L_1 = 1.00\text{ m}$ has period $T_1 = 2.00\text{ s}$. Testing the hypothesis $T \propto \sqrt{L}$, predict the period $T_2$ when the length is increased to $L_2 = 2.25\text{ m}$.

**Given:** $L_1 = 1.00\text{ m}$, $T_1 = 2.00\text{ s}$, $L_2 = 2.25\text{ m}$.

**Formula:** $\dfrac{T_2}{T_1} = \sqrt{\dfrac{L_2}{L_1}}$.

**Calculation:**

$$T_2 = 2.00\text{ s} \times \sqrt{\frac{2.25\text{ m}}{1.00\text{ m}}} = 2.00\text{ s} \times 1.50 = 3.00\text{ s}$$

**Final Answer:** The hypothesis predicts **$T_2 = 3.00\text{ s}$**. If careful stopwatch trials give $3.00 \pm 0.03\text{ s}$, the hypothesis passes the test.

## Common Mistakes & Checkpoints

- **Calling a theory a "guess"**: In science, a theory is the highest level of explanatory confidence, backed by converging lines of evidence.
- **Skipping falsifiability**: A claim such as "an invisible force cancels every measurement error" cannot be tested and lies outside empirical science.
- **Blindly memorizing values without scale checks**: Always check whether a result (for example, $300\text{ m/s}$ vs. $30\text{ m/s}$ for a bicycle) makes immediate physical sense.`,
  },
  {
    code: "1.2",
    slug: "ep-1-2-si-units-dimensional-analysis",
    title: "Fundamental & Derived Quantities, SI Units and Dimensional Analysis",
    summary:
      "Distinguish base and derived quantities, work fluently with SI units, and verify equation consistency through dimensional analysis.",
    estimated_minutes: 20,
    real_life_example:
      "In 1999, NASA lost the Mars Climate Orbiter because one engineering team reported thruster impulse in pound-seconds while the navigation software expected metric newton-seconds—a single unit mismatch costing hundreds of millions of dollars.",
    formulas_markdown: String.raw`- **Seven Base SI Dimensions**: Length $[L]$ (m), Mass $[M]$ (kg), Time $[T]$ (s), Electric Current $[I]$ (A), Temperature $[\Theta]$ (K), Amount of Substance $[N]$ (mol), Luminous Intensity $[J]$ (cd).
- **Principle of Homogeneity**: Every added, subtracted, or equated term must share identical dimensions.
- **Common Derived Dimensions**:
  - Velocity: $[LT^{-1}]$ ($\text{m/s}$)
  - Acceleration: $[LT^{-2}]$ ($\text{m/s}^2$)
  - Force: $[MLT^{-2}]$ ($\text{N} = \text{kg}\cdot\text{m/s}^2$)
  - Work / Energy: $[ML^2T^{-2}]$ ($\text{J} = \text{N}\cdot\text{m}$)
  - Power: $[ML^2T^{-3}]$ ($\text{W} = \text{J/s}$)
- **Unit Conversion Factor**: $1\text{ km/h} = \dfrac{5}{18}\text{ m/s}$, $1\text{ N} = 10^5\text{ dyn}$, $1\text{ J} = 10^7\text{ erg}$.`,
    content_markdown: String.raw`## Why It Matters

A bare number like "25" carries zero physical meaning. Is it $25\text{ mm}$, $25\text{ m}$, or $25\text{ km}$? Standardized units allow scientists and engineers in Dhaka, Tokyo, and Geneva to share designs without catastrophic translation errors. Dimensional analysis goes even further: it lets you audit formulas, derive power-law relationships, and convert smoothly between unit systems.

## Fundamental vs. Derived Quantities

The International System of Units (SI) builds every measurable quantity from **seven independent fundamental quantities**:

| Fundamental Quantity | SI Unit | Symbol | Dimension |
| :--- | :--- | :--- | :--- |
| Length | meter | m | $[L]$ |
| Mass | kilogram | kg | $[M]$ |
| Time | second | s | $[T]$ |
| Electric Current | ampere | A | $[I]$ |
| Thermodynamic Temperature | kelvin | K | $[\Theta]$ |
| Amount of Substance | mole | mol | $[N]$ |
| Luminous Intensity | candela | cd | $[J]$ |

**Derived quantities** are formed by multiplying or dividing base quantities. For example:

- Velocity $= \dfrac{\text{length}}{\text{time}} \implies [v] = [LT^{-1}]$
- Force $= \text{mass} \times \text{acceleration} \implies [F] = [M][LT^{-2}] = [MLT^{-2}]$
- Pressure $= \dfrac{\text{force}}{\text{area}} \implies [P] = \dfrac{[MLT^{-2}]}{[L^2]} = [ML^{-1}T^{-2}]$

## The Principle of Dimensional Homogeneity

You cannot add $5\text{ meters}$ to $3\text{ seconds}$—only terms with **identical dimensions** can be added, subtracted, or set equal. That rule leads to three major uses of dimensional analysis:

1. **Checking Equation Correctness**: Verify that the LHS and every additive term on the RHS have identical dimensions.
2. **Deriving Formula Structure**: Assume a target variable depends on products of relevant quantities raised to unknown exponents $a, b, c$, equate dimensions on both sides, and solve the linear system.
3. **Converting Between Unit Systems**: Rewrite a physical quantity using $n_1 u_1 = n_2 u_2$, so:

$$n_2 = n_1 \left(\frac{M_1}{M_2}\right)^a \left(\frac{L_1}{L_2}\right)^b \left(\frac{T_1}{T_2}\right)^c$$

### Limitations You Must Remember

- Dimensional analysis cannot determine dimensionless constants (like $\frac{1}{2}$, $\pi$, or $2\pi$).
- It cannot distinguish between two quantities sharing the same dimension (such as **torque** and **energy**, both $[ML^2T^{-2}]$).
- It cannot uniquely derive equations containing sums/differences of multiple terms, trigonometric functions, or exponentials (whose arguments must be dimensionless).

## Real-Life Scientific Context

In 1999, NASA's Mars Climate Orbiter burned up in the Martian atmosphere because ground software generated thruster impulse in imperial pound-seconds while spacecraft navigation software expected metric newton-seconds. Consistent SI units and automated dimensional checks prevent exactly this kind of engineering failure.

## Worked Numerical Problems

### Worked Example 1: Verifying Dimensional Consistency

**Problem:** Check whether the kinematic equation $s = ut + \frac{1}{2}at^2$ is dimensionally consistent.

**Given:** $s$ is displacement ($[L]$), $u$ is initial velocity ($[LT^{-1}]$), $a$ is acceleration ($[LT^{-2}]$), $t$ is time ($[T]$).

**Calculation:**

- LHS: $[s] = [L]$
- First RHS term: $[ut] = [LT^{-1}][T] = [L]$
- Second RHS term: $\left[\frac{1}{2}at^2\right] = [LT^{-2}][T^2] = [L]$ (the pure number $\frac{1}{2}$ is dimensionless).

**Final Answer:** Every term evaluates to **$[L]$**, confirming the equation is **dimensionally consistent**.

### Worked Example 2: Deriving the Period Form of a Simple Pendulum

**Problem:** Assume the period $T$ of a simple pendulum may depend on bob mass $m$, string length $L$, and gravitational acceleration $g$. Use dimensional analysis to find the form of $T$.

**Formula:** $T = k\, m^a L^b g^c$, where $k$ is a dimensionless constant.

**Calculation:**

$$[M^0 L^0 T^1] = [M]^a [L]^b [LT^{-2}]^c = [M]^a [L]^{b+c} [T]^{-2c}$$

Equating exponents on both sides:

- For $[M]$: $a = 0$
- For $[T]$: $-2c = 1 \implies c = -\frac{1}{2}$
- For $[L]$: $b + c = 0 \implies b = +\frac{1}{2}$

**Final Answer:** $T = k \sqrt{\dfrac{L}{g}}$ (independent of mass $m$). Experiments establish $k = 2\pi$.

### Worked Example 3: Converting Force and Speed Units

**Problem:** Convert (a) $72\text{ km/h}$ to $\text{m/s}$, and (b) $1\text{ N}$ (SI) to $\text{dyn}$ (CGS, where mass is in $\text{g}$ and length is in $\text{cm}$).

**Calculation:**

- (a) $72\text{ km/h} = 72 \times \dfrac{1000\text{ m}}{3600\text{ s}} = 72 \times \dfrac{5}{18}\text{ m/s} = 20\text{ m/s}$.
- (b) Force has dimension $[M^1 L^1 T^{-2}]$:

$$n_2 = 1 \left(\frac{1\text{ kg}}{1\text{ g}}\right)^1 \left(\frac{1\text{ m}}{1\text{ cm}}\right)^1 \left(\frac{1\text{ s}}{1\text{ s}}\right)^{-2} = 1 \times 1000 \times 100 \times 1 = 10^5\text{ dyn}$$

**Final Answer:** (a) **$20\text{ m/s}$**, (b) **$1\text{ N} = 10^5\text{ dyn}$**.

## Common Mistakes & Checkpoints

- **Dimensional correctness does not guarantee physical truth**: $s = ut + 5at^2$ is dimensionally consistent yet physically incorrect.
- **Forgetting exponent signs**: When converting $\text{m/s}^2$ to $\text{cm/s}^2$, $[T^{-2}]$ stays unchanged only if both systems use seconds.
- **Using Celsius inside Kelvin formulas**: Always convert temperatures to Kelvin ($K = {}^\circ\text{C} + 273.15$) when a thermodynamic formula uses absolute temperature $[\Theta]$.`,
  },
  {
    code: "1.3",
    slug: "ep-1-3-measurement-instruments",
    title: "Measurement Instruments: Vernier Calipers, Screw Gauge & Spherometer",
    summary:
      "Read least counts, zero errors, and high-precision lengths, diameters, and curvature radii using laboratory measuring instruments.",
    estimated_minutes: 20,
    real_life_example:
      "Automotive machinists and optical lens makers rely on micrometer screw gauges and spherometers accurate to 0.01 mm; engine piston rings and corrective eyeglasses fail immediately if machined outside sub-millimeter tolerances.",
    formulas_markdown: String.raw`- **Vernier Caliper**:
  - Least Count: $\text{LC} = 1\text{ MSD} - 1\text{ VSD} = \dfrac{1\text{ MSD}}{n}$ (where $n$ VSD align with $n-1$ MSD).
  - Apparent Reading: $R = \text{MSR} + (\text{VSC} \times \text{LC})$.
- **Screw Gauge (Micrometer)**:
  - Least Count: $\text{LC} = \dfrac{\text{Pitch}}{\text{Total Circular Scale Divisions}}$.
  - Apparent Reading: $R = \text{PSR} + (\text{CSR} \times \text{LC})$.
- **Zero-Error Correction (both instruments)**: $\text{True Reading} = \text{Apparent Reading} - (\text{Zero Error})$ (keep sign of zero error!).
- **Spherometer Radius of Curvature**: $R = \dfrac{l^2}{6h} + \dfrac{h}{2}$, where $l$ is the mean distance between legs and $h$ is the sagitta height.`,
    content_markdown: String.raw`## Why It Matters

An ordinary wooden ruler resolves marks only down to $1\text{ mm}$. Yet the thickness of a copper wire, the inner wall of a pipe, or the curvature of a camera lens must be known to $0.01\text{ mm}$ or better. Vernier calipers, micrometer screw gauges, and spherometers amplify tiny lengths mechanically so human eyes can read them accurately.

## Core Instruments and How They Work

### 1. Vernier Calipers

A Vernier caliper pairs a fixed **main scale** (typically marked in $1\text{ mm}$ steps) with a sliding **Vernier scale**. Usually $n$ Vernier divisions equal $(n - 1)$ main-scale divisions (commonly $10\text{ VSD} = 9\text{ MSD}$). The smallest difference it can resolve—its **least count (LC)**—is:

$$\text{LC} = 1\text{ MSD} - 1\text{ VSD} = \frac{1\text{ MSD}}{n}$$

To measure a cylinder's diameter or cavity depth:
- Record the **Main Scale Reading (MSR)** immediately to the left of the Vernier zero mark.
- Identify the **Vernier Scale Coincidence (VSC)**—the single Vernier tick lining up sharply with a main-scale tick.
- Compute: $R = \text{MSR} + (\text{VSC} \times \text{LC})$.

### 2. Micrometer Screw Gauge

A screw gauge advances a calibrated screw by one **pitch** (typically $0.5\text{ mm}$ or $1.0\text{ mm}$) per full turn of its circular thimble. Dividing the pitch across $N$ circular divisions (commonly $50$ or $100$) yields:

$$\text{LC} = \frac{\text{Pitch}}{N}$$

For pitch $0.5\text{ mm}$ and $N = 50$, $\text{LC} = 0.01\text{ mm}$. Always tighten using the **ratchet** stop—not the main barrel—so soft wires are not compressed.

### 3. Zero Error & Sign Convention

Before measuring, close the jaws gently and check whether the instrument zeros align:

| Zero Condition | Visual Clue | Sign | Correction Rule |
| :--- | :--- | :--- | :--- |
| No zero error | Both zeros align exactly | $0$ | True $=$ Apparent |
| Positive zero error | Vernier/circular zero reads slightly *ahead* of zero | $+e$ | True $=$ Apparent $-(+e)$ |
| Negative zero error | Vernier/circular zero lies slightly *behind* zero | $-e$ | True $=$ Apparent $-(-e) =$ Apparent $+ e$ |

Memorizing one single formula—**True $=$ Apparent $-$ Zero Error** (with sign)—eliminates confusion.

### 4. Spherometer and Radius of Curvature

A spherometer rests on three equally spaced fixed legs forming an equilateral triangle of side $l$, with a central micrometer screw measuring the height rise (sagitta) $h$ of a curved surface relative to a flat optical plate. By chord geometry of a sphere of radius $R$:

$$\left(\frac{l}{\sqrt{3}}\right)^2 = h(2R - h) \implies \frac{l^2}{3} = 2Rh - h^2 \implies R = \frac{l^2}{6h} + \frac{h}{2}$$

## Real-Life Scientific Context

Precision machinists check steel engine shafts with micrometer screw gauges accurate to $0.01\text{ mm}$, while optical labs test curved telescope mirrors with spherometers before final polishing. Skipping a single zero-error check introduces a systematic offset into every part in the batch.

## Worked Numerical Problems

### Worked Example 1: Vernier Caliper with Positive Zero Error

**Problem:** A Vernier caliper has $1\text{ MSD} = 1\text{ mm}$ and $10\text{ VSD} = 9\text{ MSD}$. When measuring a metal cube, $\text{MSR} = 2.4\text{ cm}$ and the $6\text{th}$ Vernier line coincides. If the instrument has a positive zero error of $+0.02\text{ cm}$, find the true side length.

**Given:** $\text{LC} = 0.1\text{ mm} = 0.01\text{ cm}$, $\text{MSR} = 2.4\text{ cm}$, $\text{VSC} = 6$, $e = +0.02\text{ cm}$.

**Formula:** $R_{\text{true}} = [\text{MSR} + (\text{VSC} \times \text{LC})] - e$.

**Calculation:**

$$R_{\text{app}} = 2.4\text{ cm} + (6 \times 0.01\text{ cm}) = 2.46\text{ cm}$$

$$R_{\text{true}} = 2.46\text{ cm} - (+0.02\text{ cm}) = 2.44\text{ cm}$$

**Final Answer:** The true side length is **$2.44\text{ cm}$**.

### Worked Example 2: Screw Gauge with Negative Zero Error

**Problem:** A screw gauge has pitch $0.5\text{ mm}$ and $50$ circular divisions. For a copper wire, $\text{PSR} = 3.5\text{ mm}$ and $\text{CSR} = 28$. With closed jaws, the zero mark rests $3$ divisions above the reference line (negative zero error of $-0.03\text{ mm}$). Find the wire's true diameter.

**Given:** $\text{LC} = \dfrac{0.5}{50} = 0.01\text{ mm}$, $\text{PSR} = 3.5\text{ mm}$, $\text{CSR} = 28$, $e = -0.03\text{ mm}$.

**Calculation:**

$$d_{\text{app}} = 3.5\text{ mm} + (28 \times 0.01\text{ mm}) = 3.78\text{ mm}$$

$$d_{\text{true}} = 3.78\text{ mm} - (-0.03\text{ mm}) = 3.81\text{ mm}$$

**Final Answer:** The wire's true diameter is **$3.81\text{ mm}$**.

### Worked Example 3: Spherometer Radius of Curvature

**Problem:** A spherometer has average leg spacing $l = 4.0\text{ cm}$. Placed on a convex lens, the central screw rises $h = 0.20\text{ cm}$ above the flat glass plate reading. Calculate the lens surface's radius of curvature $R$.

**Given:** $l = 4.0\text{ cm}$, $h = 0.20\text{ cm}$.

**Formula:** $R = \dfrac{l^2}{6h} + \dfrac{h}{2}$.

**Calculation:**

$$R = \frac{(4.0\text{ cm})^2}{6(0.20\text{ cm})} + \frac{0.20\text{ cm}}{2} = \frac{16.0}{1.20} + 0.10 = 13.33 + 0.10 = 13.43\text{ cm}$$

**Final Answer:** The radius of curvature is **$13.43\text{ cm}$** (approx. $13.4\text{ cm}$).

## Common Mistakes & Checkpoints

- **Mixing cm and mm**: Convert MSR, LC, and zero error into the same unit before adding.
- **Reversing the zero-error sign**: Positive zero error makes the raw reading too large (subtract); negative zero error makes the raw reading too small (add).
- **Ignoring backlash error**: On screw gauges and spherometers, rotate the thimble steadily in one direction while taking readings so thread slack does not shift the scale.`,
  },
  {
    code: "1.4",
    slug: "ep-1-4-errors-accuracy-significant-figures",
    title: "Errors in Measurement, Accuracy, Precision & Significant Figures",
    summary:
      "Separate random and systematic errors, compute percentage uncertainty, distinguish accuracy from precision, and round with significant figures.",
    estimated_minutes: 20,
    real_life_example:
      "Medical dosing pumps and particle-physics detectors must report both a best estimate and an uncertainty band; claiming a drug concentration is 5.0 mg/mL without noting +/- 0.1 mg/mL hides whether the batch stays safely within therapeutic limits.",
    formulas_markdown: String.raw`- **Mean Value**: $\bar{x} = \dfrac{1}{n}\sum_{i=1}^{n} x_i$
- **Mean Absolute Error**: $\Delta\bar{x} = \dfrac{1}{n}\sum_{i=1}^{n} |x_i - \bar{x}|$
- **Relative & Percentage Error**: $\text{Relative} = \dfrac{\Delta\bar{x}}{\bar{x}}$, $\quad \%\text{Error} = \dfrac{\Delta\bar{x}}{\bar{x}} \times 100\%$
- **Maximum Propagated Error Rules**:
  - Sum or Difference ($Q = A \pm B$): $\Delta Q = \Delta A + \Delta B$
  - Product or Quotient ($Q = A \cdot B$ or $A/B$): $\dfrac{\Delta Q}{Q} = \dfrac{\Delta A}{A} + \dfrac{\Delta B}{B}$
  - Power Rule ($Q = A^p B^q / C^r$): $\%\Delta Q = |p|(\%\Delta A) + |q|(\%\Delta B) + |r|(\%\Delta C)$`,
    content_markdown: String.raw`## Why It Matters

Every real measurement—no matter how expensive the instrument—contains some uncertainty. Good science never hides that uncertainty; it measures it, reduces it, and propagates it honestly into final calculated results. Understanding errors also teaches you *not* to write misleading digits produced by a calculator screen.

## Accuracy vs. Precision

These two terms describe different qualities of a dataset:

- **Accuracy**: How close the measured value lies to the accepted **true value**. Systematic errors degrade accuracy.
- **Precision**: How tightly repeated measurements cluster together (and how fine the instrument's least count is). Random errors degrade precision.

Think of an archer aiming at a bullseye: arrows clustered tightly in the top-left corner show **high precision, low accuracy** (a systematic wind or sight bias); arrows scattered widely whose average happens to hit center show **low precision, higher average accuracy**.

## Types of Errors

| Error Category | Typical Cause | How to Reduce |
| :--- | :--- | :--- |
| **Systematic Error** | Zero error, miscalibrated clock, parallax shift, faulty assumption | Calibrate instruments, apply zero-error correction, align eye perpendicular to scale |
| **Random Error** | Slight hand wobble, air drafts, thermal noise, reaction-time jitter | Repeat trials many times and take the arithmetic mean |
| **Gross (Blunder) Error** | Misreading "48" as "84", typing mistakes, loose wire | Cross-check raw sheets and discard only documented blunders |

## Quantifying and Propagating Errors

From repeated readings $x_1, x_2, \dots, x_n$:

$$\bar{x} = \frac{x_1 + x_2 + \dots + x_n}{n}, \qquad \Delta\bar{x} = \frac{|x_1 - \bar{x}| + \dots + |x_n - \bar{x}|}{n}$$

Report the measurement as $\bar{x} \pm \Delta\bar{x}$ (with units). When combining measured quantities into a formula, worst-case errors **always add** because we assume errors can reinforce each other:

- **Addition / Subtraction ($Q = A \pm B$)**: Add *absolute* errors: $\Delta Q = \Delta A + \Delta B$.
- **Multiplication / Division ($Q = AB$ or $A/B$)**: Add *relative* (or percentage) errors.
- **Powers ($Q = k A^p B^q$)**: Multiply each percentage error by the magnitude of its exponent:

$$\%\Delta Q = |p|(\%\Delta A) + |q|(\%\Delta B)$$

Notice that measuring a squared quantity like $T^2$ doubles its percentage uncertainty—so in pendulum experiments, timing $20$ oscillations instead of $1$ drastically improves accuracy.

## Significant Figures Rules

Significant figures communicate which digits are genuinely reliable:

1. All non-zero digits are significant ($4.72 \to 3\text{ sf}$).
2. Zeros trapped between non-zero digits are significant ($50.03 \to 4\text{ sf}$).
3. Leading zeros are **never** significant ($0.0042 \to 2\text{ sf}$).
4. Trailing zeros after a decimal point **are** significant ($2.50 \to 3\text{ sf}$).
5. In **addition/subtraction**, round to the fewest **decimal places**.
6. In **multiplication/division**, round to the fewest **significant figures**.

## Real-Life Scientific Context

In clinical laboratories and aerospace manufacturing, specifications state both value and tolerance—for example, a blood analyzer reporting $5.0 \pm 0.1\text{ mmol/L}$. Propagating uncertainty tells doctors whether a slight change reflects a real biological trend or mere instrument scatter.

## Worked Numerical Problems

### Worked Example 1: Mean, Absolute Error, and Percentage Error

**Problem:** Five stopwatch measurements of a pendulum's period are $2.02\text{ s}$, $1.98\text{ s}$, $2.00\text{ s}$, $2.04\text{ s}$, and $1.96\text{ s}$. Calculate the mean period, mean absolute error, and percentage error.

**Calculation:**

$$\bar{T} = \frac{2.02 + 1.98 + 2.00 + 2.04 + 1.96}{5} = \frac{10.00}{5} = 2.00\text{ s}$$

Absolute deviations: $|0.02|, |-0.02|, |0.00|, |0.04|, |-0.04|$.

$$\Delta\bar{T} = \frac{0.02 + 0.02 + 0.00 + 0.04 + 0.04}{5} = \frac{0.12}{5} = 0.024\text{ s}$$

$$\%\text{Error} = \frac{0.024}{2.00} \times 100\% = 1.2\%$$

**Final Answer:** **$T = 2.00 \pm 0.02\text{ s}$** (rounded cleanly), with percentage error **$1.2\%$**.

### Worked Example 2: Propagating Error in Gravitational Acceleration

**Problem:** Using $g = \dfrac{4\pi^2 L}{T^2}$, a student measures $L$ with $1.0\%$ uncertainty and $T$ with $1.5\%$ uncertainty. What is the maximum percentage error in $g$?

**Formula:** $\%\Delta g = \%\Delta L + 2(\%\Delta T)$ (since $4\pi^2$ is exact and $T$ appears squared in the denominator).

**Calculation:**

$$\%\Delta g = 1.0\% + 2(1.5\%) = 1.0\% + 3.0\% = 4.0\%$$

**Final Answer:** Maximum percentage error in $g$ is **$4.0\%$**.

### Worked Example 3: Significant Figures in Density

**Problem:** A metal sample has mass $m = 25.4\text{ g}$ and measured volume $V = 3.2\text{ cm}^3$. Compute its density $\rho = m/V$ to the correct number of significant figures.

**Calculation:**

$$\rho = \frac{25.4\text{ g}}{3.2\text{ cm}^3} = 7.9375\text{ g/cm}^3$$

$25.4$ has $3$ significant figures and $3.2$ has $2$ significant figures. For division, keep the smaller count ($2\text{ sf}$).

**Final Answer:** **$\rho = 7.9\text{ g/cm}^3$**.

## Common Mistakes & Checkpoints

- **Subtracting errors for $A - B$ or $A / B$**: Worst-case uncertainties **always add**, whether the formula multiplies, divides, adds, or subtracts.
- **Rounding too early in multi-step math**: Keep extra guard digits during intermediate steps and round only the final result.
- **Averaging away systematic error**: Taking 1,000 readings with a ruler missing its first millimeter still produces readings off by $1\text{ mm}$.`,
  },

  // =========================================================================
  // MODULE 2: Vectors
  // =========================================================================
  {
    code: "2.1",
    slug: "ep-2-1-scalar-vector-types",
    title: "Scalar & Vector Quantities, Representation and Types of Vectors",
    summary:
      "Classify physical quantities by magnitude and direction, draw geometric vectors, and recognize null, unit, equal, and collinear vectors.",
    estimated_minutes: 20,
    real_life_example:
      "Commercial pilots never rely solely on airspeed (a scalar); flight computers track wind velocity and aircraft heading as vectors so ground velocity guides the plane precisely onto the destination runway.",
    formulas_markdown: String.raw`- **Magnitude of a 2D Vector**: $|\vec{A}| = \sqrt{A_x^2 + A_y^2}$
- **Unit Vector Along $\vec{A}$**: $\hat{a} = \dfrac{\vec{A}}{|\vec{A}|}$ (magnitude strictly equals $1$, dimensionless).
- **Direction Angle (2D first quadrant)**: $\theta = \tan^{-1}\!\left(\dfrac{A_y}{A_x}\right)$.
- **Opposite Vector**: $-\vec{A}$ has equal magnitude and angle shifted by $180^\circ$.`,
    content_markdown: String.raw`## Why It Matters

Saying "a car moved at $60\text{ km/h}$" leaves out where it went. Saying "a storm moved at $60\text{ km/h}$ toward the northeast" gives coastal communities actionable information. Physics distinguishes **scalars** (magnitude only) from **vectors** (magnitude, direction, and vector addition rules) so every push, velocity, and field carries complete spatial meaning.

## Scalars vs. Vectors

| Property | Scalar Quantity | Vector Quantity |
| :--- | :--- | :--- |
| Specified by | Magnitude + unit only | Magnitude + unit + direction |
| Addition rule | Ordinary arithmetic | Triangle / parallelogram law |
| Notation | $m, t, T, E$ | $\vec{F}, \vec{v}, \vec{a}, \vec{r}$ (or bold) |
| Examples | Mass, time, speed, temperature, work, energy | Displacement, velocity, acceleration, force, momentum, electric field |

*Subtle point:* Electric current has a wire direction, yet it adds at junctions like an ordinary number ($I_1 + I_2 = I_3$) rather than obeying parallelogram addition—so current is treated as a **scalar**.

## Geometric Representation

A vector is drawn as a straight arrow:
- Its **tail** marks the starting point (initial point).
- Its **head** points along the vector's direction.
- Its **length** is drawn proportional to the vector's magnitude (e.g., $1\text{ cm} = 10\text{ N}$).

Two vectors are **equal** ($\vec{A} = \vec{B}$) whenever they share the exact same magnitude and direction, even if drawn starting from different locations on the page. These are called *free vectors*.

## Essential Types of Vectors

- **Null (Zero) Vector ($\vec{0}$)**: Magnitude $0$ with arbitrary/undefined direction (for example, $\vec{A} + (-\vec{A}) = \vec{0}$).
- **Unit Vector ($\hat{a}$)**: Magnitude exactly $1$, pointing solely to specify direction:

$$\hat{a} = \frac{\vec{A}}{|\vec{A}|}$$

- **Equal Vectors**: Same magnitude and same direction ($\vec{A} = \vec{B}$).
- **Opposite (Negative) Vectors**: Same magnitude, exact opposite direction ($\vec{B} = -\vec{A}$).
- **Collinear (Parallel / Anti-parallel) Vectors**: Lie along the same line or parallel lines (angle $0^\circ$ or $180^\circ$).
- **Coplanar Vectors**: Lie in the same geometric plane.
- **Position Vector ($\vec{r}$)**: Points from the coordinate origin $O$ directly to a particle's location $P$.
- **Localized Vector**: Acts along a fixed line of action (such as a force turning a wrench).

## Real-Life Scientific Context

Aviation navigation illustrates scalars versus vectors vividly. Knowing a plane flies at $800\text{ km/h}$ airspeed tells air traffic control nothing about arrival location if a $120\text{ km/h}$ crosswind pushes it sideways. Representing aircraft heading and wind as vectors reveals the true ground velocity vector.

## Worked Numerical Problems

### Worked Example 1: Distance vs. Displacement

**Problem:** A hiker walks $60\text{ m}$ due east and then $80\text{ m}$ due north. Find (a) total distance walked (scalar) and (b) net displacement vector (magnitude and direction).

**Given:** $d_1 = 60\text{ m}$ east, $d_2 = 80\text{ m}$ north.

**Calculation:**

- (a) Total distance $= 60\text{ m} + 80\text{ m} = 140\text{ m}$.
- (b) Because east and north are perpendicular:

$$|\vec{d}| = \sqrt{(60\text{ m})^2 + (80\text{ m})^2} = \sqrt{3600 + 6400} = \sqrt{10000} = 100\text{ m}$$

$$\theta = \tan^{-1}\!\left(\frac{80}{60}\right) = \tan^{-1}(1.333) = 53.1^\circ\text{ north of east}$$

**Final Answer:** Distance **$140\text{ m}$**; displacement **$100\text{ m}$ at $53.1^\circ$ north of east**.

### Worked Example 2: Computing a Unit Vector

**Problem:** Find the unit vector $\hat{a}$ along $\vec{A} = 3\hat{i} - 4\hat{j}$, and verify that $|\hat{a}| = 1$.

**Formula:** $\hat{a} = \dfrac{\vec{A}}{|\vec{A}|}$.

**Calculation:**

$$|\vec{A}| = \sqrt{3^2 + (-4)^2} = \sqrt{9 + 16} = 5$$

$$\hat{a} = \frac{3\hat{i} - 4\hat{j}}{5} = 0.6\hat{i} - 0.8\hat{j}$$

Check: $|\hat{a}| = \sqrt{(0.6)^2 + (-0.8)^2} = \sqrt{0.36 + 0.64} = 1$.

**Final Answer:** **$\hat{a} = 0.6\hat{i} - 0.8\hat{j}$** (unitless, magnitude $1$).

## Common Mistakes & Checkpoints

- **Adding speed and assuming displacement matches distance**: Walking around a full $400\text{ m}$ track yields distance $400\text{ m}$ but displacement **$0\text{ m}$**.
- **Giving a unit to a unit vector**: Because $\vec{A}$ and $|\vec{A}|$ share the same unit, their units cancel completely in $\hat{a}$.
- **Assuming every quantity with a direction is a vector**: It must also follow the geometric laws of vector addition.`,
  },
  {
    code: "2.2",
    slug: "ep-2-2-vector-addition-parallelogram-resolution",
    title: "Vector Addition, Subtraction, Parallelogram Law & Resolution",
    summary:
      "Combine and subtract vectors using triangle and parallelogram laws and resolve any vector cleanly into perpendicular components.",
    estimated_minutes: 20,
    real_life_example:
      "Crossing a river current in minimum time requires steering straight across, while reaching the exact opposite dock requires angling upstream; likewise, pulling a lawn roller lifts part of its weight vertically, reducing friction compared with pushing it.",
    formulas_markdown: String.raw`- **Parallelogram Law Resultant Magnitude**: $R = \sqrt{P^2 + Q^2 + 2PQ\cos\alpha}$
- **Resultant Direction (angle $\theta$ from $\vec{P}$)**: $\tan\theta = \dfrac{Q\sin\alpha}{P + Q\cos\alpha}$
- **Vector Subtraction**: $\vec{P} - \vec{Q} = \vec{P} + (-\vec{Q})$, magnitude $\sqrt{P^2 + Q^2 - 2PQ\cos\alpha}$.
- **Rectangular Resolution**: $A_x = A\cos\theta$, $\quad A_y = A\sin\theta$, $\quad A = \sqrt{A_x^2 + A_y^2}$.
- **River Crossing (width $d$, boat speed $v_b$, current $v_r$)**:
  - Shortest time: $t_{\min} = \dfrac{d}{v_b}$, downstream drift $x = v_r t_{\min}$.
  - Shortest path (when $v_b > v_r$): aim upstream at angle $\cos\alpha = -\dfrac{v_r}{v_b}$, time $t = \dfrac{d}{\sqrt{v_b^2 - v_r^2}}$.`,
    content_markdown: String.raw`## Why It Matters

Forces rarely pull in a single neat line. Bridges carry diagonal cable tensions, swimmers fight sideways currents, and ramps tilt weight along slopes. Vector addition and rectangular resolution turn any tangled 2D arrangement into clean, solvable components.

## Triangle and Parallelogram Laws

- **Triangle Law**: Place the tail of $\vec{Q}$ at the head of $\vec{P}$; the resultant $\vec{R} = \vec{P} + \vec{Q}$ runs from the tail of $\vec{P}$ to the head of $\vec{Q}$.
- **Parallelogram Law**: Place $\vec{P}$ and $\vec{Q}$ tail-to-tail with included angle $\alpha$, completing the parallelogram. The diagonal through their shared tail equals $\vec{R}$.

Dropping a perpendicular from the head of $\vec{Q}$ onto the line of $\vec{P}$ gives a right triangle with base $P + Q\cos\alpha$ and height $Q\sin\alpha$. By the Pythagorean theorem:

$$R^2 = (P + Q\cos\alpha)^2 + (Q\sin\alpha)^2 = P^2 + Q^2(\cos^2\alpha + \sin^2\alpha) + 2PQ\cos\alpha$$

$$R = \sqrt{P^2 + Q^2 + 2PQ\cos\alpha}, \qquad \tan\theta = \frac{Q\sin\alpha}{P + Q\cos\alpha}$$

Special cases check your intuition quickly:
- $\alpha = 0^\circ$ (same direction): $R_{\max} = P + Q$.
- $\alpha = 180^\circ$ (opposite): $R_{\min} = |P - Q|$.
- $\alpha = 90^\circ$ (perpendicular): $R = \sqrt{P^2 + Q^2}$.

## Vector Subtraction

To subtract $\vec{Q}$ from $\vec{P}$, reverse $\vec{Q}$ and add it: $\vec{D} = \vec{P} - \vec{Q} = \vec{P} + (-\vec{Q})$. The included angle changes from $\alpha$ to $180^\circ - \alpha$, giving $\cos(180^\circ - \alpha) = -\cos\alpha$:

$$|\vec{P} - \vec{Q}| = \sqrt{P^2 + Q^2 - 2PQ\cos\alpha}$$

Subtraction is essential for **change in velocity** ($\Delta\vec{v} = \vec{v}_f - \vec{v}_i$) and **relative velocity** ($\vec{v}_{A/B} = \vec{v}_A - \vec{v}_B$).

## Rectangular Resolution of a Vector

Instead of juggling dozens of angles, project each vector onto perpendicular $x$ and $y$ axes:

$$A_x = A\cos\theta, \qquad A_y = A\sin\theta$$

Sum all $x$-components to get $R_x = \sum A_x$, and sum all $y$-components to get $R_y = \sum A_y$. Then reconstruct magnitude $R = \sqrt{R_x^2 + R_y^2}$ and quadrant-aware angle $\theta = \tan^{-1}(R_y / R_x)$.

## Real-Life Scientific Context

Two classic applications make resolution unforgettable:
1. **Crossing a River**: Aiming perpendicular to the bank maximizes the cross-river component ($v_b$) for the **shortest time**, whereas aiming slightly upstream cancels the current so the net velocity points straight across (**shortest path**).
2. **Pushing vs. Pulling a Lawn Roller**: Pushing downward at angle $\theta$ adds $F\sin\theta$ to the ground normal force ($N = W + F\sin\theta$), making the roller feel heavier. Pulling upward subtracts $F\sin\theta$ ($N = W - F\sin\theta$), making it noticeably easier to move.

## Worked Numerical Problems

### Worked Example 1: Parallelogram Law

**Problem:** Two forces $P = 10\text{ N}$ and $Q = 10\text{ N}$ act at a point with an angle $\alpha = 60^\circ$ between them. Find the resultant magnitude and direction relative to $\vec{P}$.

**Given:** $P = 10\text{ N}$, $Q = 10\text{ N}$, $\alpha = 60^\circ$.

**Calculation:**

$$R = \sqrt{10^2 + 10^2 + 2(10)(10)\cos 60^\circ} = \sqrt{100 + 100 + 100} = \sqrt{300} = 17.32\text{ N}$$

$$\tan\theta = \frac{10\sin 60^\circ}{10 + 10\cos 60^\circ} = \frac{8.660}{15.0} = 0.5774 \implies \theta = 30.0^\circ$$

**Final Answer:** **$R = 17.32\text{ N}$** bisecting the two equal forces at **$30.0^\circ$** from $\vec{P}$.

### Worked Example 2: River Crossing (Shortest Time vs. Shortest Path)

**Problem:** A river of width $d = 200\text{ m}$ flows at $v_r = 3.0\text{ m/s}$. A boat can travel at $v_b = 5.0\text{ m/s}$ relative to still water. Compute crossing time and drift for (a) shortest time and (b) shortest path.

**Calculation:**

- (a) Shortest time (aim straight across): $t_{\min} = \dfrac{200}{5.0} = 40.0\text{ s}$; drift $= 3.0 \times 40.0 = 120\text{ m}$ downstream.
- (b) Shortest path (aim upstream to cancel current): net cross-river speed $v_{\perp} = \sqrt{5.0^2 - 3.0^2} = \sqrt{16} = 4.0\text{ m/s}$, so $t = \dfrac{200}{4.0} = 50.0\text{ s}$; drift $= 0\text{ m}$.

**Final Answer:** (a) **$40.0\text{ s}$ with $120\text{ m}$ drift**; (b) **$50.0\text{ s}$ with $0\text{ m}$ drift**.

### Worked Example 3: Pushing vs. Pulling a Lawn Roller

**Problem:** A roller weighs $W = 200\text{ N}$. Compare its apparent normal force on the grass when pushed downward versus pulled upward with force $F = 100\text{ N}$ at $30^\circ$ to the horizontal.

**Calculation:**

- Vertical component: $F_y = 100\sin 30^\circ = 50\text{ N}$.
- Pushing: $N_{\text{push}} = 200\text{ N} + 50\text{ N} = 250\text{ N}$.
- Pulling: $N_{\text{pull}} = 200\text{ N} - 50\text{ N} = 150\text{ N}$.

**Final Answer:** Pulling reduces the apparent ground load by **$100\text{ N}$** ($150\text{ N}$ vs. $250\text{ N}$), making the roller much easier to move.

## Common Mistakes & Checkpoints

- **Forgetting to put vectors tail-to-tail for $\alpha$**: If drawn head-to-tail, the interior angle is $180^\circ - \alpha$, not $\alpha$.
- **Assuming shortest time gives zero drift**: Shortest time and shortest distance across a flowing river are two different headings.
- **Misreading $\tan^{-1}(R_y / R_x)$**: Always inspect the signs of $R_x$ and $R_y$ to place the angle in the right quadrant.`,
  },
  {
    code: "2.3",
    slug: "ep-2-3-unit-vectors-dot-cross-product",
    title: "Cartesian Unit Vectors, Dot Product & Cross Product",
    summary:
      "Express 3D vectors with i, j, k unit vectors and compute scalar dot products and vector cross products with geometric meaning.",
    estimated_minutes: 20,
    real_life_example:
      "Mechanical engineers apply the cross product to size wrench torque on structural bolts, while video-game lighting engines use the dot product between a surface normal and a sunlight vector millions of times per second to shade 3D scenes.",
    formulas_markdown: String.raw`- **3D Cartesian Vector**: $\vec{A} = A_x\hat{i} + A_y\hat{j} + A_z\hat{k}$, $\quad |\vec{A}| = \sqrt{A_x^2 + A_y^2 + A_z^2}$.
- **Dot (Scalar) Product**: $\vec{A}\cdot\vec{B} = AB\cos\theta = A_x B_x + A_y B_y + A_z B_z$.
  - Orthogonality test: $\vec{A} \perp \vec{B} \iff \vec{A}\cdot\vec{B} = 0$.
  - Projection of $\vec{A}$ on $\vec{B}$: $A_{\parallel} = \dfrac{\vec{A}\cdot\vec{B}}{|\vec{B}|}$.
- **Cross (Vector) Product**: $|\vec{A}\times\vec{B}| = AB\sin\theta$ (direction via right-hand rule).
  - Determinant form: $\vec{A}\times\vec{B} = (A_y B_z - A_z B_y)\hat{i} - (A_x B_z - A_z B_x)\hat{j} + (A_x B_y - A_y B_x)\hat{k}$.
  - Parallel test: $\vec{A} \parallel \vec{B} \iff \vec{A}\times\vec{B} = \vec{0}$.
  - Parallelogram area $= |\vec{A}\times\vec{B}|$; triangle area $= \frac{1}{2}|\vec{A}\times\vec{B}|$.`,
    content_markdown: String.raw`## Why It Matters

Adding or rotating vectors in three-dimensional space with rulers and protractors quickly becomes messy. Assigning mutually perpendicular unit vectors $\hat{i}, \hat{j}, \hat{k}$ along the $x, y, z$ axes converts 3D geometry into crisp arithmetic. Two products—the **dot product** and **cross product**—then power work, power, torque, angular momentum, and magnetic force across all of physics.

## Right-Handed Cartesian Unit Vectors

The basis vectors $\hat{i}, \hat{j}, \hat{k}$ each have length $1$ and satisfy:

- Self dot products: $\hat{i}\cdot\hat{i} = \hat{j}\cdot\hat{j} = \hat{k}\cdot\hat{k} = 1$; mixed dot products equal $0$.
- Self cross products: $\hat{i}\times\hat{i} = \hat{j}\times\hat{j} = \hat{k}\times\hat{k} = \vec{0}$.
- Cyclic cross products: $\hat{i}\times\hat{j} = \hat{k}$, $\hat{j}\times\hat{k} = \hat{i}$, $\hat{k}\times\hat{i} = \hat{j}$ (reversing order flips sign!).

## Dot Product (Scalar Product)

The dot product multiplies the magnitude of one vector by the component of the second lying along it:

$$\vec{A}\cdot\vec{B} = |\vec{A}||\vec{B}|\cos\theta = A_x B_x + A_y B_y + A_z B_z$$

Key properties:
- **Output is a scalar** (can be positive, zero, or negative).
- **Commutative**: $\vec{A}\cdot\vec{B} = \vec{B}\cdot\vec{A}$.
- **Perpendicular check**: Two nonzero vectors are orthogonal precisely when $\vec{A}\cdot\vec{B} = 0$.
- **Physical example**: Work $W = \vec{F}\cdot\vec{d}$ captures only the force component pushing along the motion.

## Cross Product (Vector Product)

The cross product returns a **new vector perpendicular to both $\vec{A}$ and $\vec{B}$**, with magnitude equal to the area of the parallelogram they span:

$$|\vec{A}\times\vec{B}| = |\vec{A}||\vec{B}|\sin\theta$$

Use the **right-hand rule**: curl your fingers from $\vec{A}$ toward $\vec{B}$ through the smaller angle $\theta$; your thumb points along $\vec{A}\times\vec{B}$. In components, expand the $3 \times 3$ determinant:

$$\vec{A}\times\vec{B} = \begin{vmatrix}\hat{i} & \hat{j} & \hat{k} \\ A_x & A_y & A_z \\ B_x & B_y & B_z\end{vmatrix} = (A_y B_z - A_z B_y)\hat{i} - (A_x B_z - A_z B_x)\hat{j} + (A_x B_y - A_y B_x)\hat{k}$$

Notice it is **anti-commutative**: $\vec{B}\times\vec{A} = -(\vec{A}\times\vec{B})$.

## Real-Life Scientific Context

In 3D computer graphics, shading a surface starts by computing $\hat{n}\cdot\hat{l}$, the dot product between the triangle's outward normal and the sunlight direction—if negative, the face lies in shadow. Meanwhile, structural mechanics uses $\vec{\tau} = \vec{r}\times\vec{F}$ to calculate the turning torque applied by a wrench or crane boom.

## Worked Numerical Problems

### Worked Example 1: Dot Product and Angle Between Vectors

**Problem:** Given $\vec{A} = 2\hat{i} + 3\hat{j} - \hat{k}$ and $\vec{B} = \hat{i} - 2\hat{j} + 4\hat{k}$, compute $\vec{A}\cdot\vec{B}$ and the angle $\theta$ between them.

**Calculation:**

$$\vec{A}\cdot\vec{B} = (2)(1) + (3)(-2) + (-1)(4) = 2 - 6 - 4 = -8$$

$$|\vec{A}| = \sqrt{4 + 9 + 1} = \sqrt{14}, \qquad |\vec{B}| = \sqrt{1 + 4 + 16} = \sqrt{21}$$

$$\cos\theta = \frac{-8}{\sqrt{14}\sqrt{21}} = \frac{-8}{\sqrt{294}} = -0.4666 \implies \theta = \cos^{-1}(-0.4666) = 117.8^\circ$$

**Final Answer:** **$\vec{A}\cdot\vec{B} = -8$** and **$\theta = 117.8^\circ$** (obtuse angle).

### Worked Example 2: Torque via Cross Product

**Problem:** A force $\vec{F} = (3\hat{i} + 5\hat{j})\text{ N}$ acts at position $\vec{r} = (2\hat{i} + \hat{j})\text{ m}$ relative to a hinge. Find the torque vector $\vec{\tau} = \vec{r}\times\vec{F}$.

**Calculation:**

$$\vec{\tau} = (2\hat{i} + \hat{j}) \times (3\hat{i} + 5\hat{j}) = (2\cdot 5 - 1\cdot 3)\hat{k} = 7\hat{k}\text{ N}\cdot\text{m}$$

**Final Answer:** **$\vec{\tau} = 7\hat{k}\text{ N}\cdot\text{m}$** (counterclockwise torque along $+z$).

### Worked Example 3: Area of a Parallelogram

**Problem:** Find the area of the parallelogram spanned by $\vec{a} = 3\hat{i} + 4\hat{j}$ and $\vec{b} = 2\hat{i} - \hat{j} + 2\hat{k}$.

**Calculation:**

$$\vec{a}\times\vec{b} = (4\cdot 2 - 0\cdot(-1))\hat{i} - (3\cdot 2 - 0\cdot 2)\hat{j} + (3\cdot(-1) - 4\cdot 2)\hat{k} = 8\hat{i} - 6\hat{j} - 11\hat{k}$$

$$\text{Area} = |\vec{a}\times\vec{b}| = \sqrt{8^2 + (-6)^2 + (-11)^2} = \sqrt{64 + 36 + 121} = \sqrt{221} = 14.87\text{ square units}$$

**Final Answer:** Area is **$14.87\text{ square units}$**.

## Common Mistakes & Checkpoints

- **Dropping the minus sign on the $\hat{j}$ determinant term**: Always alternate $+, -, +$ when expanding a $3 \times 3$ cross product.
- **Writing a vector result for a dot product**: $\hat{i}\cdot\hat{i} = 1$, never $\hat{i}$.
- **Swapping $\vec{r}\times\vec{F}$ to $\vec{F}\times\vec{r}$**: Reversing the order reverses the physical rotation direction.`,
  },
  {
    code: "2.4",
    slug: "ep-2-4-vector-calculus-operators",
    title: "Vector Calculus: Differentiation, Integration, Gradient, Divergence & Curl",
    summary:
      "Differentiate and integrate vector functions and build visual intuition for gradient, divergence, and curl in physical fields.",
    estimated_minutes: 20,
    real_life_example:
      "Weather forecasters track wind divergence to locate rising storm updrafts and curl to detect rotating cyclones, while Maxwell's equations express all electricity and magnetism using divergence and curl of electric and magnetic fields.",
    formulas_markdown: String.raw`- **Vector Derivative**: $\vec{v}(t) = \dfrac{d\vec{r}}{dt} = \dot{x}\hat{i} + \dot{y}\hat{j} + \dot{z}\hat{k}$, $\quad \vec{a}(t) = \dfrac{d\vec{v}}{dt}$.
- **Vector Integral**: $\vec{r}(t) = \vec{r}_0 + \int_0^t \vec{v}(t')\,dt'$.
- **Del (Nabla) Operator**: $\vec{\nabla} = \hat{i}\dfrac{\partial}{\partial x} + \hat{j}\dfrac{\partial}{\partial y} + \hat{k}\dfrac{\partial}{\partial z}$.
- **Gradient (scalar $\to$ vector)**: $\vec{\nabla}\phi = \dfrac{\partial\phi}{\partial x}\hat{i} + \dfrac{\partial\phi}{\partial y}\hat{j} + \dfrac{\partial\phi}{\partial z}\hat{k}$.
- **Divergence (vector $\to$ scalar)**: $\vec{\nabla}\cdot\vec{F} = \dfrac{\partial F_x}{\partial x} + \dfrac{\partial F_y}{\partial y} + \dfrac{\partial F_z}{\partial z}$ (solenoidal when $= 0$).
- **Curl (vector $\to$ vector)**: $\vec{\nabla}\times\vec{F}$ (irrotational / conservative field candidate when $= \vec{0}$).`,
    content_markdown: String.raw`## Why It Matters

So far vectors have stayed constant—one fixed force, one steady velocity. Real physics varies continuously in **time** and across **space**. Differentiating a position vector gives instantaneous velocity; spatial operators (gradient, divergence, curl) tell us how temperature climbs up a hillside, how fluid spreads from a faucet, and how a tornado spins.

## Differentiating and Integrating Vectors in Time

Because unit vectors $\hat{i}, \hat{j}, \hat{k}$ stay fixed in Cartesian coordinates, you simply differentiate or integrate each component independently:

$$\vec{v}(t) = \frac{d\vec{r}}{dt} = \frac{dx}{dt}\hat{i} + \frac{dy}{dt}\hat{j} + \frac{dz}{dt}\hat{k}, \qquad \vec{a}(t) = \frac{d\vec{v}}{dt}$$

Conversely, integrating acceleration recovers velocity change, and integrating velocity recovers displacement.

## The Del Operator ($\vec{\nabla}$) and Physical Fields

A **scalar field** assigns a number to every point in space (like room temperature $T(x,y,z)$ or electric potential $V(x,y,z)$). A **vector field** assigns a vector to every point (like wind velocity $\vec{v}(x,y,z)$ or electric field $\vec{E}(x,y,z)$). Using the differential operator:

$$\vec{\nabla} = \hat{i}\frac{\partial}{\partial x} + \hat{j}\frac{\partial}{\partial y} + \hat{k}\frac{\partial}{\partial z}$$

we form three cornerstone operations:

| Operator | Input $\to$ Output | Visual Intuition | Physical Classification |
| :--- | :--- | :--- | :--- |
| **Gradient** $\vec{\nabla}\phi$ | Scalar $\to$ Vector | Points straight **uphill** along steepest increase of $\phi$ | Force from potential energy: $\vec{F} = -\vec{\nabla}U$ |
| **Divergence** $\vec{\nabla}\cdot\vec{F}$ | Vector $\to$ Scalar | Measures net **outward spread** (source vs. sink) per volume | **Solenoidal** when $\vec{\nabla}\cdot\vec{F} = 0$ (e.g., $\vec{B}$ field) |
| **Curl** $\vec{\nabla}\times\vec{F}$ | Vector $\to$ Vector | Measures local **swirl or rotation** at a point | **Irrotational** when $\vec{\nabla}\times\vec{F} = \vec{0}$ (conservative) |

*Partial derivative rule:* When taking $\dfrac{\partial}{\partial x}$, hold $y$ and $z$ completely constant like ordinary numbers.

## Real-Life Scientific Context

Meteorologists compute the horizontal divergence of radar-measured wind fields to spot low-pressure storm convergence before clouds erupt into thunderstorms, and use curl (vorticity) to track cyclone rotation. In electromagnetism, $\vec{\nabla}\cdot\vec{B} = 0$ captures the experimental fact that isolated magnetic monopoles have never been observed.

## Worked Numerical Problems

### Worked Example 1: Velocity and Acceleration from a Position Vector

**Problem:** A particle moves along $\vec{r}(t) = (3t^2\hat{i} + 2t^3\hat{j} + 5\hat{k})\text{ m}$. Find its velocity, speed, and acceleration magnitude at $t = 2\text{ s}$.

**Calculation:**

$$\vec{v}(t) = \frac{d\vec{r}}{dt} = 6t\hat{i} + 6t^2\hat{j}\text{ m/s}$$

At $t = 2\text{ s}$: $\vec{v}(2) = 12\hat{i} + 24\hat{j}\text{ m/s}$, so speed $|\vec{v}| = \sqrt{12^2 + 24^2} = \sqrt{720} = 26.83\text{ m/s}$.

$$\vec{a}(t) = \frac{d\vec{v}}{dt} = 6\hat{i} + 12t\hat{j}\text{ m/s}^2$$

At $t = 2\text{ s}$: $\vec{a}(2) = 6\hat{i} + 24\hat{j}\text{ m/s}^2$, so $|\vec{a}| = \sqrt{6^2 + 24^2} = \sqrt{612} = 24.74\text{ m/s}^2$.

**Final Answer:** Velocity **$12\hat{i} + 24\hat{j}\text{ m/s}$** (speed **$26.83\text{ m/s}$**); acceleration magnitude **$24.74\text{ m/s}^2$**.

### Worked Example 2: Gradient of a Scalar Field

**Problem:** Given $\phi(x, y, z) = x^2 y + 3y z^2$, calculate $\vec{\nabla}\phi$ and its magnitude at $(1, 2, 1)$.

**Calculation:**

$$\frac{\partial\phi}{\partial x} = 2xy, \qquad \frac{\partial\phi}{\partial y} = x^2 + 3z^2, \qquad \frac{\partial\phi}{\partial z} = 6yz$$

Substituting $(1, 2, 1)$:

$$\vec{\nabla}\phi = 4\hat{i} + 4\hat{j} + 12\hat{k}, \qquad |\vec{\nabla}\phi| = \sqrt{16 + 16 + 144} = \sqrt{176} = 13.27$$

**Final Answer:** **$\vec{\nabla}\phi(1,2,1) = 4\hat{i} + 4\hat{j} + 12\hat{k}$**, magnitude **$13.27$**.

### Worked Example 3: Divergence and Curl Check

**Problem:** For the vector field $\vec{F} = x^2\hat{i} + y^2\hat{j} + z^2\hat{k}$, find $\vec{\nabla}\cdot\vec{F}$ at $(1, 2, 3)$ and determine whether $\vec{F}$ is irrotational.

**Calculation:**

$$\vec{\nabla}\cdot\vec{F} = \frac{\partial(x^2)}{\partial x} + \frac{\partial(y^2)}{\partial y} + \frac{\partial(z^2)}{\partial z} = 2x + 2y + 2z$$

At $(1, 2, 3)$: $\vec{\nabla}\cdot\vec{F} = 2 + 4 + 6 = 12$ (nonzero, so not solenoidal).

For curl, every cross-derivative vanishes ($\frac{\partial(z^2)}{\partial y} = 0$, $\frac{\partial(y^2)}{\partial z} = 0$, etc.), so $\vec{\nabla}\times\vec{F} = \vec{0}$.

**Final Answer:** Divergence at $(1,2,3)$ is **$12$**; because $\vec{\nabla}\times\vec{F} = \vec{0}$, the field is **irrotational**.

## Common Mistakes & Checkpoints

- **Treating divergence as a vector**: $\vec{\nabla}\cdot\vec{F}$ yields a **scalar** (no $\hat{i}, \hat{j}, \hat{k}$ left!).
- **Applying $\vec{\nabla}$ to the wrong input**: Gradient acts only on scalars; divergence and curl act only on vectors.
- **Forgetting that constants differentiate to zero**: The derivative of $5\hat{k}$ in Worked Example 1 vanishes completely.`,
  },

  // =========================================================================
  // MODULE 3: Dynamics
  // =========================================================================
  {
    code: "3.1",
    slug: "ep-3-1-reference-frames-motion-graphs",
    title: "Reference Frames, Displacement, Velocity, Acceleration & Motion Graphs",
    summary:
      "Choose reference frames, contrast distance with displacement, and extract velocity and acceleration directly from position-time and velocity-time graphs.",
    estimated_minutes: 20,
    real_life_example:
      "Air-traffic radar, subway braking curves, and smartphone fitness trackers continuously convert raw position-time timestamps into velocity-time graphs so safety controllers can detect sudden deceleration and compute stopping distance automatically.",
    formulas_markdown: String.raw`- **Average Velocity & Speed**: $v_{\text{avg}} = \dfrac{\Delta x}{\Delta t}$, $\quad \text{Average Speed} = \dfrac{\text{Total Distance}}{\Delta t}$.
- **Instantaneous Velocity & Acceleration**: $v = \dfrac{dx}{dt}$, $\quad a = \dfrac{dv}{dt} = \dfrac{d^2x}{dt^2}$.
- **Graph Rules**:
  - Slope of $x\text{-}t$ graph $=$ velocity $v$.
  - Slope of $v\text{-}t$ graph $=$ acceleration $a$.
  - Signed area under $v\text{-}t$ graph $=$ displacement $\Delta x$ (absolute area $=$ distance).
  - Signed area under $a\text{-}t$ graph $=$ change in velocity $\Delta v$.
- **1D Relative Velocity**: $v_{A/B} = v_A - v_B$.`,
    content_markdown: String.raw`## Why It Matters

Sitting in a cruising airplane, your coffee cup sits perfectly motionless relative to your tray—yet relative to someone watching from the ground, that same cup hurtles forward at $850\text{ km/h}$. Every claim about rest or motion is meaningless until you name a **reference frame**. Motion graphs then turn raw motion data into instant visual insight without writing long lists of numbers.

## Reference Frames and Core Motion Terms

A **reference frame** pairs a coordinate origin and axes with a synchronized clock:
- **Position ($x$)** gives signed location from the origin.
- **Distance** is total path length traveled (scalar, always $\ge 0$).
- **Displacement ($\Delta x = x_f - x_i$)** is the straight directed change from start to finish (vector).
- **Average Velocity** is $\Delta x / \Delta t$; **Instantaneous Velocity** is the limit as $\Delta t \to 0$, $v = dx/dt$.
- **Acceleration ($a = dv/dt$)** measures how fast velocity changes—whether speeding up, slowing down, or curving.

### Sign Trap: Deceleration Is Not Always Negative Acceleration

If a car moves left ($v < 0$) and speeds up, its acceleration is negative ($a < 0$). Slowing down happens whenever $v$ and $a$ have **opposite signs**, not simply whenever $a < 0$.

## Reading Motion Graphs Like a Physicist

| Graph Type | Slope Means | Area Under Curve Means |
| :--- | :--- | :--- |
| **Position-Time ($x\text{-}t$)** | Instantaneous velocity $v$ | No common physical meaning |
| **Velocity-Time ($v\text{-}t$)** | Instantaneous acceleration $a$ | Signed displacement $\Delta x$ |
| **Acceleration-Time ($a\text{-}t$)** | Jerk ($da/dt$) | Change in velocity $\Delta v$ |

On a $v\text{-}t$ graph:
- A horizontal line means constant velocity ($a = 0$).
- A straight diagonal line means constant acceleration.
- Regions **below** the time axis indicate backward motion, so subtract their area for **displacement** and add their magnitude for **total distance**.

## Real-Life Scientific Context

High-speed rail signaling computers continuously plot each train's velocity-time curve. The area beneath the braking triangle predicts exact stopping distance ahead of a platform or red signal, enabling automatic emergency braking long before a driver could react manually.

## Worked Numerical Problems

### Worked Example 1: Relative Velocity of Passing Trains

**Problem:** Train A travels east at $20\text{ m/s}$ and Train B travels west at $15\text{ m/s}$ on parallel tracks. Taking east as positive, find the velocity of A relative to B ($v_{A/B}$).

**Given:** $v_A = +20\text{ m/s}$, $v_B = -15\text{ m/s}$.

**Formula:** $v_{A/B} = v_A - v_B$.

**Calculation:**

$$v_{A/B} = (+20\text{ m/s}) - (-15\text{ m/s}) = +35\text{ m/s}$$

**Final Answer:** A passenger on Train B observes Train A rushing past at **$35\text{ m/s}$ east**.

### Worked Example 2: Extracting Displacement & Acceleration from a $v\text{-}t$ Graph

**Problem:** A shuttle starts from rest, accelerates uniformly to $12\text{ m/s}$ in $4.0\text{ s}$, cruises steadily at $12\text{ m/s}$ for $6.0\text{ s}$, and brakes uniformly to rest in $2.0\text{ s}$. Find (a) total displacement, (b) average velocity, and (c) braking acceleration.

**Calculation:**

- (a) Break the $v\text{-}t$ graph into triangle + rectangle + triangle:
  - Phase 1: $\frac{1}{2}(4.0)(12) = 24\text{ m}$
  - Phase 2: $(6.0)(12) = 72\text{ m}$
  - Phase 3: $\frac{1}{2}(2.0)(12) = 12\text{ m}$
  - Total displacement $= 24 + 72 + 12 = 108\text{ m}$.
- (b) Total time $= 4.0 + 6.0 + 2.0 = 12.0\text{ s}$, so $v_{\text{avg}} = \dfrac{108\text{ m}}{12.0\text{ s}} = 9.0\text{ m/s}$.
- (c) Slope during braking: $a = \dfrac{0 - 12}{2.0} = -6.0\text{ m/s}^2$.

**Final Answer:** Displacement **$108\text{ m}$**, average velocity **$9.0\text{ m/s}$**, braking acceleration **$-6.0\text{ m/s}^2$**.

## Common Mistakes & Checkpoints

- **Averaging speeds without equal time**: If you walk half the *distance* at $4\text{ km/h}$ and half at $6\text{ km/h}$, average speed is $4.8\text{ km/h}$, **not** $5.0\text{ km/h}$.
- **Confusing zero velocity with zero acceleration**: At the top of a vertical toss, $v = 0$ momentarily while $a = -9.8\text{ m/s}^2$ stays nonzero!
- **Reading height instead of slope on $x\text{-}t$ graphs**: A tall $x\text{-}t$ curve that is flat means the object is stationary far from the origin.`,
  },
  {
    code: "3.2",
    slug: "ep-3-2-uniform-acceleration-free-fall",
    title: "Equations of Uniformly Accelerated Motion & Free-Falling Bodies",
    summary:
      "Derive and apply the core kinematic equations to linear motion, stopping distances, and vertical motion under uniform gravity.",
    estimated_minutes: 20,
    real_life_example:
      "Highway engineers calculate stopping-sight distances over hills using v^2 = u^2 + 2as; doubling a car's speed quadruples its braking distance, which is why urban school zones enforce low speed limits.",
    formulas_markdown: String.raw`- **Core Uniform-Acceleration Equations** ($a = \text{constant}$):
  - $v = u + at$
  - $s = \left(\dfrac{u + v}{2}\right)t$
  - $s = ut + \dfrac{1}{2}at^2$
  - $v^2 = u^2 + 2as$
  - Distance in the $n\text{th}$ second: $s_n = u + \dfrac{a}{2}(2n - 1)$
- **Free Fall (upward positive, $a = -g$, $g \approx 9.8\text{ m/s}^2$)**:
  - Time to peak: $t_{\text{up}} = \dfrac{u}{g}$, $\quad$ Total flight time: $T = \dfrac{2u}{g}$.
  - Maximum height: $H = \dfrac{u^2}{2g}$.`,
    content_markdown: String.raw`## Why It Matters

When acceleration stays steady—as with a braking vehicle on uniform dry asphalt or a heavy ball falling in air over short distances—a set of just four algebraic equations predicts exact position, time, and velocity at every instant. Mastering these equations builds the foundation for vehicle safety design, elevator timing, and projectile flight.

## Derivation from a Velocity-Time Graph

Consider motion starting at initial velocity $u$ ($t = 0$) and reaching final velocity $v$ at time $t$ with constant acceleration $a$:

1. **Definition of slope**: $a = \dfrac{v - u}{t} \implies v = u + at$.
2. **Area of trapezoid under $v\text{-}t$ graph**: $s = \left(\dfrac{u + v}{2}\right)t$.
3. **Substitute $v = u + at$**: $s = \left(\dfrac{u + u + at}{2}\right)t = ut + \dfrac{1}{2}at^2$.
4. **Eliminate $t = (v - u)/a$**: $s = \left(\dfrac{v + u}{2}\right)\left(\dfrac{v - u}{a}\right) = \dfrac{v^2 - u^2}{2a} \implies v^2 = u^2 + 2as$.

*Critical condition:* These equations are valid **only** when acceleration $a$ is strictly constant!

## Distance Covered in the $n\text{th}$ Second

Subtract displacement after $(n-1)\text{ s}$ from displacement after $n\text{ s}$:

$$s_n = \left(un + \frac{1}{2}an^2\right) - \left(u(n-1) + \frac{1}{2}a(n-1)^2\right) = u + \frac{a}{2}(2n - 1)$$

This shortcut solves "how far did it fall during the final second?" in one line.

## Free-Falling Bodies

Ignoring air resistance, every object near Earth's surface experiences the same downward gravitational acceleration $g \approx 9.8\text{ m/s}^2$ (often approximated as $10\text{ m/s}^2$ in mental checks), regardless of mass. Picking **upward as positive** sets $a = -g$:

- Going up, velocity shrinks by $9.8\text{ m/s}$ every second until $v = 0$ at $H = u^2 / (2g)$.
- Coming back down to the launch height, motion is perfectly symmetric: descent time equals ascent time, and return speed equals launch speed (opposite sign).

## Real-Life Scientific Context

Because $s = u^2 / (2|a|)$ when braking to rest, stopping distance grows with the **square** of speed. Raising city traffic speed from $30\text{ km/h}$ to $60\text{ km/h}$ (doubling speed) forces the car to skid **four times** farther after the brakes lock—before even counting human reaction time!

## Worked Numerical Problems

### Worked Example 1: Braking Distance and Time

**Problem:** A car traveling at $u = 25\text{ m/s}$ brakes uniformly with acceleration $a = -5.0\text{ m/s}^2$ until it stops. Find the stopping time and braking distance.

**Given:** $u = 25\text{ m/s}$, $v = 0$, $a = -5.0\text{ m/s}^2$.

**Calculation:**

- Stopping time: $0 = 25 + (-5.0)t \implies t = 5.0\text{ s}$.
- Braking distance: $0^2 = 25^2 + 2(-5.0)s \implies 10s = 625 \implies s = 62.5\text{ m}$.

**Final Answer:** Stopping time **$5.0\text{ s}$**; braking distance **$62.5\text{ m}$**.

### Worked Example 2: Vertical Toss Under Gravity

**Problem:** A ball is thrown straight upward at $u = 29.4\text{ m/s}$ ($g = 9.8\text{ m/s}^2$). Find (a) maximum height, (b) time to reach maximum height, and (c) total time in the air before returning to the thrower's hand.

**Calculation:**

- (a) $H = \dfrac{u^2}{2g} = \dfrac{(29.4)^2}{2(9.8)} = \dfrac{864.36}{19.6} = 44.1\text{ m}$.
- (b) $t_{\text{up}} = \dfrac{29.4}{9.8} = 3.0\text{ s}$.
- (c) By symmetry, $T = 2t_{\text{up}} = 6.0\text{ s}$.

**Final Answer:** Peak height **$44.1\text{ m}$**, time to peak **$3.0\text{ s}$**, total flight time **$6.0\text{ s}$**.

### Worked Example 3: Cliff Drop and Final-Second Distance

**Problem:** A stone is dropped from rest off an $80\text{ m}$ cliff (take $g = 10\text{ m/s}^2$). Find (a) total fall time, (b) impact speed, and (c) distance fallen during the final ($4\text{th}$) second.

**Given:** $u = 0$, $s = 80\text{ m}$, $a = 10\text{ m/s}^2$ (taking downward positive).

**Calculation:**

- (a) $80 = 0 + \frac{1}{2}(10)t^2 \implies t^2 = 16 \implies t = 4.0\text{ s}$.
- (b) $v = 0 + 10(4.0) = 40\text{ m/s}$.
- (c) $s_4 = 0 + \dfrac{10}{2}(2(4) - 1) = 5(7) = 35\text{ m}$.

**Final Answer:** Fall time **$4.0\text{ s}$**, impact speed **$40\text{ m/s}$**, final-second distance **$35\text{ m}$**.

## Common Mistakes & Checkpoints

- **Mixing upward and downward signs**: If $u = +20\text{ m/s}$ (upward), you must write $a = -9.8\text{ m/s}^2$ and treat positions *below* launch height as **negative** displacement ($s < 0$).
- **Applying $s = ut + \frac{1}{2}at^2$ to changing acceleration**: Whenever $a(t)$ depends on time, switch to integration.
- **Assuming heavy objects fall faster in vacuum**: Without air drag, a feather and a hammer dropped together hit the ground simultaneously.`,
  },
  {
    code: "3.3",
    slug: "ep-3-3-projectile-motion",
    title: "Projectile Motion: Trajectory, Time of Flight, Maximum Height & Range",
    summary:
      "Decompose two-dimensional flight into horizontal and vertical motions to compute trajectory shape, hang time, peak height, and horizontal range.",
    estimated_minutes: 20,
    real_life_example:
      "Cricket boundary hits, long-jump takeoffs, and firefighting water arcs follow near-parabolic trajectories; launching near 45 degrees maximizes range on level ground, while high angles optimize hang time over tall obstacles.",
    formulas_markdown: String.raw`- **Initial Velocity Components** (speed $u$ at launch angle $\theta$): $u_x = u\cos\theta$, $\quad u_y = u\sin\theta$.
- **Position at Time $t$**: $x = (u\cos\theta)t$, $\quad y = (u\sin\theta)t - \dfrac{1}{2}gt^2$.
- **Trajectory Equation**: $y = x\tan\theta - \dfrac{gx^2}{2u^2\cos^2\theta}$ (parabola).
- **Level-Ground Flight Summary**:
  - Time of flight: $T = \dfrac{2u\sin\theta}{g}$
  - Maximum height: $H = \dfrac{u^2\sin^2\theta}{2g}$
  - Horizontal range: $R = \dfrac{u^2\sin 2\theta}{g}$ (maximum $R_{\max} = \dfrac{u^2}{g}$ at $\theta = 45^\circ$).
- **Complementary Angles**: $\theta$ and $(90^\circ - \theta)$ produce the exact same range $R$ on level ground.`,
    content_markdown: String.raw`## Why It Matters

Throw a ball across a field and it traces a graceful curve. That curve looks complicated until you notice nature's cleanest shortcut: **horizontal motion and vertical motion act completely independently** (ignoring air drag). Once you split velocity into $x$ and $y$, every baseball hit, fountain jet, and rescue supply drop becomes two effortless 1D problems joined by time $t$.

## Independence of Perpendicular Motions

For a projectile launched from $(0, 0)$ with speed $u$ at elevation angle $\theta$ above the horizontal:

| Axis | Acceleration | Velocity at Time $t$ | Position at Time $t$ |
| :--- | :--- | :--- | :--- |
| Horizontal ($x$) | $a_x = 0$ | $v_x = u\cos\theta$ (constant) | $x = (u\cos\theta)t$ |
| Vertical ($y$) | $a_y = -g$ | $v_y = u\sin\theta - gt$ | $y = (u\sin\theta)t - \frac{1}{2}gt^2$ |

## Deriving the Trajectory Equation and Key Results

Substitute $t = \dfrac{x}{u\cos\theta}$ into $y(t)$:

$$y = x\tan\theta - \frac{g}{2u^2\cos^2\theta}x^2$$

Because this is quadratic in $x$ ($y = bx - ax^2$), the ideal path is an inverted **parabola**.

Setting $y = 0$ gives launch ($t = 0$) and landing on level ground:

1. **Time of Flight ($T$)**: $T = \dfrac{2u\sin\theta}{g}$.
2. **Maximum Height ($H$)**: Set $v_y = 0$ to find peak time $t_{\text{up}} = \frac{u\sin\theta}{g}$, yielding $H = \dfrac{u^2\sin^2\theta}{2g}$.
3. **Horizontal Range ($R$)**: $R = (u\cos\theta)T = \dfrac{u^2(2\sin\theta\cos\theta)}{g} = \dfrac{u^2\sin 2\theta}{g}$.

Maximum range occurs when $\sin 2\theta = 1 \implies 2\theta = 90^\circ \implies \theta = 45^\circ$. Furthermore, because $\sin(2(90^\circ - \theta)) = \sin(180^\circ - 2\theta) = \sin 2\theta$, two complementary angles such as $30^\circ$ and $60^\circ$ hit the exact same spot with different hang times!

## Real-Life Scientific Context

In cricket, a lofted shot launched at $30^\circ$ and one at $60^\circ$ with identical bat speed reach the same boundary rope on flat grass—yet the $60^\circ$ ball spends far more time in the air, giving fielders more time to run underneath for a catch. Athletes adjust launch angle intentionally depending on whether distance or clearance matters more.

## Worked Numerical Problems

### Worked Example 1: Cricket Hit on Level Ground

**Problem:** A ball is struck at $u = 30.0\text{ m/s}$ at an angle $\theta = 30^\circ$ above horizontal ground ($g = 9.8\text{ m/s}^2$). Find time of flight, maximum height, and horizontal range.

**Given:** $u_x = 30\cos 30^\circ = 25.98\text{ m/s}$, $u_y = 30\sin 30^\circ = 15.0\text{ m/s}$.

**Calculation:**

- Time of flight: $T = \dfrac{2(15.0)}{9.8} = 3.06\text{ s}$.
- Maximum height: $H = \dfrac{(15.0)^2}{2(9.8)} = \dfrac{225}{19.6} = 11.48\text{ m}$.
- Range: $R = \dfrac{30^2 \sin 60^\circ}{9.8} = \dfrac{900 \times 0.8660}{9.8} = 79.53\text{ m}$.

**Final Answer:** **$T = 3.06\text{ s}$**, **$H = 11.48\text{ m}$**, **$R = 79.53\text{ m}$**.

### Worked Example 2: Horizontal Launch from a Tower

**Problem:** A stone is thrown horizontally at $12\text{ m/s}$ from the top of a $45\text{ m}$ cliff (take $g = 10\text{ m/s}^2$). Find (a) time to hit the ground, (b) horizontal distance from the cliff base, and (c) impact speed.

**Given:** $u_x = 12\text{ m/s}$, $u_y = 0$, $y = -45\text{ m}$.

**Calculation:**

- (a) $-45 = 0 - \frac{1}{2}(10)t^2 \implies t^2 = 9 \implies t = 3.0\text{ s}$.
- (b) $x = u_x t = 12 \times 3.0 = 36\text{ m}$.
- (c) At impact, $v_x = 12\text{ m/s}$ and $v_y = 0 - 10(3.0) = -30\text{ m/s}$, so:

$$v = \sqrt{12^2 + (-30)^2} = \sqrt{144 + 900} = \sqrt{1044} = 32.31\text{ m/s}$$

**Final Answer:** Fall time **$3.0\text{ s}$**, range **$36\text{ m}$**, impact speed **$32.31\text{ m/s}$**.

## Common Mistakes & Checkpoints

- **Saying speed is zero at the peak**: Only **$v_y = 0$** at the top; horizontal speed **$v_x = u\cos\theta$** continues unchanged!
- **Using the range formula $R = u^2\sin 2\theta / g$ on uneven ground**: That shortcut works *only* when landing height equals launch height. For cliffs or rooftops, solve $y(t) = \Delta y$ first.
- **Confusing air-drag effects**: In real air, optimal launch angle for maximum range drops slightly below $45^\circ$ (around $38^\circ\text{-}42^\circ$ for sports balls).`,
  },
  {
    code: "3.4",
    slug: "ep-3-4-uniform-circular-motion",
    title: "Uniform Circular Motion, Angular Kinematics & Centripetal Acceleration",
    summary:
      "Link angular displacement, angular velocity, and period to tangential speed and inward centripetal acceleration around curved paths.",
    estimated_minutes: 20,
    real_life_example:
      "Laboratory ultracentrifuges spin blood or DNA samples at thousands of revolutions per minute, creating inward centripetal accelerations thousands of times stronger than Earth's gravity to separate particles rapidly by density.",
    formulas_markdown: String.raw`- **Arc & Angular Relations**: $\theta = \dfrac{s}{r}$ ($\text{rad}$), $\quad v = r\omega$, $\quad a_t = r\alpha$.
- **Period, Frequency & Angular Speed**: $\omega = \dfrac{2\pi}{T} = 2\pi f$ ($\text{rad/s}$).
- **Centripetal Acceleration** (always directed toward circle center): $a_c = \dfrac{v^2}{r} = r\omega^2$.
- **Rotational Constant-$\alpha$ Equations**:
  - $\omega = \omega_0 + \alpha t$
  - $\theta = \omega_0 t + \dfrac{1}{2}\alpha t^2$
  - $\omega^2 = \omega_0^2 + 2\alpha\theta$
- **Total Acceleration (non-uniform circular motion)**: $a = \sqrt{a_c^2 + a_t^2}$.`,
    content_markdown: String.raw`## Why It Matters

Drive around a roundabout at a steady $40\text{ km/h}$ on your speedometer. Even though your **speed** never changes, you feel pushed sideways against the door—your body senses acceleration! Velocity is a vector, so continuously changing its **direction** requires continuous inward acceleration toward the center of the circle.

## Angular Kinematics

Measure rotation cleanly in **radians** ($1\text{ full revolution} = 2\pi\text{ rad} = 360^\circ$):

- **Angular displacement**: $\theta = \dfrac{s}{r}$ (arc length divided by radius).
- **Angular velocity**: $\omega = \dfrac{d\theta}{dt} = \dfrac{2\pi}{T} = 2\pi f$ ($\text{rad/s}$).
- **Angular acceleration**: $\alpha = \dfrac{d\omega}{dt}$ ($\text{rad/s}^2$).
- **Linear-to-angular bridges**: Multiplying angular quantities by radius $r$ gives tangential distance ($s = r\theta$), tangential speed ($v = r\omega$), and tangential acceleration ($a_t = r\alpha$).

Every point on a spinning ceiling fan shares the **same** $\omega$ and $\alpha$, yet points farther from the hub sweep a much larger circle and therefore move much faster tangentially.

## Why Centripetal Acceleration Points Inward

Compare velocity vectors $\vec{v}_1$ and $\vec{v}_2$ separated by a tiny angle $\Delta\theta$ in time $\Delta t$. Their magnitudes are equal ($v$), yet $\Delta\vec{v} = \vec{v}_2 - \vec{v}_1$ points straight **toward the center** of the circle with length $\approx v\Delta\theta$:

$$a_c = \lim_{\Delta t \to 0} \frac{v\Delta\theta}{\Delta t} = v\omega = \frac{v^2}{r} = r\omega^2$$

Centripetal literally means *center-seeking*. Note that it is **not** a new magic force—some real physical interaction (tire friction, string tension, road normal force, or gravity for planets) must supply the required $F_c = mv^2/r$ inward.

## Real-Life Scientific Context

High-speed biomedical centrifuges spin test tubes inside balanced rotors at several thousand revolutions per minute. Because $a_c = r\omega^2$ grows with the square of spin rate, a compact $10\text{ cm}$ rotor running at $3000\text{ rpm}$ generates roughly $1000\,g$—separating red blood cells from plasma in minutes instead of hours.

## Worked Numerical Problems

### Worked Example 1: Car Rounding a Flat Curve

**Problem:** A car travels around a circular turn of radius $r = 50\text{ m}$ at a constant speed $v = 20\text{ m/s}$. Find its centripetal acceleration, angular velocity, and period for a full loop.

**Calculation:**

- Centripetal acceleration: $a_c = \dfrac{v^2}{r} = \dfrac{20^2}{50} = \dfrac{400}{50} = 8.0\text{ m/s}^2$.
- Angular velocity: $\omega = \dfrac{v}{r} = \dfrac{20}{50} = 0.40\text{ rad/s}$.
- Period: $T = \dfrac{2\pi}{\omega} = \dfrac{6.2832}{0.40} = 15.71\text{ s}$.

**Final Answer:** **$a_c = 8.0\text{ m/s}^2$** inward, **$\omega = 0.40\text{ rad/s}$**, **$T = 15.71\text{ s}$**.

### Worked Example 2: Biomedical Centrifuge

**Problem:** A centrifuge spins samples at $3000\text{ rpm}$ at radius $r = 0.10\text{ m}$. Calculate the angular speed and centripetal acceleration (also expressed in multiples of $g = 9.8\text{ m/s}^2$).

**Calculation:**

- Frequency: $f = \dfrac{3000}{60\text{ s}} = 50\text{ rev/s}$ ($50\text{ Hz}$).
- Angular speed: $\omega = 2\pi f = 100\pi = 314.16\text{ rad/s}$.
- Centripetal acceleration:

$$a_c = r\omega^2 = 0.10 \times (314.16)^2 = 0.10 \times 98696 = 9870\text{ m/s}^2 \approx 1007\,g$$

**Final Answer:** **$\omega = 314.16\text{ rad/s}$**, **$a_c = 9870\text{ m/s}^2 \approx 1007\,g$**.

### Worked Example 3: Accelerating Fan Wheel

**Problem:** A fan wheel starts from rest ($\omega_0 = 0$) and reaches $\omega = 120\text{ rad/s}$ in $t = 6.0\text{ s}$ under constant angular acceleration. Find $\alpha$ and the total number of revolutions completed.

**Calculation:**

- $\alpha = \dfrac{120 - 0}{6.0} = 20\text{ rad/s}^2$.
- $\theta = 0 + \frac{1}{2}(20)(6.0)^2 = 360\text{ rad}$.
- Revolutions $= \dfrac{360}{2\pi} \approx 57.3\text{ revolutions}$.

**Final Answer:** **$\alpha = 20\text{ rad/s}^2$**; **$57.3\text{ revolutions}$** ($360\text{ rad}$).

## Common Mistakes & Checkpoints

- **Plugging rpm directly into $r\omega^2$**: Always convert revolutions per minute into radians per second via $\omega = \dfrac{2\pi \times \text{rpm}}{60}$.
- **Saying acceleration is zero because speed is constant**: Direction changes continuously in uniform circular motion, so $a_c = v^2 / r \ne 0$.
- **Confusing tangent direction with inward pull**: If a string snaps mid-spin, the ball flies off straight along the **tangent** to the circle—not straight outward radially.`,
  },
];

function validateAllContent() {
  for (const mod of MODULE_OVERVIEWS) {
    assertCleanText(`Module ${mod.moduleNumber} title`, mod.title);
    assertCleanText(`Module ${mod.moduleNumber} summary`, mod.summary);
    assertCleanText(
      `Module ${mod.moduleNumber} overview`,
      mod.content_markdown
    );
    for (const kt of mod.key_takeaways) {
      assertCleanText(`Module ${mod.moduleNumber} takeaway`, kt);
    }
  }

  for (const sm of SUB_MODULES) {
    assertCleanText(`Sub-module ${sm.code} title`, sm.title);
    assertCleanText(`Sub-module ${sm.code} summary`, sm.summary);
    assertCleanText(`Sub-module ${sm.code} content`, sm.content_markdown);
    assertCleanText(`Sub-module ${sm.code} formulas`, sm.formulas_markdown);
    assertCleanText(
      `Sub-module ${sm.code} real_life_example`,
      sm.real_life_example
    );
    if (sm.content_markdown.length < MIN_CONTENT_CHARS) {
      throw new Error(
        `Depth guardrail failed: Sub-module ${sm.code} is ${sm.content_markdown.length} chars (min ${MIN_CONTENT_CHARS})`
      );
    }
  }
}

function printVerificationTable(rows) {
  console.log("\n=== Elementary Physics Part 1 Verification Table ===");
  console.log(
    `${"Code".padEnd(6)} | ${"Chars".padStart(6)} | ${"Status".padEnd(8)} | Title`
  );
  console.log("-".repeat(92));
  for (const row of rows) {
    console.log(
      `${row.code.padEnd(6)} | ${String(row.chars).padStart(6)} | ${row.status.padEnd(8)} | ${row.title}`
    );
  }
  console.log("-".repeat(92));
  console.log(`Total sub-modules verified: ${rows.length} / 12\n`);
}

async function main() {
  loadEnvLocal();
  validateAllContent();

  if (DRY_RUN) {
    const rows = SUB_MODULES.map((sm) => ({
      code: sm.code,
      chars: sm.content_markdown.length,
      status: "DRY_OK",
      title: sm.title,
    }));
    printVerificationTable(rows);
    console.log("Module overviews validated:", MODULE_OVERVIEWS.length);
    console.log("Guardrails passed: 0 emojis, 0 forbidden terms, all >= 2,200 chars.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local (or environment)."
    );
    console.error(
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part1.mjs"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Lookup Elementary Physics course
  const courseRes = await supabase
    .from("courses")
    .select("id, slug, title")
    .eq("slug", COURSE_SLUG)
    .maybeSingle();

  if (courseRes.error || !courseRes.data) {
    throw new Error(
      `Course '${COURSE_SLUG}' not found. Run supabase/migrations/021_elementary_physics_schema_and_skeleton.sql first.`
    );
  }

  const courseId = courseRes.data.id;

  // 2. Lookup Modules 1-3 and update summary + upsert overview row in public.lessons
  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [1, 2, 3]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 1-3 for elementary-physics.");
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

    // public.modules has no content_markdown column in the schema; store full chapter overview in public.lessons.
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

  // 3. Update all 12 Sub-Modules (1.1 - 3.4)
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

  printVerificationTable(verificationRows);
  console.log("All 12 Elementary Physics sub-modules (1.1-3.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
