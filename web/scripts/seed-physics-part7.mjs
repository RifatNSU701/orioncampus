import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 7 Content Seeder (Phase 2, Modules 20-21, Sub-Modules 20.1-21.4).
 * Includes end-of-run 84/84 completeness audit against Supabase.
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part7.mjs
 *   cd web && node scripts/seed-physics-part7.mjs --dry-run
 */

const DRY_RUN = process.argv.includes("--dry-run");
const COURSE_SLUG = "elementary-physics";
const MIN_CONTENT_CHARS = 2200;
const EXPECTED_TOTAL_SUB_MODULES = 84;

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
// Module Chapter Overviews (M20 - M21)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 20,
    overviewSlug: "ep-m20-overview",
    title: "Semiconductor and Electronics",
    summary:
      "Understand energy bands, doping, p-n junction diodes, rectifiers, bipolar transistors, binary/hex number systems, and digital logic gates across four lessons (20.1-20.4).",
    content_markdown: String.raw`## Chapter Overview: Semiconductor and Electronics

Modern computing, smartphones, LED illumination, solar cells, and medical monitors exist because physicists learned how to tune electrical conductivity inside **silicon crystals** down to parts per billion—turning sand into one-way valves (diodes), signal amplifiers, and billions of ultra-fast microscopic binary switches.

### How the Four Sub-Modules Connect

1. **20.1 Energy Bands in Solids, Intrinsic & Extrinsic Semiconductors** contrasts metals, insulators, and semiconductors by bandgap width and explains how trace donor and acceptor atoms multiply conductivity.
2. **20.2 p-n Junction Diode, Biasing Characteristics & Rectification** traces the depletion layer under forward and reverse bias and turns wall AC into smooth DC inside half-wave and full-wave rectifiers.
3. **20.3 Bipolar Junction Transistors and Amplifier / Switch Operation** links base, emitter, and collector currents through gain factors $\alpha$ and $\beta$, powering both audio amplifiers and digital switches.
4. **20.4 Number Systems and Digital Logic Gates** translates decimal data into binary and hexadecimal representations and implements Boolean algebra using AND, OR, NOT, NAND, NOR, and XOR gates.

### Study Strategy

Anchor every electronic circuit in one physical picture: **forward bias shrinks the depletion barrier** so charges flood across, while **reverse bias widens it** and seals the junction shut!`,
    key_takeaways: [
      "Semiconductor band gaps (~1.1 eV for silicon) allow doping and temperature to control conductivity precisely.",
      "p-n junction diodes conduct strongly under forward bias and convert AC into pulsating DC via rectification.",
      "For a BJT, I_E = I_B + I_C with beta = alpha / (1 - alpha) linking base control to collector current.",
      "NAND and NOR are universal logic gates capable of constructing any Boolean logic circuit.",
    ],
  },
  {
    moduleNumber: 21,
    overviewSlug: "ep-m21-overview",
    title: "Astrophysics",
    summary:
      "Survey cosmic distance scales, telescopes, stellar evolution, compact remnants, galaxies, Hubble expansion, Big Bang cosmology, CMB, dark matter, and dark energy across four lessons (21.1-21.4).",
    content_markdown: String.raw`## Chapter Overview: Astrophysics

Astrophysics brings every principle learned across this entire curriculum—gravity, thermodynamics, electromagnetism, optics, nuclear fusion, and relativity—to bear on the grandest laboratory imaginable: the **observable universe**.

### How the Four Sub-Modules Connect

1. **21.1 Astronomical Scales, Telescopes & Celestial Observation** defines AU, light-years, and parsecs alongside optical, radio, and space-based observatories peering across the electromagnetic spectrum.
2. **21.2 Stellar Evolution: Main Sequence, Red Giants, White Dwarfs, Neutron Stars & Black Holes** follows a star's mass-driven lifecycle from hydrogen fusion to dense remnants and event horizons.
3. **21.3 Galaxies, Hubble's Law & Expansion of the Universe** classifies galaxy morphologies and translates cosmological redshift into recession speed and expansion age.
4. **21.4 Big Bang Cosmology, Cosmic Microwave Background, Dark Matter & Dark Energy** synthesizes the observational pillars behind modern cosmology and highlights the invisible majority of cosmic mass-energy.

### Study Strategy

Keep cosmic **distance scales** grounded by ratios: $1\text{ pc} \approx 3.26\text{ ly} \approx 206{,}265\text{ AU}$, and remember Hubble's law reflects **expanding space itself**, not galaxies hurtling through a static room.`,
    key_takeaways: [
      "Stellar parallax defines the parsec: d(pc) = 1 / p(arcsec).",
      "A star's initial mass decides its remnant: white dwarf, neutron star, or black hole (with event horizon R_s = 2GM / c^2).",
      "Hubble's law v = H_0 d connects galactic recession velocity to distance and yields an expansion timescale t_H ~ 1 / H_0.",
      "The 2.725 K Cosmic Microwave Background, expanding galaxies, and light-element abundances confirm Big Bang cosmology.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 8 Full Textbook-Grade Sub-Modules (20.1 - 21.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  {
    code: "20.1",
    slug: "ep-20-1-energy-bands-intrinsic-extrinsic",
    title: "Energy Bands in Solids, Intrinsic & Extrinsic Semiconductors",
    summary:
      "Contrast conductors, insulators, and semiconductors using band gaps and examine how donor and acceptor doping shape conductivity.",
    estimated_minutes: 22,
    real_life_example:
      "Every smartphone processor starts as ultra-pure crystalline silicon (99.9999999% pure) into which engineers implant trace phosphorus or boron atoms—changing conductivity by millions of times inside nanometer-wide transistor channels.",
    formulas_markdown: String.raw`- **Silicon Band Gap (300 K)**: $E_g \approx 1.12\text{ eV}$ ($\lambda_{\max} = \dfrac{hc}{E_g} \approx 1108\text{ nm}$).
- **Germanium Band Gap (300 K)**: $E_g \approx 0.67\text{ eV}$.
- **Mass-Action Law** (thermal equilibrium): $n \cdot p = n_i^2$.
- **Charge Neutrality**: $n + N_A^- = p + N_D^+$ ($n \approx N_D$ in n-type; $p \approx N_A$ in p-type).
- **Cutoff Wavelength for Optical Excitation**: $\lambda_{\max} = \dfrac{hc}{E_g}$.`,
    content_markdown: String.raw`## Why It Matters

Why does copper carry electricity effortlessly, glass block it completely, and **silicon** switch smoothly between blocking and conducting depending on temperature, light, or trace impurities? The answer lies in how neighboring atoms merge their discrete electron orbits into continuous **energy bands**.

## Energy Bands & Forbidden Gap ($E_g$)

When billions of atoms pack tightly into a crystal lattice, electron levels broaden into two key bands separated by a **forbidden energy gap ($E_g$)**:

- **Valence Band**: Highest band occupied by tightly bound bonding electrons.
- **Conduction Band**: Higher band where electrons roam freely as mobile current carriers.

| Solid Type | Band Gap ($E_g$) | Room-Temp Behavior | Temperature Effect on Resistance |
| :--- | :--- | :--- | :--- |
| **Conductor (Metal)** | Overlapping ($E_g = 0$) | Abundant free electrons | Resistance **rises** as $T$ rises |
| **Semiconductor (Si, Ge)** | Narrow ($0.6\text{–}1.5\text{ eV}$) | Moderate thermally excited pairs | Resistance **falls** as $T$ rises |
| **Insulator (Glass, Diamond)** | Wide ($> 5\text{ eV}$) | Virtually no free electrons | Remains very high |

## Intrinsic vs. Extrinsic Semiconductors

In a pure (**intrinsic**) silicon crystal, thermal energy snaps occasional covalent bonds, releasing equal numbers of free **electrons ($n$)** and empty positively behaving **holes ($p$)** ($n = p = n_i$).

Adding roughly **1 impurity atom per million silicon atoms** (**doping**) creates an **extrinsic** semiconductor with dramatically boosted conductivity:

- **n-Type (Negative Majority)**: Dope silicon (4 valence $e^-$) with **pentavalent donors** (5 valence $e^-$: phosphorus, arsenic, antimony). Four electrons bond; the 5th breaks free effortlessly ($n \gg p$, majority = **electrons**, minority = **holes**).
- **p-Type (Positive Majority)**: Dope silicon with **trivalent acceptors** (3 valence $e^-$: boron, aluminum, gallium). Each missing bond creates a mobile **hole** ($p \gg n$, majority = **holes**, minority = **electrons**).

*(Crucial note: Both n-type and p-type crystals remain **electrically neutral** overall—every donated electron balances a fixed positive donor ion inside the crystal!)*

## Real-Life Scientific Context

Because silicon's bandgap sits at $E_g = 1.12\text{ eV}$, infrared and visible photons carry enough energy to liberate charge carriers inside **solar cells** and **camera sensors**. Meanwhile, wide-bandgap materials like **gallium nitride (GaN)** ($3.4\text{ eV}$) power brilliant blue/white LED bulbs and compact high-efficiency fast laptop chargers!

## Worked Numerical Problems

### Worked Example 1: Longest Wavelength Absorbed by Silicon

**Problem:** Pure silicon has band gap $E_g = 1.12\text{ eV}$. Find the longest photon wavelength $\lambda_{\max}$ capable of exciting an electron from the valence band into the conduction band.

**Calculation:**

$$E_g = (1.12)(1.602 \times 10^{-19}) = 1.794 \times 10^{-19}\text{ J}$$

$$\lambda_{\max} = \frac{hc}{E_g} = \frac{(6.626 \times 10^{-34})(3.00 \times 10^8)}{1.794 \times 10^{-19}} = 1.108 \times 10^{-6}\text{ m} = 1108\text{ nm}$$

**Final Answer:** **$\lambda_{\max} = 1108\text{ nm}$** (near-infrared; silicon absorbs all visible sunlight cleanly!).

### Worked Example 2: Majority & Minority Carriers in Doped Silicon

**Problem:** At $300\text{ K}$, intrinsic silicon has $n_i = 1.5 \times 10^{16}\text{ m}^{-3}$. It is doped with donor concentration $N_D = 5.0 \times 10^{21}\text{ m}^{-3}$. Identify the semiconductor type and calculate electron and hole concentrations.

**Calculation:**

- Donor doping $\implies$ **n-type** semiconductor; $n \approx N_D = 5.0 \times 10^{21}\text{ m}^{-3}$.
- Mass-action law: $p = \dfrac{n_i^2}{n} = \dfrac{(1.5 \times 10^{16})^2}{5.0 \times 10^{21}} = \dfrac{2.25 \times 10^{32}}{5.0 \times 10^{21}} = 4.5 \times 10^{10}\text{ m}^{-3}$.

**Final Answer:** **n-type**, **$n = 5.0 \times 10^{21}\text{ m}^{-3}$** (majority), **$p = 4.5 \times 10^{10}\text{ m}^{-3}$** (minority).

## Common Mistakes & Checkpoints

- **Calling an n-type crystal "negatively charged"**: Total protons still equal total electrons—it is electrically **neutral**!
- **Saying semiconductor resistance rises when heated**: Heating creates far more electron-hole pairs, so semiconductor resistance **decreases** (the opposite of metals).`,
  },
  {
    code: "20.2",
    slug: "ep-20-2-pn-junction-diode-rectification",
    title: "p-n Junction Diode, Biasing Characteristics & Rectification",
    summary:
      "Trace depletion-zone behavior under forward and reverse bias and convert AC signals to DC using half-wave and full-wave rectifiers.",
    estimated_minutes: 22,
    real_life_example:
      "Every phone charger brick starts with a four-diode full-wave bridge rectifier flipping oscillating wall AC into smooth pulsating DC, while light-emitting diodes (LEDs) turn forward-bias carrier recombination directly into energy-saving home lighting.",
    formulas_markdown: String.raw`- **Typical Barrier / Knee Voltage**: $V_k \approx 0.7\text{ V}$ (Si), $\quad \approx 0.3\text{ V}$ (Ge).
- **Dynamic (AC) Resistance**: $r_d = \dfrac{\Delta V}{\Delta I}$.
- **Half-Wave Rectifier** (sinusoidal peak $V_m$): $V_{\text{dc}} = \dfrac{V_m}{\pi} \approx 0.318\,V_m$; ripple frequency $= f$.
- **Full-Wave / Bridge Rectifier**: $V_{\text{dc}} = \dfrac{2V_m}{\pi} \approx 0.637\,V_m$; ripple frequency $= 2f$.`,
    content_markdown: String.raw`## Why It Matters

Join a p-type slice seamlessly to an n-type slice inside one continuous crystal and something extraordinary appears: a **one-way electrical valve** called a **p-n junction diode**. Electricity flows easily one direction yet hits an invisible wall in reverse—turning wall AC into battery-charging DC and protecting delicate circuits from backwards batteries.

## Depletion Region & Biasing

Right at the boundary, excess electrons from the n-side diffuse across into holes on the p-side, leaving behind bare fixed ions—creating a carrier-free **depletion region** with a built-in electric field (**barrier potential $\approx 0.7\text{ V}$** in silicon, $0.3\text{ V}$ in germanium).

| Bias Mode | Battery Connection | Depletion Width | Current Flow |
| :--- | :--- | :--- | :--- |
| **Forward Bias** | $+$ to **p-side**, $-$ to **n-side** | **Shrinks** | Large current once $V > V_k$ (~$0.7\text{ V}$ Si) |
| **Reverse Bias** | $+$ to **n-side**, $-$ to **p-side** | **Widens** | Tiny leakage ($\mu\text{A}$/$\text{nA}$) until breakdown |

Because the diode's $I\text{-}V$ curve rises sharply past the knee voltage rather than straight like a resistor, engineers measure local **dynamic resistance $r_d = \Delta V / \Delta I$**.

## Half-Wave vs. Full-Wave Rectification

Converting alternating current (**AC**) into direct current (**DC**) is called **rectification**:

- **Half-wave rectifier (1 diode)**: Conducts only on positive half-cycles, clipping negative halves off completely. Simple, but wastes half the wave ($V_{\text{dc}} = V_m / \pi$, output ripple $= f$).
- **Full-wave bridge rectifier (4 diodes)**: Routes *both* positive and negative half-cycles through the load in the same direction, doubling DC output ($V_{\text{dc}} = 2V_m / \pi$, ripple $= 2f$). Adding a **smoothing capacitor** in parallel fills the dips into nearly flat DC!

## Real-Life Scientific Context

Beyond power-adapter bridge rectifiers, specialized p-n junctions work everywhere: **LEDs** emit photons when forward-biased electrons fall into holes; **photodiodes** detect fiber-optic laser pulses under reverse bias; and **Zener diodes** operate safely in reverse breakdown to clamp steady reference voltages inside power regulators!

## Worked Numerical Problems

### Worked Example 1: Silicon Diode Dynamic Resistance

**Problem:** Under forward bias, raising voltage across a silicon diode from $0.70\text{ V}$ to $0.75\text{ V}$ increases forward current from $5.0\text{ mA}$ to $25.0\text{ mA}$. Calculate its dynamic resistance $r_d$.

**Calculation:**

$$r_d = \frac{\Delta V}{\Delta I} = \frac{0.75 - 0.70}{(25.0 - 5.0) \times 10^{-3}} = \frac{0.050}{0.020} = 2.50\text{ }\Omega$$

**Final Answer:** **$r_d = 2.50\text{ }\Omega$**.

### Worked Example 2: Half-Wave vs. Full-Wave DC Output

**Problem:** An ideal transformer secondary supplies $V_{\text{rms}} = 12.0\text{ V}$ at $50\text{ Hz}$ to a load. Assuming ideal diodes, find peak voltage $V_m$, average DC output, and ripple frequency for (a) half-wave and (b) full-wave bridge rectifiers.

**Calculation:**

- Peak voltage: $V_m = \sqrt{2}\,V_{\text{rms}} = 1.414(12.0) \approx 16.97\text{ V}$.
- (a) Half-wave: $V_{\text{dc}} = \dfrac{16.97}{\pi} = 5.40\text{ V}$; ripple frequency $= 50\text{ Hz}$.
- (b) Full-wave bridge: $V_{\text{dc}} = \dfrac{2(16.97)}{\pi} = 10.80\text{ V}$; ripple frequency $= 100\text{ Hz}$.

**Final Answer:** **(a) $5.40\text{ V}$, $50\text{ Hz}$**; **(b) $10.80\text{ V}$, $100\text{ Hz}$**.

## Common Mistakes & Checkpoints

- **Calling raw rectifier output "pure constant DC"**: Without a filter capacitor or regulator, output is **pulsating DC** (one-way polarity, still rippling up and down).
- **Forgetting the factor of 2 in bridge ripple frequency**: Flipping both halves makes full-wave pulses occur **twice** per AC cycle ($100\text{ Hz}$ from a $50\text{ Hz}$ line).`,
  },
  {
    code: "20.3",
    slug: "ep-20-3-bjt-transistors-amplifier-switch",
    title: "Bipolar Junction Transistors and Amplifier / Switch Operation",
    summary:
      "Relate emitter, base, and collector currents through alpha and beta gain and use transistors as digital switches or linear amplifiers.",
    estimated_minutes: 23,
    real_life_example:
      "A tiny microamp ripple from a guitar pickup or microphone controls a hundred-times-larger collector current inside a BJT amplifier stage to drive speakers—and switching transistors toggle between OFF and ON billions of times per second inside logic chips.",
    formulas_markdown: String.raw`- **Fundamental Current Law**: $I_E = I_B + I_C$.
- **Common-Base Current Gain ($\alpha$)**: $\alpha = \dfrac{I_C}{I_E}$ (typically $0.95\text{–}0.995 < 1$).
- **Common-Emitter Current Gain ($\beta$)**: $\beta = \dfrac{I_C}{I_B}$ (typically $20\text{–}300$).
- **Link Between $\alpha$ and $\beta$**: $\beta = \dfrac{\alpha}{1 - \alpha}$, $\quad \alpha = \dfrac{\beta}{1 + \beta}$.
- **CE Voltage Gain** (load $R_L$, input $R_{\text{in}}$): $A_v = \beta\dfrac{R_L}{R_{\text{in}}}$.`,
    content_markdown: String.raw`## Why It Matters

If a diode is a one-way check valve, a **transistor** is a **power steering faucet**: twisting a light control trickle at the **base** opens or closes a torrential current running from **collector to emitter**. That single ability—amplifying faint analog signals and snapping cleanly between ON and OFF—ranks among the most transformative inventions of human history.

## BJT Structure: NPN & PNP

A **bipolar junction transistor (BJT)** sandwiches an ultra-thin, lightly doped **Base (B)** between a heavily doped **Emitter (E)** and a wide **Collector (C)**. In normal **active-mode amplification**:

- The **Emitter-Base junction** is **forward-biased** (injecting carriers generously).
- The **Collector-Base junction** is **reverse-biased** (sweeping nearly all carriers into the collector!).

Because the base is razor-thin, over $95\%$ of emitter current sails right past the base into the collector:

$$I_E = I_B + I_C, \qquad \alpha = \frac{I_C}{I_E}, \qquad \beta = \frac{I_C}{I_B}, \qquad \beta = \frac{\alpha}{1 - \alpha}$$

## Two Operating Roles: Amplifier vs. Switch

| BJT Region | EB / CB Biasing | Practical Role |
| :--- | :--- | :--- |
| **Cutoff** | Both reverse-biased ($I_B = 0$) | **Open Switch** (OFF; $I_C \approx 0$) |
| **Active** | EB forward, CB reverse | **Linear Amplifier** ($I_C = \beta I_B$) |
| **Saturation** | Both forward-biased | **Closed Switch** (ON; max $I_C$, tiny $V_{CE}$) |

In a **common-emitter (CE) amplifier**, a tiny oscillating base signal $\Delta I_B$ produces a large inverted swing $\Delta I_C = \beta\Delta I_B$ through load resistor $R_L$, yielding strong **voltage gain $A_v = \beta(R_L / R_{\text{in}})$** and huge power gain!

## Real-Life Scientific Context

Hearing aids, stadium PA mixers, and sensor interface boards rely on linear transistor amplification to boost millivolt signals cleanly above noise. Meanwhile, driving a transistor strictly between **cutoff (0)** and **saturation (1)** turns it into a crisp **digital switch**—the ancestor of modern CMOS logic inside every CPU and memory module!

## Worked Numerical Problems

### Worked Example 1: Finding $\beta$, Collector & Base Currents

**Problem:** A transistor has $\alpha = 0.980$ and emitter current $I_E = 10.0\text{ mA}$. Calculate $\beta$, collector current $I_C$, and base current $I_B$.

**Calculation:**

- $\beta = \dfrac{\alpha}{1 - \alpha} = \dfrac{0.980}{1 - 0.980} = \dfrac{0.980}{0.020} = 49.0$.
- $I_C = \alpha I_E = (0.980)(10.0\text{ mA}) = 9.80\text{ mA}$.
- $I_B = I_E - I_C = 10.0 - 9.80 = 0.20\text{ mA}$ (check: $I_C / I_B = 9.80 / 0.20 = 49.0$!).

**Final Answer:** **$\beta = 49.0$**, **$I_C = 9.80\text{ mA}$**, **$I_B = 0.20\text{ mA}$**.

### Worked Example 2: Common-Emitter Voltage Gain

**Problem:** A CE amplifier uses a transistor with $\beta = 80$, input resistance $R_{\text{in}} = 1.0\text{ k}\Omega$, and collector load resistor $R_L = 4.0\text{ k}\Omega$. Find voltage gain $A_v$ and output AC voltage for a $15\text{ mV}$ microphone input.

**Calculation:**

$$A_v = \beta\frac{R_L}{R_{\text{in}}} = 80\left(\frac{4.0}{1.0}\right) = 320$$

$$V_{\text{out}} = A_v V_{\text{in}} = (320)(0.015\text{ V}) = 4.80\text{ V}$$

**Final Answer:** **$A_v = 320$** (inverted $180^\circ$ in phase), **$V_{\text{out}} = 4.80\text{ V}$**.

## Common Mistakes & Checkpoints

- **Thinking $\alpha$ can exceed $1$**: Since $I_C < I_E$ always ($I_E = I_B + I_C$), **$\alpha$ is strictly less than $1$** (typically $0.95\text{–}0.995$).
- **Confusing energy conservation with amplification**: A transistor does **not** create energy—it modulates energy supplied by the **DC power rail** using the small input signal.`,
  },
  {
    code: "20.4",
    slug: "ep-20-4-number-systems-digital-logic-gates",
    title: "Number Systems and Digital Logic Gates",
    summary:
      "Convert between binary, decimal, and hexadecimal values and build truth tables for AND, OR, NOT, NAND, NOR, and XOR logic gates.",
    estimated_minutes: 23,
    real_life_example:
      "Every photo, text message, web color code (#1B3B8C in hexadecimal!), and CPU arithmetic instruction is stored as binary 0s and 1s processed by billions of nanoscopic AND, OR, NOT, NAND, and XOR logic gates switching cleanly against electrical noise.",
    formulas_markdown: String.raw`- **Positional Value** (base $b$): $(d_k \dots d_1 d_0)_b = \sum d_i\,b^i$.
- **Bases**: Decimal ($b=10$: $0\text{–}9$), Binary ($b=2$: $0, 1$), Hexadecimal ($b=16$: $0\text{–}9, A\text{–}F$ where $A=10 \dots F=15$).
- **De Morgan's Theorems**: $\overline{A \cdot B} = \overline{A} + \overline{B}$, $\quad \overline{A + B} = \overline{A} \cdot \overline{B}$.
- **Universal Gates**: **NAND** and **NOR** can each synthesize every other Boolean gate!`,
    content_markdown: String.raw`## Why It Matters

Analog signals drift with heat, aging batteries, and wire static. **Digital electronics** beats noise effortlessly by mapping voltages strictly onto just two states—**LOW (0)** and **HIGH (1)**—allowing computers to copy, store, and calculate billions of operations cleanly with zero accumulated distortion!

## Binary, Decimal & Hexadecimal Systems

Every counting system assigns powers of its **base** to each digit position:

- **Decimal (base 10)**: Digits $0\text{–}9$; e.g., $45 = 4\times 10^1 + 5\times 10^0$.
- **Binary (base 2)**: Bits $0, 1$; e.g., $(101101)_2 = 32 + 0 + 8 + 4 + 0 + 1 = 45_{10}$.
- **Hexadecimal (base 16)**: Digits $0\text{–}9, A(10)\text{–}F(15)$; **1 hex digit maps neatly to exactly 4 binary bits!** (e.g., $F_{16} = 1111_2 = 15_{10}$).

## Fundamental Digital Logic Gates & Truth Tables

| $A$ | $B$ | AND ($A\cdot B$) | OR ($A+B$) | NAND ($\overline{A\cdot B}$) | NOR ($\overline{A+B}$) | XOR ($A\oplus B$) |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| $0$ | $0$ | $0$ | $0$ | $1$ | $1$ | $0$ |
| $0$ | $1$ | $0$ | $1$ | $1$ | $0$ | $1$ |
| $1$ | $0$ | $0$ | $1$ | $1$ | $0$ | $1$ |
| $1$ | $1$ | $1$ | $1$ | $0$ | $0$ | $0$ |

*(The single-input **NOT** inverter simply flips $0 \to 1$ and $1 \to 0$.)*

- **XOR** outputs $1$ when inputs *differ*—the core building block of binary **adders** and parity error checkers!
- **NAND** and **NOR** are **universal gates**: tying a NAND gate's two inputs together makes NOT; feeding that into another NAND builds AND; applying De Morgan's theorem builds OR!

## Real-Life Scientific Context

Web colors like cobalt **#1B3B8C** pack red, green, and blue byte intensities neatly into 6 hex digits instead of 24 unreadable 0s and 1s. Inside **solid-state drives (SSDs)**, billions of **NAND flash** cells remember your files even after the power cord is unplugged, while arithmetic logic units (ALUs) stack XOR and AND gates into full 64-bit processors!

## Worked Numerical Problems

### Worked Example 1: Binary, Decimal & Hex Conversions

**Problem:** (a) Convert decimal $13_{10}$ and $255_{10}$ to binary and hex. (b) Convert $(101101)_2$ and $(\text{2F})_{16}$ to decimal.

**Calculation:**

- (a) $13 = 8 + 4 + 1 = (1101)_2 = \text{D}_{16}$.
  $255 = 15\times 16 + 15 = \text{FF}_{16} = (1111\,1111)_2$.
- (b) $(101101)_2 = 32 + 8 + 4 + 1 = 45_{10}$.
  $(\text{2F})_{16} = 2(16) + 15 = 32 + 15 = 47_{10}$ (in binary: $0010\,1111_2$).

**Final Answer:** **(a) $13 = 1101_2 = \text{D}_{16}$; $255 = \text{FF}_{16} = 11111111_2$**; **(b) $45_{10}$ and $47_{10}$**.

### Worked Example 2: De Morgan Logic Simplification

**Problem:** Simplify $Y = \overline{\overline{A} + B} + \overline{A + \overline{B}}$ and verify with inputs $A = 1, B = 0$.

**Calculation:**

- First term (De Morgan): $\overline{\overline{A} + B} = \overline{\overline{A}}\cdot\overline{B} = A\cdot\overline{B}$.
- Second term (De Morgan): $\overline{A + \overline{B}} = \overline{A}\cdot\overline{\overline{B}} = \overline{A}\cdot B$.
- Combine: $Y = A\cdot\overline{B} + \overline{A}\cdot B = A \oplus B$ (**XOR gate!**).
- Check $A = 1, B = 0$: $\overline{0 + 0} + \overline{1 + 1} = 1 + 0 = 1$ (matches $1 \oplus 0 = 1$!).

**Final Answer:** **$Y = A \oplus B$** (a single XOR gate replaces six gates!).

## Common Mistakes & Checkpoints

- **Breaking the negation bar without flipping the operator**: De Morgan requires flipping **both** terms AND switching **OR $\leftrightarrow$ AND** ($\overline{A+B} \ne \overline{A}+\overline{B}$!).
- **Starting binary place values at $2^1$ instead of $2^0$**: The rightmost bit always holds weight $2^0 = 1$.`,
  },
  {
    code: "21.1",
    slug: "ep-21-1-astronomical-scales-telescopes",
    title: "Astronomical Scales, Telescopes & Celestial Observation",
    summary:
      "Measure cosmic distances in AU, light-years, and parsecs and compare optical, radio, and space-based observational telescopes.",
    estimated_minutes: 21,
    real_life_example:
      "The James Webb Space Telescope orbits 1.5 million km beyond Earth with a gold-coated 6.5 m segmented mirror capturing infrared light stretched across 13 billion light-years—above atmospheric water vapor that blocks infrared from reaching mountaintop domes.",
    formulas_markdown: String.raw`- **Astronomical Unit (AU)**: $1\text{ AU} \approx 1.496 \times 10^{11}\text{ m}$ (mean Earth-Sun distance).
- **Light-Year (ly)**: $1\text{ ly} = c \times 1\text{ yr} \approx 9.461 \times 10^{15}\text{ m}$.
- **Parsec (pc)**: $1\text{ pc} \approx 3.262\text{ ly} \approx 3.086 \times 10^{16}\text{ m} \approx 206{,}265\text{ AU}$.
- **Stellar Parallax Distance**: $d\text{ (pc)} = \dfrac{1}{p\text{ (arcsec)}}$ ($1'' = 1/3600^\circ$).
- **Angular Resolution Limit (Rayleigh)**: $\theta \approx 1.22\,\dfrac{\lambda}{D}$.`,
    content_markdown: String.raw`## Why It Matters

Measuring intergalactic space in kilometers quickly buries the mind in zeros: even the closest star past the Sun (Proxima Centauri) sits roughly $40{,}000{,}000{,}000{,}000\text{ km}$ away! Astronomers step up cleanly through **AU, light-years, and parsecs** and engineer telescopes covering every band from giant radio dishes to orbiting X-ray mirrors.

## Cosmic Distance Units & Parallax

| Unit | Definition | Metric Equivalent | Best Used For |
| :--- | :--- | :--- | :--- |
| **AU** | Mean Earth-Sun separation | $1.496 \times 10^{11}\text{ m}$ | Planets, asteroids, solar system |
| **Light-year (ly)** | Distance light travels in 1 year | $9.461 \times 10^{15}\text{ m}$ | Stars and Milky Way intuition |
| **Parsec (pc)** | Distance giving $1''$ annual parallax shift | $3.262\text{ ly} = 3.086 \times 10^{16}\text{ m}$ | Professional stellar & galactic surveys |

As Earth orbits opposite sides of the Sun six months apart, nearby stars appear to shift subtly against ultra-distant background galaxies. Half that full angular shift is the **parallax angle $p$** (in arcseconds), yielding distance directly:

$$d\text{ (pc)} = \frac{1}{p\text{ (arcsec)}}$$

*(Remember: looking 100 light-years out means seeing light that left a century ago—every telescope doubles as a **time machine**!)*

## Observing Across the Spectrum

Earth's atmosphere shields life wonderfully from gamma rays, X-rays, and harsh UV—which forces astronomers to launch specialized **space telescopes** (Hubble, James Webb, Chandra) above the air while keeping massive **optical and radio dishes** on dry high peaks:

- **Mirror size ($D$) controls both brightness ($\propto D^2$) and sharpness** ($\theta \approx 1.22\,\lambda / D$).
- **Radio telescopes** require huge dishes (or linked global arrays like the Event Horizon Telescope) because radio wavelengths $\lambda$ are millions of times longer than visible light!

## Real-Life Scientific Context

Linking radio dishes across continents via atomic clocks turns Earth itself into a virtual planet-sized interferometer—allowing the **Event Horizon Telescope** to resolve the glowing ring around supermassive black holes millions of light-years away!

## Worked Numerical Problems

### Worked Example 1: Distance via Stellar Parallax

**Problem:** A nearby star exhibits an annual parallax angle of $p = 0.25''$ (arcseconds). Calculate its distance in parsecs and light-years.

**Calculation:**

$$d = \frac{1}{p} = \frac{1}{0.25} = 4.00\text{ pc}$$

$$d_{\text{ly}} = 4.00 \times 3.262 = 13.05\text{ ly}$$

**Final Answer:** **$4.00\text{ pc}$** (**$13.05\text{ light-years}$**).

### Worked Example 2: Meters in One Light-Year

**Problem:** Using $c = 3.00 \times 10^8\text{ m/s}$ and $1\text{ yr} = 365.25\text{ days}$, compute $1\text{ ly}$ in meters.

**Calculation:**

- Seconds per year: $365.25 \times 24 \times 3600 = 3.1557 \times 10^7\text{ s}$.
- Distance: $1\text{ ly} = (3.00 \times 10^8)(3.1557 \times 10^7) = 9.467 \times 10^{15}\text{ m}$.

**Final Answer:** **$9.47 \times 10^{15}\text{ m}$** (refines to $9.461 \times 10^{15}\text{ m}$ using exact $c = 2.9979 \times 10^8\text{ m/s}$).

## Common Mistakes & Checkpoints

- **Calling a light-year a unit of time**: Despite the word "year," a light-year measures **distance**!
- **Putting parallax angle in degrees inside $d = 1/p$**: $d = 1/p$ works strictly when $p$ is in **arcseconds** ($1^\circ = 3600''$).`,
  },
  {
    code: "21.2",
    slug: "ep-21-2-stellar-evolution-compact-objects",
    title: "Stellar Evolution: Main Sequence, Red Giants, White Dwarfs, Neutron Stars & Black Holes",
    summary:
      "Follow a star's life cycle by mass from protostar fusion through giant phases to compact remnants and event horizons.",
    estimated_minutes: 21,
    real_life_example:
      "Every calcium atom in your bones and iron atom in your blood was forged inside massive ancient stars and scattered across space by supernova explosions—while fast-spinning neutron stars (pulsars) sweep radio beams across space like cosmic lighthouses.",
    formulas_markdown: String.raw`- **Hydrostatic Equilibrium**: Inward gravity balances outward thermal + radiation pressure.
- **Chandrasekhar Limit** (max white dwarf mass): $M_{\text{Ch}} \approx 1.4\,M_\odot$.
- **Schwarzschild Radius (Event Horizon)**: $R_s = \dfrac{2GM}{c^2}$ ($G = 6.674 \times 10^{-11}\text{ N}\cdot\text{m}^2/\text{kg}^2$, $M_\odot = 1.989 \times 10^{30}\text{ kg}$).`,
    content_markdown: String.raw`## Why It Matters

Stars look steady from one human lifetime to the next, yet every star conducts a titanic, multi-million-to-billion-year tug-of-war: **gravity crushing inward** against **nuclear fusion pushing outward**. Who wins that battle—and which exotic corpse remains when fuel runs dry—depends almost completely on one number: the star's **initial mass**.

## Main Sequence to Stellar Remnants

A star spends roughly $90\%$ of its life peacefully fusing hydrogen into helium on the **Main Sequence** (our Sun is ~4.6 billion years into a ~10-billion-year span). When core hydrogen runs low, the core contracts, heats up, outer layers puff dramatically into a **Red Giant**, and mass splits fate down two main highways:

| Initial Star Mass | Late Stages | Final Compact Remnant | What Halts Gravity? |
| :--- | :--- | :--- | :--- |
| **Low/Medium** ($\lesssim 8\,M_\odot$, like Sun) | Red Giant $\to$ Planetary Nebula | **White Dwarf** (~Earth size) | Electron degeneracy pressure (up to **$1.4\,M_\odot$** Chandrasekhar limit) |
| **Massive** ($8\text{–}20\,M_\odot$) | Red Supergiant $\to$ **Supernova** | **Neutron Star** (~$20\text{ km}$ wide) | Neutron degeneracy pressure |
| **Very Massive** ($\gtrsim 20\,M_\odot$) | Core-collapse Supernova | **Black Hole** | Nothing — spacetime curves inside **$R_s$** |

*(Stars fuse light elements upward to **iron**, where nuclear binding energy per nucleon peaks—iron absorbs energy rather than releasing it, triggering abrupt catastrophic core collapse within seconds!)*

## Black Holes & Schwarzschild Radius

Compress any mass $M$ inside its **Schwarzschild radius ($R_s$)** and escape velocity reaches the speed of light **$c$**:

$$R_s = \frac{2GM}{c^2}$$

Inside that boundary (the **event horizon**), not even light escapes. A black hole is *not* a cosmic vacuum cleaner: replace the Sun with a $1\,M_\odot$ black hole ($R_s \approx 3\text{ km}$) and Earth would keep orbiting peacefully at $1\text{ AU}$!

## Real-Life Scientific Context

Spinning magnetized neutron stars (**pulsars**) blink with precision rivaling atomic clocks, aiding deep-space studies and gravitational-wave timing. Meanwhile, colliding black holes and neutron stars detected by **LIGO/Virgo** confirm Einstein's curved spacetime directly—and forge heavy elements like gold and platinum during violent kilonova mergers!

## Worked Numerical Problems

### Worked Example 1: Schwarzschild Radius of Sun, $10\,M_\odot$ Star & Earth

**Problem:** Compute $R_s$ for (a) the Sun ($M_\odot = 1.989 \times 10^{30}\text{ kg}$), (b) a $10\,M_\odot$ black hole, and (c) Earth ($M_E = 5.972 \times 10^{24}\text{ kg}$).

**Calculation:**

- (a) $R_{s,\odot} = \dfrac{2(6.674 \times 10^{-11})(1.989 \times 10^{30})}{(3.00 \times 10^8)^2} = 2.95 \times 10^3\text{ m} = 2.95\text{ km}$.
- (b) Since $R_s \propto M$: $R_{s,10} = 10(2.95\text{ km}) = 29.5\text{ km}$.
- (c) $R_{s,E} = \dfrac{2(6.674 \times 10^{-11})(5.972 \times 10^{24})}{9.00 \times 10^{16}} = 8.86 \times 10^{-3}\text{ m} = 8.86\text{ mm}$ (smaller than a marble!).

**Final Answer:** **Sun: $2.95\text{ km}$**, **$10\,M_\odot$ BH: $29.5\text{ km}$**, **Earth: $8.86\text{ mm}$**.

## Common Mistakes & Checkpoints

- **Thinking massive stars live *longer* because they hold more fuel**: Bigger stars burn fuel astronomically faster—a $20\,M_\odot$ blue giant exhausts core hydrogen in roughly $10\text{ million years}$ vs. $10\text{ billion years}$ for the Sun!
- **Forgetting the Chandrasekhar limit**: White dwarfs exceeding $1.4\,M_\odot$ collapse further (or explode as Type Ia supernovae!).`,
  },
  {
    code: "21.3",
    slug: "ep-21-3-galaxies-hubbles-law-expansion",
    title: "Galaxies, Hubble's Law & Expansion of the Universe",
    summary:
      "Classify galaxy structures, connect cosmological redshift to recession speed, and interpret Hubble's constant and expansion age.",
    estimated_minutes: 21,
    real_life_example:
      "Spectra captured by ground and space observatories show distant galaxies' hydrogen and calcium lines shifted steadily toward the red end—proving space itself is stretching uniformly in every direction across billions of light-years.",
    formulas_markdown: String.raw`- **Cosmological Redshift** (low $z$): $z = \dfrac{\lambda_{\text{obs}} - \lambda_{\text{emit}}}{\lambda_{\text{emit}}} = \dfrac{\Delta\lambda}{\lambda} \approx \dfrac{v}{c}$.
- **Hubble's Law**: $v = H_0\,d$ (typical $H_0 \approx 70\text{ km s}^{-1}\text{ Mpc}^{-1}$; $1\text{ Mpc} = 3.086 \times 10^{19}\text{ km}$).
- **Hubble Time (rough cosmic age estimate)**: $t_H = \dfrac{1}{H_0} \approx 14\text{ billion years}$.`,
    content_markdown: String.raw`## Why It Matters

Just over a century ago, many astronomers thought the Milky Way *was* the entire universe. Discovering that faint smudges like Andromeda are entire **island galaxies** holding hundreds of billions of stars—and that nearly every distant galaxy recedes away from us faster the farther out it sits—transformed cosmology forever.

## Major Galaxy Types

Gravity weaves gas, dust, dark matter, and stars into three primary families:

1. **Spiral Galaxies** (e.g., Milky Way, Andromeda): Flat rotating disks laced with blue young star-forming arms orbiting a glowing central bulge.
2. **Elliptical Galaxies**: Smooth golden spheroids packed with older stars and scarce cool gas—often the giant end-products of galaxy mergers.
3. **Irregular Galaxies** (e.g., Magellanic Clouds): Asymmetric gas-rich systems often distorted by close gravitational flybys.

## Redshift & Hubble's Law

Measure the hydrogen lines of a distant galaxy and compare with the lab value $\lambda_{\text{emit}}$: wavelengths arrive stretched longer (**redshifted**, $z > 0$). Edwin Hubble discovered a crisp linear relation connecting recession speed **$v$** to distance **$d$**:

$$v = H_0\,d, \qquad z = \frac{\Delta\lambda}{\lambda_{\text{emit}}} \approx \frac{v}{c} \quad (v \ll c)$$

> **Crucial Mental Picture:** Galaxies are *not* flying away from Earth as a cosmic center! Imagine dots inked on a **stretching rubber balloon**: every dot sees *every other dot* moving away proportionally to distance, with zero special center anywhere.

Running that expansion backward in time gives the **Hubble time $t_H = 1/H_0$**, an immediate order-of-magnitude estimate of how long ago space started expanding (~$13.8\text{ billion years}$ when dark energy and matter gravity are included precisely!).

## Real-Life Scientific Context

Astronomers gauge distances across billions of light-years using **"standard candles"**—especially Type Ia supernovae of known peak brightness—and pair them with redshift measurements to map the expansion history of the entire observable cosmos!

## Worked Numerical Problems

### Worked Example 1: Recession Speed & Redshift

**Problem:** A distant galaxy lies $d = 200\text{ Mpc}$ away. Taking $H_0 = 70\text{ km s}^{-1}\text{ Mpc}^{-1}$ and $c = 3.00 \times 10^5\text{ km/s}$, find its recession speed $v$ and approximate redshift $z$.

**Calculation:**

$$v = H_0 d = (70)(200) = 14{,}000\text{ km/s}$$

$$z \approx \frac{v}{c} = \frac{14{,}000}{300{,}000} = 0.0467$$

**Final Answer:** **$v = 14{,}000\text{ km/s}$**, **$z = 0.0467$** (spectral lines arrive $4.67\%$ longer than in the lab!).

### Worked Example 2: Estimating Cosmic Age from $H_0$

**Problem:** Estimate the Hubble time $t_H = 1/H_0$ in billions of years using $H_0 = 70\text{ km s}^{-1}\text{ Mpc}^{-1}$, $1\text{ Mpc} = 3.086 \times 10^{19}\text{ km}$, and $1\text{ yr} = 3.1557 \times 10^7\text{ s}$.

**Calculation:**

$$t_H = \frac{3.086 \times 10^{19}\text{ km}}{70\text{ km/s}} = 4.409 \times 10^{17}\text{ s}$$

$$t_{H,\text{Gyr}} = \frac{4.409 \times 10^{17}}{3.1557 \times 10^7 \times 10^9} = 13.97\text{ billion years}$$

**Final Answer:** **~$14.0\text{ billion years}$** (close to the precise **$13.8\text{ billion year}$** standard model age!).

## Common Mistakes & Checkpoints

- **Thinking Hubble's law places Earth at the center of the universe**: Uniform expansion looks identical from *every* galaxy in space.
- **Forgetting to invert $H_0$ carefully by converting Mpc to km**: You cannot take $1/70$ directly—cancel km against Mpc first!`,
  },
  {
    code: "21.4",
    slug: "ep-21-4-big-bang-cmb-dark-matter-energy",
    title: "Big Bang Cosmology, Cosmic Microwave Background, Dark Matter & Dark Energy",
    summary:
      "Evaluate observational pillars of Big Bang cosmology, thermal relic radiation, galactic rotation curves, and accelerated expansion.",
    estimated_minutes: 22,
    real_life_example:
      "Roughly 1% of the snowy static on old analog TV antennas came directly from 2.725 K microwave relic photons emitted 380,000 years after the Big Bang—and precision satellites (COBE, WMAP, Planck) mapped tiny ripples in that glow that grew into every galaxy we see today.",
    formulas_markdown: String.raw`- **Wien's Displacement Law** (CMB peak wavelength): $\lambda_{\max} = \dfrac{b}{T}$, where $b = 2.898 \times 10^{-3}\text{ m}\cdot\text{K}$.
- **CMB Blackbody Temperature Today**: $T_{\text{CMB}} \approx 2.725\text{ K}$ ($\lambda_{\max} \approx 1.06\text{ mm}$ microwave).
- **Approximate Cosmic Energy Budget** (Planck satellite):
  - Ordinary (baryonic) matter: **~5%**
  - Dark matter: **~27%**
  - Dark energy: **~68%**
- **Flat Galactic Rotation Curve Evidence**: Observed speed $v(r) \approx \text{const}$ (Keplerian expectation $v \propto r^{-1/2}$ fails without dark matter!).`,
    content_markdown: String.raw`## Why It Matters

Trace our expanding universe backward $13.8\text{ billion years}$ and all observable matter and radiation converge into an ultra-hot, ultra-dense beginning: the **Big Bang**. Astonishingly, three independent observations confirm that ancient fiery state—yet they also expose one of science's deepest open mysteries: **$95\%$ of the universe is invisible**!

## Three Pillars of Big Bang Cosmology

1. **Expanding Spacetime (Hubble's Law)**: Distant galaxies recede proportionally to distance as space itself stretches.
2. **Cosmic Microwave Background (CMB)**: About $380{,}000\text{ years}$ after the Big Bang, plasma cooled enough (~$3000\text{ K}$) for atoms to form, turning the universe transparent. Stretching by a factor of ~$1100$ cooled that blazing light into a near-perfect **$2.725\text{ K}$ microwave glow** arriving evenly from every sky direction!
3. **Primordial Element Abundances**: Hot Big Bang nucleosynthesis predicted the universe should emerge roughly **$75\%$ hydrogen and $25\%$ helium** (with traces of deuterium and lithium)—matching pristine gas clouds closely.

## The Invisible 95%: Dark Matter vs. Dark Energy

| Component | Cosmic Share | Core Observational Evidence | Physical Role |
| :--- | :---: | :--- | :--- |
| **Ordinary Matter** | **~5%** | Stars, planets, gas, dust | Emits/absorbs light; builds atoms & life |
| **Dark Matter** | **~27%** | **Flat galaxy rotation curves** & gravitational lensing | Extra gravity holding fast-spinning galaxies together; no light emitted |
| **Dark Energy** | **~68%** | Distant Type Ia supernovae dimmer than expected | Drives **accelerating** cosmic expansion! |

Normally, mutual gravity should slowly brake cosmic expansion over billions of years. In 1998, precision supernova surveys shocked astrophysicists by finding expansion is **speeding up**—attributed to mysterious **dark energy** woven into empty space itself!

## Real-Life Scientific Context

Tiny temperature ripples—just one part in $100{,}000$—mapped across the **CMB** by the Planck space observatory show the primordial density seeds from which gravity sculpted galaxies and cosmic filaments. Meanwhile, next-generation observatories (Euclid, Vera Rubin, Nancy Grace Roman) and deep underground detectors actively hunt the true physical identity of dark matter and dark energy.

## Worked Numerical Problems

### Worked Example 1: Peak Wavelength of the CMB

**Problem:** Treating the Cosmic Microwave Background as a blackbody at $T = 2.725\text{ K}$, use Wien's displacement law ($b = 2.898 \times 10^{-3}\text{ m}\cdot\text{K}$) to find its peak wavelength $\lambda_{\max}$ and confirm which spectral band it occupies.

**Calculation:**

$$\lambda_{\max} = \frac{b}{T} = \frac{2.898 \times 10^{-3}}{2.725} = 1.063 \times 10^{-3}\text{ m} = 1.063\text{ mm}$$

**Final Answer:** **$\lambda_{\max} = 1.06\text{ mm}$** (squarely in the **microwave** band!).

### Worked Example 2: Keplerian Speed vs. Dark Matter Halo

**Problem:** A star orbits a galaxy at radius $r = 10\text{ kpc}$ at $v = 220\text{ km/s}$. If nearly all visible mass sat inside $10\text{ kpc}$, what speed would Newton predict at $r = 40\text{ kpc}$? Compare with real observations.

**Calculation:**

- Keplerian expectation ($v = \sqrt{GM/r} \propto 1/\sqrt{r}$):
  $$v_{40} = 220\sqrt{\frac{10}{40}} = 220(0.50) = 110\text{ km/s}$$
- Actual observation: outer stars stay stubbornly near **~$220\text{ km/s}$**, proving enclosed mass $M(r)$ keeps climbing linearly inside a vast invisible **dark matter halo**!

**Final Answer:** Expected **$110\text{ km/s}$** vs. observed **~$220\text{ km/s}$**—direct dynamical proof of dark matter!

## Common Mistakes & Checkpoints

- **Picturing the Big Bang as a bomb exploding into pre-existing empty space**: Space (and time) **expanded everywhere simultaneously**—there was no outside void or single explosion point!
- **Confusing dark matter with dark energy**: **Dark matter** *pulls inward* via gravity (builds galaxies); **dark energy** *pushes outward* (accelerates cosmic expansion).`,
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
  console.log("\n=== Elementary Physics Part 7 Verification Table ===");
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
  console.log(`Total sub-modules verified: ${rows.length} / 8\n`);
}

async function auditAll84SubModules(supabase, courseId) {
  const { data, error } = await supabase
    .from("sub_modules")
    .select("code, slug, content_markdown")
    .eq("course_id", courseId)
    .order("global_order", { ascending: true });

  if (error) {
    throw new Error(`84/84 completeness audit failed: ${error.message}`);
  }

  const rows = data || [];
  const passing = rows.filter(
    (r) =>
      typeof r.content_markdown === "string" &&
      r.content_markdown.trim().length >= MIN_CONTENT_CHARS
  );
  const failing = rows.filter(
    (r) =>
      typeof r.content_markdown !== "string" ||
      r.content_markdown.trim().length < MIN_CONTENT_CHARS
  );

  console.log("=== Full Course Completeness Audit (elementary-physics) ===");
  console.log(
    `Rows found: ${rows.length} / ${EXPECTED_TOTAL_SUB_MODULES} | Passing (>= ${MIN_CONTENT_CHARS} chars): ${passing.length} / ${EXPECTED_TOTAL_SUB_MODULES}`
  );
  if (failing.length > 0) {
    console.error(
      "Incomplete sub-modules:",
      failing.map(
        (r) => `${r.code} (${(r.content_markdown || "").trim().length} chars)`
      )
    );
    throw new Error(
      `Completeness audit incomplete: ${failing.length} sub-modules below ${MIN_CONTENT_CHARS} chars.`
    );
  }
  if (rows.length !== EXPECTED_TOTAL_SUB_MODULES) {
    throw new Error(
      `Expected ${EXPECTED_TOTAL_SUB_MODULES} sub-modules, found ${rows.length}.`
    );
  }
  console.log("AUDIT PASSED: 84 / 84 sub-modules complete (>= 2,200 chars each).\n");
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part7.mjs"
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
    .in("module_number", [20, 21]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 2) {
    throw new Error("Could not find Modules 20-21 for elementary-physics.");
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
  await auditAll84SubModules(supabase, courseId);
  console.log("All 8 Elementary Physics sub-modules (20.1-21.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
