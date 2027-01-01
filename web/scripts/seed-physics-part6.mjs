import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Elementary Physics Part 6 Content Seeder (Phase 2, Modules 17-19, Sub-Modules 17.1-19.4).
 *
 * Usage:
 *   cd web && node scripts/seed-physics-part6.mjs
 *   cd web && node scripts/seed-physics-part6.mjs --dry-run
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
// Module Chapter Overviews (M17 - M19)
// ---------------------------------------------------------------------------

const MODULE_OVERVIEWS = [
  {
    moduleNumber: 17,
    overviewSlug: "ep-m17-overview",
    title: "Physical Optics",
    summary:
      "Investigate electromagnetic waves, Huygens wavefronts, double-slit interference, diffraction gratings, and polarization across four lessons (17.1-17.4).",
    content_markdown: String.raw`## Chapter Overview: Physical Optics

Ray optics treats light as sharp straight pencils—but when light squeezes through tiny slits, reflects off thin soap films, or passes through polarizing sunglasses, its true **transverse electromagnetic wave nature** takes center stage.

### How the Four Sub-Modules Connect

1. **17.1 Electromagnetic Spectrum, Wavefront & Huygens' Principle** places visible light inside the full electromagnetic band and rebuilds reflection and refraction from secondary wavelets.
2. **17.2 Interference of Light & Young's Double-Slit Experiment** adds coherent waves constructively and destructively to measure wavelengths down to nanometers.
3. **17.3 Diffraction of Light: Single-Slit Diffraction & Diffraction Grating** explains bending around apertures and sharpens multi-slit spectra used inside laboratory spectrometers.
4. **17.4 Polarization of Light, Brewster's Law, Malus's Law & Polaroids** proves light oscillates transversely and controls glare, LCD displays, and optical stress tests.

### Study Strategy

Watch the **path difference $\Delta x$**: constructive interference occurs at integer multiples ($n\lambda$), destructive interference at half-integers ($(n + \tfrac{1}{2})\lambda$). By contrast, single-slit *minima* sit at $a\sin\theta = n\lambda$!`,
    key_takeaways: [
      "Electromagnetic waves travel at c = 3.00 x 10^8 m/s in vacuum with perpendicular E and B fields.",
      "Double-slit fringe width beta = lambda D / d grows with wavelength and screen distance, and shrinks as slit spacing d increases.",
      "Diffraction gratings obey d sin(theta) = n lambda, separating wavelengths into razor-sharp spectral lines.",
      "Polarization occurs exclusively in transverse waves; Malus's law gives I = I_0 cos^2(theta).",
    ],
  },
  {
    moduleNumber: 18,
    overviewSlug: "ep-m18-overview",
    title: "Modern Physics Foundations",
    summary:
      "Explore special relativity, time dilation, mass-energy equivalence, photoelectric effect, Compton scattering, X-rays, and matter waves across four lessons (18.1-18.4).",
    content_markdown: String.raw`## Chapter Overview: Modern Physics Foundations

At the start of the twentieth century, two pillars reshaped our picture of space, time, matter, and light. Near the speed of light, clocks slow down and lengths contract (**Special Relativity**). On atomic scales, energy arrives in crisp packets called photons while electrons act as probability waves (**Quantum Physics**).

### How the Four Sub-Modules Connect

1. **18.1 Inertial Frames, Michelson-Morley Experiment & Postulates of Special Relativity** explains why the ether search failed and introduces Einstein's two postulates.
2. **18.2 Lorentz Transformations: Time Dilation, Length Contraction, Relativistic Mass & Mass-Energy Equivalence** applies the Lorentz factor $\gamma$ to moving clocks, rods, momentum, and $E = mc^2$.
3. **18.3 Blackbody Radiation, Planck's Quantum Hypothesis & Photoelectric Effect** resolves the ultraviolet catastrophe and links photon energy $E = hf$ directly to stopping potential.
4. **18.4 Compton Effect, X-Rays, de Broglie Matter Waves & Uncertainty Principle** demonstrates photon momentum, short-wavelength X-ray production, electron waves, and Heisenberg's fundamental precision limit.

### Study Strategy

Keep electron-volts handy alongside joules: **$1\text{ eV} = 1.602 \times 10^{-19}\text{ J}$**, and remember the handy photon shortcut **$E(\text{eV}) \approx \dfrac{1240}{\lambda(\text{nm})}$** for rapid sanity checks!`,
    key_takeaways: [
      "The speed of light c is invariant for every inertial observer, forcing time dilation (Delta t = gamma Delta t_0) and length contraction (L = L_0 / gamma).",
      "Einstein's mass-energy equivalence E = mc^2 shows mass itself stores enormous rest energy.",
      "Photoelectric emission depends on photon frequency (above threshold f_0), never on light intensity.",
      "Particle-wave duality connects momentum to wavelength via lambda = h / p and limits joint certainty via Delta x Delta p >= h / (4 pi).",
    ],
  },
  {
    moduleNumber: 19,
    overviewSlug: "ep-m19-overview",
    title: "Atomic Model and Nuclear Physics",
    summary:
      "Study Bohr's quantized atom, hydrogen spectral series, nuclear binding energy, radioactive decay, half-life, fission, and fusion across four lessons (19.1-19.4).",
    content_markdown: String.raw`## Chapter Overview: Atomic Model and Nuclear Physics

Dive ten thousand times deeper than an atom's electron cloud and you encounter the tiny, ultra-dense nucleus—where binding forces millions of times stronger than chemical bonds hold protons and neutrons together, power every star in the universe, enable medical imaging, and date ancient fossils.

### How the Four Sub-Modules Connect

1. **19.1 Thomson & Rutherford Models and Bohr's Atomic Model** traces experimental discoveries from the nuclear atom to Bohr's quantized orbits and discrete energy levels.
2. **19.2 Hydrogen Emission Spectrum: Lyman, Balmer, Paschen, Brackett & Pfund Series** applies the Rydberg formula to ultraviolet, visible, and infrared atomic fingerprints.
3. **19.3 Nuclear Structure, Mass Defect, Binding Energy, Radioactive Decay & Half-Life** converts missing nuclear mass into binding energy ($1\text{ u} = 931.5\text{ MeV}$) and solves exponential decay problems.
4. **19.4 Nuclear Reactions, Nuclear Fission, Nuclear Fusion & Nuclear Reactors** balances reaction equations, contrasts splitting uranium against fusing hydrogen, and traces controlled reactor operation.

### Study Strategy

In nuclear energy calculations, always keep atomic masses to **4–6 decimal places**! Tiny mass defects around $0.02\text{ u}$ multiply by **$931.5\text{ MeV/u}$** to unleash tens of mega-electron-volts per nucleus.`,
    key_takeaways: [
      "Hydrogen energy levels follow E_n = -13.6 eV / n^2; downward transitions emit photons carrying exact level differences.",
      "The Balmer series (transitions ending at n_1 = 2) produces the visible hydrogen spectrum.",
      "Radioactive decay follows N = N_0 e^(-lambda t), with half-life T_1/2 = ln(2) / lambda.",
      "Both splitting heavy nuclei (fission) and merging light nuclei (fusion) release energy by raising binding energy per nucleon.",
    ],
  },
];

// ---------------------------------------------------------------------------
// 12 Full Textbook-Grade Sub-Modules (17.1 - 19.4)
// ---------------------------------------------------------------------------

const SUB_MODULES = [
  {
    code: "17.1",
    slug: "ep-17-1-electromagnetic-spectrum-huygens-principle",
    title: "Electromagnetic Spectrum, Wavefront & Huygens' Principle",
    summary:
      "Survey electromagnetic wavelength bands and reconstruct reflection and refraction using secondary wavelets along advancing wavefronts.",
    estimated_minutes: 21,
    real_life_example:
      "Medical MRI radio waves, Wi-Fi microwaves, thermal infrared cameras, visible sunlight, ultraviolet sterilizers, hospital X-rays, and PET-scan gamma rays are all the exact same electromagnetic wave family distinguished solely by wavelength and frequency.",
    formulas_markdown: String.raw`- **Wave Speed in Vacuum**: $c = \dfrac{1}{\sqrt{\mu_0\varepsilon_0}} \approx 3.00 \times 10^8\text{ m/s}$, $\quad c = f\lambda$.
- **Wave Speed in Medium**: $v = \dfrac{c}{n} = f\lambda_m \implies \lambda_m = \dfrac{\lambda_0}{n}$ (frequency $f$ unchanged).
- **Phase vs. Path Difference**: $\Delta\phi = \dfrac{2\pi}{\lambda}\Delta x$.
- **Electromagnetic Energy Flux**: $\vec{E} \perp \vec{B} \perp \vec{c}$; intensity $I \propto E_0^2$.`,
    content_markdown: String.raw`## Why It Matters

Light needs no air, water, or solid medium to cross 150 million kilometers of empty space from the Sun. It propagates as coupled, self-sustaining ripples of **electric ($\vec{E}$) and magnetic ($\vec{B}$) fields** oscillating at right angles to each other and to the travel direction—a transverse wave traveling at the universal speed limit $c$.

## The Electromagnetic Spectrum

Every electromagnetic wave travels at $c = 3.00 \times 10^8\text{ m/s}$ in vacuum ($c = f\lambda$). Shorter wavelengths correspond directly to higher frequencies and higher photon energies:

| Band | Approximate Wavelength $\lambda$ | Key Real-World Use |
| :--- | :--- | :--- |
| **Radio & Microwave** | $> 1\text{ mm}$ | Broadcast radio, 5G/Wi-Fi, radar, ovens |
| **Infrared (IR)** | $700\text{ nm} - 1\text{ mm}$ | Night-vision, thermal cameras, fiber optics |
| **Visible Light** | $400 - 700\text{ nm}$ | Human vision, photography, photosynthesis |
| **Ultraviolet (UV)** | $10 - 400\text{ nm}$ | Water sterilization, vitamin D synthesis |
| **X-Rays** | $0.01 - 10\text{ nm}$ | Medical radiography, crystal structure |
| **Gamma Rays** | $< 0.01\text{ nm}$ | Cancer radiotherapy, nuclear diagnostics |

## Wavefronts & Huygens' Principle

A **wavefront** is a continuous surface joining all points oscillating in the exact same phase (spherical around a point lamp; flat planes far from the Sun). **Rays** always run perpendicular to wavefronts.

**Huygens' principle** builds wave motion step by step:

1. Every point on an existing wavefront behaves as a fresh source of tiny spherical **secondary wavelets** expanding at local wave speed $v$.
2. The new wavefront a short time $\Delta t$ later is the forward **tangent envelope** touching all those wavelets (radius $v\Delta t$).

Drawing tangent envelopes explains both **reflection** ($\theta_i = \theta_r$) and **Snell's law** ($n_1\sin\theta_1 = n_2\sin\theta_2$) naturally—because the part of a plane wavefront entering glass slows to $v_2 = c/n_2$, forcing the envelope to pivot smoothly toward the normal!

## Real-Life Scientific Context

A Wi-Fi router emits electromagnetic waves roughly $12.5\text{ cm}$ long ($2.4\text{ GHz}$), which slip effortlessly past drywall yet weaken behind thick concrete, whereas visible light (~$550\text{ nm}$) stops instantly at opaque paint. Understanding wavefronts also underpins modern **phased-array 5G antennas and ultrasound scanners**, which steer beams electronically purely by delaying secondary wavelets!

## Worked Numerical Problems

### Worked Example 1: Frequency & Wavelength in Glass

**Problem:** A red laser beam has vacuum wavelength $\lambda_0 = 600\text{ nm}$ ($6.00 \times 10^{-7}\text{ m}$). Find its frequency $f$ and its wavelength $\lambda_g$ inside crown glass ($n = 1.50$).

**Calculation:**

$$f = \frac{c}{\lambda_0} = \frac{3.00 \times 10^8}{6.00 \times 10^{-7}} = 5.00 \times 10^{14}\text{ Hz}$$

$$\lambda_g = \frac{\lambda_0}{n} = \frac{600\text{ nm}}{1.50} = 400\text{ nm}$$

**Final Answer:** **$f = 5.00 \times 10^{14}\text{ Hz}$** (unchanged!), **$\lambda_g = 400\text{ nm}$**.

### Worked Example 2: Phase Difference from Path Difference

**Problem:** Two coherent waves of wavelength $\lambda = 500\text{ nm}$ arrive at a screen with a path difference of $\Delta x = 125\text{ nm}$. Find their phase difference $\Delta\phi$ in radians and degrees.

**Calculation:**

$$\Delta\phi = \frac{2\pi}{\lambda}\Delta x = \frac{2\pi(125)}{500} = \frac{\pi}{2}\text{ rad} = 90^\circ$$

**Final Answer:** **$\Delta\phi = \pi/2\text{ rad}$** (**$90^\circ$**).

## Common Mistakes & Checkpoints

- **Thinking light's color changes underwater**: Human eyes detect **frequency**, which stays constant across boundaries—wavelength shrinks, not frequency.
- **Confusing sound waves with radio waves**: Radio waves are **electromagnetic** (transverse, travel through vacuum); sound waves are **mechanical** (longitudinal, require matter).`,
  },
  {
    code: "17.2",
    slug: "ep-17-2-interference-youngs-double-slit",
    title: "Interference of Light & Young's Double-Slit Experiment",
    summary:
      "Predict constructive and destructive phase differences, fringe spacing, and optical path shifts from coherent double-slit sources.",
    estimated_minutes: 21,
    real_life_example:
      "Anti-reflective coatings on eyeglasses and camera lenses are precisely one-quarter wavelength thick so reflections from the top and bottom surfaces cancel by destructive interference—while soap bubbles shimmer with rainbow bands by constructive interference.",
    formulas_markdown: String.raw`- **Coherence Requirement**: Identical frequency, constant phase difference.
- **Constructive Interference (Bright Fringes)**: Path diff $\Delta x = d\sin\theta = n\lambda$ ($n = 0, 1, 2, \dots$); $\quad y_n = \dfrac{n\lambda D}{d}$.
- **Destructive Interference (Dark Fringes)**: $\Delta x = \left(n + \tfrac{1}{2}\right)\lambda$ ($n = 0, 1, 2, \dots$); $\quad y_n = \dfrac{(n + 0.5)\lambda D}{d}$.
- **Fringe Width / Spacing**: $\beta = \dfrac{\lambda D}{d}$ (same for consecutive bright OR dark fringes).
- **Resultant Intensity** (equal beams $I_0$): $I = 4I_0\cos^2(\Delta\phi/2)$.`,
    content_markdown: String.raw`## Why It Matters

Shine two ordinary flashlights onto a wall and the overlap just gets brighter. Yet pass a single coherent light source through two pinpoint slits a fraction of a millimeter apart, and alternating **bright and dark zebra stripes** appear—decisive proof that light waves add up and cancel out!

## Conditions for Sustained Interference

Two wave trains produce a steady, stationary pattern only when they are **coherent**: identical frequency/wavelength and a constant phase difference over time. Two separate lamps emit random, flickering atomic bursts and can never interfere steadily; splitting **one** wavefront through two slits guarantees coherence automatically.

## Young's Double-Slit Experiment (YDSE)

Let two narrow slits separated by distance $d$ illuminate a screen a large distance $D$ away ($D \gg d$). The path difference between rays reaching a height $y$ above the center is $\Delta x = d\sin\theta \approx dy/D$:

| Fringe Type | Path Difference $\Delta x$ | Phase Difference $\Delta\phi$ | Screen Height $y$ |
| :--- | :--- | :--- | :--- |
| **Bright (Constructive)** | $0, \lambda, 2\lambda, \dots = n\lambda$ | $0, 2\pi, 4\pi, \dots = 2n\pi$ | $y_n = \dfrac{n\lambda D}{d}$ |
| **Dark (Destructive)** | $\tfrac{\lambda}{2}, \tfrac{3\lambda}{2}, \dots = (n+\tfrac{1}{2})\lambda$ | $\pi, 3\pi, 5\pi, \dots = (2n+1)\pi$ | $y_n = \dfrac{(n+\tfrac{1}{2})\lambda D}{d}$ |

Every adjacent bright-to-bright (or dark-to-dark) spacing equals the uniform **fringe width $\beta$**:

$$\beta = \frac{\lambda D}{d}$$

Notice that energy is **never destroyed**—light missing from dark troughs is redistributed into bright peaks of intensity $4I_0$, keeping total average power exactly conserved ($2I_0$)!

## Thin-Film Shift & White Light

Slip a thin transparent plate of thickness $t$ and index $n$ over one slit: optical path lengthens by $(n - 1)t$, shifting the whole fringe pattern sideways. If you swap monochrome laser light for **white light**, the central peak ($n=0$) stays white, while flanking fringes fan out into narrow rainbow edges because red ($\lambda \approx 650\text{ nm}$) has wider $\beta$ than violet ($\lambda \approx 400\text{ nm}$).

## Real-Life Scientific Context

Precision camera lenses and eyeglasses carry microscopic magnesium-fluoride **anti-reflective coatings** tuned to $\lambda/4$ thickness so reflected glare waves cancel destructively, transmitting crisp images. Soap bubbles, oil slicks on wet asphalt, and peacock feathers all borrow this exact **thin-film interference** physics.

## Worked Numerical Problems

### Worked Example 1: Double-Slit Fringe Spacing & Positions

**Problem:** In a Young's double-slit setup, slit separation is $d = 0.30\text{ mm}$, screen distance is $D = 1.50\text{ m}$, and wavelength is $\lambda = 600\text{ nm}$. Find fringe width $\beta$, distance to the **3rd bright fringe**, and distance to the **2nd dark fringe**.

**Calculation:**

$$\beta = \frac{\lambda D}{d} = \frac{(6.00 \times 10^{-7})(1.50)}{3.00 \times 10^{-4}} = 3.00 \times 10^{-3}\text{ m} = 3.00\text{ mm}$$

- 3rd bright fringe ($n = 3$): $y_3 = 3\beta = 3(3.00\text{ mm}) = 9.00\text{ mm}$.
- 2nd dark fringe ($n = 1$, since 1st dark is $0.5\beta$, 2nd dark is $1.5\beta$): $y_{\text{dark},2} = 1.5(3.00\text{ mm}) = 4.50\text{ mm}$.

**Final Answer:** **$\beta = 3.00\text{ mm}$**, 3rd bright at **$9.00\text{ mm}$**, 2nd dark at **$4.50\text{ mm}$**.

### Worked Example 2: Immersion in Water

**Problem:** If the entire apparatus of Example 1 is submerged in water ($n = 4/3$), what is the new fringe width $\beta'$?

**Calculation:**

$$\beta' = \frac{\beta}{n} = \frac{3.00\text{ mm}}{4/3} = 2.25\text{ mm}$$

**Final Answer:** **$\beta' = 2.25\text{ mm}$** (fringes crowd closer because $\lambda$ shrinks inside water!).

## Common Mistakes & Checkpoints

- **Using $n = 2$ for the "2nd dark fringe"**: Because $n = 0$ gives the **1st** dark fringe ($0.5\lambda$), the **2nd** dark fringe sits at **$1.5\lambda$**!
- **Forgetting to convert mm and nm to meters**: Mixing mm with nm creates off-by-$10^6$ disasters—always convert everything to meters first.`,
  },
  {
    code: "17.3",
    slug: "ep-17-3-diffraction-single-slit-grating",
    title: "Diffraction of Light: Single-Slit Diffraction & Diffraction Grating",
    summary:
      "Explain wave bending past apertures, locate single-slit minima, and calculate spectral order angles with multi-slit diffraction gratings.",
    estimated_minutes: 21,
    real_life_example:
      "Astronomical spectrographs, DVD/Blu-ray rainbow reflections, and chemical flame spectrometers use etched diffraction gratings carrying hundreds of grooves per millimeter to split light into ultra-sharp emission lines.",
    formulas_markdown: String.raw`- **Single-Slit Diffraction Minima** (slit width $a$): $a\sin\theta = n\lambda$ ($n = \pm 1, \pm 2, \pm 3, \dots$).
- **Width of Central Bright Maximum**: Angular width $\Delta\theta = \dfrac{2\lambda}{a}$; linear width $W = \dfrac{2\lambda D}{a}$.
- **Diffraction Grating Maxima** (grating spacing $d = 1/N$, where $N$ = lines per meter): $d\sin\theta = n\lambda$ ($n = 0, 1, 2, \dots$).
- **Maximum Order Limit**: Since $\sin\theta \le 1$, $n_{\max} = \lfloor d/\lambda \rfloor$ (orders with $\theta < 90^\circ$ appear on screen).`,
    content_markdown: String.raw`## Why It Matters

Sound bends easily around an open doorway, so you hear someone talking from down the hall. Light bends around obstacles too—a phenomenon called **diffraction**—but because optical wavelengths are under a micrometer, bending becomes unmistakable only past razor-thin slits, hair strands, or densely ruled gratings.

## Single-Slit Diffraction

Send plane light waves of wavelength $\lambda$ through a single narrow slit of width **$a$**. Pairing wavelets from the top half and bottom half of the slit shows they cancel pairwise wherever path difference across the full slit is an integer multiple of $\lambda$:

$$a\sin\theta = n\lambda \qquad (n = 1, 2, 3, \dots\text{ for dark minima})$$

Unlike double-slit fringes of uniform brightness and width, a single-slit pattern features a **dazzlingly wide central bright band** ($2\times$ wider than side maxima!), flanked by rapidly dimming secondary bands.

## Interference vs. Diffraction Grating

Pack thousands of identical parallel slits per centimeter onto glass or reflective aluminum and you build a **diffraction grating** with groove spacing $d = 1/N$ ($N$ = grooves per meter). All slits reinforce cleanly only at sharp angles obeying the **grating equation**:

$$d\sin\theta = n\lambda \qquad (n = 0, 1, 2, \dots\text{ for bright maxima})$$

| Phenomenon | Key Equation | Gives | Fringe Appearance |
| :--- | :--- | :--- | :--- |
| **Double Slit** | $d\sin\theta = n\lambda$ | Bright maxima | Equal width, nearly uniform peaks |
| **Single Slit** | $a\sin\theta = n\lambda$ | **Dark minima** | Central band **twice as wide** |
| **Diffraction Grating** | $d\sin\theta = n\lambda$ | Razor-sharp maxima | Very narrow lines, wide dark gaps |

*(With white light, order $n = 0$ stays white while $n = 1, 2, \dots$ fan **red farthest outward**—the exact reverse of a glass prism, where violet bends most!)*

## Real-Life Scientific Context

Tilt a CD or Blu-ray under a desk lamp: its microscopic spiral tracks act as a reflective diffraction grating bursting with shimmering rainbow arcs. In chemistry labs and space telescopes (including James Webb), high-resolution diffraction gratings split faint starlight cleanly to identify water, methane, and oxygen hundreds of light-years away!

## Worked Numerical Problems

### Worked Example 1: Single-Slit Central Maximum Width

**Problem:** Red light ($\lambda = 600\text{ nm}$) passes through a single slit of width $a = 0.15\text{ mm}$. Find the angle to the first minimum and the full angular width of the central bright maximum.

**Calculation:**

$$\sin\theta_1 = \frac{\lambda}{a} = \frac{6.00 \times 10^{-7}}{1.50 \times 10^{-4}} = 4.00 \times 10^{-3} \implies \theta_1 = 0.229^\circ$$

Central maximum spans $-\theta_1$ to $+\theta_1$: angular width $= 2\theta_1 = 0.458^\circ$.

**Final Answer:** First minimum at **$0.229^\circ$**; central angular width **$0.458^\circ$**.

### Worked Example 2: Diffraction Grating Orders

**Problem:** A grating has $500\text{ lines/mm}$ and is illuminated normally by green light ($\lambda = 500\text{ nm}$). Find grating spacing $d$, the angles of orders $n = 1$ and $n = 2$, and the highest order visible.

**Calculation:**

- Spacing: $d = \dfrac{1\text{ mm}}{500} = 2.00 \times 10^{-6}\text{ m}$.
- Order $n = 1$: $\sin\theta_1 = \dfrac{5.00 \times 10^{-7}}{2.00 \times 10^{-6}} = 0.250 \implies \theta_1 = 14.48^\circ$.
- Order $n = 2$: $\sin\theta_2 = \dfrac{2(5.00 \times 10^{-7})}{2.00 \times 10^{-6}} = 0.500 \implies \theta_2 = 30.0^\circ$.
- Upper limit: $n_{\max} = \dfrac{d}{\lambda} = \dfrac{2.00 \times 10^{-6}}{5.00 \times 10^{-7}} = 4$. Since $n = 4$ lands right at $\theta = 90^\circ$ (grazing along the grating), **3 full orders ($n = 1, 2, 3$)** appear cleanly on each side of the central maximum!

**Final Answer:** **$d = 2.00 \times 10^{-6}\text{ m}$**, **$\theta_1 = 14.48^\circ$**, **$\theta_2 = 30.0^\circ$**, **3 orders clearly visible** on each side ($n = 4$ grazes at $90^\circ$).

## Common Mistakes & Checkpoints

- **Mixing up single-slit $a\sin\theta = n\lambda$ with double-slit**: Identical-looking equation, opposite meaning—single slit gives **dark minima**, double slit and grating give **bright maxima**!
- **Computing $d = 500\text{ m}$ instead of $1/(500 \times 10^3)$**: Always convert lines per millimeter into lines per meter first, then invert.`,
  },
  {
    code: "17.4",
    slug: "ep-17-4-polarization-brewster-malus",
    title: "Polarization of Light, Brewster's Law, Malus's Law & Polaroids",
    summary:
      "Distinguish transverse light orientation states, find polarizing reflection angles, and compute transmitted intensity through analyzers.",
    estimated_minutes: 22,
    real_life_example:
      "Polarized sunglasses block horizontally vibrating glare bouncing off wet roads and lakes, while LCD phone and laptop displays sandwich liquid crystals between crossed polarizing films to switch pixels cleanly from dark to bright.",
    formulas_markdown: String.raw`- **Unpolarized Light Through Ideal Polarizer**: $I_1 = \dfrac{I_0}{2}$.
- **Malus's Law** (polarized light hitting analyzer at angle $\theta$): $I = I_1\cos^2\theta$.
- **Crossed Polarizers ($\theta = 90^\circ$)**: $I = 0$ (complete extinction).
- **Brewster's Law** (complete polarization by reflection): $\tan\theta_p = \dfrac{n_2}{n_1}$, with $\theta_p + r = 90^\circ$.`,
    content_markdown: String.raw`## Why It Matters

Interference and diffraction prove light is a wave—but **sound** can interfere and diffract too. What property proves light is strictly a **transverse** wave? **Polarization**: filtering waves so their electric field vibrates along one single plane rather than randomly in all directions!

## Unpolarized vs. Plane-Polarized Light

Ordinary sunlight contains electric fields oscillating rapidly in every plane perpendicular to the beam. Passing it through an ideal **polaroid sheet (polarizer)** transmits only the component aligned with the sheet's transmission axis, cutting intensity neatly in half ($I_1 = I_0 / 2$).

Place a second sheet (**analyzer**) tilted at angle **$\theta$** to the first axis. Only the field component $E_1\cos\theta$ gets through; because intensity scales as $E^2$, **Malus's law** gives:

$$I = I_1\cos^2\theta$$

| Analyzer Angle $\theta$ | Transmitted Intensity ($I / I_1$) | Visual Result |
| :--- | :--- | :--- |
| **$0^\circ$ (parallel)** | $1.00$ ($100\%$) | Brightest transmission |
| **$45^\circ$** | $0.50$ ($50\%$) | Half intensity |
| **$60^\circ$** | $0.25$ ($25\%$) | Quarter intensity |
| **$90^\circ$ (crossed)** | $0$ ($0\%$) | Complete darkness |

## Polarization by Reflection (Brewster's Law)

When unpolarized light reflects off smooth glass or water, horizontally polarized components reflect strongly—creating dazzling road glare. At one special angle of incidence called the **Brewster (polarizing) angle $\theta_p$**, the reflected and refracted rays lie exactly **$90^\circ$ apart** ($\theta_p + r = 90^\circ$), making the reflected beam **100% plane-polarized**:

$$\tan\theta_p = \frac{n_2}{n_1}$$

## Real-Life Scientific Context

Anglers and drivers wear **polarized sunglasses** whose vertical axis slices out horizontal glare reflected off lakes and highways. Photographers spin circular polarizing filters to deepen blue skies and erase window reflections. Inside engineering labs, **photoelastic stress analysis** places transparent plastic gear models between crossed polarizers to reveal hidden internal stress patterns as colorful glowing fringes!

## Worked Numerical Problems

### Worked Example 1: Brewster Angle for Crown Glass

**Problem:** Unpolarized sunlight hits flat glass ($n_2 = 1.50$) from air ($n_1 = 1.00$). Find the polarizing angle $\theta_p$ and the corresponding refracted angle $r$.

**Calculation:**

$$\tan\theta_p = \frac{1.50}{1.00} = 1.50 \implies \theta_p = \arctan(1.50) = 56.31^\circ$$

$$r = 90^\circ - \theta_p = 90^\circ - 56.31^\circ = 33.69^\circ$$

**Final Answer:** **$\theta_p = 56.3^\circ$**, **$r = 33.7^\circ$**.

### Worked Example 2: Unpolarized Light Through Two Polarizers

**Problem:** Unpolarized light of intensity $I_0 = 100\text{ W/m}^2$ passes through a polarizer and then an analyzer rotated $\theta = 60^\circ$ relative to the polarizer. Find the final transmitted intensity $I_2$.

**Calculation:**

- After polarizer: $I_1 = \dfrac{I_0}{2} = \dfrac{100}{2} = 50.0\text{ W/m}^2$.
- After analyzer (Malus's law): $I_2 = I_1\cos^2 60^\circ = 50.0(0.50)^2 = 12.5\text{ W/m}^2$.

**Final Answer:** **$I_2 = 12.5\text{ W/m}^2$**.

## Common Mistakes & Checkpoints

- **Applying Malus's law directly to *unpolarized* light**: Unpolarized light entering the first polarizer always becomes **$I_0/2$** (the average of $\cos^2\theta$ over all angles is $1/2$).
- **Trying to polarize sound waves**: Sound in air is **longitudinal** (oscillates along travel direction), so polarization is strictly impossible for sound.`,
  },
  {
    code: "18.1",
    slug: "ep-18-1-inertial-frames-michelson-morley-relativity",
    title: "Inertial Frames, Michelson-Morley Experiment & Postulates of Special Relativity",
    summary:
      "Understand why ether detection failed and examine the two foundational postulates governing inertial observers and the speed of light.",
    estimated_minutes: 23,
    real_life_example:
      "Every time you sit smoothly inside a cruising jetliner pouring water straight into a cup without feeling speed, you experience inertial-frame invariance—and laser interferometers inspired by Michelson-Morley now detect faint gravitational waves at LIGO.",
    formulas_markdown: String.raw`- **Galilean Velocity Addition** (slow speeds $v \ll c$): $u' = u - v$.
- **Expected Michelson-Morley Fringe Shift**: $\Delta N = \dfrac{2Lv^2}{\lambda c^2}$ (actual observed shift $\approx 0$!).
- **Einstein's Two Postulates**:
  1. Principle of Relativity: All laws of physics take the same form in every inertial frame.
  2. Constancy of Light Speed: Vacuum light speed $c = 3.00 \times 10^8\text{ m/s}$ is identical for all inertial observers regardless of source or detector motion.`,
    content_markdown: String.raw`## Why It Matters

Wait inside a train gliding smoothly at $100\text{ km/h}$ with the blinds pulled down: drop a coin and it falls straight to your shoe, obeying Newton's laws identically to a room on Earth. Yet nineteenth-century physicists assumed light needed an invisible cosmic fluid—the **luminiferous ether**—meaning light's measured speed ought to change as Earth raced through space. Measuring that tiny difference failed dramatically and ignited **Special Relativity**.

## Inertial Reference Frames

An **inertial reference frame** is any coordinate system moving at constant velocity (zero acceleration), where an isolated object obeys Newton's first law naturally. An accelerating car or spinning carousel is *non-inertial* because fictitious sideways pushes appear.

## The Michelson-Morley Experiment (1887)

Albert Michelson and Edward Morley built an ultra-sensitive **interferometer** splitting light onto two perpendicular arms of length $L \approx 11\text{ m}$. One arm ran parallel to Earth's orbital velocity ($v \approx 30\text{ km/s}$), the other across it. Rotating the apparatus by $90^\circ$ was predicted to shift interference fringes by:

$$\Delta N = \frac{2Lv^2}{\lambda c^2}$$

Even though their optics could easily detect shifts smaller than $0.01$ fringe, the result was **consistently null**—zero ether wind at any time of day or season!

## Einstein's Two Postulates (1905)

Rather than patching up an invisible ether, Albert Einstein discarded it and anchored physics on two clean postulates:

| Postulate | Core Statement | Shocking Consequence |
| :--- | :--- | :--- |
| **1. Principle of Relativity** | Every law of physics (mechanics *and* electromagnetism) is identical in all inertial frames | No experiment can detect absolute rest or absolute speed |
| **2. Constancy of $c$** | Speed of light in vacuum ($c$) equals $3.00 \times 10^8\text{ m/s}$ for every inertial observer | Time intervals and lengths cannot be absolute! |

Think how radical Postulate 2 is: fire a laser forward from a spaceship racing at $0.8c$. Everyday Galilean intuition predicts $1.8c$—yet *both* the pilot and a stationary observer measure **$1.0c$**! For speed ($\text{distance}/\text{time}$) to stay fixed, **space and time themselves must stretch and shrink together**.

## Real-Life Scientific Context

The exact two-arm split-beam geometry of the **Michelson-Morley interferometer** scales up four kilometers wide at **LIGO**, measuring spacetime ripples smaller than one ten-thousandth the width of a proton when distant black holes collide!

## Worked Numerical Problems

### Worked Example 1: Expected Michelson-Morley Fringe Shift

**Problem:** An interferometer uses arm length $L = 11.0\text{ m}$, sodium light $\lambda = 589\text{ nm}$, and Earth's orbital speed $v = 3.00 \times 10^4\text{ m/s}$. Calculate the predicted fringe shift $\Delta N$ on a $90^\circ$ rotation.

**Calculation:**

$$\Delta N = \frac{2Lv^2}{\lambda c^2} = \frac{2(11.0)(3.00 \times 10^4)^2}{(5.89 \times 10^{-7})(3.00 \times 10^8)^2} = \frac{1.98 \times 10^{10}}{5.301 \times 10^{10}} = 0.374\text{ fringes}$$

**Final Answer:** Predicted shift **$0.374\text{ fringes}$**—nearly $40\times$ larger than experimental sensitivity, yet **zero** shift was observed!

### Worked Example 2: Comparing Galilean vs. Relativistic Speed

**Problem:** A spacecraft travels past Earth at $v = 0.60c$ and fires a flash of light straight ahead. What speed does an Earth observer measure according to (a) Galilean addition and (b) Special Relativity?

**Calculation:**

- (a) Galilean: $u = c + 0.60c = 1.60c$ (disproven experimentally!).
- (b) Special Relativity (Postulate 2): $u = c = 3.00 \times 10^8\text{ m/s}$.

**Final Answer:** **(a) $1.60c$ (invalid)**; **(b) $1.00c$ ($3.00 \times 10^8\text{ m/s}$)**.

## Common Mistakes & Checkpoints

- **Calling Earth's surface perfectly inertial**: Because Earth rotates and orbits, it is only *approximately* inertial—negligible for short lab drops, measurable for hurricanes (Coriolis) and Foucault pendulums.
- **Thinking Michelson-Morley "failed"**: It ranks among the most celebrated **null results** in scientific history, clearing the path for relativity.`,
  },
  {
    code: "18.2",
    slug: "ep-18-2-lorentz-time-dilation-mass-energy",
    title: "Lorentz Transformations: Time Dilation, Length Contraction, Relativistic Mass & Mass-Energy Equivalence",
    summary:
      "Apply the Lorentz factor to moving clocks, contracted lengths, relativistic momentum, and total mass-energy equivalence.",
    estimated_minutes: 24,
    real_life_example:
      "GPS navigation satellites orbit fast enough that special relativity slows their atomic clocks by roughly 7 microseconds daily (while general relativity speeds them up by 45 microseconds); without correcting for that net 38 microseconds every day, map positions would drift off by over 10 km!",
    formulas_markdown: String.raw`- **Lorentz Factor**: $\gamma = \dfrac{1}{\sqrt{1 - v^2/c^2}} \ge 1$.
- **Time Dilation**: $\Delta t = \gamma\Delta t_0$ ($\Delta t_0$ = proper time measured where events occur at same spot).
- **Length Contraction** (along motion axis only): $L = \dfrac{L_0}{\gamma} = L_0\sqrt{1 - v^2/c^2}$.
- **Relativistic Momentum & Mass**: $p = \gamma m_0 v$, $\quad m = \gamma m_0$.
- **Mass-Energy Equivalence**: $E_0 = m_0 c^2$, $\quad E = \gamma m_0 c^2 = K + m_0 c^2$, $\quad E^2 = (pc)^2 + (m_0 c^2)^2$.`,
    content_markdown: String.raw`## Why It Matters

Accepting that $c$ stays identical for every inertial observer forces dramatic adjustments once speeds climb past $10\%$ of light speed ($v \gtrsim 0.1c$). Moving clocks tick slower, speeding meter sticks shrink lengthwise, and accelerating massive objects toward $c$ demands ever-more energy without ever letting them cross $c$.

## The Lorentz Factor ($\gamma$)

Every relativistic correction scales cleanly through one dimensionless factor:

$$\gamma = \frac{1}{\sqrt{1 - v^2/c^2}}$$

At everyday highway speed ($30\text{ m/s}$), $v/c = 10^{-7}$ so $\gamma = 1.000000000000005$—indistinguishable from $1$! At $v = 0.6c$, $\gamma = 1.25$; at $v = 0.8c$, $\gamma = 1.667$; at $v = 0.99c$, $\gamma = 7.09$.

## Time Dilation & Length Contraction

| Effect | Equation | Meaning of Proper Quantity |
| :--- | :--- | :--- |
| **Time Dilation** | $\Delta t = \gamma\Delta t_0$ | $\Delta t_0$ = tick interval measured by the **clock moving with** the events (always *shortest*!) |
| **Length Contraction** | $L = \dfrac{L_0}{\gamma}$ | $L_0$ = length measured in the object's **own rest frame** (always *longest*!) |

*(Lengths perpendicular to the motion vector remain completely unchanged.)* High-altitude cosmic rays create unstable **muons** with rest lifetime $\Delta t_0 \approx 2.2\text{ }\mu\text{s}$—short enough to vanish in $660\text{ m}$ classically—yet they flood Earth's surface routinely because at $v \approx 0.995c$ their dilated clock runs ~$10\times$ slower from our perspective (and from the muon's frame, the atmosphere is $10\times$ thinner!).

## Relativistic Momentum & $E = mc^2$

Momentum becomes $p = \gamma m_0 v$, so pushing any nonzero rest mass $m_0$ to $v = c$ drives $\gamma \to \infty$ (requiring infinite energy). Einstein's landmark relation reveals mass itself is concentrated energy:

$$E_0 = m_0 c^2, \qquad E = \gamma m_0 c^2 = K + m_0 c^2$$

Every tiny bit of rest mass unlocks colossal energy multiplied by $c^2 = 9.00 \times 10^{16}\text{ J/kg}$!

## Real-Life Scientific Context

Beyond **GPS atomic clock synchronization**, particle accelerators such as CERN's LHC inject protons carrying relativistic kinetic energy thousands of times larger than their rest energy ($m_0 c^2 \approx 938\text{ MeV}$). Even hospital **PET scans** turn electron-positron annihilation mass directly into twin $511\text{ keV}$ gamma photons following $E = m_0 c^2$!

## Worked Numerical Problems

### Worked Example 1: Time Dilation & Length Contraction at $0.80c$

**Problem:** A spacecraft of rest length $L_0 = 100\text{ m}$ streaks past Earth at $v = 0.80c$. Its crew measures a signal lasting $\Delta t_0 = 10.0\text{ s}$. Find $\gamma$, signal duration $\Delta t$ on Earth, and contracted length $L$.

**Calculation:**

$$\gamma = \frac{1}{\sqrt{1 - (0.80)^2}} = \frac{1}{\sqrt{0.36}} = \frac{1}{0.60} = 1.667$$

$$\Delta t = \gamma\Delta t_0 = (1.667)(10.0) = 16.67\text{ s}$$

$$L = \frac{L_0}{\gamma} = \frac{100}{1.667} = 60.0\text{ m}$$

**Final Answer:** **$\gamma = 1.67$**, **$\Delta t = 16.7\text{ s}$**, **$L = 60.0\text{ m}$**.

### Worked Example 2: Rest Energy of $1.0\text{ g}$ of Matter

**Problem:** Calculate the rest energy released if $m = 1.0\text{ g}$ ($1.0 \times 10^{-3}\text{ kg}$) converted completely into energy, and express it in kilowatt-hours ($1\text{ kWh} = 3.6 \times 10^6\text{ J}$).

**Calculation:**

$$E = mc^2 = (1.0 \times 10^{-3})(3.00 \times 10^8)^2 = 9.00 \times 10^{13}\text{ J}$$

$$E_{\text{kWh}} = \frac{9.00 \times 10^{13}}{3.60 \times 10^6} = 2.50 \times 10^7\text{ kWh}$$

**Final Answer:** **$9.00 \times 10^{13}\text{ J}$** (**$25\text{ million kWh}$**—enough to power thousands of homes for a year!).

## Common Mistakes & Checkpoints

- **Multiplying by $\gamma$ instead of dividing for length contraction**: Remember the phrase *"moving clocks run slow ($\gamma \Delta t_0$), moving rods look short ($L_0 / \gamma$)"*!
- **Using $\frac{1}{2}m_0 v^2$ near $c$**: Always use relativistic kinetic energy $K = (\gamma - 1)m_0 c^2$ once $v > 0.1c$.`,
  },
  {
    code: "18.3",
    slug: "ep-18-3-blackbody-planck-photoelectric-effect",
    title: "Blackbody Radiation, Planck's Quantum Hypothesis & Photoelectric Effect",
    summary:
      "See how quantized photon energy resolves blackbody puzzles and governs threshold frequency, work function, and stopping potential.",
    estimated_minutes: 24,
    real_life_example:
      "Solar photovoltaic panels, smartphone camera CMOS sensors, automatic elevator doors, and night-vision photomultiplier tubes all convert individual incoming light photons into electric current using the photoelectric effect.",
    formulas_markdown: String.raw`- **Planck's Constant**: $h = 6.626 \times 10^{-34}\text{ J}\cdot\text{s}$.
- **Photon Energy & Momentum**: $E = hf = \dfrac{hc}{\lambda}$, $\quad p = \dfrac{h}{\lambda} = \dfrac{E}{c}$.
- **Unit Conversion**: $1\text{ eV} = 1.602 \times 10^{-19}\text{ J}$ (handy check: $E(\text{eV}) \approx \dfrac{1240}{\lambda(\text{nm})}$).
- **Einstein's Photoelectric Equation**: $hf = \phi_0 + K_{\max} = hf_0 + eV_s$.
- **Threshold Wavelength**: $\lambda_0 = \dfrac{hc}{\phi_0} = \dfrac{c}{f_0}$.`,
    content_markdown: String.raw`## Why It Matters

Heat an iron poker in a furnace and it glows cherry red, then orange, then white-hot. Classical physics predicted hot objects should spew infinite ultraviolet radiation—a glaring failure nicknamed the **ultraviolet catastrophe**. In 1900, Max Planck cracked the puzzle by proposing energy travels not continuously like poured water, but in tiny indivisible packets (**quanta**). Five years later, Einstein used those light packets (**photons**) to explain the **photoelectric effect** and win the Nobel Prize!

## Blackbody Radiation & Planck's Quanta

An ideal **blackbody** absorbs all incoming radiation and emits a thermal spectrum governed purely by its Kelvin temperature $T$. Planck matched experiments precisely by assuming oscillators emit or absorb energy only in integer steps of $hf$:

$$E = hf = \frac{hc}{\lambda}$$

## The Photoelectric Effect

Shine light on a clean metal plate inside vacuum and electrons can leap free. Wave theory failed on three crisp experimental observations:

| Observation | Classical Wave Prediction | Photon Explanation ($E = hf$) |
| :--- | :--- | :--- |
| **Threshold frequency $f_0$** | Any frequency ejects electrons if bright enough | Fails if $hf < \phi_0$; no single photon pays the escape price |
| **Max kinetic energy $K_{\max}$** | Should grow with brightness (intensity) | Depends **only on frequency $f$**: $K_{\max} = hf - \phi_0$ |
| **Zero time delay** | Dim light should take minutes to warm electrons | Instantaneous one-photon-to-one-electron collision! |

Here **$\phi_0 = hf_0$** is the metal's **work function** (minimum energy binding an electron inside the surface). Increasing light **intensity** raises the *number* of photons per second (higher photoelectric current), *never* the energy of each electron! Reversing the voltage until current halts completely measures the **stopping potential $V_s$**:

$$K_{\max} = eV_s = hf - \phi_0$$

## Real-Life Scientific Context

Every silicon **solar panel** works by an internal photoelectric process: solar photons exceeding silicon's bandgap ($\approx 1.1\text{ eV}$, $\lambda \lesssim 1100\text{ nm}$) liberate electron-hole pairs swept apart into useful electric current. Automatic doorway beams, light meters, and digital cameras count photons identically!

## Worked Numerical Problems

### Worked Example 1: Energy of a Green Photon

**Problem:** Compute the energy of a single green photon ($\lambda = 500\text{ nm}$) in both joules and electron-volts.

**Calculation:**

$$E = \frac{hc}{\lambda} = \frac{(6.626 \times 10^{-34})(3.00 \times 10^8)}{5.00 \times 10^{-7}} = 3.976 \times 10^{-19}\text{ J}$$

$$E_{\text{eV}} = \frac{3.976 \times 10^{-19}}{1.602 \times 10^{-19}} = 2.48\text{ eV}$$

**Final Answer:** **$3.98 \times 10^{-19}\text{ J}$** (**$2.48\text{ eV}$**).

### Worked Example 2: Photoelectric Stopping Potential & Threshold

**Problem:** Ultraviolet light ($\lambda = 400\text{ nm}$) strikes sodium metal whose work function is $\phi_0 = 2.30\text{ eV}$. Find threshold frequency $f_0$, threshold wavelength $\lambda_0$, maximum electron kinetic energy $K_{\max}$, and stopping potential $V_s$.

**Calculation:**

- Photon energy: $E = \dfrac{(6.626 \times 10^{-34})(3.00 \times 10^8)}{(4.00 \times 10^{-7})(1.602 \times 10^{-19})} = 3.10\text{ eV}$.
- $K_{\max} = E - \phi_0 = 3.10 - 2.30 = 0.80\text{ eV} \implies V_s = 0.80\text{ V}$.
- Threshold frequency: $f_0 = \dfrac{\phi_0}{h} = \dfrac{(2.30)(1.602 \times 10^{-19})}{6.626 \times 10^{-34}} = 5.56 \times 10^{14}\text{ Hz}$.
- Threshold wavelength: $\lambda_0 = \dfrac{c}{f_0} = \dfrac{3.00 \times 10^8}{5.56 \times 10^{14}} = 539.5\text{ nm}$.

**Final Answer:** **$f_0 = 5.56 \times 10^{14}\text{ Hz}$**, **$\lambda_0 = 540\text{ nm}$**, **$K_{\max} = 0.80\text{ eV}$**, **$V_s = 0.80\text{ V}$**.

## Common Mistakes & Checkpoints

- **Thinking brighter red light eventually ejects electrons**: If red sits below $f_0$, even a blinding spotlight releases **zero** electrons.
- **Forgetting to convert $\phi_0$ from eV to joules before dividing by $h$**: Always match SI units ($1\text{ eV} = 1.602 \times 10^{-19}\text{ J}$)!`,
  },
  {
    code: "18.4",
    slug: "ep-18-4-compton-xrays-de-broglie-uncertainty",
    title: "Compton Effect, X-Rays, de Broglie Matter Waves & Uncertainty Principle",
    summary:
      "Compute photon scattering shifts, X-ray cutoff wavelengths, matter wavelengths for particles, and position-momentum uncertainty bounds.",
    estimated_minutes: 24,
    real_life_example:
      "Scanning electron microscopes resolve viruses and microchip transistors far below visible light's limit because accelerated electrons carry ultra-short de Broglie wavelengths—while hospital CT scanners exploit high-voltage X-ray tubes tuned by eV = hc / lambda_min.",
    formulas_markdown: String.raw`- **Compton Wavelength Shift** (scattering angle $\theta$): $\Delta\lambda = \lambda' - \lambda = \dfrac{h}{m_e c}(1 - \cos\theta)$, where $\dfrac{h}{m_e c} \approx 2.426 \times 10^{-12}\text{ m}$.
- **X-Ray Minimum Cutoff Wavelength** (tube voltage $V$): $\lambda_{\min} = \dfrac{hc}{eV}$.
- **de Broglie Matter Wavelength**: $\lambda = \dfrac{h}{p} = \dfrac{h}{mv}$ (electron across $V$: $\lambda = \dfrac{h}{\sqrt{2m_e eV}}$).
- **Heisenberg Uncertainty Principle**: $\Delta x\,\Delta p \ge \dfrac{\hbar}{2} = \dfrac{h}{4\pi}$, $\quad \Delta E\,\Delta t \ge \dfrac{\hbar}{2}$.`,
    content_markdown: String.raw`## Why It Matters

If light behaves like particles (photons carrying momentum $p = h/\lambda$), could solid particles like electrons behave like **waves**? Louis de Broglie answered *yes*—and within three years, electron beams produced unmistakable crystal diffraction rings! Together with Compton scattering, X-ray cutoffs, and Heisenberg's uncertainty limit, these ideas complete the bridge to modern quantum technology.

## Compton Scattering & X-Ray Cutoff

When an X-ray photon strikes a loosely bound electron like a billiard ball, the photon transfers energy and momentum to the recoiling electron and emerges with a **longer wavelength** ($\lambda' > \lambda$):

$$\Delta\lambda = \lambda' - \lambda = \frac{h}{m_e c}(1 - \cos\theta)$$

The shift depends **solely on scattering angle $\theta$**, peaking at $2h/(m_e c) \approx 4.85\text{ pm}$ for a head-on $180^\circ$ bounce!

Inside a hospital **X-ray tube**, electrons accelerated across voltage $V$ smash into a tungsten target. When an electron converts *100%* of its kinetic energy $eV$ into one single **bremsstrahlung** X-ray photon, that produces the sharpest shortest cutoff wavelength:

$$\lambda_{\min} = \frac{hc}{eV}$$

## de Broglie Matter Waves & Uncertainty Principle

Every moving particle carries an associated wavelength:

$$\lambda = \frac{h}{p} = \frac{h}{mv}$$

For a baseball ($0.15\text{ kg}$ at $40\text{ m/s}$), $\lambda \approx 10^{-34}\text{ m}$—completely undetectable! For a lightweight electron accelerated across $100\text{ V}$, $\lambda \approx 0.123\text{ nm}$—matching inter-atomic spacing in crystals!

Because particles exist as localized wave packets rather than mathematical dots, **Heisenberg's uncertainty principle** places an irreducible floor on simultaneous knowledge:

$$\Delta x\,\Delta p \ge \frac{h}{4\pi}, \qquad \Delta E\,\Delta t \ge \frac{h}{4\pi}$$

*(This is NOT clumsy equipment error—it is built directly into the wave nature of quantum reality!)*

## Real-Life Scientific Context

Optical microscopes hit a diffraction blur limit around ~$200\text{ nm}$ because of visible light's wavelength. **Electron microscopes** accelerate electrons to tens of kilovolts, shrinking their **de Broglie wavelength** to picometers so scientists can inspect individual protein complexes, SARS-CoV-2 spikes, and $3\text{ nm}$ smartphone transistors!

## Worked Numerical Problems

### Worked Example 1: Compton Shift at $90^\circ$ and $180^\circ$

**Problem:** Find the Compton wavelength shift when X-rays scatter off stationary electrons at (a) $\theta = 90^\circ$ and (b) $\theta = 180^\circ$ ($m_e = 9.109 \times 10^{-31}\text{ kg}$, $c = 3.00 \times 10^8\text{ m/s}$).

**Calculation:**

- Compton length: $\lambda_C = \dfrac{h}{m_e c} = \dfrac{6.626 \times 10^{-34}}{(9.109 \times 10^{-31})(3.00 \times 10^8)} = 2.425\text{ pm}$.
- (a) At $90^\circ$: $\Delta\lambda = 2.425(1 - 0) = 2.43\text{ pm}$.
- (b) At $180^\circ$: $\Delta\lambda = 2.425(1 - (-1)) = 4.85\text{ pm}$.

**Final Answer:** **(a) $2.43\text{ pm}$**; **(b) $4.85\text{ pm}$**.

### Worked Example 2: X-Ray Cutoff & Electron de Broglie Wavelength

**Problem:** Calculate (a) $\lambda_{\min}$ for a $30.0\text{ kV}$ X-ray tube, and (b) the de Broglie wavelength of an electron accelerated across $V = 100\text{ V}$.

**Calculation:**

- (a) $\lambda_{\min} = \dfrac{hc}{eV} = \dfrac{(6.626 \times 10^{-34})(3.00 \times 10^8)}{(1.602 \times 10^{-19})(3.00 \times 10^4)} = 4.14 \times 10^{-11}\text{ m} = 41.4\text{ pm}$.
- (b) $\lambda = \dfrac{h}{\sqrt{2m_e eV}} = \dfrac{6.626 \times 10^{-34}}{\sqrt{2(9.109 \times 10^{-31})(1.602 \times 10^{-19})(100)}} = 1.23 \times 10^{-10}\text{ m} = 123\text{ pm}$.

**Final Answer:** **(a) $41.4\text{ pm}$**; **(b) $123\text{ pm}$** (**$0.123\text{ nm}$**).

### Worked Example 3: Velocity Uncertainty of a Confined Electron

**Problem:** An electron is confined within an atom width $\Delta x = 1.0 \times 10^{-10}\text{ m}$. Estimate the minimum uncertainty in its speed $\Delta v$.

**Calculation:**

$$\Delta v = \frac{\Delta p}{m_e} \ge \frac{h}{4\pi m_e \Delta x} = \frac{6.626 \times 10^{-34}}{4\pi(9.109 \times 10^{-31})(1.0 \times 10^{-10})} \approx 5.79 \times 10^5\text{ m/s}$$

**Final Answer:** **$\Delta v \ge 5.8 \times 10^5\text{ m/s}$** (over $500\text{ km/s}$!).

## Common Mistakes & Checkpoints

- **Thinking $\Delta\lambda$ depends on incident wavelength in Compton scattering**: Only scattering angle $\theta$ controls $\Delta\lambda$—though the *fractional* shift $\Delta\lambda/\lambda$ is tiny for visible light, explaining why it shows up cleanly with X-rays!
- **Forgetting $4\pi$ vs. $2\pi$**: Standard Heisenberg limit is $\Delta x\,\Delta p \ge \dfrac{\hbar}{2} = \dfrac{h}{4\pi}$.`,
  },
  {
    code: "19.1",
    slug: "ep-19-1-atomic-models-bohr",
    title: "Thomson & Rutherford Models and Bohr's Atomic Model",
    summary:
      "Trace atomic model refinements from plum pudding and nuclear scattering to Bohr's quantized orbital radii and energy levels.",
    estimated_minutes: 22,
    real_life_example:
      "Quantum mechanics refined Bohr's neat circles into probability clouds, yet his quantized electron jump concept directly explains LED colors, laser pointers, and neon signs—where electrons emit exact photon wavelengths when dropping between allowed energy rungs.",
    formulas_markdown: String.raw`- **Bohr Angular Momentum Quantization**: $L = mvr_n = \dfrac{nh}{2\pi} = n\hbar$ ($n = 1, 2, 3, \dots$).
- **Bohr Orbital Radius** (hydrogen-like ion atomic number $Z$): $r_n = \dfrac{n^2}{Z}a_0$, where $a_0 = 0.529\text{ \AA} = 5.29 \times 10^{-11}\text{ m}$.
- **Hydrogen Energy Levels**: $E_n = -\dfrac{13.6\text{ eV}}{n^2}$ (for ion $Z$: $-\dfrac{13.6 Z^2}{n^2}\text{ eV}$).
- **Photon Emission / Absorption**: $\Delta E = |E_i - E_f| = hf = \dfrac{hc}{\lambda}$.`,
    content_markdown: String.raw`## Why It Matters

How did scientists discover that solid rock, water, and gold are more than $99.999999999\%$ empty space? Every atomic model in physics evolved because a sharp experiment broke the previous picture—culminating in **Niels Bohr's quantized atom**, the stepping stone to lasers, semiconductors, and modern chemistry.

## From Plum Pudding to Bohr's Orbits

| Model | Core Idea | Key Success / Fatal Flaw |
| :--- | :--- | :--- |
| **Thomson (1897)** | Positive dough embedded with negative electrons | Explained neutrality; **failed** to explain wide-angle alpha scattering |
| **Rutherford (1911)** | Tiny dense positive nucleus; mostly empty space | Explained gold-foil deflection; **classical flaw**: orbiting electrons should radiate and spiral inward in ~$10^{-11}\text{ s}$! |
| **Bohr (1913)** | Discrete stationary orbits ($L = n\hbar$); radiation only on jumps | Predicted hydrogen radii, $13.6\text{ eV}$ ionization, and exact line spectra; limited to single-electron atoms |

## Bohr's Three Postulates & Hydrogen Levels

1. **Stationary orbits**: Electrons orbit the nucleus without radiating energy in discrete rings where angular momentum equals integer multiples of $\hbar = h/(2\pi)$: $mvr_n = n\hbar$.
2. **Coulomb centripetal balance** yields quantized radii and energy levels for hydrogen ($Z = 1$):

$$r_n = (0.529\text{ \AA})\,n^2, \qquad E_n = -\frac{13.6\text{ eV}}{n^2}$$

*(Why negative energy? Because an electron bound inside an atom needs $+13.6\text{ eV}$ added just to reach free zero energy at $n = \infty$—the **ionization energy** of hydrogen!)*

3. **Quantum jumps**: Emitting or absorbing a photon happens only when an electron leaps between levels:

$$hf = E_{\text{high}} - E_{\text{low}}$$

## Real-Life Scientific Context

Streetlights, advertising neon tubes, and laser bar-code scanners operate directly on **quantized energy jumps**. Pump electric energy into gas or semiconductor electrons to push them onto higher rungs; as they drop back down, they release single-color photons determined purely by the exact step gap $\Delta E$.

## Worked Numerical Problems

### Worked Example 1: Hydrogen Second & Third Orbit Properties

**Problem:** Compute the radius $r_2$ and energies $E_2$ and $E_3$ of the hydrogen atom ($n = 2, 3$).

**Calculation:**

- $r_2 = 2^2(0.529\text{ \AA}) = 4(0.529) = 2.116\text{ \AA} = 2.12 \times 10^{-10}\text{ m}$.
- $E_2 = -\dfrac{13.6}{2^2} = -3.40\text{ eV}$.
- $E_3 = -\dfrac{13.6}{3^2} = -1.51\text{ eV}$.

**Final Answer:** **$r_2 = 2.12\text{ \AA}$**, **$E_2 = -3.40\text{ eV}$**, **$E_3 = -1.51\text{ eV}$**.

### Worked Example 2: Energy Jump & Photon Emitted

**Problem:** A hydrogen electron falls from $n = 3$ ($-1.51\text{ eV}$) to $n = 2$ ($-3.40\text{ eV}$). Find the emitted photon energy in eV and joules.

**Calculation:**

$$\Delta E = E_3 - E_2 = (-1.51) - (-3.40) = 1.89\text{ eV}$$

$$\Delta E_J = (1.89)(1.602 \times 10^{-19}) = 3.03 \times 10^{-19}\text{ J}$$

**Final Answer:** **$1.89\text{ eV}$** (**$3.03 \times 10^{-19}\text{ J}$**, corresponding to hydrogen's vivid crimson red line!).

## Common Mistakes & Checkpoints

- **Calling $E_2 = -3.40\text{ eV}$ "less energy" wrong in sign**: $-3.40\text{ eV}$ lies **higher** than the ground state $-13.6\text{ eV}$! Moving from $n=1$ to $n=2$ absorbs $+10.2\text{ eV}$.
- **Applying raw Bohr formulas to multi-electron atoms**: Electron-electron repulsion requires full quantum mechanics (Schrodinger wavefunctions) beyond single-electron ions.`,
  },
  {
    code: "19.2",
    slug: "ep-19-2-hydrogen-emission-spectrum",
    title: "Hydrogen Emission Spectrum: Lyman, Balmer, Paschen, Brackett & Pfund Series",
    summary:
      "Use the Rydberg formula to classify electron transitions and wavelengths across ultraviolet, visible, and infrared spectral series.",
    estimated_minutes: 22,
    real_life_example:
      "Astronomers identify pink glowing hydrogen star-forming nebulae (like the Orion Nebula) thousands of light-years away by spotting the unmistakable 656.3 nm red Balmer-alpha emission fingerprint—and measure cosmic redshift from how far that line shifts!",
    formulas_markdown: String.raw`- **Rydberg Formula**: $\dfrac{1}{\lambda} = R_H\left(\dfrac{1}{n_1^2} - \dfrac{1}{n_2^2}\right)$, with $n_2 > n_1$.
- **Rydberg Constant**: $R_H = 1.097 \times 10^7\text{ m}^{-1}$.
- **Longest Line** (first member): $n_2 = n_1 + 1$.
- **Shortest Line** (series limit): $n_2 = \infty \implies \lambda_{\min} = \dfrac{n_1^2}{R_H}$.`,
    content_markdown: String.raw`## Why It Matters

Pass sunlight through a prism and you see a smooth rainbow. Pass glowing hydrogen gas through the same prism and you see only razor-sharp colored stripes against total darkness—an **atomic barcode** unique to hydrogen! Every chemical element prints its own spectral signature, allowing scientists to decode the chemistry of distant stars without leaving Earth.

## The Five Hydrogen Spectral Series

Whenever an excited electron drops from an upper level $n_2$ down to a fixed lower level $n_1$, the emitted wavelength satisfies the **Rydberg equation**:

$$\frac{1}{\lambda} = R_H\left(\frac{1}{n_1^2} - \frac{1}{n_2^2}\right), \qquad R_H = 1.097 \times 10^7\text{ m}^{-1}$$

Grouping lines by their **destination rung $n_1$** gives hydrogen's five famous series:

| Series Name | Lower Level ($n_1$) | Upper Levels ($n_2$) | Electromagnetic Region |
| :--- | :--- | :--- | :--- |
| **Lyman** | $1$ | $2, 3, 4, \dots$ | **Ultraviolet (UV)** |
| **Balmer** | $2$ | $3, 4, 5, \dots$ | **Visible** (and near-UV) |
| **Paschen** | $3$ | $4, 5, 6, \dots$ | **Infrared (IR)** |
| **Brackett** | $4$ | $5, 6, 7, \dots$ | **Infrared (IR)** |
| **Pfund** | $5$ | $6, 7, 8, \dots$ | **Far Infrared** |

Think intuitively: landing on **$n_1 = 1$** releases the biggest energy drop (short UV wavelengths); landing on **$n_1 = 2$** falls right in the **visible window** ($656\text{ nm}$ red, $486\text{ nm}$ blue-green, $434\text{ nm}$ violet); landing on $n_1 \ge 3$ releases smaller energy jumps in the **infrared**!

## Absorption vs. Emission

Notice that cool hydrogen gas sitting in front of a white-light source absorbs those **exact same** wavelengths, printing dark absorption gaps across the continuous rainbow—the precise mechanism producing dark **Fraunhofer lines** inside sunlight!

## Real-Life Scientific Context

In astrophysics, the vivid **H-alpha ($656.3\text{ nm}$)** Balmer transition reveals solar prominences, star-forming clouds, and rotating galactic arms across millions of light-years. Comparing its observed wavelength against the lab value $656.3\text{ nm}$ directly tells astronomers how fast a galaxy races toward or away from us!

## Worked Numerical Problems

### Worked Example 1: Balmer-Alpha (Red Line) Wavelength

**Problem:** Find the longest wavelength in the **Balmer series** ($n_1 = 2$, $n_2 = 3$).

**Calculation:**

$$\frac{1}{\lambda} = (1.097 \times 10^7)\left(\frac{1}{2^2} - \frac{1}{3^2}\right) = (1.097 \times 10^7)\left(\frac{1}{4} - \frac{1}{9}\right) = (1.097 \times 10^7)\left(\frac{5}{36}\right)$$

$$\lambda = \frac{36}{5(1.097 \times 10^7)} = 6.563 \times 10^{-7}\text{ m} = 656.3\text{ nm}$$

**Final Answer:** **$\lambda = 656.3\text{ nm}$** (visible deep red).

### Worked Example 2: First Lyman Line & Balmer Series Limit

**Problem:** Compute (a) the first **Lyman** line ($n_1 = 1$, $n_2 = 2$), and (b) the **Balmer series limit** ($n_1 = 2$, $n_2 = \infty$).

**Calculation:**

- (a) $\dfrac{1}{\lambda} = (1.097 \times 10^7)\left(1 - \dfrac{1}{4}\right) = \dfrac{3}{4}(1.097 \times 10^7) \implies \lambda = 121.5\text{ nm}$ (deep UV).
- (b) $\dfrac{1}{\lambda_{\min}} = (1.097 \times 10^7)\left(\dfrac{1}{4} - 0\right) \implies \lambda_{\min} = \dfrac{4}{1.097 \times 10^7} = 364.6\text{ nm}$ (near UV).

**Final Answer:** **(a) $121.5\text{ nm}$ (UV)**; **(b) $364.6\text{ nm}$ (series limit)**.

## Common Mistakes & Checkpoints

- **Swapping $n_1$ and $n_2$ to produce negative wavelength**: The **smaller** integer ($n_1$) always goes first inside $(1/n_1^2 - 1/n_2^2)$!
- **Forgetting to invert $1/\lambda$ at the end**: $1.52 \times 10^6\text{ m}^{-1}$ is the wavenumber—take its reciprocal to get wavelength $\lambda$.`,
  },
  {
    code: "19.3",
    slug: "ep-19-3-nuclear-structure-binding-energy-decay",
    title: "Nuclear Structure, Mass Defect, Binding Energy, Radioactive Decay & Half-Life",
    summary:
      "Calculate binding energy per nucleon, interpret alpha/beta/gamma decay modes, and solve exponential decay and half-life problems.",
    estimated_minutes: 23,
    real_life_example:
      "Archaeologists date ancient wood, bones, and manuscripts using radioactive carbon-14 (half-life 5,730 years), while hospitals deploy short-lived technetium-99m tracers to image blood flow and detect tumors safely within hours.",
    formulas_markdown: String.raw`- **Atomic Mass Unit Conversion**: $1\text{ u} = 1.6605 \times 10^{-27}\text{ kg} \equiv 931.5\text{ MeV}/c^2$.
- **Mass Defect & Binding Energy** ($Z$ protons, $N = A - Z$ neutrons):
  - $\Delta m = [Zm_p + (A - Z)m_n] - m_{\text{nuc}}$, $\quad \text{BE} = \Delta m \times 931.5\text{ MeV}$.
- **Radioactive Decay Law**: $N(t) = N_0 e^{-\lambda t}$, $\quad A = \left|\dfrac{dN}{dt}\right| = \lambda N$ (SI unit: **becquerel, Bq** $= 1\text{ decay/s}$).
- **Half-Life & Mean Life**: $T_{1/2} = \dfrac{\ln 2}{\lambda} \approx \dfrac{0.693}{\lambda}$, $\quad \tau = \dfrac{1}{\lambda}$; $\quad \dfrac{N}{N_0} = \left(\dfrac{1}{2}\right)^{t / T_{1/2}}$.`,
    content_markdown: String.raw`## Why It Matters

Pack positively charged protons tightly into a nucleus just femtometers ($10^{-15}\text{ m}$) wide and electric repulsion tries to blast them apart immediately. Only the immensely powerful, ultra-short-range **strong nuclear force** glues nucleons together—leaving every assembled nucleus slightly *lighter* than its separated parts!

## Mass Defect & Binding Energy

Weigh a helium-4 nucleus ($2$ protons + $2$ neutrons) and compare against $2m_p + 2m_n$ separately: the assembled nucleus is missing roughly $0.0304\text{ u}$! That **mass defect ($\Delta m$)** represents the **binding energy (BE)** released when the nucleons locked together:

$$\text{BE} = \Delta m \times 931.5\text{ MeV/u}$$

Dividing by total nucleon count **$A$** gives **binding energy per nucleon** ($\text{BE}/A$), peaking near **iron-56** ($8.8\text{ MeV/nucleon}$). Lighter nuclei gain stability by **fusing** upward toward iron; giant nuclei gain stability by **splitting (fission)** toward iron!

## Alpha, Beta & Gamma Decay Modes

Unstable nuclei shed excess energy or rebalance proton/neutron ratios randomly:

| Decay Mode | Particle Emitted | Change in $(Z, A)$ | Penetrating Power |
| :--- | :--- | :--- | :--- |
| **Alpha ($\alpha$)** | Helium nucleus $\,{}^{4}_{2}\text{He}$ | $Z - 2,\; A - 4$ | Stopped by sheet of paper |
| **Beta-minus ($\beta^-$)** | Electron $e^- + \bar{\nu}_e$ | $Z + 1,\; A$ unchanged | Stopped by thin aluminum |
| **Gamma ($\gamma$)** | High-energy photon | $Z, A$ unchanged | Needs thick lead or concrete |

## Exponential Decay & Half-Life

Radioactive decay is purely probabilistic—you cannot predict when one nucleus splits, yet trillions obey a razor-clean exponential law:

$$N(t) = N_0 e^{-\lambda t} = N_0\left(\frac{1}{2}\right)^{t/T_{1/2}}, \qquad T_{1/2} = \frac{\ln 2}{\lambda} \approx \frac{0.693}{\lambda}$$

Here **$T_{1/2}$** is the **half-life**: time required for *half* of any starting sample to decay. After $1, 2, 3$ half-lives, $50\%, 25\%, 12.5\%$ remain—never hitting strictly zero in one finite step.

## Real-Life Scientific Context

Living plants constantly absorb atmospheric **carbon-14** ($T_{1/2} = 5730\text{ yr}$); once they die, intake stops and the C-14 ratio ticks downward like a nuclear stopwatch, letting archaeologists date artifacts up to ~$50{,}000$ years old! In medicine, smoke detectors rely on safe shielded americium-241 alpha sources, and hospitals track organs with short-lived gamma emitters.

## Worked Numerical Problems

### Worked Example 1: Binding Energy of Helium-4

**Problem:** Given $m_p = 1.007276\text{ u}$, $m_n = 1.008665\text{ u}$, and helium-4 nuclear mass $m_{\text{He}} = 4.001506\text{ u}$, calculate $\Delta m$, total binding energy, and $\text{BE}/A$.

**Calculation:**

- Separate parts: $2(1.007276) + 2(1.008665) = 2.014552 + 2.017330 = 4.031882\text{ u}$.
- Mass defect: $\Delta m = 4.031882 - 4.001506 = 0.030376\text{ u}$.
- Total BE: $0.030376 \times 931.5 = 28.30\text{ MeV}$.
- Per nucleon: $\text{BE}/A = \dfrac{28.30}{4} = 7.07\text{ MeV/nucleon}$.

**Final Answer:** **$\Delta m = 0.03038\text{ u}$**, **$\text{BE} = 28.30\text{ MeV}$**, **$\text{BE}/A = 7.07\text{ MeV/nucleon}$**.

### Worked Example 2: Radiocarbon Dating

**Problem:** An ancient wooden relic holds only **$25\%$** of the carbon-14 concentration of fresh wood ($T_{1/2} = 5730\text{ yr}$). Estimate its age, and find what fraction remains after $17{,}190\text{ yr}$.

**Calculation:**

- $25\% = 1/4 = (1/2)^2 \implies$ **$2$ half-lives** passed: $t = 2(5730) = 11{,}460\text{ yr}$.
- At $t = 17{,}190\text{ yr}$: $n = 17{,}190 / 5730 = 3$ half-lives $\implies N/N_0 = (1/2)^3 = 1/8 = 12.5\%$.

**Final Answer:** Relic is **$11{,}460\text{ years}$ old**; **$12.5\%$** remains at $17{,}190\text{ years}$.

## Common Mistakes & Checkpoints

- **Saying a sample disappears entirely after two half-lives**: After $2 T_{1/2}$, **$25\%$** still remains (half of a half), *not* $0\%$!
- **Confusing half-life $T_{1/2}$ with mean lifetime $\tau$**: Mean lifetime $\tau = 1/\lambda$ is longer than $T_{1/2} = 0.693/\lambda$.`,
  },
  {
    code: "19.4",
    slug: "ep-19-4-nuclear-fission-fusion-reactors",
    title: "Nuclear Reactions, Nuclear Fission, Nuclear Fusion & Nuclear Reactors",
    summary:
      "Balance nuclear reaction equations, compare energy release in fission versus fusion, and trace core control components in reactors.",
    estimated_minutes: 23,
    real_life_example:
      "Nuclear power plants supply steady, carbon-free electricity by controlling uranium-235 fission chain reactions with graphite/water moderators and boron control rods—while the Sun shines every second by fusing 600 million tons of hydrogen into helium deep inside its 15-million-kelvin core.",
    formulas_markdown: String.raw`- **Conservation Laws in Every Nuclear Reaction**:
  - Mass number: $\sum A_{\text{before}} = \sum A_{\text{after}}$.
  - Atomic number (charge): $\sum Z_{\text{before}} = \sum Z_{\text{after}}$.
- **Reaction Q-Value**: $Q = (m_{\text{reactants}} - m_{\text{products}}) \times 931.5\text{ MeV/u}$ ($Q > 0$: **exothermic**, releases energy).
- **Typical Fission**: $\,{}^{235}_{92}\text{U} + {}^{1}_{0}\text{n} \to {}^{141}_{56}\text{Ba} + {}^{92}_{36}\text{Kr} + 3\,{}^{1}_{0}\text{n} + Q$.
- **Typical Fusion (D-T)**: $\,{}^{2}_{1}\text{H} + {}^{3}_{1}\text{H} \to {}^{4}_{2}\text{He} + {}^{1}_{0}\text{n} + 17.59\text{ MeV}$.`,
    content_markdown: String.raw`## Why It Matters

One kilogram of gasoline releases roughly $45\text{ MJ}$ when burned chemically. One kilogram of uranium-235 undergoing **nuclear fission** releases roughly **$80\text{ trillion joules}$**—nearly two million times more energy from the exact same mass! Both **fission** (splitting giant nuclei) and **fusion** (merging light nuclei) unlock binding energy stored inside atomic cores.

## Balancing Reactions & Q-Values

In every nuclear equation, both the **total nucleon count ($A$, superscripts)** and **total electric charge ($Z$, subscripts)** must match identically on left and right sides. Energy released equals missing mass converted via $E = mc^2$:

$$Q = \left(\sum m_{\text{reactants}} - \sum m_{\text{products}}\right) \times 931.5\text{ MeV/u}$$

Positive $Q$ means the reaction runs **exothermically**, delivering kinetic energy to product fragments and gamma rays!

## Fission vs. Fusion

| Feature | Nuclear Fission | Nuclear Fusion |
| :--- | :--- | :--- |
| **Process** | Heavy nucleus splits into medium fragments | Light nuclei fuse into heavier nucleus |
| **Trigger** | Slow (thermal) neutron strikes $\,{}^{235}\text{U}$ | Ultra-high heat ($> 10^7\text{ K}$) overcomes Coulomb repulsion |
| **Energy per reaction** | ~**$173\text{–}200\text{ MeV}$** per uranium | ~**$17.6\text{ MeV}$** per D-T (much **higher per kg**!) |
| **Long-lived waste** | Radioactive fission products | Minimal (helium ash + activated walls) |
| **Current status** | Commercial power plants worldwide | Powers Sun/stars; active global reactor research |

## Inside a Controlled Nuclear Reactor

Each uranium fission spits out **2 to 3 fresh neutrons**, risking an uncontrolled exponential **chain reaction** unless carefully governed. Five core parts keep power steady (exactly $1$ surviving neutron per fission, *critical state*):

1. **Fuel rods**: Enriched uranium oxide ($\,{}^{235}\text{U}$).
2. **Moderator** (ordinary water, heavy water, or graphite): Slows fast neutrons down to thermal speeds where uranium captures them efficiently.
3. **Control rods** (boron or cadmium): Absorb excess neutrons; dropping them all stops the chain reaction safely.
4. **Coolant**: Carries intense core heat to steam turbines driving AC generators.
5. **Radiation shielding**: Thick steel vessel + reinforced concrete containment dome.

## Real-Life Scientific Context

Nuclear power stations generate zero direct $\text{CO}_2$ during operation and run rain or shine. Meanwhile, international **tokamak** fusion experiments use gigantic superconducting magnetic donuts to hold scorching hydrogen plasma away from solid walls, pursuing the same clean reaction that lights up every star in the night sky.

## Worked Numerical Problems

### Worked Example 1: Energy Released in D-T Fusion

**Problem:** Given $\,{}^{2}\text{H} = 2.014102\text{ u}$, $\,{}^{3}\text{H} = 3.016049\text{ u}$, $\,{}^{4}\text{He} = 4.002603\text{ u}$, and $\,{}^{1}\text{n} = 1.008665\text{ u}$, find the energy $Q$ released per deuterium-tritium fusion event.

**Calculation:**

- Reactants: $2.014102 + 3.016049 = 5.030151\text{ u}$.
- Products: $4.002603 + 1.008665 = 5.011268\text{ u}$.
- Mass defect: $\Delta m = 5.030151 - 5.011268 = 0.018883\text{ u}$.
- $Q = 0.018883 \times 931.5 = 17.59\text{ MeV}$.

**Final Answer:** **$Q = 17.59\text{ MeV}$** per fusion event.

### Worked Example 2: Energy Released in Uranium-235 Fission

**Problem:** For $\,{}^{235}\text{U} + {}^{1}\text{n} \to {}^{141}\text{Ba} + {}^{92}\text{Kr} + 3\,{}^{1}\text{n}$, use masses $\,{}^{235}\text{U} = 235.0439\text{ u}$, $\,{}^{141}\text{Ba} = 140.9144\text{ u}$, $\,{}^{92}\text{Kr} = 91.9262\text{ u}$, $\,{}^{1}\text{n} = 1.0087\text{ u}$. Verify balance and compute prompt $Q$.

**Calculation:**

- Balance check: $A$: $235 + 1 = 236 = 141 + 92 + 3$; $Z$: $92 + 0 = 56 + 36 + 0$. Balanced!
- Reactants: $235.0439 + 1.0087 = 236.0526\text{ u}$.
- Products: $140.9144 + 91.9262 + 3(1.0087) = 235.8667\text{ u}$.
- $\Delta m = 236.0526 - 235.8667 = 0.1859\text{ u} \implies Q = 0.1859 \times 931.5 = 173.2\text{ MeV}$.

**Final Answer:** Prompt **$Q = 173.2\text{ MeV}$** (total approaches **~$200\text{ MeV}$** including prompt gamma rays and subsequent decays!).

## Common Mistakes & Checkpoints

- **Forgetting to balance emitted neutrons**: Missing the "$3$" in $3\,{}^1_0\text{n}$ leaves mass numbers unbalanced and throws off $Q$ by nearly $1900\text{ MeV}$!
- **Confusing moderator vs. control rod**: A **moderator** *slows* neutrons (water/graphite); **control rods** *absorb* neutrons (boron/cadmium).`,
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
  console.log("\n=== Elementary Physics Part 6 Verification Table ===");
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
      "Configure web/.env.local and re-run: cd web && node scripts/seed-physics-part6.mjs"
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
    .in("module_number", [17, 18, 19]);

  if (modsRes.error || !modsRes.data || modsRes.data.length < 3) {
    throw new Error("Could not find Modules 17-19 for elementary-physics.");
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
  console.log("All 12 Elementary Physics sub-modules (17.1-19.4) seeded cleanly.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
