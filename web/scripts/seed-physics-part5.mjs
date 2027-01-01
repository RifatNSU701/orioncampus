import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 5 Content Seeder (Phase 2, Modules 14-16, Sub-Modules 14.1-16.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part5.mjs
 *   cd web && node scripts/seed-physics-part5.mjs --dry-run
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
// Module Chapter Overviews (M14 - M16)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 14,
    overviewSlug: "ep-m14-overview",
    title: "Magnetic Effects of Current and Magnetism",
    summary:
      "Explore Lorentz forces, Hall voltage, Biot-Savart and Ampere laws, solenoids, galvanometers, Earth's magnetism, and magnetic materials across four lessons (14.1-14.4).",
    content_markdown: String.raw`## Chapter Overview: Magnetic Effects of Current and Magnetism

Every electric current weaves an invisible magnetic field around its path, and every moving charge feels a sideways steer whenever it crosses a magnetic field. Together, those twin facts power electric motors, MRI hospital scanners, smartphone compass sensors, and Earth's protective magnetic shield against charged solar wind.

### How the Four Sub-Modules Connect

1. **14.1 Magnetic Field, Lorentz Force, Force on Conductors & Hall Effect** quantifies magnetic pushes on moving charges and live wires, circular cyclotron orbits, and Hall voltages across conductors.
2. **14.2 Biot-Savart Law, Ampere's Circuital Law, Solenoids & Toroids** computes field strengths created by straight wires, circular coils, long solenoids, and closed toroidal windings.
3. **14.3 Force Between Parallel Currents, Torque on a Current Loop & Moving-Coil Galvanometer** turns magnetic fields into mutual wire forces, rotational motor torque, and linear current-measuring dials.
4. **14.4 Terrestrial Magnetism and Magnetic Materials** maps Earth's declination, dip angle, and horizontal component alongside diamagnetic, paramagnetic, and ferromagnetic solids.

### Study Strategy

Practice the **right-hand rule** physically on every problem before touching a calculator: magnetic forces are always perpendicular to both velocity (or current) and magnetic field, which means magnetic forces bend paths without changing speed.`,
    key_takeaways: [
      "Magnetic force F = q v B sin(theta) acts strictly perpendicular to velocity, so it curves charge paths without doing mechanical work.",
      "Ampere's law yields clean interior fields for long solenoids (B = mu_0 n I) and toroids (B = mu_0 N I / 2 pi r).",
      "Parallel currents in the same direction attract; antiparallel currents repel.",
      "Earth's total magnetic field resolves into horizontal B_H = B cos(delta) and vertical B_V = B sin(delta) components.",
    ],
  },
  {
    moduleNumber: 15,
    overviewSlug: "ep-m15-overview",
    title: "Electromagnetic Induction and Alternating Current",
    summary:
      "Master Faraday and Lenz laws, self and mutual inductance, eddy currents, generators, transformers, grid transmission, and RLC AC circuits across four lessons (15.1-15.4).",
    content_markdown: String.raw`## Chapter Overview: Electromagnetic Induction and Alternating Current

If moving charge creates magnetism, can magnetism create moving charge? Yes—whenever the magnetic flux threading a conducting loop *changes*. That single discovery sparked electric power generation, long-distance grid transmission, wireless charging pads, magnetic braking on bullet trains, and radio tuning circuits.

### How the Four Sub-Modules Connect

1. **15.1 Magnetic Flux, Faraday's Laws of Induction & Lenz's Law** measures magnetic field lines passing through a loop and derives the magnitude and opposing polarity of induced voltage.
2. **15.2 Self-Induction, Mutual Induction, Inductor Energy & Eddy Currents** describes coils opposing their own current changes, coupled windings, magnetic energy storage, and bulk metallic eddy currents.
3. **15.3 AC Generators, Transformers & Electric Power Transmission** turns spinning coils into alternating voltage and steps voltage up or down to slash line losses ($I^2 R$) across power grids.
4. **15.4 Alternating Current: Peak, Average & RMS Values, Phase & RLC Circuits** handles sinusoidal currents using RMS equivalents, inductive and capacitive reactance, impedance, phase angle, power factor, and resonance.

### Study Strategy

Keep track of **what is changing** in Faraday's law ($\Phi_B = BA\cos\theta$): EMF appears if $B$ changes, area $A$ changes, or orientation angle $\theta$ rotates—a steady static field never induces a voltage.`,
    key_takeaways: [
      "Faraday's and Lenz's laws combine as EMF = -N dPhi_B/dt, where the minus sign enforces energy conservation.",
      "Inductors store magnetic energy U = (1/2) L I^2 and resist sudden jumps in current.",
      "Step-up transformers raise voltage and lower current to cut I^2 R transmission line losses dramatically.",
      "At series RLC resonance (X_L = X_C), impedance reaches its minimum R, current peaks, and power factor equals 1.",
    ],
  },
  {
    moduleNumber: 16,
    overviewSlug: "ep-m16-overview",
    title: "Geometrical Optics",
    summary:
      "Trace light rays through refraction, total internal reflection, prisms, thin lenses, eyeglasses, compound microscopes, and astronomical telescopes across four lessons (16.1-16.4).",
    content_markdown: String.raw`## Chapter Overview: Geometrical Optics

Whenever light passes through openings much larger than its wavelength, treating light as straight **rays** that bend predictably at optical boundaries captures nearly everything we build with glass and water: fiber-optic internet backbones, corrective eyeglasses, camera objectives, surgical microscopes, and deep-sky telescopes.

### How the Four Sub-Modules Connect

1. **16.1 Refraction of Light, Snell's Law, Total Internal Reflection & Optical Fibers** links wave speed inside media to refractive index, bending angles, critical angles, and low-loss light guiding.
2. **16.2 Refraction Through a Prism, Minimum Deviation & Dispersion** traces rays through angled glass faces, locates symmetric minimum deviation, and separates white light into spectral colors.
3. **16.3 Thin Lenses, Lens Maker's Formula, Lens Combinations & Power of a Lens** predicts real and virtual image formation, connects surface curvature to focal length, and combines lens powers in diopters.
4. **16.4 Optical Instruments: Simple Microscope, Compound Microscope & Astronomical Telescope** stacks lenses to boost angular magnification and balance brightness, upright orientation, and eye comfort.

### Study Strategy

Commit to **one consistent sign convention** (Cartesian coordinates placed at the optical center, with light traveling left to right: $u < 0$ for real objects in front of the lens, $f > 0$ converging, $f < 0$ diverging, $v > 0$ real images behind the lens).`,
    key_takeaways: [
      "Total internal reflection occurs only when light travels from higher to lower refractive index at incidence angle exceeding the critical angle.",
      "At minimum prism deviation, the ray travels symmetrically through the prism so n = sin((A + delta_m)/2) / sin(A/2).",
      "The Cartesian thin-lens equation 1/v - 1/u = 1/f pairs directly with the lens maker's formula.",
      "Microscopes maximize angular magnification using a very short focal-length objective; telescopes pair a long focal-length objective with a short eyepiece.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Full Textbook-Grade Sub-Modules (14.1 - 16.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  {
    code: "14.1",
    slug: "ep-14-1-magnetic-field-lorentz-hall-effect",
    title: "Magnetic Field, Lorentz Force, Force on Conductors & Hall Effect",
    summary:
      "Compute magnetic forces on moving charges and current-carrying wires and use the Hall voltage to identify carrier type and density.",
    estimated_minutes: 22,
    real_life_example:
      "Modern smartphones measure wheel speed, flip-cover closure, and compass heading using tiny Hall-effect sensors where a sideways magnetic field deflects charge carriers to produce a millivolt control signal.",
    formulas_markdown: String.raw`- **Magnetic Force on Moving Charge**: $\vec{F}_m = q(\vec{v} \times \vec{B})$, $\quad F_m = qvB\sin\theta$.
- **Full Lorentz Force**: $\vec{F} = q(\vec{E} + \vec{v} \times \vec{B})$.
- **Circular Path in Uniform $\vec{B}$ ($\theta = 90^\circ$)**: $r = \dfrac{mv}{qB}$, $\quad T = \dfrac{2\pi m}{qB}$, $\quad f = \dfrac{qB}{2\pi m}$.
- **Force on Straight Conductor**: $\vec{F} = I(\vec{L} \times \vec{B})$, $\quad F = ILB\sin\theta$.
- **Hall Voltage** (strip thickness $t$ parallel to $\vec{B}$): $V_H = \dfrac{IB}{net} = v_d B w$, $\quad R_H = \dfrac{1}{nq}$.
- **SI Unit**: $1\text{ tesla (T)} = 1\text{ N}/(\text{A}\cdot\text{m}) = 1\text{ Wb/m}^2 = 10^4\text{ gauss}$.`,
    content_markdown: String.raw`## Why It Matters

Why do colorful auroras glow near Earth's poles while cosmic radiation largely misses the equator? Why does an electric motor shaft twist the instant you flip the switch? Both happen because a magnetic field exerts a sideways steering force on moving electric charge—curving charged particles cleanly without pushing them faster or slower.

## The Lorentz Force & Circular Orbits

A stationary charge feels zero force in a magnetic field. Once it moves with velocity $\vec{v}$ through magnetic flux density $\vec{B}$ (measured in **teslas, T**), the magnetic force is:

$$\vec{F}_m = q(\vec{v} \times \vec{B}), \qquad F_m = |q|vB\sin\theta$$

When an electric field $\vec{E}$ is also present, the total **Lorentz force** combines both pushes: $\vec{F} = q(\vec{E} + \vec{v} \times \vec{B})$.

- Because $\vec{F}_m$ is always perpendicular to $\vec{v}$, magnetic work $W = \vec{F}_m \cdot \Delta\vec{r}$ equals **zero**! Kinetic energy and speed remain constant.
- If a charge enters strictly perpendicular ($\theta = 90^\circ$) to uniform $\vec{B}$, the magnetic force supplies centripetal acceleration:

$$\frac{mv^2}{r} = |q|vB \implies r = \frac{mv}{|q|B}, \qquad T = \frac{2\pi m}{|q|B}$$

Remarkably, the **cyclotron period $T$** does not depend on speed $v$ or radius $r$: faster particles simply sweep larger circles in the exact same time!

## Force on a Current-Carrying Wire & The Hall Effect

A wire carrying current $I$ along displacement $\vec{L}$ packs trillions of drifting charges, so summing their magnetic forces gives:

$$F = ILB\sin\theta$$

In the **Hall effect**, a magnetic field $\vec{B}$ perpendicular to a thin conducting strip of width $w$ and thickness $t$ pushes moving carriers sideways to one edge. Accumulated charge builds a transverse **Hall voltage $V_H$** until electric repulsion balances the magnetic push ($qE_H = qv_d B$):

$$V_H = E_H w = v_d B w = \frac{IB}{net}$$

| Carrier Property | What Hall Voltage Reveals |
| :--- | :--- |
| **Polarity (sign of $V_H$)** | Distinguishes negative electrons from positive holes in semiconductors |
| **Magnitude ($V_H \propto 1/n$)** | Large in semiconductors (low $n$), tiny in metals (high $n$) |
| **Field Sensitivity ($V_H \propto B$)** | Measures magnetic flux density directly inside digital Gaussmeters |

## Real-Life Scientific Context

Earth's **magnetosphere** deflects charged solar-wind protons along spiraling magnetic lines toward the polar upper atmosphere, shielding satellites and the ozone layer. On a pocket scale, **Hall-effect sensors** inside brushless drone motors, car ABS wheels, and smartphone compass chips monitor position without any mechanical contact or wear.

## Worked Numerical Problems

### Worked Example 1: Proton Cyclotron Radius & Period

**Problem:** A proton ($m = 1.67 \times 10^{-27}\text{ kg}$, $q = 1.60 \times 10^{-19}\text{ C}$) enters a uniform $B = 0.50\text{ T}$ magnetic field perpendicularly at $v = 4.0 \times 10^6\text{ m/s}$. Find its orbital radius $r$ and period $T$.

**Formula & Calculation:**

$$r = \frac{mv}{qB} = \frac{(1.67 \times 10^{-27})(4.0 \times 10^6)}{(1.60 \times 10^{-19})(0.50)} = \frac{6.68 \times 10^{-21}}{8.00 \times 10^{-20}} = 0.0835\text{ m} = 8.35\text{ cm}$$

$$T = \frac{2\pi m}{qB} = \frac{2\pi(1.67 \times 10^{-27})}{8.00 \times 10^{-20}} = 1.31 \times 10^{-7}\text{ s}$$

**Final Answer:** Radius **$r = 8.35\text{ cm}$**, period **$T = 1.31 \times 10^{-7}\text{ s}$**.

### Worked Example 2: Force on an Angled Conductor

**Problem:** A straight wire $0.40\text{ m}$ long carries $I = 5.0\text{ A}$ at $\theta = 30^\circ$ to a uniform $B = 0.30\text{ T}$ field. Calculate the magnetic force magnitude.

**Calculation:**

$$F = ILB\sin\theta = (5.0)(0.40)(0.30)\sin 30^\circ = (0.60)(0.50) = 0.30\text{ N}$$

**Final Answer:** **$F = 0.30\text{ N}$** (perpendicular to both wire and field).

### Worked Example 3: Hall Voltage in Copper

**Problem:** A copper strip of thickness $t = 0.50\text{ mm}$ ($5.0 \times 10^{-4}\text{ m}$) carries $I = 10.0\text{ A}$ perpendicular to $B = 1.2\text{ T}$. Given $n = 8.5 \times 10^{28}\text{ m}^{-3}$ and $e = 1.60 \times 10^{-19}\text{ C}$, find $V_H$.

**Calculation:**

$$V_H = \frac{IB}{net} = \frac{(10.0)(1.2)}{(8.5 \times 10^{28})(1.60 \times 10^{-19})(5.0 \times 10^{-4})} = \frac{12.0}{6.80 \times 10^6} = 1.76 \times 10^{-6}\text{ V}$$

**Final Answer:** **$V_H = 1.76\text{ }\mu\text{V}$**.

## Common Mistakes & Checkpoints

- **Using the wrong hand rule for negative charges**: Right-hand rule gives the direction for **positive** charge; reverse the resulting thumb for electrons!
- **Confusing strip width $w$ with thickness $t$**: In $V_H = IB/(net)$, **$t$** is always the dimension **parallel to $\vec{B}$**; width $w$ cancels out of the cross-section area $A = wt$.`,
  },
  {
    code: "14.2",
    slug: "ep-14-2-biot-savart-ampere-solenoids",
    title: "Biot-Savart Law, Ampere's Circuital Law, Solenoids & Toroids",
    summary:
      "Determine magnetic field intensity around straight conductors, circular coils, long solenoids, and toroidal windings.",
    estimated_minutes: 22,
    real_life_example:
      "Hospital MRI scanners wrap superconducting niobium-titanium coils into a gigantic solenoid cylinder to produce an extraordinarily uniform 1.5 T to 3.0 T magnetic field inside the patient bore.",
    formulas_markdown: String.raw`- **Permeability of Free Space**: $\mu_0 = 4\pi \times 10^{-7}\text{ T}\cdot\text{m/A}$.
- **Biot-Savart Law**: $dB = \dfrac{\mu_0}{4\pi}\dfrac{I\,dl\sin\theta}{r^2}$.
- **Long Straight Wire** (at perpendicular distance $r$): $B = \dfrac{\mu_0 I}{2\pi r}$.
- **Center of Circular Coil** ($N$ turns, radius $R$): $B = \dfrac{\mu_0 N I}{2R}$.
- **Axis of Circular Coil** (distance $x$ from center): $B = \dfrac{\mu_0 N I R^2}{2(R^2 + x^2)^{3/2}}$.
- **Ampere's Circuital Law**: $\oint \vec{B}\cdot d\vec{l} = \mu_0 I_{\text{enc}}$.
- **Long Solenoid** ($n = N/L$ turns per meter): $B = \mu_0 n I$.
- **Toroid** ($N$ turns, mean radius $r$): $B = \dfrac{\mu_0 N I}{2\pi r}$.`,
    content_markdown: String.raw`## Why It Matters

How strong is the magnetic field inside an MRI bore, around a high-voltage transmission cable, or inside a copper electromagnet coil? Two complementary laws—**Biot-Savart** for general wire shapes and **Ampere's Circuital Law** for symmetric geometries—let engineers compute every one of them accurately before winding a single turn of copper.

## Biot-Savart Law: Building Fields Piece by Piece

Just as Coulomb's law finds the electric field from tiny slices of charge, the **Biot-Savart law** finds the tiny magnetic contribution $dB$ created by a short current element $I\,d\vec{l}$ at distance $r$:

$$dB = \frac{\mu_0}{4\pi}\frac{I\,dl\sin\theta}{r^2}$$

Here $\mu_0 = 4\pi \times 10^{-7}\text{ T}\cdot\text{m/A}$ is the **permeability of free space** and $\theta$ is the angle between $d\vec{l}$ and the position vector $\vec{r}$. Integrating around classic shapes produces:

- **Infinitely long straight wire**: $B = \dfrac{\mu_0 I}{2\pi r}$ (concentric circles around the wire, fading as $1/r$).
- **Center of a flat circular loop ($N$ turns, radius $R$)**: $B = \dfrac{\mu_0 N I}{2R}$ (every arc contributes in the same direction along the axis).

## Ampere's Circuital Law: The Symmetry Shortcut

Around any closed imaginary **Amperian loop**, the line integral of $\vec{B}$ equals $\mu_0$ times the net current piercing that loop:

$$\oint \vec{B}\cdot d\vec{l} = \mu_0 I_{\text{enc}}$$

| Current Geometry | Field Strength Formula | Field Pattern |
| :--- | :--- | :--- |
| **Long straight wire** | $B = \dfrac{\mu_0 I}{2\pi r}$ | Circular rings; obeys right-hand grip rule |
| **Long solenoid ($n = N/L$)** | $B = \mu_0 n I$ (inside), $\approx 0$ (outside) | Nearly uniform parallel lines inside core |
| **Toroid (doughnut coil)** | $B = \dfrac{\mu_0 N I}{2\pi r}$ (inside), $0$ (outside) | Trapped circular rings inside core |

Notice a remarkable property of a long **solenoid**: its interior magnetic field depends solely on turn density **$n = N/L$** and current **$I$**—not on its diameter or cross-sectional area!

## Real-Life Scientific Context

Superconducting **MRI scanners** operate as meter-wide liquid-helium-cooled solenoids generating up to $3.0\text{ T}$—over $60{,}000\times$ stronger than Earth's magnetic field—uniform to a few parts per million across the imaging volume. Meanwhile, **toroidal inductors** inside computer power supplies wrap wire around doughnut ferrite cores so magnetic flux stays trapped inside, minimizing electromagnetic interference with nearby chips.

## Worked Numerical Problems

### Worked Example 1: Field Near a Straight Wire

**Problem:** A straight overhead cable carries $I = 15\text{ A}$. Calculate the magnetic field magnitude $3.0\text{ cm}$ ($0.030\text{ m}$) from the wire center.

**Calculation:**

$$B = \frac{\mu_0 I}{2\pi r} = \frac{(4\pi \times 10^{-7})(15)}{2\pi(0.030)} = \frac{3.0 \times 10^{-6}}{0.030} = 1.0 \times 10^{-4}\text{ T} = 100\text{ }\mu\text{T}$$

**Final Answer:** **$B = 1.0 \times 10^{-4}\text{ T}$** (**$100\text{ }\mu\text{T}$**, roughly twice Earth's field).

### Worked Example 2: Center of a Circular Coil

**Problem:** A flat circular coil has $N = 50$ turns, radius $R = 0.10\text{ m}$, and carries $I = 2.0\text{ A}$. Find $B$ at its center.

**Calculation:**

$$B = \frac{\mu_0 N I}{2R} = \frac{(4\pi \times 10^{-7})(50)(2.0)}{2(0.10)} = \frac{4\pi \times 10^{-5}}{0.20} = 2\pi \times 10^{-4} \approx 6.28 \times 10^{-4}\text{ T}$$

**Final Answer:** **$B = 6.28 \times 10^{-4}\text{ T}$**.

### Worked Example 3: Interior Field of a Solenoid

**Problem:** An air-core solenoid $0.50\text{ m}$ long has $N = 1000$ tightly wound turns and carries $I = 4.0\text{ A}$. Calculate $B$ near its center.

**Calculation:**

- Turn density: $n = \dfrac{N}{L} = \dfrac{1000}{0.50} = 2000\text{ turns/m}$.
- Field: $B = \mu_0 n I = (4\pi \times 10^{-7})(2000)(4.0) = 3.2\pi \times 10^{-3} \approx 1.01 \times 10^{-2}\text{ T}$.

**Final Answer:** **$B = 10.1\text{ mT}$** (near the midpoint; roughly half that value right at each open end).

## Common Mistakes & Checkpoints

- **Plugging total turns $N$ into $B = \mu_0 n I$**: Always divide by solenoid length $L$ first to get turns per meter $n = N/L$!
- **Forgetting radius vs. diameter**: Straight-wire and circular-coil formulas use **radius $r$ or $R$**, never full diameter.`,
  },
  {
    code: "14.3",
    slug: "ep-14-3-parallel-currents-torque-galvanometer",
    title: "Force Between Parallel Currents, Torque on a Current Loop & Moving-Coil Galvanometer",
    summary:
      "Derive forces linking parallel wires, compute magnetic dipole torque, and explain how radial fields make galvanometers linear.",
    estimated_minutes: 23,
    real_life_example:
      "High-current substation busbars are rigidly braced against each other because short-circuit currents in parallel bars produce explosive magnetic attraction or repulsion within milliseconds—and analog panel meters harness that same torque inside a radial magnet gap.",
    formulas_markdown: String.raw`- **Force per Unit Length Between Parallel Wires**: $\dfrac{F}{L} = \dfrac{\mu_0 I_1 I_2}{2\pi d}$ (same direction: **attract**; opposite: **repel**).
- **Magnetic Dipole Moment of a Coil**: $\vec{m} = N I \vec{A}$ (units: $\text{A}\cdot\text{m}^2$ or $\text{J/T}$).
- **Torque on a Current Loop**: $\vec{\tau} = \vec{m} \times \vec{B}$, $\quad \tau = N I A B \sin\theta$ ($\theta$ = angle between coil **normal** and $\vec{B}$; equals $NIAB\cos\alpha$ if $\alpha$ is angle between coil **plane** and $\vec{B}$).
- **Moving-Coil Galvanometer** (radial field, $\sin\theta = 1$): $NIAB = k\theta \implies I = \left(\dfrac{k}{NBA}\right)\theta$.
- **Current Sensitivity**: $S_I = \dfrac{\theta}{I} = \dfrac{NBA}{k}$; **Voltage Sensitivity**: $S_V = \dfrac{\theta}{V} = \dfrac{NBA}{kR}$.`,
    content_markdown: String.raw`## Why It Matters

One wire creates a magnetic field; a second parallel wire sits inside that field and feels a force. Bend that wire into a loop, and opposite edges push in opposite directions—producing **torque**, the spinning heartbeat behind every electric motor, loudspeaker cone, and analog needle meter.

## Mutual Force Between Two Parallel Currents

Wire 1 carrying $I_1$ produces magnetic field $B_1 = \mu_0 I_1 / (2\pi d)$ at parallel wire 2 a distance $d$ away. Wire 2 carries $I_2$ perpendicular to $B_1$, so the force on length $L$ is:

$$\frac{F}{L} = \frac{\mu_0 I_1 I_2}{2\pi d}$$

By Newton's third law, both wires feel equal and opposite forces regardless of which carries more current! Applying the right-hand rule reveals an easy symmetry:

- **Same-direction currents attract** each other.
- **Opposite-direction currents repel** each other.

*(Historically, this exact relation defined the ampere until the 2019 SI redefinition fixed the elementary charge $e$.)*

## Torque on a Current Loop & Moving-Coil Galvanometer

Place a rectangular coil ($N$ turns, area $A$, current $I$) in a uniform field $\vec{B}$. Side currents feel opposite vertical forces that twist the coil with net **torque**:

$$\tau = NIAB\sin\theta = mB\sin\theta$$

where $\vec{m} = NI\vec{A}$ is the **magnetic dipole moment** and **$\theta$** is the angle between $\vec{B}$ and the vector **normal** perpendicular to the coil plane.

A **moving-coil galvanometer** converts tiny currents into readable pointer deflections using two clever design choices:

1. **Curved pole pieces + soft-iron core** create a **radial magnetic field** so the coil plane stays parallel to field lines ($\theta = 90^\circ$, $\sin\theta = 1$) across its entire swing.
2. **A phosphor-bronze hairspring** provides opposing restoring torque $k\theta$.

At equilibrium: $NIAB = k\theta \implies \theta = \left(\dfrac{NBA}{k}\right) I$, so deflection $\theta$ is **strictly linear** with current $I$!

## Real-Life Scientific Context

In electrical substations, heavy parallel aluminum busbars carrying thousands of amperes must be bolted to ceramic braces so sudden lightning-induced short-circuit currents cannot slam the bars together violently. Meanwhile, analog aircraft gauges and studio VU meters rely on radial-field moving-coil movements for smooth, linear, lag-free readout.

## Worked Numerical Problems

### Worked Example 1: Force Between Two Parallel Cables

**Problem:** Two parallel wires $2.0\text{ m}$ long lie $d = 4.0\text{ cm}$ ($0.040\text{ m}$) apart, carrying $I_1 = 8.0\text{ A}$ and $I_2 = 12.0\text{ A}$ in the **same direction**. Find force per meter and total force.

**Calculation:**

$$\frac{F}{L} = \frac{\mu_0 I_1 I_2}{2\pi d} = \frac{(2 \times 10^{-7})(8.0)(12.0)}{0.040} = \frac{1.92 \times 10^{-5}}{0.040} = 4.80 \times 10^{-4}\text{ N/m}$$

$$F = (4.80 \times 10^{-4})(2.0) = 9.60 \times 10^{-4}\text{ N}$$

**Final Answer:** **$9.60 \times 10^{-4}\text{ N}$** (**attractive**, pulling the cables together).

### Worked Example 2: Torque on a Rectangular Coil

**Problem:** A $40$-turn rectangular coil ($5.0\text{ cm} \times 8.0\text{ cm}$) carries $I = 3.0\text{ A}$ in a uniform $B = 0.25\text{ T}$ field. Find torque when its **plane** is (a) parallel to $\vec{B}$, and (b) at $30^\circ$ to $\vec{B}$.

**Calculation:**

- Area: $A = (0.050)(0.080) = 4.0 \times 10^{-3}\text{ m}^2$.
- (a) Plane parallel to $\vec{B} \implies$ normal angle $\theta = 90^\circ$: $\tau = (40)(3.0)(4.0 \times 10^{-3})(0.25)(1) = 0.12\text{ N}\cdot\text{m}$.
- (b) Plane at $30^\circ$ to $\vec{B} \implies$ normal angle $\theta = 90^\circ - 30^\circ = 60^\circ$: $\tau = 0.12\sin 60^\circ = 0.104\text{ N}\cdot\text{m}$.

**Final Answer:** **(a) $0.12\text{ N}\cdot\text{m}$**; **(b) $0.104\text{ N}\cdot\text{m}$**.

### Worked Example 3: Moving-Coil Galvanometer Deflection

**Problem:** A radial-field galvanometer has $N = 100$ turns, $A = 2.0 \times 10^{-4}\text{ m}^2$, $B = 0.20\text{ T}$, and spring constant $k = 1.0 \times 10^{-6}\text{ N}\cdot\text{m/rad}$. Find deflection $\theta$ when $I = 0.050\text{ mA}$ ($5.0 \times 10^{-5}\text{ A}$).

**Calculation:**

$$\theta = \frac{NBA}{k}I = \frac{(100)(0.20)(2.0 \times 10^{-4})}{1.0 \times 10^{-6}}(5.0 \times 10^{-5}) = (4000)(5.0 \times 10^{-5}) = 0.20\text{ rad}$$

In degrees: $0.20 \times \dfrac{180^\circ}{\pi} \approx 11.5^\circ$.

**Final Answer:** **$0.20\text{ rad}$** (**$11.5^\circ$**).

## Common Mistakes & Checkpoints

- **Plugging the plane angle directly into $\sin\theta$**: Torque peaks when the coil **plane is parallel** to $\vec{B}$ ($\theta = 90^\circ$), and equals **zero** when the plane is perpendicular to $\vec{B}$ ($\theta = 0^\circ$)!
- **Reversing the parallel-wire rule**: Same-direction **charges** repel, but same-direction **currents** *attract*!`,
  },
  {
    code: "14.4",
    slug: "ep-14-4-terrestrial-magnetism-magnetic-materials",
    title: "Terrestrial Magnetism and Magnetic Materials",
    summary:
      "Describe Earth's declination, dip angle, and horizontal field component alongside diamagnetic, paramagnetic, and ferromagnetic responses.",
    estimated_minutes: 23,
    real_life_example:
      "Aircraft avionics and sea vessels convert magnetic compass readings to true north using local declination charts, while transformer cores rely on soft silicon-steel ferromagnets with narrow hysteresis loops to multiply flux with minimal heat waste.",
    formulas_markdown: String.raw`- **Earth's Field Components** (total field $B$, dip/inclination angle $\delta$):
  - Horizontal: $B_H = B\cos\delta$; $\quad$ Vertical: $B_V = B\sin\delta$.
  - Total: $B = \sqrt{B_H^2 + B_V^2}$; $\quad \tan\delta = \dfrac{B_V}{B_H}$.
- **Magnetization & Permeability**: $\vec{B} = \mu_0(\vec{H} + \vec{M}) = \mu_0\mu_r\vec{H} = \mu\vec{H}$.
- **Susceptibility & Relative Permeability**: $\vec{M} = \chi_m\vec{H}$, $\quad \mu_r = 1 + \chi_m$.
- **Curie's Law (paramagnets)**: $\chi_m = \dfrac{C}{T}$ (inversely proportional to Kelvin temperature $T$).`,
    content_markdown: String.raw`## Why It Matters

Why does a hiking compass needle rarely point straight at the geographic North Pole, and why does it tilt steeply downward in Canada while staying flat near the equator? Meanwhile, why does a fridge magnet stick fiercely to iron while copper, aluminum, and water barely respond? Answering both reveals the structure of **Earth's magnetic field** and the **atomic origins of magnetism** in matter.

## Elements of Terrestrial Magnetism

Convecting molten iron-nickel alloys inside Earth's outer core act as a self-sustaining **geodynamo**. Near any point on the surface, Earth's total field $\vec{B}$ is specified by three quantities:

1. **Magnetic Declination ($D$)**: Horizontal angle between **geographic (true) north** and **magnetic north** shown by a compass needle.
2. **Angle of Dip / Inclination ($\delta$)**: Angle the total field vector $\vec{B}$ slopes below (or above) the horizontal plane ($\delta = 0^\circ$ at the magnetic equator; $\delta = 90^\circ$ at the magnetic poles).
3. **Horizontal Component ($B_H$)**: Component steering a flat compass:

$$B_H = B\cos\delta, \qquad B_V = B\sin\delta, \qquad \tan\delta = \frac{B_V}{B_H}$$

*(Fun surprise: Earth's geographic North Pole is actually close to a magnetic **south** pole, which is why the north-seeking tip of a compass needle points toward it!)*

## Three Classes of Magnetic Materials

Applying magnetizing intensity $\vec{H}$ ($\text{A/m}$) induces internal magnetization $\vec{M} = \chi_m \vec{H}$ inside a material, yielding total field $\vec{B} = \mu_0(\vec{H} + \vec{M}) = \mu_0(1 + \chi_m)\vec{H}$.

| Material Class | $\chi_m$ | $\mu_r = 1 + \chi_m$ | Atomic Behavior | Examples |
| :--- | :--- | :--- | :--- | :--- |
| **Diamagnetic** | Small negative ($-10^{-9}$ to $-10^{-5}$) | Slightly $< 1$ | Weakly repelled; paired electrons | Bismuth, copper, gold, water |
| **Paramagnetic** | Small positive ($+10^{-5}$ to $+10^{-3}$) | Slightly $> 1$ | Weakly attracted; obeys Curie's law ($\propto 1/T$) | Aluminum, platinum, $\text{O}_2$ |
| **Ferromagnetic** | Very large ($10^2$ to $10^5$) | $\gg 1$ | Strongly attracted; aligned **magnetic domains** | Iron, nickel, cobalt, steel |

Above its **Curie temperature $T_C$** ($770^\circ\text{C}$ for iron), thermal shaking breaks ferromagnetic domains apart and turns iron into an ordinary paramagnet.

- **Soft ferromagnets** (soft iron, silicon steel) magnetize and demagnetize effortlessly with **narrow hysteresis loops**—ideal for transformers and electromagnets where energy loss per cycle (loop area) must stay tiny.
- **Hard ferromagnets** (alnico, neodymium alloys) have **wide hysteresis loops**, retaining strong permanent magnetization for speakers, fridge magnets, and EV motors.

## Real-Life Scientific Context

Pilots and marine navigators update digital declination maps yearly because Earth's magnetic poles drift tens of kilometers annually. Inside electrical engineering, **superconducting maglev trains** exploit strong diamagnetic exclusion and electromagnets, while **transformer cores** choose grain-oriented silicon steel specifically to keep hysteresis heating minimal during $50/60\text{ Hz}$ reversals.

## Worked Numerical Problems

### Worked Example 1: Earth's Total & Vertical Field

**Problem:** At a city where the dip angle is $\delta = 60^\circ$, a horizontal magnetometer measures $B_H = 2.8 \times 10^{-5}\text{ T}$. Calculate the total field $B$ and vertical component $B_V$.

**Calculation:**

$$B = \frac{B_H}{\cos 60^\circ} = \frac{2.8 \times 10^{-5}}{0.50} = 5.6 \times 10^{-5}\text{ T}$$

$$B_V = B_H\tan 60^\circ = (2.8 \times 10^{-5})(1.732) = 4.85 \times 10^{-5}\text{ T}$$

**Final Answer:** **$B = 56\text{ }\mu\text{T}$**, **$B_V = 48.5\text{ }\mu\text{T}$**.

### Worked Example 2: Paramagnetic Core Response

**Problem:** A paramagnetic aluminum rod ($\chi_m = 2.4 \times 10^{-4}$) sits inside a solenoid producing $H = 5000\text{ A/m}$. Find $\mu_r$, magnetization $M$, and total magnetic field $B$.

**Calculation:**

- $\mu_r = 1 + \chi_m = 1.00024$.
- $M = \chi_m H = (2.4 \times 10^{-4})(5000) = 1.2\text{ A/m}$.
- $B = \mu_0(H + M) = (4\pi \times 10^{-7})(5001.2) \approx 6.285 \times 10^{-3}\text{ T}$.

**Final Answer:** **$\mu_r = 1.00024$**, **$M = 1.2\text{ A/m}$**, **$B = 6.28\text{ mT}$**.

### Worked Example 3: Ferromagnetic Core Amplification

**Problem:** Replace that core with soft iron having $\mu_r = 800$ at $H = 500\text{ A/m}$. Calculate $\chi_m$ and total flux density $B$.

**Calculation:**

- $\chi_m = \mu_r - 1 = 799$.
- $B = \mu_0\mu_r H = (4\pi \times 10^{-7})(800)(500) = 0.16\pi \approx 0.503\text{ T}$.

**Final Answer:** **$\chi_m = 799$**, **$B = 0.503\text{ T}$**.

## Common Mistakes & Checkpoints

- **Saying magnetic north coincides with geographic north**: The offset between them is **declination**, which varies strongly with latitude and longitude.
- **Picking hard steel for a transformer core**: Wide hysteresis loops waste huge power as heat on every AC cycle—transformers always use **soft** magnetic alloys!`,
  },
  {
    code: "15.1",
    slug: "ep-15-1-magnetic-flux-faraday-lenz",
    title: "Magnetic Flux, Faraday's Laws of Induction & Lenz's Law",
    summary:
      "Calculate magnetic flux linkage, predict induced EMF from flux change rates, and determine opposing current directions with Lenz's law.",
    estimated_minutes: 23,
    real_life_example:
      "Induction cooktops sweep oscillating magnetic fields through steel pans beneath cool ceramic glass, while credit-card readers, bike dynamos, and airport metal detectors sense tiny induced EMFs from changing magnetic flux.",
    formulas_markdown: String.raw`- **Magnetic Flux**: $\Phi_B = \vec{B}\cdot\vec{A} = BA\cos\theta$ ($\theta$ = angle between $\vec{B}$ and area **normal**; SI unit: **weber, Wb** $= \text{T}\cdot\text{m}^2$).
- **Flux Linkage** ($N$ identical turns): $\Lambda = N\Phi_B$.
- **Faraday-Lenz Law**: $\mathcal{E} = -N\dfrac{d\Phi_B}{dt}$ (average: $\mathcal{E}_{\text{avg}} = -N\dfrac{\Delta\Phi_B}{\Delta t}$).
- **Motional EMF** (rod of length $L$ moving at $v \perp B, L$): $\mathcal{E} = BLv$ (general: $BLv\sin\theta$).`,
    content_markdown: String.raw`## Why It Matters

Almost every watt powering your lights, laptop, and refrigerator exists because **changing magnetic flux drives electric voltage**. Unlike static magnets sitting silently near a wire, moving a magnet or rotating a coil forces flux to shift—and nature responds immediately with an induced electromotive force (EMF).

## Magnetic Flux ($\Phi_B$)

Think of **magnetic flux** as a count of magnetic field lines piercing a flat loop of area $A$:

$$\Phi_B = \vec{B}\cdot\vec{A} = BA\cos\theta$$

Measured in **webers ($\text{Wb} = \text{T}\cdot\text{m}^2$)**, $\Phi_B$ depends on three independent levers: field strength $B$, loop area $A$, and angle $\theta$ between $\vec{B}$ and the loop's **normal**. It is **maximum** when the field cuts straight through the face ($\theta = 0^\circ$) and **zero** when the field skims parallel to the plane ($\theta = 90^\circ$).

## Faraday's & Lenz's Laws

**Faraday's law** states that induced EMF equals the *time rate of change* of flux linkage $N\Phi_B$. **Lenz's law** supplies the crucial minus sign:

$$\mathcal{E} = -N\frac{d\Phi_B}{dt}$$

> **Physical Meaning of Lenz's Law:** Induced current always flows in whichever direction creates a magnetic field **opposing the change in flux** that caused it.

Why must Lenz's law hold? If induced current *helped* the approaching magnet instead of resisting it, a slight nudge would accelerate the magnet forever, creating unlimited electrical energy out of nothing—violating **conservation of energy**!

## Motional EMF

When a straight metal rod of length $L$ glides at speed $v$ perpendicularly across magnetic field $B$, Lorentz forces push electrons toward one end until electrostatic balance develops a **motional EMF**:

$$\mathcal{E} = BLv$$

If the rod slides on closed conducting rails of total resistance $R$, current $I = BLv/R$ flows and pulling the rod steadily requires mechanical power $P = Fv = B^2 L^2 v^2 / R$, which matches electrical heating $I^2 R$ *exactly*.

## Real-Life Scientific Context

Airport security gates, guitar pickups, and contactless transit cards all run on Faraday's law. When a steel guitar string vibrates over a magnetized pickup coil, magnetic flux shifts at the string's musical pitch—inducing a faint AC signal sent straight to the amplifier!

## Worked Numerical Problems

### Worked Example 1: Magnetic Flux Through a Tilted Coil

**Problem:** A $100$-turn coil of area $A = 0.040\text{ m}^2$ sits in a uniform $B = 0.50\text{ T}$ field. Its **plane** makes $30^\circ$ with $\vec{B}$. Find flux $\Phi_B$ and flux linkage $N\Phi_B$.

**Calculation:**

- Normal angle: $\theta = 90^\circ - 30^\circ = 60^\circ$.
- $\Phi_B = BA\cos 60^\circ = (0.50)(0.040)(0.50) = 0.010\text{ Wb}$.
- Flux linkage: $N\Phi_B = 100(0.010) = 1.0\text{ Wb}\cdot\text{turn}$.

**Final Answer:** **$\Phi_B = 0.010\text{ Wb}$**, **$N\Phi_B = 1.0\text{ Wb}\cdot\text{turn}$**.

### Worked Example 2: Average Induced EMF

**Problem:** The coil in Example 1 rotates in $\Delta t = 0.050\text{ s}$ until its face is strictly perpendicular to $\vec{B}$ ($\theta = 0^\circ$). Compute the magnitude of average induced EMF.

**Calculation:**

- Final flux: $\Phi_2 = (0.50)(0.040)\cos 0^\circ = 0.020\text{ Wb}$.
- $\Delta\Phi = 0.020 - 0.010 = 0.010\text{ Wb}$.
- $|\mathcal{E}_{\text{avg}}| = N\dfrac{|\Delta\Phi|}{\Delta t} = 100\left(\dfrac{0.010}{0.050}\right) = 20.0\text{ V}$.

**Final Answer:** **$|\mathcal{E}_{\text{avg}}| = 20.0\text{ V}$**.

### Worked Example 3: Motional EMF Across Aircraft Wings

**Problem:** A jet with wingspan $L = 30\text{ m}$ flies horizontally at $v = 200\text{ m/s}$ across Earth's vertical magnetic component $B_V = 4.0 \times 10^{-5}\text{ T}$. Find the voltage between its wingtips.

**Calculation:**

$$\mathcal{E} = B_V L v = (4.0 \times 10^{-5})(30)(200) = 0.24\text{ V}$$

**Final Answer:** **$\mathcal{E} = 0.24\text{ V}$**.

## Common Mistakes & Checkpoints

- **Saying a huge steady field induces a huge EMF**: Only the **rate of change** matters—a $10\text{ T}$ static magnet sitting motionless creates **$0\text{ V}$**.
- **Forgetting that Lenz's law opposes the *change*, not the existing flux**: If flux is *decreasing*, induced current creates a field in the **same** direction to prop it up!`,
  },
  {
    code: "15.2",
    slug: "ep-15-2-self-mutual-induction-eddy-currents",
    title: "Self-Induction, Mutual Induction, Inductor Energy & Eddy Currents",
    summary:
      "Model coil inductance, energy stored inside magnetic fields, transformer coupling, and damping or heating caused by eddy currents.",
    estimated_minutes: 24,
    real_life_example:
      "High-speed electric trains apply smooth, wear-free eddy-current brakes by lowering strong magnets near spinning metal discs, while wireless smartphone chargers rely on mutual induction across closely coupled flat coils.",
    formulas_markdown: String.raw`- **Self-Induction**: $N\Phi_B = LI$, $\quad \mathcal{E} = -L\dfrac{dI}{dt}$ (SI unit of $L$: **henry, H** $= \text{V}\cdot\text{s/A}$).
- **Solenoid Self-Inductance**: $L = \dfrac{\mu_0 \mu_r N^2 A}{l}$.
- **Energy Stored in an Inductor**: $U = \dfrac{1}{2}LI^2$; $\quad$ Magnetic energy density: $u_B = \dfrac{B^2}{2\mu_0}$.
- **Mutual Induction**: $\mathcal{E}_2 = -M\dfrac{dI_1}{dt}$, $\quad M = k\sqrt{L_1 L_2}$ ($0 \le k \le 1$).`,
    content_markdown: String.raw`## Why It Matters

Why does unplugging a vacuum cleaner or heavy motor sometimes snap a bright blue spark across the switch? Because coils possess **electrical inertia**—just like a heavy flywheel resists sudden stops, an inductor resists sudden current drops by spiking voltage sharply.

## Self-Induction & Magnetic Energy Storage

When current $I$ changes inside a coil, its own magnetic field changes through itself, inducing an opposing back-EMF:

$$\mathcal{E} = -L\frac{dI}{dt}, \qquad L_{\text{solenoid}} = \frac{\mu_0\mu_r N^2 A}{l}$$

Measured in **henrys (H)**, inductance $L$ rises sharply with the *square* of the turn count ($N^2$) and leaps dramatically when a soft-iron core ($\mu_r \gg 1$) slips inside. Doing work against back-EMF to ramp current from $0$ to $I$ packs energy inside the magnetic field itself:

$$U = \frac{1}{2}LI^2, \qquad u_B = \frac{B^2}{2\mu_0}\text{ (J/m}^3\text{)}$$

## Mutual Induction

Place a second coil near a changing-current primary coil: changing flux from coil 1 links coil 2 and induces voltage:

$$\mathcal{E}_2 = -M\frac{dI_1}{dt}, \qquad M = k\sqrt{L_1 L_2}$$

where coupling factor $k$ ranges from $0$ (isolated coils) up to $1$ (tightly wound around a shared closed iron core). **Mutual induction** lets wireless phone chargers, RFID tags, and grid transformers transfer power across empty air or insulation with zero bare metal contact.

## Eddy Currents: Useful Brake or Unwanted Heat

Whenever a solid block of metal moves through a non-uniform magnetic field (or sits inside oscillating AC flux), Faraday's law swirls closed loops of **eddy current** through the bulk metal:

| Application | How Eddy Currents Act | Engineering Design |
| :--- | :--- | :--- |
| **Transformer & motor cores** | Unwanted $I^2 R$ heat loss | Stack thin **laminated silicon-steel sheets** insulated by varnish to chop loop paths |
| **High-speed train brakes** | Opposing drag slows wheels smoothly | Strong electromagnets induce eddy drag with zero brake-pad friction |
| **Induction furnaces** | Intense rapid heating melts steel/silicon | High-frequency AC coils heat metal cleanly with zero flame contact |
| **Analog meter damping** | Stops needle oscillation immediately | Coil winds onto a light aluminum frame that brakes motion near rest |

## Real-Life Scientific Context

High-speed rail systems like the Shinkansen and TGV combine regenerative braking with **eddy-current braking** so wet rails or worn discs never reduce emergency stopping reliability. Conversely, power transformers slice their iron cores into hundreds of thin insulated laminations purely to crush wasteful eddy loops.

## Worked Numerical Problems

### Worked Example 1: Back-EMF & Stored Energy Change

**Problem:** Current through a $0.40\text{ H}$ inductor drops uniformly from $5.0\text{ A}$ to $1.0\text{ A}$ in $0.080\text{ s}$. Find the induced EMF and the magnetic energy released.

**Calculation:**

- Rate of change: $\dfrac{\Delta I}{\Delta t} = \dfrac{1.0 - 5.0}{0.080} = -50.0\text{ A/s}$.
- Induced EMF: $\mathcal{E} = -L\dfrac{\Delta I}{\Delta t} = -(0.40)(-50.0) = +20.0\text{ V}$ (pushes to keep current flowing!).
- Energy before: $U_i = \frac{1}{2}(0.40)(5.0)^2 = 5.0\text{ J}$; after: $U_f = \frac{1}{2}(0.40)(1.0)^2 = 0.20\text{ J}$.
- Released: $\Delta U = 5.0 - 0.20 = 4.80\text{ J}$.

**Final Answer:** **$\mathcal{E} = 20.0\text{ V}$**, **$4.80\text{ J}$ released**.

### Worked Example 2: Air-Core Solenoid Inductance

**Problem:** A solenoid of length $l = 0.25\text{ m}$ and cross-section $A = 2.0 \times 10^{-3}\text{ m}^2$ has $N = 500$ turns in air ($\mu_r = 1$). Find its self-inductance $L$.

**Calculation:**

$$L = \frac{\mu_0 N^2 A}{l} = \frac{(4\pi \times 10^{-7})(500)^2(2.0 \times 10^{-3})}{0.25} = \frac{2\pi \times 10^{-4}}{0.25} = 8\pi \times 10^{-4}\text{ H}$$

**Final Answer:** **$L = 2.51\text{ mH}$**.

### Worked Example 3: Mutual Induction Voltage

**Problem:** Two coaxially wound coils share mutual inductance $M = 0.15\text{ H}$. Primary current rises at $40\text{ A/s}$. Calculate the magnitude of secondary EMF.

**Calculation:**

$$|\mathcal{E}_2| = M\left|\frac{dI_1}{dt}\right| = (0.15)(40) = 6.0\text{ V}$$

**Final Answer:** **$|\mathcal{E}_2| = 6.0\text{ V}$**.

## Common Mistakes & Checkpoints

- **Thinking laminating a transformer core eliminates hysteresis loss**: Lamination cuts **eddy-current** loss (by adding electrical breaks); **soft silicon steel** cuts hysteresis loss.
- **Confusing $U = \frac{1}{2}LI^2$ with capacitor energy**: Capacitors store energy in **electric fields** ($\frac{1}{2}CV^2$); inductors store energy in **magnetic fields** ($\frac{1}{2}LI^2$).`,
  },
  {
    code: "15.3",
    slug: "ep-15-3-ac-generators-transformers-transmission",
    title: "AC Generators, Transformers & Electric Power Transmission",
    summary:
      "Trace sinusoidal voltage generation, step-up and step-down turns ratios, efficiency losses, and high-voltage grid transmission.",
    estimated_minutes: 24,
    real_life_example:
      "National power grids generate electricity around 11-25 kV, step it up via massive oil-cooled transformers to 132-400 kV for long-distance transmission to slash I^2 R wire heating by over 99%, and step it back down to 220-240 V near homes.",
    formulas_markdown: String.raw`- **AC Generator Output**: $\mathcal{E}(t) = \mathcal{E}_0\sin(\omega t)$, where peak $\mathcal{E}_0 = NBA\omega = NBA(2\pi f)$.
- **Ideal Transformer Turns Ratio**: $\dfrac{V_s}{V_p} = \dfrac{N_s}{N_p} = \dfrac{I_p}{I_s}$.
- **Real Transformer Efficiency**: $\eta = \dfrac{P_{\text{out}}}{P_{\text{in}}} \times 100\% = \dfrac{V_s I_s}{V_p I_p} \times 100\%$.
- **Grid Line Heating Loss** (delivering power $P$ over cable resistance $R$): $I = \dfrac{P}{V}$, $\quad P_{\text{loss}} = I^2 R = \dfrac{P^2 R}{V^2}$.`,
    content_markdown: String.raw`## Why It Matters

Why did alternating current (AC) win the historic debate over direct current (DC) for powering entire nations? Because AC changes continuously, allowing simple, silent **transformers** with zero moving parts to step voltages sky-high for cross-country wires and safely back down inside neighborhood poles.

## How an AC Generator Works

Spin a flat coil ($N$ turns, area $A$) at constant angular speed $\omega = 2\pi f$ inside steady magnetic field $B$. Magnetic flux oscillates as $\Phi_B(t) = BA\cos(\omega t)$. Applying Faraday's law ($\mathcal{E} = -N\,d\Phi_B/dt$) produces pure sinusoidal voltage:

$$\mathcal{E}(t) = NBA\omega\sin(\omega t) = \mathcal{E}_0\sin(\omega t)$$

Slip rings and carbon brushes pass this reversing current to external circuits smoothly at standard utility frequencies ($50\text{ Hz}$ across Europe/Asia or $60\text{ Hz}$ in North America).

## Transformers: Step-Up vs. Step-Down

Two insulated copper coils share one laminated soft-iron core. Because alternating flux links both windings equally:

$$\frac{V_s}{V_p} = \frac{N_s}{N_p}$$

- **Step-up transformer ($N_s > N_p$)**: Raises voltage, **lowers** current.
- **Step-down transformer ($N_s < N_p$)**: Lowers voltage, **raises** current.

Notice: transformers **cannot step up energy or power** ($P_s \le P_p$). Raising voltage forces current down proportionally. Real transformers achieve $95\%\text{–}99\%$ efficiency, losing small fractions to:

1. **Copper ($I^2 R$) loss** — reduced by thicker wire on the high-current winding.
2. **Eddy-current loss** — reduced by laminated insulated core sheets.
3. **Hysteresis loss** — reduced by soft silicon steel.
4. **Flux leakage** — reduced by tight closed-core geometry.

## Why High Voltage Saves the Grid

To ship fixed power $P = VI$ over long cables of resistance $R$, current is $I = P/V$. Therefore line waste is:

$$P_{\text{loss}} = I^2 R = \frac{P^2 R}{V^2}$$

Multiplying transmission voltage by **$10\times$** cuts line heating loss by **$100\times$**! That is why power lines soar across steel towers at hundreds of kilovolts.

## Real-Life Scientific Context

Every laptop charger brick houses a compact high-frequency step-down transformer (and rectifier) converting $220\text{ V}$ wall AC safely down to $19\text{ V}$ or $5\text{ V}$. Remember: a transformer connected straight to a steady **DC battery** outputs **$0\text{ V}$** on the secondary—and may overheat because zero back-EMF limits the primary current!

## Worked Numerical Problems

### Worked Example 1: AC Generator Peak & RMS Voltage

**Problem:** A $200$-turn coil ($A = 0.020\text{ m}^2$) spins at $f = 50\text{ Hz}$ inside $B = 0.50\text{ T}$. Compute peak EMF $\mathcal{E}_0$ and RMS voltage.

**Calculation:**

- Angular speed: $\omega = 2\pi(50) = 100\pi\text{ rad/s}$.
- Peak: $\mathcal{E}_0 = NBA\omega = (200)(0.50)(0.020)(100\pi) = 200\pi \approx 628\text{ V}$.
- RMS: $\mathcal{E}_{\text{rms}} = \dfrac{628}{\sqrt{2}} \approx 444\text{ V}$.

**Final Answer:** **$\mathcal{E}_0 = 628\text{ V}$**, **$\mathcal{E}_{\text{rms}} = 444\text{ V}$**.

### Worked Example 2: Practical Step-Down Transformer

**Problem:** A transformer has $N_p = 2000$, $N_s = 100$, primary input $V_p = 240\text{ V}$, efficiency $\eta = 90\%$, and supplies secondary current $I_s = 15\text{ A}$. Find $V_s$, output power, input power, and $I_p$.

**Calculation:**

- $V_s = V_p\dfrac{N_s}{N_p} = 240\left(\dfrac{100}{2000}\right) = 12.0\text{ V}$.
- $P_s = V_s I_s = (12.0)(15) = 180\text{ W}$.
- $P_p = \dfrac{P_s}{\eta} = \dfrac{180}{0.90} = 200\text{ W}$.
- $I_p = \dfrac{P_p}{V_p} = \dfrac{200}{240} = 0.833\text{ A}$.

**Final Answer:** **$V_s = 12.0\text{ V}$**, **$P_s = 180\text{ W}$**, **$P_p = 200\text{ W}$**, **$I_p = 0.833\text{ A}$**.

### Worked Example 3: Power Loss Comparison ($1\text{ kV}$ vs. $10\text{ kV}$)

**Problem:** Compare transmission line waste when sending $P = 100\text{ kW}$ through a $R = 2.0\text{ }\Omega$ cable at (a) $1000\text{ V}$ and (b) $10{,}000\text{ V}$.

**Calculation:**

- (a) $I_1 = 100{,}000/1000 = 100\text{ A} \implies P_{\text{loss},1} = (100)^2(2.0) = 20{,}000\text{ W}$ ($20\%$ lost!).
- (b) $I_2 = 100{,}000/10{,}000 = 10\text{ A} \implies P_{\text{loss},2} = (10)^2(2.0) = 200\text{ W}$ ($0.2\%$ lost!).

**Final Answer:** Raising voltage $10\times$ slashes cable heat waste from **$20\text{ kW}$** to **$200\text{ W}$** (a **$100\times$ reduction**).

## Common Mistakes & Checkpoints

- **Writing $V_s I_s = V_p I_p$ for an inefficient transformer**: Always include $\eta$ via $P_s = \eta P_p$ when efficiency $< 100\%$!
- **Saying transformers run on DC**: Steady DC gives $d\Phi/dt = 0$, inducing zero secondary voltage.`,
  },
  {
    code: "15.4",
    slug: "ep-15-4-alternating-current-rms-rlc-circuits",
    title: "Alternating Current: Peak, Average & RMS Values, Phase & RLC Circuits",
    summary:
      "Compute RMS values, inductive and capacitive reactance, impedance, phase shift, power factor, and electrical resonance in RLC loops.",
    estimated_minutes: 24,
    real_life_example:
      "Turning a radio tuning dial adjusts a variable capacitor until the RLC circuit resonates at the exact broadcast frequency, making impedance drop to minimum R so that one station's signal towers above every neighbor.",
    formulas_markdown: String.raw`- **Sinusoidal AC**: $v = V_0\sin(\omega t)$, $\quad i = I_0\sin(\omega t - \phi)$.
- **RMS & Half-Cycle Average**: $I_{\text{rms}} = \dfrac{I_0}{\sqrt{2}} \approx 0.707\,I_0$, $\quad I_{\text{avg, half}} = \dfrac{2I_0}{\pi} \approx 0.637\,I_0$ (full-cycle average $= 0$).
- **Reactances**: $X_L = \omega L = 2\pi f L$ (inductor: $V$ leads $I$ by $90^\circ$); $\quad X_C = \dfrac{1}{\omega C} = \dfrac{1}{2\pi f C}$ (capacitor: $I$ leads $V$ by $90^\circ$).
- **Series RLC Impedance & Phase**: $Z = \sqrt{R^2 + (X_L - X_C)^2}$, $\quad \tan\phi = \dfrac{X_L - X_C}{R}$.
- **Average Power & Power Factor**: $P = V_{\text{rms}} I_{\text{rms}} \cos\phi$, $\quad \cos\phi = \dfrac{R}{Z}$.
- **Resonance ($X_L = X_C$)**: $f_0 = \dfrac{1}{2\pi\sqrt{LC}}$, $\quad Z_{\min} = R$, $\quad \cos\phi = 1$.`,
    content_markdown: String.raw`## Why It Matters

Wall outlets labeled "$220\text{ V}$ AC" actually swing wildly from $+311\text{ V}$ to $-311\text{ V}$ fifty times every second! Meanwhile, inductors and capacitors behave differently at low versus high frequencies, shifting voltage and current **out of phase**. Understanding **RMS values, reactance, impedance, and resonance** unlocks AC power engineering, audio crossovers, and wireless tuning.

## Peak, Average, and RMS Values

Because a sine wave spends half its time positive and half negative, its full-cycle average is **zero**. To measure *heating equivalence* to direct current ($P = I^2 R$), engineers use the **root-mean-square (RMS)** value:

$$I_{\text{rms}} = \frac{I_0}{\sqrt{2}} \approx 0.707\,I_0, \qquad V_{\text{rms}} = \frac{V_0}{\sqrt{2}} \approx 0.707\,V_0$$

*(For a half cycle alone, the mean value is $I_{\text{avg}} = 2I_0/\pi \approx 0.637\,I_0$.)* Every standard AC multimeter and appliance label reports **RMS** figures!

## Reactance, Impedance & Phase Shifts

In AC loops, resistors keep voltage and current in lockstep ($\phi = 0^\circ$), while coils and capacitors introduce frequency-dependent opposition called **reactance** (measured in ohms):

| Element | Opposition | Phase Relation | Behavior at High $f$ |
| :--- | :--- | :--- | :--- |
| **Resistor $R$** | $R$ | $V$ and $I$ in phase ($\phi = 0^\circ$) | Unchanged |
| **Inductor $L$** | $X_L = 2\pi f L$ | **$V$ leads $I$** by $90^\circ$ | Blocks high frequencies |
| **Capacitor $C$** | $X_C = \dfrac{1}{2\pi f C}$ | **$I$ leads $V$** by $90^\circ$ | Passes high frequencies |

Combining all three in series via **phasor vectors** gives total **impedance $Z$** and phase angle $\phi$:

$$Z = \sqrt{R^2 + (X_L - X_C)^2}, \qquad \tan\phi = \frac{X_L - X_C}{R}, \qquad I_{\text{rms}} = \frac{V_{\text{rms}}}{Z}$$

Real power dissipated as heat or motion depends on the **power factor $\cos\phi = R/Z$**:

$$P = V_{\text{rms}} I_{\text{rms}}\cos\phi$$

Pure inductors and pure capacitors have $\phi = \pm 90^\circ$, so $\cos\phi = 0$—they borrow and return energy every cycle without consuming net average power (**wattless current**)!

## Series RLC Resonance

At the exact **resonant frequency** $f_0 = \dfrac{1}{2\pi\sqrt{LC}}$, $X_L$ and $X_C$ cancel completely ($X_L - X_C = 0$): impedance drops to **$R$**, current peaks, and power factor reaches **$1$**.

## Real-Life Scientific Context

Factories running large inductive motors draw lagging current ($\cos\phi \approx 0.7$), forcing utilities to ship extra current without extra useful power. Installing banks of **power-factor correction capacitors** cancels inductive reactance locally so $\cos\phi$ climbs near $0.95\text{–}1.0$, saving energy and avoiding utility penalties.

## Worked Numerical Problems

### Worked Example 1: Household $220\text{ V}$ AC Peaks & Mean

**Problem:** A wall socket supplies $V_{\text{rms}} = 220\text{ V}$ at $50\text{ Hz}$. Calculate peak voltage $V_0$ and half-cycle average voltage $V_{\text{avg}}$.

**Calculation:**

- $V_0 = \sqrt{2}\,V_{\text{rms}} = 1.414(220) \approx 311\text{ V}$.
- $V_{\text{avg}} = \dfrac{2V_0}{\pi} = \dfrac{622}{3.1416} \approx 198\text{ V}$.

**Final Answer:** **$V_0 = 311\text{ V}$**, half-cycle **$V_{\text{avg}} = 198\text{ V}$**.

### Worked Example 2: Series RLC Impedance, Phase & Power

**Problem:** A series circuit has $R = 30\text{ }\Omega$, inductive reactance $X_L = 100\text{ }\Omega$, and capacitive reactance $X_C = 60\text{ }\Omega$ across $V_{\text{rms}} = 200\text{ V}$. Find $Z$, $I_{\text{rms}}$, phase angle $\phi$, power factor, and average power $P$.

**Calculation:**

- $Z = \sqrt{30^2 + (100 - 60)^2} = \sqrt{900 + 1600} = 50\text{ }\Omega$.
- $I_{\text{rms}} = \dfrac{200}{50} = 4.0\text{ A}$.
- $\tan\phi = \dfrac{40}{30} = 1.333 \implies \phi = 53.1^\circ$ (voltage leads current).
- $\cos\phi = \dfrac{R}{Z} = \dfrac{30}{50} = 0.60$.
- $P = V_{\text{rms}} I_{\text{rms}}\cos\phi = (200)(4.0)(0.60) = 480\text{ W}$ (check: $I_{\text{rms}}^2 R = 16 \times 30 = 480\text{ W}$).

**Final Answer:** **$Z = 50\text{ }\Omega$**, **$I_{\text{rms}} = 4.0\text{ A}$**, **$\phi = 53.1^\circ$**, **$\cos\phi = 0.60$**, **$P = 480\text{ W}$**.

### Worked Example 3: Tuning Resonance Frequency

**Problem:** Calculate the resonant frequency of a series loop containing $L = 25\text{ mH}$ and $C = 10\text{ }\mu\text{F}$.

**Calculation:**

$$f_0 = \frac{1}{2\pi\sqrt{LC}} = \frac{1}{2\pi\sqrt{(0.025)(1.0 \times 10^{-5})}} = \frac{1}{2\pi(5.0 \times 10^{-4})} = \frac{1000}{\pi} \approx 318.3\text{ Hz}$$

**Final Answer:** **$f_0 = 318.3\text{ Hz}$**.

## Common Mistakes & Checkpoints

- **Adding $R$, $X_L$, and $X_C$ algebraically**: Because reactances sit $90^\circ$ out of phase with $R$, always combine using Pythagoras: $\sqrt{R^2 + (X_L - X_C)^2}$.
- **Using peak instead of RMS inside $P = VI\cos\phi$**: Using peaks without the factor $1/2$ doubles the true power!`,
  },
  {
    code: "16.1",
    slug: "ep-16-1-refraction-snell-tir-optical-fibers",
    title: "Refraction of Light, Snell's Law, Total Internal Reflection & Optical Fibers",
    summary:
      "Predict bending at optical interfaces, compute critical angles, and explain signal guiding inside step-index optical fibers.",
    estimated_minutes: 21,
    real_life_example:
      "Undersea fiber-optic cables carry global internet traffic across oceans as laser pulses trapped inside hair-thin silica cores via total internal reflection at angles steeper than the core-cladding critical angle.",
    formulas_markdown: String.raw`- **Absolute Refractive Index**: $n = \dfrac{c}{v} = \dfrac{\lambda_0}{\lambda}$ (frequency $f$ stays constant across media).
- **Snell's Law**: $n_1\sin\theta_1 = n_2\sin\theta_2$, $\quad {}_1n_2 = \dfrac{n_2}{n_1} = \dfrac{v_1}{v_2}$.
- **Real & Apparent Depth** (normal viewing): $n = \dfrac{\text{Real depth}}{\text{Apparent depth}}$.
- **Critical Angle** (denser $n_1$ to rarer $n_2$): $\sin\theta_c = \dfrac{n_2}{n_1}$ (for air $n_2 \approx 1$: $\sin\theta_c = \dfrac{1}{n_1}$).`,
    content_markdown: String.raw`## Why It Matters

Why does a straight spoon appear bent inside a glass of water, why do swimming pools look shallower than they really are, and how do laser pulses race across 6,000 kilometers of curved ocean cable without leaking into the dark sea? One concise boundary rule—**Snell's law**—and its extreme case, **total internal reflection (TIR)**, explain all three.

## Refraction & Snell's Law

Light slows from vacuum speed $c = 3.00 \times 10^8\text{ m/s}$ to $v = c/n$ inside transparent matter, where $n \ge 1$ is the **refractive index**. Its **frequency $f$ never changes** at the boundary, so its wavelength shrinks inside denser media ($\lambda = \lambda_0 / n$).

Because wave crests bend like marching columns stepping onto thick mud at an angle, rays obey **Snell's law** (angles always measured from the **normal** perpendicular to the surface):

$$n_1\sin\theta_1 = n_2\sin\theta_2$$

- Entering **optically denser** medium ($n_2 > n_1$): bends **toward** the normal.
- Entering **optically rarer** medium ($n_2 < n_1$): bends **away** from the normal.

## Critical Angle & Total Internal Reflection

When light tries to escape from denser ($n_1$) into rarer ($n_2$), refracted angle $\theta_2$ hits $90^\circ$ first at the **critical angle $\theta_c$**:

$$\sin\theta_c = \frac{n_2}{n_1}$$

If $\theta_1 > \theta_c$, *zero* light crosses into medium 2—**100% reflects cleanly back inside**! Two conditions are strictly required:

1. Light travels **from higher $n_1$ toward lower $n_2$**.
2. Angle of incidence exceeds the critical angle (**$\theta_1 > \theta_c$**).

| Optical Medium | Typical $n$ | Critical Angle to Air ($\theta_c$) |
| :--- | :--- | :--- |
| **Water** | $1.33$ | $48.6^\circ$ |
| **Crown Glass** | $1.50$ | $41.8^\circ$ |
| **Diamond** | $2.42$ | $24.4^\circ$ (traps light, creating brilliance!) |

## Real-Life Scientific Context

A **step-index optical fiber** surrounds a high-index silica **core** ($n_{\text{core}} \approx 1.48$) with slightly lower-index glass **cladding** ($n_{\text{clad}} \approx 1.45$). Laser pulses bounce silently down miles of gently curving fiber by TIR, losing far less power per kilometer than copper cables. Medical **endoscopes** bundle thousands of flexible glass fibers identically to inspect organs internally without open surgery.

## Worked Numerical Problems

### Worked Example 1: Snell's Law into Glass

**Problem:** A light ray in air ($n_1 = 1.00$) strikes flat glass ($n_2 = 1.50$) at angle of incidence $\theta_1 = 45^\circ$. Find the refracted angle $\theta_2$.

**Calculation:**

$$\sin\theta_2 = \frac{n_1\sin 45^\circ}{n_2} = \frac{0.7071}{1.50} = 0.4714 \implies \theta_2 = \arcsin(0.4714) = 28.1^\circ$$

**Final Answer:** **$\theta_2 = 28.1^\circ$** (bent toward the normal).

### Worked Example 2: Critical Angle in Glass & Optical Fiber

**Problem:** Calculate the critical angle for (a) glass ($1.50$) into air ($1.00$), and (b) an optical fiber core ($1.48$) into cladding ($1.45$).

**Calculation:**

- (a) $\sin\theta_c = \dfrac{1.00}{1.50} = 0.6667 \implies \theta_c = 41.8^\circ$.
- (b) $\sin\theta_c = \dfrac{1.45}{1.48} = 0.9797 \implies \theta_c = 78.4^\circ$.

**Final Answer:** **(a) $41.8^\circ$**; **(b) $78.4^\circ$** (rays hitting the core wall steeper than $78.4^\circ$ stay guided forever!).

### Worked Example 3: Apparent Depth of a Coin

**Problem:** A coin rests at the bottom of a tank $12.0\text{ cm}$ deep filled with water ($n = 4/3$). Where does it appear when viewed nearly straight down?

**Calculation:**

$$d_{\text{app}} = \frac{d_{\text{real}}}{n} = \frac{12.0}{4/3} = 9.0\text{ cm}$$

**Final Answer:** Appears **$9.0\text{ cm}$** deep (shifted **$3.0\text{ cm}$** upward).

## Common Mistakes & Checkpoints

- **Measuring incidence from the glass surface instead of the normal**: Always subtract surface angle from $90^\circ$ first!
- **Expecting TIR when light travels from air into water**: Going rarer $\to$ denser bends toward the normal, so TIR is strictly **impossible**.`,
  },
  {
    code: "16.2",
    slug: "ep-16-2-prism-refraction-deviation-dispersion",
    title: "Refraction Through a Prism, Minimum Deviation & Dispersion",
    summary:
      "Trace rays through triangular prisms, find refractive index at minimum deviation, and explain color splitting and angular dispersion.",
    estimated_minutes: 21,
    real_life_example:
      "Rainbows form when sunlight refracts, reflects internally once, and disperses inside millions of spherical raindrops—just like laboratory spectroscopes use glass prisms to split starlight and identify elements on distant stars.",
    formulas_markdown: String.raw`- **Prism Geometry** (apex angle $A$, internal angles $r_1, r_2$, entrance $i_1$, exit $i_2$):
  - $A = r_1 + r_2$; $\quad$ Deviation: $\delta = i_1 + i_2 - A$.
- **Minimum Deviation** (symmetric ray: $i_1 = i_2 = i$, $r_1 = r_2 = A/2$):
  - $n = \dfrac{\sin\!\left(\dfrac{A + \delta_m}{2}\right)}{\sin\!\left(\dfrac{A}{2}\right)}$.
- **Thin / Small-Angle Prism** ($A \lesssim 10^\circ$): $\delta \approx (n - 1)A$.
- **Angular Dispersion & Dispersive Power**: $\theta = \delta_v - \delta_r = (n_v - n_r)A$, $\quad \omega = \dfrac{n_v - n_r}{n_y - 1}$.`,
    content_markdown: String.raw`## Why It Matters

A flat windowpane shifts a light beam sideways without changing its direction. Tilt the two faces toward each other into a **triangular prism**, however, and the beam bends sharply toward the thicker base—and white sunlight bursts into a vivid rainbow because violet slows down slightly more inside glass than red does.

## Ray Geometry Through a Prism

Consider a glass prism with apex angle **$A$**. A ray enters at angle $i_1$, refracts internally to $r_1$, strikes the far face at $r_2$, and emerges into air at $i_2$. Straightforward triangle geometry locks two exact identities:

$$A = r_1 + r_2, \qquad \delta = (i_1 + i_2) - A$$

Here **$\delta$** is the total **angle of deviation** between the original incoming line and the final exiting ray.

## Minimum Deviation Condition

Plot deviation $\delta$ against entrance angle $i_1$: it forms a smooth U-shaped curve dipping to a single lowest valley called the **angle of minimum deviation ($\delta_m$)**. That valley occurs precisely when the ray glides **symmetrically** through the prism ($i_1 = i_2$ and $r_1 = r_2 = A/2$), parallel to the base in an isosceles prism:

$$n = \frac{\sin\!\left(\dfrac{A + \delta_m}{2}\right)}{\sin\!\left(\dfrac{A}{2}\right)}$$

Laboratory **spectrometers** measure $A$ and $\delta_m$ directly to determine the refractive index of unknown glass or liquids to four decimal places!

## Dispersion of White Light

Inside glass, refractive index varies subtly with wavelength (**Cauchy dispersion**): short-wavelength **violet** encounters a slightly higher $n_v$ than long-wavelength **red** ($n_r$). For a thin prism (small $A$ in degrees or radians), deviation simplifies to $\delta \approx (n - 1)A$, giving:

- **Angular dispersion** (fan spread between violet and red): $\theta = \delta_v - \delta_r = (n_v - n_r)A$.
- **Dispersive power** (material property independent of prism angle $A$!):

$$\omega = \frac{\delta_v - \delta_r}{\delta_y} = \frac{n_v - n_r}{n_y - 1}$$

*(Here $n_y$ denotes the mean yellow reference line.)*

## Real-Life Scientific Context

Glass **camera lenses** fight unwanted dispersion ("chromatic aberration" color fringes around bright edges) by cementing a crown-glass converging lens to a flint-glass diverging lens—an **achromatic doublet** chosen so their dispersive powers cancel while net focusing remains positive. Meanwhile, **Porro prisms** inside binoculars exploit total internal reflection at $45^\circ$ glass faces to fold a long optical path cleanly and flip the image upright!

## Worked Numerical Problems

### Worked Example 1: Refractive Index at Minimum Deviation

**Problem:** An equilateral glass prism ($A = 60^\circ$) produces a minimum deviation of $\delta_m = 30^\circ$ for a monochromatic laser beam. Find the glass refractive index $n$.

**Calculation:**

$$n = \frac{\sin\!\left(\dfrac{60^\circ + 30^\circ}{2}\right)}{\sin\!\left(\dfrac{60^\circ}{2}\right)} = \frac{\sin 45^\circ}{\sin 30^\circ} = \frac{0.7071}{0.5000} = 1.414$$

**Final Answer:** **$n = 1.414$** ($\sqrt{2}$).

### Worked Example 2: Thin Prism Deviation & Dispersion

**Problem:** A thin glass prism has apex angle $A = 8.0^\circ$, with refractive indices $n_v = 1.54$, $n_y = 1.52$, and $n_r = 1.50$. Calculate mean yellow deviation, angular dispersion $\theta$, and dispersive power $\omega$.

**Calculation:**

- Mean deviation: $\delta_y = (n_y - 1)A = (1.52 - 1)(8.0^\circ) = 4.16^\circ$.
- Angular dispersion: $\theta = (n_v - n_r)A = (1.54 - 1.50)(8.0^\circ) = 0.32^\circ$.
- Dispersive power: $\omega = \dfrac{n_v - n_r}{n_y - 1} = \dfrac{0.04}{0.52} \approx 0.0769$.

**Final Answer:** **$\delta_y = 4.16^\circ$**, **$\theta = 0.32^\circ$**, **$\omega = 0.0769$**.

## Common Mistakes & Checkpoints

- **Claiming prisms "create" color**: Glass does *not* dye white light—it simply **separates** wavelengths already traveling together inside the beam!
- **Saying red bends more than violet**: Violet has shorter wavelength, slower glass speed, larger $n$, and always suffers the **largest** deviation.`,
  },
  {
    code: "16.3",
    slug: "ep-16-3-thin-lenses-lens-maker-power",
    title: "Thin Lenses, Lens Maker's Formula, Lens Combinations & Power of a Lens",
    summary:
      "Locate real and virtual images, apply the lens maker's equation, combine thin lenses in contact, and measure focal power in diopters.",
    estimated_minutes: 21,
    real_life_example:
      "Optometrists prescribe eyeglass lenses directly in diopters (e.g., -2.5 D diverging lenses for myopia or +1.75 D converging reading glasses), matching the optical power needed to shift images crisply onto the retina.",
    formulas_markdown: String.raw`- **Cartesian Thin-Lens Equation** (light left $\to$ right; pole at center): $\dfrac{1}{v} - \dfrac{1}{u} = \dfrac{1}{f}$.
- **Linear Magnification**: $m = \dfrac{h_i}{h_o} = \dfrac{v}{u}$ ($m < 0$: inverted real image; $m > 0$: upright virtual image).
- **Lens Maker's Formula** (lens $n_g$ in medium $n_m$): $\dfrac{1}{f} = \left(\dfrac{n_g}{n_m} - 1\right)\left(\dfrac{1}{R_1} - \dfrac{1}{R_2}\right)$.
- **Optical Power**: $P = \dfrac{1}{f\text{ (m)}}$ (SI unit: **diopter, D** $= \text{m}^{-1}$).
- **Thin Lenses in Contact**: $\dfrac{1}{F} = \dfrac{1}{f_1} + \dfrac{1}{f_2}$, $\quad P = P_1 + P_2$.`,
    content_markdown: String.raw`## Why It Matters

From eyeglasses and smartphone cameras to theater projectors and solar concentrators, curved glass **thin lenses** sculpt rays into sharp images. Knowing just three equations lets you predict where an image forms, how large it stands, whether it can shine onto a screen, and how focal length changes if you dunk a lens underwater!

## Cartesian Sign Convention & Thin-Lens Equation

Place the origin $(0,0)$ at the lens optical center, with incoming light traveling **left to right**:

- Object in front (left): **$u < 0$**; real image behind (right): **$v > 0$**; virtual image in front (left): **$v < 0$**.
- Converging (convex) lens: **$f > 0$**; diverging (concave) lens: **$f < 0$**.
- Surface center of curvature on right: **$R > 0$**; on left: **$R < 0$**.

$$\frac{1}{v} - \frac{1}{u} = \frac{1}{f}, \qquad m = \frac{h_i}{h_o} = \frac{v}{u}$$

| Lens Type | Object Position | Image Nature | Magnification $m$ |
| :--- | :--- | :--- | :--- |
| **Convex ($f > 0$)** | Beyond $2F$ | Real, inverted, diminished | $-1 < m < 0$ |
| **Convex ($f > 0$)** | Between $F$ and $2F$ | Real, inverted, enlarged | $m < -1$ |
| **Convex ($f > 0$)** | Inside $F$ ($|u| < f$) | Virtual, upright, enlarged | $m > +1$ (magnifying glass) |
| **Concave ($f < 0$)** | Anywhere real | Virtual, upright, diminished | $0 < m < +1$ |

## Lens Maker's Formula & Optical Power

How sharply a lens bends rays depends on its glass refractive index relative to its surroundings ($n_g / n_m$) and both spherical face radii ($R_1, R_2$):

$$\frac{1}{f} = \left(\frac{n_g}{n_m} - 1\right)\left(\frac{1}{R_1} - \frac{1}{R_2}\right)$$

Notice what happens when you immerse a glass lens ($n_g = 1.5$) in water ($n_m = 1.33$): the factor $(n_g/n_m - 1)$ shrinks from $0.50$ to $0.128$, so its focal length **quadruples**! Optical **power $P = 1/f$** (with **$f$ in meters!**) measures bending strength in **diopters (D)**. Stacking thin lenses tightly in contact simply adds powers: $P = P_1 + P_2$.

## Real-Life Scientific Context

Because human eyes focus with a cornea-lens combination surrounded by air ($n=1$), opening your eyes underwater blurs vision dramatically—water matches the cornea's index closely and destroys refractive power until swim goggles trap a flat air pocket in front of your eyes!

## Worked Numerical Problems

### Worked Example 1: Convex Lens Image & Magnification

**Problem:** An object stands $30\text{ cm}$ in front of a convex lens ($f = +20\text{ cm}$). Locate the image and determine magnification.

**Calculation:**

$$\frac{1}{v} = \frac{1}{f} + \frac{1}{u} = \frac{1}{20} + \frac{1}{-30} = \frac{3 - 2}{60} = +\frac{1}{60}\text{ cm}^{-1} \implies v = +60\text{ cm}$$

$$m = \frac{v}{u} = \frac{+60}{-30} = -2.0$$

**Final Answer:** Real, inverted image **$60\text{ cm}$ behind** the lens, **$2.0\times$ enlarged**.

### Worked Example 2: Lens Maker's Formula & Power

**Problem:** A symmetric biconvex lens ($n = 1.50$) in air has surface radii $R_1 = +20\text{ cm}$ and $R_2 = -20\text{ cm}$. Find its focal length $f$ and power $P$.

**Calculation:**

$$\frac{1}{f} = (1.50 - 1)\left(\frac{1}{20} - \frac{1}{-20}\right) = (0.50)\left(\frac{2}{20}\right) = +\frac{1}{20}\text{ cm}^{-1} \implies f = +20\text{ cm}$$

$$P = \frac{1}{0.20\text{ m}} = +5.0\text{ D}$$

**Final Answer:** **$f = +20\text{ cm}$**, **$P = +5.0\text{ D}$**.

### Worked Example 3: Thin Lenses in Contact

**Problem:** A $+4.0\text{ D}$ convex lens touches a $-1.5\text{ D}$ concave lens. Find combined power and focal length.

**Calculation:**

$$P = P_1 + P_2 = +4.0 + (-1.5) = +2.5\text{ D}, \qquad F = \frac{1}{+2.5} = +0.40\text{ m} = +40\text{ cm}$$

**Final Answer:** Combined **$+2.5\text{ D}$**, converging **$F = +40\text{ cm}$**.

## Common Mistakes & Checkpoints

- **Computing power with $f$ in centimeters instead of meters**: $1/20 = 0.05$ is wrong; always convert $f = 0.20\text{ m}$ to get $+5.0\text{ D}$!
- **Giving both radii of a biconvex lens the same sign**: Front surface curves away to the right ($R_1 > 0$); back surface center lies to the left ($R_2 < 0$).`,
  },
  {
    code: "16.4",
    slug: "ep-16-4-optical-instruments-microscope-telescope",
    title: "Optical Instruments: Simple Microscope, Compound Microscope & Astronomical Telescope",
    summary:
      "Calculate angular magnification, tube length, and image orientation for magnifying glasses, microscopes, and refracting telescopes.",
    estimated_minutes: 22,
    real_life_example:
      "Biology labs inspect blood cells with multi-stage compound microscopes achieving 400x-1000x magnification, while backyard observatories pair wide long-focus objectives with short eyepieces to collect dim starlight cleanly.",
    formulas_markdown: String.raw`- **Near Point of Normal Eye**: $D = 25\text{ cm}$.
- **Simple Microscope (Magnifying Glass)**:
  - Near point (max): $M = 1 + \dfrac{D}{f}$; $\quad$ Relaxed eye ($\infty$): $M = \dfrac{D}{f}$.
- **Compound Microscope** (objective $f_o$, eyepiece $f_e$, tube length $L = v_o + |u_e|$):
  - Near point: $M = \dfrac{v_o}{u_o}\left(1 + \dfrac{D}{f_e}\right)$; $\quad$ Relaxed eye ($\infty$): $M = \dfrac{v_o}{u_o}\left(\dfrac{D}{f_e}\right)$.
- **Astronomical Refracting Telescope** (normal adjustment, image at $\infty$):
  - Angular magnification: $|M| = \dfrac{f_o}{f_e}$; $\quad$ Tube length: $L = f_o + f_e$.`,
    content_markdown: String.raw`## Why It Matters

An unaided human eye struggles to resolve fine details closer than roughly $D = 25\text{ cm}$ (the **near point**), and distant planets subtend fractions of an arc-minute. **Angular magnification** bridges that gap: optical instruments make an object fill a *wider visual angle* on your retina so tiny cells and distant craters snap dramatically into view.

## Simple Microscope (Magnifying Glass)

A single converging lens of short focal length $f$ holds an object inside its focus ($|u| < f$), producing an **upright, virtual, enlarged** image:

- **Focused at near point ($D = 25\text{ cm}$)**: maximum magnification **$M = 1 + \dfrac{D}{f}$** (slight eye strain).
- **Focused at infinity (relaxed eye, $|u| = f$)**: comfortable viewing **$M = \dfrac{D}{f}$**.

## Compound Microscope: Two Stages of Gain

To climb beyond ~$10\times$ without extreme distortion, stack two converging lenses along a tube:

1. **Objective ($f_o$, very short, small aperture)** sits just past the specimen ($|u_o| \gtrsim f_o$) and throws an enlarged **real, inverted** intermediate image at $v_o$ inside the tube.
2. **Eyepiece ($f_e$, slightly longer)** acts as a magnifying glass inspecting that intermediate image, yielding total magnification:

$$M = M_o \times M_e = \frac{v_o}{u_o}\left(1 + \frac{D}{f_e}\right) \quad\text{(near point)}$$

*(The negative sign from $u_o < 0$ confirms the final image is **inverted** relative to the specimen.)*

## Astronomical Refracting Telescope

Looking at stars effectively at infinity reverses the lens priorities:

| Feature | Compound Microscope | Astronomical Telescope |
| :--- | :--- | :--- |
| **Objective Lens** | Very short $f_o$, small diameter | **Long $f_o$, wide aperture** (gathers faint light!) |
| **Eyepiece Lens** | Short $f_e$ | Very short $f_e$ |
| **Normal Tube Length** | $L = v_o + |u_e|$ | **$L = f_o + f_e$** (normal adjustment, $\infty$) |
| **Angular Magnification** | $\dfrac{v_o}{u_o}\left(1 + \dfrac{D}{f_e}\right)$ | **$|M| = \dfrac{f_o}{f_e}$** (image inverted) |

## Real-Life Scientific Context

Because stars sit unimaginably far away, a telescope's **aperture diameter** matters even more than raw magnification: doubling objective diameter quadruples light-gathering area ($A \propto d^2$), revealing galaxies too dim to see at any zoom. Modern giant observatories replace heavy refracting glass lenses with curved segmented **mirrors** (reflecting telescopes) to eliminate sagging weight and chromatic color fringes entirely.

## Worked Numerical Problems

### Worked Example 1: Simple Magnifying Glass

**Problem:** A jeweler inspects a diamond using a convex lens of $f = 5.0\text{ cm}$ ($D = 25\text{ cm}$). Find angular magnification when viewed (a) at the near point, and (b) with a relaxed eye.

**Calculation:**

- (a) Near point: $M = 1 + \dfrac{25}{5.0} = 6.0\times$.
- (b) Relaxed eye: $M = \dfrac{25}{5.0} = 5.0\times$.

**Final Answer:** **(a) $6.0\times$**; **(b) $5.0\times$** (both upright and virtual).

### Worked Example 2: Compound Microscope Design

**Problem:** A microscope has objective $f_o = 1.0\text{ cm}$ and eyepiece $f_e = 5.0\text{ cm}$. A specimen sits at $u_o = -1.1\text{ cm}$, and the final virtual image forms at $D = 25\text{ cm}$ in front of the eyepiece. Find total magnification $M$ and lens separation $L$.

**Calculation:**

- Objective image: $\dfrac{1}{v_o} = \dfrac{1}{1.0} + \dfrac{1}{-1.1} = \dfrac{0.1}{1.1} \implies v_o = +11.0\text{ cm}$.
- $M_o = \dfrac{v_o}{u_o} = \dfrac{11.0}{-1.1} = -10$.
- $M_e = 1 + \dfrac{25}{5.0} = 6.0 \implies M = (-10)(6.0) = -60$ (magnitude **$60\times$**, inverted).
- Eyepiece object distance: $\dfrac{1}{u_e} = \dfrac{1}{-25} - \dfrac{1}{5.0} = -\dfrac{6}{25} \implies |u_e| = 4.17\text{ cm}$.
- Tube length: $L = v_o + |u_e| = 11.0 + 4.17 = 15.17\text{ cm}$.

**Final Answer:** **$M = -60$** (**$60\times$ inverted**), tube length **$L = 15.2\text{ cm}$**.

### Worked Example 3: Astronomical Telescope

**Problem:** A refracting telescope has objective $f_o = 100\text{ cm}$ and eyepiece $f_e = 4.0\text{ cm}$ set for normal adjustment (relaxed eye, final image at infinity). Find angular magnification and tube length.

**Calculation:**

$$|M| = \frac{f_o}{f_e} = \frac{100}{4.0} = 25\times, \qquad L = f_o + f_e = 100 + 4.0 = 104\text{ cm}$$

**Final Answer:** **$25\times$** (inverted), tube length **$104\text{ cm}$**.

## Common Mistakes & Checkpoints

- **Swapping $f_o$ and $f_e$**: In a microscope, the **objective** has the shorter focal length; in a telescope, the **objective** has the much longer focal length!
- **Adding $f_o + f_e$ for near-point viewing**: $L = f_o + f_e$ holds specifically for **normal adjustment** (final image at infinity).`,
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
  console.log("\n=== Elementary Physics Part 5 Verification Table ===");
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part5.mjs"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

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

  const modsRes = await supabase
    .from("modules")
    .select("id, module_number, title")
    .eq("course_id", courseId)
    .in("module_number", [14, 15, 16]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 14-16 for elementary-physics.");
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
      `Module M${ov.moduleNumber} overview updated (summary + lesson '${ov.overviewSlug}').`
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

  printVerificationTable(verificationRows);
  console.log("All 12 Elementary Physics sub-modules (14.1-16.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
