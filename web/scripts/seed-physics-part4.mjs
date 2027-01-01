import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 4 Content Seeder (Phase 2, Modules 11-13, Sub-Modules 11.1-13.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part4.mjs
 *   cd web && node scripts/seed-physics-part4.mjs --dry-run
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
// Module Chapter Overviews (M11 - M13)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 11,
    overviewSlug: "ep-m11-overview",
    title: "Thermodynamics",
    summary:
      "Connect thermal equilibrium, internal energy, thermodynamic processes, Carnot efficiency, refrigerators, and entropy across four lessons (11.1-11.4).",
    content_markdown: String.raw`## Chapter Overview: Thermodynamics

Thermodynamics governs how heat becomes useful motion, why no engine reaches $100\%$ efficiency, and why time appears to point forward from hot coffee cooling to ice melting. It sets firm physical limits on every car engine, power station, air conditioner, and biological cell.

### How the Four Sub-Modules Connect

1. **11.1 Thermal Equilibrium, Zeroth Law, Thermometry & Temperature Scales** defines temperature rigorously and calibrates Celsius, Fahrenheit, Kelvin, and custom thermometers.
2. **11.2 First Law of Thermodynamics, Internal Energy & Specific Heats** extends energy conservation to heat and expansion work ($Q = \Delta U + W$), connecting $C_p$ and $C_v$.
3. **11.3 Thermodynamic Processes: Isothermal, Adiabatic, Isobaric & Isochoric** compares work, heat, and $P\text{-}V$ curves across constant-temperature, thermally insulated, constant-pressure, and constant-volume steps.
4. **11.4 Second Law of Thermodynamics, Carnot Cycle, Heat Engines, Refrigerators & Entropy** explains directional heat flow, peak Carnot efficiency, cooling coefficients of performance, and entropy growth.

### Study Strategy

Lock down the **sign convention** first: heat *entering* a gas is $+Q$; work *done by* an expanding gas is $+W$; internal energy *rising* ($\Delta T > 0$) is $+\Delta U$.`,
    key_takeaways: [
      "The Zeroth Law makes reliable thermometers possible through thermal equilibrium.",
      "The First Law Q = delta(U) + W tracks conservation of energy including heat transfer.",
      "Adiabatic curves are steeper than isothermal curves on a P-V diagram by factor gamma.",
      "Carnot efficiency eta = 1 - T_C / T_H sets the strict upper bound for every heat engine operating in Kelvin.",
    ],
  },
  {
    moduleNumber: 12,
    overviewSlug: "ep-m12-overview",
    title: "Static Electricity",
    summary:
      "Analyze electric charge quantization, Coulomb force, electric fields, Gauss law, potential, and capacitors across four lessons (12.1-12.4).",
    content_markdown: String.raw`## Chapter Overview: Static Electricity

Electrostatics studies charges sitting at rest—yet its reach extends far beyond static shocks on winter doorknobs. Lightning bolts, laser printers, touchscreens, defibrillators, and microscopic transistor gates all operate directly on Coulomb's law, electric fields, and stored capacitor energy.

### How the Four Sub-Modules Connect

1. **12.1 Electric Charge, Quantization, Induction & Coulomb's Law** introduces discrete electron charge, contactless induction, and inverse-square forces modulated by dielectric media.
2. **12.2 Electric Field Intensity, Field Lines, Electric Dipole & Gauss's Law** translates pairwise pushes into surrounding fields and uses Gauss's law to simplify symmetric charge geometries.
3. **12.3 Electric Potential, Potential Difference, Equipotential Surfaces & Electron-Volt** maps scalar energy per charge and connects field strength straight to voltage drop per meter.
4. **12.4 Capacitors, Parallel-Plate Capacitance, Dielectrics, Combinations & Stored Energy** stores electric energy inside insulating gaps for camera flashes, medical defibrillators, and power filters.

### Study Strategy

Notice how closely electrostatics mirrors gravitation: $F \propto 1/r^2$, $E = -\nabla V$, and superposition work identically—except charge comes in **both positive and negative** signs, allowing both attraction and repulsion.`,
    key_takeaways: [
      "Electric charge is quantized in integer multiples of e = 1.60e-19 C and conserved in isolated systems.",
      "Gauss's law relates net outward electric flux through any closed surface to enclosed charge divided by epsilon_0.",
      "Electric field lines run perpendicular to equipotential surfaces, pointing from higher to lower potential.",
      "Capacitors wired in parallel add directly, whereas capacitors in series combine reciprocally.",
    ],
  },
  {
    moduleNumber: 13,
    overviewSlug: "ep-m13-overview",
    title: "Current Electricity",
    summary:
      "Apply Ohm law, drift velocity, resistor networks, shunts, EMF, Joule heating, Kirchhoff laws, and bridge circuits (13.1-13.4).",
    content_markdown: String.raw`## Chapter Overview: Current Electricity

Once static potential differences push charges through conducting paths, energy flows on demand—powering home lighting, electric kettles, precision sensor bridges, and computing processors.

### How the Four Sub-Modules Connect

1. **13.1 Electric Current, Drift Velocity, Ohm's Law, Resistance & Temperature Dependence** ties macroscopic amperes to slow electron drift and explains why hot metallic filaments resist current more strongly.
2. **13.2 Series & Parallel Resistor Networks, Shunt, Ammeter & Voltmeter Conversion** reduces complex resistor grids and converts sensitive galvanometers into wide-range ammeters and voltmeters.
3. **13.3 EMF, Internal Resistance, Grouping of Cells & Joule's Law of Heating** distinguishes ideal cell EMF from real terminal voltage and sizes power dissipation in wires and heaters.
4. **13.4 Kirchhoff's Laws, Wheatstone Bridge, Meter Bridge & Potentiometer** solves multi-loop circuits systematically and measures unknown resistances and EMFs accurately at zero bridge current.

### Study Strategy

Remember the dual symmetry between resistors and capacitors: resistors **add in series**, while capacitors **add in parallel**. Always mark assumed loop directions clearly before applying Kirchhoff's voltage law.`,
    key_takeaways: [
      "Electron drift velocity is sub-millimeter per second, yet electric field signals travel near light speed.",
      "Convert a galvanometer into an ammeter with a low parallel shunt, and into a voltmeter with a high series multiplier.",
      "Terminal voltage drops below EMF by Ir whenever a real battery supplies current.",
      "Null-balance instruments like Wheatstone bridges and potentiometers eliminate loading error.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Complete Sub-Modules (11.1 through 13.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  // =========================================================================
  // MODULE 11: Thermodynamics
  // =========================================================================
  {
    code: "11.1",
    slug: "ep-11-1-thermal-equilibrium-zeroth-law-thermometry",
    title: "Thermal Equilibrium, Zeroth Law, Thermometry & Temperature Scales",
    summary:
      "Define temperature through the Zeroth Law, convert between Celsius, Fahrenheit, and Kelvin scales, and compare thermometric properties.",
    estimated_minutes: 22,
    real_life_example:
      "Digital hospital ear thermometers, industrial infrared pyrometers, and platinum resistance sensors all rely on the Zeroth Law—reading a stable physical property (voltage, resistance, or emitted radiation) only after reaching thermal balance with the target.",
    formulas_markdown: String.raw`- **Universal Linear Thermometer Ratio**: $\dfrac{X - X_{\text{ice}}}{X_{\text{steam}} - X_{\text{ice}}} = \dfrac{C}{100} = \dfrac{F - 32}{180} = \dfrac{K - 273.15}{100}$.
- **Quick Conversions**: $T_F = \dfrac{9}{5}T_C + 32$, $\quad T_K = T_C + 273.15$ (often $+273$ in quick checks).
- **Temperature Intervals**: $\Delta T_K = \Delta T_C$, $\quad \Delta T_F = \dfrac{9}{5}\Delta T_C$.
- **Triple Point of Water**: $273.16\text{ K}$ ($0.01^\circ\text{C}$).`,
    content_markdown: String.raw`## Why It Matters

Touch a metal doorknob and a wooden door in the same air-conditioned room: the metal feels noticeably colder even though both share the exact same **temperature**. Human touch measures *heat flow rate*, not temperature! Physics needs an objective definition of temperature—and reliable thermometers calibrated across fixed reference points.

## Thermal Equilibrium and the Zeroth Law

Place a hot cup beside a cool spoon until all net heat flow stops: the two reach **thermal equilibrium**. The **Zeroth Law of Thermodynamics** states:

> If system A is in thermal equilibrium with system C, and system B is also in thermal equilibrium with system C, then A and B are in thermal equilibrium with each other.

System C plays the role of a **thermometer**! It guarantees that temperature is a universal, transitive property allowing two distant objects to be compared without ever touching.

## Thermometric Properties and Scale Calibration

Any physical property changing smoothly and reproducibly with temperature can build a thermometer:
- Liquid column length (mercury or alcohol in glass)
- Electrical resistance of platinum wire (RTDs across $-200^\circ\text{C}$ to $+850^\circ\text{C}$)
- Gas pressure at constant volume (standard calibration reference)
- Thermoelectric voltage across a thermocouple junction

For any linear scale whose ice point reads $X_{\text{ice}}$ and steam point reads $X_{\text{steam}}$:

$$\frac{X - X_{\text{ice}}}{X_{\text{steam}} - X_{\text{ice}}} = \frac{C}{100} = \frac{F - 32}{180} = \frac{K - 273.15}{100}$$

## Real-Life Scientific Context

High-temperature steel furnaces cannot use glass thermometers—they rely on thermocouples and infrared pyrometers calibrated directly against standard Kelvin points defined by reproducible phase transitions such as the triple point of water ($273.16\text{ K}$).

## Worked Numerical Problems

### Worked Example 1: Body Temperature Across Three Scales

**Problem:** Normal human body temperature is $37.0^\circ\text{C}$. Convert it to Fahrenheit and Kelvin.

**Calculation:**

$$T_F = \frac{9}{5}(37.0) + 32 = 66.6 + 32 = 98.6^\circ\text{F}$$

$$T_K = 37.0 + 273.15 = 310.15\text{ K}$$

**Final Answer:** **$98.6^\circ\text{F}$** and **$310.15\text{ K}$**.

### Worked Example 2: Reading a Faulty Thermometer

**Problem:** An improperly calibrated Celsius thermometer reads $2.0^\circ$ in melting ice and $98.0^\circ$ in boiling water at standard pressure. When it displays $50.0^\circ$, what is the true Celsius temperature?

**Calculation:**

$$\frac{50.0 - 2.0}{98.0 - 2.0} = \frac{C}{100} \implies \frac{48.0}{96.0} = \frac{C}{100} \implies C = 50.0^\circ\text{C}$$

**Final Answer:** True temperature is **$50.0^\circ\text{C}$**.

### Worked Example 3: Where Celsius and Fahrenheit Agree

**Problem:** At what single temperature do the Celsius and Fahrenheit scales print the exact same numerical value?

**Calculation:**

Let $C = F = x$: $\dfrac{x}{5} = \dfrac{x - 32}{9} \implies 9x = 5x - 160 \implies 4x = -160 \implies x = -40$.

**Final Answer:** **$-40^\circ\text{C} = -40^\circ\text{F}$**.

## Common Mistakes & Checkpoints

- **Converting temperature *differences* with $+273$**: A rise of $10^\circ\text{C}$ equals a rise of **$10\text{ K}$**, NOT $283\text{ K}$!
- **Writing a degree symbol on Kelvin**: The SI unit is simply $\text{K}$ (kelvin), never $^\circ\text{K}$.`,
  },
  {
    code: "11.2",
    slug: "ep-11-2-first-law-internal-energy-specific-heats",
    title: "First Law of Thermodynamics, Internal Energy & Specific Heats",
    summary:
      "Apply energy conservation across heat input, internal energy change, and expansion work, connecting Cp and Cv via Mayer's relation.",
    estimated_minutes: 22,
    real_life_example:
      "Heating air inside a rigid sealed pressure cooker raises pressure and temperature with zero expansion work, whereas heating air under a movable balloon piston uses extra energy to push back the surrounding atmosphere—explaining why Cp always exceeds Cv.",
    formulas_markdown: String.raw`- **First Law of Thermodynamics**: $Q = \Delta U + W$ (or $dQ = dU + P\,dV$).
- **Sign Convention**: $Q > 0$ heat absorbed by system; $W > 0$ work done *by* system (expansion); $\Delta U > 0$ internal energy increases.
- **Internal Energy Change (ideal gas)**: $\Delta U = n C_v \Delta T$ (valid for **any** process!).
- **Molar Specific Heats**: $Q_v = n C_v \Delta T$, $\quad Q_p = n C_p \Delta T$.
- **Mayer's Relation**: $C_p - C_v = R = 8.314\text{ J/(mol}\cdot\text{K)}$, $\quad \gamma = \dfrac{C_p}{C_v}$.`,
    content_markdown: String.raw`## Why It Matters

Rub your palms together briskly and they warm up—mechanical work turns into internal thermal energy without lighting a flame. Boil water in a kettle and heat creates steam pushing a lid upward. The **First Law of Thermodynamics** keeps one airtight energy budget across heat, work, and internal energy.

## Statement and Sign Convention

For any closed thermodynamic system:

$$Q = \Delta U + W, \qquad dQ = dU + P\,dV$$

- **$Q$**: Heat transferred *into* the system ($+$ absorbed, $-$ rejected).
- **$W$**: Mechanical work performed *by* the system ($+$ expansion, $-$ compression).
- **$\Delta U$**: Change in **internal energy** (sum of microscopic molecular kinetic and potential energies). Crucially, $U$ is a **state function**—$\Delta U$ depends only on initial and final states, **never** on the path taken!

## Why $C_p$ Always Exceeds $C_v$ (Mayer's Relation)

Take $1\text{ mol}$ of ideal gas and raise its temperature by $\Delta T$ in two ways:
1. **Constant volume ($dV = 0$)**: Zero work done ($W = 0$), so all heat boosts internal energy: $Q_v = C_v\Delta T = \Delta U$.
2. **Constant pressure**: Gas expands and pushes back the piston ($W = P\Delta V = R\Delta T$), so extra heat is needed:

$$Q_p = \Delta U + W \implies C_p\Delta T = C_v\Delta T + R\Delta T \implies C_p - C_v = R$$

## Real-Life Scientific Context

In automotive engines and weather modeling, distinguishing $C_v$ from $C_p$ matters immediately: expanding warm air rising into the sky does atmospheric expansion work, cooling noticeably faster than trapped gas inside a rigid cylinder.

## Worked Numerical Problems

### Worked Example 1: Applying First Law Sign Conventions

**Problem:** (a) A gas absorbs $600\text{ J}$ of heat while expanding and performing $250\text{ J}$ of work. Find $\Delta U$. (b) Next, it is compressed by $150\text{ J}$ of external work while losing $100\text{ J}$ of heat. Find $\Delta U$.

**Calculation:**

- (a) $Q = +600\text{ J}$, $W = +250\text{ J} \implies \Delta U = 600 - 250 = +350\text{ J}$.
- (b) $Q = -100\text{ J}$, $W = -150\text{ J} \implies \Delta U = -100 - (-150) = +50\text{ J}$.

**Final Answer:** (a) **$+350\text{ J}$**; (b) **$+50\text{ J}$** (internal energy rose in both steps!).

### Worked Example 2: Isobaric vs. Isochoric Heating

**Problem:** Heat $n = 2.0\text{ mol}$ of diatomic nitrogen ($C_v = 20.8$, $C_p = 29.1\text{ J/(mol}\cdot\text{K)}$) by $\Delta T = 50\text{ K}$ at constant pressure. Find heat absorbed $Q_p$, internal energy change $\Delta U$, and expansion work $W$.

**Calculation:**

- $Q_p = nC_p\Delta T = 2.0(29.1)(50) = 2910\text{ J}$.
- $\Delta U = nC_v\Delta T = 2.0(20.8)(50) = 2080\text{ J}$.
- $W = Q_p - \Delta U = 2910 - 2080 = 830\text{ J}$ (checks with $nR\Delta T = 2.0(8.314)(50) = 831\text{ J}$).

**Final Answer:** **$Q_p = 2910\text{ J}$**, **$\Delta U = 2080\text{ J}$**, **$W = 830\text{ J}$**.

## Common Mistakes & Checkpoints

- **Writing $\Delta U = 0$ whenever $Q = 0$**: If a gas expands adiabatically ($Q = 0$), it uses its own internal energy to do work, so **$\Delta U = -W < 0$** (temperature drops!).
- **Using $W = P\Delta V$ during changing pressure**: That shortcut holds strictly for **isobaric** processes.`,
  },
  {
    code: "11.3",
    slug: "ep-11-3-thermodynamic-processes",
    title: "Thermodynamic Processes: Isothermal, Adiabatic, Isobaric & Isochoric",
    summary:
      "Compare pressure-volume paths, state equations, work formulas, and heat exchange across all four fundamental thermodynamic processes.",
    estimated_minutes: 23,
    real_life_example:
      "Diesel engines dispense with spark plugs completely: rapidly compressing air to 1/16th of its volume heats it adiabatically above 600 degrees Celsius so injected diesel fuel ignites instantly on contact.",
    formulas_markdown: String.raw`- **Isothermal ($\Delta T = 0, \Delta U = 0$)**: $PV = \text{const}$, $\quad W = Q = nRT\ln\!\left(\dfrac{V_2}{V_1}\right) = nRT\ln\!\left(\dfrac{P_1}{P_2}\right)$.
- **Adiabatic ($Q = 0, \Delta U = -W$)**: $PV^\gamma = \text{const}$, $\quad TV^{\gamma - 1} = \text{const}$, $\quad TP^{(1-\gamma)/\gamma} = \text{const}$.
  - Adiabatic work: $W = \dfrac{P_1 V_1 - P_2 V_2}{\gamma - 1} = \dfrac{nR(T_1 - T_2)}{\gamma - 1}$.
  - Slope ratio on $P\text{-}V$ graph: $\text{Slope}_{\text{adiabatic}} = \gamma \times \text{Slope}_{\text{isothermal}}$.
- **Isobaric ($P = \text{const}$)**: $W = P(V_2 - V_1) = nR\Delta T$.
- **Isochoric ($V = \text{const}$)**: $W = 0$, $\quad Q = \Delta U = nC_v\Delta T$.`,
    content_markdown: String.raw`## Why It Matters

Engine cylinders, bicycle pumps, aerosol cans, and rising clouds each squeeze or expand gases under different thermal rules. Recognizing which of the four core thermodynamic processes is running lets you predict final temperature, pressure, and work output immediately.

## Side-by-Side Process Reference

| Process | Held Constant | State Law | First Law Result | Work $W$ |
| :--- | :--- | :--- | :--- | :--- |
| **Isothermal** | Temperature $T$ | $PV = \text{const}$ | $\Delta U = 0 \implies Q = W$ | $nRT\ln(V_2/V_1)$ |
| **Adiabatic** | No heat flow ($Q = 0$) | $PV^\gamma = \text{const}$ | $\Delta U = -W$ | $\dfrac{P_1 V_1 - P_2 V_2}{\gamma - 1}$ |
| **Isobaric** | Pressure $P$ | $V/T = \text{const}$ | $Q = \Delta U + P\Delta V$ | $P(V_2 - V_1)$ |
| **Isochoric** | Volume $V$ | $P/T = \text{const}$ | $Q = \Delta U$ | $0$ |

## Why Adiabatic Curves Are Steeper Than Isothermal Curves

Differentiate both curves on a $P\text{-}V$ diagram:
- Isothermal: $\dfrac{dP}{dV} = -\dfrac{P}{V}$.
- Adiabatic: $\dfrac{dP}{dV} = -\gamma\dfrac{P}{V}$.

Because $\gamma = C_p/C_v > 1$ (e.g., $1.40$ for air), an adiabatic curve plunges **$\gamma$ times steeper**—a bicycle pump pushed quickly heats air sharply because heat lacks time to leak out!

## Real-Life Scientific Context

In a **diesel engine**, rapid compression shrinks cylinder air volume roughly $16\text{-fold}$ with nearly zero heat escape—an adiabatic stroke pushing temperature past $600^\circ\text{C}$. Spraying fuel into that superheated air ignites combustion instantly without spark plugs! Conversely, pressurized spray cans feel icy cold when gas expands rapidly and drains internal energy.

## Worked Numerical Problems

### Worked Example 1: Isothermal Expansion

**Problem:** One mole ($n = 1.0\text{ mol}$) of ideal gas expands isothermally at $T = 300\text{ K}$ from $V_1 = 2.0\text{ L}$ to $V_2 = 6.0\text{ L}$. Find the work done and heat absorbed ($R = 8.314\text{ J/(mol}\cdot\text{K)}$).

**Calculation:**

$$W = nRT\ln\!\left(\frac{V_2}{V_1}\right) = (1.0)(8.314)(300)\ln(3) = 2494.2(1.0986) = 2740\text{ J}$$

Since $\Delta T = 0 \implies \Delta U = 0$, heat absorbed $Q = W = +2740\text{ J}$.

**Final Answer:** **$W = 2740\text{ J}$**, **$Q = +2740\text{ J}$**.

### Worked Example 2: Adiabatic Compression in a Diesel Cylinder

**Problem:** Air ($\gamma = 1.40$) enters a diesel cylinder at $T_1 = 300\text{ K}$ and pressure $P_1$. A rapid adiabatic stroke compresses it to $1/16$ of its original volume ($V_1/V_2 = 16$). Find final temperature $T_2$ and pressure ratio $P_2/P_1$.

**Calculation:**

$$T_2 = T_1\left(\frac{V_1}{V_2}\right)^{\gamma - 1} = 300 \times 16^{0.40} = 300 \times 3.0314 = 909.4\text{ K} \approx 636^\circ\text{C}$$

$$\frac{P_2}{P_1} = \left(\frac{V_1}{V_2}\right)^\gamma = 16^{1.40} = 48.5$$

**Final Answer:** **$T_2 = 909.4\text{ K}$ ($636^\circ\text{C}$)**; pressure surges **$48.5\times$**.

## Common Mistakes & Checkpoints

- **Calling an isothermal process "zero heat flow"**: Isothermal keeps **$T$** fixed by *exchanging* heat freely with a bath; **adiabatic** blocks heat flow ($Q = 0$).
- **Using $\log_{10}$ instead of natural log $\ln$**: Isothermal work always uses **$\ln(V_2/V_1)$**!`,
  },
  {
    code: "11.4",
    slug: "ep-11-4-second-law-carnot-entropy",
    title: "Second Law of Thermodynamics, Carnot Cycle, Heat Engines, Refrigerators & Entropy",
    summary:
      "Evaluate maximum engine efficiency, refrigerator coefficients of performance, reversibility, and entropy changes during heat transfer.",
    estimated_minutes: 23,
    real_life_example:
      "A kitchen refrigerator cannot simply 'destroy' heat—it pumps heat from its cold interior into the warmer room plus its own electrical compressor power, which is why the coils behind a fridge always feel noticeably warm.",
    formulas_markdown: String.raw`- **Heat Engine Efficiency**: $\eta = \dfrac{W}{Q_H} = 1 - \dfrac{Q_C}{Q_H}$.
- **Maximum Carnot Efficiency** (Kelvin $T_H, T_C$): $\eta_{\text{Carnot}} = 1 - \dfrac{T_C}{T_H}$.
- **Refrigerator Coefficient of Performance (COP)**: $\text{COP} = \dfrac{Q_C}{W} = \dfrac{Q_C}{Q_H - Q_C}$; ideal max $\text{COP}_{\max} = \dfrac{T_C}{T_H - T_C}$.
- **Entropy Change**: $\Delta S = \int \dfrac{dQ_{\text{rev}}}{T}$ ($\text{J/K}$).
  - Phase change at constant $T$: $\Delta S = \dfrac{mL}{T}$.
  - Heating at constant $C$: $\Delta S = mc\ln\!\left(\dfrac{T_2}{T_1}\right)$.`,
    content_markdown: String.raw`## Why It Matters

A coffee cup resting on a desk obeys the First Law even if it spontaneously sucked heat from room air and boiled itself! Nature never allows that because the **Second Law of Thermodynamics** governs the **direction** of spontaneous processes—and places a hard speed limit on how efficiently coal, gas, or nuclear plants convert heat into electricity.

## Two Equivalent Statements & Carnot's Limit

- **Kelvin-Planck Statement**: No cyclic engine can absorb heat from a single reservoir and turn $100\%$ of it into useful work—some waste heat $Q_C$ must always be dumped.
- **Clausius Statement**: Heat never flows spontaneously from a colder body to a hotter body without external work input.

Sadi Carnot proved the maximum theoretical efficiency of any heat engine cycling between hot reservoir $T_H$ and cold sink $T_C$ (strictly in **Kelvin**!) equals:

$$\eta_{\text{Carnot}} = 1 - \frac{T_C}{T_H}$$

The Carnot cycle strings together four reversible steps: isothermal expansion $\to$ adiabatic expansion $\to$ isothermal compression $\to$ adiabatic compression.

## Refrigerators and Entropy

Running a heat engine in reverse builds a refrigerator or air conditioner: external electrical work $W$ pulls heat $Q_C$ from inside the fridge and dumps $Q_H = Q_C + W$ into the warmer room. Performance is measured by **COP** (can easily exceed $1$!):

$$\text{COP}_{\max} = \frac{T_C}{T_H - T_C}$$

**Entropy ($S$)** quantifies energy dispersal and microscopic disorder ($\Delta S = dQ_{\text{rev}}/T$, $\text{J/K}$). For every real **irreversible** process in an isolated system, total universe entropy strictly increases ($\Delta S_{\text{universe}} > 0$).

## Real-Life Scientific Context

Because power plants exhaust waste heat near ambient river/air temperature ($T_C \approx 300\text{ K}$), engineers burn fuel at extremely high turbine temperatures ($T_H \approx 900\text{-}1600\text{ K}$) to widen the Carnot gap. Meanwhile, leaving your fridge door open actually **warms** the kitchen—because compressor electrical heat $W$ adds directly to the room!

## Worked Numerical Problems

### Worked Example 1: Carnot Engine Efficiency

**Problem:** A Carnot engine absorbs $Q_H = 2000\text{ J}$ per cycle from a hot source at $T_H = 600\text{ K}$ and rejects waste heat to a sink at $T_C = 300\text{ K}$. Find efficiency, work produced, and waste heat rejected.

**Calculation:**

$$\eta = 1 - \frac{300}{600} = 0.50 = 50\%$$

$$W = \eta Q_H = 0.50(2000) = 1000\text{ J}, \qquad Q_C = Q_H - W = 1000\text{ J}$$

**Final Answer:** **$\eta = 50\%$**, **$W = 1000\text{ J}$**, **$Q_C = 1000\text{ J}$**.

### Worked Example 2: Ideal Refrigerator COP

**Problem:** A freezer maintains $-10^\circ\text{C}$ ($263\text{ K}$) inside a $30^\circ\text{C}$ ($303\text{ K}$) kitchen. Calculate its maximum possible COP and heat pumped out per second if the compressor draws $200\text{ W}$.

**Calculation:**

$$\text{COP}_{\max} = \frac{263}{303 - 263} = \frac{263}{40} = 6.575$$

$$Q_C = 6.575 \times 200 = 1315\text{ W}, \qquad Q_H = Q_C + W = 1315 + 200 = 1515\text{ W}$$

**Final Answer:** **$\text{COP}_{\max} = 6.58$**; dumps **$1515\text{ W}$** into the kitchen.

### Worked Example 3: Entropy Change of Melting Ice

**Problem:** Calculate the entropy change when $0.50\text{ kg}$ of ice melts completely into water at $0^\circ\text{C}$ ($273\text{ K}$). Latent heat of fusion $L_f = 3.34 \times 10^5\text{ J/kg}$.

**Calculation:**

$$Q = mL_f = 0.50 \times 3.34 \times 10^5 = 1.67 \times 10^5\text{ J}$$

$$\Delta S = \frac{Q}{T} = \frac{1.67 \times 10^5}{273} = +611.7\text{ J/K}$$

**Final Answer:** **$\Delta S = +612\text{ J/K}$** (molecular order decreases).

## Common Mistakes & Checkpoints

- **Plugging Celsius into $1 - T_C / T_H$**: Always convert to **Kelvin** first—using $0^\circ\text{C}$ falsely predicts $100\%$ efficiency!
- **Forgetting that refrigerator COP can exceed $100\%$**: COP is heat moved per unit work ($Q_C/W$), NOT efficiency.`,
  },

  // =========================================================================
  // MODULE 12: Static Electricity
  // =========================================================================
  {
    code: "12.1",
    slug: "ep-12-1-electric-charge-induction-coulombs-law",
    title: "Electric Charge, Quantization, Induction & Coulomb's Law",
    summary:
      "Explore charge conservation, discrete electron charge, electrostatic induction, and inverse-square forces between point charges.",
    estimated_minutes: 22,
    real_life_example:
      "Tall skyscrapers mount grounded lightning rods to safely neutralize storm-induced surface charges, while laser printers and photocopiers use static attraction to paint crisp black toner onto plain paper before heat-fusing it.",
    formulas_markdown: String.raw`- **Charge Quantization**: $q = \pm ne$, $\quad e = 1.60 \times 10^{-19}\text{ C}$.
- **Coulomb's Law (vacuum/air)**: $F = \dfrac{1}{4\pi\varepsilon_0}\dfrac{|q_1 q_2|}{r^2} = k\dfrac{|q_1 q_2|}{r^2}$, $\quad k \approx 9.0 \times 10^9\text{ N}\cdot\text{m}^2/\text{C}^2$.
- **Permittivity of Free Space**: $\varepsilon_0 = 8.85 \times 10^{-12}\text{ C}^2/(\text{N}\cdot\text{m}^2)$.
- **In Dielectric Medium (relative permittivity $\varepsilon_r$)**: $F_{\text{medium}} = \dfrac{F_{\text{vacuum}}}{\varepsilon_r}$.`,
    content_markdown: String.raw`## Why It Matters

Unlike gravity—which only attracts—electric charge comes in **two opposite types** (positive and negative) that pull roughly $10^{36}$ times more strongly than gravity between electrons! Understanding how charges quantize, redistribute by induction, and push via Coulomb's law underpins every circuit, chip, and chemical bond in the universe.

## Quantization, Conservation, and Induction

- **Quantization**: Observable free charge always comes in integer packets of elementary charge $e = 1.60 \times 10^{-19}\text{ C}$ ($q = \pm ne$).
- **Conservation**: Net electric charge in an isolated system never changes; rubbing glass with silk simply transfers electrons rather than creating charge.
- **Charging by Induction**: Bring a negatively charged rod near an isolated neutral metal sphere (without touching!). Free electrons flee to the far side; grounding the far side lets electrons escape, leaving the sphere cleanly **positively charged** once ground and rod are removed.

## Coulomb's Law

Two stationary point charges $q_1, q_2$ separated by distance $r$ exert equal and opposite forces along the line joining them:

$$F = \frac{1}{4\pi\varepsilon_0\varepsilon_r}\frac{|q_1 q_2|}{r^2}$$

Like charges repel; unlike charges attract. Placing an insulating **dielectric** (like water, $\varepsilon_r \approx 80$, or glass, $\varepsilon_r \approx 5$) between them weakens the net force by factor $\varepsilon_r$ because polarized medium dipoles partly oppose the field!

## Real-Life Scientific Context

Photocopiers charge a light-sensitive rotating drum electrostatically, flash a document image to erase charge across white regions, and dust toner powder onto the remaining charged text pattern—demonstrating precise contactless static control.

## Worked Numerical Problems

### Worked Example 1: Number of Excess Electrons

**Problem:** A plastic comb acquires a net charge of $q = -1.6\text{ nC}$ after brushing dry hair. How many excess electrons did it gain?

**Calculation:**

$$n = \frac{|q|}{e} = \frac{1.6 \times 10^{-9}\text{ C}}{1.6 \times 10^{-19}\text{ C}} = 1.0 \times 10^{10}\text{ electrons}$$

**Final Answer:** **$1.0 \times 10^{10}$ excess electrons**.

### Worked Example 2: Coulomb Force in Air vs. Dielectric

**Problem:** Two point charges $q_1 = +4.0\text{ }\mu\text{C}$ and $q_2 = +9.0\text{ }\mu\text{C}$ sit $r = 0.30\text{ m}$ apart. Find the force between them in (a) air and (b) an oil medium with $\varepsilon_r = 4.0$.

**Calculation:**

$$F_{\text{air}} = \frac{(9.0 \times 10^9)(4.0 \times 10^{-6})(9.0 \times 10^{-6})}{(0.30)^2} = \frac{0.324}{0.090} = 3.60\text{ N (repulsive)}$$

$$F_{\text{oil}} = \frac{F_{\text{air}}}{\varepsilon_r} = \frac{3.60}{4.0} = 0.90\text{ N (repulsive)}$$

**Final Answer:** **$3.60\text{ N}$** in air; **$0.90\text{ N}$** in oil.

### Worked Example 3: Null-Point Between Two Like Charges

**Problem:** Charges $+4.0\text{ }\mu\text{C}$ (at $x = 0$) and $+9.0\text{ }\mu\text{C}$ (at $x = 0.50\text{ m}$) are fixed in place. Where between them is the net force on a third charge zero?

**Calculation:**

Equating magnitudes from each charge:

$$\frac{4.0}{x^2} = \frac{9.0}{(0.50 - x)^2} \implies \frac{2}{x} = \frac{3}{0.50 - x} \implies 1.0 - 2x = 3x \implies x = 0.20\text{ m}$$

**Final Answer:** At **$0.20\text{ m}$ from the $+4.0\text{ }\mu\text{C}$ charge** (closer to the weaker charge).

## Common Mistakes & Checkpoints

- **Forgetting to convert $\mu\text{C}$ ($10^{-6}$) or $\text{nC}$ ($10^{-9}$) to coulombs**.
- **Plugging signs into $|q_1 q_2|$ and confusing attractive vs. repulsive direction**: Compute magnitude first, then draw the arrow physically using like-repel / unlike-attract!`,
  },
  {
    code: "12.2",
    slug: "ep-12-2-electric-field-dipole-gauss-law",
    title: "Electric Field Intensity, Field Lines, Electric Dipole & Gauss's Law",
    summary:
      "Map electric field intensity, analyze dipole torque in uniform fields, and exploit symmetry with Gauss's law to find enclosed flux and fields.",
    estimated_minutes: 22,
    real_life_example:
      "Microwave ovens rely on electric dipole torque: polar water molecules flip back and forth billions of times per second inside an oscillating electric field, warming food rapidly from within while Faraday-shielded metal cages block radiation outside.",
    formulas_markdown: String.raw`- **Electric Field Intensity**: $\vec{E} = \dfrac{\vec{F}}{q_0}$ ($\text{N/C} = \text{V/m}$); point charge $E = \dfrac{1}{4\pi\varepsilon_0}\dfrac{|q|}{r^2}$.
- **Electric Dipole Moment**: $\vec{p} = q\vec{d}$ (points from $-q$ toward $+q$); Torque in uniform $\vec{E}$: $\vec{\tau} = \vec{p}\times\vec{E}$, $|\tau| = pE\sin\theta$.
- **Electric Flux**: $\Phi_E = \vec{E}\cdot\vec{A} = EA\cos\theta$ ($\text{N}\cdot\text{m}^2/\text{C}$).
- **Gauss's Law**: $\Phi_{\text{net}} = \oint \vec{E}\cdot d\vec{A} = \dfrac{q_{\text{enclosed}}}{\varepsilon_0}$.
  - Infinite line ($\lambda$): $E = \dfrac{\lambda}{2\pi\varepsilon_0 r}$; Infinite sheet ($\sigma$): $E = \dfrac{\sigma}{2\varepsilon_0}$; Outside sphere: $E = \dfrac{q}{4\pi\varepsilon_0 r^2}$.`,
    content_markdown: String.raw`## Why It Matters

Rather than tracking pushes between every pair of charges individually, Michael Faraday pictured space itself filled with **electric field lines** originating on positive charges and terminating on negative charges. Combined with **Gauss's Law**, symmetric charge layouts (wires, sheets, spheres) collapse from messy integrals into two-line algebra!

## Field Intensity and Field Lines

The electric field $\vec{E}$ at a point is the force experienced by a tiny positive test charge $q_0$ divided by $q_0$ ($\vec{E} = \vec{F}/q_0$, SI unit $\text{N/C}$ or $\text{V/m}$):
- Field lines begin on $+$, end on $-$, and **never cross**.
- Tighter line spacing marks a **stronger** field.
- Inside a static conductor in equilibrium, **$\vec{E} = \vec{0}$** everywhere (the principle of electrostatic shielding / Faraday cages!).

## Electric Dipoles

Two equal opposite charges ($+q, -q$) separated by distance $d$ form a dipole of moment $p = qd$ (directed from $-$ to $+$). Placed inside a uniform field $\vec{E}$, net force is zero, yet torque $\vec{\tau} = \vec{p}\times\vec{E}$ twists the dipole toward alignment with $\vec{E}$!

## Gauss's Law

The net electric flux piercing any imaginary closed surface depends *solely* on total charge trapped inside:

$$\oint \vec{E}\cdot d\vec{A} = \frac{q_{\text{enclosed}}}{\varepsilon_0}$$

Charges sitting *outside* the surface send equal flux in and out, contributing zero net flux!

## Real-Life Scientific Context

Because $\vec{E} = 0$ inside a closed conducting shell, aircraft passengers sit safely during lightning strikes as currents race along the outer aluminum skin. Meanwhile, microwave ovens oscillate an electric field at $2.45\text{ GHz}$ to spin polar water dipoles rapidly, generating heat evenly across moist food.

## Worked Numerical Problems

### Worked Example 1: Torque on an Electric Dipole

**Problem:** An electric dipole consists of $+2.0\text{ }\mu\text{C}$ and $-2.0\text{ }\mu\text{C}$ separated by $d = 4.0\text{ mm}$. It sits at $30^\circ$ inside a uniform field $E = 5.0 \times 10^4\text{ N/C}$. Find the torque magnitude.

**Calculation:**

$$p = qd = (2.0 \times 10^{-6})(4.0 \times 10^{-3}) = 8.0 \times 10^{-9}\text{ C}\cdot\text{m}$$

$$\tau = pE\sin 30^\circ = (8.0 \times 10^{-9})(5.0 \times 10^4)(0.50) = 2.0 \times 10^{-4}\text{ N}\cdot\text{m}$$

**Final Answer:** **$\tau = 2.0 \times 10^{-4}\text{ N}\cdot\text{m}$**.

### Worked Example 2: Gauss's Law Inside a Closed Cube

**Problem:** A point charge $q = 8.85\text{ nC}$ sits precisely at the center of a closed cube ($\varepsilon_0 = 8.85 \times 10^{-12}\text{ C}^2/(\text{N}\cdot\text{m}^2)$). Find (a) total flux leaving the cube and (b) flux leaving one single face.

**Calculation:**

- (a) $\Phi_{\text{total}} = \dfrac{q}{\varepsilon_0} = \dfrac{8.85 \times 10^{-9}}{8.85 \times 10^{-12}} = 1000\text{ N}\cdot\text{m}^2/\text{C}$.
- (b) By symmetry across 6 identical faces: $\Phi_{\text{face}} = \dfrac{1000}{6} = 166.7\text{ N}\cdot\text{m}^2/\text{C}$.

**Final Answer:** Total **$1000\text{ N}\cdot\text{m}^2/\text{C}$**; one face **$166.7\text{ N}\cdot\text{m}^2/\text{C}$**.

## Common Mistakes & Checkpoints

- **Measuring flux angle $\theta$ from the surface instead of its *normal***: When $\vec{E}$ runs parallel to a flat plate, $\theta = 90^\circ$ and $\Phi = 0$!
- **Forgetting that dipole direction points from $-$ to $+$** (opposite electric field lines inside the dipole!).`,
  },
  {
    code: "12.3",
    slug: "ep-12-3-electric-potential-equipotential-ev",
    title: "Electric Potential, Potential Difference, Equipotential Surfaces & Electron-Volt",
    summary:
      "Compute electrostatic potential from work per charge, inspect equipotential geometry, and convert atomic energies using electron-volts.",
    estimated_minutes: 23,
    real_life_example:
      "Medical X-ray tubes accelerate electrons across tens of thousands of volts (keV energies) to slam into tungsten targets, converting potential energy directly into diagnostic X-rays for hospitals.",
    formulas_markdown: String.raw`- **Electric Potential (Scalar)**: $V = \dfrac{W}{q_0} = \dfrac{U}{q_0}$ ($1\text{ V} = 1\text{ J/C}$).
- **Point Charge Potential** ($V = 0$ at $\infty$): $V = \dfrac{1}{4\pi\varepsilon_0}\dfrac{q}{r}$ (keep sign of $q$!).
- **Potential-Field Link**: $E = -\dfrac{dV}{dr}$; uniform field between plates: $E = \dfrac{\Delta V}{d}$.
- **Work Moving Charge $q$**: $W = q\,\Delta V = q(V_f - V_i)$.
- **Electron-Volt**: $1\text{ eV} = 1.60 \times 10^{-19}\text{ J}$ (energy gained by $1\,e$ accelerated across $1\text{ V}$).`,
    content_markdown: String.raw`## Why It Matters

Just as height tells hikers how easily water rolls downhill, **electric potential (voltage)** tells charges which way current naturally flows. Because voltage is a single **scalar** number instead of a 3D vector, analyzing batteries, X-ray tubes, and computer chips becomes dramatically simpler!

## Electric Potential and Equipotential Surfaces

Bringing a positive unit test charge slowly from infinity to distance $r$ from source charge $q$ defines potential:

$$V = \frac{1}{4\pi\varepsilon_0}\frac{q}{r} \quad (\text{Volts, J/C})$$

Keep the **sign** of $q$: positive charges create positive potential hills; negative charges create negative potential wells.

An **equipotential surface** joins points sharing the exact same voltage (for example, concentric spheres around a point charge or flat planes between parallel plates):
- Moving a charge anywhere along an equipotential requires **zero work** ($W = q\Delta V = 0$).
- Electric field lines always cross equipotentials at **$90^\circ$**, pointing strictly from **higher $V$ toward lower $V$** ($E = -dV/dr$).

## The Electron-Volt (eV)

In atomic, nuclear, and semiconductor physics, joules are inconveniently huge. One **electron-volt** equals the kinetic energy gained when one electron accelerates across a $1\text{ V}$ difference:

$$1\text{ eV} = 1.60 \times 10^{-19}\text{ J}$$

## Real-Life Scientific Context

Hospital X-ray machines accelerate electrons across roughly $50{,}000\text{ V}$—handing each electron exactly $50\text{ keV}$ of kinetic energy before impact. In contrast, ordinary household batteries provide $1.5\text{ eV}$ per electron!

## Worked Numerical Problems

### Worked Example 1: Potential and Field from a Point Charge

**Problem:** Find the electric potential and field strength at distance $r = 0.30\text{ m}$ from a point charge $q = +2.0\text{ nC}$ in air.

**Calculation:**

$$V = \frac{(9.0 \times 10^9)(2.0 \times 10^{-9})}{0.30} = +60\text{ V}$$

$$E = \frac{kq}{r^2} = \frac{V}{r} = \frac{60}{0.30} = 200\text{ V/m (radially outward)}$$

**Final Answer:** **$V = +60\text{ V}$**; **$E = 200\text{ V/m}$ outward**.

### Worked Example 2: Electron Speed After 500 V Acceleration

**Problem:** An electron ($m = 9.11 \times 10^{-31}\text{ kg}$, $e = 1.60 \times 10^{-19}\text{ C}$) accelerates from rest through $\Delta V = 500\text{ V}$. Find its kinetic energy in eV and joules, and its final speed.

**Calculation:**

$$\Delta K = 500\text{ eV} = 500(1.60 \times 10^{-19}) = 8.0 \times 10^{-17}\text{ J}$$

$$v = \sqrt{\frac{2K}{m}} = \sqrt{\frac{2(8.0 \times 10^{-17})}{9.11 \times 10^{-31}}} = \sqrt{1.756 \times 10^{14}} = 1.33 \times 10^7\text{ m/s}$$

**Final Answer:** **$500\text{ eV}$ ($8.0 \times 10^{-17}\text{ J}$)**; speed **$1.33 \times 10^7\text{ m/s}$** (~$4.4\%$ of light speed!).

### Worked Example 3: Field Between Parallel Plates

**Problem:** Two parallel metal plates separated by $d = 5.0\text{ mm}$ connect to a $200\text{ V}$ DC supply. Find the uniform electric field strength between them.

**Calculation:**

$$E = \frac{\Delta V}{d} = \frac{200\text{ V}}{0.0050\text{ m}} = 4.0 \times 10^4\text{ V/m}$$

**Final Answer:** **$E = 4.0 \times 10^4\text{ V/m}$**.

## Common Mistakes & Checkpoints

- **Saying $E = 0$ forces $V = 0$**: Halfway between two equal $+q$ charges, **$\vec{E} = \vec{0}$** yet **$V = 2kq/r \ne 0$**!
- **Saying electron-volt measures voltage**: An **eV is a unit of energy**, never potential!`,
  },
  {
    code: "12.4",
    slug: "ep-12-4-capacitors-dielectrics-stored-energy",
    title: "Capacitors, Parallel-Plate Capacitance, Dielectrics, Combinations & Stored Energy",
    summary:
      "Calculate parallel-plate capacitance, dielectric effects, equivalent series/parallel networks, and electrostatic energy stored in fields.",
    estimated_minutes: 23,
    real_life_example:
      "Emergency cardiac defibrillators charge compact high-voltage capacitors over several seconds and release hundreds of joules in a few milliseconds to restart a fibrillating heart—just like smartphone LED camera flashes.",
    formulas_markdown: String.raw`- **Capacitance Definition**: $C = \dfrac{Q}{V}$ ($1\text{ F} = 1\text{ C/V}$).
- **Parallel-Plate Capacitor**: $C = \dfrac{\varepsilon_r \varepsilon_0 A}{d}$ ($\varepsilon_r = 1$ in vacuum/air).
- **Series & Parallel Combinations**:
  - Parallel (same $V$, adds $Q$): $C_{\text{eq}} = C_1 + C_2 + \dots$
  - Series (same $Q$, adds $V$): $\dfrac{1}{C_{\text{eq}}} = \dfrac{1}{C_1} + \dfrac{1}{C_2} + \dots$
- **Stored Electrostatic Energy**: $U = \dfrac{1}{2}CV^2 = \dfrac{1}{2}QV = \dfrac{Q^2}{2C}$; energy density $u_E = \dfrac{1}{2}\varepsilon_0 \varepsilon_r E^2$.`,
    content_markdown: String.raw`## Why It Matters

Batteries release chemical energy steadily over hours, whereas some jobs—firing a camera flash, smoothing AC power ripple, or shocking a stalled heart back into rhythm—demand a burst of energy in **milliseconds**. **Capacitors** store separated electric charge and release it almost instantaneously.

## Parallel-Plate Capacitors & Dielectrics

Two parallel conducting plates of area $A$ separated by gap $d$ filled with an insulator (dielectric constant $\varepsilon_r$) hold capacitance:

$$C = \frac{\varepsilon_r \varepsilon_0 A}{d}$$

Notice $C$ depends **purely on geometry and insulating material**—doubling voltage doubles stored charge $Q$ without changing $C$! Inserting a dielectric strengthens $C$ by factor $\varepsilon_r$ because internal aligned dipoles cancel part of the gap field, allowing more charge per volt.

## Combinations and Stored Energy

| Layout | Shared Quantity | Formula | Equivalent Size |
| :--- | :--- | :--- | :--- |
| **Parallel** | Voltage $V$ identical | $C_{\text{eq}} = C_1 + C_2$ | Larger than biggest branch |
| **Series** | Charge $Q$ identical | $\dfrac{1}{C_{\text{eq}}} = \dfrac{1}{C_1} + \dfrac{1}{C_2}$ | Smaller than smallest capacitor |

Charging from $0$ to $V$ stores energy inside the electric field itself:

$$U = \frac{1}{2}CV^2 = \frac{1}{2}QV = \frac{Q^2}{2C}$$

*(The remaining $\frac{1}{2}QV$ from a constant-voltage battery dissipates as heat/radiation in the charging wires!)*

## Real-Life Scientific Context

Hospital defibrillators pack roughly $30\text{-}50\text{ }\mu\text{F}$ capacitors charged to $3000\text{-}5000\text{ V}$, banking $200\text{-}400\text{ J}$ for instant life-saving discharge. Tiny ceramic capacitors sit beside every microprocessor chip to smooth sudden voltage dips within nanoseconds.

## Worked Numerical Problems

### Worked Example 1: Parallel-Plate Capacitor with Glass Dielectric

**Problem:** A parallel-plate capacitor has plate area $A = 0.020\text{ m}^2$, spacing $d = 1.0\text{ mm}$, and glass dielectric $\varepsilon_r = 5.0$ ($\varepsilon_0 = 8.85 \times 10^{-12}\text{ F/m}$). Find its capacitance.

**Calculation:**

$$C = \frac{(5.0)(8.85 \times 10^{-12})(0.020)}{1.0 \times 10^{-3}} = 8.85 \times 10^{-10}\text{ F} = 885\text{ pF}$$

**Final Answer:** **$C = 885\text{ pF}$**.

### Worked Example 2: Mixed Series-Parallel Network

**Problem:** Capacitors $C_1 = 6.0\text{ }\mu\text{F}$ and $C_2 = 12\text{ }\mu\text{F}$ connect in series; that pair connects in parallel with $C_3 = 8.0\text{ }\mu\text{F}$ across $V = 100\text{ V}$. Find $C_{\text{eq}}$, total charge $Q$, and total stored energy $U$.

**Calculation:**

- Series branch: $C_s = \dfrac{6.0 \times 12}{6.0 + 12} = 4.0\text{ }\mu\text{F}$.
- Total parallel: $C_{\text{eq}} = 4.0 + 8.0 = 12.0\text{ }\mu\text{F}$.
- Total charge: $Q = C_{\text{eq}}V = (12.0 \times 10^{-6})(100) = 1.20\text{ mC}$.
- Energy: $U = \frac{1}{2}CV^2 = 0.5(12.0 \times 10^{-6})(100)^2 = 0.060\text{ J}$.

**Final Answer:** **$C_{\text{eq}} = 12.0\text{ }\mu\text{F}$**, **$Q = 1.20\text{ mC}$**, **$U = 0.060\text{ J}$**.

### Worked Example 3: Cardiac Defibrillator Energy

**Problem:** A defibrillator capacitor of $C = 32\text{ }\mu\text{F}$ is charged to $V = 5000\text{ V}$. How much energy does it store?

**Calculation:**

$$U = \frac{1}{2}(32 \times 10^{-6})(5000)^2 = 16 \times 10^{-6} \times 2.5 \times 10^7 = 400\text{ J}$$

**Final Answer:** **$400\text{ J}$**.

## Common Mistakes & Checkpoints

- **Using the resistor combination rules backwards**: Capacitors **add in parallel**!
- **Forgetting $1\text{ }\mu\text{F} = 10^{-6}\text{ F}$ and $1\text{ pF} = 10^{-12}\text{ F}$**.
- **Forgetting whether a battery stays connected when inserting a dielectric**: Battery connected $\implies V$ fixed ($Q$ and $U$ rise); battery disconnected $\implies Q$ fixed ($V$ and $U$ drop!).`,
  },

  // =========================================================================
  // MODULE 13: Current Electricity
  // =========================================================================
  {
    code: "13.1",
    slug: "ep-13-1-current-drift-velocity-ohms-law",
    title: "Electric Current, Drift Velocity, Ohm's Law, Resistance & Temperature Dependence",
    summary:
      "Relate macroscopic current to charge-carrier drift velocity, apply Ohm's law, and track how resistivity shifts with temperature.",
    estimated_minutes: 22,
    real_life_example:
      "Flipping a bedroom light switch turns the bulb on instantly—not because electrons sprint like bullets (drift speed is under 1 mm/s!), but because the electric field races along the wire near light speed, nudging every free electron forward together.",
    formulas_markdown: String.raw`- **Electric Current**: $I = \dfrac{Q}{t} = \dfrac{dQ}{dt}$ ($1\text{ A} = 1\text{ C/s}$).
- **Drift Velocity Link**: $I = n A e v_d \implies v_d = \dfrac{I}{nAe}$.
- **Ohm's Law** (ohmic conductors, constant $T$): $V = IR$.
- **Resistance & Resistivity**: $R = \rho\dfrac{L}{A}$ ($\rho$ in $\Omega\cdot\text{m}$); conductance $G = 1/R$ ($\text{S}$).
- **Temperature Dependence**: $R_T = R_0\,[1 + \alpha(T - T_0)]$ ($\alpha > 0$ metals, $\alpha < 0$ semiconductors).`,
    content_markdown: String.raw`## Why It Matters

Every laptop, wall socket, and electric vehicle relies on guided streams of mobile electrons flowing reliably through copper conductors. Connecting the microscopic snail-pace drift of individual electrons to macroscopic voltage and resistance turns circuit behavior from guesswork into exact engineering.

## Current and Electron Drift Velocity

Conventional current runs from **higher potential ($+$) to lower potential ($-$)**—opposite actual negatively charged electron flow. Inside a copper wire of cross-sectional area $A$ containing $n$ free electrons per cubic meter:

$$I = n A e v_d$$

Even carrying $5\text{ A}$ in standard household copper wire, individual electrons shuffle sideways at **less than $1\text{ mm/s}$**! Lights still flick on instantly because the electric field propagates along the wire nearly at light speed, like water already filling a hose moving immediately when you open the tap.

## Ohm's Law, Resistivity & Temperature

At steady temperature, ohmic metals obey $V = IR$, where resistance scales with length and inverse area:

$$R = \rho\frac{L}{A}$$

Heating a metal vibrates its crystal lattice ions more wildly, scattering drifting electrons more frequently and **raising** resistance:

$$R_T = R_0[1 + \alpha(T - T_0)]$$

By contrast, warming a **semiconductor** (like silicon or a thermistor) frees many additional charge carriers, causing resistance to **drop** sharply ($\alpha < 0$).

## Real-Life Scientific Context

Old incandescent tungsten lamp filaments jump from around $20\text{ }\Omega$ cold to over $200\text{ }\Omega$ white-hot at $2500^\circ\text{C}$, which is why bulbs almost always burn out during the brief current surge at switch-on!

## Worked Numerical Problems

### Worked Example 1: Electron Drift Speed in Household Copper

**Problem:** A copper wire ($A = 1.0 \times 10^{-6}\text{ m}^2$, free-electron density $n = 8.5 \times 10^{28}\text{ m}^{-3}$) carries $I = 5.0\text{ A}$. Compute the drift velocity $v_d$.

**Calculation:**

$$v_d = \frac{I}{nAe} = \frac{5.0}{(8.5 \times 10^{28})(1.0 \times 10^{-6})(1.6 \times 10^{-19})} = \frac{5.0}{1.36 \times 10^4} = 3.68 \times 10^{-4}\text{ m/s}$$

**Final Answer:** **$v_d = 0.37\text{ mm/s}$** (about $1.3\text{ meters per hour}$!).

### Worked Example 2: Resistance Shift with Heating

**Problem:** A copper coil has resistance $R_{20} = 10.0\text{ }\Omega$ at $20^\circ\text{C}$ ($\alpha = 4.0 \times 10^{-3}\text{ K}^{-1}$). Find its resistance at $120^\circ\text{C}$.

**Calculation:**

$$R_{120} = 10.0[1 + (4.0 \times 10^{-3})(120 - 20)] = 10.0(1 + 0.40) = 14.0\text{ }\Omega$$

**Final Answer:** **$R_{120} = 14.0\text{ }\Omega$**.

## Common Mistakes & Checkpoints

- **Thinking resistivity $\rho$ changes when you stretch a wire**: $\rho$ is a pure material constant; stretching doubles $L$ and halves $A$, making resistance **$R$ quadruple ($4\times$)** while $\rho$ stays fixed!
- **Saying Ohm's law holds for diodes and LEDs**: Non-ohmic devices show curved $I\text{-}V$ graphs.`,
  },
  {
    code: "13.2",
    slug: "ep-13-2-resistor-networks-ammeter-voltmeter",
    title: "Series & Parallel Resistor Networks, Shunt, Ammeter & Voltmeter Conversion",
    summary:
      "Simplify multi-resistor circuits and design practical shunts and multipliers to convert a galvanometer into an ammeter or voltmeter.",
    estimated_minutes: 22,
    real_life_example:
      "Multimeters measure both milliamps and 10-amp motor surges safely using one sensitive galvanometer core paired with low-resistance copper shunts (ammeter mode) and high-resistance series multipliers (voltmeter mode).",
    formulas_markdown: String.raw`- **Series Resistors** (same $I$): $R_{\text{eq}} = R_1 + R_2 + \dots$
- **Parallel Resistors** (same $V$): $\dfrac{1}{R_{\text{eq}}} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dots$ (two resistors: $R_{\text{eq}} = \dfrac{R_1 R_2}{R_1 + R_2}$).
- **Galvanometer $\to$ Ammeter** (low parallel **shunt** $S$): $S = \dfrac{I_g R_g}{I - I_g}$.
- **Galvanometer $\to$ Voltmeter** (high series **multiplier** $R_s$): $R_s = \dfrac{V}{I_g} - R_g$.`,
    content_markdown: String.raw`## Why It Matters

Household lights sit in **parallel** so turning off your bedroom lamp never plunges the kitchen into darkness—and every socket gets full $220\text{ V}$. Meanwhile, converting delicate microamp meter needles into rugged multi-range ammeters and voltmeters uses just two tiny resistor tricks!

## Series vs. Parallel Resistors

- **Series**: Identical current flows through every resistor; voltages add up; $R_{\text{eq}} = R_1 + R_2$ grows larger.
- **Parallel**: Identical voltage sits across every branch; currents add up; $1/R_{\text{eq}} = 1/R_1 + 1/R_2$ shrinks **smaller** than the smallest branch!

## Converting a Galvanometer into an Ammeter or Voltmeter

A sensitive moving-coil galvanometer deflects full scale at tiny current $I_g$ with coil resistance $R_g$:

| Target Meter | Connection in Circuit | Internal Conversion | Ideal Resistance |
| :--- | :--- | :--- | :--- |
| **Ammeter** (measures $I$) | **Series** with branch | Add tiny **parallel shunt $S = \dfrac{I_g R_g}{I - I_g}$** | Nearly **$0\text{ }\Omega$** |
| **Voltmeter** (measures $V$) | **Parallel** across component | Add huge **series multiplier $R_s = \dfrac{V}{I_g} - R_g$** | Nearly **$\infty$** |

Because the shunt bypasses almost all current safely around the delicate coil, a $5\text{ mA}$ coil easily reads $1\text{ A}$, $10\text{ A}$, or $100\text{ A}$!

## Real-Life Scientific Context

Every technician's handheld multimeter switches internal shunts and multipliers behind its rotary dial. Accidentally plugging an ammeter **across** a wall outlet (in parallel) creates a near-short-circuit surge—which is why quality multimeters protect the amp jack with fast-blow fuses.

## Worked Numerical Problems

### Worked Example 1: Mixed Resistor Network

**Problem:** A $6.0\text{ }\Omega$ and $3.0\text{ }\Omega$ resistor connect in parallel, and that group connects in series with a $4.0\text{ }\Omega$ resistor across a $12.0\text{ V}$ battery. Find total current and each branch current.

**Calculation:**

- Parallel group: $R_p = \dfrac{6.0 \times 3.0}{6.0 + 3.0} = 2.0\text{ }\Omega$.
- Total: $R_{\text{eq}} = 4.0 + 2.0 = 6.0\text{ }\Omega \implies I = \dfrac{12.0}{6.0} = 2.0\text{ A}$.
- Voltage across parallel group: $V_p = I R_p = 2.0(2.0) = 4.0\text{ V}$.
- Branches: $I_{6\Omega} = \dfrac{4.0}{6.0} = 0.67\text{ A}$, $\quad I_{3\Omega} = \dfrac{4.0}{3.0} = 1.33\text{ A}$ (sum $= 2.00\text{ A}$!).

**Final Answer:** Total **$2.0\text{ A}$**; branches **$0.67\text{ A}$** ($6\text{ }\Omega$) and **$1.33\text{ A}$** ($3\text{ }\Omega$).

### Worked Example 2: Shunt to Build an Ammeter

**Problem:** A galvanometer ($R_g = 20\text{ }\Omega$) shows full-scale deflection for $I_g = 5.0\text{ mA}$. What shunt resistance $S$ converts it into an ammeter reading up to $I = 1.005\text{ A}$?

**Calculation:**

$$S = \frac{I_g R_g}{I - I_g} = \frac{(0.005)(20)}{1.005 - 0.005} = \frac{0.10}{1.00} = 0.10\text{ }\Omega$$

**Final Answer:** Connect **$0.10\text{ }\Omega$ in parallel** with the galvanometer.

### Worked Example 3: Multiplier to Build a Voltmeter

**Problem:** Using the exact same galvanometer ($R_g = 20\text{ }\Omega$, $I_g = 5.0\text{ mA}$), what series resistor $R_s$ converts it to read up to $V = 10.0\text{ V}$?

**Calculation:**

$$R_s = \frac{V}{I_g} - R_g = \frac{10.0}{0.005} - 20 = 2000 - 20 = 1980\text{ }\Omega$$

**Final Answer:** Connect **$1980\text{ }\Omega$ in series** with the galvanometer.

## Common Mistakes & Checkpoints

- **Connecting an ammeter in parallel or a voltmeter in series**: Reversing connections either blows the fuse (ammeter) or blocks circuit current completely (voltmeter)!
- **Forgetting to subtract $R_g$ in $R_s = V/I_g - R_g$** or $I_g$ in $S = I_g R_g / (I - I_g)$.`,
  },
  {
    code: "13.3",
    slug: "ep-13-3-emf-internal-resistance-joule-heating",
    title: "EMF, Internal Resistance, Grouping of Cells & Joule's Law of Heating",
    summary:
      "Distinguish open-circuit EMF from terminal voltage, arrange cells for optimal current, and calculate resistive heating power and energy.",
    estimated_minutes: 23,
    real_life_example:
      "An aging car battery still tests 12.6 V with no load yet fails to crank the starter motor because elevated internal resistance r causes terminal voltage V = E - Ir to collapse under heavy starting current—while electric kettles harness Joule heating I^2 R intentionally.",
    formulas_markdown: String.raw`- **EMF & Terminal Voltage**: $V = \mathcal{E} - Ir$ (discharging); $V = \mathcal{E} + Ir$ (charging); $I = \dfrac{\mathcal{E}}{R + r}$.
- **Grouping $n$ Identical Cells ($\mathcal{E}, r$)**:
  - Series: $I = \dfrac{n\mathcal{E}}{R + nr}$ (best when $R \gg r$).
  - Parallel: $I = \dfrac{\mathcal{E}}{R + r/n}$ (best when $R \ll r$).
- **Maximum Power Transfer**: Occurs when external load equals internal resistance ($R = r$), giving $P_{\max} = \dfrac{\mathcal{E}^2}{4r}$.
- **Joule's Law of Heating & Power**: $H = I^2 R t = \dfrac{V^2}{R}t = VIt$, $\quad P = VI = I^2 R = \dfrac{V^2}{R}$.`,
    content_markdown: String.raw`## Why It Matters

Why do car headlights dim briefly the instant you turn the starter key? Why do space heaters glow bright orange while thick copper extension cords stay cool? Internal battery resistance and **Joule's Law of Heating** explain both—along with why grid transmission uses ultra-high voltage!

## EMF, Internal Resistance & Cell Grouping

A battery's **EMF ($\mathcal{E}$)** is the total energy supplied per coulomb (measured on open circuit, $I = 0$). Inside any real cell, chemical electrolyte opposes current with **internal resistance $r$**:

$$I = \frac{\mathcal{E}}{R + r}, \qquad V_{\text{terminal}} = \mathcal{E} - Ir$$

- **Series cells**: Boosts voltage ($n\mathcal{E}$) and works best when external load $R \gg r$.
- **Parallel cells**: Keeps voltage $\mathcal{E}$ steady while slashing combined resistance to $r/n$ (ideal for heavy high-current loads where $R \ll r$).

## Joule's Law of Heating

As electrons collide with vibrating metal ions, electrical work turns into heat at rate:

$$P = VI = I^2 R = \frac{V^2}{R}, \qquad H = I^2 R t$$

Electric kettles and toasters pick high-resistance **nichrome** alloys so heat concentrates inside the coil rather than the low-resistance copper wall wiring! Meanwhile, power grids step voltage way *up* so the same megawatts move at tiny current $I$, slashing line waste ($I^2 R_{\text{line}}$) dramatically.

## Real-Life Scientific Context

A circuit breaker or fuse is deliberately a short strip rated to heat and melt/trip before household wiring insulation overheats from excessive $I^2 R$ current during a short circuit.

## Worked Numerical Problems

### Worked Example 1: Real Battery Terminal Voltage & Efficiency

**Problem:** A battery has $\mathcal{E} = 12.0\text{ V}$ and internal resistance $r = 1.0\text{ }\Omega$, connected across a $R = 5.0\text{ }\Omega$ load. Find current $I$, terminal voltage $V$, useful power, wasted internal power, and efficiency.

**Calculation:**

- $I = \dfrac{12.0}{5.0 + 1.0} = 2.0\text{ A}$.
- $V = \mathcal{E} - Ir = 12.0 - 2.0(1.0) = 10.0\text{ V}$.
- $P_{\text{load}} = I^2 R = (4)(5.0) = 20.0\text{ W}$; $P_{\text{lost}} = I^2 r = 4.0\text{ W}$.
- Efficiency $= \dfrac{20.0}{20.0 + 4.0} \times 100\% = 83.3\%$.

**Final Answer:** **$I = 2.0\text{ A}$**, **$V = 10.0\text{ V}$**, useful **$20.0\text{ W}$**, wasted **$4.0\text{ W}$**, efficiency **$83.3\%$**.

### Worked Example 2: Heating Water in an Electric Kettle

**Problem:** A $2000\text{ W}$ electric kettle heats $1.0\text{ kg}$ of water ($c = 4186\text{ J/(kg}\cdot\text{K)}$) from $20^\circ\text{C}$ to $100^\circ\text{C}$. Assuming $100\%$ heat transfer, how long does boiling take?

**Calculation:**

$$Q = mc\Delta T = (1.0)(4186)(80) = 334{,}880\text{ J}$$

$$t = \frac{Q}{P} = \frac{334{,}880}{2000} = 167.4\text{ s} \approx 2.79\text{ min}$$

**Final Answer:** Approximately **$167\text{ s}$** (**$2\text{ min }47\text{ s}$**).

## Common Mistakes & Checkpoints

- **Calling EMF a force**: EMF is **energy per unit charge** (volts), NOT newtons!
- **Applying $P = V^2/R$ blindly to compare series bulbs**: In **series**, $I$ is identical so use **$I^2 R$** (higher $R$ glows brighter!); in **parallel**, $V$ is identical so use **$V^2/R$** (lower $R$ glows brighter!).`,
  },
  {
    code: "13.4",
    slug: "ep-13-4-kirchhoff-wheatstone-potentiometer",
    title: "Kirchhoff's Laws, Wheatstone Bridge, Meter Bridge & Potentiometer",
    summary:
      "Solve multi-loop networks systematically using junction and loop rules and measure unknown resistance or EMF via balanced bridges.",
    estimated_minutes: 23,
    real_life_example:
      "Digital bathroom scales and bridge-safety stress monitors embed tiny foil strain gauges inside a Wheatstone bridge so sub-millimeter flexing unbalances the bridge and registers as a crisp millivolt signal.",
    formulas_markdown: String.raw`- **Kirchhoff's Current Law (KCL, charge conservation)**: $\sum I_{\text{in}} = \sum I_{\text{out}}$ at any junction.
- **Kirchhoff's Voltage Law (KVL, energy conservation)**: $\sum \Delta V = 0$ around any closed loop.
- **Balanced Wheatstone Bridge** ($I_g = 0$): $\dfrac{P}{Q} = \dfrac{R}{S} \implies S = \dfrac{QR}{P}$.
- **Meter Bridge** (100 cm uniform wire, balance length $l$ from left): $\dfrac{X}{R} = \dfrac{l}{100 - l}$.
- **Potentiometer EMF Comparison**: $\dfrac{\mathcal{E}_1}{\mathcal{E}_2} = \dfrac{l_1}{l_2}$; internal resistance $r = R\left(\dfrac{l_1}{l_2} - 1\right)$.`,
    content_markdown: String.raw`## Why It Matters

Multi-battery solar arrays, car electrical harnesses, and sensor boards rarely boil down to neat series-parallel pairs. **Kirchhoff's two laws** solve *any* linear circuit cleanly, while **null-deflection bridges** (Wheatstone, meter bridge, potentiometer) measure resistance and EMF without disturbing the circuit they inspect!

## Kirchhoff's Two Laws

1. **Junction Rule (KCL)**: Charge never piles up at a node, so total current entering equals total current leaving: $\sum I_{\text{in}} = \sum I_{\text{out}}$.
2. **Loop Rule (KVL)**: Walking around any closed path returns you to the starting potential, so signed voltage rises plus drops sum strictly to zero: $\sum \Delta V = 0$.

*(Tip: Follow a chosen loop direction—crossing a battery $-$ to $+$ is $+\mathcal{E}$; crossing a resistor along assumed current is $-IR$.)*

## Balanced Bridges and Potentiometers

| Instrument | Null Condition | Working Relation | Why Null Beats Ordinary Meter |
| :--- | :--- | :--- | :--- |
| **Wheatstone Bridge** | $I_g = 0$ across diagonal | $\dfrac{P}{Q} = \dfrac{R}{S}$ | Zero galvanometer load current |
| **Meter Bridge** | Sliding jockey hits $I_g = 0$ at $l\text{ cm}$ | $\dfrac{X}{R} = \dfrac{l}{100 - l}$ | Wire resistance/length ratio cancels |
| **Potentiometer** | Cell draws $I = 0$ at balance $l$ | $\dfrac{\mathcal{E}_1}{\mathcal{E}_2} = \dfrac{l_1}{l_2}$ | Measures true **open-circuit EMF** |

## Real-Life Scientific Context

Electronic weigh scales, wind-tunnel force balances, and bridge girders rely on **Wheatstone bridges** paired with stretch-sensitive strain gauges: a change in length of just parts per million shifts resistance slightly and creates an immediately readable imbalance voltage!

## Worked Numerical Problems

### Worked Example 1: Balancing a Wheatstone Bridge

**Problem:** In a Wheatstone bridge, $P = 10\text{ }\Omega$, $Q = 20\text{ }\Omega$, and $R = 15\text{ }\Omega$. Find the unknown resistance $S$ when the central galvanometer reads zero.

**Calculation:**

$$\frac{P}{Q} = \frac{R}{S} \implies S = \frac{QR}{P} = \frac{20 \times 15}{10} = 30\text{ }\Omega$$

**Final Answer:** **$S = 30\text{ }\Omega$**.

### Worked Example 2: Meter Bridge Measurement

**Problem:** An unknown resistor $X$ sits in the left gap of a meter bridge and a standard $R = 12.0\text{ }\Omega$ sits in the right gap. The null point falls at $l = 40.0\text{ cm}$ from the left end. Calculate $X$.

**Calculation:**

$$X = R\frac{l}{100 - l} = 12.0\left(\frac{40.0}{60.0}\right) = 8.0\text{ }\Omega$$

**Final Answer:** **$X = 8.0\text{ }\Omega$**.

### Worked Example 3: Comparing Two Cells via Potentiometer

**Problem:** A standard cell of $\mathcal{E}_1 = 1.50\text{ V}$ balances a potentiometer wire at $l_1 = 60.0\text{ cm}$. An unknown cell balances at $l_2 = 48.0\text{ cm}$. Find $\mathcal{E}_2$.

**Calculation:**

$$\mathcal{E}_2 = \mathcal{E}_1\frac{l_2}{l_1} = 1.50\left(\frac{48.0}{60.0}\right) = 1.20\text{ V}$$

**Final Answer:** **$\mathcal{E}_2 = 1.20\text{ V}$**.

## Common Mistakes & Checkpoints

- **Thinking a negative current solution means an algebra error**: It simply means actual current flows **opposite** your initial arrow—magnitude stays completely right!
- **Saying an ordinary voltmeter measures true EMF**: Any voltmeter draws a tiny current $I$, reading $\mathcal{E} - Ir < \mathcal{E}$; only a balanced **potentiometer** reads true $\mathcal{E}$.`,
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
  console.log("\n=== Elementary Physics Part 4 Verification Table ===");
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part4.mjs"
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
    .in("module_number", [11, 12, 13]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 11-13 for elementary-physics.");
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
  console.log("All 12 Elementary Physics sub-modules (11.1-13.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
