import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 3 Content Seeder (Modules 7-10, Sub-Modules 7.1-10.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part3.mjs
 *   cd web && node scripts/seed-physics-part3.mjs --dry-run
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
// Module Chapter Overviews (M07 - M10)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 7,
    overviewSlug: "ep-m07-overview",
    title: "Structural Properties of Matter",
    summary:
      "Examine intermolecular forces, elasticity, Young/bulk/shear moduli, surface tension, capillarity, viscosity, and Bernoulli fluid flow (7.1-7.4).",
    content_markdown: String.raw`## Chapter Overview: Structural Properties of Matter

Real materials stretch, bend, flow, splash, and cling together—none behaves like a rigid mathematical point. Macroscopic behaviors such as steel cable strength, raindrops forming spheres, and airplane wings lifting off runways all grow out of short-range forces acting between atoms and molecules.

### How the Four Sub-Modules Connect

1. **7.1 Intermolecular Forces, Elasticity, Stress, Strain & Hooke's Law** links atomic bond springs to engineering stress, strain, and linear elastic limits.
2. **7.2 Moduli of Elasticity, Poisson's Ratio & Elastic Potential Energy** quantifies resistance to stretching, squeezing, and shearing, plus energy stored inside deformed structures.
3. **7.3 Surface Tension, Surface Energy, Angle of Contact & Capillarity** investigates liquid surface films, soap-bubble excess pressure, wetting angles, and sap climbing plant vessels.
4. **7.4 Fluid Dynamics: Viscosity, Stokes' Law, Terminal Velocity & Bernoulli's Principle** explores flowing liquids and gases—from thick oil drag and gentle raindrop speeds to aerodynamic wing lift.

### Study Strategy

Keep unit prefixes tidy ($\text{mm} \to 10^{-3}\text{ m}$, $\text{cm}^2 \to 10^{-4}\text{ m}^2$) and remember that area scales with radius **squared**, whereas volume scales with radius **cubed**.`,
    key_takeaways: [
      "Within the proportional limit, stress is directly proportional to strain.",
      "Young's modulus describes stretching stiffness, bulk modulus covers volume compression, and shear modulus tracks shape distortion.",
      "Soap bubbles have two liquid-air surfaces, giving twice the excess pressure of equal-radius droplets.",
      "Bernoulli's principle trades higher fluid speed for lower static pressure along a steady streamline.",
    ],
  },
  {
    moduleNumber: 8,
    overviewSlug: "ep-m08-overview",
    title: "Periodic Motion",
    summary:
      "Study oscillatory systems, simple harmonic motion equations, energy exchange, pendulums, and spring-mass oscillators across four lessons (8.1-8.4).",
    content_markdown: String.raw`## Chapter Overview: Periodic Motion

Every clock tick, heartbeat, vibrating guitar string, and swaying skyscraper repeats a rhythm in time. Simple Harmonic Motion (SHM) serves as the master blueprint for oscillations throughout physics, engineering, electronics, and quantum mechanics.

### How the Four Sub-Modules Connect

1. **8.1 Periodic & Oscillatory Motion and Characteristics of Simple Harmonic Motion** establishes the hallmark condition of SHM: restoring acceleration strictly opposite and proportional to displacement.
2. **8.2 Differential Equation of SHM, Displacement, Velocity & Acceleration** solves $\ddot{x} + \omega^2 x = 0$ into sine/cosine curves and links phase, velocity, and acceleration at every point.
3. **8.3 Energy in Simple Harmonic Motion** tracks continuous swapping between potential and kinetic energy while total oscillator energy stays fixed at $\frac{1}{2}kA^2$.
4. **8.4 Simple Pendulum, Spring-Mass Systems & Practical Applications** applies SHM directly to pendulums, mountain-top timekeeping shifts, and series/parallel spring arrays.

### Study Strategy

Anchor your intuition at the **three landmarks** of any oscillation: equilibrium ($x = 0$: max speed, zero acceleration), positive extreme ($x = +A$: zero speed, max inward acceleration), and negative extreme ($x = -A$: zero speed, max inward acceleration).`,
    key_takeaways: [
      "SHM requires acceleration strictly proportional to negative displacement: a = -omega^2 x.",
      "Velocity leads displacement by 90 degrees, and acceleration is 180 degrees out of phase with displacement.",
      "Total mechanical energy scales with amplitude squared (E = 1/2 k A^2).",
      "Simple pendulum period depends on length and local g, not bob mass (for small angles).",
    ],
  },
  {
    moduleNumber: 9,
    overviewSlug: "ep-m09-overview",
    title: "Waves",
    summary:
      "Understand progressive and standing waves, superposition, beats, resonance, sound intensity, decibels, and musical harmonics (9.1-9.4).",
    content_markdown: String.raw`## Chapter Overview: Waves

Oscillations stay in one place; **waves** carry energy and information across distance without permanently transporting matter. Ocean swells, concert acoustics, earthquake tremors, and optical signals all obey superposition, interference, and resonance.

### How the Four Sub-Modules Connect

1. **9.1 Mechanical Waves, Transverse & Longitudinal Waves and Progressive Wave Equation** compares particle vibrations to travel direction and decodes traveling wave equations $y(x,t)$.
2. **9.2 Superposition of Waves, Stationary Waves & Nodes/Antinodes** explains how opposing identical waves lock into standing waves with zero-motion nodes and peak-motion antinodes.
3. **9.3 Beats, Free & Forced Vibrations and Resonance** uses close-frequency interference to tune musical instruments and explains dramatic amplitude growth at resonant driving frequencies.
4. **9.4 Sound Intensity, Decibel Scale, Musical Harmonics, Vibrating Strings & Organ Pipes** measures loudness logarithmically and predicts exact harmonic notes in guitar strings and wind tubes.

### Study Strategy

Memorize two quick spacing checks for standing waves: **node-to-node** equals $\lambda/2$, and **node-to-adjacent-antinode** equals $\lambda/4$.`,
    key_takeaways: [
      "Wave speed v = f * lambda depends on the medium's properties, whereas frequency stays set by the source.",
      "Two waves interfering in phase reinforce; waves 180 degrees out of phase cancel.",
      "Beat frequency equals the absolute difference |f1 - f2| between two close tones.",
      "Every +10 dB step multiplies sound intensity by a factor of 10.",
    ],
  },
  {
    moduleNumber: 10,
    overviewSlug: "ep-m10-overview",
    title: "Ideal Gas and Kinetic Theory of Gases",
    summary:
      "Link macroscopic gas laws to molecular collisions, RMS speed, degrees of freedom, mean free path, dew point, and relative humidity (10.1-10.4).",
    content_markdown: String.raw`## Chapter Overview: Ideal Gas and Kinetic Theory of Gases

How can trillions of invisible, colliding air molecules produce steady tire pressure, predictable weather fronts, and morning dew? Kinetic theory bridges microscopic Newtonian collisions directly to macroscopic pressure, volume, temperature, and humidity.

### How the Four Sub-Modules Connect

1. **10.1 Gas Laws and the Ideal Gas Equation** unites Boyle's, Charles's, and Gay-Lussac's rules into $PV = nRT$ with absolute Kelvin temperature.
2. **10.2 Kinetic Theory of Gases, Pressure Equation & RMS Velocity** derives gas pressure from elastic wall impacts and ties average molecular kinetic energy strictly to temperature.
3. **10.3 Degrees of Freedom, Equipartition of Energy & Mean Free Path** distributes thermal energy among molecular motions and calculates average travel distance between collisions.
4. **10.4 Saturated Vapor, Dew Point, Relative Humidity & Hygrometry** connects condensation equilibrium, morning dew formation, and wet-dry bulb humidity readings.

### Study Strategy

Always convert Celsius to **Kelvin** ($T = t + 273.15$, or $+273$ where stated) before using **any** gas law or RMS speed formula!`,
    key_takeaways: [
      "Every ideal-gas relationship requires absolute temperature in Kelvin.",
      "Average translational kinetic energy per molecule equals (3/2) k_B T regardless of molecular mass.",
      "Lighter gas molecules move faster than heavier ones at the same temperature.",
      "Relative humidity compares actual water-vapor pressure against saturation vapor pressure at the same air temperature.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 16 Complete Sub-Modules (7.1 through 10.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // =========================================================================
  // MODULE 7: Structural Properties of Matter
  // =========================================================================
  {
    code: "7.1",
    slug: "ep-7-1-intermolecular-forces-elasticity-hookes-law",
    title: "Intermolecular Forces, Elasticity, Stress, Strain & Hooke's Law",
    summary:
      "Explain how atomic bonds resist deformation and relate tensile, compressive, and shear stress to strain within the elastic limit.",
    estimated_minutes: 21,
    real_life_example:
      "Engineers size steel elevator cables and suspension bridge strands strictly within the elastic proportional limit so heavy loads never leave permanent stretching once removed.",
    formulas_markdown: String.raw`- **Normal / Tensile Stress**: $\sigma = \dfrac{F}{A}$ ($\text{N/m}^2 = \text{Pa}$, dimension $[ML^{-1}T^{-2}]$).
- **Longitudinal Strain**: $\varepsilon = \dfrac{\Delta L}{L}$ (dimensionless).
- **Volume Strain**: $\dfrac{\Delta V}{V}$ (dimensionless); **Shear Strain**: $\theta = \dfrac{\Delta x}{L}$ (radians).
- **Hooke's Law**: $\text{Stress} \propto \text{Strain} \implies \sigma = E\,\varepsilon$ (valid within proportional limit).
- **Breaking Stress**: $\sigma_B = \dfrac{F_{\max}}{A}$ (depends only on material, NOT length).`,
    content_markdown: String.raw`## Why It Matters

Pull gently on a rubber band or a guitar string and it snaps back cleanly to its original length. Bend a paperclip too far and it stays permanently twisted. **Elasticity**—the tendency of solids to restore their shape after removing deforming forces—determines which alloys hold skyscrapers upright and which polymers shatter on impact.

## Intermolecular Forces: Microscopic Springs

Atoms in a solid sit at an equilibrium spacing $r_0$ where attractive forces and short-range repulsive forces cancel out:
- Pull atoms farther apart ($r > r_0$) and net **attraction** pulls them back together.
- Push atoms closer ($r < r_0$) and strong **repulsion** pushes them back out.

That force curve acts nearly like a tiny stiff spring near $r_0$, explaining why solid bars resist both stretching and compression.

## Stress, Strain, and Hooke's Law

Because a thick beam easily holds more force than a thin wire of the exact same metal, physics normalizes force by cross-sectional area ($A$) and extension by original length ($L$):

- **Stress** ($\sigma = F/A$): Internal restoring force per unit area (SI unit: $\text{Pa} = \text{N/m}^2$).
- **Strain** ($\varepsilon = \Delta L / L$): Fractional deformation (pure ratio, no units).

Within the **proportional limit**, Robert Hooke established a clean linear law:

$$\frac{\text{Stress}}{\text{Strain}} = \text{Constant (Modulus of Elasticity)}$$

### Key Points Along a Metal Stress-Strain Curve

| Region / Point | Behavior | Practical Meaning |
| :--- | :--- | :--- |
| **Proportional Limit** | Straight line ($\sigma \propto \varepsilon$) | Hooke's law holds precisely |
| **Elastic Limit (Yield)** | Returns to $L$ if unloaded; past it, permanent set | Safe structural design stays well below here |
| **Ultimate Tensile Strength** | Peak stress supported before necking | Maximum load capacity indicator |
| **Fracture Point** | Wire snaps cleanly | Structural failure |

## Real-Life Scientific Context

Civil engineers specify a generous **factor of safety** (typically 3 to 5 for elevators and bridges) so daily passenger and wind stresses stay deeply inside the linear elastic zone, ensuring cables never creep or snap under rare peak loads.

## Worked Numerical Problems

### Worked Example 1: Tensile Stress and Strain in a Wire

**Problem:** A $2.0\text{ m}$ steel wire of diameter $1.0\text{ mm}$ supports a load creating tension $F = 157\text{ N}$ and stretches by $\Delta L = 2.0\text{ mm}$. Find the tensile stress and strain.

**Given:** $L = 2.0\text{ m}$, $r = 0.50\text{ mm} = 5.0 \times 10^{-4}\text{ m}$, $F = 157\text{ N}$, $\Delta L = 2.0 \times 10^{-3}\text{ m}$.

**Calculation:**

$$A = \pi r^2 = \pi(5.0 \times 10^{-4})^2 = 7.854 \times 10^{-7}\text{ m}^2$$

$$\sigma = \frac{F}{A} = \frac{157}{7.854 \times 10^{-7}} = 2.00 \times 10^8\text{ Pa} = 200\text{ MPa}$$

$$\varepsilon = \frac{\Delta L}{L} = \frac{2.0 \times 10^{-3}}{2.0} = 1.0 \times 10^{-3}$$

**Final Answer:** Stress **$200\text{ MPa}$**; strain **$1.0 \times 10^{-3}$** (unitless).

### Worked Example 2: Scaling Breaking Force with Radius

**Problem:** A copper wire of radius $r$ breaks under a pull of $500\text{ N}$. What breaking force is required for a wire of the same copper with **double** the radius ($2r$) and triple the length?

**Calculation:**

Breaking stress $\sigma_B$ depends strictly on the material, not length. Doubling radius multiplies cross-sectional area by $2^2 = 4$:

$$F'_{\max} = \sigma_B A' = \sigma_B (4A) = 4 F_{\max} = 4(500\text{ N}) = 2000\text{ N}$$

**Final Answer:** Breaking force increases to **$2000\text{ N}$** (independent of length).

## Common Mistakes & Checkpoints

- **Calling steel "less elastic" than rubber**: In physics, **elasticity measures restoring stiffness**—steel requires far larger stress for the same tiny strain, so steel is far **more elastic** than rubber!
- **Forgetting to square radius inside $A = \pi r^2$**: Always convert diameter to radius in meters before computing area.
- **Writing units on strain**: Strain is length/length, strictly dimensionless.`,
  },
  {
    code: "7.2",
    slug: "ep-7-2-moduli-of-elasticity-poissons-ratio",
    title: "Moduli of Elasticity, Poisson's Ratio & Elastic Potential Energy",
    summary:
      "Calculate Young's, bulk, and shear moduli, lateral contraction ratios, and strain energy stored inside stretched materials.",
    estimated_minutes: 21,
    real_life_example:
      "Suspension bridge cables depend on steel's huge Young's modulus (~200 GPa) to limit sag across kilometer spans, while rubber bridge bearings exploit high Poisson's ratio (~0.5) to cushion thermal expansion.",
    formulas_markdown: String.raw`- **Young's Modulus**: $Y = \dfrac{F/A}{\Delta L / L} = \dfrac{FL}{A\Delta L}$ ($\text{Pa}$).
- **Bulk Modulus**: $B = -\dfrac{\Delta P}{\Delta V / V}$ ($\text{Pa}$); compressibility $K = 1/B$.
- **Shear (Rigidity) Modulus**: $\eta = \dfrac{F/A}{\theta}$ ($\text{Pa}$).
- **Poisson's Ratio**: $\nu = -\dfrac{\Delta d / d}{\Delta L / L}$ (theoretical bounds $-1 < \nu \le 0.5$; typical metals $0.25\text{-}0.35$).
- **Elastic Potential Energy**: $U = \dfrac{1}{2}F\Delta L = \dfrac{1}{2}\sigma\varepsilon V$ (energy density $u = \dfrac{1}{2}\sigma\varepsilon = \dfrac{\sigma^2}{2Y}$).`,
    content_markdown: String.raw`## Why It Matters

Not every force stretches a wire in one line: deep-sea submarines experience crushing pressure from all sides, and earthquake waves shear building columns sideways. Three distinct elastic moduli—plus Poisson's ratio—capture every deformation mode cleanly.

## Comparing the Three Elastic Moduli

| Modulus | Type of Deformation | Formula | Typical Example |
| :--- | :--- | :--- | :--- |
| **Young's ($Y$)** | Linear stretch / compression | $Y = \dfrac{FL}{A\Delta L}$ | Steel cable ($Y \approx 2.0 \times 10^{11}\text{ Pa}$) |
| **Bulk ($B$)** | Uniform volume squeeze (solids, liquids, gases) | $B = -\dfrac{\Delta P}{\Delta V / V}$ | Water under ocean pressure ($B \approx 2.2 \times 10^9\text{ Pa}$) |
| **Shear ($\eta$)** | Tangential twist / layer slide | $\eta = \dfrac{F/A}{\theta}$ | Steel driveshaft, book pushed sideways |

Note the minus sign in $B$: raising external pressure ($\Delta P > 0$) shrinks volume ($\Delta V < 0$), keeping $B$ positive!

## Poisson's Ratio ($\nu$)

Stretch a rubber strip lengthwise and notice it gets visibly thinner sideways! **Poisson's ratio** measures the magnitude of lateral contraction strain divided by longitudinal stretch strain:

$$\nu = -\frac{\varepsilon_{\text{lateral}}}{\varepsilon_{\text{longitudinal}}} = -\frac{\Delta d / d}{\Delta L / L}$$

For nearly incompressible rubber, $\nu \approx 0.50$; for steel and aluminum, $\nu \approx 0.30$; for cork (ideal for bottle stoppers!), $\nu \approx 0$—pushing cork into a bottleneck barely widens it!

## Elastic Potential Energy

Stretching a wire slowly from $0$ to $\Delta L$ raises restoring force linearly from $0$ to $F$, storing energy equal to the triangle area:

$$U = \frac{1}{2}F\Delta L = \frac{1}{2}\left(\frac{F}{A}\right)\left(\frac{\Delta L}{L}\right)(AL) = \frac{1}{2}\sigma\varepsilon V$$

Dividing by wire volume $V = AL$ gives **energy density** $u = \frac{1}{2}\sigma\varepsilon = \frac{1}{2}Y\varepsilon^2 = \frac{\sigma^2}{2Y}$ ($\text{J/m}^3$).

## Real-Life Scientific Context

A steel suspension bridge cable stores elastic energy every time heavy trucks roll across the deck. Engineers use Young's modulus to predict exact cable stretch down to millimeters and keep dynamic sway well damped.

## Worked Numerical Problems

### Worked Example 1: Bridge Cable Stretch and Stored Energy

**Problem:** A $20\text{ m}$ steel cable of cross-sectional area $A = 4.0 \times 10^{-4}\text{ m}^2$ ($Y = 2.0 \times 10^{11}\text{ Pa}$) carries a tension $F = 8.0 \times 10^4\text{ N}$. Find the elongation $\Delta L$ and stored elastic energy $U$.

**Calculation:**

$$\Delta L = \frac{FL}{AY} = \frac{(8.0 \times 10^4)(20)}{(4.0 \times 10^{-4})(2.0 \times 10^{11})} = \frac{1.6 \times 10^6}{8.0 \times 10^7} = 0.020\text{ m} = 2.0\text{ cm}$$

$$U = \frac{1}{2}F\Delta L = 0.5(8.0 \times 10^4)(0.020) = 800\text{ J}$$

**Final Answer:** Elongation **$2.0\text{ cm}$**; stored energy **$800\text{ J}$**.

### Worked Example 2: Computing Poisson's Ratio

**Problem:** A $1.0\text{ m}$ metal rod of diameter $2.0\text{ cm}$ stretches by $1.0\text{ mm}$ under tension while its diameter shrinks by $0.0060\text{ mm}$. Find Poisson's ratio $\nu$.

**Calculation:**

$$\varepsilon_{\text{long}} = \frac{1.0 \times 10^{-3}\text{ m}}{1.0\text{ m}} = 1.0 \times 10^{-3}, \qquad \varepsilon_{\text{lat}} = \frac{-0.0060\text{ mm}}{20\text{ mm}} = -3.0 \times 10^{-4}$$

$$\nu = -\frac{-3.0 \times 10^{-4}}{1.0 \times 10^{-3}} = 0.30$$

**Final Answer:** **$\nu = 0.30$** (unitless, typical for structural metals).

### Worked Example 3: Water Compression Under High Pressure

**Problem:** Take bulk modulus of water $B = 2.2 \times 10^9\text{ Pa}$. If $2.0\text{ m}^3$ of water experiences pressure rise $\Delta P = 1.1 \times 10^7\text{ Pa}$, find its volume change $\Delta V$.

**Calculation:**

$$\Delta V = -V\frac{\Delta P}{B} = -(2.0)\frac{1.1 \times 10^7}{2.2 \times 10^9} = -2.0(5.0 \times 10^{-3}) = -0.010\text{ m}^3$$

**Final Answer:** Volume decreases by **$0.010\text{ m}^3$** ($10\text{ liters}$, just $0.5\%$!).

## Common Mistakes & Checkpoints

- **Omitting the factor $\frac{1}{2}$ in elastic energy**: Using $F\Delta L$ instead of $\frac{1}{2}F\Delta L$ ignores that force started at $0$ and ramped up linearly.
- **Expecting liquids to have Young's or shear modulus**: Static liquids support only **bulk** compression ($Y = \eta = 0$).
- **Reporting $\nu > 0.5$**: No ordinary isotropic solid exceeds $0.5$ (that would violate volume positivity under squeeze).`,
  },
  {
    code: "7.3",
    slug: "ep-7-3-surface-tension-angle-of-contact-capillarity",
    title: "Surface Tension, Surface Energy, Angle of Contact & Capillarity",
    summary:
      "Connect molecular cohesion to liquid surface energy, droplet excess pressure, wetting angles, and rise or depression in capillary tubes.",
    estimated_minutes: 21,
    real_life_example:
      "Water striders walk effortlessly across calm pond surfaces without breaking the cohesive molecular skin, while narrow xylem tubes pull groundwater upward inside tall trees through capillary action.",
    formulas_markdown: String.raw`- **Surface Tension**: $T = \dfrac{F}{L}$ ($\text{N/m}$, dimension $[MT^{-2}]$).
- **Surface Energy**: $W = T\,\Delta A$ (use $2\times$ area change for soap films having two free faces!).
- **Excess Pressure Inside Curved Surfaces**:
  - Liquid drop / air bubble in liquid (1 surface): $\Delta P = \dfrac{2T}{r}$
  - Soap bubble in air (2 surfaces): $\Delta P = \dfrac{4T}{r}$
- **Capillary Rise / Depression (Jurin's Law)**: $h = \dfrac{2T\cos\theta}{\rho g r}$.`,
    content_markdown: String.raw`## Why It Matters

Why do tiny raindrops form smooth spheres instead of cubes? Why does water soak effortlessly into a paper towel while mercury beads up and rolls off glass without wetting it? Every answer stems from **surface tension**—unbalanced inward attraction acting on liquid molecules at an exposed boundary.

## Molecular Origin & Surface Energy

Deep inside a glass of water, a molecule gets tugged equally in all directions by neighbors—net force zero. Right at the air-water surface, neighbors sit only beneath and sideways, creating a net **inward pull**. The surface naturally shrinks to the smallest possible area (a sphere for free droplets!) and behaves like a taut elastic membrane:

$$T = \frac{F}{L} \quad (\text{N/m})$$

Expanding that boundary by area $\Delta A$ forces interior molecules up to the surface against inward attraction, storing **surface energy** $W = T\,\Delta A$. Numerically, surface energy per unit area ($\text{J/m}^2$) equals surface tension ($\text{N/m}$).

## Angle of Contact ($\theta$) and Capillarity

Compare **cohesion** (attraction between like liquid molecules) against **adhesion** (attraction between liquid and solid container walls):

| Liquid-Solid Pair | Adhesion vs. Cohesion | Contact Angle $\theta$ | Meniscus Shape | Narrow Tube Behavior |
| :--- | :--- | :--- | :--- | :--- |
| Clean water on glass | Adhesion > Cohesion | Acute ($\theta < 90^\circ$, $\approx 0^\circ$) | Concave upward | **Rises** ($h > 0$) |
| Mercury on glass | Cohesion > Adhesion | Obtuse ($\theta > 90^\circ$, $\approx 135^\circ$) | Convex upward | **Depresses** ($h < 0$) |

Balancing upward vertical tension force ($2\pi r T\cos\theta$) against the weight of the lifted liquid column ($\pi r^2 h\rho g$) yields **capillary height**:

$$h = \frac{2T\cos\theta}{\rho g r}$$

Notice $h \propto 1/r$: halving the tube radius doubles the capillary rise!

## Real-Life Scientific Context

Insects such as water striders distribute their tiny body weight across water-repellent legs, indenting—never piercing—the pond's cohesive skin. Inside vascular plants, microscopic xylem vessels help draw soil moisture upward alongside transpiration pull, while cotton wicks draw oil or water cleanly through narrow fiber pores.

## Worked Numerical Problems

### Worked Example 1: Capillary Rise of Water in Glass

**Problem:** A clean glass capillary tube of radius $r = 0.50\text{ mm}$ dips vertically into water ($T = 0.073\text{ N/m}$, $\rho = 1000\text{ kg/m}^3$, $\theta = 0^\circ$, $g = 9.8\text{ m/s}^2$). How high does water rise?

**Calculation:**

$$h = \frac{2(0.073)\cos 0^\circ}{(1000)(9.8)(5.0 \times 10^{-4})} = \frac{0.146}{4.90} = 0.0298\text{ m} = 2.98\text{ cm}$$

**Final Answer:** Water rises **$2.98\text{ cm}$** above the outer level.

### Worked Example 2: Work to Expand a Soap Film

**Problem:** A soap film stretched across a wire frame ($T = 0.030\text{ N/m}$) increases its frame area from $20\text{ cm}^2$ to $50\text{ cm}^2$. Compute the work required.

**Calculation:**

Because a soap film has **two** free air surfaces (front and back):

$$\Delta A_{\text{total}} = 2 \times (50 - 20)\text{ cm}^2 = 60\text{ cm}^2 = 6.0 \times 10^{-3}\text{ m}^2$$

$$W = T\,\Delta A_{\text{total}} = 0.030 \times 6.0 \times 10^{-3} = 1.8 \times 10^{-4}\text{ J}$$

**Final Answer:** **$1.8 \times 10^{-4}\text{ J}$**.

### Worked Example 3: Excess Pressure — Soap Bubble vs. Raindrop

**Problem:** Compare the excess internal pressure inside a soap bubble and a liquid droplet both of radius $r = 2.0\text{ mm}$ and surface tension $T = 0.030\text{ N/m}$.

**Calculation:**

- Soap bubble (2 surfaces): $\Delta P = \dfrac{4T}{r} = \dfrac{4(0.030)}{2.0 \times 10^{-3}} = 60\text{ Pa}$.
- Liquid drop (1 surface): $\Delta P = \dfrac{2T}{r} = \dfrac{2(0.030)}{2.0 \times 10^{-3}} = 30\text{ Pa}$.

**Final Answer:** Soap bubble **$60\text{ Pa}$**; liquid droplet **$30\text{ Pa}$**.

## Common Mistakes & Checkpoints

- **Forgetting the factor of 2 for soap films and 4 for soap bubbles**: Always count how many liquid-air interfaces exist!
- **Assuming hotter water has higher surface tension**: Heating increases molecular agitation, weakening cohesion and **lowering** surface tension (one reason warm soapy water cleans clothes better!).
- **Confusing diameter and radius in $h = 2T\cos\theta / (\rho g r)$**: Always divide diameter by 2 first.`,
  },
  {
    code: "7.4",
    slug: "ep-7-4-viscosity-stokes-bernoulli",
    title: "Fluid Dynamics: Viscosity, Stokes' Law, Terminal Velocity & Bernoulli's Principle",
    summary:
      "Analyze viscous drag on falling spheres, terminal speed, streamline continuity, and pressure-velocity trade-offs in moving fluids.",
    estimated_minutes: 22,
    real_life_example:
      "Without air viscosity and Stokes' drag slowing raindrops to a gentle terminal speed, a storm from 2 km altitude would strike Earth like a hail of bullets—while curved airplane wings harness Bernoulli's pressure drop to generate tons of lift.",
    formulas_markdown: String.raw`- **Newton's Viscosity Law**: $F = \eta A \dfrac{dv}{dy}$ ($\eta$ unit: $\text{Pa}\cdot\text{s} = \text{kg/(m}\cdot\text{s)}$, $1\text{ poise} = 0.1\text{ Pa}\cdot\text{s}$).
- **Stokes' Drag Force (sphere of radius $r$ in laminar flow)**: $F_d = 6\pi\eta r v$.
- **Terminal Velocity**: $v_T = \dfrac{2r^2(\rho_s - \rho_f)g}{9\eta}$.
- **Continuity Equation (incompressible flow)**: $A_1 v_1 = A_2 v_2$.
- **Bernoulli's Equation (steady, inviscid, incompressible streamline)**:
  $$P + \frac{1}{2}\rho v^2 + \rho g h = \text{constant}$$`,
    content_markdown: String.raw`## Why It Matters

Pour honey beside water and you instantly witness **viscosity**—internal friction resisting sliding fluid layers. Watch a skydiver reach steady speed or watch air rush over an airplane wing and you see fluid forces deciding safety and flight.

## Viscosity, Stokes' Law, and Terminal Velocity

Moving liquid layers rub past neighboring layers with tangential drag proportional to area $A$ and velocity gradient $dv/dy$:

$$F = \eta A\frac{dv}{dy}$$

Here $\eta$ is the **coefficient of viscosity** ($\text{Pa}\cdot\text{s}$). Heating liquids sharply *lowers* $\eta$ (warm syrup flows quickly), whereas heating gases *raises* $\eta$ (faster molecular momentum transfer between layers!).

When a small sphere of radius $r$ and density $\rho_s$ falls through a viscous fluid of density $\rho_f$, **Stokes' Law** gives drag $F_d = 6\pi\eta r v$. As speed climbs, upward drag plus buoyancy equals downward weight ($a = 0$), locking the object onto a constant **terminal velocity** $v_T$:

$$6\pi\eta r v_T + \frac{4}{3}\pi r^3\rho_f g = \frac{4}{3}\pi r^3\rho_s g \implies v_T = \frac{2r^2(\rho_s - \rho_f)g}{9\eta}$$

Notice $v_T \propto r^2$—tiny mist droplets hover almost motionless in fog, while large raindrops fall noticeably faster.

## Continuity and Bernoulli's Principle

For steady, incompressible streamline flow in a pipe:
1. **Continuity** (mass conservation): Narrowing cross-section forces fluid to speed up: $A_1 v_1 = A_2 v_2$.
2. **Bernoulli's Equation** (energy conservation per unit volume):

$$P + \frac{1}{2}\rho v^2 + \rho g h = \text{constant}$$

On a level streamline ($h_1 = h_2$), **where fluid speed increases, static pressure drops**! This explains spray atomizers, roof uplift during cyclones, curveballs, and aircraft wings (faster air above the wing produces lower pressure above than below, generating upward lift).

## Real-Life Scientific Context

A raindrop falling from $2000\text{ m}$ in vacuum would hit the ground at nearly $200\text{ m/s}$ ($720\text{ km/h}$!). Air drag caps real mist and drizzle drops at just a few $\text{m/s}$, keeping rainfall gentle enough for leaves and skin to survive.

## Worked Numerical Problems

### Worked Example 1: Terminal Velocity of a Small Raindrop

**Problem:** Find the terminal velocity of a small drizzle drop of radius $r = 0.10\text{ mm}$ ($\rho_s = 1000\text{ kg/m}^3$) falling through air ($\rho_a = 1.2\text{ kg/m}^3$, $\eta = 1.8 \times 10^{-5}\text{ Pa}\cdot\text{s}$, $g = 9.8\text{ m/s}^2$).

**Calculation:**

$$v_T = \frac{2(1.0 \times 10^{-4})^2(1000 - 1.2)(9.8)}{9(1.8 \times 10^{-5})} = \frac{1.958 \times 10^{-4}}{1.62 \times 10^{-4}} = 1.21\text{ m/s}$$

**Final Answer:** **$v_T = 1.21\text{ m/s}$** (gentle drizzle!).

### Worked Example 2: Pressure Drop in a Horizontal Constriction

**Problem:** Water ($\rho = 1000\text{ kg/m}^3$) enters a horizontal pipe at $v_1 = 2.0\text{ m/s}$ and pressure $P_1 = 150\text{ kPa}$, then flows into a narrower section whose radius is **half** the original radius. Find $v_2$ and $P_2$.

**Calculation:**

Halving radius reduces area by $4\times$ ($A_2 = A_1/4$), so $v_2 = 4v_1 = 8.0\text{ m/s}$.

$$P_2 = P_1 + \frac{1}{2}\rho(v_1^2 - v_2^2) = 1.50 \times 10^5 + 500(4 - 64) = 1.20 \times 10^5\text{ Pa} = 120\text{ kPa}$$

**Final Answer:** **$v_2 = 8.0\text{ m/s}$**; **$P_2 = 120\text{ kPa}$**.

### Worked Example 3: Aerodynamic Lift on an Aircraft Wing

**Problem:** Air ($\rho = 1.2\text{ kg/m}^3$) passes over a wing of total area $A = 30\text{ m}^2$ at $70\text{ m/s}$ above and $60\text{ m/s}$ below. Estimate the net upward lift force.

**Calculation:**

$$\Delta P = \frac{1}{2}(1.2)(70^2 - 60^2) = 0.6(4900 - 3600) = 780\text{ Pa}$$

$$F_{\text{lift}} = \Delta P \cdot A = 780 \times 30 = 23{,}400\text{ N} = 23.4\text{ kN}$$

**Final Answer:** Net upward lift is **$23.4\text{ kN}$**.

## Common Mistakes & Checkpoints

- **Thinking faster flow means higher static pressure**: Bernoulli states the exact opposite on a level streamline—higher $v$ drops $P$.
- **Converting poise wrongly**: $1\text{ Pa}\cdot\text{s} = 10\text{ poise}$ (so $1\text{ poise} = 0.1\text{ Pa}\cdot\text{s}$).
- **Applying Stokes' law to large turbulent boulders**: $6\pi\eta r v$ applies strictly to smooth, slow, **laminar** flow.`,
  },

  // =========================================================================
  // MODULE 8: Periodic Motion
  // =========================================================================
  {
    code: "8.1",
    slug: "ep-8-1-periodic-oscillatory-shm-characteristics",
    title: "Periodic & Oscillatory Motion and Characteristics of Simple Harmonic Motion",
    summary:
      "Recognize repeating motion, define amplitude, period, frequency, and phase, and verify the restoring-force rule behind SHM.",
    estimated_minutes: 20,
    real_life_example:
      "Quartz crystals inside wristwatches and smartphones vibrate millions of times per second in ultra-stable simple harmonic motion, keeping accurate time far better than mechanical springs.",
    formulas_markdown: String.raw`- **Defining Law of SHM**: $F = -kx \implies a = -\omega^2 x$ (where $\omega = \sqrt{k/m}$).
- **Period & Frequency**: $T = \dfrac{1}{f} = \dfrac{2\pi}{\omega}$, $\quad f = \dfrac{\omega}{2\pi}$ ($\text{Hz}$).
- **Maximum Speed & Acceleration**: $v_{\max} = \omega A$ (at $x = 0$), $\quad a_{\max} = \omega^2 A$ (at $x = \pm A$).`,
    content_markdown: String.raw`## Why It Matters

Not every repeating movement is simple harmonic: Earth orbiting the Sun is **periodic**, yet it does not bounce back and forth across a resting center. A vibrating guitar string, piston, or pendulum swings back and forth around equilibrium—**oscillatory motion**. The cleanest, purest oscillation of all is **Simple Harmonic Motion (SHM)**, the mathematical backbone of waves and electronics.

## Core Characteristics of SHM

An object performs SHM whenever a net **restoring force** acts back toward equilibrium with size directly proportional to displacement $x$:

$$F = -kx \implies a = -\frac{k}{m}x = -\omega^2 x$$

Notice two essential conditions:
1. Acceleration always points **opposite** displacement (the minus sign pulls the object back home).
2. Acceleration magnitude grows linearly with $|x|$.

### Essential Terminology

- **Amplitude ($A$)**: Maximum displacement from equilibrium (always positive, in meters).
- **Time Period ($T$)**: Duration of one full back-and-forth cycle (seconds).
- **Frequency ($f = 1/T$)**: Complete cycles per second ($\text{Hz} = \text{s}^{-1}$).
- **Angular Frequency ($\omega = 2\pi f = 2\pi/T$)**: Radians of phase swept per second ($\text{rad/s}$).
- **Phase ($\phi = \omega t + \delta$)**: Instantaneous stage of the cycle (specifies both location and travel direction).

## Real-Life Scientific Context

Inside every modern phone and wristwatch, a tiny tuned quartz crystal oscillates mechanically at $32{,}768\text{ Hz}$ or several megahertz. Because its restoring elasticity stays extraordinarily linear, the vibration period remains stable across millions of cycles—powering digital clocks and radio frequencies.

## Worked Numerical Problems

### Worked Example 1: Maximum Speed and Acceleration

**Problem:** A speaker cone vibrates in SHM with amplitude $A = 0.050\text{ m}$ and frequency $f = 2.0\text{ Hz}$. Calculate its angular frequency, period, $v_{\max}$, and $a_{\max}$.

**Calculation:**

- $T = \dfrac{1}{2.0} = 0.50\text{ s}$; $\omega = 2\pi(2.0) = 4\pi = 12.57\text{ rad/s}$.
- $v_{\max} = \omega A = 12.57(0.050) = 0.628\text{ m/s}$ (at equilibrium $x = 0$).
- $a_{\max} = \omega^2 A = (12.57)^2(0.050) = 7.90\text{ m/s}^2$ (at extremes $x = \pm A$).

**Final Answer:** **$\omega = 12.57\text{ rad/s}$**, **$T = 0.50\text{ s}$**, **$v_{\max} = 0.628\text{ m/s}$**, **$a_{\max} = 7.90\text{ m/s}^2$**.

### Worked Example 2: Hanging Mass & Spring Period

**Problem:** Hanging a $0.50\text{ kg}$ block gently stretches a light vertical spring by $x_0 = 4.9\text{ cm}$ at equilibrium ($g = 9.8\text{ m/s}^2$). Find the spring constant $k$ and oscillation period $T$ when nudged vertically.

**Calculation:**

- At equilibrium, $kx_0 = mg \implies k = \dfrac{0.50(9.8)}{0.049} = 100\text{ N/m}$.
- $\omega = \sqrt{k/m} = \sqrt{100/0.50} = 14.14\text{ rad/s}$.
- $T = \dfrac{2\pi}{\omega} = \dfrac{6.2832}{14.14} = 0.444\text{ s}$.

**Final Answer:** **$k = 100\text{ N/m}$**; period **$T = 0.444\text{ s}$**.

## Common Mistakes & Checkpoints

- **Calling all periodic motion SHM**: Uniform circular motion repeats periodically, though its *projection* onto one straight diameter IS SHM.
- **Forgetting that equilibrium passes at *maximum* speed**: Acceleration is zero at $x = 0$, not velocity!
- **Dropping the minus sign in $a = -\omega^2 x$**: Without the minus sign, the object would accelerate away exponentially instead of oscillating.`,
  },
  {
    code: "8.2",
    slug: "ep-8-2-differential-equation-shm",
    title: "Differential Equation of SHM, Displacement, Velocity & Acceleration",
    summary:
      "Formulate the governing differential equation of SHM and compute position, velocity, and acceleration at any phase angle.",
    estimated_minutes: 20,
    real_life_example:
      "Suspension engineers tune car shock absorbers by solving the SHM differential equation with damping added, ensuring the cabin returns smoothly to level after hitting a speed bump without endless bouncing.",
    formulas_markdown: String.raw`- **Differential Equation of SHM**: $\dfrac{d^2x}{dt^2} + \omega^2 x = 0$.
- **Displacement**: $x(t) = A\sin(\omega t + \delta)$ (or $A\cos(\omega t + \delta')$).
- **Velocity**: $v(t) = \dfrac{dx}{dt} = \omega A\cos(\omega t + \delta) = \pm\omega\sqrt{A^2 - x^2}$.
- **Acceleration**: $a(t) = \dfrac{dv}{dt} = -\omega^2 A\sin(\omega t + \delta) = -\omega^2 x$.
- **Phase Leads**: Velocity leads $x$ by $\pi/2$ ($90^\circ$); acceleration leads $x$ by $\pi$ ($180^\circ$).`,
    content_markdown: String.raw`## Why It Matters

To predict exactly *where* a vibrating beam sits at $t = 0.37\text{ s}$, qualitative words fall short. Writing Newton's second law as a compact **second-order differential equation** reveals the exact sinusoidal formula powering acoustics, alternating current, and mechanical vibrations.

## Solving the Differential Equation

Start from $ma = -kx$:

$$m\frac{d^2x}{dt^2} + kx = 0 \implies \frac{d^2x}{dt^2} + \omega^2 x = 0 \qquad \left(\omega = \sqrt{\frac{k}{m}}\right)$$

What function differentiates twice to give **negative itself** scaled by $\omega^2$? Sine and cosine! The general solution is:

$$x(t) = A\sin(\omega t + \delta)$$

where $A$ is amplitude and $\delta$ is the **initial phase (epoch)** set by starting position and direction at $t = 0$.

## Velocity, Acceleration & Phase Relationships

Differentiating step by step:

$$v(t) = \omega A\cos(\omega t + \delta) = \omega A\sin\!\left(\omega t + \delta + \frac{\pi}{2}\right)$$

$$a(t) = -\omega^2 A\sin(\omega t + \delta) = -\omega^2 x$$

Using $\cos^2\phi = 1 - \sin^2\phi$ removes time $t$ cleanly:

$$v = \pm\omega\sqrt{A^2 - x^2}$$

| Position | Displacement $x$ | Speed $|v|$ | Acceleration $a$ |
| :--- | :--- | :--- | :--- |
| Mean position | $0$ | $\omega A$ (maximum) | $0$ |
| Positive extreme | $+A$ | $0$ | $-\omega^2 A$ |
| Negative extreme | $-A$ | $0$ | $+\omega^2 A$ |

## Real-Life Scientific Context

Automotive engineers add a viscous damping term ($b\frac{dx}{dt}$) to the SHM differential equation to design **critically damped** suspension systems—eliminating prolonged bouncing after potholes while still absorbing sharp jolts softly.

## Worked Numerical Problems

### Worked Example 1: Decoding a Displacement Equation

**Problem:** An oscillator obeys $x(t) = 0.12\sin\!\left(20t + \frac{\pi}{6}\right)\text{ m}$. Find (a) $A, \omega, T, f$, and (b) speed and acceleration magnitude when $x = 0.060\text{ m}$.

**Calculation:**

- (a) $A = 0.12\text{ m}$, $\omega = 20\text{ rad/s}$, $T = \dfrac{2\pi}{20} = 0.314\text{ s}$, $f = \dfrac{1}{T} = 3.18\text{ Hz}$.
- (b) $|v| = 20\sqrt{(0.12)^2 - (0.060)^2} = 20\sqrt{0.0108} = 20(0.1039) = 2.08\text{ m/s}$.
- $|a| = \omega^2|x| = (20)^2(0.060) = 24.0\text{ m/s}^2$.

**Final Answer:** **$A = 0.12\text{ m}$, $\omega = 20\text{ rad/s}$, $T = 0.314\text{ s}$, $f = 3.18\text{ Hz}$**; at $x = 0.06\text{ m}$, **$|v| = 2.08\text{ m/s}$** and **$|a| = 24.0\text{ m/s}^2$**.

### Worked Example 2: Extracting Period from the Differential Equation

**Problem:** A body obeys $\dfrac{d^2x}{dt^2} + 64x = 0$ (in SI units). Determine its time period and frequency.

**Calculation:**

Comparing with $\dfrac{d^2x}{dt^2} + \omega^2 x = 0$: $\omega^2 = 64 \implies \omega = 8.0\text{ rad/s}$.

$$T = \frac{2\pi}{8.0} = 0.785\text{ s}, \qquad f = \frac{1}{0.785} = 1.27\text{ Hz}$$

**Final Answer:** **$T = 0.785\text{ s}$**, **$f = 1.27\text{ Hz}$**.

## Common Mistakes & Checkpoints

- **Reading coefficient of $t$ as frequency $f$**: In $\sin(20t)$, **$20$ is $\omega$** ($\text{rad/s}$), never $f$ ($\text{Hz}$)! Divide by $2\pi$ to get $f$.
- **Plugging degrees into $\sin(\omega t)$ on a calculator**: Always switch calculators to **radians** when $\omega$ is in $\text{rad/s}$.
- **Missing the $\pm$ sign in $v = \pm\omega\sqrt{A^2 - x^2}$**: An oscillator passes each interior point $x$ twice per cycle—once heading right ($+$) and once left ($-$).`,
  },
  {
    code: "8.3",
    slug: "ep-8-3-energy-in-shm",
    title: "Energy in Simple Harmonic Motion",
    summary:
      "Track continuous conversion between kinetic and potential energy in an ideal oscillator while total mechanical energy stays constant.",
    estimated_minutes: 20,
    real_life_example:
      "In a playground swing or mechanical pendulum clock, gravitational potential energy at peak height turns smoothly into kinetic energy at the bottom sweep—and clock weights only trickle in tiny nudges to replace slight air and pivot friction.",
    formulas_markdown: String.raw`- **Potential Energy at Displacement $x$**: $U = \dfrac{1}{2}kx^2 = \dfrac{1}{2}m\omega^2 x^2$.
- **Kinetic Energy at Displacement $x$**: $K = \dfrac{1}{2}m\omega^2(A^2 - x^2) = \dfrac{1}{2}k(A^2 - x^2)$.
- **Total Mechanical Energy (constant)**: $E = K + U = \dfrac{1}{2}kA^2 = \dfrac{1}{2}m\omega^2 A^2 = 2\pi^2 m f^2 A^2$.
- **Energy-Equivalence Point ($K = U$)**: $x = \pm\dfrac{A}{\sqrt{2}} \approx \pm 0.707\,A$.
- **Time-Averaged Values (over one period)**: $\langle K \rangle = \langle U \rangle = \dfrac{1}{2}E$.`,
    content_markdown: String.raw`## Why It Matters

Watch a child swing back and forth: at each high turnaround, motion pauses completely yet stored energy peaks; rushing past the lowest center, speed peaks while stored energy hits zero. Ideal SHM is nature's cleanest closed-loop energy exchange between kinetic and potential energy.

## Potential, Kinetic, and Total Energy

Substitute $x(t) = A\sin(\omega t + \delta)$ and $v(t) = \omega A\cos(\omega t + \delta)$ into the energy definitions (with $k = m\omega^2$):

$$U = \frac{1}{2}kx^2 = \frac{1}{2}kA^2\sin^2(\omega t + \delta)$$

$$K = \frac{1}{2}mv^2 = \frac{1}{2}kA^2\cos^2(\omega t + \delta)$$

Adding them triggers $\sin^2 + \cos^2 = 1$:

$$E = K + U = \frac{1}{2}kA^2 = 2\pi^2 m f^2 A^2 = \text{constant}$$

Key takeaways from the energy curves:
- Total energy $E$ scales with **amplitude squared ($A^2$)** and **frequency squared ($f^2$)**.
- Both $K$ and $U$ oscillate at **twice the frequency ($2f$)** of displacement (each hits peak twice per full swing!).
- Over one full cycle, the time average of kinetic energy exactly equals the time average of potential energy: $\langle K \rangle = \langle U \rangle = \frac{1}{2}E$.

## Real-Life Scientific Context

Seismographs and structural dampers estimate earthquake wave intensity directly from amplitude squared ($E \propto A^2$): doubling ground oscillation amplitude delivers **four times** more damaging energy to building foundations.

## Worked Numerical Problems

### Worked Example 1: Energy Split at Half-Amplitude

**Problem:** A $0.40\text{ kg}$ block oscillates on a spring ($k = 100\text{ N/m}$) with amplitude $A = 0.10\text{ m}$. Find total energy $E$, potential energy $U$, and kinetic energy $K$ when $x = 0.050\text{ m}$ ($A/2$).

**Calculation:**

$$E = \frac{1}{2}kA^2 = 0.5(100)(0.10)^2 = 0.50\text{ J}$$

$$U = \frac{1}{2}kx^2 = 0.5(100)(0.050)^2 = 0.125\text{ J}$$

$$K = E - U = 0.50 - 0.125 = 0.375\text{ J}$$

**Final Answer:** **$E = 0.50\text{ J}$**, **$U = 0.125\text{ J}$ ($25\%$)**, **$K = 0.375\text{ J}$ ($75\%$)**.

### Worked Example 2: Where Kinetic Equals Potential Energy

**Problem:** At what displacement $x$ (in terms of $A$) does an ideal SHM oscillator have equal kinetic and potential energy ($K = U$)?

**Calculation:**

$$U = K = \frac{E}{2} \implies \frac{1}{2}kx^2 = \frac{1}{2}\left(\frac{1}{2}kA^2\right) \implies x^2 = \frac{A^2}{2} \implies x = \pm\frac{A}{\sqrt{2}}$$

**Final Answer:** At **$x = \pm A/\sqrt{2} \approx \pm 0.707\,A$** (NOT at $A/2$!).

## Common Mistakes & Checkpoints

- **Guessing $K = U$ occurs at $x = A/2$**: At $x = A/2$, $U$ is only **one-quarter** of total energy because energy goes as $x^2$!
- **Saying energy frequency equals $f$**: $K$ and $U$ repeat at **$2f$** (two peaks per full swing).`,
  },
  {
    code: "8.4",
    slug: "ep-8-4-pendulum-spring-mass-systems",
    title: "Simple Pendulum, Spring-Mass Systems & Practical Applications",
    summary:
      "Determine oscillation periods for simple pendulums and series/parallel spring systems, including timekeeping and gravity checks.",
    estimated_minutes: 20,
    real_life_example:
      "A mechanical pendulum clock calibrated accurately at sea level runs noticeably slow on top of a high mountain because slightly weaker local gravity g lengthens the swing period T = 2*pi*sqrt(L/g).",
    formulas_markdown: String.raw`- **Simple Pendulum Period** (small angle $\theta \lesssim 10^\circ$): $T = 2\pi\sqrt{\dfrac{L}{g}}$ (independent of bob mass $m$).
- **Seconds Pendulum**: Defined by $T = 2.00\text{ s}$ (half-swing $= 1.00\text{ s}$), length $L \approx 0.993\text{ m}$ at $g = 9.8\text{ m/s}^2$.
- **Daily Clock Time Shift (small $\Delta g$ or $\Delta L$)**: $\dfrac{\Delta T}{T} \approx \dfrac{1}{2}\dfrac{\Delta L}{L} - \dfrac{1}{2}\dfrac{\Delta g}{g}$.
- **Spring-Mass Period**: $T = 2\pi\sqrt{\dfrac{m}{k}}$ (independent of $g$!).
- **Spring Combinations**: Parallel: $k_{\text{eq}} = k_1 + k_2$; Series: $\dfrac{1}{k_{\text{eq}}} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$.`,
    content_markdown: String.raw`## Why It Matters

Pendulums measured Earth's local gravity across continents centuries before satellites existed, and spring-mass oscillators model everything from car shock absorbers to atomic bonds vibrating inside crystal lattices.

## The Simple Pendulum

A compact heavy bob of mass $m$ hanging on a light string of effective length $L$ (pivot to bob center of mass) experiences tangential restoring force $-mg\sin\theta$. For **small angles** ($\theta$ in radians, $\sin\theta \approx \theta = x/L$):

$$a = -\frac{g}{L}x \implies \omega = \sqrt{\frac{g}{L}} \implies T = 2\pi\sqrt{\frac{L}{g}}$$

Note two classic facts:
- Bob mass $m$ cancels out (replacing a lead bob with a wooden bob of identical center position leaves $T$ unchanged!).
- Because $T \propto 1/\sqrt{g}$, carrying a pendulum clock up a mountain (where $g$ weakens) or to the Moon makes its period **longer**—the clock **runs slow**!

## Spring-Mass Systems: Parallel vs. Series

A mass $m$ on a light spring of stiffness $k$ oscillates with period $T = 2\pi\sqrt{m/k}$, completely **independent of local gravity $g$** (it ticks identically aboard a space station!).

| Spring Layout | Effective Constant $k_{\text{eq}}$ | Stiffness Effect |
| :--- | :--- | :--- |
| **Parallel** (side-by-side sharing load) | $k_{\text{eq}} = k_1 + k_2$ | **Stiffer** $\implies$ shorter period |
| **Series** (end-to-end sharing stretch) | $\dfrac{1}{k_{\text{eq}}} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$ | **Softer** $\implies$ longer period |

*(Handy cut-spring rule: cutting a spring of constant $k$ into $n$ equal pieces makes each short piece **$n$ times stiffer**, $k' = nk$!)*

## Real-Life Scientific Context

Astronauts cannot weigh themselves on bathroom scales inside an orbiting space station because $N = 0$. Instead, they strap into a **spring-oscillator chair** and time $T = 2\pi\sqrt{m/k}$ to measure body mass accurately in microgravity!

## Worked Numerical Problems

### Worked Example 1: Length of a Seconds Pendulum

**Problem:** A seconds pendulum completes one full cycle in $T = 2.00\text{ s}$. Calculate its effective length at a lab where $g = 9.80\text{ m/s}^2$.

**Calculation:**

$$T = 2\pi\sqrt{\frac{L}{g}} \implies L = \frac{gT^2}{4\pi^2} = \frac{9.80(2.00)^2}{4\pi^2} = \frac{39.20}{39.478} = 0.993\text{ m}$$

**Final Answer:** **$L = 0.993\text{ m}$** ($99.3\text{ cm}$).

### Worked Example 2: Pendulum Clock Running Slow on a Mountain

**Problem:** A seconds pendulum clock ($T_0 = 2.00\text{ s}$) keeps exact time at sea level ($g_0 = 9.80\text{ m/s}^2$). Taken to a high mountain peak where $g' = 9.75\text{ m/s}^2$, how much time does it lose in $24\text{ hours}$ ($86{,}400\text{ s}$)?

**Calculation:**

$$T' = T_0\sqrt{\frac{g_0}{g'}} = 2.00\sqrt{\frac{9.80}{9.75}} = 2.00(1.002561) = 2.00512\text{ s}$$

Actual full swings completed in $86{,}400\text{ s}$: $\dfrac{86{,}400}{2.00512} = 43{,}089.7$ swings. Since a true day requires $43{,}200$ swings, the clock falls behind by $(43{,}200 - 43{,}089.7) \times 2.00\text{ s} = 220.6\text{ s}$ per day.

**Final Answer:** The clock runs slow by about **$221\text{ s/day}$** (**$3\text{ min }41\text{ s}$**).

### Worked Example 3: Parallel vs. Series Springs

**Problem:** Two identical springs ($k = 200\text{ N/m}$ each) support a $1.0\text{ kg}$ block. Compare oscillation periods when wired (a) in parallel and (b) in series.

**Calculation:**

- (a) Parallel: $k_p = 200 + 200 = 400\text{ N/m} \implies T_p = 2\pi\sqrt{1.0/400} = \dfrac{2\pi}{20} = 0.314\text{ s}$.
- (b) Series: $k_s = \dfrac{200 \times 200}{200 + 200} = 100\text{ N/m} \implies T_s = 2\pi\sqrt{1.0/100} = \dfrac{2\pi}{10} = 0.628\text{ s}$.

**Final Answer:** Parallel **$0.314\text{ s}$**; series **$0.628\text{ s}$** ($2\times$ longer).

## Common Mistakes & Checkpoints

- **Measuring pendulum length only to the top of the bob**: $L$ runs from the suspension point down to the **center of mass** of the bob.
- **Using the opposite formula for series springs**: Series springs become *softer* (like parallel resistors!).
- **Thinking a heavier metal bob makes a pendulum swing faster**: Mass cancels out entirely for a simple pendulum.`,
  },

  // =========================================================================
  // MODULE 9: Waves
  // =========================================================================
  {
    code: "9.1",
    slug: "ep-9-1-mechanical-waves-progressive-equation",
    title: "Mechanical Waves, Transverse & Longitudinal Waves and Progressive Wave Equation",
    summary:
      "Compare particle displacement directions, relate speed to wavelength and frequency, and interpret progressive sinusoidal wave equations.",
    estimated_minutes: 21,
    real_life_example:
      "Earthquakes send two distinct mechanical waves through rock: fast longitudinal P-waves arrive first to warn automated rail brakes, followed seconds later by slower, more destructive transverse S-waves.",
    formulas_markdown: String.raw`- **Wave Speed Relation**: $v = f\lambda = \dfrac{\lambda}{T} = \dfrac{\omega}{k}$.
- **Angular Wave Number & Angular Frequency**: $k = \dfrac{2\pi}{\lambda}$, $\quad \omega = 2\pi f$.
- **Progressive Wave Equation** (traveling $+x$): $y(x, t) = A\sin(\omega t - kx)$ (or $A\sin(kx - \omega t)$); opposite signs travel $-x$ ("+" between terms!).
- **Phase Difference vs. Path Difference**: $\Delta\phi = \dfrac{2\pi}{\lambda}\Delta x$.`,
    content_markdown: String.raw`## Why It Matters

Drop a pebble in a calm pond and expanding rings carry energy outward to floating leaves—yet each leaf simply bobs up and down without drifting sideways to the bank. Waves move **disturbance and energy**, never bulk matter.

## Transverse vs. Longitudinal Waves

| Wave Type | Particle Vibration Direction | Features | Examples |
| :--- | :--- | :--- | :--- |
| **Transverse** | Perpendicular to wave travel | Crests and troughs | Waves on strings, ripples, EM light waves |
| **Longitudinal** | Parallel to wave travel | Compressions and rarefactions | Sound in air, P-waves in Earth, slinky pulses |

*Medium rule:* Mechanical waves require an elastic, inertial medium. Sound travels fastest in stiff **solids** (~$5000\text{ m/s}$ in steel), slower in liquids (~$1500\text{ m/s}$ in water), and slowest in gases (~$340\text{ m/s}$ in air at $20^\circ\text{C}$).

## The Progressive Wave Equation

A sinusoidal wave traveling in the **$+x$ direction** repeats the motion of $x = 0$ after delay $t_{\text{delay}} = x/v$:

$$y(x, t) = A\sin\!\left(\omega t - kx\right), \qquad k = \frac{2\pi}{\lambda}, \quad \omega = 2\pi f, \quad v = \frac{\omega}{k} = f\lambda$$

*Quick direction rule:* Opposite signs on $\omega t$ and $kx$ travel **$+x$**; identical signs ($\omega t + kx$) travel **$-x$**.

## Phase Difference and Path Difference

Two points separated by distance $\Delta x$ along the wave lag each other in phase by:

$$\Delta\phi = \frac{2\pi}{\lambda}\Delta x$$

Separated by one full wavelength ($\Delta x = \lambda$), they oscillate perfectly in phase ($2\pi$); separated by half a wavelength ($\lambda/2$), they move strictly opposite ($\pi$).

## Real-Life Scientific Context

Seismic early-warning networks detect fast longitudinal **P-waves** arriving seconds ahead of destructive transverse **S-waves**, automatically triggering emergency train stops and shutting gas valves across vulnerable cities.

## Worked Numerical Problems

### Worked Example 1: Reading a Progressive Wave Equation

**Problem:** A traveling wave obeys $y(x, t) = 0.04\sin(10\pi t - 2\pi x)\text{ m}$. Find amplitude, frequency, period, wavelength, wave speed, and travel direction.

**Calculation:**

- Amplitude $A = 0.04\text{ m}$.
- $\omega = 10\pi \implies f = \dfrac{10\pi}{2\pi} = 5.0\text{ Hz}$, $T = 0.20\text{ s}$.
- $k = 2\pi \implies \lambda = \dfrac{2\pi}{2\pi} = 1.0\text{ m}$.
- Speed $v = f\lambda = 5.0(1.0) = 5.0\text{ m/s}$ (also $\omega/k = 10\pi/2\pi = 5.0\text{ m/s}$).
- Opposite signs between $t$ and $x$ terms $\implies$ travels along **$+x$**.

**Final Answer:** **$A = 0.04\text{ m}$, $f = 5.0\text{ Hz}$, $T = 0.20\text{ s}$, $\lambda = 1.0\text{ m}$, $v = 5.0\text{ m/s}$ along $+x$**.

### Worked Example 2: Phase Difference from Path Difference

**Problem:** A sound wave has wavelength $\lambda = 0.80\text{ m}$. Find the phase difference between two air layers separated by $\Delta x = 0.20\text{ m}$.

**Calculation:**

$$\Delta\phi = \frac{2\pi}{0.80}(0.20) = \frac{\pi}{2}\text{ rad} = 90^\circ$$

**Final Answer:** **$\pi/2\text{ rad}$ ($90^\circ$)**.

## Common Mistakes & Checkpoints

- **Confusing particle speed ($v_p = \partial y / \partial t$) with wave speed ($v = f\lambda$)**: Wave speed stays constant in a uniform medium, whereas particle speed oscillates sinusoidally!
- **Saying a sound wave travels faster because frequency doubled**: In air, higher pitch shrinks wavelength so $f\lambda = v$ stays fixed.`,
  },
  {
    code: "9.2",
    slug: "ep-9-2-superposition-stationary-waves",
    title: "Superposition of Waves, Stationary Waves & Nodes/Antinodes",
    summary:
      "Add overlapping wave pulses, form standing wave patterns via reflection, and locate fixed nodes and maximum-amplitude antinodes.",
    estimated_minutes: 21,
    real_life_example:
      "Noise-canceling headphones listen to incoming cabin drone and emit an inverted sound wave 180 degrees out of phase, applying destructive superposition to hush background roar before it reaches your eardrum.",
    formulas_markdown: String.raw`- **Principle of Superposition**: $y_{\text{net}} = y_1 + y_2$.
- **Interference Resultant Amplitude**: $A_R = \sqrt{A_1^2 + A_2^2 + 2A_1 A_2\cos\phi}$.
  - Constructive ($\phi = 2n\pi$, $\Delta x = n\lambda$): $A_{\max} = A_1 + A_2$.
  - Destructive ($\phi = (2n+1)\pi$, $\Delta x = (n + \frac{1}{2})\lambda$): $A_{\min} = |A_1 - A_2|$.
- **Standing (Stationary) Wave**: $y(x, t) = 2A\sin(kx)\cos(\omega t)$ (antinode max amplitude $= 2A$).
- **Key Spacings**: Node $\leftrightarrow$ Node $= \lambda/2$; Antinode $\leftrightarrow$ Antinode $= \lambda/2$; Node $\leftrightarrow$ Antinode $= \lambda/4$.`,
    content_markdown: String.raw`## Why It Matters

When two voices or ripples overlap in space, they pass straight through each other without bouncing like billiard balls—summing their displacements instantaneously. That simple rule, **superposition**, explains noise-canceling headphones, concert-hall dead spots, and every musical note ever played.

## Superposition and Interference

Adding two coherent waves of identical frequency, amplitudes $A_1, A_2$, and phase difference $\phi$ gives resultant amplitude:

$$A_R = \sqrt{A_1^2 + A_2^2 + 2A_1 A_2\cos\phi}$$

- **Constructive interference** ($\Delta x = 0, \lambda, 2\lambda$): crests overlap crests $\implies A_{\max} = A_1 + A_2$.
- **Destructive interference** ($\Delta x = \lambda/2, 3\lambda/2$): crests meet troughs $\implies A_{\min} = |A_1 - A_2|$.

## Stationary (Standing) Waves

Send a wave down a string fixed at one end and it reflects straight back. Adding the incident and reflected waves yields:

$$y(x, t) = A\sin(kx - \omega t) + A\sin(kx + \omega t) = 2A\sin(kx)\cos(\omega t)$$

Notice $x$ and $t$ **separate**! Every point vibrates in place with fixed position-dependent amplitude $|2A\sin(kx)|$:

| Standing Wave Point | Condition | Amplitude | Motion |
| :--- | :--- | :--- | :--- |
| **Node (N)** | $\sin(kx) = 0$ ($x = 0, \lambda/2, \lambda, \dots$) | $0$ | Permanently at rest |
| **Antinode (A)** | $|\sin(kx)| = 1$ ($x = \lambda/4, 3\lambda/4, \dots$) | $2A$ | Maximum vibration |

Unlike progressive waves, stationary waves do **not** transport net energy past nodes—energy stays trapped in oscillating loops between nodes.

## Real-Life Scientific Context

Active noise-canceling headphones sample steady engine hum via tiny external microphones and play back the exact phase-inverted copy ($180^\circ$ shift). Superposition cancels low-frequency drone destructively inside the ear cup.

## Worked Numerical Problems

### Worked Example 1: Decoding a Standing Wave Equation

**Problem:** A string forms the standing wave $y(x, t) = 0.06\sin(4\pi x)\cos(200\pi t)\text{ m}$. Find (a) max antinode amplitude and component wave amplitude, (b) distance between adjacent nodes, and (c) wave speed along the string.

**Calculation:**

- (a) Antinode amplitude $2A = 0.06\text{ m} \implies$ each traveling wave has $A = 0.03\text{ m}$.
- (b) $k = 4\pi \implies \lambda = \dfrac{2\pi}{4\pi} = 0.50\text{ m}$; node-to-node spacing $= \dfrac{\lambda}{2} = 0.25\text{ m}$.
- (c) $\omega = 200\pi \implies f = 100\text{ Hz}$; $v = f\lambda = 100(0.50) = 50\text{ m/s}$.

**Final Answer:** Max amplitude **$0.06\text{ m}$** (component **$0.03\text{ m}$**), node spacing **$0.25\text{ m}$**, speed **$50\text{ m/s}$**.

### Worked Example 2: Resultant Amplitude from Two Overlapping Waves

**Problem:** Two coherent sound waves of amplitudes $3.0\text{ mm}$ and $4.0\text{ mm}$ arrive $90^\circ$ out of phase. Find the resultant amplitude, plus maximum and minimum possible interference amplitudes.

**Calculation:**

- At $\phi = 90^\circ$: $A_R = \sqrt{3.0^2 + 4.0^2 + 0} = \sqrt{25} = 5.0\text{ mm}$.
- Constructive max: $3.0 + 4.0 = 7.0\text{ mm}$; destructive min: $|3.0 - 4.0| = 1.0\text{ mm}$.

**Final Answer:** Resultant **$5.0\text{ mm}$** (max **$7.0\text{ mm}$**, min **$1.0\text{ mm}$**).

## Common Mistakes & Checkpoints

- **Calling node-to-node distance $\lambda$**: One full loop is only **half** a wavelength ($\lambda/2$)!
- **Saying particles between adjacent nodes have different phases**: Every particle within one single loop moves **perfectly in phase** together (reversing phase only when crossing a node!).`,
  },
  {
    code: "9.3",
    slug: "ep-9-3-beats-forced-vibrations-resonance",
    title: "Beats, Free & Forced Vibrations and Resonance",
    summary:
      "Calculate beat frequency from close tones and understand how driving frequencies amplify natural oscillations during resonance.",
    estimated_minutes: 21,
    real_life_example:
      "Musicians tune guitars by listening for slow 'wah-wah' acoustic beats and tightening a string until beats vanish—while civil engineers install tuned mass dampers in tall towers so wind gusts never match a building's natural resonant frequency.",
    formulas_markdown: String.raw`- **Beat Frequency**: $f_{\text{beat}} = |f_1 - f_2|$ (number of loudness peaks per second; human ear distinguishes up to $\sim 7\text{-}10\text{ beats/s}$).
- **Beat Time Interval**: $T_{\text{beat}} = \dfrac{1}{|f_1 - f_2|}$.
- **Unknown Fork Loading Rule**: Adding wax to a fork **lowers** its frequency; filing a fork tip **raises** its frequency.
- **Resonance Condition**: Driving frequency $f_{\text{drive}} = f_{\text{natural}}$ (peak energy transfer).
- **Resonance Air-Column Speed**: $v = 2f(L_2 - L_1)$ (eliminates tube end correction cleanly!).`,
    content_markdown: String.raw`## Why It Matters

Strike two nearly identical tuning forks together and the sound pulses loudly, fades, swells, and fades again. That rhythmic throbbing—**beats**—gives musicians a built-in precision frequency meter. Meanwhile, matching an external push to an object's favorite rhythm triggers **resonance**, explaining everything from clear radio tuning to bridge collapses.

## Beats: Interference in Time

Adding two equal-amplitude waves of close frequencies $f_1$ and $f_2$ gives:

$$y = 2A\cos\!\left(2\pi\frac{f_1 - f_2}{2}t\right)\sin\!\left(2\pi\frac{f_1 + f_2}{2}t\right)$$

The ear hears the average pitch $\dfrac{f_1 + f_2}{2}$ pulsing in loudness **twice** per cosine cycle, giving exact beat frequency:

$$f_{\text{beat}} = |f_1 - f_2|$$

Because $|f_1 - f_2|$ hides which fork is higher, lab technicians add a tiny speck of wax (lowering $f$) and observe: if beats **increase**, the loaded fork was already the lower one; if beats **decrease**, it was the higher one!

## Free, Forced Vibrations & Resonance

- **Free vibration**: Oscillating freely at natural frequency $f_0$ after an initial tap.
- **Forced vibration**: Driven continuously by an external periodic force at frequency $f_d$.
- **Resonance**: When **$f_d = f_0$**, energy transfers maximally every single cycle and amplitude skyrockets (limited only by damping!).

## Real-Life Scientific Context

In 1940, wind-induced resonance helped twist the Tacoma Narrows Bridge apart until it collapsed. Modern skyscrapers and suspension bridges add tuned dampers and aerodynamic shapes to push resonant buildup safely away from wind frequencies. Conversely, MRI scanners and radio receivers *exploit* resonance intentionally to lock onto one clean frequency.

## Worked Numerical Problems

### Worked Example 1: Identifying an Unknown Tuning Fork

**Problem:** Fork A ($f_A = 256\text{ Hz}$) sounded with Fork B yields $4\text{ beats/s}$. After placing a small drop of wax onto Fork B, beats rise to $6\text{ beats/s}$. Find Fork B's original frequency.

**Calculation:**

- Initially, $f_B = 256 \pm 4$, so either **$260\text{ Hz}$** or **$252\text{ Hz}$**.
- Wax **lowers** $f_B$. Since beats grew from $4$ to $6$, $f_B$ moved *farther* away from $256\text{ Hz}$ (from $252$ down toward $250$).

**Final Answer:** Fork B's original frequency was **$252\text{ Hz}$**.

### Worked Example 2: Speed of Sound via Resonance Column

**Problem:** A tuning fork of frequency $f = 512\text{ Hz}$ resonates above a water-filled tube at first length $L_1 = 16.0\text{ cm}$ and second length $L_2 = 49.0\text{ cm}$. Calculate the speed of sound in air.

**Calculation:**

Subtracting removes end correction cleanly:

$$\frac{\lambda}{2} = L_2 - L_1 = 49.0 - 16.0 = 33.0\text{ cm} = 0.330\text{ m} \implies \lambda = 0.660\text{ m}$$

$$v = f\lambda = 512 \times 0.660 = 337.9\text{ m/s}$$

**Final Answer:** Speed of sound is **$338\text{ m/s}$**.

## Common Mistakes & Checkpoints

- **Thinking beats occur between $256\text{ Hz}$ and $512\text{ Hz}$**: Beats are audible only for close frequencies (difference under $\sim 10\text{ Hz}$).
- **Forgetting that filing a fork raises frequency (less tip inertia) while waxing lowers it**.`,
  },
  {
    code: "9.4",
    slug: "ep-9-4-sound-intensity-decibel-harmonics",
    title: "Sound Intensity, Decibel Scale, Musical Harmonics, Vibrating Strings & Organ Pipes",
    summary:
      "Measure acoustic intensity on the logarithmic decibel scale and compute fundamental frequencies and overtones in strings and air columns.",
    estimated_minutes: 22,
    real_life_example:
      "Acoustic engineers monitor factory noise on the logarithmic decibel scale because human hearing spans a trillion-fold intensity jump—while guitarists press frets to shorten vibrating string length L and raise pitch cleanly.",
    formulas_markdown: String.raw`- **Sound Intensity**: $I = \dfrac{P}{A} = \dfrac{P}{4\pi r^2}$ ($\text{W/m}^2$, inverse-square law).
- **Decibel Sound Level**: $\beta = 10\log_{10}\!\left(\dfrac{I}{I_0}\right)\text{ dB}$, threshold $I_0 = 10^{-12}\text{ W/m}^2$.
- **Level Change**: $\Delta\beta = 10\log_{10}\!\left(\dfrac{I_2}{I_1}\right)$ ($+3\text{ dB}$ doubles $I$; $+10\text{ dB}$ multiplies $I$ by $10$).
- **Stretched String Harmonics**: $v = \sqrt{\dfrac{T}{\mu}}$, $\quad f_n = \dfrac{n}{2L}\sqrt{\dfrac{T}{\mu}}$ ($n = 1, 2, 3, \dots$).
- **Open Organ Pipe**: $f_n = \dfrac{nv}{2L}$ (all harmonics $n = 1, 2, 3, \dots$).
- **Closed Organ Pipe**: $f_n = \dfrac{nv}{4L}$ (**odd harmonics only**: $n = 1, 3, 5, \dots$).`,
    content_markdown: String.raw`## Why It Matters

Human ears comfortably hear a whispered leaf ($10^{-11}\text{ W/m}^2$) and survive a loud concert ($1\text{ W/m}^2$)—an intensity span of $10^{11}$! A logarithmic **decibel** scale compresses that enormous range into everyday numbers from $0$ to $120\text{ dB}$, while standing-wave harmonics explain why a guitar, flute, and clarinet each carry their own warm timbre.

## Intensity and the Decibel Scale

Intensity measures acoustic power flowing perpendicularly per unit area ($I = P/A$, $\text{W/m}^2$). Taking base-10 logarithm relative to faintest hearing $I_0 = 10^{-12}\text{ W/m}^2$ defines sound intensity level $\beta$:

$$\beta = 10\log_{10}\!\left(\frac{I}{I_0}\right)\text{ dB}$$

Every **$+10\text{ dB}$** multiplies physical intensity by **$10\times$**, while **$+20\text{ dB}$** multiplies intensity by **$100\times$**! Doubling the number of identical speakers adds only $+3\text{ dB}$, not double the decibels.

## Vibrating Strings and Organ Pipes

| Musical System | Boundary Ends | Allowed Harmonics | Fundamental $f_1$ |
| :--- | :--- | :--- | :--- |
| **Stretched string** | Fixed at both ends | All ($1, 2, 3, \dots$) | $\dfrac{1}{2L}\sqrt{\dfrac{T}{\mu}}$ |
| **Open pipe** | Open at both ends | All ($1, 2, 3, \dots$) | $\dfrac{v}{2L}$ |
| **Closed pipe** (one closed) | Node at closed, antinode at open | **Odd only** ($1, 3, 5, \dots$) | $\dfrac{v}{4L}$ |

*(Note: A **closed** pipe of length $L$ sounds one full octave **lower** than an open pipe of the exact same length $L$, and omits all even harmonics!)*

## Real-Life Scientific Context

A guitar changes notes via three string laws simultaneously: tightening tuning pegs raises $T$ (higher pitch), moving fingers down frets shortens $L$ (higher pitch), and heavier bass strings carry larger linear mass density $\mu$ (lower pitch).

## Worked Numerical Problems

### Worked Example 1: Decibel Level & Identical Machines

**Problem:** One sewing machine generates sound intensity $I = 1.0 \times 10^{-5}\text{ W/m}^2$ ($I_0 = 10^{-12}\text{ W/m}^2$). Find the sound level in dB for (a) one machine and (b) $100$ identical machines running together.

**Calculation:**

- (a) $\beta_1 = 10\log_{10}\!\left(\dfrac{10^{-5}}{10^{-12}}\right) = 10\log_{10}(10^7) = 70\text{ dB}$.
- (b) $I_{100} = 100\,I \implies \beta_{100} = 70 + 10\log_{10}(100) = 70 + 20 = 90\text{ dB}$.

**Final Answer:** One machine **$70\text{ dB}$**; $100$ machines **$90\text{ dB}$** (NOT $7000\text{ dB}$!).

### Worked Example 2: Guitar String Pitch and Harmonics

**Problem:** A steel string ($L = 0.65\text{ m}$, $\mu = 0.0025\text{ kg/m}$) is held under tension $T = 100\text{ N}$. Find the wave speed, fundamental frequency, and third harmonic.

**Calculation:**

$$v = \sqrt{\frac{T}{\mu}} = \sqrt{\frac{100}{0.0025}} = \sqrt{40{,}000} = 200\text{ m/s}$$

$$f_1 = \frac{v}{2L} = \frac{200}{2(0.65)} = 153.8\text{ Hz}, \qquad f_3 = 3f_1 = 461.5\text{ Hz}$$

**Final Answer:** **$v = 200\text{ m/s}$**, **$f_1 = 153.8\text{ Hz}$**, **$f_3 = 461.5\text{ Hz}$**.

### Worked Example 3: Open vs. Closed Organ Pipe

**Problem:** Compare the fundamental frequencies and next allowed overtones of an open pipe and a closed pipe each of length $L = 0.50\text{ m}$ ($v = 340\text{ m/s}$).

**Calculation:**

- Open pipe: $f_1 = \dfrac{340}{2(0.50)} = 340\text{ Hz}$ (overtones: $680, 1020\text{ Hz}$).
- Closed pipe: $f_1 = \dfrac{340}{4(0.50)} = 170\text{ Hz}$ (odd overtones: $510, 850\text{ Hz}$).

**Final Answer:** Open **$340\text{ Hz}$** ($680, 1020\text{ Hz}$); Closed **$170\text{ Hz}$** ($510, 850\text{ Hz}$).

## Common Mistakes & Checkpoints

- **Adding decibels linearly ($60\text{ dB} + 60\text{ dB} = 120\text{ dB}$)**: Always add **intensities $I$**, then take $10\log_{10}$! ($60 + 60\text{ dB} = 63\text{ dB}$!)
- **Calling $f_3$ in a closed pipe the "3rd overtone"**: $f_3 = 3f_1$ is the **1st overtone** in a closed pipe because $f_2$ is forbidden!`,
  },

  // =========================================================================
  // MODULE 10: Ideal Gas and Kinetic Theory of Gases
  // =========================================================================
  {
    code: "10.1",
    slug: "ep-10-1-gas-laws-ideal-gas-equation",
    title: "Gas Laws and the Ideal Gas Equation",
    summary:
      "Unify Boyle's, Charles's, and Gay-Lussac's relationships into the ideal gas equation connecting pressure, volume, moles, and Kelvin temperature.",
    estimated_minutes: 21,
    real_life_example:
      "Scuba divers must never hold their breath while ascending: by Boyle's law, shrinking water pressure lets trapped lung air expand dramatically near the surface, risking serious injury.",
    formulas_markdown: String.raw`- **Boyle's Law ($T$ constant)**: $P_1 V_1 = P_2 V_2$.
- **Charles's Law ($P$ constant)**: $\dfrac{V_1}{T_1} = \dfrac{V_2}{T_2}$ (absolute Kelvin $T$!).
- **Gay-Lussac's Law ($V$ constant)**: $\dfrac{P_1}{T_1} = \dfrac{P_2}{T_2}$.
- **Combined Gas Law**: $\dfrac{P_1 V_1}{T_1} = \dfrac{P_2 V_2}{T_2}$.
- **Ideal Gas Equation**: $PV = nRT = Nk_B T$, $\quad R = 8.314\text{ J/(mol}\cdot\text{K)}$, $\quad k_B = 1.38 \times 10^{-23}\text{ J/K}$.
- **Density Form**: $PM = \rho RT$ ($M$ = molar mass in $\text{kg/mol}$).`,
    content_markdown: String.raw`## Why It Matters

Car tires read higher pressure after a long highway drive. Hot-air balloons float upward once heated. Weather balloons swell to giant size high in the stratosphere. One single equation—**$PV = nRT$**—explains all of these cleanly at low-to-moderate pressures.

## Unifying the Classical Gas Laws

Holding two variables fixed isolates each empirical rule:
- **Boyle's Law** (constant $T, n$): Pressure varies inversely with volume ($PV = \text{const}$).
- **Charles's Law** (constant $P, n$): Volume scales directly with **Kelvin** temperature ($V/T = \text{const}$). Extrapolating straight $V\text{-}t$ lines back to $V = 0$ defines **absolute zero** ($-273.15^\circ\text{C} = 0\text{ K}$).
- **Gay-Lussac's Law** (constant $V, n$): Pressure scales directly with Kelvin temperature ($P/T = \text{const}$).

Combining them with Avogadro's rule ($V \propto n$) gives:

$$PV = nRT = \frac{m}{M}RT$$

where $R = 8.314\text{ J/(mol}\cdot\text{K)}$ is the universal gas constant. Rearranging with density $\rho = m/V$ gives $\rho = PM / (RT)$—explaining instantly why hot air becomes less dense and rises!

## When Do Real Gases Depart from Ideal Behavior?

Ideal gases assume point-sized molecules with zero intermolecular attraction. Real gases obey $PV = nRT$ closely at **high temperature and low pressure**, yet deviate noticeably near condensation (low $T$, high $P$).

## Real-Life Scientific Context

Scuba safety rules rest squarely on Boyle's law: an air bubble released at $20\text{ m}$ depth ($3\text{ atm}$) triples in volume by the time it reaches the surface ($1\text{ atm}$). Divers exhale continuously while ascending so expanding air escapes safely.

## Worked Numerical Problems

### Worked Example 1: Rising Scuba Bubble (Combined Gas Law)

**Problem:** An air bubble of volume $V_1 = 2.0\text{ cm}^3$ forms at depth where $P_1 = 3.0\text{ atm}$ and $t_1 = 7^\circ\text{C}$. It rises to the surface ($P_2 = 1.0\text{ atm}$, $t_2 = 27^\circ\text{C}$). Find its surface volume $V_2$.

**Given:** $T_1 = 7 + 273 = 280\text{ K}$, $T_2 = 27 + 273 = 300\text{ K}$.

**Calculation:**

$$V_2 = \frac{P_1 V_1 T_2}{P_2 T_1} = \frac{(3.0)(2.0)(300)}{(1.0)(280)} = \frac{1800}{280} = 6.43\text{ cm}^3$$

**Final Answer:** **$V_2 = 6.43\text{ cm}^3$**.

### Worked Example 2: Mass of Oxygen Inside a Rigid Tank

**Problem:** A $20\text{ L}$ ($0.020\text{ m}^3$) cylinder holds oxygen gas ($M = 0.032\text{ kg/mol}$) at pressure $1.50 \times 10^6\text{ Pa}$ and $T = 300\text{ K}$. Find the moles and mass of oxygen inside.

**Calculation:**

$$n = \frac{PV}{RT} = \frac{(1.50 \times 10^6)(0.020)}{(8.314)(300)} = \frac{30{,}000}{2494.2} = 12.03\text{ mol}$$

$$m = nM = 12.03 \times 0.032 = 0.385\text{ kg}$$

**Final Answer:** **$12.03\text{ mol}$** (**$385\text{ g}$** of oxygen).

## Common Mistakes & Checkpoints

- **Plugging Celsius directly into $V_1/T_1 = V_2/T_2$**: Doubling $20^\circ\text{C}$ to $40^\circ\text{C}$ does **NOT** double volume—Kelvin changes only from $293\text{ K}$ to $313\text{ K}$ ($+6.8\%$)!
- **Using $M = 32\text{ g/mol}$ with SI $R = 8.314$**: Always convert molar mass to **$\text{kg/mol}$** ($0.032\text{ kg/mol}$) when calculating mass in kg.`,
  },
  {
    code: "10.2",
    slug: "ep-10-2-kinetic-theory-pressure-rms-velocity",
    title: "Kinetic Theory of Gases, Pressure Equation & RMS Velocity",
    summary:
      "Derive gas pressure from molecular collisions and calculate average translational kinetic energy and root-mean-square speed.",
    estimated_minutes: 21,
    real_life_example:
      "Earth's atmosphere keeps heavy oxygen and nitrogen firmly trapped while light hydrogen and helium slowly leak to space because at the same temperature lighter molecules zip around at far higher RMS speeds.",
    formulas_markdown: String.raw`- **Kinetic Pressure Equation**: $P = \dfrac{1}{3}\rho c_{\text{rms}}^2 = \dfrac{1}{3}\dfrac{Nm}{V}c_{\text{rms}}^2$.
- **RMS Velocity**: $c_{\text{rms}} = \sqrt{\dfrac{3RT}{M}} = \sqrt{\dfrac{3k_B T}{m}} = \sqrt{\dfrac{3P}{\rho}}$.
- **Mean Translational Kinetic Energy**:
  - Per molecule: $\bar{K} = \dfrac{3}{2}k_B T$
  - Per mole: $K_{\text{mol}} = \dfrac{3}{2}RT$
- **Speed Ratio**: $\dfrac{c_{\text{rms},1}}{c_{\text{rms},2}} = \sqrt{\dfrac{M_2}{M_1}}$ (same $T$).`,
    content_markdown: String.raw`## Why It Matters

Gas laws tell you *what* happens when you heat a cylinder; **Kinetic Theory** explains *why*—by treating a gas as trillions of tiny elastic spheres bouncing relentlessly off container walls. Temperature stops feeling mysterious and reveals itself directly as average molecular kinetic energy!

## Deriving the Pressure Equation

Picture $N$ molecules of mass $m$ bouncing elastically inside a cube of side $L$ (volume $V = L^3$):
1. A molecule hitting the right wall along $+x$ rebounds with momentum change $\Delta p_x = 2mv_x$.
2. Time between hits on that same wall is $2L / v_x$, so average force equals $\dfrac{mv_x^2}{L}$.
3. Summing over all $N$ molecules and using isotropy ($\overline{v_x^2} = \overline{v_y^2} = \overline{v_z^2} = \frac{1}{3}c_{\text{rms}}^2$) divided by wall area $L^2$:

$$P = \frac{1}{3}\frac{Nm}{V}c_{\text{rms}}^2 = \frac{1}{3}\rho c_{\text{rms}}^2$$

## Temperature as Molecular Energy

Equating $PV = \frac{1}{3}Nmc_{\text{rms}}^2$ with $PV = Nk_B T = nRT$ yields two celebrated results:

$$\bar{K}_{\text{molecule}} = \frac{1}{2}mc_{\text{rms}}^2 = \frac{3}{2}k_B T$$

$$c_{\text{rms}} = \sqrt{\frac{3RT}{M}} = \sqrt{\frac{3k_B T}{m}} = \sqrt{\frac{3P}{\rho}}$$

Notice two extraordinary insights:
- Every ideal gas at the **same temperature** shares the exact same average translational kinetic energy per molecule!
- Lighter molecules (small $M$) travel **faster** than heavier molecules ($c_{\text{rms}} \propto 1/\sqrt{M}$).

## Real-Life Scientific Context

At room temperature ($300\text{ K}$), nitrogen molecules fly at roughly $517\text{ m/s}$—faster than a commercial jet!—while tiny hydrogen molecules average nearly $1930\text{ m/s}$, fast enough for the fastest tail of molecules in the upper atmosphere to gradually escape Earth's gravity.

## Worked Numerical Problems

### Worked Example 1: RMS Speed of Nitrogen at Room Temperature

**Problem:** Compute the RMS speed of nitrogen gas ($\text{N}_2$, $M = 0.028\text{ kg/mol}$) at $T = 300\text{ K}$ ($R = 8.314\text{ J/(mol}\cdot\text{K)}$).

**Calculation:**

$$c_{\text{rms}} = \sqrt{\frac{3(8.314)(300)}{0.028}} = \sqrt{\frac{7482.6}{0.028}} = \sqrt{267{,}236} = 517\text{ m/s}$$

**Final Answer:** **$c_{\text{rms}} = 517\text{ m/s}$**.

### Worked Example 2: Average Kinetic Energy per Molecule

**Problem:** Find the average translational kinetic energy per molecule for any ideal gas at $T = 300\text{ K}$ ($k_B = 1.38 \times 10^{-23}\text{ J/K}$).

**Calculation:**

$$\bar{K} = \frac{3}{2}k_B T = 1.5(1.38 \times 10^{-23})(300) = 6.21 \times 10^{-21}\text{ J}$$

**Final Answer:** **$6.21 \times 10^{-21}\text{ J}$** per molecule (identical for $\text{He}$, $\text{N}_2$, and $\text{O}_2$ at $300\text{ K}$!).

## Common Mistakes & Checkpoints

- **Confusing RMS speed with ordinary arithmetic mean speed**: $\sqrt{\langle v^2 \rangle} \ne \langle v \rangle$ (specifically, $c_{\text{rms}} > v_{\text{avg}} > v_{\text{mp}}$).
- **Forgetting to double atomic mass for diatomic gases**: Oxygen is $\text{O}_2$ ($0.032\text{ kg/mol}$), not $0.016\text{ kg/mol}$.`,
  },
  {
    code: "10.3",
    slug: "ep-10-3-degrees-of-freedom-equipartition-mean-free-path",
    title: "Degrees of Freedom, Equipartition of Energy & Mean Free Path",
    summary:
      "Distribute thermal energy across monatomic and diatomic molecular motions and estimate average collision spacing inside a gas.",
    estimated_minutes: 21,
    real_life_example:
      "Even though air molecules race at over 500 m/s, perfume scent takes seconds to cross a room because each molecule collides billions of times per second—zigzagging over a microscopic mean free path under 100 nanometers.",
    formulas_markdown: String.raw`- **Equipartition Theorem**: Each quadratic degree of freedom carries $\dfrac{1}{2}k_B T$ per molecule ($\dfrac{1}{2}RT$ per mole).
- **Internal Energy & Heat Capacities** ($f$ degrees of freedom):
  - $U = \dfrac{f}{2}nRT$, $\quad C_v = \dfrac{f}{2}R$, $\quad C_p = C_v + R = \left(\dfrac{f}{2} + 1\right)R$, $\quad \gamma = \dfrac{C_p}{C_v} = 1 + \dfrac{2}{f}$.
  - Monatomic ($\text{He}, \text{Ar}$): $f = 3$, $\gamma = 5/3 \approx 1.67$.
  - Diatomic ($\text{N}_2, \text{O}_2$, room $T$): $f = 5$, $\gamma = 7/5 = 1.40$.
- **Mean Free Path** (Clausius / Maxwell): $\lambda = \dfrac{1}{\sqrt{2}\,\pi n d^2}$ ($n$ = number density $N/V$, $d$ = molecular diameter).`,
    content_markdown: String.raw`## Why It Matters

Heat a helium tank and a nitrogen tank equally: helium warms noticeably faster! Why? Because single helium atoms can only slide in 3 directions, whereas dumbbell-shaped nitrogen molecules also **tumble**—soaking up extra thermal energy into rotation before raising temperature.

## Degrees of Freedom and Equipartition

The **number of degrees of freedom ($f$)** counts independent ways a molecule stores mechanical energy:

| Gas Type | Translational | Rotational (room $T$) | Total $f$ | $C_v$ | $C_p$ | $\gamma = C_p/C_v$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Monatomic ($\text{He}, \text{Ne}, \text{Ar}$) | 3 | 0 | **3** | $\frac{3}{2}R$ | $\frac{5}{2}R$ | $1.67$ |
| Diatomic ($\text{N}_2, \text{O}_2, \text{H}_2$) | 3 | 2 | **5** | $\frac{5}{2}R$ | $\frac{7}{2}R$ | $1.40$ |
| Nonlinear polyatomic ($\text{H}_2\text{O}$) | 3 | 3 | **6** | $3R$ | $4R$ | $1.33$ |

By the **Equipartition of Energy Theorem**, in thermal equilibrium at temperature $T$, energy spreads evenly: **$\frac{1}{2}k_B T$ per molecule** (or $\frac{1}{2}RT$ per mole) into each degree of freedom. Total internal energy for $n$ moles becomes:

$$U = \frac{f}{2}nRT$$

## Mean Free Path ($\lambda$)

Gas molecules collide constantly and dart along jagged random walks. The **mean free path** is the average straight-line distance traveled between successive collisions:

$$\lambda = \frac{1}{\sqrt{2}\,\pi n d^2}$$

where $n = N/V = P/(k_B T)$ is number density ($\text{m}^{-3}$) and $d$ is molecular diameter. Pumping a chamber down to ultra-high vacuum shrinks $n$ dramatically, stretching $\lambda$ from nanometers out to meters or kilometers!

## Real-Life Scientific Context

Because nitrogen molecules collide roughly $5\text{ billion}$ times per second in everyday room air ($\lambda \approx 90\text{ nm}$), cooking aromas diffuse slowly rather than shooting instantly across the kitchen at $500\text{ m/s}$. Meanwhile, semiconductor lithography and particle accelerators pull hard vacuums so electron beams fly unimpeded without striking gas molecules.

## Worked Numerical Problems

### Worked Example 1: Internal Energy and Heat Capacities of Nitrogen

**Problem:** Find total internal energy $U$, $C_v$, $C_p$, and $\gamma$ for $n = 2.0\text{ mol}$ of diatomic nitrogen gas ($f = 5$) at $T = 300\text{ K}$ ($R = 8.314\text{ J/(mol}\cdot\text{K)}$).

**Calculation:**

- $U = \dfrac{5}{2}nRT = 2.5(2.0)(8.314)(300) = 12{,}471\text{ J} = 12.47\text{ kJ}$.
- $C_v = \dfrac{5}{2}(8.314) = 20.79\text{ J/(mol}\cdot\text{K)}$.
- $C_p = \dfrac{7}{2}(8.314) = 29.10\text{ J/(mol}\cdot\text{K)}$.
- $\gamma = \dfrac{C_p}{C_v} = \dfrac{7}{5} = 1.40$.

**Final Answer:** **$U = 12.47\text{ kJ}$**, **$C_v = 20.79$**, **$C_p = 29.10\text{ J/(mol}\cdot\text{K)}$**, **$\gamma = 1.40$**.

### Worked Example 2: Mean Free Path of Air at STP

**Problem:** Take molecular diameter $d = 3.0 \times 10^{-10}\text{ m}$ and number density $n = 2.69 \times 10^{25}\text{ m}^{-3}$ at STP. Estimate the mean free path $\lambda$.

**Calculation:**

$$\lambda = \frac{1}{\sqrt{2}\,\pi(2.69 \times 10^{25})(3.0 \times 10^{-10})^2} = \frac{1}{1.076 \times 10^7} = 9.30 \times 10^{-8}\text{ m} = 93\text{ nm}$$

**Final Answer:** **$\lambda \approx 93\text{ nm}$** (roughly $300$ molecular diameters between hits).

## Common Mistakes & Checkpoints

- **Giving a diatomic gas $f = 6$ at room temperature**: Rotation around the thin bond axis has negligible inertia, so only **2** rotational modes activate ($f = 5$); vibrational modes awaken only at much higher temperatures.
- **Confusing number density $n = N/V$ with moles $n$ inside $\lambda$**: In the mean free path equation, $n$ means molecules **per cubic meter**.`,
  },
  {
    code: "10.4",
    slug: "ep-10-4-saturated-vapor-dew-point-humidity",
    title: "Saturated Vapor, Dew Point, Relative Humidity & Hygrometry",
    summary:
      "Explain evaporation equilibrium, condensation at the dew point, relative humidity calculations, and wet-dry bulb hygrometry.",
    estimated_minutes: 22,
    real_life_example:
      "Winter mornings coat grass in glistening dew whenever overnight cooling drops air below its dew point, while wet laundry dries rapidly on crisp low-humidity days because surrounding air sits far below its saturation vapor capacity.",
    formulas_markdown: String.raw`- **Relative Humidity (RH)**:
  $$\text{RH} = \frac{\text{Actual Vapor Pressure } (f)}{\text{Saturation Vapor Pressure at air } T\,(F)} \times 100\% = \frac{\text{SVP at Dew Point}}{\text{SVP at Air Temperature}} \times 100\%$$
- **Absolute Humidity**: Mass of water vapor per unit volume of air ($\text{g/m}^3$).
- **Glaisher's Hygrometry Equation**: $\theta_{\text{dew}} = \theta_1 - G(\theta_1 - \theta_2)$ ($\theta_1$ = dry bulb, $\theta_2$ = wet bulb, $G$ = Glaisher's factor at $\theta_1$).`,
    content_markdown: String.raw`## Why It Matters

Why does a $32^\circ\text{C}$ coastal afternoon feel suffocatingly sticky while a $38^\circ\text{C}$ desert breeze feels tolerable? Your skin cools by **evaporating sweat**—and how quickly water evaporates depends on **relative humidity**, not temperature alone!

## Saturated vs. Unsaturated Vapor

Place water inside a closed jar: fast surface molecules escape into air while others bounce back into the liquid. Once escape rate equals return rate, the air above reaches dynamic equilibrium—**saturated vapor**. Its pressure (**Saturated Vapor Pressure, SVP**) depends *strictly on temperature* (it climbs rapidly with heating!) and does **not** obey Boyle's law.

- **Unsaturated vapor**: Contains less moisture than saturation ($f < F$); obeys gas laws approximately.
- **Saturated vapor**: Holds maximum possible vapor ($f = F$); compressing it simply condenses excess liquid instead of raising pressure.

## Dew Point and Relative Humidity

Cool humid evening air without adding water: its saturation ceiling $F$ falls until actual vapor pressure equals saturation ($f = F$). That threshold temperature—where tiny water droplets begin condensing—is the **dew point**!

$$\text{RH} = \frac{\text{SVP at Dew Point } (f)}{\text{SVP at Air Temperature } (F)} \times 100\%$$

*(Because dew point tells you the exact actual vapor pressure $f$, relative humidity rises automatically at night when temperature drops, even with identical moisture in the air!)*

## Wet-Dry Bulb Hygrometry & Glaisher's Formula

A hygrometer pairs a dry thermometer ($\theta_1$) with a wet-cloth thermometer ($\theta_2$). In dry air, water evaporates rapidly off the wet bulb, cooling $\theta_2$ sharply below $\theta_1$. Glaisher's empirical relation recovers dew point directly:

$$\theta_{\text{dew}} = \theta_1 - G(\theta_1 - \theta_2)$$

where $G$ is Glaisher's factor tabulated at dry-bulb temperature $\theta_1$.

## Real-Life Scientific Context

During clear winter nights, grass blades radiate heat quickly into space and chill nearby air below its dew point—depositing sparkling morning dew. On low-humidity sunny afternoons, wet clothes lose moisture rapidly because surrounding air sits well below saturation, allowing fast net evaporation.

## Worked Numerical Problems

### Worked Example 1: Relative Humidity from Dew Point

**Problem:** Afternoon air sits at $30^\circ\text{C}$ where $\text{SVP} = 31.8\text{ mmHg}$. A dew-point hygrometer measures condensation starting at $18^\circ\text{C}$ ($\text{SVP} = 15.5\text{ mmHg}$). Find the relative humidity.

**Calculation:**

$$\text{RH} = \frac{f}{F} \times 100\% = \frac{15.5}{31.8} \times 100\% = 48.7\%$$

**Final Answer:** Relative humidity is **$48.7\%$** (comfortable!).

### Worked Example 2: Wet-Dry Bulb Hygrometry with Glaisher's Factor

**Problem:** A hygrometer reads dry bulb $\theta_1 = 30.0^\circ\text{C}$ and wet bulb $\theta_2 = 24.0^\circ\text{C}$. Given Glaisher's factor $G = 1.65$ at $30^\circ\text{C}$, $\text{SVP}(20.1^\circ\text{C}) = 17.6\text{ mmHg}$, and $\text{SVP}(30.0^\circ\text{C}) = 31.8\text{ mmHg}$, find the dew point and relative humidity.

**Calculation:**

$$\theta_{\text{dew}} = 30.0 - 1.65(30.0 - 24.0) = 30.0 - 9.9 = 20.1^\circ\text{C}$$

$$\text{RH} = \frac{17.6}{31.8} \times 100\% = 55.3\%$$

**Final Answer:** Dew point **$20.1^\circ\text{C}$**; relative humidity **$55.3\%$**.

## Common Mistakes & Checkpoints

- **Dividing dew point temperature by air temperature ($\frac{18}{30}$)**: Always divide **vapor pressures ($f/F$)**, never raw Celsius temperatures!
- **Saying $100\%$ RH means the air is made of liquid water**: It simply means water vapor has reached its saturation limit at that temperature.
- **Expecting higher air temperature to *lower* SVP**: Warm air can hold dramatically **more** water vapor before condensing.`,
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
  console.log("\n=== Elementary Physics Part 3 Verification Table ===");
  console.log(
    `${"Code".padEnd(6)} | ${"Chars".padStart(6)} | ${"Status".padEnd(8)} | Title`
  );
  console.log("-".repeat(96));
  for (const row of rows) {
    console.log(
      `${row.code.padEnd(6)} | ${String(row.chars).padStart(6)} | ${row.status.padEnd(8)} | ${row.title}`
    );
  }
  console.log("-".repeat(96));
  console.log(`Total sub-modules verified: ${rows.length} / 16\n`);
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part3.mjs"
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

  // 2. Lookup Modules 7-10 and update summary + upsert overview row in public.lessons
  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [7, 8, 9, 10]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 4) {
    throw new Error("Could not find Modules 7-10 for elementary-physics.");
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
    const labelNum = String(ov.moduleNumber).padStart(2, "0");
    console.log(
      `Module M${labelNum} overview updated (summary + lesson '${ov.overviewSlug}').`
    );
  }

  // 3. Update all 16 Sub-Modules (7.1 - 10.4)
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
  console.log("All 16 Elementary Physics sub-modules (7.1-10.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
