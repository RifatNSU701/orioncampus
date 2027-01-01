/**
 * Curated Question Banks & Parameterized Numerical Generators for
 * Elementary Physics (21 Modules, 84 Sub-Modules, 20 sets per assessment).
 *
 * Strictly zero emojis and zero forbidden terms.
 */

const G = 9.81;
const C = 3.0e8;
const H = 6.626e-34;
const E_CHG = 1.602e-19;
const MU0 = 4 * Math.PI * 1e-7;
const R_GAS = 8.314;
const RH = 1.097e7;

function r2(n) {
  return Math.round(n * 100) / 100;
}

function r1(n) {
  return Math.round(n * 10) / 10;
}

function r3(n) {
  return Math.round(n * 1000) / 1000;
}

// ---------------------------------------------------------------------------
// 1. All 21 Modules & 84 Sub-Modules Metadata (matching migration 021 verbatim)
// ---------------------------------------------------------------------------

export const PHYSICS_MODULES = [
  { num: 1, phase: 1, title: "Physical World and Measurement", subs: [
    ["1.1", "ep-1-1-scope-of-physics", "Scope of Physics, Scientific Method, Laws, Postulates & Theories", "hypothesis", "SI theory", "observation and experiment"],
    ["1.2", "ep-1-2-si-units-dimensional-analysis", "Fundamental & Derived Quantities, SI Units and Dimensional Analysis", "SI unit", "dimension", "homogeneous equation"],
    ["1.3", "ep-1-3-measurement-instruments", "Measurement Instruments: Vernier Calipers, Screw Gauge & Spherometer", "least count", "zero error", "pitch"],
    ["1.4", "ep-1-4-errors-accuracy-significant-figures", "Errors in Measurement, Accuracy, Precision & Significant Figures", "systematic error", "random error", "significant figures"],
  ]},
  { num: 2, phase: 1, title: "Vectors", subs: [
    ["2.1", "ep-2-1-scalar-vector-types", "Scalar & Vector Quantities, Representation and Types of Vectors", "magnitude", "direction", "unit vector"],
    ["2.2", "ep-2-2-vector-addition-parallelogram-resolution", "Vector Addition, Subtraction, Parallelogram Law & Resolution", "parallelogram law", "resultant", "component"],
    ["2.3", "ep-2-3-unit-vectors-dot-cross-product", "Cartesian Unit Vectors, Dot Product & Cross Product", "dot product", "cross product", "orthogonal"],
    ["2.4", "ep-2-4-vector-calculus-operators", "Vector Calculus: Differentiation, Integration, Gradient, Divergence & Curl", "gradient", "divergence", "curl"],
  ]},
  { num: 3, phase: 1, title: "Dynamics", subs: [
    ["3.1", "ep-3-1-reference-frames-motion-graphs", "Reference Frames, Displacement, Velocity, Acceleration & Motion Graphs", "reference frame", "slope", "velocity-time"],
    ["3.2", "ep-3-2-uniform-acceleration-free-fall", "Equations of Uniformly Accelerated Motion & Free-Falling Bodies", "free fall", "constant acceleration", "gravity"],
    ["3.3", "ep-3-3-projectile-motion", "Projectile Motion: Trajectory, Time of Flight, Maximum Height & Range", "parabola", "horizontal range", "time of flight"],
    ["3.4", "ep-3-4-uniform-circular-motion", "Uniform Circular Motion, Angular Kinematics & Centripetal Acceleration", "centripetal", "angular velocity", "radius"],
  ]},
  { num: 4, phase: 1, title: "Newtonian Mechanics", subs: [
    ["4.1", "ep-4-1-newtons-laws-force-impulse", "Newton's Laws of Motion, Force, Inertia, Impulse & Applications", "inertia", "impulse", "free-body"],
    ["4.2", "ep-4-2-momentum-conservation-collisions", "Conservation of Linear Momentum & Elastic / Inelastic Collisions", "momentum", "elastic collision", "conservation"],
    ["4.3", "ep-4-3-friction-banking-circular-dynamics", "Friction, Banking of Roads & Circular Dynamics", "banking angle", "normal force", "friction"],
    ["4.4", "ep-4-4-rotational-dynamics-inertia-torque", "Rotational Dynamics: Moment of Inertia, Torque, Angular Momentum & Axes Theorems", "moment of inertia", "torque", "angular momentum"],
  ]},
  { num: 5, phase: 1, title: "Work, Energy and Power", subs: [
    ["5.1", "ep-5-1-work-constant-variable-forces", "Work Done by Constant and Variable Forces", "joule", "displacement", "dot product"],
    ["5.2", "ep-5-2-kinetic-potential-work-energy-theorem", "Kinetic Energy, Work-Energy Theorem & Potential Energy", "kinetic energy", "potential energy", "work-energy"],
    ["5.3", "ep-5-3-conservative-forces-mechanical-energy", "Conservative & Non-Conservative Forces and Conservation of Mechanical Energy", "conservative force", "mechanical energy", "path independent"],
    ["5.4", "ep-5-4-power-efficiency-applications", "Power, Efficiency & Practical Applications", "watt", "efficiency", "center of mass"],
  ]},
  { num: 6, phase: 1, title: "Gravitation and Gravity", subs: [
    ["6.1", "ep-6-1-universal-gravitation-keplers-laws", "Newton's Law of Universal Gravitation & Kepler's Laws of Planetary Motion", "inverse-square", "ellipse", "period"],
    ["6.2", "ep-6-2-variation-of-gravity", "Acceleration Due to Gravity and Its Variation with Altitude, Depth & Rotation", "altitude", "depth", "latitude"],
    ["6.3", "ep-6-3-gravitational-field-potential", "Gravitational Field Intensity and Gravitational Potential", "field intensity", "potential", "mass"],
    ["6.4", "ep-6-4-escape-orbital-velocity-satellites", "Escape Velocity, Orbital Velocity & Artificial Satellites", "escape velocity", "geostationary", "orbital speed"],
  ]},
  { num: 7, phase: 1, title: "Structural Properties of Matter", subs: [
    ["7.1", "ep-7-1-intermolecular-forces-elasticity-hookes-law", "Intermolecular Forces, Elasticity, Stress, Strain & Hooke's Law", "stress", "strain", "elastic limit"],
    ["7.2", "ep-7-2-moduli-of-elasticity-poissons-ratio", "Moduli of Elasticity, Poisson's Ratio & Elastic Potential Energy", "Young modulus", "Poisson ratio", "strain energy"],
    ["7.3", "ep-7-3-surface-tension-angle-of-contact-capillarity", "Surface Tension, Surface Energy, Angle of Contact & Capillarity", "surface tension", "meniscus", "capillary"],
    ["7.4", "ep-7-4-viscosity-stokes-bernoulli", "Fluid Dynamics: Viscosity, Stokes' Law, Terminal Velocity & Bernoulli's Principle", "terminal velocity", "viscosity", "Bernoulli"],
  ]},
  { num: 8, phase: 1, title: "Periodic Motion", subs: [
    ["8.1", "ep-8-1-periodic-oscillatory-shm-characteristics", "Periodic & Oscillatory Motion and Characteristics of Simple Harmonic Motion", "restoring force", "amplitude", "phase"],
    ["8.2", "ep-8-2-differential-equation-shm", "Differential Equation of SHM, Displacement, Velocity & Acceleration", "omega", "equilibrium", "sinusoidal"],
    ["8.3", "ep-8-3-energy-in-shm", "Energy in Simple Harmonic Motion", "kinetic", "potential", "constant total"],
    ["8.4", "ep-8-4-pendulum-spring-mass-systems", "Simple Pendulum, Spring-Mass Systems & Practical Applications", "pendulum", "length", "spring constant"],
  ]},
  { num: 9, phase: 1, title: "Waves", subs: [
    ["9.1", "ep-9-1-mechanical-waves-progressive-equation", "Mechanical Waves, Transverse & Longitudinal Waves and Progressive Wave Equation", "transverse", "longitudinal", "wavelength"],
    ["9.2", "ep-9-2-superposition-stationary-waves", "Superposition of Waves, Stationary Waves & Nodes/Antinodes", "node", "antinode", "standing wave"],
    ["9.3", "ep-9-3-beats-forced-vibrations-resonance", "Beats, Free & Forced Vibrations and Resonance", "beat frequency", "resonance", "natural frequency"],
    ["9.4", "ep-9-4-sound-intensity-decibel-harmonics", "Sound Intensity, Decibel Scale, Musical Harmonics, Vibrating Strings & Organ Pipes", "decibel", "harmonic", "overtone"],
  ]},
  { num: 10, phase: 1, title: "Ideal Gas and Kinetic Theory of Gases", subs: [
    ["10.1", "ep-10-1-gas-laws-ideal-gas-equation", "Gas Laws and the Ideal Gas Equation", "Kelvin", "Boyle", "ideal gas"],
    ["10.2", "ep-10-2-kinetic-theory-pressure-rms-velocity", "Kinetic Theory of Gases, Pressure Equation & RMS Velocity", "RMS speed", "elastic collision", "pressure"],
    ["10.3", "ep-10-3-degrees-of-freedom-equipartition-mean-free-path", "Degrees of Freedom, Equipartition of Energy & Mean Free Path", "degrees of freedom", "equipartition", "mean free path"],
    ["10.4", "ep-10-4-saturated-vapor-dew-point-humidity", "Saturated Vapor, Dew Point, Relative Humidity & Hygrometry", "dew point", "relative humidity", "saturation"],
  ]},
  { num: 11, phase: 2, title: "Thermodynamics", subs: [
    ["11.1", "ep-11-1-thermal-equilibrium-zeroth-law-thermometry", "Thermal Equilibrium, Zeroth Law, Thermometry & Temperature Scales", "thermal equilibrium", "Zeroth Law", "Kelvin"],
    ["11.2", "ep-11-2-first-law-internal-energy-specific-heats", "First Law of Thermodynamics, Internal Energy & Specific Heats", "internal energy", "First Law", "Mayer relation"],
    ["11.3", "ep-11-3-thermodynamic-processes", "Thermodynamic Processes: Isothermal, Adiabatic, Isobaric & Isochoric", "isothermal", "adiabatic", "isobaric"],
    ["11.4", "ep-11-4-second-law-carnot-entropy", "Second Law of Thermodynamics, Carnot Cycle, Heat Engines, Refrigerators & Entropy", "Carnot", "efficiency", "entropy"],
  ]},
  { num: 12, phase: 2, title: "Static Electricity", subs: [
    ["12.1", "ep-12-1-electric-charge-induction-coulombs-law", "Electric Charge, Quantization, Induction & Coulomb's Law", "quantization", "induction", "inverse-square"],
    ["12.2", "ep-12-2-electric-field-dipole-gauss-law", "Electric Field Intensity, Field Lines, Electric Dipole & Gauss's Law", "electric flux", "Gauss law", "dipole"],
    ["12.3", "ep-12-3-electric-potential-equipotential-ev", "Electric Potential, Potential Difference, Equipotential Surfaces & Electron-Volt", "equipotential", "volt", "electron-volt"],
    ["12.4", "ep-12-4-capacitors-dielectrics-stored-energy", "Capacitors, Parallel-Plate Capacitance, Dielectrics, Combinations & Stored Energy", "capacitance", "dielectric", "farad"],
  ]},
  { num: 13, phase: 2, title: "Current Electricity", subs: [
    ["13.1", "ep-13-1-current-drift-velocity-ohms-law", "Electric Current, Drift Velocity, Ohm's Law, Resistance & Temperature Dependence", "drift velocity", "Ohm law", "resistivity"],
    ["13.2", "ep-13-2-resistor-networks-ammeter-voltmeter", "Series & Parallel Resistor Networks, Shunt, Ammeter & Voltmeter Conversion", "shunt", "multiplier", "parallel"],
    ["13.3", "ep-13-3-emf-internal-resistance-joule-heating", "EMF, Internal Resistance, Grouping of Cells & Joule's Law of Heating", "terminal voltage", "internal resistance", "Joule heating"],
    ["13.4", "ep-13-4-kirchhoff-wheatstone-potentiometer", "Kirchhoff's Laws, Wheatstone Bridge, Meter Bridge & Potentiometer", "Kirchhoff", "null deflection", "Wheatstone"],
  ]},
  { num: 14, phase: 2, title: "Magnetic Effects of Current and Magnetism", subs: [
    ["14.1", "ep-14-1-magnetic-field-lorentz-hall-effect", "Magnetic Field, Lorentz Force, Force on Conductors & Hall Effect", "Lorentz force", "tesla", "Hall voltage"],
    ["14.2", "ep-14-2-biot-savart-ampere-solenoids", "Biot-Savart Law, Ampere's Circuital Law, Solenoids & Toroids", "Biot-Savart", "Ampere law", "solenoid"],
    ["14.3", "ep-14-3-parallel-currents-torque-galvanometer", "Force Between Parallel Currents, Torque on a Current Loop & Moving-Coil Galvanometer", "radial field", "dipole torque", "attract"],
    ["14.4", "ep-14-4-terrestrial-magnetism-magnetic-materials", "Terrestrial Magnetism and Magnetic Materials", "dip angle", "declination", "ferromagnetic"],
  ]},
  { num: 15, phase: 2, title: "Electromagnetic Induction and Alternating Current", subs: [
    ["15.1", "ep-15-1-magnetic-flux-faraday-lenz", "Magnetic Flux, Faraday's Laws of Induction & Lenz's Law", "weber", "Faraday law", "Lenz law"],
    ["15.2", "ep-15-2-self-mutual-induction-eddy-currents", "Self-Induction, Mutual Induction, Inductor Energy & Eddy Currents", "henry", "eddy current", "mutual induction"],
    ["15.3", "ep-15-3-ac-generators-transformers-transmission", "AC Generators, Transformers & Electric Power Transmission", "turns ratio", "step-up", "transmission loss"],
    ["15.4", "ep-15-4-alternating-current-rms-rlc-circuits", "Alternating Current: Peak, Average & RMS Values, Phase & RLC Circuits", "RMS", "impedance", "resonance"],
  ]},
  { num: 16, phase: 2, title: "Geometrical Optics", subs: [
    ["16.1", "ep-16-1-refraction-snell-tir-optical-fibers", "Refraction of Light, Snell's Law, Total Internal Reflection & Optical Fibers", "Snell law", "critical angle", "optical fiber"],
    ["16.2", "ep-16-2-prism-refraction-deviation-dispersion", "Refraction Through a Prism, Minimum Deviation & Dispersion", "minimum deviation", "dispersion", "violet"],
    ["16.3", "ep-16-3-thin-lenses-lens-maker-power", "Thin Lenses, Lens Maker's Formula, Lens Combinations & Power of a Lens", "diopter", "focal length", "lens maker"],
    ["16.4", "ep-16-4-optical-instruments-microscope-telescope", "Optical Instruments: Simple Microscope, Compound Microscope & Astronomical Telescope", "angular magnification", "objective", "eyepiece"],
  ]},
  { num: 17, phase: 2, title: "Physical Optics", subs: [
    ["17.1", "ep-17-1-electromagnetic-spectrum-huygens-principle", "Electromagnetic Spectrum, Wavefront & Huygens' Principle", "wavefront", "secondary wavelet", "transverse"],
    ["17.2", "ep-17-2-interference-youngs-double-slit", "Interference of Light & Young's Double-Slit Experiment", "coherent", "fringe width", "path difference"],
    ["17.3", "ep-17-3-diffraction-single-slit-grating", "Diffraction of Light: Single-Slit Diffraction & Diffraction Grating", "diffraction grating", "central maximum", "order"],
    ["17.4", "ep-17-4-polarization-brewster-malus", "Polarization of Light, Brewster's Law, Malus's Law & Polaroids", "Brewster angle", "Malus law", "polarization"],
  ]},
  { num: 18, phase: 2, title: "Modern Physics Foundations", subs: [
    ["18.1", "ep-18-1-inertial-frames-michelson-morley-relativity", "Inertial Frames, Michelson-Morley Experiment & Postulates of Special Relativity", "inertial frame", "null result", "postulate"],
    ["18.2", "ep-18-2-lorentz-time-dilation-mass-energy", "Lorentz Transformations: Time Dilation, Length Contraction, Relativistic Mass & Mass-Energy Equivalence", "time dilation", "length contraction", "Lorentz factor"],
    ["18.3", "ep-18-3-blackbody-planck-photoelectric-effect", "Blackbody Radiation, Planck's Quantum Hypothesis & Photoelectric Effect", "work function", "threshold frequency", "stopping potential"],
    ["18.4", "ep-18-4-compton-xrays-de-broglie-uncertainty", "Compton Effect, X-Rays, de Broglie Matter Waves & Uncertainty Principle", "Compton shift", "de Broglie", "uncertainty"],
  ]},
  { num: 19, phase: 2, title: "Atomic Model and Nuclear Physics", subs: [
    ["19.1", "ep-19-1-atomic-models-bohr", "Thomson & Rutherford Models and Bohr's Atomic Model", "quantized orbit", "Bohr", "ionization"],
    ["19.2", "ep-19-2-hydrogen-emission-spectrum", "Hydrogen Emission Spectrum: Lyman, Balmer, Paschen, Brackett & Pfund Series", "Rydberg", "Balmer", "Lyman"],
    ["19.3", "ep-19-3-nuclear-structure-binding-energy-decay", "Nuclear Structure, Mass Defect, Binding Energy, Radioactive Decay & Half-Life", "mass defect", "binding energy", "half-life"],
    ["19.4", "ep-19-4-nuclear-fission-fusion-reactors", "Nuclear Reactions, Nuclear Fission, Nuclear Fusion & Nuclear Reactors", "fission", "fusion", "moderator"],
  ]},
  { num: 20, phase: 2, title: "Semiconductor and Electronics", subs: [
    ["20.1", "ep-20-1-energy-bands-intrinsic-extrinsic", "Energy Bands in Solids, Intrinsic & Extrinsic Semiconductors", "band gap", "doping", "majority carrier"],
    ["20.2", "ep-20-2-pn-junction-diode-rectification", "p-n Junction Diode, Biasing Characteristics & Rectification", "depletion region", "forward bias", "rectifier"],
    ["20.3", "ep-20-3-bjt-transistors-amplifier-switch", "Bipolar Junction Transistors and Amplifier / Switch Operation", "alpha", "beta", "base current"],
    ["20.4", "ep-20-4-number-systems-digital-logic-gates", "Number Systems and Digital Logic Gates", "binary", "De Morgan", "universal gate"],
  ]},
  { num: 21, phase: 2, title: "Astrophysics", subs: [
    ["21.1", "ep-21-1-astronomical-scales-telescopes", "Astronomical Scales, Telescopes & Celestial Observation", "parsec", "light-year", "parallax"],
    ["21.2", "ep-21-2-stellar-evolution-compact-objects", "Stellar Evolution: Main Sequence, Red Giants, White Dwarfs, Neutron Stars & Black Holes", "Chandrasekhar", "Schwarzschild", "supernova"],
    ["21.3", "ep-21-3-galaxies-hubbles-law-expansion", "Galaxies, Hubble's Law & Expansion of the Universe", "Hubble law", "redshift", "expansion"],
    ["21.4", "ep-21-4-big-bang-cmb-dark-matter-energy", "Big Bang Cosmology, Cosmic Microwave Background, Dark Matter & Dark Energy", "CMB", "dark matter", "dark energy"],
  ]},
];

// ---------------------------------------------------------------------------
// 2. Module MCQ Pools (10+ curated items per chapter -> 210+ distinct MCQs)
// Format: [prompt, correct, [distractors...], explanation]
// ---------------------------------------------------------------------------

export const MODULE_MCQS = {
  1: [
    ["Which SI base unit measures thermodynamic temperature?", "kelvin (K)", ["celsius (C)", "fahrenheit (F)", "joule (J)", "watt (W)"], "Kelvin is the official SI base unit for temperature."],
    ["What is the dimensional formula of mechanical force?", "[M L T^-2]", ["[M L^2 T^-2]", "[M L T^-1]", "[M L^-1 T^-2]", "[L T^-2]"], "Force = mass x acceleration = M * L T^-2."],
    ["A Vernier caliper has 10 Vernier divisions matching 9 main-scale mm divisions. What is its least count?", "0.01 cm (0.1 mm)", ["0.001 cm", "0.1 cm", "0.05 cm", "1.0 mm"], "LC = 1 mm - 0.9 mm = 0.1 mm = 0.01 cm."],
    ["Which error causes repeated readings to cluster tightly around the wrong value?", "Systematic error", ["Random error", "Rounding noise", "Parallax jitter", "Statistical spread"], "Systematic offsets shift every reading in the same direction, hurting accuracy."],
    ["How many significant figures are in 0.004050?", "4", ["2", "3", "6", "7"], "Leading zeros are placeholders; trailing zero after decimal is significant: 4, 0, 5, 0."],
    ["What is the dimensional formula of pressure (force per unit area)?", "[M L^-1 T^-2]", ["[M L T^-2]", "[M L^2 T^-2]", "[M L^-2 T^-2]", "[M T^-2]"], "Dividing [M L T^-2] by [L^2] yields [M L^-1 T^-2]."],
    ["A micrometer screw gauge has pitch 0.5 mm and 50 circular divisions. What is its least count?", "0.01 mm (0.001 cm)", ["0.1 mm", "0.05 mm", "0.001 mm", "0.5 mm"], "LC = 0.5 mm / 50 = 0.01 mm."],
    ["Which physical quantity is dimensionless?", "Strain", ["Force", "Momentum", "Pressure", "Power"], "Strain = change in length / original length, cancelling units completely."],
    ["In Q = A^2 B / C, what is the maximum percentage error?", "2(%A) + %B + %C", ["2(%A) + %B - %C", "(%A)^2 + %B / %C", "%A + %B + %C", "2(%A) - %B + %C"], "Relative errors always add with absolute power weights."],
    ["Dimensional analysis can confirm all EXCEPT:", "Exact dimensionless numeric prefactors like 1/2", ["Unit consistency", "Whether a formula is definitely wrong", "Scaling of variables", "SI unit combinations"], "Dimensionless constants such as 1/2 or 2 pi are invisible to dimensions."],
  ],
  2: [
    ["Two perpendicular vectors of magnitudes 3 N and 4 N yield what resultant magnitude?", "5 N", ["1 N", "7 N", "12 N", "3.5 N"], "sqrt(3^2 + 4^2) = 5 N."],
    ["Which vector operation gives a scalar result equal to AB cos(theta)?", "Dot product", ["Cross product", "Vector addition", "Curl", "Parallelogram flip"], "Scalar/dot product projects one vector onto another."],
    ["What is i x j in a right-handed Cartesian frame?", "k", ["-k", "1", "0", "i"], "Cyclic right-hand ordering gives i x j = k."],
    ["Which heading minimizes river-crossing time for a boat?", "90 deg (straight toward opposite bank)", ["45 deg downstream", "120 deg upstream", "0 deg along current", "180 deg upstream"], "Maximizing sin(theta) = 1 maximizes perpendicular speed."],
    ["For two orthogonal (90 deg) nonzero vectors, what is their dot product?", "0", ["1", "AB", "-AB", "AB/2"], "cos(90 deg) = 0."],
    ["What physical meaning does the magnitude of A x B carry geometrically?", "Area of the parallelogram spanned by A and B", ["Volume of a sphere", "Perimeter of a triangle", "Average vector length", "Slope of the line"], "|A x B| = AB sin(theta) = base x height."],
    ["Which differential operator turns a scalar field into a vector pointing toward steepest increase?", "Gradient (del f)", ["Divergence", "Curl", "Dot product", "Time average"], "Gradient gives slope magnitude and steepest uphill direction."],
    ["Why does pulling a roller feel easier than pushing at the same angle?", "Upward force component reduces normal force and friction", ["Mass shrinks when pulled", "Gravity weakens", "Horizontal force doubles", "Air drag disappears"], "N = mg - F sin(theta) when pulling vs mg + F sin(theta) when pushing."],
    ["When is zero downstream drift possible crossing a flowing river?", "Only when boat speed exceeds river speed", ["Only when river speed exceeds boat speed", "At any speed at 45 deg", "Only at 90 deg", "Never possible"], "cos(theta) = -v_r / v_b requires |v_r / v_b| <= 1."],
    ["What is the curl of a conservative force field?", "Zero vector", ["Maximum constant", "1", "Gradient of mass", "Infinity"], "Conservative fields have no rotational circulation (curl = 0)."],
  ],
  3: [
    ["What does the slope of a velocity-time graph represent?", "Acceleration", ["Displacement", "Momentum", "Power", "Jerk"], "dv/dt equals instantaneous acceleration."],
    ["What does the area under a velocity-time graph measure?", "Displacement", ["Acceleration", "Force", "Impulse", "Mass"], "Integral of v dt yields displacement."],
    ["At the peak height of an ideal projectile, what equals zero?", "Vertical velocity v_y", ["Horizontal velocity v_x", "Acceleration g", "Total speed", "Kinetic energy"], "Only v_y momentarily crosses zero while v_x and g remain nonzero."],
    ["Which launch angle maximizes horizontal range on level ground (ignoring drag)?", "45 deg", ["30 deg", "60 deg", "75 deg", "90 deg"], "sin(2 theta) peaks at 2 theta = 90 deg -> theta = 45 deg."],
    ["Which pair of launch angles produces identical level-ground ranges at the same speed?", "30 deg and 60 deg", ["20 deg and 50 deg", "45 deg and 90 deg", "15 deg and 45 deg", "10 deg and 70 deg"], "Complementary angles summing to 90 deg share sin(2 theta)."],
    ["What is the direction of centripetal acceleration in uniform circular motion?", "Radially inward toward the center", ["Tangentially forward", "Radially outward", "Opposite velocity", "Upward"], "Centripetal means center-seeking: a_c = v^2 / r inward."],
    ["If circular speed doubles at constant radius, centripetal acceleration becomes:", "4 times larger", ["2 times larger", "Half as large", "Unchanged", "8 times larger"], "a_c scales with v squared."],
    ["Ignoring air resistance, a ball dropped from rest falls for 2 s (g = 9.81 m/s^2). What is its approximate distance?", "19.6 m", ["9.8 m", "4.9 m", "39.2 m", "29.4 m"], "s = 1/2 g t^2 = 0.5 * 9.81 * 4 = 19.62 m."],
    ["Which shape describes an ideal projectile trajectory under uniform gravity?", "Parabola", ["Circle", "Hyperbola", "Straight vertical line", "Spiral"], "Eliminating t gives y = x tan(theta) - g x^2 / (2 v0^2 cos^2 theta)."],
    ["Relation between linear speed v and angular velocity omega at radius r is:", "v = omega * r", ["v = omega / r", "v = r / omega", "v = omega^2 r", "v = omega + r"], "Arc length s = r theta implies ds/dt = r d(theta)/dt."],
  ],
  4: [
    ["Which law explains why passengers lurch forward when a bus brakes suddenly?", "Newton's First Law (inertia)", ["Newton's Third Law", "Hooke's Law", "Ohm's Law", "Kepler's Law"], "Bodies in motion tend to keep moving at constant velocity."],
    ["Impulse equals which change in physical quantity?", "Change in linear momentum (Delta p)", ["Change in mass", "Change in area", "Change in temperature", "Change in pressure"], "J = F_avg Delta t = Delta p."],
    ["In an isolated head-on elastic collision, what is conserved?", "Both linear momentum and kinetic energy", ["Only momentum", "Only kinetic energy", "Neither", "Only velocity sum"], "Elastic collisions lose zero kinetic energy to deformation/heat."],
    ["Which ideal equation defines the friction-free banking angle of a curved road?", "tan(theta) = v^2 / (r g)", ["sin(theta) = r g / v^2", "tan(theta) = r g / v^2", "cos(theta) = v / (r g)", "tan(theta) = m g / v"], "Dividing N sin(theta) = m v^2 / r by N cos(theta) = m g cancels m."],
    ["What is the rotational analog of linear mass m?", "Moment of inertia I", ["Torque tau", "Power P", "Impulse J", "Radius r"], "I = sum(m r^2) measures resistance to angular acceleration."],
    ["What happens when a spinning skater pulls her arms close to her chest?", "Moment of inertia drops and angular speed rises", ["Angular speed drops", "Angular momentum doubles", "Torque increases sharply", "Kinetic energy drops to zero"], "With zero external torque, L = I omega stays constant."],
    ["Which theorem shifts moment of inertia from the center of mass to a parallel axis at distance d?", "Parallel Axis Theorem: I = I_cm + M d^2", ["Perpendicular Axis Theorem", "Work-Energy Theorem", "Gauss Theorem", "Pascal Law"], "Adding M d^2 shifts the axis parallel by distance d."],
    ["Which force keeps a vehicle turning on a flat unbanked highway curve?", "Static friction between tires and asphalt", ["Kinetic sliding friction", "Air lift", "Weight mg alone", "Magnetic drag"], "Tires do not slip sideways, so static friction supplies m v^2 / r."],
    ["Do Newton's third-law action and reaction forces cancel each other out?", "No, they act on two different bodies", ["Yes, always", "Only at rest", "Only in vacuum", "Only for gravity"], "Forces cancel only when applied to the same single object."],
    ["SI unit of torque is:", "newton-meter (N m)", ["watt (W)", "joule/second", "newton/meter", "kg m/s"], "tau = r x F carries units N * m."],
  ],
  5: [
    ["Work done by a force strictly perpendicular to displacement equals:", "0 J", ["F d", "-F d", "F / d", "m g"], "cos(90 deg) = 0, so W = F d cos(90) = 0."],
    ["According to the work-energy theorem, net work equals:", "Change in kinetic energy (Delta K)", ["Change in mass", "Total potential energy", "Force times time", "Efficiency"], "W_net = K_final - K_initial."],
    ["Which force is conservative?", "Gravity", ["Sliding friction", "Air resistance", "Viscous drag", "Brake heat"], "Gravitational work depends only on vertical endpoints, never path shape."],
    ["If speed triples at constant mass, kinetic energy multiplies by:", "9", ["3", "6", "1/3", "27"], "K = 1/2 m v^2 scales with v squared."],
    ["SI unit of mechanical power is:", "watt (1 J/s)", ["joule (J)", "newton (N)", "pascal (Pa)", "tesla (T)"], "Power measures energy transfer rate per second."],
    ["Instantaneous power delivered by force F moving at velocity v is:", "P = F . v", ["P = F / v", "P = m v", "P = F x v", "P = 1/2 F v^2"], "Rate of doing work is dot product of force and velocity."],
    ["Elastic potential energy stored in a spring compressed by x is:", "1/2 k x^2", ["k x", "m g x", "1/2 k x", "k x^2"], "Integrating F = k x from 0 to x gives 1/2 k x^2."],
    ["When emptying a uniform water well of depth H completely, average lift distance equals:", "H / 2", ["H", "2 H", "H / 4", "0"], "The center of mass of water sits halfway down at H/2."],
    ["A 1000 W motor delivers 750 W of mechanical output. What is its efficiency?", "75%", ["25%", "133%", "50%", "85%"], "(750 / 1000) * 100% = 75%."],
    ["What happens to total mechanical energy K + U when friction acts?", "Part converts into thermal energy (heat)", ["It stays strictly unchanged", "It doubles", "Potential energy disappears", "Mass vanishes"], "Work done against non-conservative friction dissipates energy as heat."],
  ],
  6: [
    ["If distance between two masses doubles, Newton's gravitational force becomes:", "One-quarter as strong", ["Half as strong", "Twice as strong", "Four times stronger", "Unchanged"], "Inverse-square scaling: 1 / 2^2 = 1/4."],
    ["Kepler's Third Law states that orbital period squared is proportional to:", "Semi-major axis cubed (a^3)", ["Radius squared (r^2)", "Planet mass", "Speed cubed", "Eccentricity"], "T^2 proportional to a^3 across all planets orbiting the Sun."],
    ["Where does local gravitational acceleration g equal zero?", "At Earth's center", ["At 400 km ISS orbit", "At the equator", "At the poles", "At Mount Everest"], "Inner mass drops to zero symmetrically at Earth's center."],
    ["How does Earth's escape velocity compare to low-altitude circular orbital speed?", "sqrt(2) times larger", ["Equal", "Twice as large", "Half as large", "4 times larger"], "v_esc = sqrt(2GM/R) = sqrt(2) * v_o."],
    ["Approximate escape velocity from Earth's surface is:", "11.2 km/s", ["7.9 km/s", "9.8 km/s", "3.1 km/s", "25.0 km/s"], "sqrt(2 * 9.81 * 6.371e6) ≈ 11,180 m/s = 11.2 km/s."],
    ["What is the orbital period of a geostationary satellite?", "24 hours", ["90 minutes", "12 hours", "7 days", "365 days"], "Matches Earth's sidereal rotation period to hover over one longitude."],
    ["Why do astronauts feel weightless aboard an orbiting station?", "Both station and astronauts fall freely together with zero normal force", ["Zero gravity at 400 km", "Magnetic repulsion", "Vacuum buoyancy", "Solar wind cancelation"], "Earth still exerts ~89% of surface gravity at ISS altitude."],
    ["Going downward inside uniform Earth, g decreases:", "Linearly with depth d: g(1 - d/R)", ["As 1/d^2", "Twice as fast as going upward", "Exponentially", "Not at all"], "Only the enclosed sphere of radius R - d pulls net inward."],
    ["Approximate SI value of universal gravitational constant G is:", "6.674 x 10^-11 N m^2 / kg^2", ["9.81 m/s^2", "8.314 J/(mol K)", "3.0 x 10^8 m/s", "6.626 x 10^-34 J s"], "Standard Cavendish gravitational constant."],
    ["Does a satellite's circular orbital speed depend on its own mass?", "No, only on central planet mass and orbital radius", ["Yes, heavier satellites orbit faster", "Yes, lighter ones fall immediately", "Only above 1000 kg", "Only near poles"], "Satellite mass m cancels cleanly in mv^2/r = GMm/r^2."],
  ],
  7: [
    ["Young's modulus equals the ratio of:", "Longitudinal stress to longitudinal strain", ["Force to mass", "Area to extension", "Shear force to volume", "Pressure to velocity"], "Y = (F/A) / (Delta L / L)."],
    ["What is the SI unit of surface tension?", "N/m (or J/m^2)", ["N/m^2", "Pa s", "kg/m^3", "J s"], "Force per unit line length or surface energy per unit area."],
    ["If a capillary tube's radius is halved, water rise height h becomes:", "Twice as high", ["Half as high", "Four times higher", "Unchanged", "Zero"], "h = 2 T cos(theta) / (rho g r) varies inversely with r."],
    ["Which equation enforces incompressible fluid continuity along a pipe?", "A1 v1 = A2 v2", ["P1 A1 = P2 A2", "m1 v1 = m2 v2", "F = 6 pi eta r v", "Y = stress/strain"], "Volume flow rate remains constant across cross-sections."],
    ["Inside a horizontal Venturi constriction where fluid speeds up, static pressure:", "Drops lower", ["Rises higher", "Stays unchanged", "Equals zero", "Reverses direction"], "Bernoulli's principle trades pressure energy for kinetic energy density."],
    ["Under Stokes' law, viscous drag force on a slow sphere varies with:", "Radius r and speed v (6 pi eta r v)", ["r squared only", "Density squared", "Mass only", "v squared"], "Laminar viscous drag grows linearly with speed and radius."],
    ["What happens to liquid viscosity in most oils as temperature rises?", "Decreases (flows more easily)", ["Increases dramatically", "Turns negative", "Becomes infinite", "Stays identical"], "Higher thermal motion weakens cohesive intermolecular drag in liquids."],
    ["Ratio of lateral strain to longitudinal strain is called:", "Poisson's ratio", ["Bulk modulus", "Shear modulus", "Reynolds number", "Young's ratio"], "Poisson's ratio measures sideways thinning when stretching a rod."],
    ["Excess pressure inside a soap bubble (two surfaces) of radius R is:", "4 T / R", ["2 T / R", "T / R", "8 T / R", "4 T R"], "Soap film has both inner and outer air interfaces."],
    ["What defines terminal velocity of a falling sphere?", "Upward drag + buoyancy equals downward weight (a = 0)", ["Speed exceeds c", "Air density reaches zero", "Weight becomes zero", "Gravity doubles"], "Zero net force produces constant steady speed."],
  ],
  8: [
    ["Which condition uniquely defines Simple Harmonic Motion?", "Restoring acceleration is proportional and opposite to displacement (a = -omega^2 x)", ["Constant speed in a line", "Zero acceleration everywhere", "Acceleration grows as x squared", "Random motion"], "Defining differential law of SHM."],
    ["Where does an SHM oscillator reach maximum speed?", "Passing through equilibrium (x = 0)", ["At extreme turning point x = +A", "At x = -A", "At x = A/2", "Nowhere"], "All energy converts to kinetic energy at x = 0."],
    ["To double a simple pendulum's period T, you must make its length L:", "4 times longer", ["2 times longer", "Half as long", "8 times longer", "Unchanged"], "T = 2 pi sqrt(L / g) scales with sqrt(L)."],
    ["Does doubling the mass of a simple pendulum bob change its period?", "No, period stays unchanged", ["Doubles T", "Halves T", "Quadruples T", "Stops oscillation"], "Mass m cancels between inertia and gravitational restoring force."],
    ["By what phase angle does velocity lead displacement in SHM?", "90 deg (pi / 2 rad)", ["0 deg", "45 deg", "180 deg", "360 deg"], "Derivative of cos(omega t) is -omega sin(omega t), 90 deg ahead."],
    ["Period of a horizontal spring-mass oscillator (m, k) is:", "2 pi sqrt(m / k)", ["2 pi sqrt(k / m)", "2 pi sqrt(L / g)", "1 / (2 pi sqrt(mk))", "m / k"], "Stiffer spring k oscillates faster; heavier mass m slower."],
    ["At x = +/- A in ideal SHM, total mechanical energy equals:", "1/2 k A^2 (all potential)", ["0 J", "1/2 m v_max^2 + 1/2 k A^2", "k A", "m g"], "Kinetic energy momentarily vanishes at turning points."],
    ["If two identical springs (k) attach in parallel, effective stiffness becomes:", "2 k", ["k / 2", "k", "4 k", "sqrt(2) k"], "Parallel springs share load so forces add."],
    ["Carry a pendulum clock to a high mountain where g is slightly lower; the clock:", "Runs slightly slow (larger T)", ["Runs fast", "Stops immediately", "Stays exact", "Swings backward"], "Lower g increases period T = 2 pi sqrt(L / g)."],
    ["If displacement amplitude A doubles, total SHM energy becomes:", "4 times larger", ["2 times larger", "Half", "Unchanged", "8 times larger"], "Total energy E = 1/2 k A^2 scales as A squared."],
  ],
  9: [
    ["In a longitudinal sound wave, particles oscillate:", "Parallel to wave propagation direction", ["Perpendicular to travel", "In circles", "Vertically upward only", "Not at all"], "Sound forms alternating compressions and rarefactions."],
    ["Distance between two consecutive nodes on a standing wave equals:", "lambda / 2", ["lambda", "2 lambda", "lambda / 4", "3 lambda / 2"], "Each half-wavelength spans node-antinode-node."],
    ["A 440 Hz fork and a 444 Hz fork ring together. What is the beat frequency?", "4 Hz", ["884 Hz", "2 Hz", "442 Hz", "8 Hz"], "f_beat = |f1 - f2| = |444 - 440| = 4 Hz."],
    ["Increasing sound intensity by a factor of 100 raises level in decibels by:", "20 dB", ["2 dB", "10 dB", "100 dB", "40 dB"], "10 log10(100) = 10 * 2 = 20 dB."],
    ["How many nodes appear on a fixed string in its 3rd harmonic (n = 3)?", "4 nodes", ["2 nodes", "3 nodes", "5 nodes", "6 nodes"], "Fixed-string n-th harmonic always has n + 1 nodes and n antinodes."],
    ["What occurs when driving frequency matches an object's natural frequency?", "Resonance (large amplitude growth)", ["Complete silence", "Zero energy transfer", "Negative frequency", "Standing beat stop"], "Small periodic pushes add in phase every cycle."],
    ["A closed-end organ pipe (one end closed, one open) supports:", "Odd harmonics only (f1, 3f1, 5f1...)", ["All integer harmonics", "Even harmonics only", "No harmonics", "Only f1"], "Boundary forces node at closed end and antinode at open end."],
    ["If string tension T quadruples, fundamental pitch f1 becomes:", "2 times higher", ["4 times higher", "Half", "Unchanged", "16 times higher"], "f1 proportional to sqrt(T)."],
    ["SI unit of sound intensity I is:", "W / m^2", ["dB", "Hz", "N / m", "J / s"], "Power transmitted per unit perpendicular area."],
    ["In a progressive wave y = A sin(k x - omega t), wave speed equals:", "omega / k", ["omega * k", "k / omega", "A * f", "omega^2 / k"], "Constant phase k x - omega t gives dx/dt = omega / k."],
  ],
  10: [
    ["Which temperature scale MUST be used in PV = nRT?", "Kelvin (K)", ["Celsius (C)", "Fahrenheit (F)", "Any scale", "Reaumur"], "Absolute zero defines zero thermal kinetic energy."],
    ["At constant Kelvin temperature, halving gas volume causes ideal pressure to:", "Double", ["Halve", "Stay constant", "Quadruple", "Drop to zero"], "Boyle's law: P proportional to 1 / V."],
    ["To double the RMS speed of gas molecules, absolute temperature T must:", "Quadruple (4x)", ["Double (2x)", "Halve", "Increase by 10%", "Stay constant"], "v_rms = sqrt(3 R T / M) scales with sqrt(T)."],
    ["At the same temperature, which gas moves fastest on average?", "Hydrogen (H2, lowest molar mass)", ["Oxygen (O2)", "Nitrogen (N2)", "Carbon dioxide (CO2)", "Argon (Ar)"], "v_rms varies inversely with sqrt(molar mass M)."],
    ["How many degrees of freedom does a rigid diatomic molecule (like O2) have near room temperature?", "5 (3 translational + 2 rotational)", ["3", "2", "6", "7"], "Three translational plus two rotational modes."],
    ["When air cools down to its dew point, relative humidity reaches:", "100%", ["0%", "50%", "25%", "75%"], "Air becomes fully saturated and excess vapor condenses."],
    ["Average translational kinetic energy per gas molecule equals:", "(3/2) k_B T", ["(1/2) R T", "3 k_B T", "k_B T", "P V / m"], "Equipartition gives (1/2) k_B T per translational axis."],
    ["What happens to mean free path when gas pressure rises sharply at constant T?", "Decreases (more frequent collisions)", ["Increases", "Becomes infinite", "Turns negative", "Unchanged"], "Denser packing shortens distance traveled between hits."],
    ["Value of universal gas constant R is:", "8.314 J / (mol K)", ["1.38 x 10^-23 J/K", "9.81 m/s^2", "6.02 x 10^23", "101.3 Pa"], "Standard molar gas constant in SI units."],
    ["Which law combines with Boyle's and Charles's laws into PV = nRT?", "Gay-Lussac's / Avogadro's law", ["Hooke's law", "Snell's law", "Faraday's law", "Ohm's law"], "Proportionality with moles n and T completes the ideal gas law."],
  ],
  11: [
    ["Which law of thermodynamics makes reliable thermometers possible?", "Zeroth Law", ["First Law", "Second Law", "Third Law", "Boyle's Law"], "Transitive thermal equilibrium defines temperature consistently."],
    ["In Q = Delta U + W, what equals zero during an adiabatic process?", "Heat transfer Q = 0", ["Work W = 0", "Delta U = 0", "Temperature change = 0", "Pressure = 0"], "Perfect thermal insulation allows zero heat exchange."],
    ["Which curve slopes steeper on a P-V diagram passing through the same state?", "Adiabatic curve (by factor gamma)", ["Isothermal curve", "Isobaric line", "Both identical", "Neither slopes"], "Slope ratio equals gamma = C_p / C_v > 1."],
    ["Maximum Carnot efficiency operating between 600 K and 300 K is:", "50%", ["100%", "25%", "75%", "60%"], "1 - 300 / 600 = 0.50 = 50%."],
    ["Mayer's relation for an ideal gas states:", "C_p - C_v = R", ["C_p + C_v = R", "C_p / C_v = R", "C_v - C_p = R", "C_p * C_v = R"], "Constant-pressure heating supplies extra expansion work R per mole per K."],
    ["In an isochoric (constant-volume) process, mechanical work W equals:", "0 J", ["P Delta V", "n R T", "Q / 2", "Infinite"], "Zero volume change means zero boundary movement work."],
    ["For every irreversible natural process, total entropy of the universe:", "Increases (Delta S > 0)", ["Decreases", "Stays zero", "Turns negative", "Becomes infinite instantly"], "Second Law defines entropy growth direction."],
    ["When ice melts at constant 0 C (273 K), its entropy change equals:", "+m L_f / 273", ["0", "-m L_f", "m c / 273", "m g h"], "Heat absorbed divided by constant Kelvin melting temperature."],
    ["Which statement correctly describes a refrigerator?", "Transfers heat from cold to hot by consuming work W", ["Creates cold from nothing", "Violates the Second Law", "Runs at 100% engine efficiency", "Has zero waste heat"], "Q_H = Q_C + W always."],
    ["Temperature where Celsius and Fahrenheit readings match identically is:", "-40 deg", ["0 deg", "32 deg", "-273 deg", "100 deg"], "At -40, C = F."],
  ],
  12: [
    ["Elementary charge magnitude carried by one electron is:", "1.602 x 10^-19 C", ["9.11 x 10^-31 C", "8.85 x 10^-12 C", "6.63 x 10^-34 C", "1.00 C"], "Fundamental charge quantum e."],
    ["If distance between two point charges triples, Coulomb force becomes:", "1/9 as strong", ["1/3 as strong", "3 times stronger", "9 times stronger", "Unchanged"], "Inverse-square law: 1 / 3^2 = 1/9."],
    ["Inside a hollow charged conducting shell with no inner charge, electric field E equals:", "0 N/C", ["k Q / R^2", "Constant nonzero", "Infinite", "Negative"], "Gauss's law with Q_enc = 0 yields E = 0 everywhere inside."],
    ["SI unit of capacitance is the:", "farad (C / V)", ["weber (Wb)", "henry (H)", "ohm (Ohm)", "tesla (T)"], "1 F = 1 coulomb per volt."],
    ["Work done carrying a test charge along an equipotential surface equals:", "0 J", ["q V", "q E", "Infinity", "1 eV"], "Zero potential difference means zero net electrostatic work."],
    ["How much energy in joules equals 1 electron-volt (eV)?", "1.602 x 10^-19 J", ["9.11 x 10^-31 J", "1.0 J", "6.63 x 10^-34 J", "8.314 J"], "Energy gained by charge e moving across 1 V."],
    ["Two 6 uF capacitors connected in series yield equivalent capacitance:", "3 uF", ["12 uF", "6 uF", "1.5 uF", "36 uF"], "1/C = 1/6 + 1/6 = 2/6 -> C = 3 uF."],
    ["Sliding a dielectric (K) into a capacitor kept connected to a fixed-V battery causes stored energy U to:", "Increase by factor K", ["Drop by 1/K", "Stay constant", "Drop to zero", "Triple always"], "U = 1/2 (K C_0) V^2 rises linearly with K."],
    ["Net electric flux leaving a closed Gaussian surface depends solely on:", "Net enclosed charge Q_enc / eps_0", ["Surface shape", "Radius cubed", "Outside charges only", "Color of surface"], "Gauss's law is geometry-independent."],
    ["Electric field points strictly perpendicular to:", "Equipotential surfaces", ["Itself", "Current flow in air", "All insulators", "Zero voltage only"], "No component can lie along constant-V surfaces."],
  ],
  13: [
    ["Macroscopic current related to charge-carrier drift velocity v_d obeys:", "I = n e A v_d", ["I = V R", "I = n / A", "I = e v_d / R", "I = A / (n e)"], "Counts total mobile charges sweeping through cross-section A per second."],
    ["Two 6 Ohm resistors in parallel give equivalent resistance:", "3 Ohm", ["12 Ohm", "6 Ohm", "1.5 Ohm", "36 Ohm"], "(6 * 6) / (6 + 6) = 3 Ohm."],
    ["To convert a galvanometer into an ammeter, connect:", "A low-resistance shunt in parallel", ["A huge resistor in series", "A capacitor in parallel", "A battery in series", "An open switch"], "Bypasses excess current while keeping meter R tiny."],
    ["To convert a galvanometer into a voltmeter, connect:", "A high-resistance multiplier in series", ["A tiny shunt in parallel", "A fuse in parallel", "Zero wire", "A transformer"], "Limits current and drops large voltage across the meter."],
    ["Kirchhoff's Current Law (KCL) enforces conservation of:", "Electric charge", ["Momentum", "Angular spin", "Magnetic flux", "Mass"], "Charge never accumulates at a steady circuit node."],
    ["Kirchhoff's Voltage Law (KVL) enforces conservation of:", "Energy", ["Charge only", "Magnetic poles", "Area", "Time"], "Signed energy per coulomb sums to zero around any closed loop."],
    ["A Wheatstone bridge balances (I_g = 0) when:", "P / Q = R / S", ["P + Q = R + S", "P * Q = R + S", "P = Q = 0", "R = S^2"], "Equal bridge node potentials eliminate cross current."],
    ["Terminal voltage of a real discharging battery (EMF E, internal resistance r) is:", "V = E - I r", ["V = E + I r", "V = I / r", "V = E * r", "V = r / E"], "Internal voltage drop reduces available load voltage."],
    ["Why do series-connected heating bulbs favor higher resistance for brightness?", "Current I is shared, so P = I^2 R grows with R", ["Voltage V is shared equally", "Lower R always gets hotter", "Power cancels", "Current stops"], "Match the power formula to the shared circuit variable."],
    ["Why does a potentiometer measure true open-circuit EMF more accurately than a voltmeter?", "Null balance draws zero current from the cell", ["It multiplies voltage by 10", "It removes internal wire resistance", "It converts DC to AC", "It uses magnets"], "With I = 0, terminal voltage equals exact EMF."],
  ],
  14: [
    ["SI unit of magnetic flux density B is the:", "tesla (T)", ["weber (Wb)", "henry (H)", "farad (F)", "ohm (Ohm)"], "1 T = 1 N / (A m) = 1 Wb / m^2."],
    ["Work done by a pure static magnetic field on a moving charge equals:", "0 J", ["q v B", "q v^2 B", "q E d", "m v^2"], "Magnetic Lorentz force is always perpendicular to velocity."],
    ["Radius of a charge entering perpendicular to uniform magnetic field B is:", "r = m v / (q B)", ["r = q B / (m v)", "r = m B / q", "r = v / B", "r = 2 pi m / q"], "Balances centripetal m v^2 / r against q v B."],
    ["Two long parallel wires carrying currents in the SAME direction:", "Attract each other", ["Repel each other", "Feel zero force", "Cancel voltage", "Spin perpendicular"], "Right-hand rule yields mutual inward force."],
    ["Magnetic field inside a long air-core solenoid (n turns/meter) equals:", "B = mu_0 n I", ["B = mu_0 I / (2 pi r)", "B = mu_0 N I", "B = n / I", "B = 0"], "Ampere's law gives uniform interior axial field."],
    ["Why does a moving-coil galvanometer use curved pole pieces and a soft-iron core?", "Create a radial field so deflection is linear with current", ["Reduce friction to zero", "Convert AC to DC", "Increase resistance", "Stop current"], "Keeps sin(theta) = 1 across the coil swing."],
    ["Relationship between Earth's horizontal (B_H), vertical (B_V), and dip angle (delta) is:", "tan(delta) = B_V / B_H", ["sin(delta) = B_V / B_H", "tan(delta) = B_H / B_V", "cos(delta) = B_V", "B_H = B_V always"], "Right-triangle decomposition of Earth's total field."],
    ["Which class of material is strongly attracted and retains permanent domains below Curie temperature?", "Ferromagnetic (iron, nickel, cobalt)", ["Diamagnetic", "Paramagnetic", "Dielectric", "Insulator"], "Aligned atomic domains yield mu_r >> 1."],
    ["Transverse Hall voltage V_H across a strip of thickness t is:", "V_H = I B / (n e t)", ["V_H = I R", "V_H = n e t / B", "V_H = B^2 / I", "V_H = mu_0 I"], "Inversely proportional to carrier concentration n."],
    ["How does paramagnetic susceptibility respond to rising Kelvin temperature T?", "Inversely proportional (Curie law: chi_m = C / T)", ["Increases exponentially", "Turns negative", "Becomes ferromagnetic", "Unchanged"], "Thermal agitation disrupts weak dipole alignment."],
  ],
  15: [
    ["SI unit of magnetic flux Phi_B is the:", "weber (Wb)", ["tesla (T)", "henry (H)", "watt (W)", "farad (F)"], "1 Wb = 1 T m^2."],
    ["What produces induced EMF according to Faraday's Law?", "Changing magnetic flux linkage over time (-N dPhi_B / dt)", ["Static strong magnet alone", "Thick copper wire alone", "Direct battery voltage", "Constant area at rest"], "Only nonzero rate of change induces EMF."],
    ["Lenz's Law minus sign directly enforces:", "Conservation of energy", ["Conservation of volume", "Ohmic linearity", "Constant charge density", "Newton's gravitation"], "Induced current opposes the flux change forcing mechanical input work."],
    ["Energy stored inside an inductor L carrying current I equals:", "1/2 L I^2", ["1/2 C V^2", "I^2 R", "L I", "2 L I^2"], "Stored inside the magnetic field volume."],
    ["Laminating a transformer's iron core into insulated sheets suppresses:", "Eddy-current heating losses", ["Hysteresis loop area", "DC resistance of copper", "Turns ratio", "Peak voltage"], "Thin insulated layers interrupt swirling bulk current paths."],
    ["An ideal transformer has Np = 1000, Ns = 100, and Vp = 200 V. Output Vs equals:", "20 V", ["2000 V", "200 V", "10 V", "2 V"], "Vs = Vp * (Ns / Np) = 200 * 0.1 = 20 V."],
    ["Multiplying power-grid transmission voltage by 10x reduces cable I^2 R losses by:", "100x", ["10x", "2x", "20x", "1000x"], "P_loss = P^2 R / V^2 falls inversely with V squared."],
    ["RMS value of a sinusoidal AC peak I_0 equals:", "I_0 / sqrt(2) (0.707 I_0)", ["I_0 / 2", "2 I_0 / pi", "sqrt(2) I_0", "0"], "Heating-equivalent DC current."],
    ["In a pure capacitor on AC supply, the phase relation is:", "Current leads voltage by 90 deg", ["Voltage leads current by 90 deg", "Strictly in phase", "180 deg apart", "Zero current"], "Charge must flow first before capacitor voltage builds."],
    ["At series RLC resonance (X_L = X_C), impedance Z and power factor cos(phi) equal:", "Z = R (minimum), cos(phi) = 1", ["Z = 0, cos(phi) = 0", "Z = X_L + X_C", "Z infinite", "cos(phi) = 0.5"], "Reactances cancel completely leaving pure resistance."],
  ],
  16: [
    ["Which quantity remains unchanged when light passes from air into glass?", "Frequency f", ["Wavelength lambda", "Speed v", "Beam direction", "Wavefront spacing"], "Source oscillation rate cannot change across an interface."],
    ["Total Internal Reflection requires light to travel:", "From higher n to lower n at angle > critical angle", ["From lower n to higher n", "At 0 deg normal incidence", "In vacuum only", "Below critical angle"], "sin(theta_c) = n2 / n1 requires n2 < n1."],
    ["At a prism's minimum deviation angle delta_m, the internal ray:", "Passes symmetrically (i1 = i2, r1 = r2 = A/2)", ["Reflects backward", "Hits at 90 deg", "Stops inside glass", "Exits red only"], "Symmetric passage produces the minimum valley."],
    ["Which visible color deviates most inside a crown-glass prism?", "Violet", ["Red", "Yellow", "Green", "Orange"], "Shorter wavelength experiences higher refractive index n."],
    ["Optical power of a convex lens with focal length f = +25 cm equals:", "+4.0 D", ["+0.04 D", "+25 D", "-4.0 D", "+2.5 D"], "P = 1 / 0.25 m = +4.0 diopters."],
    ["Two thin lenses in contact (+5.0 D and -2.0 D) yield combined power:", "+3.0 D", ["+7.0 D", "-10.0 D", "+2.5 D", "-3.0 D"], "Powers add algebraically: 5 + (-2) = +3 D."],
    ["Immersing a glass convex lens (n=1.5) in water (n=1.33) makes its focal length:", "Much longer (roughly 4x)", ["Much shorter", "Negative", "Zero", "Unchanged"], "Smaller relative index ratio weakens ray bending."],
    ["Angular magnification of a simple magnifier (near point D) is:", "1 + D / f", ["D * f", "f / D", "1 - D / f", "D + f"], "Gives 6x for f = 5 cm and D = 25 cm."],
    ["In normal adjustment (relaxed eye), an astronomical telescope has length:", "L = f_o + f_e", ["L = f_o - f_e", "L = f_o * f_e", "L = D / f_e", "L = 2 f_o"], "Both focal planes coincide between objective and eyepiece."],
    ["Undersea internet optical fibers keep laser pulses trapped using:", "Total internal reflection inside core-cladding index jump", ["Glass mirrors", "Magnetic confinement", "Quantum tunneling", "Metallic absorption"], "Lower-index cladding reflects steep rays repeatedly."],
  ],
  17: [
    ["Huygens' principle constructs advancing wavefronts as:", "Forward tangent envelope of secondary wavelets", ["Individual particle bounces", "Magnetic lines", "Random jumps", "Standing nodes"], "Explains reflection and Snell's law directly."],
    ["Sustained Young's double-slit fringes require both sources to be:", "Coherent (same frequency, constant phase difference)", ["Independent flashlights", "Different colors", "Polarized at 90 deg", "Separated by meters"], "Random phase shifts blur interference immediately."],
    ["Fringe spacing beta in Young's double-slit experiment equals:", "lambda D / d", ["d / (lambda D)", "lambda d / D", "2 d / lambda", "D / d"], "Wider for longer wavelength or larger screen distance."],
    ["Submerging a double-slit setup in water causes fringe width beta to:", "Shrink by factor 1 / n", ["Expand by factor n", "Vanish immediately", "Double", "Stay unchanged"], "Wavelength shrinks to lambda / n inside water."],
    ["Single-slit diffraction equation a sin(theta) = n lambda locates:", "Dark minima", ["Bright maxima", "Polarization axes", "Focal points", "Brewster angles"], "Top/bottom slit halves cancel pairwise at integer n."],
    ["With white light on a diffraction grating, order n = 1 bends which color farthest?", "Red (longest wavelength)", ["Violet", "Green", "Blue", "Zero shift"], "d sin(theta) = n lambda grows with wavelength."],
    ["Which wave property proves light is strictly a transverse wave?", "Polarization", ["Interference", "Diffraction", "Reflection", "Refraction"], "Longitudinal waves like sound cannot be polarized."],
    ["Unpolarized light of intensity I0 entering one ideal polarizer emerges with:", "I0 / 2", ["I0", "0", "I0 / 4", "I0 cos(theta)"], "Average of cos^2 across random angles equals 1/2."],
    ["At Brewster's polarizing angle theta_p, tan(theta_p) equals:", "n2 / n1", ["n1 / n2", "sin(theta_c)", "n1 + n2", "n1 * n2"], "Reflected and refracted beams sit 90 deg apart."],
    ["Using Malus's law, polarized light hitting an analyzer at 60 deg transmits:", "25% (1/4) of intensity", ["50%", "0%", "75%", "86.6%"], "cos^2(60 deg) = (0.5)^2 = 0.25."],
  ],
  18: [
    ["What did the Michelson-Morley experiment actually observe?", "Null result (essentially zero fringe shift)", ["Strong ether wind", "Light speed doubled", "Curved gravity", "Negative wavelength"], "Refuted the stationary luminiferous ether hypothesis."],
    ["According to Einstein's second postulate, vacuum light speed c is:", "Identical for all inertial observers", ["Higher when flying toward the source", "Dependent on color", "Zero in moving frames", "Unlimited"], "Forces time dilation and length contraction."],
    ["As spacecraft speed v approaches c, Lorentz factor gamma:", "Grows toward infinity", ["Drops toward zero", "Stays equal to 1", "Turns negative", "Levels off at 2"], "gamma = 1 / sqrt(1 - v^2 / c^2)."],
    ["How does a fast-moving rod appear to a stationary observer?", "Contracted along the motion axis only (L = L0 / gamma)", ["Stretched longer", "Thinner sideways", "Shrunk in all 3 axes", "Unchanged"], "Perpendicular dimensions stay untouched."],
    ["In Einstein's photoelectric effect, electron max kinetic energy depends solely on:", "Incoming light frequency f (above threshold)", ["Light intensity", "Exposure duration", "Beam diameter", "Ambient humidity"], "K_max = h f - phi_0."],
    ["Doubling light intensity above threshold frequency causes what change?", "Doubles photoelectric current (more electrons/sec)", ["Doubles max electron speed", "Halves work function", "Stops emission", "Shifts threshold"], "More photons eject more electrons at unchanged max KE."],
    ["Compton wavelength shift Delta lambda depends solely on:", "Scattering angle theta", ["Initial photon wavelength", "Color of lab wall", "Brightness", "Time of day"], "(h / m_e c)(1 - cos theta)."],
    ["Shortest cutoff wavelength of an X-ray tube running at voltage V is:", "lambda_min = h c / (e V)", ["e V / h", "h / (m c)", "V / c", "2 pi r"], "Full kinetic energy eV converts to one photon."],
    ["de Broglie wavelength associated with momentum p equals:", "lambda = h / p", ["lambda = h p", "lambda = p / h", "lambda = c / p", "lambda = h c p"], "Links particle momentum directly to wave behavior."],
    ["Heisenberg's position-momentum uncertainty relation states:", "Delta x * Delta p >= h / (4 pi)", ["Delta x * Delta p = 0", "Delta x / Delta p >= c", "Delta x + Delta p = h", "Delta x <= lambda"], "Intrinsic quantum wave-packet bound."],
  ],
  19: [
    ["Which discovery forced Rutherford to propose a tiny dense nucleus?", "Rare wide-angle alpha particle back-scattering off gold foil", ["Smooth plum pudding glow", "X-ray diffraction", "Polarized sunlight", "Ohmic heat"], "Most space is empty with concentrated positive charge."],
    ["In Bohr's hydrogen atom, angular momentum equals integer multiples of:", "h / (2 pi) (hbar)", ["h / c", "m c^2", "e V", "R_H"], "L = m v r_n = n h / (2 pi)."],
    ["Energy of the n = 2 state of hydrogen is:", "-3.40 eV", ["-13.6 eV", "-1.51 eV", "+3.40 eV", "-6.80 eV"], "E_n = -13.6 / n^2 = -13.6 / 4 = -3.40 eV."],
    ["Which hydrogen spectral series lies primarily in visible light?", "Balmer series (ends at n1 = 2)", ["Lyman series (UV)", "Paschen series (IR)", "Brackett series", "Pfund series"], "Produces 656.3 nm red, 486 nm cyan, and violet lines."],
    ["Approximate energy equivalence of 1 atomic mass unit (1 u) is:", "931.5 MeV", ["13.6 eV", "511 keV", "1.60 J", "200 GeV"], "Standard mass-defect conversion factor."],
    ["Binding energy per nucleon peaks near which element?", "Iron-56 (~8.8 MeV/nucleon)", ["Hydrogen-1", "Helium-4", "Uranium-235", "Lead-208"], "Explains why both fission and fusion release energy."],
    ["After 3 radioactive half-lives, what fraction of original parent nuclei remains?", "1/8 (12.5%)", ["0%", "1/3 (33%)", "1/4 (25%)", "1/6 (16.7%)"], "(1/2)^3 = 1/8."],
    ["Emission of an alpha particle changes (Z, A) by:", "Z - 2, A - 4", ["Z + 1, A unchanged", "Z unchanged, A unchanged", "Z - 1, A - 1", "Z + 2, A + 4"], "Alpha particle is a He-4 nucleus."],
    ["Role of a moderator (water or graphite) inside a fission reactor is to:", "Slow fast neutrons down to thermal capture speed", ["Absorb all neutrons to stop reactor", "Generate electric voltage directly", "Replace uranium fuel", "Block gamma rays"], "Boron/cadmium control rods absorb excess neutrons."],
    ["Energy source powering main-sequence stars like our Sun is:", "Nuclear fusion (hydrogen into helium)", ["Uranium fission", "Chemical combustion", "Friction", "Static electricity"], "Core fusion releases vast MeV energy steadily."],
  ],
  20: [
    ["Approximate band gap E_g of pure silicon at 300 K is:", "1.12 eV", ["0 eV", "0.1 eV", "5.5 eV", "13.6 eV"], "Enables visible/near-IR absorption and controlled doping."],
    ["What is the net electric charge of an n-type doped silicon crystal?", "Electrically neutral (zero net charge)", ["Strongly negative", "Strongly positive", "Depends on color", "Alternates AC"], "Fixed positive donor ions balance free conduction electrons."],
    ["How does electrical resistance of an intrinsic semiconductor respond to heating?", "Decreases (conductivity increases)", ["Increases like copper", "Stays constant", "Turns infinite", "Reverses sign"], "More covalent bonds break into mobile electron-hole pairs."],
    ["Under forward bias of a silicon p-n junction, the depletion layer:", "Narrows, allowing large current past ~0.7 V", ["Widens drastically", "Blocks all flow", "Reverses polarity", "Turns into metal"], "Applied field opposes built-in barrier field."],
    ["Average DC voltage output of an ideal full-wave bridge rectifier equals:", "2 V_m / pi (0.637 V_m)", ["V_m / pi", "V_m / sqrt(2)", "V_m", "0 V"], "Doubles half-wave average and doubles ripple frequency."],
    ["Fundamental current relation in a Bipolar Junction Transistor (BJT) is:", "I_E = I_B + I_C", ["I_C = I_B + I_E", "I_B = I_C + I_E", "I_E = I_C * I_B", "I_B = I_C / 2"], "Emitter supplies both small base and large collector currents."],
    ["If BJT common-base gain alpha = 0.98, common-emitter gain beta equals:", "49", ["0.49", "98", "100", "20"], "beta = alpha / (1 - alpha) = 0.98 / 0.02 = 49."],
    ["Which pair are called universal digital logic gates?", "NAND and NOR", ["AND and OR", "XOR and XNOR", "NOT and OR", "AND and XOR"], "Each alone can construct any Boolean function."],
    ["Convert binary (101101)_2 to decimal:", "45", ["29", "41", "53", "43"], "32 + 8 + 4 + 1 = 45."],
    ["De Morgan's theorem states NOT(A + B) equals:", "NOT(A) AND NOT(B)", ["NOT(A) OR NOT(B)", "A AND B", "A XOR B", "NOT(A)"], "Flip operator when breaking negation bar."],
  ],
  21: [
    ["A star exhibits parallax angle p = 0.25 arcsec. Its distance is:", "4.00 pc", ["0.25 pc", "2.5 pc", "16.0 pc", "1.0 pc"], "d (pc) = 1 / p (arcsec)."],
    ["What physical quantity does a light-year measure?", "Distance (~9.46 x 10^15 m)", ["Time", "Speed", "Luminosity", "Mass"], "Distance traveled by light in one year."],
    ["Chandrasekhar mass limit above which a white dwarf collapses is roughly:", "1.4 solar masses", ["0.5 solar masses", "5.0 solar masses", "100 solar masses", "10 solar masses"], "Electron degeneracy fails above 1.4 M_sun."],
    ["Schwarzschild radius R_s of a 1-solar-mass black hole is roughly:", "2.95 km", ["6,371 km", "700,000 km", "8.9 mm", "1 AU"], "R_s = 2 G M / c^2."],
    ["In Hubble's law v = H_0 d, galactic redshift shows:", "Space itself is expanding uniformly", ["Earth sits at the universe center", "Stars burn out instantly", "Light loses mass", "Gravity repels inside Solar System"], "All observers see distant galaxies receding proportionally to d."],
    ["Measured temperature of the Cosmic Microwave Background (CMB) today is:", "2.725 K", ["300 K", "3000 K", "0 K", "77 K"], "Peaks near 1.06 mm wavelength in the microwave band."],
    ["What is the primary dynamical evidence for dark matter halos?", "Flat outer galaxy rotation curves", ["White dwarf glows", "Solar eclipses", "Planetary rings", "Radio static alone"], "Outer stars orbit far faster than visible mass alone predicts."],
    ["Approximate share of dark energy in the cosmic energy budget is:", "~68%", ["~5%", "~27%", "~1%", "~95%"], "Drives accelerating cosmic expansion."],
    ["Rough order-of-magnitude age of the universe from 1 / H_0 (H_0 = 70 km/s/Mpc) is:", "~14 billion years", ["~4.6 billion years", "~100 million years", "~100 billion years", "~1 million years"], "Standard precision cosmology refines this to 13.8 billion years."],
    ["Which instrument avoids atmospheric infrared absorption by orbiting 1.5 million km from Earth?", "James Webb Space Telescope", ["Optical prism spectroscope", "Optical fiber endoscope", "Vernier caliper", "Simple magnifier"], "Infrared light from distant redshifted galaxies is blocked by water vapor."],
  ],
};

// ---------------------------------------------------------------------------
// 3. Parameterized Numerical Problem Generators (3 per chapter = 63 total!)
// Each takes (setNumber 1..20) and returns a deterministic fresh math problem.
// ---------------------------------------------------------------------------

function makeMath(id, prompt, marks, expected, tolerance, unit, acceptedUnits, keywords, explanation, hint, kind = "math_problem") {
  const stepRubric = keywords.map((kw) => ({ label: `Key step: ${kw}`, keywords: [kw.toLowerCase()], marks: 1 }));
  return {
    id,
    kind,
    type: kind,
    prompt,
    marks,
    expected_numeric: expected,
    numeric_tolerance: tolerance,
    numeric_unit: unit,
    accepted_units: acceptedUnits,
    expected_keywords: keywords,
    ...(kind === "math_problem" ? { step_rubric: stepRubric } : { rubric: stepRubric }),
    explanation,
    input_hint: hint || `Show key formula and final value with unit (${unit}).`,
  };
}

export const MODULE_MATH_GENERATORS = {
  1: [
    (s) => {
      const msr = 1.2 + (s % 10) * 0.2;
      const vsd = (s % 9) + 1;
      const total = r2(msr + vsd * 0.01);
      return makeMath(`m1-num1-s${s}`, `A Vernier caliper (least count 0.01 cm) shows main-scale reading ${msr.toFixed(1)} cm and Vernier coincidence division ${vsd}. Find the total reading in cm.`, 5, total, 0.02, "cm", ["cm", "centimeter"], ["least count", "msr", "0.01"], `Total = ${msr.toFixed(1)} + (${vsd} x 0.01) = ${total.toFixed(2)} cm.`);
    },
    (s) => {
      const p = 1 + (s % 4);
      const q = 2 + (s % 3);
      const val = r2(2 * p + q);
      return makeMath(`m1-num2-s${s}`, `In Q = A^2 B, percentage uncertainties are Delta A / A = ${p}% and Delta B / B = ${q}%. Calculate maximum percentage error in Q (in %).`, 5, val, 0.1, "%", ["%", "percent"], ["2", "relative error", "add"], `Error = 2(${p}%) + ${q}% = ${val}%.`);
    },
    (s) => {
      const pitch = 0.5 + (s % 2) * 0.5;
      const div = 50 + (s % 2) * 50;
      const lc = r3(pitch / div);
      return makeMath(`m1-num3-s${s}`, `A screw gauge has pitch ${pitch.toFixed(1)} mm and ${div} circular-scale divisions. Compute its least count in mm.`, 5, lc, 0.002, "mm", ["mm", "millimeter"], ["pitch", "divisions", "least count"], `LC = ${pitch.toFixed(1)} / ${div} = ${lc} mm.`);
    },
  ],
  2: [
    (s) => {
      const a = 3 + (s % 5);
      const b = 4 + (s % 4);
      const res = r2(Math.hypot(a, b));
      return makeMath(`m2-num1-s${s}`, `Two perpendicular vectors have magnitudes ${a} N and ${b} N. Calculate their resultant magnitude in N.`, 5, res, 0.1, "N", ["n", "newton"], ["pythagoras", "sqrt", "90"], `R = sqrt(${a}^2 + ${b}^2) = ${res.toFixed(2)} N.`);
    },
    (s) => {
      const w = 80 + s * 5;
      const vb = 4 + (s % 4);
      const t = r2(w / vb);
      return makeMath(`m2-num2-s${s}`, `A boat with still-water speed ${vb} m/s heads straight across (90 deg) a river of width ${w} m. Find the minimum crossing time in seconds.`, 5, t, 0.15, "s", ["s", "sec", "seconds"], ["width", "sin", "perpendicular"], `t = W / v_b = ${w} / ${vb} = ${t.toFixed(2)} s.`);
    },
    (s) => {
      const ax = 2 + (s % 4), ay = 1 + (s % 3), bx = 3 + (s % 3), by = 2 + (s % 5);
      const dot = ax * bx + ay * by;
      return makeMath(`m2-num3-s${s}`, `Compute the scalar dot product A . B for A = (${ax}i + ${ay}j) and B = (${bx}i + ${by}j).`, 5, dot, 0.1, "units", ["units", "scalar"], ["dot product", "components", "sum"], `A . B = (${ax})(${bx}) + (${ay})(${by}) = ${dot}.`);
    },
  ],
  3: [
    (s) => {
      const v0 = 18 + (s % 8) * 2;
      const r = r2((v0 * v0) / G);
      return makeMath(`m3-num1-s${s}`, `A projectile launches from level ground at ${v0} m/s at 45 deg (g = 9.81 m/s^2). Calculate its horizontal range R in m.`, 5, r, 0.6, "m", ["m", "meter"], ["sin", "range", "9.81"], `R = v0^2 sin(90 deg) / g = ${v0}^2 / 9.81 = ${r.toFixed(2)} m.`);
    },
    (s) => {
      const v0 = 20 + (s % 6) * 2;
      const t = r2((2 * v0 * 0.5) / G);
      return makeMath(`m3-num2-s${s}`, `A ball is launched at ${v0} m/s at angle 30 deg above level ground (g = 9.81 m/s^2). Calculate its total time of flight T in s.`, 5, t, 0.1, "s", ["s", "sec"], ["time of flight", "sin 30", "g"], `T = 2(${v0})(0.5) / 9.81 = ${t.toFixed(2)} s.`);
    },
    (s) => {
      const v = 8 + (s % 7) * 2;
      const rad = 4 + (s % 5);
      const ac = r2((v * v) / rad);
      return makeMath(`m3-num3-s${s}`, `An object moves uniformly at ${v} m/s along a circle of radius ${rad} m. Find its centripetal acceleration in m/s^2.`, 5, ac, 0.2, "m/s^2", ["m/s^2", "m/s2"], ["centripetal", "v^2", "radius"], `a_c = ${v}^2 / ${rad} = ${ac.toFixed(2)} m/s^2.`);
    },
  ],
  4: [
    (s) => {
      const v = 14 + (s % 10);
      const rad = 50 + (s % 6) * 10;
      const deg = r2((Math.atan((v * v) / (rad * G)) * 180) / Math.PI);
      return makeMath(`m4-num1-s${s}`, `Find the ideal friction-free banking angle (in degrees) for a curve of radius ${rad} m designed for speed ${v} m/s (g = 9.81 m/s^2).`, 5, deg, 0.4, "deg", ["deg", "degree", "degrees"], ["tan", "banking", "arctan"], `tan(theta) = ${v}^2 / (${rad} * 9.81) -> theta = ${deg.toFixed(2)} deg.`);
    },
    (s) => {
      const m = 1000 + (s % 5) * 100;
      const v = 10 + (s % 6) * 2;
      const dt = 0.2 + (s % 4) * 0.1;
      const f = r1((m * v) / dt);
      return makeMath(`m4-num2-s${s}`, `A ${m} kg car stops from ${v} m/s in ${dt.toFixed(1)} s. Find the magnitude of average stopping force in N.`, 5, f, 200, "N", ["n", "newton"], ["impulse", "momentum", "delta t"], `F = m v / dt = ${m}(${v}) / ${dt.toFixed(1)} = ${f} N.`);
    },
    (s) => {
      const m = 2 + (s % 4);
      const rr = 0.5 + (s % 3) * 0.25;
      const iVal = r2(0.5 * m * rr * rr);
      return makeMath(`m4-num3-s${s}`, `Calculate the moment of inertia of a uniform solid cylinder (I = 1/2 M R^2) of mass ${m} kg and radius ${rr} m in kg m^2.`, 5, iVal, 0.05, "kg m^2", ["kg m^2", "kg*m^2", "kgm2"], ["1/2", "inertia", "radius"], `I = 0.5 * ${m} * ${rr}^2 = ${iVal.toFixed(2)} kg m^2.`);
    },
  ],
  5: [
    (s) => {
      const m = 400 + s * 25;
      const h = 6 + (s % 6);
      const t = 10 + (s % 5) * 2;
      const p = r1((m * G * h) / t);
      return makeMath(`m5-num1-s${s}`, `A pump lifts ${m} kg of water an average vertical height of ${h} m in ${t} s (g = 9.81 m/s^2). Find useful output power in watts.`, 5, p, 40, "W", ["w", "watt", "watts"], ["mgh", "power", "time"], `P = mgh / t = (${m})(9.81)(${h}) / ${t} = ${p} W.`);
    },
    (s) => {
      const k = 100 + (s % 5) * 25;
      const x = 0.2 + (s % 4) * 0.1;
      const u = r2(0.5 * k * x * x);
      return makeMath(`m5-num2-s${s}`, `A spring with constant k = ${k} N/m is stretched by x = ${x.toFixed(1)} m. Compute stored elastic potential energy in J.`, 5, u, 0.1, "J", ["j", "joule"], ["1/2", "spring", "x^2"], `U = 0.5 * ${k} * ${x.toFixed(1)}^2 = ${u.toFixed(2)} J.`);
    },
    (s) => {
      const pIn = 2000 + s * 100;
      const pOut = Math.round(pIn * (0.65 + (s % 5) * 0.05));
      const eta = r1((pOut / pIn) * 100);
      return makeMath(`m5-num3-s${s}`, `An electric motor draws ${pIn} W and delivers ${pOut} W mechanical output. Find its efficiency in %.`, 5, eta, 0.5, "%", ["%", "percent"], ["efficiency", "output", "input"], `eta = (${pOut} / ${pIn}) * 100% = ${eta.toFixed(1)}%.`);
    },
  ],
  6: [
    (s) => {
      const dKm = 637 + (s % 5) * 300;
      const R = 6371;
      const gp = r2(G * (1 - dKm / R));
      return makeMath(`m6-num1-s${s}`, `Using R = 6371 km and g = 9.81 m/s^2, compute gravitational acceleration at depth d = ${dKm} km inside a uniform Earth (in m/s^2).`, 5, gp, 0.15, "m/s^2", ["m/s^2", "m/s2"], ["depth", "1 - d/r", "gravity"], `g' = 9.81(1 - ${dKm}/6371) = ${gp.toFixed(2)} m/s^2.`);
    },
    (s) => {
      const hKm = 400 + (s % 6) * 200;
      const rM = (6371 + hKm) * 1e3;
      const vo = r2(Math.sqrt((6.674e-11 * 5.972e24) / rM) / 1000);
      return makeMath(`m6-num2-s${s}`, `Compute circular orbital speed (in km/s) at altitude ${hKm} km above Earth (G = 6.674e-11, M = 5.972e24 kg, R = 6371 km).`, 5, vo, 0.15, "km/s", ["km/s", "kms"], ["sqrt", "gm/r", "orbital"], `v_o = sqrt(GM / r) = ${vo.toFixed(2)} km/s.`);
    },
    (s) => {
      const hKm = 1000 + (s % 8) * 500;
      const gp = r2(G * Math.pow(6371 / (6371 + hKm), 2));
      return makeMath(`m6-num3-s${s}`, `Calculate g (in m/s^2) at altitude h = ${hKm} km above Earth (R = 6371 km, g0 = 9.81 m/s^2).`, 5, gp, 0.15, "m/s^2", ["m/s^2", "m/s2"], ["inverse-square", "altitude", "r+h"], `g' = 9.81 * (6371 / ${6371 + hKm})^2 = ${gp.toFixed(2)} m/s^2.`);
    },
  ],
  7: [
    (s) => {
      const rMm = 0.2 + (s % 6) * 0.1;
      const hMm = r2(((2 * 0.0728) / (1000 * G * rMm * 1e-3)) * 1000);
      return makeMath(`m7-num1-s${s}`, `Water (T = 0.0728 N/m, rho = 1000 kg/m^3, theta = 0 deg) rises in a glass tube of radius ${rMm.toFixed(1)} mm. Calculate capillary height h in mm.`, 5, hMm, 0.8, "mm", ["mm", "millimeter"], ["capillary", "2t", "rho g r"], `h = 2(0.0728) / (1000 * 9.81 * ${rMm.toFixed(1)}e-3) = ${hMm.toFixed(2)} mm.`);
    },
    (s) => {
      const v1 = 2 + (s % 3);
      const ratio = 2 + (s % 2);
      const v2 = v1 * ratio * ratio;
      return makeMath(`m7-num2-s${s}`, `Water flows at v1 = ${v1} m/s through a wide pipe before entering a throat with ${ratio}x smaller diameter. Find throat speed v2 in m/s.`, 5, v2, 0.2, "m/s", ["m/s", "ms"], ["continuity", "a1 v1", "area"], `Area shrinks by ${ratio}^2 = ${ratio * ratio}, so v2 = ${v1} x ${ratio * ratio} = ${v2} m/s.`);
    },
    (s) => {
      const fN = 200 + s * 20;
      const areaMm2 = 2 + (s % 4);
      const stressMPa = r1(fN / areaMm2);
      return makeMath(`m7-num3-s${s}`, `A wire of cross-sectional area ${areaMm2} mm^2 supports tension ${fN} N. Compute tensile stress in MPa (note: 1 N/mm^2 = 1 MPa).`, 5, stressMPa, 0.5, "MPa", ["mpa", "n/mm^2"], ["stress", "force", "area"], `Stress = ${fN} / ${areaMm2} = ${stressMPa} MPa.`);
    },
  ],
  8: [
    (s) => {
      const L = 0.5 + (s % 10) * 0.2;
      const T = r2(2 * Math.PI * Math.sqrt(L / G));
      return makeMath(`m8-num1-s${s}`, `Calculate the period T (in seconds) of a simple pendulum of length L = ${L.toFixed(1)} m (g = 9.81 m/s^2).`, 5, T, 0.08, "s", ["s", "sec"], ["2 pi", "sqrt", "l/g"], `T = 2 pi sqrt(${L.toFixed(1)} / 9.81) = ${T.toFixed(2)} s.`);
    },
    (s) => {
      const m = 0.5 + (s % 6) * 0.25;
      const k = 20 + (s % 5) * 10;
      const T = r2(2 * Math.PI * Math.sqrt(m / k));
      return makeMath(`m8-num2-s${s}`, `A mass m = ${m.toFixed(2)} kg attaches to a spring of constant k = ${k} N/m. Find oscillation period T in seconds.`, 5, T, 0.05, "s", ["s", "sec"], ["2 pi", "m/k", "spring"], `T = 2 pi sqrt(${m.toFixed(2)} / ${k}) = ${T.toFixed(2)} s.`);
    },
    (s) => {
      const k = 40 + (s % 5) * 20;
      const A = 0.1 + (s % 4) * 0.05;
      const E = r2(0.5 * k * A * A);
      return makeMath(`m8-num3-s${s}`, `An SHM spring oscillator has k = ${k} N/m and amplitude A = ${A.toFixed(2)} m. Find total mechanical energy E in J.`, 5, E, 0.05, "J", ["j", "joule"], ["1/2", "k", "a^2"], `E = 0.5 * ${k} * ${A.toFixed(2)}^2 = ${E.toFixed(2)} J.`);
    },
  ],
  9: [
    (s) => {
      const f1 = 250 + s * 2;
      const diff = 2 + (s % 5);
      return makeMath(`m9-num1-s${s}`, `Two tuning forks sound at ${f1} Hz and ${f1 + diff} Hz simultaneously. Calculate the resulting beat frequency in Hz.`, 5, diff, 0.1, "Hz", ["hz", "hertz"], ["beat", "difference", "f1 - f2"], `f_beat = |${f1 + diff} - ${f1}| = ${diff} Hz.`);
    },
    (s) => {
      const ratioPow = 1 + (s % 5);
      const db = ratioPow * 10;
      return makeMath(`m9-num2-s${s}`, `Sound intensity is 10^${ratioPow} times the reference threshold I0 (10^-12 W/m^2). Find intensity level in decibels (dB).`, 5, db, 0.5, "dB", ["db", "decibel"], ["10 log", "decibel", "threshold"], `beta = 10 log10(10^${ratioPow}) = ${db} dB.`);
    },
    (s) => {
      const f = 100 + s * 20;
      const lam = 0.5 + (s % 4) * 0.25;
      const v = r1(f * lam);
      return makeMath(`m9-num3-s${s}`, `A progressive wave has frequency ${f} Hz and wavelength ${lam.toFixed(2)} m. Compute wave speed in m/s.`, 5, v, 0.5, "m/s", ["m/s", "ms"], ["v = f lambda", "frequency", "wavelength"], `v = ${f} * ${lam.toFixed(2)} = ${v} m/s.`);
    },
  ],
  10: [
    (s) => {
      const T = 260 + s * 10;
      const vRms = r1(Math.sqrt((3 * R_GAS * T) / 0.028));
      return makeMath(`m10-num1-s${s}`, `Calculate the RMS speed (in m/s) of nitrogen gas (M = 0.028 kg/mol) at T = ${T} K (R = 8.314 J/(mol K)).`, 5, vRms, 4, "m/s", ["m/s", "ms"], ["sqrt", "3rt/m", "kelvin"], `v_rms = sqrt(3 * 8.314 * ${T} / 0.028) = ${vRms} m/s.`);
    },
    (s) => {
      const n = 0.5 + (s % 4) * 0.25;
      const T = 280 + s * 5;
      const V = 0.01 + (s % 3) * 0.005;
      const P_kPa = r1((n * R_GAS * T) / V / 1000);
      return makeMath(`m10-num2-s${s}`, `${n.toFixed(2)} mol of ideal gas occupies ${V.toFixed(3)} m^3 at ${T} K. Calculate pressure P in kPa.`, 5, P_kPa, 3, "kPa", ["kpa", "kilopascal"], ["pv = nrt", "kelvin", "ideal gas"], `P = (${n.toFixed(2)} * 8.314 * ${T}) / ${V.toFixed(3)} = ${P_kPa} kPa.`);
    },
    (s) => {
      const eAct = 10 + (s % 6);
      const eSat = 20 + (s % 5) * 2;
      const rh = r1((eAct / eSat) * 100);
      return makeMath(`m10-num3-s${s}`, `Actual vapor pressure is ${eAct} hPa while saturation vapor pressure at air temperature is ${eSat} hPa. Compute relative humidity in %.`, 5, rh, 0.5, "%", ["%", "percent"], ["relative humidity", "saturation", "ratio"], `RH = (${eAct} / ${eSat}) * 100% = ${rh.toFixed(1)}%.`);
    },
  ],
  11: [
    (s) => {
      const th = 520 + s * 20;
      const tc = 270 + (s % 6) * 15;
      const eta = r1((1 - tc / th) * 100);
      return makeMath(`m11-num1-s${s}`, `A Carnot engine operates between T_H = ${th} K and T_C = ${tc} K. Calculate maximum efficiency in %.`, 5, eta, 0.4, "%", ["%", "percent"], ["carnot", "1 - tc/th", "kelvin"], `eta = (1 - ${tc}/${th}) * 100% = ${eta.toFixed(1)}%.`);
    },
    (s) => {
      const qIn = 500 + s * 50;
      const wOut = 200 + (s % 6) * 30;
      const dU = qIn - wOut;
      return makeMath(`m11-num2-s${s}`, `A gas absorbs Q = ${qIn} J of heat and performs W = ${wOut} J of expansion work. Find internal energy change Delta U in J.`, 5, dU, 1, "J", ["j", "joule"], ["first law", "q - w", "internal energy"], `Delta U = ${qIn} - ${wOut} = ${dU} J.`);
    },
    (s) => {
      const m = 0.2 + (s % 5) * 0.1;
      const dS = r1((m * 334000) / 273);
      return makeMath(`m11-num3-s${s}`, `Calculate entropy change (in J/K) when ${m.toFixed(1)} kg of ice melts at 273 K (L_f = 334,000 J/kg).`, 5, dS, 5, "J/K", ["j/k", "j k^-1"], ["entropy", "q/t", "273"], `dS = (${m.toFixed(1)} * 334000) / 273 = ${dS} J/K.`);
    },
  ],
  12: [
    (s) => {
      const c_uF = 4 + (s % 6) * 2;
      const v = 10 + (s % 5) * 2;
      const u_mJ = r2(0.5 * c_uF * 1e-6 * v * v * 1000);
      return makeMath(`m12-num1-s${s}`, `A ${c_uF} uF capacitor charges to ${v} V. Compute stored electrostatic energy in millijoules (mJ).`, 5, u_mJ, 0.05, "mJ", ["mj", "millijoule"], ["1/2", "cv^2", "energy"], `U = 0.5 * ${c_uF}e-6 * ${v}^2 = ${u_mJ.toFixed(2)} mJ.`);
    },
    (s) => {
      const K = 2 + (s % 5);
      const c0 = 10 + s;
      const cNew = K * c0;
      return makeMath(`m12-num2-s${s}`, `An air-filled parallel-plate capacitor has C0 = ${c0} pF. Inserting a dielectric slab (K = ${K}) completely between plates gives what new capacitance in pF?`, 5, cNew, 0.2, "pF", ["pf", "picofarad"], ["dielectric", "k c0", "capacitance"], `C = ${K} * ${c0} = ${cNew} pF.`);
    },
    (s) => {
      const q_uC = 2 + (s % 4);
      const rM = 0.3 + (s % 3) * 0.1;
      const kE = 8.99e9;
      const v_kV = r1((kE * q_uC * 1e-6) / rM / 1000);
      return makeMath(`m12-num3-s${s}`, `Find electric potential (in kV) at distance ${rM.toFixed(1)} m from a +${q_uC} uC point charge (k = 8.99e9 N m^2/C^2).`, 5, v_kV, 1.0, "kV", ["kv", "kilovolt"], ["kq/r", "potential", "distance"], `V = (8.99e9 * ${q_uC}e-6) / ${rM.toFixed(1)} = ${v_kV} kV.`);
    },
  ],
  13: [
    (s) => {
      const P = 10 + (s % 4) * 5;
      const Q = 20 + (s % 3) * 10;
      const R = 15 + (s % 5) * 3;
      const S = r2((Q * R) / P);
      return makeMath(`m13-num1-s${s}`, `In a balanced Wheatstone bridge (Ig = 0), P = ${P} Ohm, Q = ${Q} Ohm, and R = ${R} Ohm. Compute unknown resistance S in Ohm.`, 5, S, 0.2, "Ohm", ["ohm", "ohms"], ["p/q", "r/s", "balanced"], `S = Q R / P = (${Q} * ${R}) / ${P} = ${S} Ohm.`);
    },
    (s) => {
      const rg = 20 + (s % 3) * 10;
      const igMa = 5;
      const iTotal = 1.005 + (s % 3) * 0.5;
      const shunt = r3(((igMa * 1e-3) * rg) / (iTotal - igMa * 1e-3));
      return makeMath(`m13-num2-s${s}`, `A galvanometer (R_g = ${rg} Ohm, I_g = ${igMa} mA) converts to an ammeter reading up to ${iTotal.toFixed(3)} A. Calculate parallel shunt S in Ohm.`, 5, shunt, 0.015, "Ohm", ["ohm", "ohms"], ["shunt", "ig rg", "parallel"], `S = (${igMa}e-3 * ${rg}) / (${iTotal.toFixed(3)} - 0.005) = ${shunt} Ohm.`);
    },
    (s) => {
      const emf = 12;
      const rInt = 0.5 + (s % 4) * 0.5;
      const rLoad = 4 + (s % 5);
      const vTerm = r2(emf - (emf / (rLoad + rInt)) * rInt);
      return makeMath(`m13-num3-s${s}`, `A 12 V battery (internal resistance r = ${rInt.toFixed(1)} Ohm) drives a ${rLoad} Ohm load. Find terminal voltage V in volts.`, 5, vTerm, 0.1, "V", ["v", "volt", "volts"], ["e - ir", "internal resistance", "terminal"], `I = 12 / (${rLoad} + ${rInt.toFixed(1)}), V = 12 - I*r = ${vTerm.toFixed(2)} V.`);
    },
  ],
  14: [
    (s) => {
      const vMm = 2 + (s % 6);
      const B = 0.4 + (s % 5) * 0.15;
      const rCm = r2(((1.67e-27 * vMm * 1e6) / (1.6e-19 * B)) * 100);
      return makeMath(`m14-num1-s${s}`, `A proton (m = 1.67e-27 kg, q = 1.60e-19 C) enters perpendicular B = ${B.toFixed(2)} T at ${vMm} x 10^6 m/s. Find orbit radius r in cm.`, 5, rCm, 0.3, "cm", ["cm", "centimeter"], ["mv/qb", "cyclotron", "radius"], `r = mv / (qB) = ${rCm.toFixed(2)} cm.`);
    },
    (s) => {
      const nTurns = 1000 + s * 100;
      const I = 2 + (s % 5);
      const bMt = r2(MU0 * nTurns * I * 1000);
      return makeMath(`m14-num2-s${s}`, `A long air-core solenoid has turn density n = ${nTurns} turns/m and carries I = ${I} A. Calculate interior B in mT (mu0 = 4 pi x 10^-7).`, 5, bMt, 0.15, "mT", ["mt", "millitesla"], ["mu0", "n i", "solenoid"], `B = mu0 n I = ${bMt.toFixed(2)} mT.`);
    },
    (s) => {
      const bH = 20 + (s % 10);
      const bTotal = r1(bH / 0.5);
      return makeMath(`m14-num3-s${s}`, `At a location where dip angle is 60 deg, Earth's horizontal field is B_H = ${bH} uT. Compute total magnetic field B in uT.`, 5, bTotal, 0.3, "uT", ["ut", "microtesla"], ["cos 60", "bh", "dip angle"], `B = B_H / cos(60 deg) = ${bH} / 0.5 = ${bTotal} uT.`);
    },
  ],
  15: [
    (s) => {
      const N = 100 + s * 10;
      const dPhi = 0.01 + (s % 4) * 0.005;
      const dt = 0.05;
      const emf = r1((N * dPhi) / dt);
      return makeMath(`m15-num1-s${s}`, `Magnetic flux through a ${N}-turn coil shifts by ${dPhi.toFixed(3)} Wb in 0.050 s. Find average induced EMF magnitude in V.`, 5, emf, 0.4, "V", ["v", "volt", "volts"], ["faraday", "delta phi", "delta t"], `|EMF| = ${N} * (${dPhi.toFixed(3)} / 0.050) = ${emf} V.`);
    },
    (s) => {
      const Np = 1000 + (s % 3) * 200;
      const Ns = 100 + (s % 4) * 50;
      const Vp = 240;
      const Vs = r1((Vp * Ns) / Np);
      return makeMath(`m15-num2-s${s}`, `An ideal step-down transformer has Np = ${Np}, Ns = ${Ns}, and Vp = 240 V. Calculate secondary voltage Vs in V.`, 5, Vs, 0.4, "V", ["v", "volt", "volts"], ["turns ratio", "ns/np", "transformer"], `Vs = 240 * (${Ns} / ${Np}) = ${Vs} V.`);
    },
    (s) => {
      const R = 30 + (s % 3) * 10;
      const xl = 80 + (s % 5) * 10;
      const xc = 40 + (s % 3) * 10;
      const Z = r2(Math.hypot(R, xl - xc));
      return makeMath(`m15-num3-s${s}`, `A series RLC loop has R = ${R} Ohm, X_L = ${xl} Ohm, and X_C = ${xc} Ohm. Find total impedance Z in Ohm.`, 5, Z, 0.4, "Ohm", ["ohm", "ohms"], ["sqrt", "xl - xc", "impedance"], `Z = sqrt(${R}^2 + (${xl} - ${xc})^2) = ${Z.toFixed(2)} Ohm.`);
    },
  ],
  16: [
    (s) => {
      const fCm = 15 + (s % 4) * 5;
      const uMag = fCm + 15 + (s % 5) * 10;
      const vCm = r2(1 / (1 / fCm - 1 / uMag));
      return makeMath(`m16-num1-s${s}`, `An object stands ${uMag} cm in front of a convex lens (f = +${fCm} cm). Find the image distance v behind the lens in cm (Cartesian: 1/v - 1/u = 1/f).`, 5, vCm, 0.4, "cm", ["cm", "centimeter"], ["1/v", "1/u", "1/f"], `1/v = 1/${fCm} - 1/${uMag} -> v = +${vCm.toFixed(2)} cm.`);
    },
    (s) => {
      const nGlass = 1.44 + (s % 8) * 0.04;
      const critDeg = r2((Math.asin(1 / nGlass) * 180) / Math.PI);
      return makeMath(`m16-num2-s${s}`, `Light exits transparent glass (n = ${nGlass.toFixed(2)}) into air (n = 1.00). Calculate the critical angle in degrees.`, 5, critDeg, 0.4, "deg", ["deg", "degree", "degrees"], ["arcsin", "critical angle", "1/n"], `theta_c = arcsin(1 / ${nGlass.toFixed(2)}) = ${critDeg.toFixed(2)} deg.`);
    },
    (s) => {
      const fo = 80 + s * 4;
      const fe = 4;
      const mag = fo / fe;
      return makeMath(`m16-num3-s${s}`, `An astronomical refracting telescope has objective f_o = ${fo} cm and eyepiece f_e = ${fe} cm (normal adjustment). Find angular magnification magnitude.`, 5, mag, 0.2, "x", ["x", "times"], ["fo/fe", "magnification", "telescope"], `|M| = ${fo} / ${fe} = ${mag}x.`);
    },
  ],
  17: [
    (s) => {
      const lamNm = 480 + (s % 10) * 20;
      const dMm = 0.3 + (s % 3) * 0.1;
      const D = 1.5;
      const betaMm = r2(((lamNm * 1e-9 * D) / (dMm * 1e-3)) * 1000);
      return makeMath(`m17-num1-s${s}`, `In Young's double-slit setup, lambda = ${lamNm} nm, d = ${dMm.toFixed(1)} mm, and D = 1.50 m. Find fringe width beta in mm.`, 5, betaMm, 0.08, "mm", ["mm", "millimeter"], ["lambda d", "slit", "fringe"], `beta = (${lamNm}e-9 * 1.50) / (${dMm.toFixed(1)}e-3) = ${betaMm.toFixed(2)} mm.`);
    },
    (s) => {
      const i0 = 80 + s * 10;
      const iOut = r1((i0 / 2) * 0.25);
      return makeMath(`m17-num2-s${s}`, `Unpolarized light of intensity I0 = ${i0} W/m^2 passes through a polarizer and an analyzer at 60 deg. Compute transmitted intensity in W/m^2.`, 5, iOut, 0.4, "W/m^2", ["w/m^2", "w/m2"], ["i0/2", "cos^2", "malus"], `I = (${i0}/2) * cos^2(60 deg) = ${iOut} W/m^2.`);
    },
    (s) => {
      const n2 = 1.33 + (s % 7) * 0.05;
      const deg = r2((Math.atan(n2) * 180) / Math.PI);
      return makeMath(`m17-num3-s${s}`, `Calculate Brewster's polarizing angle (in degrees) for light reflecting off glass of refractive index n = ${n2.toFixed(2)} from air.`, 5, deg, 0.4, "deg", ["deg", "degree", "degrees"], ["brewster", "tan", "arctan"], `theta_p = arctan(${n2.toFixed(2)}) = ${deg.toFixed(2)} deg.`);
    },
  ],
  18: [
    (s) => {
      const lamNm = 300 + (s % 6) * 25;
      const eEv = r2((H * C) / (lamNm * 1e-9) / E_CHG);
      const phi = 2.0;
      const kMax = r2(eEv - phi);
      return makeMath(`m18-num1-s${s}`, `Light of wavelength ${lamNm} nm strikes a metal with work function 2.00 eV. Compute maximum photoelectron kinetic energy K_max in eV.`, 5, kMax, 0.08, "eV", ["ev", "electron-volt"], ["hf", "work function", "kmax"], `E = hc/lambda = ${eEv.toFixed(2)} eV -> K_max = ${kMax.toFixed(2)} eV.`);
    },
    (s) => {
      const vFrac = 0.6 + (s % 3) * 0.1;
      const gamma = r3(1 / Math.sqrt(1 - vFrac * vFrac));
      const tDil = r2(10 * gamma);
      return makeMath(`m18-num2-s${s}`, `A spacecraft clock ticks for 10.0 s at speed v = ${vFrac.toFixed(1)}c past Earth. Find the dilated time interval measured on Earth in s.`, 5, tDil, 0.2, "s", ["s", "sec"], ["gamma", "time dilation", "sqrt"], `gamma = ${gamma}, Delta t = 10 * ${gamma} = ${tDil.toFixed(2)} s.`);
    },
    (s) => {
      const voltKV = 20 + s * 2;
      const lamPm = r2(((H * C) / (E_CHG * voltKV * 1000)) * 1e12);
      return makeMath(`m18-num3-s${s}`, `Calculate the minimum X-ray cutoff wavelength (in pm) for an X-ray tube operating at ${voltKV} kV.`, 5, lamPm, 0.8, "pm", ["pm", "picometer"], ["hc/ev", "cutoff", "x-ray"], `lambda_min = hc / (eV) = ${lamPm.toFixed(2)} pm.`);
    },
  ],
  19: [
    (s) => {
      const nHigh = 3 + (s % 3);
      const lamNm = r1((1 / (RH * (0.25 - 1 / (nHigh * nHigh)))) * 1e9);
      return makeMath(`m19-num1-s${s}`, `Use the Rydberg formula (R_H = 1.097e7 m^-1) to compute the Balmer wavelength (in nm) emitted when a hydrogen electron drops from n = ${nHigh} to n = 2.`, 5, lamNm, 1.5, "nm", ["nm", "nanometer"], ["rydberg", "balmer", "1/4"], `1/lambda = R_H(1/4 - 1/${nHigh * nHigh}) -> ${lamNm} nm.`);
    },
    (s) => {
      const halfLives = 1 + (s % 4);
      const n0 = 800 + s * 40;
      const rem = r1(n0 / Math.pow(2, halfLives));
      return makeMath(`m19-num2-s${s}`, `A radioactive sample starts with ${n0} mg. How many mg remain undecayed after ${halfLives} complete half-lives?`, 5, rem, 0.5, "mg", ["mg", "milligram"], ["half-life", "1/2", "decay"], `N = ${n0} * (1/2)^${halfLives} = ${rem} mg.`);
    },
    (s) => {
      const dm = r3(0.015 + (s % 6) * 0.005);
      const qMev = r2(dm * 931.5);
      return makeMath(`m19-num3-s${s}`, `A nuclear reaction produces mass defect Delta m = ${dm.toFixed(3)} u. Calculate released energy Q in MeV (1 u = 931.5 MeV).`, 5, qMev, 0.3, "MeV", ["mev"], ["931.5", "mass defect", "energy"], `Q = ${dm.toFixed(3)} * 931.5 = ${qMev.toFixed(2)} MeV.`);
    },
  ],
  20: [
    (s) => {
      const alpha = r3(0.95 + (s % 5) * 0.008);
      const beta = r1(alpha / (1 - alpha));
      return makeMath(`m20-num1-s${s}`, `A BJT transistor has common-base current gain alpha = ${alpha.toFixed(3)}. Calculate its common-emitter gain beta.`, 5, beta, 0.5, "ratio", ["ratio", "beta", "gain"], ["alpha", "1 - alpha", "beta"], `beta = ${alpha.toFixed(3)} / (1 - ${alpha.toFixed(3)}) = ${beta}.`);
    },
    (s) => {
      const vRms = 10 + (s % 8) * 2;
      const vDc = r2((2 * Math.SQRT2 * vRms) / Math.PI);
      return makeMath(`m20-num2-s${s}`, `A transformer supplies V_rms = ${vRms} V AC to an ideal full-wave bridge rectifier. Calculate average DC output voltage in V.`, 5, vDc, 0.15, "V", ["v", "volt", "volts"], ["2 vm", "pi", "bridge"], `V_m = ${vRms} sqrt(2), V_dc = 2 V_m / pi = ${vDc.toFixed(2)} V.`);
    },
    (s) => {
      const ie = 10 + (s % 6) * 2;
      const ib = 0.2 + (s % 4) * 0.1;
      const ic = r2(ie - ib);
      return makeMath(`m20-num3-s${s}`, `A transistor carries emitter current I_E = ${ie} mA and base current I_B = ${ib.toFixed(1)} mA. Find collector current I_C in mA.`, 5, ic, 0.05, "mA", ["ma", "milliamp"], ["ie = ib + ic", "collector", "subtract"], `I_C = ${ie} - ${ib.toFixed(1)} = ${ic.toFixed(2)} mA.`);
    },
  ],
  21: [
    (s) => {
      const distMpc = 100 + s * 15;
      const vKmS = 70 * distMpc;
      return makeMath(`m21-num1-s${s}`, `A galaxy lies ${distMpc} Mpc away. Using Hubble constant H0 = 70 km s^-1 Mpc^-1, find its recession velocity in km/s.`, 5, vKmS, 20, "km/s", ["km/s", "kms"], ["hubble", "h0", "distance"], `v = 70 * ${distMpc} = ${vKmS} km/s.`);
    },
    (s) => {
      const mSolar = 5 + (s % 10) * 2;
      const rsKm = r2(2.95 * mSolar);
      return makeMath(`m21-num2-s${s}`, `Using R_s(Sun) = 2.95 km, calculate the Schwarzschild radius (in km) of a ${mSolar}-solar-mass black hole.`, 5, rsKm, 0.2, "km", ["km", "kilometer"], ["schwarzschild", "2gm/c^2", "mass"], `R_s = 2.95 * ${mSolar} = ${rsKm.toFixed(2)} km.`);
    },
    (s) => {
      const pArcsec = r2(0.05 + (s % 10) * 0.02);
      const dPc = r2(1 / pArcsec);
      return makeMath(`m21-num3-s${s}`, `A star exhibits annual parallax angle p = ${pArcsec.toFixed(2)} arcseconds. Calculate its distance in parsecs (pc).`, 5, dPc, 0.15, "pc", ["pc", "parsec", "parsecs"], ["parallax", "1/p", "parsec"], `d = 1 / ${pArcsec.toFixed(2)} = ${dPc.toFixed(2)} pc.`);
    },
  ],
};

// ---------------------------------------------------------------------------
// 4. True / False Pool (24 items across all 21 chapters)
// ---------------------------------------------------------------------------

export const TRUE_FALSE_BANK = [
  ["Dimensional analysis alone can reveal a missing dimensionless constant like 1/2.", false, "Dimensionless prefactors carry no M, L, T powers."],
  ["In uniform circular motion, velocity is constant.", false, "Direction rotates continuously even when speed is constant."],
  ["Pushing a lawn roller creates a larger normal reaction than pulling at the same angle.", true, "Downward push adds +F sin(theta) to normal force."],
  ["Two bodies of different masses share the exact same ideal banking angle on a curve.", true, "Mass cancels cleanly from tan(theta) = v^2 / (r g)."],
  ["Earth's gravity drops to zero aboard the International Space Station at 400 km altitude.", false, "Gravity is ~89% of sea-level strength; astronauts experience free fall."],
  ["Halving a capillary tube's radius doubles the liquid meniscus rise height.", true, "h = 2 T cos(theta) / (rho g r) varies inversely with r."],
  ["Doubling pendulum bob mass doubles its oscillation period.", false, "Mass cancels from T = 2 pi sqrt(L / g)."],
  ["A fixed string vibrating in its 3rd harmonic displays 4 nodes and 3 antinodes.", true, "Always n + 1 nodes and n antinodes."],
  ["Doubling Celsius temperature from 20 C to 40 C doubles ideal gas pressure at constant volume.", false, "Gas laws require absolute Kelvin temperature."],
  ["An adiabatic curve slopes steeper than an isothermal curve on a P-V diagram.", true, "Adiabatic slope is larger by factor gamma = C_p / C_v."],
  ["Inside a hollow charged conducting shell with zero interior charge, E equals zero.", true, "Gauss's law with Q_enc = 0 yields E = 0."],
  ["An ideal ammeter connects in parallel across a circuit branch.", false, "Ammeters have near-zero resistance and must connect in series."],
  ["A static magnetic field does zero mechanical work on a moving charged particle.", true, "Magnetic Lorentz force is always perpendicular to velocity."],
  ["Laminating a transformer core eliminates hysteresis loss.", false, "Laminations target eddy-current loss; soft steel reduces hysteresis."],
  ["Transformers operate efficiently when powered directly by steady DC batteries.", false, "Zero flux change rate induces zero secondary voltage."],
  ["Light's frequency stays unchanged when crossing from air into glass.", true, "Only speed and wavelength decrease by factor n."],
  ["Polarization proves that light is strictly a transverse wave.", true, "Longitudinal waves such as sound cannot be polarized."],
  ["Increasing light intensity above threshold frequency increases maximum photoelectron speed.", false, "Intensity increases current count; frequency controls K_max."],
  ["The Balmer series of hydrogen lies primarily inside the visible spectrum.", true, "Transitions ending at n = 2 emit visible lines (e.g., 656.3 nm red)."],
  ["After exactly 2 half-lives, a radioactive sample drops to 0% remaining.", false, "25% (1/4) remains after 2 half-lives."],
  ["An n-type silicon crystal holds a negative net electric charge.", false, "Fixed positive donor ions balance free electrons overall."],
  ["NAND and NOR are both universal digital logic gates.", true, "Each alone can construct any Boolean function."],
  ["A light-year is a unit of distance rather than time.", true, "Equals roughly 9.46 x 10^15 meters."],
  ["Hubble's law implies Earth sits at the geometric center of the universe.", false, "Uniformly expanding space looks identical from every galaxy."],
];

// ---------------------------------------------------------------------------
// 5. Broad Questions (Phase 1: 12 items, Phase 2: 12 items — 3 marks each)
// ---------------------------------------------------------------------------

export const BROAD_QUESTION_BANK = {
  1: [
    ["Derive why pulling a lawn roller lowers friction compared to pushing at the same angle.", ["normal force", "f sin", "friction"], "Compare N = mg + F sin(theta) vs N = mg - F sin(theta)."],
    ["Show how projectile flight time, maximum height, and range derive from component kinematics.", ["vx", "vy", "g"], "Decouple horizontal uniform drift from vertical gravity."],
    ["Explain the derivation of the ideal road banking angle tan(theta) = v^2 / (r g).", ["n sin", "n cos", "centripetal"], "Divide horizontal centripetal force by vertical equilibrium."],
    ["Derive the center-of-mass rule for pumping water out of a uniform cylindrical well.", ["center of mass", "h/2", "efficiency"], "Average lift distance equals depth of column midpoint."],
    ["Contrast how gravitational acceleration g varies with altitude h versus depth d inside Earth.", ["inverse-square", "linear", "center"], "External drops twice as fast per km as internal."],
    ["Explain Bernoulli's energy balance along a horizontal Venturi constriction.", ["continuity", "pressure", "kinetic"], "Higher throat velocity lowers static pressure column."],
    ["Show why Simple Harmonic Motion satisfies a = -omega^2 x and sketch K vs U energy swap.", ["restoring", "kinetic", "potential"], "Total energy E = 1/2 k A^2 stays constant."],
    ["Explain how opposing progressive waves superpose into stationary nodes and antinodes.", ["superposition", "node", "antinode"], "Node spacing equals lambda / 2."],
    ["Describe the molecular origin of gas pressure and explain why v_rms scales with sqrt(T/M).", ["collision", "kelvin", "rms"], "Elastic wall momentum transfers integrate to P."],
    ["Explain dew point, saturated vapor pressure, and why relative humidity drops as air warms.", ["saturation", "dew point", "condensation"], "Warm air holds exponentially more water vapor."],
    ["Compare elastic and inelastic collisions regarding momentum and kinetic energy conservation.", ["momentum", "kinetic energy", "heat"], "Momentum always conserves in isolated hits."],
    ["Apply dimensional analysis to check validity and limits of T = 2 pi sqrt(L / g).", ["dimension", "sqrt", "constant"], "Dimensionless 2 pi cannot be verified by M, L, T alone."],
  ],
  2: [
    ["Derive Carnot efficiency eta = 1 - T_C / T_H and explain why 100% engine efficiency is impossible.", ["carnot", "kelvin", "second law"], "Waste heat rejection to T_C > 0 K is mandatory."],
    ["Explain adiabatic cooling in terms of the First Law Q = Delta U + W.", ["q = 0", "work", "internal energy"], "Expansion work drains internal energy directly."],
    ["Apply Gauss's law to prove E = 0 inside a hollow charged conducting shell.", ["flux", "enclosed charge", "faraday"], "All net charge sits on the outer boundary."],
    ["Compare dielectric slab insertion in a capacitor with battery connected versus disconnected.", ["voltage", "charge", "k"], "Connected raises Q & U; disconnected drops V & U."],
    ["Show how a single galvanometer converts into both an ammeter (shunt) and voltmeter (multiplier).", ["parallel", "series", "ig"], "Protect delicate coil while adjusting range."],
    ["Explain why balanced Wheatstone bridges and potentiometers eliminate meter loading error.", ["null", "zero current", "emf"], "Measure open-circuit EMF without disturbing circuit."],
    ["Prove why a static magnetic field curves moving charges without doing mechanical work.", ["perpendicular", "lorentz", "cyclotron"], "F . dr = 0 keeps speed constant."],
    ["Explain eddy currents and distinguish lamination vs soft silicon steel in transformer cores.", ["eddy", "lamination", "hysteresis"], "Each design targets a separate AC loss mode."],
    ["Show how stepping grid transmission voltage up 10x cuts cable heating losses by 100x.", ["i^2 r", "v^2", "transformer"], "Current drops 10x for constant power P = V I."],
    ["Contrast prism dispersion with diffraction grating dispersion for white light.", ["violet", "red", "wavelength"], "Prism bends violet most; grating spreads red farthest."],
    ["Derive Einstein's photoelectric equation from photon energy and explain stopping potential.", ["photon", "work function", "frequency"], "One-to-one energy transfer gives K_max = hf - phi_0."],
    ["Explain stellar fate across low-, medium-, and high-mass stars including the Chandrasekhar limit.", ["white dwarf", "neutron star", "black hole"], "Initial mass decides degeneracy vs collapse."],
  ],
};

// ---------------------------------------------------------------------------
// 6. Scenario-Type Questions (12 rich multi-concept real-world scenarios — 5 marks)
// ---------------------------------------------------------------------------

export const SCENARIO_BANK = [
  ["Highway Safety Design", "Engineers design an icy mountain ramp curving at radius 80 m for vehicles moving at 22 m/s without sliding.", "Recommend the banked angle, draw which force components supply centripetal acceleration and vertical support, and state what happens if drivers slow below design speed.", ["tan", "n sin", "n cos", "27", "inward"]],
  ["High-Voltage Power Grid", "A power station ships 100 kW over a 2 Ohm rural cable, first at 1 kV and later upgraded to 10 kV via transformers.", "Compare line losses at both voltages, explain why DC cannot use simple transformers, and identify two core losses minimized inside the substation transformer.", ["100", "200", "eddy", "hysteresis", "lamination"]],
  ["Underwater Fiber Link", "An undersea cable guides 1550 nm infrared laser pulses inside a silica core (n=1.48) wrapped in cladding (n=1.45).", "Explain why total internal reflection holds pulses inside the bent cable, state what changes (speed/wavelength vs frequency) entering glass, and identify the critical-angle requirement.", ["critical angle", "total internal", "frequency", "wavelength", "cladding"]],
  ["Solar Photovoltaic Roof", "Bright red light hits a silicon rooftop cell while dim UV light hits a clean sodium lab plate.", "Use photon energy quantization and band gap/work function to predict electron release in both cases, and explain how increasing brightness affects current vs max kinetic energy.", ["photon", "work function", "threshold", "intensity", "frequency"]],
  ["GPS Atomic Clocks", "Orbiting GPS satellites race at ~3.9 km/s in weaker gravity 20,200 km above Earth.", "Explain the competing special-relativistic and general-relativistic clock shifts and why ignoring a 38-microsecond daily drift destroys kilometer-scale navigation.", ["time dilation", "relativity", "microsecond", "drift", "gamma"]],
  ["Hospital MRI Scanner", "A 3.0 T superconducting solenoid images soft brain tissue inside a quiet patient bore.", "Explain how turn density n and current determine uniform interior field B = mu0 n I, why a superconducting loop sustains current without I^2 R heat, and how Hall sensors verify field uniformity.", ["solenoid", "mu0", "hall", "uniform", "current"]],
  ["Concert Hall Acoustics", "Two guitarists tune strings near 440 Hz while a third plays across a closed-end organ tube.", "Explain how beat frequency guides exact string tuning, contrast standing-wave nodes/antinodes with progressive waves, and state which harmonics the closed pipe supports.", ["beat", "node", "antinode", "odd", "standing"]],
  ["Alpine Weather Station", "A climber carries a pendulum clock and sealed gas cylinder from sea level to 4,000 m altitude where air cools below dew point.", "Predict how the clock period shifts, how cylinder pressure changes in Kelvin, and why condensation fog forms instantly upon hitting the dew point.", ["period", "gravity", "kelvin", "dew point", "humidity"]],
  ["Phone Charger Power Brick", "A compact laptop/phone adapter converts 220 V 50 Hz wall AC into smooth 5 V DC.", "Trace the step-down transformer, 4-diode bridge rectifier (output ripple 100 Hz), and smoothing capacitor roles cleanly from input plug to USB port.", ["step-down", "bridge", "100 hz", "capacitor", "pulsating"]],
  ["Archaeology & Reactor Safety", "A museum dates a wooden relic holding 25% of fresh C-14 while a coastal nuclear station regulates U-235 output.", "Calculate the relic's approximate age (T_1/2 = 5730 yr) and distinguish how a reactor's moderator and control rods cooperate to hold steady critical power.", ["11460", "half-life", "moderator", "control rod", "neutron"]],
  ["Deep-Space Observatory", "Astronomers measure hydrogen Balmer-alpha shifted from 656.3 nm to 687 nm in a galaxy and notice outer stars orbiting unexpectedly fast.", "Interpret the redshift via Hubble's expanding-space model, explain why flat rotation curves demand dark matter, and cite one additional Big Bang pillar (CMB).", ["redshift", "hubble", "dark matter", "cmb", "expansion"]],
  ["Glare-Free LCD Optics", "Drivers wear polarized sunglasses over wet roads while reading LCD dashboard maps cleanly.", "Explain how horizontal reflection near Brewster's angle creates glare, why vertical polaroids cut it via Malus's law, and why crossed polarizers prove light is transverse.", ["brewster", "malus", "transverse", "crossed", "glare"]],
];

// ---------------------------------------------------------------------------
// 7. Helper to build 10 Short Questions tailored to a specific Sub-Module
// ---------------------------------------------------------------------------

export function buildShortQuestionsForSubModule(mod, sub, setNumber) {
  const [code, , title, kw1, kw2, kw3] = sub;
  const templates = [
    [`(${code}) Define the central concept of ${title} and state its primary physical significance.`, [kw1, kw2], `Include ${kw1} and ${kw2}.`],
    [`(${code}) State the main governing law or formula used in ${title} and name every variable.`, [kw1, kw3], `Name key relation involving ${kw1}.`],
    [`(${code}) Identify the SI unit(s) or dimensionless nature of the primary quantities in ${title}.`, [kw1, kw2], `Provide exact SI units.`],
    [`(${code}) Give one authentic real-life scientific or engineering application of ${title}.`, [kw1, kw3], `Connect clearly to real equipment or nature.`],
    [`(${code}) Explain one common mistake learners make when solving problems in ${title}.`, [kw2, kw3], `State the misconception and correction.`],
    [`(${code}) Describe how changing the key input parameter in ${title} affects the output physically.`, [kw1, kw2], `Explain scaling or proportional trend.`],
    [`(${code}) State the key physical assumption or validity condition required in ${title}.`, [kw2, kw3], `Mention the boundary condition.`],
    [`(${code}) Contrast two closely related ideas or regimes inside ${title}.`, [kw1, kw2], `Compare clearly in plain English.`],
    [`(${code}) Show briefly how energy, force, wave, or field reasoning underpins ${title}.`, [kw1, kw3], `Tie back to fundamental conservation.`],
    [`(${code}) Write a two-sentence summary explaining why ${title} matters in Phase ${mod.phase} (${mod.title}).`, [kw1, kw2], `Connect ${code} to ${mod.title}.`],
    [`(${code}) When inspecting an experiment on ${title}, what measured sign or trend confirms theory?`, [kw1, kw3], `Describe the observable lab confirmation.`],
    [`(${code}) Outline the first two steps to set up a numerical calculation in ${title}.`, [kw2, kw3], `List given quantities, SI units, and formula.`],
  ];

  // Deterministic rotation + slight set variant phrasing so every set 1..20 is distinct!
  const offset = (setNumber - 1) % templates.length;
  const picked = [];
  for (let i = 0; i < 10; i += 1) {
    const [basePrompt, kws, note] = templates[(offset + i) % templates.length];
    picked.push({
      id: `sm-${code.replace(".", "_")}-s${setNumber}-q${i + 1}`,
      kind: "short_question",
      type: "short_question",
      prompt: `${basePrompt} [Variant ${setNumber}]`,
      marks: 2,
      min_words: 6,
      expected_keywords: kws,
      rubric: [
        { label: `Core term (${kws[0]})`, keywords: [kws[0].toLowerCase()], marks: 1 },
        { label: `Supporting concept (${kws[1]})`, keywords: [kws[1].toLowerCase()], marks: 1 },
      ],
      explanation: `Strong answer explains ${kw1}, ${kw2}, and ${kw3} cleanly. ${note}`,
      input_hint: `Concise 1-2 sentence explanation (2 marks).`,
    });
  }
  return picked;
}
