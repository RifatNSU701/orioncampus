import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Topic Library & Concept Prep Verification Seeder.
 *
 * - Upserts 21 searchable Physics Topic Cards into public.topics (linked to sector 'physics'
 *   and lesson overview slugs 'ep-m01-overview' .. 'ep-m21-overview').
 * - Validates all 40 Physics conceptual/problem-solving Q&As inside
 *   web/src/lib/interview-bank-physics.ts (since OrionCampus serves /interview-prep from TS banks;
 *   there is no interviews table in Supabase).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-topics-interviews.mjs
 *   cd web && node scripts/seed-physics-topics-interviews.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const SECTOR_SLUG = "physics";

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

const PHYSICS_TOPICS = [
  {
    slug: "phys-measurement-dimensional-analysis",
    title: "SI Units, Vernier Precision & Dimensional Analysis",
    summary: "Check equation validity with base dimensions (M, L, T), read Vernier/screw-gauge least counts, and separate systematic from random errors.",
    tags: ["physics", "measurement", "units", "errors"],
    read_count: 420,
    lesson_slug: "ep-m01-overview",
    content_markdown: String.raw`## Quick Summary

Reliable physics starts with standard **SI units** ($\text{m}, \text{kg}, \text{s}, \text{A}, \text{K}, \text{mol}, \text{cd}$), calibrated measuring tools, and honest uncertainty bounds. **Dimensional analysis** verifies that left- and right-hand terms share identical powers of mass, length, and time.

## Key Formulas & Constants

- **Vernier Least Count**: $\text{LC} = \dfrac{1\text{ MSD}}{n}$ (typically $0.01\text{ cm} = 0.1\text{ mm}$).
- **Screw Gauge Least Count**: $\text{LC} = \dfrac{\text{Pitch}}{\text{Circular divisions}}$ (typically $0.001\text{ cm}$).
- **Percentage Uncertainty** ($Q = A^p B^q / C^r$): $\dfrac{\Delta Q}{Q} = p\dfrac{\Delta A}{A} + q\dfrac{\Delta B}{B} + r\dfrac{\Delta C}{C}$.
- **Work / Energy Dimension**: $[M L^2 T^{-2}]$.

## Real-Life Application

CNC machining, aerospace turbine blades, and GPS atomic clocks depend on sub-millimeter and nanosecond calibration—where even tiny systematic zero errors compound across millions of cycles.`,
  },
  {
    slug: "phys-vectors-resolution-products",
    title: "Vectors, Parallelogram Law, Dot & Cross Products",
    summary: "Resolve 2D/3D vectors into components, solve boat-river crossing drift, and compute scalar dot products and vector cross products.",
    tags: ["physics", "vectors", "mechanics", "calculus"],
    read_count: 398,
    lesson_slug: "ep-m02-overview",
    content_markdown: String.raw`## Quick Summary

Physical quantities with both magnitude and direction—velocity, force, momentum, and magnetic field—combine geometrically via **parallelogram addition** and perpendicular component resolution rather than ordinary arithmetic.

## Key Formulas

- **Resultant Magnitude**: $R = \sqrt{A^2 + B^2 + 2AB\cos\theta}$.
- **Dot (Scalar) Product**: $\vec{A}\cdot\vec{B} = AB\cos\theta = A_x B_x + A_y B_y + A_z B_z$ (work $W = \vec{F}\cdot\vec{d}$).
- **Cross (Vector) Product**: $|\vec{A}\times\vec{B}| = AB\sin\theta$ (torque $\vec{\tau} = \vec{r}\times\vec{F}$).
- **River Crossing**: $t = \dfrac{W}{v_b\sin\theta}$, $\quad \text{drift} = (v_r + v_b\cos\theta)t$.

## Real-Life Application

Airline pilots apply vector wind-triangle resolution to point slightly into crosswinds so their ground track stays lined up directly onto the runway centerline.`,
  },
  {
    slug: "phys-kinematics-projectile-motion",
    title: "Kinematics, Projectile Motion & Circular Motion",
    summary: "Apply constant-acceleration equations, split 2D flight into horizontal and vertical components, and compute centripetal acceleration.",
    tags: ["physics", "dynamics", "projectile", "kinematics"],
    read_count: 412,
    lesson_slug: "ep-m03-overview",
    content_markdown: String.raw`## Quick Summary

Two-dimensional projectile flight decouples cleanly into uniform horizontal drift ($a_x = 0$) and vertical free fall ($a_y = -g$). Along curves, changing direction alone generates inward **centripetal acceleration**.

## Key Formulas & Constants

- **Kinematics**: $v = u + at$, $\quad s = ut + \tfrac{1}{2}at^2$, $\quad v^2 = u^2 + 2as$.
- **Projectile ($g = 9.81\text{ m/s}^2$)**: $T = \dfrac{2v_0\sin\theta}{g}$, $\quad H = \dfrac{v_0^2\sin^2\theta}{2g}$, $\quad R = \dfrac{v_0^2\sin(2\theta)}{g}$.
- **Uniform Circular Motion**: $v = \omega r$, $\quad a_c = \dfrac{v^2}{r} = \omega^2 r$.

## Real-Life Application

Firefighters aiming water hoses, sports analytics tracking cricket and football arcs, and centrifuge rotors all rely directly on projectile equations and centripetal acceleration.`,
  },
  {
    slug: "phys-newtonian-banking-rotation",
    title: "Newton's Laws, Impulse, Road Banking & Rotational Dynamics",
    summary: "Connect force, momentum conservation, collisions, ideal banked curves, torque, moment of inertia, and angular momentum.",
    tags: ["physics", "newton", "momentum", "rotation"],
    read_count: 389,
    lesson_slug: "ep-m04-overview",
    content_markdown: String.raw`## Quick Summary

Forces change momentum over time (**impulse**), while torques change **angular momentum** about an axis. In closed systems with zero external push or twist, both linear and angular momentum remain strictly conserved.

## Key Formulas

- **Force & Impulse**: $\vec{F}_{\text{net}} = m\vec{a} = \dfrac{d\vec{p}}{dt}$, $\quad \vec{J} = \vec{F}_{\text{avg}}\Delta t = \Delta\vec{p}$.
- **Ideal Banked Curve**: $\tan\theta = \dfrac{v^2}{rg}$.
- **Rotational Equivalents**: $\tau = I\alpha$, $\quad L = I\omega$, $\quad K_{\text{rot}} = \tfrac{1}{2}I\omega^2$.
- **Parallel Axis Theorem**: $I = I_{\text{cm}} + Md^2$.

## Real-Life Application

Car airbags stretch crash duration $\Delta t$ to slash peak force, banked velodromes guide fast cyclists without sideways skidding, and figure skaters spin faster by pulling arms inward (conserving $L = I\omega$).`,
  },
  {
    slug: "phys-work-energy-power-efficiency",
    title: "Work, Kinetic & Potential Energy, Power & Efficiency",
    summary: "Track mechanical energy conservation across gravity and springs, apply the work-energy theorem, and compute real pump power and efficiency.",
    tags: ["physics", "energy", "work", "power"],
    read_count: 374,
    lesson_slug: "ep-m05-overview",
    content_markdown: String.raw`## Quick Summary

Energy never vanishes—it shifts between motion (**kinetic energy $K$**), stored configuration (**potential energy $U$**), and heat when friction acts. **Power** tracks how quickly work transfers per second.

## Key Formulas

- **Work & Work-Energy**: $W = \vec{F}\cdot\vec{d}$, $\quad W_{\text{net}} = \Delta K = \tfrac{1}{2}mv_f^2 - \tfrac{1}{2}mv_i^2$.
- **Potential Energy**: $U_g = mgh$, $\quad U_s = \tfrac{1}{2}kx^2$.
- **Power & Efficiency**: $P = \dfrac{W}{t} = \vec{F}\cdot\vec{v}$, $\quad \eta = \dfrac{P_{\text{out}}}{P_{\text{in}}} \times 100\%$.

## Real-Life Application

Hydroelectric dams turn elevated reservoir potential energy $mgh$ directly into turbine motion and megawatts of electricity, while electric pumps lift water columns using center-of-mass lift height.`,
  },
  {
    slug: "phys-gravitation-orbits-escape",
    title: "Universal Gravitation, Kepler's Laws & Satellites",
    summary: "Calculate inverse-square gravity, altitude and depth changes in g, circular orbit speed, geostationary height, and escape velocity.",
    tags: ["physics", "gravitation", "satellites", "kepler"],
    read_count: 368,
    lesson_slug: "ep-m06-overview",
    content_markdown: String.raw`## Quick Summary

Every pair of masses pulls inward via Newton's inverse-square law, guiding falling apples, GPS satellites, and planetary ellipses around the Sun identically.

## Key Formulas & Constants

- **Universal Gravity**: $F = \dfrac{GMm}{r^2}$ ($G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$).
- **Variation of $g$**: Above surface $g' = g\!\left(\dfrac{R}{R+h}\right)^2$; inside Earth $g' = g\!\left(1 - \dfrac{d}{R}\right)$.
- **Kepler's Third Law**: $T^2 \propto a^3$.
- **Orbital & Escape Speed**: $v_o = \sqrt{\dfrac{GM}{r}}$, $\quad v_{\text{esc}} = \sqrt{\dfrac{2GM}{R}} \approx 11.2\text{ km/s}$ (Earth).

## Real-Life Application

Geostationary communication satellites hover over one equator longitude at ~$35{,}786\text{ km}$ altitude with a 24-hour orbital period matching Earth's spin.`,
  },
  {
    slug: "phys-elasticity-surface-tension-bernoulli",
    title: "Elasticity, Capillarity, Viscosity & Bernoulli's Principle",
    summary: "Quantify Young's modulus, liquid surface tension and capillary rise, Stokes' terminal speed, and streamline pressure-velocity trade-offs.",
    tags: ["physics", "matter", "fluids", "bernoulli"],
    read_count: 356,
    lesson_slug: "ep-m07-overview",
    content_markdown: String.raw`## Quick Summary

Solids resist stretching via atomic bond springs (**moduli of elasticity**), stationary liquids curve via **surface tension**, and flowing fluids obey **continuity** plus **Bernoulli's energy balance**.

## Key Formulas

- **Young's Modulus**: $Y = \dfrac{F/A}{\Delta L / L}$.
- **Capillary Rise**: $h = \dfrac{2T\cos\theta}{\rho g r}$ (water in glass: $T \approx 0.073\text{ N/m}$).
- **Stokes' Drag & Terminal Speed**: $F_d = 6\pi\eta r v$, $\quad v_t = \dfrac{2r^2(\rho_s - \rho_f)g}{9\eta}$.
- **Bernoulli Equation**: $P + \tfrac{1}{2}\rho v^2 + \rho g h = \text{const}$ (with $A_1 v_1 = A_2 v_2$).

## Real-Life Application

Suspension cables size steel thickness using Young's modulus, plant xylem wicks water upward through capillarity, and Venturi meters measure pipeline flow directly from pressure drops.`,
  },
  {
    slug: "phys-periodic-motion-shm",
    title: "Simple Harmonic Motion, Pendulums & Spring Oscillators",
    summary: "Analyze restoring-force oscillations, SHM differential equations, energy exchange, and periods of pendulums and springs.",
    tags: ["physics", "shm", "pendulum", "oscillations"],
    read_count: 364,
    lesson_slug: "ep-m08-overview",
    content_markdown: String.raw`## Quick Summary

Whenever restoring acceleration points directly opposite displacement ($a = -\omega^2 x$), a system executes smooth sinusoidal **Simple Harmonic Motion (SHM)**, swapping kinetic and potential energy cleanly every quarter cycle.

## Key Formulas

- **SHM Law**: $a = -\omega^2 x$, $\quad x(t) = A\cos(\omega t + \phi)$.
- **Max Speed & Acceleration**: $v_{\max} = \omega A$, $\quad a_{\max} = \omega^2 A$.
- **Total Energy**: $E = \tfrac{1}{2}m\omega^2 A^2 = K + U$.
- **Periods**: Simple pendulum $T = 2\pi\sqrt{\dfrac{L}{g}}$; spring-mass $T = 2\pi\sqrt{\dfrac{m}{k}}$.

## Real-Life Application

Car shock absorbers add controlled damping to SHM springs, quartz wristwatches vibrate stably at $32{,}768\text{ Hz}$, and pendulum clocks track tiny regional changes in local gravity $g$.`,
  },
  {
    slug: "phys-waves-standing-beats-harmonics",
    title: "Mechanical Waves, Standing Waves, Beats & Decibels",
    summary: "Relate wave speed, wavelength, and frequency; locate nodes and antinodes; calculate beat frequencies and acoustic sound levels.",
    tags: ["physics", "waves", "sound", "resonance"],
    read_count: 371,
    lesson_slug: "ep-m09-overview",
    content_markdown: String.raw`## Quick Summary

Waves propagate disturbance and energy without hauling matter long distances. Superposing reflected waves creates **standing waves**, while overlapping close pitches creates pulsing **acoustic beats**.

## Key Formulas

- **Wave Speed**: $v = f\lambda$; progressive wave $y(x,t) = A\sin(kx - \omega t)$.
- **Fixed String Harmonics**: $f_n = \dfrac{n}{2L}\sqrt{\dfrac{T}{\mu}}$ ($n = 1, 2, 3, \dots$).
- **Beat Frequency**: $f_{\text{beat}} = |f_1 - f_2|$.
- **Sound Intensity Level**: $\beta = 10\log_{10}\!\left(\dfrac{I}{I_0}\right)\text{ dB}$ ($I_0 = 10^{-12}\text{ W/m}^2$).

## Real-Life Application

Musicians tune strings by silencing acoustic beats, while concert halls and ultrasound imaging scanners carefully manage wave reflection, resonance, and decibel intensity.`,
  },
  {
    slug: "phys-ideal-gas-kinetic-theory-humidity",
    title: "Ideal Gas Equation, Kinetic Theory & Humidity",
    summary: "Connect macroscopic pressure and temperature in Kelvin to microscopic RMS molecular speeds, degrees of freedom, and dew point.",
    tags: ["physics", "gas", "kinetic-theory", "humidity"],
    read_count: 342,
    lesson_slug: "ep-m10-overview",
    content_markdown: String.raw`## Quick Summary

Gas pressure arises from trillions of elastic molecular impacts per second against container walls. Kelvin temperature directly measures average molecular translational kinetic energy.

## Key Formulas & Constants

- **Ideal Gas Law**: $PV = nRT$ ($R = 8.314\text{ J/(mol}\cdot\text{K)}$).
- **Kinetic Pressure & RMS Speed**: $P = \tfrac{1}{3}\rho v_{\text{rms}}^2$, $\quad v_{\text{rms}} = \sqrt{\dfrac{3RT}{M}}$.
- **Equipartition**: $\langle K\rangle = \tfrac{f}{2}k_B T$ ($f=3$ monatomic, $f=5$ diatomic; $k_B = 1.381 \times 10^{-23}\text{ J/K}$).
- **Relative Humidity**: $\text{RH} = \dfrac{e_{\text{actual}}}{e_{\text{sat}}(T)} \times 100\%$.

## Real-Life Application

Tire pressure warnings trigger on cold mornings via $P \propto T$, and meteorologists forecast fog and morning dew whenever cooling air hits its 100% RH dew point.`,
  },
  {
    slug: "phys-thermodynamics-carnot-entropy",
    title: "Thermodynamics, Carnot Efficiency & Entropy",
    summary: "Compare isothermal, adiabatic, isobaric, and isochoric paths using the First Law, Carnot ceiling efficiency, COP, and entropy.",
    tags: ["physics", "thermodynamics", "carnot", "entropy"],
    read_count: 405,
    lesson_slug: "ep-m11-overview",
    content_markdown: String.raw`## Quick Summary

The **First Law** tracks energy conservation ($Q = \Delta U + W$), while the **Second Law** sets the directional arrow of heat flow and caps every engine's maximum efficiency below $100\%$.

## Key Formulas

- **First Law & Mayer's Relation**: $Q = \Delta U + W$, $\quad C_p - C_v = R$, $\quad \gamma = C_p / C_v$.
- **Adiabatic Law**: $PV^\gamma = \text{const}$, $\quad TV^{\gamma-1} = \text{const}$.
- **Carnot Efficiency & Cooling COP**: $\eta = 1 - \dfrac{T_C}{T_H}$ (Kelvin!), $\quad \text{COP} = \dfrac{T_C}{T_H - T_C}$.
- **Entropy Change**: $\Delta S = \int \dfrac{dQ_{\text{rev}}}{T}$.

## Real-Life Application

Diesel engines ignite fuel without spark plugs via rapid adiabatic compression heating, while thermal power plants and refrigerators benchmark performance directly against Carnot limits.`,
  },
  {
    slug: "phys-electrostatics-gauss-capacitors",
    title: "Coulomb's Law, Gauss's Law, Potential & Capacitors",
    summary: "Compute point-charge forces, symmetric Gauss fields, electric potential energy, parallel-plate capacitance, and dielectric energy storage.",
    tags: ["physics", "electrostatics", "gauss", "capacitors"],
    read_count: 382,
    lesson_slug: "ep-m12-overview",
    content_markdown: String.raw`## Quick Summary

Static electric charges sculpt surrounding **fields ($\vec{E}$)** and **scalar potentials ($V$)**. Separating opposite charges across insulating dielectrics packs field energy neatly inside **capacitors**.

## Key Formulas & Constants

- **Coulomb's Law**: $F = \dfrac{1}{4\pi\varepsilon_0}\dfrac{|q_1 q_2|}{r^2}$ ($\varepsilon_0 = 8.854 \times 10^{-12}\text{ F/m}$, $k = 8.99 \times 10^9$).
- **Gauss's Law**: $\oint \vec{E}\cdot d\vec{A} = \dfrac{Q_{\text{enc}}}{\varepsilon_0}$.
- **Potential**: $V = \dfrac{kq}{r}$, $\quad E = -\dfrac{dV}{dx}$, $\quad 1\text{ eV} = 1.602 \times 10^{-19}\text{ J}$.
- **Capacitors**: $C = \dfrac{K\varepsilon_0 A}{d}$, $\quad U = \tfrac{1}{2}CV^2 = \dfrac{Q^2}{2C}$.

## Real-Life Application

Camera flashes, cardiac defibrillators, capacitive smartphone touchscreens, and laser printers operate directly on controlled electrostatic fields and rapid capacitor discharge.`,
  },
  {
    slug: "phys-current-electricity-kirchhoff-bridges",
    title: "Ohm's Law, Shunts, Joule Heating & Kirchhoff Bridges",
    summary: "Analyze series/parallel networks, ammeter/voltmeter conversions, battery internal resistance, Kirchhoff loop rules, and Wheatstone balance.",
    tags: ["physics", "circuits", "kirchhoff", "wheatstone"],
    read_count: 396,
    lesson_slug: "ep-m13-overview",
    content_markdown: String.raw`## Quick Summary

Steady current obeys **Ohm's law** inside linear metals, converts energy into heat ($I^2 R$), and resolves cleanly across complex multi-battery networks via **Kirchhoff's junction and loop rules**.

## Key Formulas

- **Current & Ohm**: $I = n e A v_d$, $\quad V = IR$, $\quad R = \rho\dfrac{L}{A}$.
- **Meter Conversions**: Shunt $S = \dfrac{I_g R_g}{I - I_g}$; Multiplier $R_s = \dfrac{V}{I_g} - R_g$.
- **Real Battery & Heating**: $V = \mathcal{E} - Ir$, $\quad P = VI = I^2 R = \dfrac{V^2}{R}$.
- **Balanced Bridge**: $\dfrac{P}{Q} = \dfrac{R}{S}$; Potentiometer $\dfrac{\mathcal{E}_1}{\mathcal{E}_2} = \dfrac{l_1}{l_2}$.

## Real-Life Application

Digital weigh scales embed microscopic strain gauges inside Wheatstone bridges, while fuses trip cleanly whenever short-circuit $I^2 R$ heating exceeds safe wire limits.`,
  },
  {
    slug: "phys-magnetism-lorentz-ampere-materials",
    title: "Lorentz Force, Ampere's Law, Solenoids & Magnetism",
    summary: "Determine magnetic forces, cyclotron radii, Hall voltages, solenoid fields, Earth's dip angle, and ferromagnetic hysteresis.",
    tags: ["physics", "magnetism", "lorentz", "solenoid"],
    read_count: 377,
    lesson_slug: "ep-m14-overview",
    content_markdown: String.raw`## Quick Summary

Moving electric charges create magnetic fields (**Biot-Savart / Ampere**) and experience perpendicular steering forces (**Lorentz force**), bending paths without doing work.

## Key Formulas & Constants

- **Lorentz & Wire Force**: $\vec{F} = q(\vec{E} + \vec{v}\times\vec{B})$, $\quad F = ILB\sin\theta$.
- **Cyclotron & Hall**: $r = \dfrac{mv}{qB}$, $\quad V_H = \dfrac{IB}{net}$.
- **Field Sources** ($\mu_0 = 4\pi \times 10^{-7}\text{ T}\cdot\text{m/A}$): Wire $\dfrac{\mu_0 I}{2\pi r}$; Solenoid $\mu_0 n I$.
- **Earth & Matter**: $B_H = B\cos\delta$, $\quad B_V = B\sin\delta$, $\quad \mu_r = 1 + \chi_m$.

## Real-Life Application

Superconducting MRI solenoids image soft tissue safely, Hall-effect chips monitor wheel speeds and compass headings, and Earth's magnetosphere deflects solar wind particles.`,
  },
  {
    slug: "phys-electromagnetic-induction-ac-rlc",
    title: "Faraday's Law, Transformers, Transmission & RLC AC",
    summary: "Compute induced EMF, inductor energy, step-up/step-down turns ratios, RMS values, impedance, power factor, and series resonance.",
    tags: ["physics", "induction", "transformers", "ac-circuits"],
    read_count: 418,
    lesson_slug: "ep-m15-overview",
    content_markdown: String.raw`## Quick Summary

Whenever magnetic flux threading a loop changes, **Faraday's and Lenz's laws** generate an opposing EMF—powering electric generators, high-efficiency grid transformers, and radio resonance tuners.

## Key Formulas

- **Induction**: $\mathcal{E} = -N\dfrac{d\Phi_B}{dt}$, $\quad \mathcal{E} = -L\dfrac{dI}{dt}$, $\quad U = \tfrac{1}{2}LI^2$.
- **Transformer & Line Loss**: $\dfrac{V_s}{V_p} = \dfrac{N_s}{N_p}$, $\quad P_{\text{loss}} = I^2 R = \dfrac{P^2 R}{V^2}$.
- **AC & Series RLC**: $I_{\text{rms}} = \dfrac{I_0}{\sqrt{2}}$, $\quad Z = \sqrt{R^2 + (X_L - X_C)^2}$, $\quad P = V_{\text{rms}} I_{\text{rms}}\cos\phi$.
- **Resonance**: $f_0 = \dfrac{1}{2\pi\sqrt{LC}}$.

## Real-Life Application

Step-up transformers lift grid power past 132–400 kV to cut line heating losses by over 99%, while bullet trains use smooth magnetic eddy-current brakes.`,
  },
  {
    slug: "phys-geometrical-optics-lenses-instruments",
    title: "Snell's Law, TIR, Prisms, Thin Lenses & Microscopes",
    summary: "Trace refracted rays, compute critical angles and prism dispersion, apply the lens maker's formula, and size microscopes and telescopes.",
    tags: ["physics", "optics", "lenses", "prisms"],
    read_count: 391,
    lesson_slug: "ep-m16-overview",
    content_markdown: String.raw`## Quick Summary

Ray optics tracks light smoothly across optical interfaces using **Snell's law**, guiding laser pulses down glass fibers via **total internal reflection** and shaping sharp images with lenses.

## Key Formulas

- **Snell & Critical Angle**: $n_1\sin\theta_1 = n_2\sin\theta_2$, $\quad \sin\theta_c = \dfrac{n_2}{n_1}$.
- **Prism Min Deviation**: $n = \dfrac{\sin((A+\delta_m)/2)}{\sin(A/2)}$.
- **Thin Lens & Lens Maker**: $\dfrac{1}{v} - \dfrac{1}{u} = \dfrac{1}{f} = \left(\dfrac{n_g}{n_m}-1\right)\left(\dfrac{1}{R_1}-\dfrac{1}{R_2}\right)$, $\quad P = \dfrac{1}{f\text{ (m)}}$.
- **Instruments**: Magnifier $M = 1 + \dfrac{D}{f}$; Telescope $|M| = \dfrac{f_o}{f_e}$ ($L = f_o + f_e$).

## Real-Life Application

Undersea fiber-optic backbones carry global internet traffic via TIR, corrective eyeglasses prescribe diopters accurately, and compound microscopes reveal cellular structure.`,
  },
  {
    slug: "phys-physical-optics-interference-diffraction",
    title: "Interference, Diffraction Gratings & Polarization",
    summary: "Calculate double-slit fringe spacing, single-slit minima, grating spectral angles, Brewster angles, and Malus's law intensity.",
    tags: ["physics", "wave-optics", "interference", "polarization"],
    read_count: 354,
    lesson_slug: "ep-m17-overview",
    content_markdown: String.raw`## Quick Summary

At micrometer apertures, light's **transverse electromagnetic wave** identity produces zebra interference bands, razor-sharp grating spectra, and glare-filtering polarization states.

## Key Formulas

- **Double-Slit Fringe Width**: $\beta = \dfrac{\lambda D}{d}$ (bright: $\Delta x = n\lambda$).
- **Single-Slit Minima / Grating Maxima**: $a\sin\theta = n\lambda$ (dark) vs $d\sin\theta = n\lambda$ (bright).
- **Polarization**: $I_1 = \dfrac{I_0}{2}$, $\quad I = I_1\cos^2\theta$ (Malus), $\quad \tan\theta_p = \dfrac{n_2}{n_1}$ (Brewster).

## Real-Life Application

Quarter-wave anti-reflective coatings erase lens glare by destructive interference, while polarized sunglasses and LCD screens control light orientation cleanly.`,
  },
  {
    slug: "phys-modern-relativity-photoelectric-debroglie",
    title: "Special Relativity, Photoelectric Effect & Matter Waves",
    summary: "Apply Lorentz time dilation, E = mc^2, Einstein's photoelectric equation, Compton shifts, de Broglie wavelengths, and uncertainty.",
    tags: ["physics", "modern-physics", "relativity", "quantum"],
    read_count: 429,
    lesson_slug: "ep-m18-overview",
    content_markdown: String.raw`## Quick Summary

Near light speed, space and time mix through the **Lorentz factor $\gamma$**. At atomic scales, light acts as quantized **photons ($E = hf$)** while electrons exhibit **de Broglie matter waves**.

## Key Formulas & Constants

- **Relativity**: $\gamma = \dfrac{1}{\sqrt{1-v^2/c^2}}$, $\quad \Delta t = \gamma\Delta t_0$, $\quad L = \dfrac{L_0}{\gamma}$, $\quad E = \gamma m_0 c^2$.
- **Photons** ($h = 6.626\times 10^{-34}\text{ J}\cdot\text{s}$): $E = hf = \dfrac{hc}{\lambda}$, $\quad K_{\max} = hf - \phi_0 = eV_s$.
- **Duality & Uncertainty**: $\lambda = \dfrac{h}{p}$, $\quad \Delta x\,\Delta p \ge \dfrac{h}{4\pi}$.

## Real-Life Application

GPS satellites adjust atomic clocks continuously for relativistic time dilation, solar panels convert photons directly to current, and electron microscopes image viruses far below visible-light limits.`,
  },
  {
    slug: "phys-atomic-bohr-nuclear-decay-fission",
    title: "Bohr Atom, Spectral Series, Half-Life & Nuclear Energy",
    summary: "Predict hydrogen emission lines via Rydberg, compute binding energy from mass defect, and balance fission, fusion, and exponential decay.",
    tags: ["physics", "atomic", "nuclear", "radioactivity"],
    read_count: 386,
    lesson_slug: "ep-m19-overview",
    content_markdown: String.raw`## Quick Summary

Electrons occupy discrete atomic rungs emitting unique spectral barcodes when dropping downward. Deep inside, strong nuclear binding locks nucleons tightly—releasing **MeV-scale energy** during fission, fusion, and decay.

## Key Formulas & Constants

- **Bohr Hydrogen**: $r_n = 0.529\,n^2\text{ \AA}$, $\quad E_n = -\dfrac{13.6\text{ eV}}{n^2}$.
- **Rydberg** ($R_H = 1.097\times 10^7\text{ m}^{-1}$): $\dfrac{1}{\lambda} = R_H\!\left(\dfrac{1}{n_1^2} - \dfrac{1}{n_2^2}\right)$.
- **Mass-Energy**: $1\text{ u} \equiv 931.5\text{ MeV}/c^2$, $\quad Q = \Delta m \times 931.5\text{ MeV}$.
- **Decay Law**: $N(t) = N_0 e^{-\lambda t}$, $\quad T_{1/2} = \dfrac{\ln 2}{\lambda}$.

## Real-Life Application

Carbon-14 dating measures ancient relics, technetium-99m tracers diagnose organ flow safely, nuclear stations run moderated U-235 fission, and the Sun shines via core hydrogen fusion.`,
  },
  {
    slug: "phys-semiconductors-diodes-transistors-logic",
    title: "Semiconductors, Diodes, Transistors & Logic Gates",
    summary: "Contrast band gaps and doping, trace bridge rectification, calculate BJT alpha/beta gain, and convert binary/hex with Boolean gates.",
    tags: ["physics", "electronics", "semiconductors", "logic-gates"],
    read_count: 401,
    lesson_slug: "ep-m20-overview",
    content_markdown: String.raw`## Quick Summary

Doped silicon crystals turn narrow **band gaps (~1.12 eV)** into controllable one-way **p-n diodes**, signal-amplifying **BJT transistors**, and noise-proof binary **digital logic gates**.

## Key Formulas

- **Mass-Action Law**: $n\cdot p = n_i^2$; Silicon cutoff $\lambda_{\max} = \dfrac{hc}{E_g} \approx 1108\text{ nm}$.
- **Rectifiers**: Half-wave $V_{\text{dc}} = \dfrac{V_m}{\pi}$; Full-wave bridge $V_{\text{dc}} = \dfrac{2V_m}{\pi}$.
- **BJT Gain**: $I_E = I_B + I_C$, $\quad \alpha = \dfrac{I_C}{I_E}$, $\quad \beta = \dfrac{I_C}{I_B} = \dfrac{\alpha}{1-\alpha}$.
- **De Morgan**: $\overline{A\cdot B} = \overline{A}+\overline{B}$, $\quad \overline{A+B} = \overline{A}\cdot\overline{B}$.

## Real-Life Application

Laptop chargers rely on full-wave bridge rectifiers, audio amps boost microphone signals via BJTs, and modern CPUs pack billions of universal-gate switches onto silicon wafers.`,
  },
  {
    slug: "phys-astrophysics-parallax-hubble-cosmology",
    title: "Astronomical Scales, Black Holes, Hubble Law & Cosmology",
    summary: "Use AU, light-years, and parsecs; calculate Schwarzschild radii; connect redshift to Hubble expansion; and review CMB, dark matter, and dark energy.",
    tags: ["physics", "astrophysics", "cosmology", "galaxies"],
    read_count: 369,
    lesson_slug: "ep-m21-overview",
    content_markdown: String.raw`## Quick Summary

Astrophysics applies mechanics, optics, relativity, and nuclear fusion to cosmic scales—mapping distances with parallax, following stellar remnants by mass, and tracing our expanding universe back to the **Big Bang**.

## Key Formulas & Constants

- **Distance Units**: $1\text{ pc} = 3.262\text{ ly} = 3.086\times 10^{16}\text{ m}$; Parallax $d\text{ (pc)} = \dfrac{1}{p\text{ (arcsec)}}$.
- **Compact Objects**: Chandrasekhar $1.4\,M_\odot$; Schwarzschild $R_s = \dfrac{2GM}{c^2}$.
- **Hubble's Law**: $v = H_0 d$ ($H_0 \approx 70\text{ km s}^{-1}\text{ Mpc}^{-1}$), $\quad z \approx \dfrac{v}{c}$.
- **CMB Peak**: $T = 2.725\text{ K}$, $\quad \lambda_{\max} = \dfrac{b}{T} \approx 1.06\text{ mm}$.

## Real-Life Application

Space telescopes (James Webb, Chandra) and global radio arrays (Event Horizon Telescope) reveal exoplanet atmospheres, black-hole shadows, and ancient galactic seeds encoded inside the microwave background.`,
  },
];

function validateAll() {
  for (const topic of PHYSICS_TOPICS) {
    assertCleanText(`Topic ${topic.slug} title`, topic.title);
    assertCleanText(`Topic ${topic.slug} summary`, topic.summary);
    assertCleanText(`Topic ${topic.slug} markdown`, topic.content_markdown);
    for (const tag of topic.tags) {
      assertCleanText(`Topic ${topic.slug} tag`, tag);
    }
  }

  // Validate TS interview bank file contents directly without needing tsx/build step.
  const bankPath = path.resolve(process.cwd(), "src/lib/interview-bank-physics.ts");
  if (!fs.existsSync(bankPath)) {
    throw new Error(`Missing interview bank file: ${bankPath}`);
  }
  const bankSrc = fs.readFileSync(bankPath, "utf8");
  assertCleanText("interview-bank-physics.ts", bankSrc);

  const mwCount = (bankSrc.match(/id:\s*"phy-mw-\d+"/g) || []).length;
  const teCount = (bankSrc.match(/id:\s*"phy-te-\d+"/g) || []).length;
  const omCount = (bankSrc.match(/id:\s*"phy-om-\d+"/g) || []).length;
  const totalQ = mwCount + teCount + omCount;

  if (PHYSICS_TOPICS.length !== 21) {
    throw new Error(`Expected 21 Physics topics, found ${PHYSICS_TOPICS.length}.`);
  }
  if (mwCount !== 14 || teCount !== 14 || omCount !== 12 || totalQ !== 40) {
    throw new Error(
      `Expected 40 Q&As (14/14/12), found ${totalQ} (${mwCount}/${teCount}/${omCount}).`
    );
  }

  return { mwCount, teCount, omCount, totalQ };
}

async function main() {
  loadEnvLocal();
  const qaCounts = validateAll();

  console.log("=== Physics Topics & Concept Prep Validation ===");
  console.log(`Topics validated: ${PHYSICS_TOPICS.length} / 21`);
  console.log(
    `Q&As validated (src/lib/interview-bank-physics.ts): ${qaCounts.totalQ} / 40 ` +
      `(Mechanics & Waves: ${qaCounts.mwCount}, Thermo & EM: ${qaCounts.teCount}, Optics/Modern/Electronics: ${qaCounts.omCount})`
  );
  console.log("Guardrails passed: 0 emojis, 0 forbidden terms.\n");

  if (DRY_RUN) {
    for (const t of PHYSICS_TOPICS) {
      console.log(`DRY_OK | ${t.slug.padEnd(46)} | ${t.title}`);
    }
    console.log("\nDry-run complete. No DB writes performed.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local (or environment)."
    );
    console.error(
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-topics-interviews.mjs"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: sectorRow, error: sectorErr } = await supabase
    .from("sectors")
    .select("id, slug, title")
    .eq("slug", SECTOR_SLUG)
    .maybeSingle();

  if (sectorErr || !sectorRow) {
    throw new Error(
      `Sector '${SECTOR_SLUG}' not found. Run supabase/migrations/021_elementary_physics_schema_and_skeleton.sql first.`
    );
  }

  const lessonSlugs = PHYSICS_TOPICS.map((t) => t.lesson_slug);
  const { data: lessonRows } = await supabase
    .from("lessons")
    .select("id, slug")
    .in("slug", lessonSlugs);
  const lessonIdBySlug = new Map((lessonRows || []).map((l) => [l.slug, l.id]));

  for (const topic of PHYSICS_TOPICS) {
    const { error } = await supabase.from("topics").upsert(
      {
        sector_id: sectorRow.id,
        slug: topic.slug,
        title: topic.title,
        summary: topic.summary,
        content_markdown: topic.content_markdown,
        tags: topic.tags,
        read_count: topic.read_count,
        related_lesson_id: lessonIdBySlug.get(topic.lesson_slug) ?? null,
      },
      { onConflict: "slug" }
    );
    if (error) {
      throw new Error(`Failed upserting topic ${topic.slug}: ${error.message}`);
    }
    console.log(`OK | ${topic.slug.padEnd(46)} | ${topic.title}`);
  }

  const { count, error: countErr } = await supabase
    .from("topics")
    .select("id", { count: "exact", head: true })
    .eq("sector_id", sectorRow.id);

  if (countErr) {
    throw new Error(`Failed verifying topic count: ${countErr.message}`);
  }

  console.log(`\nLive Supabase verification: ${count ?? 0} Physics topics in public.topics.`);
  console.log(
    `Interview/Concept Prep Bank: ${qaCounts.totalQ} Q&As active in web/src/lib/interview-bank-physics.ts (served at /interview-prep).`
  );
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
