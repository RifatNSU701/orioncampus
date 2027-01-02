import type { ComponentType } from "react";
import {
  BoatRiverSim,
  CircularMotionSim,
  DimensionalBalanceSim,
  DotCrossProductSim,
  ErrorPropagationSim,
  FreeFallStrobeSim,
  LawnRollerSim,
  MotionGraphsSim,
  OrdersOfMagnitudeSim,
  ProjectileLabSim,
  ScrewGaugeSim,
  VectorAnatomySim,
  VectorFieldsSim,
  VernierCaliperSim,
} from "@/components/physics-sims/Phase1Mod1To3Sims";
import {
  AngularMomentumSim,
  BankedCurveSim,
  CollisionTrackSim,
  EnergyTrackSim,
  EscapeVelocitySim,
  GravityProfileSim,
  ImpulseCushionSim,
  InclinedPlaneSim,
  KeplerOrbitSim,
  PotentialWellSim,
  RocketRecoilSim,
  SatelliteOrbitSim,
  SpringWorkSim,
  StoppingDistanceSim,
  WellPumpSim,
} from "@/components/physics-sims/Phase1Mod4To6Sims";
import {
  BeatsResonanceSim,
  CapillaryRiseSim,
  DecibelMeterSim,
  DegreesFreePathSim,
  DewPointHumiditySim,
  ElasticModuliSim,
  IdealGasLawsSim,
  OrganPipesSim,
  PendulumClockSim,
  ProgressiveWaveSim,
  RmsSpeedChamberSim,
  SeriesParallelSpringSim,
  ShmEnergySim,
  ShmPhasorSim,
  ShmRestoringSim,
  StandingWaveSim,
  StressStrainSim,
  TerminalVelocitySim,
  VenturiPipeSim,
} from "@/components/physics-sims/Phase1Mod7To10Sims";
import {
  CapacitorNetworkSim,
  CarnotCycleSim,
  CoulombsLawSim,
  CpCvPistonSim,
  CurrentDividerSim,
  DielectricCapacitorSim,
  ElectronDriftSim,
  EquipotentialSim,
  FourProcessesSim,
  GaussDipoleSim,
  MaxPowerTransferSim,
  MeterConversionSim,
  RefrigeratorCopSim,
  ThermalEquilibriumSim,
  WheatstoneBalanceSim,
} from "@/components/physics-sims/Phase2Mod11To13Sims";
import {
  AcGeneratorSim,
  BiotSavartLabSim,
  CompoundMicroscopeSim,
  EarthMagnetismDomainsSim,
  EddyCurrentInductanceSim,
  FaradayLenzSim,
  HallEffectSim,
  LorentzCyclotronSim,
  PrismDispersionSim,
  RlcResonanceSim,
  SnellTirFiberSim,
  TelescopeSim,
  ThinLensRaySim,
  TransformerGridSim,
  WireForceTorqueSim,
} from "@/components/physics-sims/Phase2Mod14To16Sims";
import {
  ComptonScatteringSim,
  DeBroglieUncertaintySim,
  DiffractionGratingSim,
  EmWaveHuygensSim,
  HydrogenSpectrumSim,
  LengthContractionEnergySim,
  LightClockDilationSim,
  MichelsonMorleySim,
  NuclearFissionSim,
  NuclearFusionSim,
  PhotoelectricEffectSim,
  PolarizationBrewsterSim,
  RadioactiveDecaySim,
  RutherfordBohrSim,
  YoungDoubleSlitSim,
} from "@/components/physics-sims/Phase2Mod17To19Sims";
import {
  BlackHoleHorizonSim,
  BridgeRectifierSim,
  CosmicTimelineDarkMatterSim,
  EnergyBandsDopingSim,
  HubbleRedshiftSim,
  LogicGatesBaseSim,
  NpnTransistorSim,
  PnJunctionIvSim,
  StellarEvolutionSim,
  StellarParallaxSim,
} from "@/components/physics-sims/Phase2Mod20To21Sims";

export interface SubModuleSimulationEntry {
  id: string;
  title: string;
  Component: ComponentType;
}

const SUB_MODULE_SIM_MAP: Record<string, SubModuleSimulationEntry[]> = {
  "1.1": [
    {
      id: "sim-1-1-orders-of-magnitude",
      title: "Orders of Magnitude & Physics Scale Explorer",
      Component: OrdersOfMagnitudeSim,
    },
  ],
  "1.2": [
    {
      id: "sim-1-2-dimensional-balance",
      title: "SI Units & Dimensional Balance Lab",
      Component: DimensionalBalanceSim,
    },
  ],
  "1.3": [
    {
      id: "sim-1-3-vernier-caliper",
      title: "Vernier Caliper Precision Simulator",
      Component: VernierCaliperSim,
    },
    {
      id: "sim-1-3-screw-gauge",
      title: "Micrometer Screw Gauge Simulator",
      Component: ScrewGaugeSim,
    },
  ],
  "1.4": [
    {
      id: "sim-1-4-error-propagation",
      title: "Accuracy, Precision & Error Propagation Simulator",
      Component: ErrorPropagationSim,
    },
  ],
  "2.1": [
    {
      id: "sim-2-1-vector-anatomy",
      title: "Vector Anatomy & Types Interactive Canvas",
      Component: VectorAnatomySim,
    },
  ],
  "2.2": [
    {
      id: "sim-2-2-boat-river",
      title: "Parallelogram Law & Boat-River Crossing",
      Component: BoatRiverSim,
    },
    {
      id: "sim-2-2-lawn-roller",
      title: "Lawn Roller: Pushing vs. Pulling Force Resolution",
      Component: LawnRollerSim,
    },
  ],
  "2.3": [
    {
      id: "sim-2-3-dot-cross-product",
      title: "Dot Product & Cross Product Geometric Lab",
      Component: DotCrossProductSim,
    },
  ],
  "2.4": [
    {
      id: "sim-2-4-vector-fields",
      title: "Vector Field Explorer (Gradient, Divergence & Curl)",
      Component: VectorFieldsSim,
    },
  ],
  "3.1": [
    {
      id: "sim-3-1-motion-graphs",
      title: "Synchronized x-t, v-t & a-t Motion Graphs",
      Component: MotionGraphsSim,
    },
  ],
  "3.2": [
    {
      id: "sim-3-2-free-fall-strobe",
      title: "Uniform Acceleration & Free-Fall Strobe Tower",
      Component: FreeFallStrobeSim,
    },
  ],
  "3.3": [
    {
      id: "sim-3-3-projectile-lab",
      title: "Projectile Motion & Complementary Angles Lab",
      Component: ProjectileLabSim,
    },
  ],
  "3.4": [
    {
      id: "sim-3-4-circular-motion",
      title: "Uniform Circular Motion & Centripetal Acceleration",
      Component: CircularMotionSim,
    },
  ],
  "4.1": [
    {
      id: "sim-4-1-impulse-cushion",
      title: "Newton's Laws & Impulse-Momentum Cushion Lab",
      Component: ImpulseCushionSim,
    },
  ],
  "4.2": [
    {
      id: "sim-4-2-collision-track",
      title: "1D Elastic vs. Inelastic Collision Track",
      Component: CollisionTrackSim,
    },
    {
      id: "sim-4-2-rocket-recoil",
      title: "Recoil & Rocket Thrust Momentum Simulator",
      Component: RocketRecoilSim,
    },
  ],
  "4.3": [
    {
      id: "sim-4-3-inclined-plane",
      title: "Inclined Plane Friction Lab",
      Component: InclinedPlaneSim,
    },
    {
      id: "sim-4-3-banked-curve",
      title: "Banked Road Curve Dynamics",
      Component: BankedCurveSim,
    },
  ],
  "4.4": [
    {
      id: "sim-4-4-angular-momentum",
      title: "Moment of Inertia, Torque & Angular Momentum Conservation",
      Component: AngularMomentumSim,
    },
  ],
  "5.1": [
    {
      id: "sim-5-1-spring-work",
      title: "Constant vs. Variable Spring Force Work Lab",
      Component: SpringWorkSim,
    },
  ],
  "5.2": [
    {
      id: "sim-5-2-stopping-distance",
      title: "Work-Energy Theorem & Stopping Distance Lab",
      Component: StoppingDistanceSim,
    },
  ],
  "5.3": [
    {
      id: "sim-5-3-energy-track",
      title: "Mechanical Energy Conservation Track (Frictionless vs. Damped)",
      Component: EnergyTrackSim,
    },
  ],
  "5.4": [
    {
      id: "sim-5-4-well-pump",
      title: "Well Water Pump & Efficiency Simulator",
      Component: WellPumpSim,
    },
  ],
  "6.1": [
    {
      id: "sim-6-1-kepler-orbit",
      title: "Kepler's Elliptical Orbit & Equal-Areas Law",
      Component: KeplerOrbitSim,
    },
  ],
  "6.2": [
    {
      id: "sim-6-2-gravity-profile",
      title: "Variation of Gravity g (Core to Deep Space)",
      Component: GravityProfileSim,
    },
  ],
  "6.3": [
    {
      id: "sim-6-3-potential-well",
      title: "Gravitational Field Intensity & Potential Well",
      Component: PotentialWellSim,
    },
  ],
  "6.4": [
    {
      id: "sim-6-4-escape-velocity",
      title: "Newton's Orbital Cannon & Escape Velocity",
      Component: EscapeVelocitySim,
    },
    {
      id: "sim-6-4-satellite-orbit",
      title: "Geostationary vs. Low Earth Orbit Satellite",
      Component: SatelliteOrbitSim,
    },
  ],
  "7.1": [
    {
      id: "sim-7-1-stress-strain",
      title: "Hooke's Law & Stress-Strain Tensile Curve Lab",
      Component: StressStrainSim,
    },
  ],
  "7.2": [
    {
      id: "sim-7-2-elastic-moduli",
      title: "Elastic Moduli (Young's, Bulk, Rigidity) & Poisson's Ratio",
      Component: ElasticModuliSim,
    },
  ],
  "7.3": [
    {
      id: "sim-7-3-capillary-rise",
      title: "Surface Tension, Contact Angle & Capillary Rise",
      Component: CapillaryRiseSim,
    },
  ],
  "7.4": [
    {
      id: "sim-7-4-terminal-velocity",
      title: "Stokes' Law & Terminal Velocity Column",
      Component: TerminalVelocitySim,
    },
    {
      id: "sim-7-4-venturi-pipe",
      title: "Bernoulli's Venturi Pipe Flow",
      Component: VenturiPipeSim,
    },
  ],
  "8.1": [
    {
      id: "sim-8-1-shm-restoring",
      title: "Simple Harmonic Motion & Restoring Force",
      Component: ShmRestoringSim,
    },
  ],
  "8.2": [
    {
      id: "sim-8-2-shm-phasor",
      title: "SHM Reference Circle & Synchronized x(t), v(t), a(t) Traces",
      Component: ShmPhasorSim,
    },
  ],
  "8.3": [
    {
      id: "sim-8-3-shm-energy",
      title: "Energy Exchange in Simple Harmonic Motion",
      Component: ShmEnergySim,
    },
  ],
  "8.4": [
    {
      id: "sim-8-4-pendulum-clock",
      title: "Simple Pendulum & Altitude/Mine Clock Shift",
      Component: PendulumClockSim,
    },
    {
      id: "sim-8-4-series-parallel-spring",
      title: "Series vs. Parallel Spring-Mass Oscillator",
      Component: SeriesParallelSpringSim,
    },
  ],
  "9.1": [
    {
      id: "sim-9-1-progressive-wave",
      title: "Transverse vs. Longitudinal Progressive Wave",
      Component: ProgressiveWaveSim,
    },
  ],
  "9.2": [
    {
      id: "sim-9-2-standing-wave",
      title: "Superposition & Standing Wave Harmonics",
      Component: StandingWaveSim,
    },
  ],
  "9.3": [
    {
      id: "sim-9-3-beats-resonance",
      title: "Acoustic Beats & Driven Resonance Lab",
      Component: BeatsResonanceSim,
    },
  ],
  "9.4": [
    {
      id: "sim-9-4-organ-pipes",
      title: "Vibrating Strings & Open/Closed Organ Pipes",
      Component: OrganPipesSim,
    },
    {
      id: "sim-9-4-decibel-meter",
      title: "Sound Intensity & Decibel (beta) Distance Meter",
      Component: DecibelMeterSim,
    },
  ],
  "10.1": [
    {
      id: "sim-10-1-ideal-gas-laws",
      title: "Ideal Gas Laws Piston (Boyle, Charles & Pressure Law)",
      Component: IdealGasLawsSim,
    },
  ],
  "10.2": [
    {
      id: "sim-10-2-rms-speed-chamber",
      title: "Kinetic Molecular Theory & RMS Speed Chamber",
      Component: RmsSpeedChamberSim,
    },
  ],
  "10.3": [
    {
      id: "sim-10-3-degrees-free-path",
      title: "Degrees of Freedom & Mean Free Path Lab",
      Component: DegreesFreePathSim,
    },
  ],
  "10.4": [
    {
      id: "sim-10-4-dew-point-humidity",
      title: "Dew Point, Vapor Pressure & Relative Humidity Lab",
      Component: DewPointHumiditySim,
    },
  ],
  "11.1": [
    {
      id: "sim-11-1-thermal-equilibrium",
      title: "Thermal Equilibrium & Temperature Scale Sync",
      Component: ThermalEquilibriumSim,
    },
  ],
  "11.2": [
    {
      id: "sim-11-2-cp-cv-piston",
      title: "First Law of Thermodynamics & Cp - Cv = R Piston",
      Component: CpCvPistonSim,
    },
  ],
  "11.3": [
    {
      id: "sim-11-3-four-processes",
      title: "Four Thermodynamic Processes on a P-V Diagram",
      Component: FourProcessesSim,
    },
  ],
  "11.4": [
    {
      id: "sim-11-4-carnot-cycle",
      title: "Carnot Heat Engine & P-V Cycle Simulator",
      Component: CarnotCycleSim,
    },
    {
      id: "sim-11-4-refrigerator-cop",
      title: "Refrigerator COP & Entropy Flow Diagram",
      Component: RefrigeratorCopSim,
    },
  ],
  "12.1": [
    {
      id: "sim-12-1-coulombs-law",
      title: "Coulomb's Law & Electrostatic Force Lab",
      Component: CoulombsLawSim,
    },
  ],
  "12.2": [
    {
      id: "sim-12-2-gauss-dipole",
      title: "Electric Field Lines, Dipole & Gauss's Law",
      Component: GaussDipoleSim,
    },
  ],
  "12.3": [
    {
      id: "sim-12-3-equipotential",
      title: "Equipotential Surfaces & Electron-Volt Accelerator",
      Component: EquipotentialSim,
    },
  ],
  "12.4": [
    {
      id: "sim-12-4-dielectric-capacitor",
      title: "Parallel-Plate Capacitor & Dielectric Slab Lab",
      Component: DielectricCapacitorSim,
    },
    {
      id: "sim-12-4-capacitor-network",
      title: "Series vs. Parallel Capacitor Network",
      Component: CapacitorNetworkSim,
    },
  ],
  "13.1": [
    {
      id: "sim-13-1-electron-drift",
      title: "Electron Drift Velocity & Thermal Resistance",
      Component: ElectronDriftSim,
    },
  ],
  "13.2": [
    {
      id: "sim-13-2-current-divider",
      title: "Series & Parallel Resistor Current Divider",
      Component: CurrentDividerSim,
    },
    {
      id: "sim-13-2-meter-conversion",
      title: "Galvanometer to Ammeter (Shunt) & Voltmeter Conversion",
      Component: MeterConversionSim,
    },
  ],
  "13.3": [
    {
      id: "sim-13-3-max-power-transfer",
      title: "EMF, Internal Resistance & Maximum Power Transfer",
      Component: MaxPowerTransferSim,
    },
  ],
  "13.4": [
    {
      id: "sim-13-4-wheatstone-balance",
      title: "Kirchhoff's Laws & Wheatstone Bridge Null Balance",
      Component: WheatstoneBalanceSim,
    },
  ],
  "14.1": [
    {
      id: "sim-14-1-lorentz-cyclotron",
      title: "Lorentz Force & Cyclotron Circular Motion",
      Component: LorentzCyclotronSim,
    },
    {
      id: "sim-14-1-hall-effect",
      title: "Hall Effect Transverse Charge Separation",
      Component: HallEffectSim,
    },
  ],
  "14.2": [
    {
      id: "sim-14-2-biot-savart-lab",
      title: "Biot-Savart Wire & Solenoid Magnetic Field Lab",
      Component: BiotSavartLabSim,
    },
  ],
  "14.3": [
    {
      id: "sim-14-3-wire-force-torque",
      title: "Parallel Current-Carrying Wires & Galvanometer Loop Torque",
      Component: WireForceTorqueSim,
    },
  ],
  "14.4": [
    {
      id: "sim-14-4-earth-magnetism-domains",
      title: "Terrestrial Magnetism (Dip Angle delta) & Magnetic Domains",
      Component: EarthMagnetismDomainsSim,
    },
  ],
  "15.1": [
    {
      id: "sim-15-1-faraday-lenz",
      title: "Faraday's Law & Lenz's Law Moving Magnet Coil",
      Component: FaradayLenzSim,
    },
  ],
  "15.2": [
    {
      id: "sim-15-2-eddy-current-inductance",
      title: "Self-Inductance & Eddy-Current Braking Lab",
      Component: EddyCurrentInductanceSim,
    },
  ],
  "15.3": [
    {
      id: "sim-15-3-ac-generator",
      title: "Rotating Coil AC Generator",
      Component: AcGeneratorSim,
    },
    {
      id: "sim-15-3-transformer-grid",
      title: "Step-Up / Step-Down Transformer & Grid Loss",
      Component: TransformerGridSim,
    },
  ],
  "15.4": [
    {
      id: "sim-15-4-rlc-resonance",
      title: "AC RMS Values & Series RLC Resonance Lab",
      Component: RlcResonanceSim,
    },
  ],
  "16.1": [
    {
      id: "sim-16-1-snell-tir-fiber",
      title: "Snell's Law, Total Internal Reflection & Optical Fiber",
      Component: SnellTirFiberSim,
    },
  ],
  "16.2": [
    {
      id: "sim-16-2-prism-dispersion",
      title: "Prism Minimum Deviation & White-Light Dispersion",
      Component: PrismDispersionSim,
    },
  ],
  "16.3": [
    {
      id: "sim-16-3-thin-lens-ray",
      title: "Thin Convex & Concave Lens Interactive Ray Tracer",
      Component: ThinLensRaySim,
    },
  ],
  "16.4": [
    {
      id: "sim-16-4-compound-microscope",
      title: "Compound Microscope Two-Lens Ray Path",
      Component: CompoundMicroscopeSim,
    },
    {
      id: "sim-16-4-telescope",
      title: "Astronomical Telescope Angular Magnification",
      Component: TelescopeSim,
    },
  ],
  "17.1": [
    {
      id: "sim-17-1-em-wave-huygens",
      title: "Electromagnetic Wave & Huygens' Wavefront Construction",
      Component: EmWaveHuygensSim,
    },
  ],
  "17.2": [
    {
      id: "sim-17-2-young-double-slit",
      title: "Young's Double-Slit Interference Lab",
      Component: YoungDoubleSlitSim,
    },
  ],
  "17.3": [
    {
      id: "sim-17-3-diffraction-grating",
      title: "Single-Slit Diffraction & Diffraction Grating Orders",
      Component: DiffractionGratingSim,
    },
  ],
  "17.4": [
    {
      id: "sim-17-4-polarization-brewster",
      title: "Polarization, Malus's Law & Brewster's Angle",
      Component: PolarizationBrewsterSim,
    },
  ],
  "18.1": [
    {
      id: "sim-18-1-michelson-morley",
      title: "Michelson-Morley Interferometer & Invariant Speed of Light",
      Component: MichelsonMorleySim,
    },
  ],
  "18.2": [
    {
      id: "sim-18-2-light-clock-dilation",
      title: "Relativistic Light-Clock Time Dilation",
      Component: LightClockDilationSim,
    },
    {
      id: "sim-18-2-length-contraction-energy",
      title: "Length Contraction & Mass-Energy Equivalence (E = mc^2)",
      Component: LengthContractionEnergySim,
    },
  ],
  "18.3": [
    {
      id: "sim-18-3-photoelectric-effect",
      title: "Photoelectric Effect & Stopping Potential Chamber",
      Component: PhotoelectricEffectSim,
    },
  ],
  "18.4": [
    {
      id: "sim-18-4-compton-scattering",
      title: "Compton X-Ray Photon Scattering",
      Component: ComptonScatteringSim,
    },
    {
      id: "sim-18-4-de-broglie-uncertainty",
      title: "de Broglie Matter Wave & Heisenberg Uncertainty",
      Component: DeBroglieUncertaintySim,
    },
  ],
  "19.1": [
    {
      id: "sim-19-1-rutherford-bohr",
      title: "Rutherford Gold-Foil Scattering & Bohr Quantized Atom",
      Component: RutherfordBohrSim,
    },
  ],
  "19.2": [
    {
      id: "sim-19-2-hydrogen-spectrum",
      title: "Hydrogen Emission Spectrum Explorer",
      Component: HydrogenSpectrumSim,
    },
  ],
  "19.3": [
    {
      id: "sim-19-3-radioactive-decay",
      title: "Radioactive Decay Grid & Half-Life Curve",
      Component: RadioactiveDecaySim,
    },
  ],
  "19.4": [
    {
      id: "sim-19-4-nuclear-fission",
      title: "Nuclear Fission Chain Reaction & Control Rods",
      Component: NuclearFissionSim,
    },
    {
      id: "sim-19-4-nuclear-fusion",
      title: "Nuclear Fusion Mass Defect & Energy Release",
      Component: NuclearFusionSim,
    },
  ],
  "20.1": [
    {
      id: "sim-20-1-energy-bands-doping",
      title: "Energy Bands & p-type / n-type Semiconductor Doping",
      Component: EnergyBandsDopingSim,
    },
  ],
  "20.2": [
    {
      id: "sim-20-2-pn-junction-iv",
      title: "p-n Junction Depletion Layer & I-V Characteristic",
      Component: PnJunctionIvSim,
    },
    {
      id: "sim-20-2-bridge-rectifier",
      title: "Half-Wave vs. Full-Wave Bridge Rectifier",
      Component: BridgeRectifierSim,
    },
  ],
  "20.3": [
    {
      id: "sim-20-3-npn-transistor",
      title: "NPN Transistor Switch & Common-Emitter Amplifier",
      Component: NpnTransistorSim,
    },
  ],
  "20.4": [
    {
      id: "sim-20-4-logic-gates-base",
      title: "Digital Logic Gates & Binary/Decimal/Hex Lab",
      Component: LogicGatesBaseSim,
    },
  ],
  "21.1": [
    {
      id: "sim-21-1-stellar-parallax",
      title: "Stellar Parallax & Astronomical Distance Scales (AU, ly, pc)",
      Component: StellarParallaxSim,
    },
  ],
  "21.2": [
    {
      id: "sim-21-2-stellar-evolution",
      title: "Stellar Evolution Lifecycle by Mass",
      Component: StellarEvolutionSim,
    },
    {
      id: "sim-21-2-black-hole-horizon",
      title: "Black Hole Event Horizon & Gravitational Light Bending",
      Component: BlackHoleHorizonSim,
    },
  ],
  "21.3": [
    {
      id: "sim-21-3-hubble-redshift",
      title: "Hubble Expansion & Cosmological Redshift",
      Component: HubbleRedshiftSim,
    },
  ],
  "21.4": [
    {
      id: "sim-21-4-cosmic-timeline-dark-matter",
      title: "Big Bang Cosmic Timeline & Dark Matter Rotation Curve",
      Component: CosmicTimelineDarkMatterSim,
    },
  ],
};

export function getSubModuleSimulations(
  code: string
): SubModuleSimulationEntry[] {
  return SUB_MODULE_SIM_MAP[code.trim()] ?? [];
}
