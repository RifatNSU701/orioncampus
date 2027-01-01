import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 2 Content Seeder (Modules 4-6, Sub-Modules 4.1-6.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part2.mjs
 *   cd web && node scripts/seed-physics-part2.mjs --dry-run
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
// Module Chapter Overviews (M04 - M06)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 4,
    overviewSlug: "ep-m04-overview",
    title: "Newtonian Mechanics",
    summary:
      "Connect force, inertia, impulse, momentum conservation, friction, road banking, and rotational dynamics across four structured lessons (4.1-4.4).",
    content_markdown: String.raw`## Chapter Overview: Newtonian Mechanics

Dynamics tells you *how* an object moves; Newtonian mechanics explains *why* that motion changes. A handful of compact laws govern everything from a seatbelt locking during a sudden stop to a rocket lifting off a launchpad and a figure skater accelerating into a tight spin.

### How the Four Sub-Modules Connect

1. **4.1 Newton's Laws of Motion, Force, Inertia, Impulse & Applications** introduces inertial mass, free-body diagrams, apparent weight in elevators, and how spreading a collision over more time slashes peak impact force.
2. **4.2 Conservation of Linear Momentum & Elastic / Inelastic Collisions** tracks isolated systems of interacting bodies, connecting recoil, billiard collisions, coupled rail cars, and continuous rocket thrust.
3. **4.3 Friction, Banking of Roads & Circular Dynamics** combines real surface friction with centripetal requirements to explain inclined planes, safe cornering speeds, and tilted highway bends.
4. **4.4 Rotational Dynamics: Moment of Inertia, Torque, Angular Momentum & Axes Theorems** translates every linear law into spinning rigid bodies using torque, rotational inertia, and angular momentum conservation.

### Study Strategy

Draw a clean **free-body diagram** for every body separately before writing $\sum F = ma$. Mark *only* real physical forces acting on the object—gravity, normal contact, tension, friction, or applied pushes—never an imaginary "ma arrow" or "centrifugal force" inside an inertial frame.`,
    key_takeaways: [
      "Net force determines acceleration, never velocity alone.",
      "Impulse equals change in momentum; longer collision times dramatically lower peak impact forces.",
      "Total linear momentum is conserved whenever net external force equals zero.",
      "Banking a curved road angles part of the normal force inward to supply centripetal acceleration safely.",
      "Torque plays the role of force and moment of inertia plays the role of mass in rotational motion.",
    ],
  },
  {
    moduleNumber: 5,
    overviewSlug: "ep-m05-overview",
    title: "Work, Energy and Power",
    summary:
      "Quantify mechanical work, kinetic and potential energy, conservation laws, power output, and efficiency across four structured lessons (5.1-5.4).",
    content_markdown: String.raw`## Chapter Overview: Work, Energy and Power

Force and acceleration solve motion directly, yet tracking changing angles and variable pushes quickly becomes tedious. Energy provides an extraordinarily clean accounting ledger: instead of computing every twist along a curved track, you simply compare the energy stored at the start with the energy present at the finish.

### How the Four Sub-Modules Connect

1. **5.1 Work Done by Constant and Variable Forces** defines mechanical work as force acting along displacement, handling both constant dot products and varying spring forces via areas and integrals.
2. **5.2 Kinetic Energy, Work-Energy Theorem & Potential Energy** links net work straight to changes in motion energy and introduces gravitational and elastic stored energies.
3. **5.3 Conservative & Non-Conservative Forces and Conservation of Mechanical Energy** clarifies when total mechanical energy stays fixed and how friction converts part of it into thermal energy.
4. **5.4 Power, Efficiency & Practical Applications** brings time into the ledger, sizing electric pumps, vehicle engines, and hydroelectric turbines honestly with real-world efficiency ratios.

### Study Strategy

Whenever a problem asks for final **speed** after a curved drop, spring launch, or rough slide without mentioning time, reach for energy conservation or the Work-Energy Theorem first—it saves pages of algebra.`,
    key_takeaways: [
      "A force perpendicular to displacement does zero mechanical work.",
      "Net work performed on a body always equals its change in kinetic energy.",
      "Mechanical energy is conserved when only conservative forces do work.",
      "Real machines always deliver less useful output power than input power because of efficiency losses.",
    ],
  },
  {
    moduleNumber: 6,
    overviewSlug: "ep-m06-overview",
    title: "Gravitation and Gravity",
    summary:
      "Explore universal gravitation, planetary orbits, altitude and depth variations in g, gravitational potential, escape velocity, and satellites (6.1-6.4).",
    content_markdown: String.raw`## Chapter Overview: Gravitation and Gravity

The same invisible pull that brings a dropped apple to the floor also bends the Moon into a permanent ellipse around Earth and holds galaxies together across millions of light-years. Universal gravitation unites laboratory mechanics with celestial astronomy in one sweeping inverse-square law.

### How the Four Sub-Modules Connect

1. **6.1 Newton's Law of Universal Gravitation & Kepler's Laws of Planetary Motion** pairs inverse-square attraction with the three empirical rules governing elliptical planetary orbits and orbital periods.
2. **6.2 Acceleration Due to Gravity and Its Variation with Altitude, Depth & Rotation** computes how local $g$ weakens high above Earth, drops linearly inside Earth, and shifts slightly with latitude and planetary spin.
3. **6.3 Gravitational Field Intensity and Gravitational Potential** moves to field language so energy changes over planetary distances stay exact where $mgh$ fails.
4. **6.4 Escape Velocity, Orbital Velocity & Artificial Satellites** derives launch speeds needed to circle Earth, hover over the equator in geostationary orbit, or leave Earth's pull altogether—explaining why orbiting astronauts float effortlessly.

### Study Strategy

Watch the reference distance $r$: universal gravitation formulas always measure $r$ from the **center** of a planet ($r = R + h$), never just altitude $h$ above the surface!`,
    key_takeaways: [
      "Gravitational attraction varies inversely with the square of center-to-center distance.",
      "Kepler's third law links orbital period squared directly to semi-major axis cubed.",
      "Local g decreases with both altitude above Earth and depth inside a uniform Earth.",
      "Escape velocity equals sqrt(2) times circular orbital velocity at the same radius.",
      "Astronauts feel weightless because both they and their spacecraft fall freely together around Earth.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Complete Sub-Modules (4.1 through 6.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // =========================================================================
  // MODULE 4: Newtonian Mechanics
  // =========================================================================
  {
    code: "4.1",
    slug: "ep-4-1-newtons-laws-force-impulse",
    title: "Newton's Laws of Motion, Force, Inertia, Impulse & Applications",
    summary:
      "Apply all three laws of motion, free-body diagrams, net force, and impulse-momentum reasoning to everyday mechanical interactions.",
    estimated_minutes: 22,
    real_life_example:
      "Modern cars pair collapsible crumple zones with airbags to stretch a crash stop from roughly 20 milliseconds to 140 milliseconds—cutting peak impact force on the occupant by a factor of seven while delivering the exact same impulse.",
    formulas_markdown: String.raw`- **Linear Momentum**: $\vec{p} = m\vec{v}$ ($\text{kg}\cdot\text{m/s}$, dimension $[MLT^{-1}]$).
- **Newton's Second Law**: $\vec{F}_{\text{net}} = \dfrac{d\vec{p}}{dt} = m\vec{a}$ (constant mass), unit: $1\text{ N} = 1\text{ kg}\cdot\text{m/s}^2$.
- **Newton's Third Law**: $\vec{F}_{AB} = -\vec{F}_{BA}$ (equal magnitude, opposite direction, acting on *different* bodies).
- **Impulse & Impulse-Momentum Theorem**: $\vec{J} = \int \vec{F}\,dt = \vec{F}_{\text{avg}}\Delta t = \Delta\vec{p} = m(\vec{v} - \vec{u})$.
- **Elevator Apparent Weight**: Accelerating up: $N = m(g + a)$; accelerating down: $N = m(g - a)$; free fall ($a = g$): $N = 0$.`,
    content_markdown: String.raw`## Why It Matters

Why do passengers lurch forward when a bus brakes suddenly? Why does catching a hard cricket ball sting less when you pull your hands backward? Newton's three laws turn intuitive pushes and pulls into precise predictions governing safety engineering, elevators, bridges, and spacecraft.

## Newton's Three Laws of Motion

1. **First Law (Law of Inertia)**: An object remains at rest or moves at constant velocity in a straight line unless acted upon by a nonzero net external force. **Mass** measures translational inertia—resistance to changing velocity.
2. **Second Law**: The rate of change of linear momentum equals the net external force applied in that direction:

$$\vec{F}_{\text{net}} = \frac{d\vec{p}}{dt} = \frac{d(m\vec{v})}{dt} = m\vec{a} \quad (\text{constant } m)$$

3. **Third Law (Action-Reaction)**: Whenever body A pushes body B with force $\vec{F}_{AB}$, body B pushes body A simultaneously with $-\vec{F}_{BA}$. Because action and reaction act on **two separate objects**, they never cancel each other on one body's free-body diagram.

## Impulse and Collision Safety

When a force acts briefly during a kick, hammer strike, or collision, tracking the exact instantaneous force curve is hard—yet the total area under the $F\text{-}t$ graph equals the **impulse** $\vec{J}$:

$$\vec{J} = \vec{F}_{\text{avg}}\Delta t = \Delta\vec{p} = m(\vec{v} - \vec{u})$$

For a fixed mass and fixed velocity change, $\Delta\vec{p}$ is locked. Stretching the stopping duration $\Delta t$ therefore lowers average impact force $F_{\text{avg}}$ proportionally.

| SI Quantity | Unit | Dimension |
| :--- | :--- | :--- |
| Force ($\vec{F}$) | newton ($\text{N}$) | $[MLT^{-2}]$ |
| Momentum ($\vec{p}$) | $\text{kg}\cdot\text{m/s}$ | $[MLT^{-1}]$ |
| Impulse ($\vec{J}$) | $\text{N}\cdot\text{s}$ (same as $\text{kg}\cdot\text{m/s}$) | $[MLT^{-1}]$ |

## Real-Life Scientific Context

Automotive engineers deliberately design front hoods as **crumple zones** alongside inflatable airbags. Stopping a $70\text{ kg}$ driver traveling at $20\text{ m/s}$ always demands an impulse of $1400\text{ N}\cdot\text{s}$; lengthening impact time from $0.02\text{ s}$ (rigid cabin hit) to $0.14\text{ s}$ (airbag cushion) slashes peak force from a lethal $70\text{ kN}$ down to $10\text{ kN}$.

## Worked Numerical Problems

### Worked Example 1: Impulse and Airbag Force Reduction

**Problem:** A $70\text{ kg}$ crash-test dummy traveling at $u = 20\text{ m/s}$ comes to rest ($v = 0$). Compute the impulse required and compare average stopping force (a) without an airbag ($\Delta t = 0.020\text{ s}$) and (b) with an airbag ($\Delta t = 0.14\text{ s}$).

**Given:** $m = 70\text{ kg}$, $u = 20\text{ m/s}$, $v = 0$.

**Formula:** $J = m(v - u)$, $F_{\text{avg}} = J / \Delta t$.

**Calculation:**

$$J = 70(0 - 20) = -1400\text{ N}\cdot\text{s}$$

- (a) Without airbag: $|F_{\text{avg}}| = \dfrac{1400}{0.020} = 70{,}000\text{ N}$ ($70\text{ kN}$).
- (b) With airbag: $|F_{\text{avg}}| = \dfrac{1400}{0.14} = 10{,}000\text{ N}$ ($10\text{ kN}$).

**Final Answer:** Impulse **$-1400\text{ N}\cdot\text{s}$**; average force drops from **$70\text{ kN}$** to **$10\text{ kN}$** (7 times smaller).

### Worked Example 2: Atwood Machine (Connected Masses)

**Problem:** Two masses $m_1 = 6.0\text{ kg}$ and $m_2 = 4.0\text{ kg}$ hang from opposite ends of a light inextensible string over a smooth frictionless pulley ($g = 10\text{ m/s}^2$). Find the acceleration $a$ and string tension $T$.

**Calculation:**

For $m_1$ (accelerating down): $m_1 g - T = m_1 a$.
For $m_2$ (accelerating up): $T - m_2 g = m_2 a$.

Adding both equations cancels $T$:

$$(m_1 - m_2)g = (m_1 + m_2)a \implies a = \frac{(6.0 - 4.0)(10)}{6.0 + 4.0} = \frac{20}{10} = 2.0\text{ m/s}^2$$

Substituting back: $T = m_2(g + a) = 4.0(10 + 2.0) = 48\text{ N}$.

**Final Answer:** **$a = 2.0\text{ m/s}^2$**, **$T = 48\text{ N}$**.

### Worked Example 3: Apparent Weight Inside an Elevator

**Problem:** A $60\text{ kg}$ student stands on a bathroom scale calibrated in newtons inside an elevator ($g = 9.8\text{ m/s}^2$). Find the scale reading when accelerating (a) upward at $2.0\text{ m/s}^2$ and (b) downward at $2.0\text{ m/s}^2$.

**Calculation:**

- (a) Upward: $N = m(g + a) = 60(9.8 + 2.0) = 708\text{ N}$.
- (b) Downward: $N = m(g - a) = 60(9.8 - 2.0) = 468\text{ N}$.

**Final Answer:** **$708\text{ N}$** accelerating upward; **$468\text{ N}$** accelerating downward.

## Common Mistakes & Checkpoints

- **Canceling action-reaction pairs**: The horse pulls the cart and the cart pulls the horse equally—yet the cart moves forward because the *ground pushes the horse* harder than friction holds the cart back.
- **Confusing mass and weight**: Mass ($60\text{ kg}$) stays constant everywhere; weight ($W = mg$) changes with local gravity.
- **Assuming constant downward velocity makes you feel lighter**: Moving downward at steady velocity means $a = 0$, so $N = mg$.`,
  },
  {
    code: "4.2",
    slug: "ep-4-2-momentum-conservation-collisions",
    title: "Conservation of Linear Momentum & Elastic / Inelastic Collisions",
    summary:
      "Analyze isolated systems, recoil events, and head-on elastic or inelastic collisions using total momentum and energy balance.",
    estimated_minutes: 22,
    real_life_example:
      "Spacecraft engines operate in the vacuum of space without air to push against: expelling hot exhaust gas rapidly backward drives the rocket forward by momentum conservation, just as crisp billiard-ball strikes transfer nearly all velocity on impact.",
    formulas_markdown: String.raw`- **Conservation of Linear Momentum** ($\sum \vec{F}_{\text{ext}} = \vec{0}$):
  $$m_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2$$
- **Coefficient of Restitution**: $e = \dfrac{v_2 - v_1}{u_1 - u_2}$ ($e = 1$ elastic, $0 < e < 1$ partially inelastic, $e = 0$ perfectly inelastic).
- **1D Perfectly Elastic Collision**:
  $$v_1 = \frac{m_1 - m_2}{m_1 + m_2}u_1 + \frac{2m_2}{m_1 + m_2}u_2, \qquad v_2 = \frac{2m_1}{m_1 + m_2}u_1 + \frac{m_2 - m_1}{m_1 + m_2}u_2$$
- **Perfectly Inelastic Collision (stick together)**: $v = \dfrac{m_1 u_1 + m_2 u_2}{m_1 + m_2}$.
- **Rocket Thrust & Acceleration**: $F_{\text{thrust}} = v_e \left|\dfrac{dm}{dt}\right|$, $\quad a = \dfrac{v_e \left|dm/dt\right| - Mg}{M}$ (near Earth).`,
    content_markdown: String.raw`## Why It Matters

Collisions happen faster than any timer can track peak internal forces. Fortunately, by Newton's third law every internal force inside an isolated pair is balanced by an equal opposite reaction on its partner. Total momentum before impact therefore equals total momentum immediately afterward—letting physicists predict recoil, vehicle crashes, particle scattering, and rocket launches effortlessly.

## Conservation of Linear Momentum

For a two-body system experiencing zero net external force ($\vec{F}_{\text{ext}} = \vec{0}$):

$$\frac{d}{dt}(\vec{p}_1 + \vec{p}_2) = \vec{F}_{12} + \vec{F}_{21} = \vec{0} \implies m_1\vec{u}_1 + m_2\vec{u}_2 = m_1\vec{v}_1 + m_2\vec{v}_2$$

Remember that momentum is a **vector**: assign positive and negative signs along your axis before plugging in velocities.

## Comparing Collision Types

| Collision Type | Linear Momentum Conserved? | Kinetic Energy Conserved? | Restitution $e$ | Everyday Example |
| :--- | :--- | :--- | :--- | :--- |
| **Elastic** | Yes | Yes | $e = 1$ | Steel Newton's cradle spheres, atomic gas hits |
| **Partially Inelastic** | Yes | No (some heat/sound) | $0 < e < 1$ | Bouncing tennis ball, foot kicking soccer ball |
| **Perfectly Inelastic** | Yes | No (maximum KE lost) | $e = 0$ | Coupling freight cars, clay sticking to block |

For a head-on elastic collision with **equal masses** ($m_1 = m_2$), the two spheres simply swap velocities!

## Variable-Mass Systems: Rocket Propulsion

A rocket loses mass continuously as it burns propellant at rate $R = |dm/dt|$ and ejects exhaust at relative speed $v_e$ backward. Momentum conservation over an infinitesimal interval $dt$ produces forward **thrust**:

$$F_{\text{thrust}} = v_e \left|\frac{dm}{dt}\right|$$

As propellant burns off, the rocket's mass $M$ shrinks rapidly—so acceleration climbs sharply even when engine thrust stays constant! Ignoring gravity, integrating gives the rocket equation: $v = v_0 + v_e \ln(M_0 / M)$.

## Real-Life Scientific Context

Orbital rockets never push off the launchpad air; they push off their own exhaust mass. Meanwhile, railway engineers install shock-absorbing couplers on freight cars because perfectly inelastic coupling always converts a substantial fraction of kinetic energy into heat, vibration, and noise.

## Worked Numerical Problems

### Worked Example 1: Head-On Elastic Collision

**Problem:** A $2.0\text{ kg}$ sphere moving at $u_1 = +6.0\text{ m/s}$ collides elastically head-on with a stationary $4.0\text{ kg}$ sphere ($u_2 = 0$). Find both final velocities and verify kinetic energy conservation.

**Calculation:**

$$v_1 = \frac{2.0 - 4.0}{2.0 + 4.0}(6.0) = \frac{-2.0}{6.0}(6.0) = -2.0\text{ m/s}$$

$$v_2 = \frac{2(2.0)}{2.0 + 4.0}(6.0) = \frac{4.0}{6.0}(6.0) = +4.0\text{ m/s}$$

Check momentum: $p_i = 2(6) = 12\text{ kg}\cdot\text{m/s}$; $p_f = 2(-2) + 4(4) = 12\text{ kg}\cdot\text{m/s}$.
Check kinetic energy: $K_i = \frac{1}{2}(2)(6^2) = 36\text{ J}$; $K_f = \frac{1}{2}(2)(-2)^2 + \frac{1}{2}(4)(4^2) = 4 + 32 = 36\text{ J}$.

**Final Answer:** **$v_1 = -2.0\text{ m/s}$** (rebounds backward) and **$v_2 = +4.0\text{ m/s}$** (forward).

### Worked Example 2: Perfectly Inelastic Coupling & Energy Lost

**Problem:** A $1000\text{ kg}$ rail car rolling at $4.0\text{ m/s}$ couples onto a stationary $1500\text{ kg}$ car. Find their shared speed and the kinetic energy lost to heat and sound.

**Calculation:**

$$v = \frac{(1000)(4.0) + 0}{1000 + 1500} = \frac{4000}{2500} = 1.6\text{ m/s}$$

$$K_i = \frac{1}{2}(1000)(4.0)^2 = 8000\text{ J}, \qquad K_f = \frac{1}{2}(2500)(1.6)^2 = 3200\text{ J}$$

$$\Delta K_{\text{lost}} = 8000 - 3200 = 4800\text{ J} \quad (60\%\text{ of initial KE})$$

**Final Answer:** Shared speed **$1.6\text{ m/s}$**; kinetic energy dissipated **$4800\text{ J}$**.

### Worked Example 3: Rocket Thrust & Liftoff Acceleration

**Problem:** A rocket of initial mass $M = 20{,}000\text{ kg}$ ejects exhaust gas vertically downward at $v_e = 2500\text{ m/s}$ at rate $120\text{ kg/s}$. Find the thrust and initial upward acceleration ($g = 9.8\text{ m/s}^2$).

**Calculation:**

$$F_{\text{thrust}} = 2500 \times 120 = 3.0 \times 10^5\text{ N} = 300\text{ kN}$$

$$W = Mg = 20{,}000 \times 9.8 = 1.96 \times 10^5\text{ N} = 196\text{ kN}$$

$$a = \frac{F_{\text{thrust}} - W}{M} = \frac{300{,}000 - 196{,}000}{20{,}000} = \frac{104{,}000}{20{,}000} = 5.2\text{ m/s}^2$$

**Final Answer:** Thrust **$300\text{ kN}$**; initial acceleration **$5.2\text{ m/s}^2$ upward**.

## Common Mistakes & Checkpoints

- **Omitting minus signs for rebounding bodies**: Reversing from $+5\text{ m/s}$ to $-5\text{ m/s}$ changes momentum by $-10m$, not $0$.
- **Assuming kinetic energy is conserved in inelastic hits**: Momentum is conserved, **never** total kinetic energy when objects dent, heat up, or stick.
- **Forgetting to subtract $Mg$ when computing vertical rocket acceleration**: Thrust must first overcome weight before accelerating the rocket upward.`,
  },
  {
    code: "4.3",
    slug: "ep-4-3-friction-banking-circular-dynamics",
    title: "Friction, Banking of Roads & Circular Dynamics",
    summary:
      "Calculate static and kinetic friction, limiting angles, safe cornering speeds, and banked roadway geometry with free-body forces.",
    estimated_minutes: 23,
    real_life_example:
      "Expressway ramps and motorsport speedways tilt their outer edges upward so the road's normal contact force angles inward, safely supplying centripetal force at high speed even when rain drastically reduces tire friction.",
    formulas_markdown: String.raw`- **Static Friction (self-adjusting)**: $0 \le f_s \le \mu_s N$ (limiting maximum $f_{s,\max} = \mu_s N$).
- **Kinetic Friction**: $f_k = \mu_k N$ (typically $\mu_k < \mu_s$).
- **Angle of Friction & Repose**: $\tan\lambda = \mu_s$; a block on an incline just starts sliding when $\theta = \theta_r = \tan^{-1}(\mu_s)$.
- **Flat Circular Turn Maximum Speed**: $v_{\max} = \sqrt{\mu_s r g}$.
- **Frictionless Banked Road Angle**: $\tan\theta = \dfrac{v^2}{rg}$, outer-edge elevation $h = w\sin\theta$ (road width $w$).
- **Banked Road Maximum Speed with Friction**:
  $$v_{\max} = \sqrt{rg\,\frac{\mu_s + \tan\theta}{1 - \mu_s\tan\theta}}$$`,
    content_markdown: String.raw`## Why It Matters

Without friction, walking would be impossible and every car would slide straight off the first curve. Yet too much friction wastes engine fuel and wears tires down quickly. Understanding static friction, kinetic friction, and road banking lets civil engineers build fast, safe highways and mountain hairpins that stay reliable even in rain.

## Static vs. Kinetic Friction

When two dry surfaces press together with normal force $N$:
- **Static Friction ($f_s$)**: Prevents surfaces from starting to slide. It adjusts automatically to match the applied push up to its limit $f_{s,\max} = \mu_s N$.
- **Kinetic Friction ($f_k$)**: Opposes active sliding at nearly constant value $f_k = \mu_k N$, typically slightly smaller than $f_{s,\max}$ because microscopic surface peaks skip over each other once moving.

On an incline tilted at angle $\theta$, gravity splits into $mg\sin\theta$ parallel to the slope and $mg\cos\theta$ perpendicular to it ($N = mg\cos\theta$). Slipping starts at the **angle of repose** $\theta_r$:

$$mg\sin\theta_r = \mu_s mg\cos\theta_r \implies \tan\theta_r = \mu_s$$

## Flat Curves vs. Banked Curves

On a **flat horizontal curve** of radius $r$, only static tire friction points inward to supply centripetal force:

$$\mu_s mg \ge \frac{mv^2}{r} \implies v_{\max} = \sqrt{\mu_s r g}$$

Rain or oil cuts $\mu_s$ sharply, risking skids. Engineers solve this by **banking** the road—raising its outer edge by angle $\theta$. Resolving the tilted normal force $N$:
- Vertical balance: $N\cos\theta = mg$.
- Horizontal centripetal pull: $N\sin\theta = \dfrac{mv^2}{r}$.

Dividing both equations eliminates both $m$ and $N$:

$$\tan\theta = \frac{v^2}{rg}$$

At this **design speed**, the car negotiates the curve without needing *any* sideways tire friction! If friction $\mu_s$ is also present, the upper safe speed rises to:

$$v_{\max} = \sqrt{rg\,\frac{\mu_s + \tan\theta}{1 - \mu_s\tan\theta}}$$

*(Note: A cyclist turning on a flat road automatically mimics banking by leaning inward at $\tan\theta = v^2 / (rg)$.)*

## Real-Life Scientific Context

High-speed oval racing tracks bank corners as steeply as $30^\circ$ or more so cars hold $280+\text{ km/h}$ turns cleanly. Everyday highway ramps use modest banking ($6^\circ\text{-}12^\circ$) so commuters corner smoothly in wet weather while slower trucks still stay parked safely on the slope.

## Worked Numerical Problems

### Worked Example 1: Block Sliding Down a Rough Incline

**Problem:** A $10\text{ kg}$ crate slides down a $30^\circ$ ramp with kinetic friction coefficient $\mu_k = 0.20$ ($g = 9.8\text{ m/s}^2$). Find its acceleration down the slope.

**Given:** $m = 10\text{ kg}$, $\theta = 30^\circ$, $\mu_k = 0.20$.

**Calculation:**

- Normal force: $N = mg\cos 30^\circ = 10(9.8)(0.8660) = 84.87\text{ N}$.
- Kinetic friction: $f_k = \mu_k N = 0.20(84.87) = 16.97\text{ N}$.
- Down-slope gravity component: $mg\sin 30^\circ = 10(9.8)(0.5) = 49.0\text{ N}$.
- Net acceleration: $a = \dfrac{49.0 - 16.97}{10} = 3.20\text{ m/s}^2$.

**Final Answer:** **$a = 3.20\text{ m/s}^2$ down the ramp**.

### Worked Example 2: Ideal Banked Highway Curve & Outer Elevation

**Problem:** An $8.0\text{ m}$-wide highway turn has radius $r = 100\text{ m}$ and design speed $v = 20\text{ m/s}$ ($g = 9.8\text{ m/s}^2$). Find the ideal banking angle $\theta$ and how much higher the outer edge must sit than the inner edge.

**Calculation:**

$$\tan\theta = \frac{v^2}{rg} = \frac{20^2}{100(9.8)} = \frac{400}{980} = 0.4082 \implies \theta = 22.2^\circ$$

$$h = w\sin\theta = 8.0\sin 22.2^\circ = 8.0(0.3778) = 3.02\text{ m}$$

**Final Answer:** Banking angle **$\theta = 22.2^\circ$**, outer-edge elevation **$3.02\text{ m}$**.

### Worked Example 3: Maximum Safe Speed on a Banked Turn with Friction

**Problem:** A curve of radius $r = 80\text{ m}$ is banked at $15^\circ$. If $\mu_s = 0.30$ between tires and asphalt ($g = 9.8\text{ m/s}^2$), find the maximum safe cornering speed.

**Given:** $rg = 80(9.8) = 784$, $\tan 15^\circ = 0.2679$, $\mu_s = 0.30$.

**Calculation:**

$$v_{\max} = \sqrt{784 \times \frac{0.30 + 0.2679}{1 - (0.30)(0.2679)}} = \sqrt{784 \times \frac{0.5679}{0.9196}} = \sqrt{484.16} = 22.0\text{ m/s}$$

**Final Answer:** Maximum safe speed is **$22.0\text{ m/s}$** (**$79.2\text{ km/h}$**).

## Common Mistakes & Checkpoints

- **Setting $N = mg$ on a ramp or banked turn**: On an incline, $N = mg\cos\theta$; on a frictionless banked curve, $N = mg / \cos\theta$.
- **Assuming static friction always equals $\mu_s N$**: If you push a heavy box with $10\text{ N}$ and $f_{s,\max} = 50\text{ N}$, friction responds with only **$10\text{ N}$**.
- **Forgetting to convert km/h to m/s before computing $v^2 / (rg)$**: Always divide km/h by $3.6$ first.`,
  },
  {
    code: "4.4",
    slug: "ep-4-4-rotational-dynamics-inertia-torque",
    title: "Rotational Dynamics: Moment of Inertia, Torque, Angular Momentum & Axes Theorems",
    summary:
      "Model spinning rigid bodies using torque, moment of inertia, parallel and perpendicular axis theorems, and angular momentum conservation.",
    estimated_minutes: 23,
    real_life_example:
      "A figure skater triples her spin rate simply by pulling outstretched arms close to her chest (shrinking moment of inertia I while angular momentum L = I*omega stays conserved), while heavy industrial flywheels maximize rim mass to stabilize engine speed.",
    formulas_markdown: String.raw`- **Moment of Inertia**: $I = \sum m_i r_i^2 = \int r^2\,dm$ ($\text{kg}\cdot\text{m}^2$); radius of gyration $K = \sqrt{I/M}$.
- **Common Shapes (about center)**: Thin hoop: $MR^2$; Solid disk/cylinder: $\frac{1}{2}MR^2$; Solid sphere: $\frac{2}{5}MR^2$; Thin rod (center): $\frac{1}{12}ML^2$; Thin rod (end): $\frac{1}{3}ML^2$.
- **Parallel-Axis Theorem**: $I = I_{\text{cm}} + Md^2$.
- **Perpendicular-Axis Theorem (planar lamina only)**: $I_z = I_x + I_y$.
- **Torque & Rotational Second Law**: $\vec{\tau} = \vec{r}\times\vec{F}$, $\quad \tau = I\alpha$.
- **Angular Momentum & Conservation**: $\vec{L} = \vec{r}\times\vec{p} = I\vec{\omega}$; if $\tau_{\text{ext}} = 0$, $I_1\omega_1 = I_2\omega_2$.
- **Rotational Kinetic Energy**: $K_{\text{rot}} = \frac{1}{2}I\omega^2$.`,
    content_markdown: String.raw`## Why It Matters

Not every object slides cleanly like a point dot—doors swing on hinges, wheels roll down hills, turbines spin inside power plants, and planets rotate daily on their axes. Rotational dynamics gives you a direct mirror dictionary linking every linear concept to its spinning twin.

## The Linear-to-Rotational Dictionary

| Linear Concept | Rotational Twin | Relation |
| :--- | :--- | :--- |
| Mass ($m$) | Moment of inertia ($I$) | $I = \sum m_i r_i^2$ |
| Force ($\vec{F}$) | Torque ($\vec{\tau}$) | $\vec{\tau} = \vec{r}\times\vec{F}$ |
| Acceleration ($a$) | Angular acceleration ($\alpha$) | $a_t = r\alpha$ |
| Newton's 2nd Law ($F = ma$) | Rotational 2nd Law ($\tau = I\alpha$) | $\tau = dL/dt$ |
| Momentum ($p = mv$) | Angular momentum ($L = I\omega$) | $\vec{L} = \vec{r}\times\vec{p}$ |
| Kinetic energy ($\frac{1}{2}mv^2$) | Rotational KE ($\frac{1}{2}I\omega^2$) | Total rolling KE = $\frac{1}{2}mv^2 + \frac{1}{2}I\omega^2$ |

Notice **moment of inertia $I$ depends on *both* mass AND where that mass sits relative to the axis**. Pushing mass farther from the spin axis increases $I$ dramatically (as $r^2$!).

## Parallel-Axis and Perpendicular-Axis Theorems

These two theorems compute $I$ about tricky axes without redoing integrals:

1. **Parallel-Axis Theorem (any 3D rigid body)**: If you know $I_{\text{cm}}$ through the center of mass, the inertia about any parallel axis shifted by perpendicular distance $d$ is:

$$I = I_{\text{cm}} + Md^2$$

2. **Perpendicular-Axis Theorem (flat 2D sheet/lamina only)**: If $x$ and $y$ lie in the plane of the sheet and $z$ stands perpendicular through their intersection:

$$I_z = I_x + I_y$$

## Conservation of Angular Momentum

When net external torque vanishes ($\tau_{\text{ext}} = 0$), total angular momentum stays constant:

$$I_1\omega_1 = I_2\omega_2$$

If $I$ shrinks by half, spin rate $\omega$ **doubles** automatically! (Note: rotational kinetic energy $\frac{1}{2}I\omega^2 = L^2/(2I)$ *increases* because internal muscle work pulled mass inward against its outward tendency.)

## Real-Life Scientific Context

A spinning figure skater draws her arms tight to slash $I$ and triple her spin speed cleanly. In heavy machinery, engineers place most of a flywheel's iron mass along its outer **rim** rather than near the axle—maximizing $I$ for minimal weight so engine pulses smooth out evenly.

## Worked Numerical Problems

### Worked Example 1: Parallel-Axis Theorem on a Rod

**Problem:** A uniform rod has mass $M = 3.0\text{ kg}$ and length $L = 2.0\text{ m}$. Given $I_{\text{cm}} = \frac{1}{12}ML^2$ about its midpoint, find $I$ about a perpendicular axis passing through one end.

**Given:** $M = 3.0\text{ kg}$, $L = 2.0\text{ m}$, shift $d = L/2 = 1.0\text{ m}$.

**Calculation:**

$$I_{\text{cm}} = \frac{1}{12}(3.0)(2.0)^2 = 1.0\text{ kg}\cdot\text{m}^2$$

$$I_{\text{end}} = I_{\text{cm}} + Md^2 = 1.0 + 3.0(1.0)^2 = 4.0\text{ kg}\cdot\text{m}^2$$

*(Cross-check: $\frac{1}{3}ML^2 = \frac{1}{3}(3.0)(4.0) = 4.0\text{ kg}\cdot\text{m}^2$.)*

**Final Answer:** **$I_{\text{end}} = 4.0\text{ kg}\cdot\text{m}^2$**.

### Worked Example 2: Flywheel Torque and Stored Energy

**Problem:** A solid steel flywheel cylinder ($M = 10\text{ kg}$, $R = 0.40\text{ m}$) accelerates uniformly from rest to $\omega = 50\text{ rad/s}$ in $5.0\text{ s}$. Find its moment of inertia, required net torque, and stored rotational kinetic energy.

**Calculation:**

- $I = \frac{1}{2}MR^2 = 0.5(10)(0.40)^2 = 0.80\text{ kg}\cdot\text{m}^2$.
- $\alpha = \dfrac{50 - 0}{5.0} = 10\text{ rad/s}^2 \implies \tau = I\alpha = 0.80(10) = 8.0\text{ N}\cdot\text{m}$.
- $K_{\text{rot}} = \frac{1}{2}I\omega^2 = 0.5(0.80)(50)^2 = 1000\text{ J}$.

**Final Answer:** **$I = 0.80\text{ kg}\cdot\text{m}^2$**, **$\tau = 8.0\text{ N}\cdot\text{m}$**, **$K_{\text{rot}} = 1000\text{ J}$**.

### Worked Example 3: Figure Skater Conservation of Angular Momentum

**Problem:** A skater rotates at $\omega_1 = 1.2\text{ rev/s}$ with arms extended ($I_1 = 4.5\text{ kg}\cdot\text{m}^2$). She pulls her arms in, lowering her moment of inertia to $I_2 = 1.5\text{ kg}\cdot\text{m}^2$. Find her new spin rate and the factor by which her kinetic energy changes.

**Calculation:**

$$\omega_2 = \frac{I_1}{I_2}\omega_1 = \frac{4.5}{1.5}(1.2) = 3.6\text{ rev/s}$$

$$\frac{K_2}{K_1} = \frac{\frac{1}{2}I_2\omega_2^2}{\frac{1}{2}I_1\omega_1^2} = \frac{1.5(3.6)^2}{4.5(1.2)^2} = 3.0$$

**Final Answer:** New spin rate **$3.6\text{ rev/s}$**; rotational kinetic energy **triples** ($3.0\times$).

## Common Mistakes & Checkpoints

- **Applying the perpendicular-axis theorem to a solid sphere or cylinder**: That theorem works **only** for flat 2D laminas of negligible thickness!
- **Shifting from one non-CM axis directly to another**: In $I = I_{\text{cm}} + Md^2$, the base term must **always** pass through the center of mass.
- **Confusing torque with energy**: Both share dimension $[ML^2T^{-2}]$, yet torque is reported in $\text{N}\cdot\text{m}$ (vector), whereas energy is reported in joules $\text{J}$ (scalar).`,
  },

  // =========================================================================
  // MODULE 5: Work, Energy and Power
  // =========================================================================
  {
    code: "5.1",
    slug: "ep-5-1-work-constant-variable-forces",
    title: "Work Done by Constant and Variable Forces",
    summary:
      "Evaluate mechanical work using dot products for constant forces and area under force-displacement graphs or integrals for variable forces.",
    estimated_minutes: 20,
    real_life_example:
      "Archers pull a bowstring whose resisting force increases steadily with draw length; measuring the triangular area under the force-extension curve calculates the exact work stored as elastic energy before the arrow launches.",
    formulas_markdown: String.raw`- **Work by a Constant Force**: $W = \vec{F}\cdot\vec{d} = Fd\cos\theta$ ($\text{J} = \text{N}\cdot\text{m}$, dimension $[ML^2T^{-2}]$).
- **Sign Convention**:
  - Positive ($0^\circ \le \theta < 90^\circ$): transfers energy *to* the body.
  - Zero ($\theta = 90^\circ$): no energy transfer (e.g., normal force, centripetal force).
  - Negative ($90^\circ < \theta \le 180^\circ$): removes energy (e.g., friction, braking).
- **Work by a Variable Force (1D)**: $W = \int_{x_1}^{x_2} F(x)\,dx =$ signed area under $F\text{-}x$ graph.
- **Hooke's-Law Spring Force** ($F = -kx$): Work done *by applied agent* stretching from $x_1$ to $x_2$: $W = \frac{1}{2}k(x_2^2 - x_1^2)$.`,
    content_markdown: String.raw`## Why It Matters

In everyday English, holding a heavy suitcase motionless feels like hard "work." In physics, if displacement is zero, mechanical work is strictly **zero**—no energy enters or leaves the suitcase! Defining work rigorously as force acting *along* displacement bridges Newton's forces directly to the universal currency of energy.

## Work Done by a Constant Force

When a constant force $\vec{F}$ pushes or pulls an object through straight displacement $\vec{d}$ at angle $\theta$:

$$W = \vec{F}\cdot\vec{d} = Fd\cos\theta = F_x d_x + F_y d_y + F_z d_z$$

Its SI unit is the **joule** ($1\text{ J} = 1\text{ N}\cdot\text{m} = 10^7\text{ erg}$).

| Angle $\theta$ | Value of $W$ | Physical Meaning | Example |
| :--- | :--- | :--- | :--- |
| $\theta = 0^\circ$ | $+Fd$ | Force helps motion fully | Pushing a cart straight ahead |
| $\theta = 90^\circ$ | $0$ | Force perpendicular to path | Gravity on level walk; centripetal pull |
| $\theta = 180^\circ$ | $-Fd$ | Force opposes motion fully | Kinetic friction slowing a sled |

## Work Done by a Variable Force

Real springs, gas pistons, and electrostatic forces vary with position $x$. Chopping displacement into tiny steps $dx$ and summing gives the definite integral—equivalently, the **signed area under the $F\text{-}x$ graph**:

$$W = \int_{x_1}^{x_2} F(x)\,dx$$

For an ideal spring obeying Hooke's law ($F_{\text{applied}} = +kx$), stretching from $x = 0$ to $x$ builds a triangle of base $x$ and height $kx$:

$$W = \int_0^x kx'\,dx' = \frac{1}{2}kx^2$$

## Real-Life Scientific Context

Car suspension coils and archery bows store energy via variable force. Engineers test suspension springs on hydraulic rigs that plot $F$ vs. $x$; the enclosed triangle area tells designers exactly how much pothole impact energy each shock absorber can store cleanly before damping it away.

## Worked Numerical Problems

### Worked Example 1: Constant Angled Pull

**Problem:** A worker drags a crate $d = 15\text{ m}$ across a flat floor by pulling a rope at $60^\circ$ above horizontal with force $F = 80\text{ N}$. Calculate the work done by the rope.

**Calculation:**

$$W = Fd\cos 60^\circ = (80\text{ N})(15\text{ m})(0.50) = 600\text{ J}$$

**Final Answer:** **$W = 600\text{ J}$**.

### Worked Example 2: Work in 3D Vector Form

**Problem:** A constant force $\vec{F} = (4\hat{i} + 3\hat{j} - 2\hat{k})\text{ N}$ shifts a particle through displacement $\vec{d} = (5\hat{i} - 2\hat{j} + 3\hat{k})\text{ m}$. Find the work done.

**Calculation:**

$$W = \vec{F}\cdot\vec{d} = (4)(5) + (3)(-2) + (-2)(3) = 20 - 6 - 6 = 8.0\text{ J}$$

**Final Answer:** **$W = 8.0\text{ J}$**.

### Worked Example 3: Stretching a Spring Between Two Extensions

**Problem:** A coil spring has stiffness constant $k = 400\text{ N/m}$. Compute the work required to stretch it from $x_1 = 0.10\text{ m}$ to $x_2 = 0.25\text{ m}$.

**Calculation:**

$$W = \frac{1}{2}k(x_2^2 - x_1^2) = \frac{1}{2}(400)\left((0.25)^2 - (0.10)^2\right) = 200(0.0625 - 0.0100) = 10.5\text{ J}$$

**Final Answer:** **$W = 10.5\text{ J}$**.

## Common Mistakes & Checkpoints

- **Computing $\frac{1}{2}k(x_2 - x_1)^2$ instead of $\frac{1}{2}k(x_2^2 - x_1^2)$**: Stretching from $10\text{ cm}$ to $20\text{ cm}$ takes **three times** more work than from $0$ to $10\text{ cm}$ because force is already higher!
- **Saying a satellite's circular orbit consumes gravity work**: Because gravity stays perpendicular to circular velocity, gravity does **zero** work around a circular orbit.
- **Forgetting units in $x$**: Convert cm to meters before applying $k$ in $\text{N/m}$.`,
  },
  {
    code: "5.2",
    slug: "ep-5-2-kinetic-potential-work-energy-theorem",
    title: "Kinetic Energy, Work-Energy Theorem & Potential Energy",
    summary:
      "Relate net work directly to changes in kinetic energy and compute gravitational and elastic spring potential energy changes.",
    estimated_minutes: 20,
    real_life_example:
      "Hybrid and electric vehicles use regenerative braking: running the electric motor backward performs negative work on the spinning wheels, draining kinetic energy straight into stored chemical battery potential instead of wasting it as brake heat.",
    formulas_markdown: String.raw`- **Translational Kinetic Energy**: $K = \dfrac{1}{2}mv^2 = \dfrac{p^2}{2m}$ ($\text{J}$).
- **Work-Energy Theorem**: $W_{\text{net}} = \Delta K = K_f - K_i = \frac{1}{2}mv^2 - \frac{1}{2}mu^2$.
- **Gravitational Potential Energy (near Earth)**: $U_g = mgh$ (measured from chosen zero-level $h = 0$).
- **Elastic Spring Potential Energy**: $U_s = \dfrac{1}{2}kx^2$.`,
    content_markdown: String.raw`## Why It Matters

Energy arrives in two core mechanical forms: **kinetic energy** (energy of motion) and **potential energy** (stored energy of position or stretch). Connecting them through the **Work-Energy Theorem** lets you find speeds, stopping distances, and spring launches cleanly—even when the net force changes continuously along the path.

## Kinetic Energy and the Work-Energy Theorem

For constant acceleration $v^2 - u^2 = 2as$, multiplying both sides by $\frac{1}{2}m$ gives:

$$\frac{1}{2}mv^2 - \frac{1}{2}mu^2 = (ma)s = F_{\text{net}}s = W_{\text{net}}$$

This holds generally even for variable forces and curved 3D paths: **the net work done by ALL forces on an object equals its change in kinetic energy**.

Also note the useful momentum relation: since $p = mv$,

$$K = \frac{p^2}{2m}$$

A light bullet and a heavy truck sharing the same momentum do *not* share the same kinetic energy—the lighter body carries far more kinetic energy!

## Potential Energy: Stored Configuration

Potential energy depends on **position or shape** relative to a chosen zero reference level:
- **Gravitational Potential Energy ($U_g = mgh$)**: Valid near Earth's surface where $g$ stays nearly constant. Only **differences** $\Delta U_g = mg\Delta h$ have physical meaning—you may set $h = 0$ at the floor, tabletop, or sea level as long as you remain consistent.
- **Elastic Potential Energy ($U_s = \frac{1}{2}kx^2$)**: Stored equally whether an ideal spring is stretched by $+x$ or compressed by $-x$.

## Real-Life Scientific Context

Electric cars recover city-driving energy through **regenerative braking**. As the driver lifts off the pedal, the motor switches into generator mode, applying negative work to the wheels and transferring kinetic energy ($\frac{1}{2}mv^2$) into the battery pack—dramatically boosting urban driving range.

## Worked Numerical Problems

### Worked Example 1: Average Braking Force via Work-Energy Theorem

**Problem:** A $1200\text{ kg}$ sedan slows from $u = 20\text{ m/s}$ to $v = 10\text{ m/s}$ over $d = 45\text{ m}$. Use the Work-Energy Theorem to calculate the average net braking force.

**Calculation:**

$$\Delta K = \frac{1}{2}(1200)(10^2 - 20^2) = 600(100 - 400) = -1.80 \times 10^5\text{ J}$$

$$W_{\text{net}} = F_{\text{avg}} d = -1.80 \times 10^5\text{ J} \implies F_{\text{avg}} = \frac{-1.80 \times 10^5}{45} = -4000\text{ N}$$

**Final Answer:** Average net braking force is **$-4000\text{ N}$** ($4.0\text{ kN}$ opposing motion).

### Worked Example 2: Spring Launcher Speed

**Problem:** A horizontal spring ($k = 800\text{ N/m}$) is compressed by $x = 0.15\text{ m}$ and released to fire a $0.20\text{ kg}$ ball across a frictionless track. Find the ball's launch speed.

**Calculation:**

$$U_s = \frac{1}{2}kx^2 = \frac{1}{2}(800)(0.15)^2 = 400(0.0225) = 9.0\text{ J}$$

All stored spring energy becomes kinetic energy:

$$\frac{1}{2}(0.20)v^2 = 9.0 \implies v^2 = 90 \implies v = 9.49\text{ m/s}$$

**Final Answer:** Launch speed is **$9.49\text{ m/s}$**.

## Common Mistakes & Checkpoints

- **Computing $K$ as proportional to $v$ instead of $v^2$**: Doubling speed **quadruples** kinetic energy!
- **Forgetting to include *all* forces in $W_{\text{net}}$**: The Work-Energy Theorem equates $\Delta K$ to the sum of work from gravity, friction, tension, and applied pushes combined.
- **Treating $U_g = mgh$ as valid in outer space**: Once altitude becomes comparable to Earth's radius, $g$ weakens and you must use $U = -GMm / r$.`,
  },
  {
    code: "5.3",
    slug: "ep-5-3-conservative-forces-mechanical-energy",
    title: "Conservative & Non-Conservative Forces and Conservation of Mechanical Energy",
    summary:
      "Distinguish path-independent forces from dissipative forces and track mechanical energy balance when friction is absent or present.",
    estimated_minutes: 20,
    real_life_example:
      "Roller coasters rely on the trade-off between gravitational potential energy at the tallest lift hill and kinetic energy through swooping valleys; engineers intentionally budget small non-conservative wheel-friction losses so trains still clear every peak safely.",
    formulas_markdown: String.raw`- **Conservative Force Tests**: Work is path-independent; $\oint \vec{F}\cdot d\vec{r} = 0$; $\vec{\nabla}\times\vec{F} = \vec{0}$; $\vec{F} = -\vec{\nabla}U$.
- **Conservation of Mechanical Energy** ($W_{\text{nc}} = 0$):
  $$K_i + U_i = K_f + U_f \iff \Delta K + \Delta U = 0$$
- **Generalized Energy Balance** (with friction/drag):
  $$K_i + U_i + W_{\text{nc}} = K_f + U_f \quad (\text{friction gives } W_f < 0)$$
- **Friction Thermal Loss**: $E_{\text{thermal}} = |W_f| = f_k d$.`,
    content_markdown: String.raw`## Why It Matters

Climb a mountain via a short steep trail or a long winding switchback: either way, gravity does the exact same negative work $-mgh$. Dragging a crate over those same two trails against friction, however, burns far more energy on the longer route! Separating **conservative** forces from **non-conservative** forces explains why total mechanical energy stays preserved in ideal systems—and exactly where "missing" energy goes in real ones.

## Conservative vs. Non-Conservative Forces

| Property | Conservative Force | Non-Conservative Force |
| :--- | :--- | :--- |
| Work between two points | **Path-independent** (depends only on endpoints) | **Path-dependent** (longer route = more work) |
| Work around a closed loop | Strictly **$0$** | Nonzero (usually negative for friction) |
| Potential energy function $U$? | Yes ($\vec{F} = -\vec{\nabla}U$) | No |
| Examples | Gravity, ideal spring force, electrostatic force | Friction, air drag, viscous resistance |

## Conservation of Mechanical Energy

Define total mechanical energy as $E = K + U$. By splitting net work into conservative ($W_c = -\Delta U$) and non-conservative ($W_{\text{nc}}$) parts:

$$W_c + W_{\text{nc}} = \Delta K \implies -\Delta U + W_{\text{nc}} = \Delta K \implies \Delta(K + U) = W_{\text{nc}}$$

- When $W_{\text{nc}} = 0$ (no friction or drag), **$K_i + U_i = K_f + U_f$** holds identically!
- When friction is present, $W_f = -f_k d$ drains mechanical energy into **thermal energy** ($E_{\text{thermal}}$), while the *total* energy of the universe stays rigorously conserved.

## Real-Life Scientific Context

A roller-coaster car loses zero speed difference to curved bends versus straight drops *if* friction were absent—only total drop height $\Delta h$ decides its speed at the valley floor. In practice, designers measure tiny rolling-friction and aerodynamic losses carefully so each subsequent loop stays comfortably shorter than the first hill.

## Worked Numerical Problems

### Worked Example 1: Frictionless Roller Coaster Drop

**Problem:** A $500\text{ kg}$ coaster cart starts from rest at peak height $h_1 = 30\text{ m}$ and plunges to a dip at height $h_2 = 10\text{ m}$ ($g = 9.8\text{ m/s}^2$). Ignoring friction, calculate its speed at the dip.

**Calculation:**

$$K_1 + U_1 = K_2 + U_2 \implies 0 + mgh_1 = \frac{1}{2}mv_2^2 + mgh_2$$

Mass $m$ cancels cleanly!

$$v_2 = \sqrt{2g(h_1 - h_2)} = \sqrt{2(9.8)(30 - 10)} = \sqrt{392} = 19.80\text{ m/s}$$

**Final Answer:** Speed at the dip is **$19.80\text{ m/s}$** (independent of track shape or cart mass).

### Worked Example 2: Energy Lost on a Rough Slide

**Problem:** A $2.0\text{ kg}$ block is released from rest at the top of a rough curved slide of vertical height $5.0\text{ m}$ and arrives at the bottom with speed $8.0\text{ m/s}$ ($g = 10\text{ m/s}^2$). How much mechanical energy is converted into thermal energy by friction?

**Calculation:**

- Initial mechanical energy: $E_i = 0 + mgh = 2.0(10)(5.0) = 100\text{ J}$.
- Final mechanical energy: $E_f = \frac{1}{2}mv^2 + 0 = \frac{1}{2}(2.0)(8.0)^2 = 64\text{ J}$.
- Thermal loss: $E_{\text{thermal}} = E_i - E_f = 100 - 64 = 36\text{ J}$ (so $W_f = -36\text{ J}$).

**Final Answer:** **$36\text{ J}$** is dissipated into thermal energy by friction.

## Common Mistakes & Checkpoints

- **Claiming "energy is destroyed" by friction**: Mechanical energy drops, yet *total* energy is strictly conserved as heat and sound.
- **Assigning potential energy to friction**: Because friction depends on path length, you cannot define a single $U_{\text{friction}}(x)$.
- **Using $K_i + U_i = K_f + U_f$ when a motor or person pushes mid-journey**: Any non-conservative applied work must appear explicitly as $+W_{\text{nc}}$.`,
  },
  {
    code: "5.4",
    slug: "ep-5-4-power-efficiency-applications",
    title: "Power, Efficiency & Practical Applications",
    summary:
      "Measure rate of energy transfer, instantaneous power as force dotted with velocity, and real-world mechanical efficiency ratios.",
    estimated_minutes: 20,
    real_life_example:
      "Sizing a rooftop water pump for a half-filled well requires lifting the water column's center of mass—not just the top surface—and dividing useful output power by pump efficiency (typically 65%-80%), mirroring how hydroelectric dams calculate megawatt output.",
    formulas_markdown: String.raw`- **Average Power**: $P_{\text{avg}} = \dfrac{W}{t} = \dfrac{\Delta E}{t}$ (unit: $1\text{ W} = 1\text{ J/s}$, dimension $[ML^2T^{-3}]$).
- **Instantaneous Power**: $P = \vec{F}\cdot\vec{v} = Fv\cos\theta$.
- **Practical Unit Conversions**: $1\text{ hp} \approx 746\text{ W}$; $1\text{ kWh} = 3.6 \times 10^6\text{ J}$.
- **Efficiency**: $\eta = \dfrac{P_{\text{out}}}{P_{\text{in}}} \times 100\% = \dfrac{W_{\text{out}}}{W_{\text{in}}} \times 100\%$.
- **Pumping Water from a Well**: Lift water mass $m$ through the **center-of-mass depth** $h_{\text{avg}} = h_{\text{surface}} + \frac{1}{2}h_{\text{water}}$: $W = m g h_{\text{avg}}$.
- **Hydroelectric Turbine Power**: $P_{\text{out}} = \eta\,(\rho Q g h)$ ($Q$ = volume flow rate in $\text{m}^3/\text{s}$).`,
    content_markdown: String.raw`## Why It Matters

Carrying a $50\text{ kg}$ bag of rice up three flights of stairs takes the exact same **work** whether you jog up in $15\text{ seconds}$ or stroll up in $5\text{ minutes}$. What feels radically different is **power**—the *rate* at which work gets done. Pairing power with **efficiency** lets engineers size motors, lifts, cars, and hydroelectric turbines accurately.

## Average and Instantaneous Power

$$P_{\text{avg}} = \frac{W}{t}, \qquad P_{\text{inst}} = \frac{dW}{dt} = \vec{F}\cdot\frac{d\vec{r}}{dt} = \vec{F}\cdot\vec{v}$$

The SI unit is the **watt** ($1\text{ W} = 1\text{ J/s}$). Everyday labels often use **horsepower** ($1\text{ hp} = 746\text{ W}$), while electricity bills measure **energy** in kilowatt-hours ($1\text{ kWh} = 1000\text{ J/s} \times 3600\text{ s} = 3.6 \times 10^6\text{ J}$).

## Efficiency

No real motor, engine, or turbine converts $100\%$ of input energy into useful work—friction, electrical resistance, and exhaust heat always claim a share:

$$\eta = \frac{W_{\text{useful output}}}{W_{\text{total input}}} \times 100\% = \frac{P_{\text{out}}}{P_{\text{in}}} \times 100\%$$

## Classic Application: Emptying a Well with a Pump

When a pump drains water from a vertical cylindrical well, the top water drop rises only a short distance while the bottom drop rises the full depth! Because water is uniform, you lift the entire mass $m = \rho V$ through the **average height $h_{\text{avg}}$ of its center of mass**:

- **Full well of depth $H$**: $h_{\text{avg}} = \dfrac{H}{2}$.
- **Half-filled well of total depth $H$** (water fills lower $\frac{H}{2}$): surface sits at $\frac{H}{2}$ below rim and bottom at $H$, so:

$$h_{\text{avg}} = \frac{H/2 + H}{2} = \frac{3H}{4}$$

## Real-Life Scientific Context

Hydroelectric stations channel huge rivers downward through turbines ($P = \eta\rho Qgh$). Doubling turbine flow rate or doubling dam drop height doubles electrical megawatts directly, while careful blade design pushes real hydraulic efficiency above $85\%$.

## Worked Numerical Problems

### Worked Example 1: Pumping Water Out of a Half-Filled Well

**Problem:** A cylindrical well of radius $r = 1.0\text{ m}$ and total depth $H = 12\text{ m}$ is initially half-filled with water ($\rho = 1000\text{ kg/m}^3$, $g = 9.8\text{ m/s}^2$). A pump empties it completely in $30\text{ minutes}$. If the pump is $75\%$ efficient, find its required input electrical power.

**Given:** $r = 1.0\text{ m}$, water depth $h_w = 6.0\text{ m}$, $t = 30 \times 60 = 1800\text{ s}$, $\eta = 0.75$.

**Calculation:**

- Volume: $V = \pi r^2 h_w = \pi(1.0)^2(6.0) = 18.85\text{ m}^3$.
- Mass: $m = \rho V = 1000 \times 18.8496 = 18{,}850\text{ kg}$.
- Center-of-mass lift: $h_{\text{avg}} = 6.0 + \dfrac{6.0}{2} = 9.0\text{ m}$ (matches $\frac{3H}{4} = \frac{36}{4} = 9.0\text{ m}$).
- Useful work: $W_{\text{out}} = mgh_{\text{avg}} = 18{,}849.6 \times 9.8 \times 9.0 = 1.663 \times 10^6\text{ J}$.
- Useful output power: $P_{\text{out}} = \dfrac{1.663 \times 10^6}{1800} = 923.6\text{ W}$.
- Required input power: $P_{\text{in}} = \dfrac{P_{\text{out}}}{\eta} = \dfrac{923.6}{0.75} = 1231.5\text{ W} \approx 1.23\text{ kW}$.

**Final Answer:** Output power **$923.6\text{ W}$**; required input power **$1.23\text{ kW}$** (**$1.65\text{ hp}$**).

### Worked Example 2: Hydroelectric Power Plant Output

**Problem:** Water drops through height $h = 50\text{ m}$ at volume flow rate $Q = 40\text{ m}^3/\text{s}$ into turbines operating at $\eta = 85\%$ efficiency ($\rho = 1000\text{ kg/m}^3$, $g = 9.8\text{ m/s}^2$). Calculate the electrical power generated.

**Calculation:**

$$P_{\text{in}} = \rho Q g h = 1000(40)(9.8)(50) = 1.96 \times 10^7\text{ W} = 19.6\text{ MW}$$

$$P_{\text{out}} = 0.85 \times 19.6\text{ MW} = 16.66\text{ MW}$$

**Final Answer:** Useful electrical output is **$16.66\text{ MW}$**.

### Worked Example 3: Cruising Car Power

**Problem:** A car cruises at constant speed $v = 25\text{ m/s}$ ($90\text{ km/h}$) against total air and rolling drag of $F = 600\text{ N}$. Find the power delivered by the wheels.

**Calculation:**

$$P = Fv = (600\text{ N})(25\text{ m/s}) = 15{,}000\text{ W} = 15.0\text{ kW}$$

**Final Answer:** **$15.0\text{ kW}$** (about $20.1\text{ hp}$).

## Common Mistakes & Checkpoints

- **Confusing kW (power) and kWh (energy)**: kWh multiplies power by time and equals $3.6\text{ MJ}$ of energy.
- **Using total depth $H$ instead of $h_{\text{avg}}$ for well pumping**: Only the very bottom layer lifts the full depth $H$.
- **Multiplying by $\eta$ instead of dividing when finding $P_{\text{in}}$**: Input power must always be *larger* than useful output power ($P_{\text{in}} = P_{\text{out}} / \eta$).`,
  },

  // =========================================================================
  // MODULE 6: Gravitation and Gravity
  // =========================================================================
  {
    code: "6.1",
    slug: "ep-6-1-universal-gravitation-keplers-laws",
    title: "Newton's Law of Universal Gravitation & Kepler's Laws of Planetary Motion",
    summary:
      "Connect inverse-square gravitational attraction to elliptical planetary orbits, equal areas in equal times, and orbital period scaling.",
    estimated_minutes: 20,
    real_life_example:
      "Planetary mission planners apply Kepler's third law to time interplanetary spacecraft transfers to Mars every 26 months and weigh distant exoplanets by tracking orbital periods of their moons and host stars.",
    formulas_markdown: String.raw`- **Universal Gravitation**: $F = G\dfrac{m_1 m_2}{r^2}$ ($\text{attractive}$, along joining line).
- **Universal Gravitational Constant**: $G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$, dimension $[M^{-1}L^3T^{-2}]$.
- **Relation to Surface Gravity**: $g = \dfrac{GM}{R^2} \implies M = \dfrac{gR^2}{G}$.
- **Kepler's Third Law**: $T^2 = \left(\dfrac{4\pi^2}{GM}\right)a^3 \implies \dfrac{T_1^2}{T_2^2} = \dfrac{a_1^3}{a_2^3}$ (for bodies orbiting the same central mass).`,
    content_markdown: String.raw`## Why It Matters

For centuries people assumed heavenly motion followed completely different rules from earthly falling stones. Newton's Law of Universal Gravitation proved one single equation governs both—predicting tides, eclipses, planetary masses, and modern spaceflight trajectories across the entire solar system.

## Newton's Law of Universal Gravitation

Every pair of point masses $m_1$ and $m_2$ separated by center-to-center distance $r$ attracts each other with magnitude:

$$F = G\frac{m_1 m_2}{r^2}$$

where $G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$ is universal—identical on Earth, the Moon, or distant galaxies. Because $G$ is extraordinarily tiny, gravitational pulls feel noticeable only when at least one mass is planet-sized.

Equating $mg = GMm/R^2$ immediately gives Earth's surface gravity and lets us "weigh" Earth without a scale:

$$g = \frac{GM}{R^2} \implies M = \frac{gR^2}{G}$$

## Kepler's Three Laws of Planetary Motion

1. **Law of Orbits**: Every planet travels in an **ellipse** with the Sun located at one focus.
2. **Law of Areas**: The line joining a planet to the Sun sweeps out **equal areas in equal times**—a direct consequence of **conservation of angular momentum**. Planets therefore speed up at perihelion (closest) and slow down at aphelion (farthest).
3. **Law of Periods**: The square of a planet's orbital period $T$ is directly proportional to the cube of its semi-major axis $a$:

$$T^2 \propto a^3 \quad \text{specifically} \quad T^2 = \frac{4\pi^2}{GM}a^3$$

## Real-Life Scientific Context

Astronomers apply Kepler's third law continuously to measure the mass of Jupiter from its four largest moons and detect the invisible supermassive black hole at the center of the Milky Way from the tight elliptical orbits of nearby stars.

## Worked Numerical Problems

### Worked Example 1: Gravitational Attraction Between Everyday Masses

**Problem:** Two lead spheres, each of mass $50\text{ kg}$, rest with centers $0.50\text{ m}$ apart. Compute the gravitational force between them ($G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$).

**Calculation:**

$$F = \frac{(6.674 \times 10^{-11})(50)(50)}{(0.50)^2} = \frac{6.674 \times 10^{-11} \times 2500}{0.25} = 6.674 \times 10^{-7}\text{ N}$$

**Final Answer:** **$6.67 \times 10^{-7}\text{ N}$** (under one millionth of a newton—why everyday objects never pull together noticeably).

### Worked Example 2: Mars Orbital Period via Kepler's Third Law

**Problem:** Mars orbits the Sun at mean distance $a_M = 1.524\text{ AU}$ (Earth sits at $a_E = 1.000\text{ AU}$ with $T_E = 1.00\text{ year}$). Find Mars's orbital period.

**Calculation:**

$$T_M = T_E \left(\frac{a_M}{a_E}\right)^{3/2} = (1.00)\sqrt{(1.524)^3} = \sqrt{3.5396} = 1.88\text{ Earth years}$$

**Final Answer:** **$1.88\text{ Earth years}$** (about $687\text{ Earth days}$).

### Worked Example 3: Weighing Earth

**Problem:** Using $g = 9.80\text{ m/s}^2$, $R = 6.37 \times 10^6\text{ m}$, and $G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$, calculate Earth's mass $M$.

**Calculation:**

$$M = \frac{gR^2}{G} = \frac{9.80 \times (6.37 \times 10^6)^2}{6.674 \times 10^{-11}} = \frac{3.977 \times 10^{14}}{6.674 \times 10^{-11}} = 5.96 \times 10^{24}\text{ kg}$$

**Final Answer:** Earth's mass is **$5.96 \times 10^{24}\text{ kg}$**.

## Common Mistakes & Checkpoints

- **Confusing universal $G$ with local $g$**: $G$ stays fixed everywhere in the cosmos; $g$ depends on planet mass and distance.
- **Forgetting to square distance $r$**: Doubling separation reduces force to **one-fourth**, not one-half.
- **Comparing periods around different central bodies**: $T_1^2/T_2^2 = a_1^3/a_2^3$ works *only* for satellites orbiting the same mass $M$.`,
  },
  {
    code: "6.2",
    slug: "ep-6-2-variation-of-gravity",
    title: "Acceleration Due to Gravity and Its Variation with Altitude, Depth & Rotation",
    summary:
      "Calculate how local gravitational acceleration changes above Earth's surface, beneath the ground, with latitude, and due to planetary spin.",
    estimated_minutes: 20,
    real_life_example:
      "Precision gravimeters detect slight dips in local g over underground oil cavities or mountain roots, while rocket launch sites cluster near the equator to benefit from Earth's rotation and slightly lower effective gravity.",
    formulas_markdown: String.raw`- **Exact Altitude Formula ($h$ above surface)**: $g_h = g_0\left(\dfrac{R}{R + h}\right)^2$.
- **Small Altitude Approximation ($h \ll R$)**: $g_h \approx g_0\left(1 - \dfrac{2h}{R}\right)$.
- **Depth Formula ($d$ below surface, uniform sphere)**: $g_d = g_0\left(1 - \dfrac{d}{R}\right)$ ($g = 0$ at Earth's center).
- **Rotation Effect at Latitude $\lambda$**: $g' = g_0 - \omega^2 R\cos^2\lambda$ (maximum reduction $\omega^2 R \approx 0.034\text{ m/s}^2$ at equator $\lambda = 0^\circ$).`,
    content_markdown: String.raw`## Why It Matters

We often quote $g = 9.8\text{ m/s}^2$ as a neat constant, yet an Olympic athlete's weight actually shifts slightly between sea level, a mountain peak, a deep mine, and the North Pole! Knowing how $g$ varies helps geophysicists map Earth's interior and aerospace teams predict launch performance accurately.

## 1. Variation with Altitude ($h$)

At height $h$ above Earth's surface, center-to-center distance becomes $r = R + h$:

$$g_h = \frac{GM}{(R + h)^2} = g_0\left(\frac{R}{R + h}\right)^2$$

When $h$ is tiny compared to $R = 6400\text{ km}$ ($h \ll R$), binomial expansion $(1 + h/R)^{-2} \approx 1 - 2h/R$ gives the fast linear estimate:

$$g_h \approx g_0\left(1 - \frac{2h}{R}\right)$$

## 2. Variation with Depth ($d$)

Descending depth $d$ inside a uniform sphere, only the inner core of radius $(R - d)$ produces a net inward pull (outer concentric spherical shells cancel out cleanly!). Because enclosed mass scales as $(R - d)^3$:

$$g_d = \frac{G M_{\text{in}}}{(R - d)^2} = g_0\left(\frac{R - d}{R}\right) = g_0\left(1 - \frac{d}{R}\right)$$

At Earth's center ($d = R$), $g_d = 0$—you would float weightlessly! Notice also that for small distances, rising by height $h$ shrinks $g$ **twice as fast** as descending by depth $d = h$.

## 3. Shape of Earth & Rotational Effect

Earth bulges slightly at the equator ($R_{\text{eq}} \approx 6378\text{ km}$ vs. $R_{\text{pole}} \approx 6357\text{ km}$), making poles slightly closer to the center. In addition, Earth's daily spin ($\omega = 7.27 \times 10^{-5}\text{ rad/s}$) consumes part of gravity to supply centripetal acceleration at latitude $\lambda$:

$$g' = g_0 - \omega^2 R\cos^2\lambda$$

So effective $g$ is **highest at the poles** ($\lambda = 90^\circ$) and **lowest at the equator** ($\lambda = 0^\circ$).

## Real-Life Scientific Context

High-altitude satellites like GPS ($h \approx 20{,}200\text{ km}$) feel far weaker gravity than sea-level objects, yet low-Earth satellites ($h \approx 400\text{ km}$) still experience nearly $88\%$ of surface gravity! Meanwhile, satellite gravimetry tracks tiny density shifts inside melting polar ice sheets from orbit.

## Worked Numerical Problems

### Worked Example 1: Gravity at Large Altitude

**Problem:** Taking Earth's radius as $R = 6400\text{ km}$ and $g_0 = 9.80\text{ m/s}^2$, find $g$ at altitude $h = 3200\text{ km}$.

**Calculation:**

Because $h$ is NOT tiny compared to $R$, use the **exact** formula:

$$g_h = 9.80\left(\frac{6400}{6400 + 3200}\right)^2 = 9.80\left(\frac{2}{3}\right)^2 = 9.80 \times \frac{4}{9} = 4.36\text{ m/s}^2$$

**Final Answer:** **$g_h = 4.36\text{ m/s}^2$**.

### Worked Example 2: Gravity Deep Underground

**Problem:** Assuming uniform Earth density ($R = 6400\text{ km}$), compute $g$ at depth $d = 1600\text{ km}$.

**Calculation:**

$$g_d = 9.80\left(1 - \frac{1600}{6400}\right) = 9.80(0.75) = 7.35\text{ m/s}^2$$

**Final Answer:** **$g_d = 7.35\text{ m/s}^2$**.

### Worked Example 3: Matching Altitude and Depth Shifts

**Problem:** At what shallow depth $d$ below Earth's surface does $g$ equal its value at altitude $h = 100\text{ km}$?

**Calculation:**

Since $h \ll R$, equate approximations: $1 - \dfrac{d}{R} \approx 1 - \dfrac{2h}{R} \implies d \approx 2h = 200\text{ km}$.

**Final Answer:** At approximately **$200\text{ km}$ depth**.

## Common Mistakes & Checkpoints

- **Using $1 - 2h/R$ when $h$ is thousands of km**: At $h = R$, the approximation predicts $-g_0$ (nonsense!), while the exact formula gives $g_0 / 4$.
- **Saying astronauts at $400\text{ km}$ feel zero gravity because $g = 0$**: At $400\text{ km}$, $g \approx 8.7\text{ m/s}^2$! Weightlessness comes from free fall, not absence of gravity.
- **Confusing latitude $\lambda$ at the equator vs. pole**: $\lambda = 0^\circ$ at the equator ($\cos 0^\circ = 1$), $\lambda = 90^\circ$ at the poles ($\cos 90^\circ = 0$).`,
  },
  {
    code: "6.3",
    slug: "ep-6-3-gravitational-field-potential",
    title: "Gravitational Field Intensity and Gravitational Potential",
    summary:
      "Visualize gravitational fields around massive bodies and compute potential energy per unit mass for radial and multi-body layouts.",
    estimated_minutes: 20,
    real_life_example:
      "Deep-space probes such as Voyager use 'gravity-assist' trajectories by dipping deep into Jupiter's gravitational potential well and emerging with boosted kinetic speed—saving decades of travel time and tons of rocket fuel.",
    formulas_markdown: String.raw`- **Gravitational Field Intensity (Vector)**: $\vec{E} = \dfrac{\vec{F}}{m}$, magnitude $E = \dfrac{GM}{r^2}$ ($\text{N/kg} = \text{m/s}^2$, directed toward $M$).
- **Gravitational Potential (Scalar, zero at $\infty$)**: $V = -\dfrac{GM}{r}$ ($\text{J/kg}$, always $\le 0$).
- **Gravitational Potential Energy**: $U = mV = -\dfrac{GMm}{r}$ ($\text{J}$).
- **Field-Potential Link**: $E = -\dfrac{dV}{dr}$.
- **Work to Move Mass $m$ from $r_1$ to $r_2$**: $W = \Delta U = GMm\left(\dfrac{1}{r_1} - \dfrac{1}{r_2}\right)$.`,
    content_markdown: String.raw`## Why It Matters

Near your desk, $U = mgh$ works cleanly because gravity barely changes between the floor and the ceiling. Sending a communications satellite $36{,}000\text{ km}$ into space breaks that shortcut completely—gravity weakens drastically along the climb! Gravitational **field intensity** and **potential** generalize mechanics cleanly across the entire universe.

## Gravitational Field Intensity ($\vec{E}$)

A massive body $M$ modifies the space around it by creating a gravitational field. Place a tiny test mass $m$ at distance $r$; field intensity measures force per unit test mass:

$$\vec{E} = \frac{\vec{F}}{m}, \qquad E = \frac{GM}{r^2} \quad (\text{directed radially toward } M)$$

Notice its SI unit $\text{N/kg}$ equals $\text{m/s}^2$—at Earth's surface, $E$ is literally $g = 9.8\text{ N/kg}$! When multiple masses are present, add their field vectors **vectorially** ($\vec{E}_{\text{net}} = \vec{E}_1 + \vec{E}_2$).

## Gravitational Potential ($V$) and Potential Energy ($U$)

Because gravitational attraction pulls inward everywhere, physicists choose **infinity ($r = \infty$)**—where gravity vanishes completely—as the natural zero level ($V = 0$). Bringing a unit mass *inward* releases energy (positive work by gravity), so gravitational potential at any finite radius $r$ is **negative**:

$$V = -\frac{GM}{r} \quad (\text{J/kg}), \qquad U = mV = -\frac{GMm}{r} \quad (\text{J})$$

Think of a mass sitting on a planet as resting at the bottom of a deep **gravity well**: lifting it outward to higher $r$ makes $V$ *less negative* (higher energy), just like climbing up out of a valley. Because $V$ is a **scalar**, total potential from multiple planets is simply their ordinary algebraic sum.

## Real-Life Scientific Context

Mission planners plot contour maps of combined Earth-Moon gravitational potential to find energy-saving corridors like Lagrange points—where gravitational pulls balance nicely so space telescopes such as the James Webb Space Telescope hold station using minimal fuel.

## Worked Numerical Problems

### Worked Example 1: Field and Potential Above Earth

**Problem:** For Earth ($GM = 3.986 \times 10^{14}\text{ m}^3/\text{s}^2$, $R_E = 6.37 \times 10^6\text{ m}$), calculate gravitational field intensity $E$ and potential $V$ at radius $r = 2R_E$.

**Given:** $r = 2(6.37 \times 10^6) = 1.274 \times 10^7\text{ m}$.

**Calculation:**

$$E = \frac{GM}{r^2} = \frac{3.986 \times 10^{14}}{(1.274 \times 10^7)^2} = \frac{3.986 \times 10^{14}}{1.623 \times 10^{14}} = 2.46\text{ N/kg}$$

$$V = -\frac{GM}{r} = -\frac{3.986 \times 10^{14}}{1.274 \times 10^7} = -3.13 \times 10^7\text{ J/kg}$$

**Final Answer:** **$E = 2.46\text{ N/kg}$** inward; **$V = -3.13 \times 10^7\text{ J/kg}$**.

### Worked Example 2: Energy Required to Lift a Satellite Payload

**Problem:** How much minimum energy is required to lift a $500\text{ kg}$ payload from Earth's surface ($r_1 = R_E$) to radius $r_2 = 2R_E$ ($g_0 = 9.80\text{ m/s}^2$, $R_E = 6.37 \times 10^6\text{ m}$)?

**Calculation:**

$$W = \Delta U = GMm\left(\frac{1}{R_E} - \frac{1}{2R_E}\right) = \frac{GMm}{2R_E} = \frac{1}{2}g_0 R_E m$$

$$W = 0.5(9.80)(6.37 \times 10^6)(500) = 1.56 \times 10^{10}\text{ J} = 15.6\text{ GJ}$$

**Final Answer:** Minimum energy required is **$15.6\text{ GJ}$**.

## Common Mistakes & Checkpoints

- **Omitting the minus sign in $V = -GM/r$**: Dropping the minus sign falsely implies gravity pushes masses away.
- **Adding potential values vectorially**: $V$ is a **scalar**—always add magnitudes algebraically (with their minus signs!).
- **Confusing $V$ with $mgh$**: Note that $mgh = \Delta U$ equals $-GMm(1/r_2 - 1/r_1)$ *only* when $h = r_2 - r_1 \ll R_E$.`,
  },
  {
    code: "6.4",
    slug: "ep-6-4-escape-orbital-velocity-satellites",
    title: "Escape Velocity, Orbital Velocity & Artificial Satellites",
    summary:
      "Derive circular orbit speed, escape speed, orbital periods, geostationary altitude, and energy states of artificial satellites.",
    estimated_minutes: 20,
    real_life_example:
      "GPS satellites orbit near 20,200 km altitude every 12 hours, weather and broadcast TV satellites park in geostationary orbit at 35,780 km matching Earth's spin, and astronauts float weightlessly because spacecraft and crew are in continuous free fall together.",
    formulas_markdown: String.raw`- **Circular Orbital Velocity** ($r = R + h$): $v_o = \sqrt{\dfrac{GM}{r}} = \sqrt{\dfrac{g_0 R^2}{r}}$ (near surface: $v_o \approx 7.9\text{ km/s}$).
- **Orbital Period**: $T = \dfrac{2\pi r}{v_o} = 2\pi\sqrt{\dfrac{r^3}{GM}}$.
- **Escape Velocity** (to reach $r = \infty$ with $v = 0$): $v_e = \sqrt{\dfrac{2GM}{R}} = \sqrt{2g_0 R} = \sqrt{2}\,v_o$ (Earth: $\approx 11.2\text{ km/s}$).
- **Total Mechanical Energy of Circular Orbit**: $K = +\dfrac{GMm}{2r}$, $\quad U = -\dfrac{GMm}{r}$, $\quad E_{\text{tot}} = -\dfrac{GMm}{2r}$.
- **Geostationary Orbit**: Equatorial plane, west-to-east, $T = 23\text{ h }56\text{ min} = 86{,}164\text{ s}$, altitude $h \approx 35{,}780\text{ km}$.`,
    content_markdown: String.raw`## Why It Matters

How fast must you launch a rocket so it circles Earth forever instead of splashing down in the ocean? And how fast must it fly to break free toward Mars? Both answers fall straight out of combining centripetal acceleration with universal gravitation—one of the cleanest payoffs in classical physics.

## Circular Orbital Velocity and Period

For a satellite of mass $m$ gliding in a circular orbit of radius $r = R + h$, gravity supplies the exact inward centripetal force:

$$\frac{mv_o^2}{r} = \frac{GMm}{r^2} \implies v_o = \sqrt{\frac{GM}{r}}$$

Satellite mass $m$ cancels out completely—a tiny CubeSat and a massive space station at the same altitude travel at the **exact same speed**! Orbital period follows from $T = 2\pi r / v_o$:

$$T = 2\pi\sqrt{\frac{r^3}{GM}}$$

## Escape Velocity

To escape a planet's gravity well completely ($r \to \infty$ with $v_f = 0$), total initial mechanical energy must equal zero:

$$\frac{1}{2}mv_e^2 - \frac{GMm}{R} = 0 \implies v_e = \sqrt{\frac{2GM}{R}} = \sqrt{2g_0 R} = \sqrt{2}\,v_o$$

For Earth, $v_e \approx 11.2\text{ km/s}$ (independent of launch direction or spacecraft mass!). Note why the Moon holds no atmosphere: its smaller escape velocity ($2.4\text{ km/s}$) lets fast gas molecules escape into space over time.

## Orbital Energy and Why Astronauts Float

In a circular orbit:

$$K = +\frac{GMm}{2r}, \qquad U = -\frac{GMm}{r}, \qquad E_{\text{total}} = K + U = -\frac{GMm}{2r}$$

The negative total energy confirms the satellite is **gravitationally bound** to Earth.

Why do astronauts inside a space station appear weightless? Not because gravity vanished—at $400\text{ km}$ altitude, $g \approx 8.7\text{ m/s}^2$! Both station and astronaut fall freely toward Earth simultaneously at identical acceleration, so the floor never pushes up against the astronaut's feet ($N = 0$).

## Real-Life Scientific Context

**Geostationary satellites** park directly above Earth's equator at altitude $35{,}780\text{ km}$, orbiting west-to-east once per sidereal day ($86{,}164\text{ s}$). Because they spin in exact lockstep with Earth, dish antennas mounted on rooftops point at one fixed spot in the sky forever—delivering live weather imagery and global communications.

## Worked Numerical Problems

### Worked Example 1: Earth's Escape Velocity

**Problem:** Using $g_0 = 9.81\text{ m/s}^2$ and Earth radius $R = 6.37 \times 10^6\text{ m}$, calculate Earth's escape velocity.

**Calculation:**

$$v_e = \sqrt{2g_0 R} = \sqrt{2(9.81)(6.37 \times 10^6)} = \sqrt{1.2498 \times 10^8} = 11{,}179\text{ m/s} \approx 11.2\text{ km/s}$$

**Final Answer:** **$v_e \approx 11.2\text{ km/s}$**.

### Worked Example 2: Low-Earth-Orbit Space Station

**Problem:** A space station orbits at altitude $h = 400\text{ km}$ ($r = 6.77 \times 10^6\text{ m}$, $GM = 3.986 \times 10^{14}\text{ m}^3/\text{s}^2$). Find its orbital speed and period.

**Calculation:**

$$v_o = \sqrt{\frac{3.986 \times 10^{14}}{6.77 \times 10^6}} = \sqrt{5.888 \times 10^7} = 7673\text{ m/s} \approx 7.67\text{ km/s}$$

$$T = \frac{2\pi r}{v_o} = \frac{2\pi(6.77 \times 10^6)}{7673} = 5544\text{ s} \approx 92.4\text{ minutes}$$

**Final Answer:** Speed **$7.67\text{ km/s}$**; period **$92.4\text{ minutes}$** (nearly 16 sunrises per day!).

### Worked Example 3: Geostationary Orbit Altitude

**Problem:** Find the orbital radius and altitude above Earth's equator ($R_E = 6378\text{ km}$) for a geostationary satellite with sidereal period $T = 86{,}164\text{ s}$.

**Calculation:**

$$r^3 = \frac{GMT^2}{4\pi^2} = \frac{(3.986 \times 10^{14})(86{,}164)^2}{4\pi^2} = \frac{2.959 \times 10^{24}}{39.478} = 7.496 \times 10^{22}\text{ m}^3$$

$$r = (7.496 \times 10^{22})^{1/3} = 4.216 \times 10^7\text{ m} = 42{,}160\text{ km}$$

$$h = r - R_E = 42{,}160 - 6{,}378 = 35{,}782\text{ km}$$

**Final Answer:** Orbital radius **$42{,}160\text{ km}$**; altitude **$35{,}782\text{ km}$** (approx. $35{,}780\text{ km}$).

## Common Mistakes & Checkpoints

- **Plugging altitude $h$ instead of $R + h$ into $v_o = \sqrt{GM/r}$**: Always measure $r$ from Earth's **center**.
- **Assuming escape velocity requires vertical launch**: Any launch direction works (ignoring air drag) as long as initial speed reaches $v_e$.
- **Thinking higher orbits travel faster**: Higher satellites actually move **slower** ($v_o \propto 1/\sqrt{r}$) and take much longer per lap.`,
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
  console.log("\n=== Elementary Physics Part 2 Verification Table ===");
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part2.mjs"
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

  // 2. Lookup Modules 4-6 and update summary + upsert overview row in public.lessons
  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [4, 5, 6]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 4-6 for elementary-physics.");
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

  // 3. Update all 12 Sub-Modules (4.1 - 6.4)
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
  console.log("All 12 Elementary Physics sub-modules (4.1-6.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
