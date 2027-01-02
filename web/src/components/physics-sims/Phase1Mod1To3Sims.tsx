"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const G_EARTH = 9.81;

// ---------------------------------------------------------------------------
// 1.1: Orders of Magnitude & Physics Scale Explorer
// ---------------------------------------------------------------------------

const SCALE_BENCHMARKS = [
  { exp: -15, label: "Proton Radius", regime: "Nuclear / Strong Force", note: "Quarks and gluons inside atomic nuclei obey quantum chromodynamics." },
  { exp: -10, label: "Hydrogen Atom", regime: "Quantum Mechanics", note: "Electron orbitals occupy quantized probability shells around the nucleus." },
  { exp: -7, label: "Virus / UV Wavelength", regime: "Molecular / Nanoscale", note: "Thermal motion and intermolecular bonds dominate behavior." },
  { exp: -5, label: "Human Cell", regime: "Microscopic / Fluid Drag", note: "Viscous forces overwhelm inertia at low Reynolds numbers." },
  { exp: -2, label: "Centimeter / Raindrop", regime: "Classical Mechanics", note: "Surface tension and gravity balance predict everyday shapes." },
  { exp: 0, label: "Human Scale (1 m)", regime: "Classical Mechanics", note: "Newton's laws describe macroscopic speeds far below c." },
  { exp: 4, label: "Mountain / Stratosphere", regime: "Continuum / Geophysical", note: "Atmospheric pressure gradients and buoyancy shape weather." },
  { exp: 7, label: "Planet Earth", regime: "Newtonian Gravitation", note: "Inverse-square gravity governs satellites and tides." },
  { exp: 11, label: "Earth-Sun Orbit (1 AU)", regime: "Orbital / Solar System", note: "Kepler's laws and general relativity track planetary motion." },
  { exp: 16, label: "Light-Year", regime: "Astrophysics", note: "Light takes a full year at 3.00 x 10^8 m/s to cross this span." },
  { exp: 21, label: "Milky Way Galaxy", regime: "Galactic Dynamics", note: "Hundreds of billions of stars orbit inside a dark-matter halo." },
  { exp: 26, label: "Observable Universe", regime: "Cosmology / Relativity", note: "Metric expansion redshifts distant light across cosmic horizons." },
];

export function OrdersOfMagnitudeSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [manualExp, setManualExp] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 1.4);

  const exp = playing
    ? -15 + ((time * 3.5) % 41)
    : manualExp;

  const roundedExp = Math.round(exp);
  const nearest = SCALE_BENCHMARKS.reduce((best, item) =>
    Math.abs(item.exp - exp) < Math.abs(best.exp - exp) ? item : best
  );

  const norm = (exp + 15) / 41; // 0..1
  const pulse = Math.sin(time * 2.2) * 3;
  const cx = 380;
  const cy = 152;
  const ringRadii = [28, 56, 84, 112].map((r, i) => {
    const phase = (norm * 4 + i * 0.25) % 1;
    return Math.max(12, 16 + phase * 116 + (playing ? pulse * 0.6 : 0) * (r > 0 ? 1 : 0));
  });

  const regimeColor =
    exp < -6 ? "#1B3B8C" : exp < 8 ? "#15803D" : "#B45309";

  return (
    <PhysicsSimulationCard
      code="1.1"
      title="Orders of Magnitude & Physics Scale Explorer"
      subtitle="Slide smoothly across 41 orders of magnitude from subatomic nuclei to the observable universe."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setManualExp(0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider
          label="Logarithmic Length Scale (log10 of meters)"
          value={exp}
          min={-15}
          max={26}
          step={0.1}
          unit="exp"
          decimals={1}
          onChange={(v) => {
            setPlaying(false);
            setManualExp(v);
          }}
        />
      }
      formulaReadout={`L = 10^(${exp.toFixed(1)}) m  |  Order of magnitude: 10^(${roundedExp}) m`}
      metrics={[
        { label: "Length Scale", value: `10^(${roundedExp}) m`, tone: "cobalt" },
        { label: "Nearest Benchmark", value: nearest.label, tone: "slate" },
        { label: "Governing Regime", value: nearest.regime, tone: exp < -6 ? "cobalt" : exp < 8 ? "green" : "amber" },
        { label: "Span Ratio vs 1 m", value: roundedExp >= 0 ? `10^${roundedExp}x larger` : `10^${Math.abs(roundedExp)}x smaller`, tone: "slate" },
      ]}
      explanation={`${nearest.label} (about 10^${nearest.exp} m): ${nearest.note}`}
    >
      <svg viewBox="0 0 760 300" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Concentric animated scale rings */}
        {ringRadii.map((rad, idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={rad}
            fill="none"
            stroke={idx === 2 ? regimeColor : "#CBD5E1"}
            strokeWidth={idx === 2 ? 2.2 : 1.2}
            strokeDasharray={idx % 2 === 0 ? "5 4" : undefined}
            opacity={1 - idx * 0.14}
          />
        ))}
        <circle cx={cx} cy={cy} r="10" fill={regimeColor} />
        <text x={cx} y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
          Scale Regime: {nearest.regime}
        </text>
        <text x={cx} y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
          10^{roundedExp}
        </text>

        {/* Left/Right Regime Callouts */}
        <rect x="26" y="114" width="166" height="72" rx="8" fill="#EFF4FC" stroke="#DBEAFE" />
        <text x="109" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">
          Current Benchmark
        </text>
        <text x="109" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
          {nearest.label}
        </text>
        <text x="109" y="174" textAnchor="middle" fontSize="10" fill="#475569">
          approx. 10^({nearest.exp}) m
        </text>

        <rect x="568" y="114" width="166" height="72" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="651" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">
          Regime Bands
        </text>
        <text x="651" y="154" textAnchor="middle" fontSize="10" fill="#1B3B8C">
          Quantum: 10^-15 to 10^-7 m
        </text>
        <text x="651" y="168" textAnchor="middle" fontSize="10" fill="#15803D">
          Classical: 10^-6 to 10^7 m
        </text>
        <text x="651" y="181" textAnchor="middle" fontSize="10" fill="#B45309">
          Cosmic: 10^8 to 10^26 m
        </text>

        {/* Horizontal Logarithmic Ruler */}
        <line x1="60" y1="262" x2="700" y2="262" stroke="#0F172A" strokeWidth="2" />
        {[-15, -10, -5, 0, 5, 10, 15, 20, 26].map((tick) => {
          const x = 60 + ((tick + 15) / 41) * 640;
          return (
            <g key={tick}>
              <line x1={x} y1="255" x2={x} y2="269" stroke="#475569" strokeWidth="1.5" />
              <text x={x} y="284" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                10^{tick}
              </text>
            </g>
          );
        })}
        <circle
          cx={60 + norm * 640}
          cy="262"
          r="7"
          fill={regimeColor}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 1.2: SI Units & Dimensional Balance Lab
// ---------------------------------------------------------------------------

interface DimFormula {
  id: string;
  label: string;
  equation: string;
  lhsName: string;
  rhsName: string;
  siUnit: string;
  m: number;
  l: number;
  t: number;
  derivation: string;
  note: string;
}

const DIM_FORMULAS: DimFormula[] = [
  { id: "vel", label: "v = u + at", equation: "v = u + a t", lhsName: "v", rhsName: "a * t", siUnit: "m/s", m: 0, l: 1, t: -1, derivation: "[a][t] = (L T^-2)(T) = L T^-1", note: "Every added term in a valid equation must carry identical base dimensions." },
  { id: "disp", label: "s = ut + 1/2 at^2", equation: "s = u t + 0.5 a t^2", lhsName: "s", rhsName: "a * t^2", siUnit: "m", m: 0, l: 1, t: 0, derivation: "[a][t^2] = (L T^-2)(T^2) = L", note: "Pure constants like 1/2 are dimensionless and do not change [L]." },
  { id: "force", label: "F = ma", equation: "F = m a", lhsName: "F", rhsName: "m * a", siUnit: "N (kg m/s^2)", m: 1, l: 1, t: -2, derivation: "[m][a] = M * (L T^-2) = M L T^-2", note: "One newton equals the force that accelerates 1 kg by 1 m/s^2." },
  { id: "ke", label: "E = 1/2 mv^2", equation: "E = 0.5 m v^2", lhsName: "E", rhsName: "m * v^2", siUnit: "J (kg m^2/s^2)", m: 1, l: 2, t: -2, derivation: "[m][v^2] = M * (L T^-1)^2 = M L^2 T^-2", note: "Kinetic energy shares the exact same dimensions as work (F * d)." },
  { id: "press", label: "P = F/A", equation: "P = F / A", lhsName: "P", rhsName: "F / A", siUnit: "Pa (N/m^2)", m: 1, l: -1, t: -2, derivation: "[F]/[A] = (M L T^-2) / L^2 = M L^-1 T^-2", note: "Dividing force by area lowers the length exponent from +1 to -1." },
];

export function DimensionalBalanceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [testMismatch, setTestMismatch] = useState(false);
  const { time, reset } = useSimClock(playing, speed, 1);

  const f = DIM_FORMULAS[selectedIdx] ?? DIM_FORMULAS[0];
  const rhsL = testMismatch ? f.l + 1 : f.l;
  const balanced = rhsL === f.l;
  const swayDeg = balanced
    ? Math.sin(time * 2.1) * 1.4
    : -10 + Math.sin(time * 2.4) * 1.2;

  const dims = [
    { key: "M", lhs: f.m, rhs: f.m },
    { key: "L", lhs: f.l, rhs: rhsL },
    { key: "T", lhs: f.t, rhs: f.t },
  ];

  const barH = (v: number) => Math.abs(v) * 26;

  return (
    <PhysicsSimulationCard
      code="1.2"
      title="SI Units & Dimensional Balance Lab"
      subtitle="Inspect how mass [M], length [L], and time [T] exponents balance identically on both sides of real physics equations."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setSelectedIdx(0);
        setTestMismatch(false);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {DIM_FORMULAS.map((item, idx) => (
              <SimModeButton
                key={item.id}
                active={idx === selectedIdx}
                onClick={() => setSelectedIdx(idx)}
              >
                {item.label}
              </SimModeButton>
            ))}
          </div>
          <SimModeButton
            active={testMismatch}
            onClick={() => setTestMismatch((m) => !m)}
          >
            {testMismatch ? "Showing Invalid (+L Error)" : "Test Invalid Exponent"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`${f.equation}   |   ${f.derivation}`}
      metrics={[
        { label: "LHS Dimensions", value: `[M^${f.m} L^${f.l} T^${f.t}]`, tone: "cobalt" },
        { label: "RHS Dimensions", value: `[M^${f.m} L^${rhsL} T^${f.t}]`, tone: balanced ? "green" : "amber" },
        { label: "SI Unit", value: f.siUnit, tone: "slate" },
        { label: "Homogeneity", value: balanced ? "Balanced (Valid)" : "Imbalanced (Invalid)", tone: balanced ? "green" : "amber" },
      ]}
      explanation={
        balanced
          ? f.note
          : "Adding an extra factor of length [L] tilts the dimensional balance. Because LHS and RHS exponents disagree, this equation cannot be physically true in any unit system."
      }
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Fulcrum & Beam */}
        <polygon points="380,175 352,240 408,240" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <line x1="310" y1="240" x2="450" y2="240" stroke="#0F172A" strokeWidth="3" />

        <g transform={`rotate(${swayDeg} 380 172)`}>
          <line x1="150" y1="172" x2="610" y2="172" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          {/* LHS Pan */}
          <rect x="85" y="138" width="170" height="32" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
          <text x="170" y="159" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">
            LHS: [{f.lhsName}]
          </text>
          {/* RHS Pan */}
          <rect
            x="505"
            y="138"
            width="170"
            height="32"
            rx="6"
            fill={balanced ? "#F0FDF4" : "#FFFBEB"}
            stroke={balanced ? "#15803D" : "#B45309"}
            strokeWidth="1.8"
          />
          <text
            x="590"
            y="159"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={balanced ? "#15803D" : "#B45309"}
          >
            RHS: [{f.rhsName}]
          </text>

          {/* LHS Bars */}
          {dims.map((d, i) => {
            const x = 112 + i * 44;
            const h = barH(d.lhs);
            return (
              <g key={`l-${d.key}`}>
                <rect x={x} y={134 - h} width="28" height={Math.max(4, h)} rx="3" fill="#1B3B8C" opacity={d.lhs === 0 ? 0.2 : 0.9} />
                <text x={x + 14} y={128 - h} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                  {d.key}^{d.lhs}
                </text>
              </g>
            );
          })}

          {/* RHS Bars */}
          {dims.map((d, i) => {
            const x = 532 + i * 44;
            const h = barH(d.rhs);
            const mismatch = d.rhs !== d.lhs;
            return (
              <g key={`r-${d.key}`}>
                <rect
                  x={x}
                  y={134 - h}
                  width="28"
                  height={Math.max(4, h)}
                  rx="3"
                  fill={mismatch ? "#B45309" : "#15803D"}
                  opacity={d.rhs === 0 ? 0.2 : 0.9}
                />
                <text x={x + 14} y={128 - h} textAnchor="middle" fontSize="10" fontWeight="700" fill={mismatch ? "#B45309" : "#0F172A"}>
                  {d.key}^{d.rhs}
                </text>
              </g>
            );
          })}
        </g>

        <circle cx="380" cy="172" r="7" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <text
          x="380"
          y="266"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={balanced ? "#15803D" : "#B45309"}
        >
          {balanced
            ? "Dimensionally Homogeneous: LHS and RHS Exponents Match"
            : "Dimensional Error Detected: Length Exponent Differs"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 1.3 (Sim 1): Vernier Caliper Precision Simulator
// ---------------------------------------------------------------------------

export function VernierCaliperSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [manualWidth, setManualWidth] = useState(2.34);
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const widthCm = playing
    ? Math.round((2.4 + 1.6 * Math.sin(time)) * 100) / 100
    : manualWidth;

  const totalMmTenths = Math.round(widthCm * 100);
  const msrMm = Math.floor(totalMmTenths / 10);
  const msrCm = msrMm / 10;
  const vsd = totalMmTenths % 10;
  const readingCm = msrCm + vsd * 0.01;

  const originX = 120;
  const pxPerMm = 11;
  const jawX = originX + widthCm * 10 * pxPerMm;

  return (
    <PhysicsSimulationCard
      code="1.3"
      title="Vernier Caliper Precision Simulator"
      subtitle="Slide the movable jaw to inspect the main-scale reading (MSR) and exact Vernier coincidence division (LC = 0.01 cm)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setManualWidth(2.34);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider
          label="Object Width Between Jaws"
          value={widthCm}
          min={0.4}
          max={4.5}
          step={0.01}
          unit="cm"
          decimals={2}
          onChange={(v) => {
            setPlaying(false);
            setManualWidth(v);
          }}
        />
      }
      formulaReadout={`Total = MSR + (VSD x LC) = ${msrCm.toFixed(1)} cm + (${vsd} x 0.01 cm) = ${readingCm.toFixed(2)} cm`}
      metrics={[
        { label: "Main Scale (MSR)", value: `${msrCm.toFixed(1)} cm`, tone: "slate" },
        { label: "Coincidence (VSD)", value: `Division #${vsd}`, tone: "green" },
        { label: "Least Count (LC)", value: "0.01 cm", tone: "cobalt" },
        { label: "Total Reading", value: `${readingCm.toFixed(2)} cm`, tone: "cobalt" },
      ]}
      explanation="Each Vernier division measures 0.09 cm, which is 0.01 cm shorter than a 0.10 cm main-scale mark. When division #VSD aligns cleanly straight above a main mark, it tells you the exact hundredth of a centimeter past MSR."
    >
      <svg viewBox="0 0 760 270" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Fixed Main Body */}
        <path
          d={`M ${originX - 30} 50 H 710 V 118 H ${originX} V 225 L ${originX - 22} 185 V 118 H ${originX - 30} Z`}
          fill="#FAF9F6"
          stroke="#0F172A"
          strokeWidth="2"
        />

        {/* Object Block */}
        <rect
          x={originX}
          y={132}
          width={Math.max(4, jawX - originX)}
          height={64}
          fill="#DBEAFE"
          stroke="#1B3B8C"
          strokeWidth="2"
        />
        <text
          x={(originX + jawX) / 2}
          y={168}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#1B3B8C"
        >
          {widthCm >= 0.85 ? `${readingCm.toFixed(2)} cm` : ""}
        </text>

        {/* Main Scale Ticks (0..5 cm) */}
        {Array.from({ length: 51 }).map((_, mm) => {
          const x = originX + mm * pxPerMm;
          const isCm = mm % 10 === 0;
          const isHalf = mm % 5 === 0 && !isCm;
          const h = isCm ? 24 : isHalf ? 17 : 11;
          return (
            <g key={mm}>
              <line x1={x} y1={118 - h} x2={x} y2={118} stroke="#0F172A" strokeWidth={isCm ? 1.8 : 1} />
              {isCm && (
                <text x={x} y={84} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                  {mm / 10}
                </text>
              )}
            </g>
          );
        })}

        {/* Movable Vernier Jaw */}
        <path
          d={`M ${jawX} 118 H ${jawX + 114} V 154 H ${jawX + 20} V 185 L ${jawX} 225 Z`}
          fill="#EFF4FC"
          stroke="#1B3B8C"
          strokeWidth="2"
        />
        {/* Vernier Scale Ticks (0..10 divisions, each 0.9 mm) */}
        {Array.from({ length: 11 }).map((_, d) => {
          const x = jawX + d * 0.9 * pxPerMm;
          const match = d === vsd;
          return (
            <g key={d}>
              <line
                x1={x}
                y1={118}
                x2={x}
                y2={match ? 142 : 134}
                stroke={match ? "#15803D" : "#1B3B8C"}
                strokeWidth={match ? 2.6 : 1.2}
              />
              {d % 2 === 0 && (
                <text x={x} y={150} textAnchor="middle" fontSize="8.5" fontWeight={match ? "700" : "500"} fill={match ? "#15803D" : "#334155"}>
                  {d}
                </text>
              )}
              {match && (
                <circle cx={x} cy={118} r="5.5" fill="none" stroke="#15803D" strokeWidth="2.2" />
              )}
            </g>
          );
        })}

        {/* Magnified Coincidence Banner */}
        <rect x="440" y="182" width="286" height="58" rx="8" fill="#F0FDF4" stroke="#BBF7D0" />
        <text x="583" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
          Exact Coincidence at Vernier Division #{vsd}
        </text>
        <text x="583" y="224" textAnchor="middle" fontSize="10.5" fill="#166534">
          {msrCm.toFixed(1)} cm + ({vsd} x 0.01 cm) = {readingCm.toFixed(2)} cm
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 1.3 (Sim 2): Micrometer Screw Gauge Simulator
// ---------------------------------------------------------------------------

export function ScrewGaugeSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [diameterMm, setDiameterMm] = useState(3.72);
  const [zeroErrorMm, setZeroErrorMm] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 0.55);

  const trueMm = playing
    ? Math.round((3.0 + 1.8 * Math.sin(time)) * 100) / 100
    : diameterMm;

  const observedMm = trueMm + zeroErrorMm;
  const clampedObs = Math.max(0.1, Math.min(6.0, observedMm));
  const pitch = 0.5;
  const lsrCount = Math.floor(clampedObs / pitch);
  const lsrMm = lsrCount * pitch;
  const csrDiv = Math.round((clampedObs - lsrMm) / 0.01) % 50;
  const correctedMm = clampedObs - zeroErrorMm;

  const sleeveX = 240;
  const spindleEnd = 140 + clampedObs * 20;
  const thimbleX = sleeveX + clampedObs * 24;

  return (
    <PhysicsSimulationCard
      code="1.3"
      title="Micrometer Screw Gauge Simulator"
      subtitle="Rotate the circular thimble to measure thin wire diameters to 0.01 mm with optional zero-error correction."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setDiameterMm(3.72);
        setZeroErrorMm(0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider
            label="Wire Diameter"
            value={trueMm}
            min={0.5}
            max={5.2}
            step={0.01}
            unit="mm"
            decimals={2}
            onChange={(v) => {
              setPlaying(false);
              setDiameterMm(v);
            }}
          />
          <SimSlider
            label="Instrument Zero Error"
            value={zeroErrorMm}
            min={-0.05}
            max={0.05}
            step={0.01}
            unit="mm"
            decimals={2}
            onChange={setZeroErrorMm}
          />
        </div>
      }
      formulaReadout={`Corrected = LSR + (CSR x 0.01) - Zero Error = ${lsrMm.toFixed(1)} + ${(csrDiv * 0.01).toFixed(2)} - (${zeroErrorMm.toFixed(2)}) = ${correctedMm.toFixed(2)} mm`}
      metrics={[
        { label: "Linear Scale (LSR)", value: `${lsrMm.toFixed(1)} mm`, tone: "slate" },
        { label: "Circular Div (CSR)", value: `#${csrDiv} / 50`, tone: "cobalt" },
        { label: "Zero Error", value: `${zeroErrorMm >= 0 ? "+" : ""}${zeroErrorMm.toFixed(2)} mm`, tone: zeroErrorMm === 0 ? "slate" : "amber" },
        { label: "Corrected Diameter", value: `${correctedMm.toFixed(2)} mm`, tone: "green" },
      ]}
      explanation="One complete turn advances the screw by pitch = 0.5 mm across 50 thimble divisions, giving LC = 0.5 / 50 = 0.01 mm. Always subtract the signed zero error to eliminate systematic offset."
    >
      <svg viewBox="0 0 760 270" className="block h-auto w-full bg-[#FFFFFF]">
        {/* U-Frame */}
        <path
          d="M 85 110 C 85 245, 290 245, 290 156 L 260 156 C 260 212, 118 212, 118 110 Z"
          fill="#FAF9F6"
          stroke="#0F172A"
          strokeWidth="2.4"
        />
        {/* Anvil */}
        <rect x="118" y="92" width="22" height="36" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.5" />

        {/* Wire being measured */}
        <circle
          cx={140 + (spindleEnd - 140) / 2}
          cy={110}
          r={Math.max(5, Math.min(20, (spindleEnd - 140) / 2))}
          fill="#DBEAFE"
          stroke="#1B3B8C"
          strokeWidth="2"
        />

        {/* Spindle */}
        <rect x={spindleEnd} y="96" width={thimbleX - spindleEnd} height="28" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.5" />

        {/* Linear Pitch Sleeve */}
        <rect x={sleeveX} y="82" width="180" height="56" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
        {/* Datum reference line */}
        <line x1={sleeveX} y1="110" x2="420" y2="110" stroke="#B45309" strokeWidth="1.6" />
        {Array.from({ length: 13 }).map((_, idx) => {
          const x = sleeveX + idx * 12;
          const isWhole = idx % 2 === 0;
          return (
            <g key={idx}>
              <line
                x1={x}
                y1={isWhole ? 94 : 110}
                x2={x}
                y2={isWhole ? 110 : 124}
                stroke="#0F172A"
                strokeWidth={isWhole ? 1.6 : 1.1}
              />
              {isWhole && (
                <text x={x} y={90} textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">
                  {idx / 2}
                </text>
              )}
            </g>
          );
        })}

        {/* Rotating Thimble Drum */}
        <rect x={thimbleX} y="66" width="142" height="88" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />
        {[-2, -1, 0, 1, 2].map((offset) => {
          const divVal = (csrDiv + offset + 50) % 50;
          const y = 110 + offset * 15;
          const isAligned = offset === 0;
          return (
            <g key={offset}>
              <line
                x1={thimbleX}
                y1={y}
                x2={thimbleX + (isAligned ? 34 : 22)}
                y2={y}
                stroke={isAligned ? "#15803D" : "#1B3B8C"}
                strokeWidth={isAligned ? 2.4 : 1.2}
              />
              <text
                x={thimbleX + 42}
                y={y + 4}
                fontSize={isAligned ? 11.5 : 9.5}
                fontWeight={isAligned ? "700" : "500"}
                fill={isAligned ? "#15803D" : "#334155"}
              >
                {divVal}
              </text>
            </g>
          );
        })}

        {/* Ratchet knob */}
        <rect x={thimbleX + 142} y="92" width="44" height="36" rx="4" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.8" />
        <text x={thimbleX + 71} y="174" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1B3B8C">
          Thimble (50 divisions)
        </text>
        <text x="160" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Observed: {clampedObs.toFixed(2)} mm | Corrected: {correctedMm.toFixed(2)} mm
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 1.4: Accuracy, Precision & Error Propagation Simulator
// ---------------------------------------------------------------------------

const DETERMINISTIC_OFFSETS: Array<{ dx: number; dy: number }> = [
  { dx: 0.42, dy: -0.35 }, { dx: -0.28, dy: 0.61 }, { dx: 0.74, dy: 0.18 },
  { dx: -0.62, dy: -0.49 }, { dx: 0.12, dy: 0.79 }, { dx: -0.51, dy: 0.24 },
  { dx: 0.59, dy: -0.63 }, { dx: -0.15, dy: -0.71 }, { dx: 0.31, dy: 0.44 },
  { dx: -0.78, dy: 0.05 }, { dx: 0.19, dy: -0.18 }, { dx: -0.09, dy: 0.33 },
];

export function ErrorPropagationSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [bias, setBias] = useState(18);
  const [spread, setSpread] = useState(22);
  const [pctA, setPctA] = useState(2.0);
  const [pctB, setPctB] = useState(3.0);
  const { time, reset } = useSimClock(playing, speed, 1);

  const visibleShots = playing
    ? 1 + (Math.floor(time * 3) % DETERMINISTIC_OFFSETS.length)
    : DETERMINISTIC_OFFSETS.length;

  const isAccurate = Math.abs(bias) <= 18;
  const isPrecise = spread <= 24;
  const statusLabel = isAccurate && isPrecise
    ? "High Accuracy & High Precision"
    : !isAccurate && isPrecise
      ? "Low Accuracy, High Precision (Systematic Error)"
      : isAccurate && !isPrecise
        ? "High Accuracy, Low Precision (Random Error)"
        : "Low Accuracy & Low Precision";

  const valA = 10;
  const valB = 20;
  const dA = valA * (pctA / 100);
  const dB = valB * (pctB / 100);
  const sumErrPct = ((dA + dB) / (valA + valB)) * 100;
  const prodErrPct = pctA + pctB;

  const tCx = 195;
  const tCy = 150;

  return (
    <PhysicsSimulationCard
      code="1.4"
      title="Accuracy, Precision & Error Propagation Simulator"
      subtitle="Separate systematic bias from random scatter on the target board, then compare absolute versus percentage error propagation."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setBias(18);
        setSpread(22);
        setPctA(2.0);
        setPctB(3.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <SimSlider label="Systematic Bias" value={bias} min={-48} max={48} step={2} unit="px" onChange={setBias} />
          <SimSlider label="Random Spread" value={spread} min={4} max={52} step={2} unit="px" onChange={setSpread} />
          <SimSlider label="Uncertainty in A" value={pctA} min={0.5} max={8} step={0.5} unit="%" onChange={setPctA} />
          <SimSlider label="Uncertainty in B" value={pctB} min={0.5} max={8} step={0.5} unit="%" onChange={setPctB} />
        </div>
      }
      formulaReadout={`Sum: d(A+B) = ${dA.toFixed(2)} + ${dB.toFixed(2)} = ${(dA + dB).toFixed(2)} (${sumErrPct.toFixed(2)}%)  |  Product: ${pctA.toFixed(1)}% + ${pctB.toFixed(1)}% = ${prodErrPct.toFixed(1)}%`}
      metrics={[
        { label: "Diagnosis", value: isAccurate && isPrecise ? "Ideal Data" : !isAccurate ? "Systematic Bias" : "Random Scatter", tone: isAccurate && isPrecise ? "green" : "amber" },
        { label: "Sum Error (A+B)", value: `${sumErrPct.toFixed(2)}%`, tone: "cobalt" },
        { label: "Product Error (A*B)", value: `${prodErrPct.toFixed(1)}%`, tone: "amber" },
        { label: "Shots Plotted", value: `${visibleShots} / 12`, tone: "slate" },
      ]}
      explanation={`${statusLabel}. When multiplying A * B, relative percentage uncertainties add directly—so error compounds faster in products and powers than in sums.`}
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Target Board */}
        <text x={tCx} y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Experimental Target Scatter
        </text>
        {[96, 72, 48, 24].map((r, i) => (
          <circle
            key={r}
            cx={tCx}
            cy={tCy}
            r={r}
            fill={i % 2 === 0 ? "#FAF9F6" : "#EFF4FC"}
            stroke={i === 3 ? "#15803D" : "#CBD5E1"}
            strokeWidth={i === 3 ? 2 : 1.2}
          />
        ))}
        <line x1={tCx - 102} y1={tCy} x2={tCx + 102} y2={tCy} stroke="#CBD5E1" strokeDasharray="3 3" />
        <line x1={tCx} y1={tCy - 102} x2={tCx} y2={tCy + 102} stroke="#CBD5E1" strokeDasharray="3 3" />

        {/* Mean marker */}
        <circle cx={tCx + bias} cy={tCy - bias * 0.45} r="5" fill="none" stroke="#B45309" strokeWidth="2" />

        {/* Animated sample shots */}
        {DETERMINISTIC_OFFSETS.slice(0, visibleShots).map((o, idx) => (
          <circle
            key={idx}
            cx={tCx + bias + o.dx * spread}
            cy={tCy - bias * 0.45 + o.dy * spread}
            r="4.5"
            fill="#1B3B8C"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        ))}
        <text x={tCx} y="274" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
          {statusLabel}
        </text>

        {/* Right: Error Propagation Bars */}
        <line x1="360" y1="24" x2="360" y2="274" stroke="#E2E8F0" />
        <text x="560" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Relative Percentage Uncertainty Comparison
        </text>

        {[
          { label: "Quantity A (10)", val: pctA, y: 74, color: "#1B3B8C" },
          { label: "Quantity B (20)", val: pctB, y: 124, color: "#1B3B8C" },
          { label: "Sum (A + B = 30)", val: sumErrPct, y: 174, color: "#15803D" },
          { label: "Product (A * B = 200)", val: prodErrPct, y: 224, color: "#B45309" },
        ].map((row) => (
          <g key={row.label}>
            <text x="394" y={row.y - 6} fontSize="11" fontWeight="600" fill="#334155">
              {row.label}
            </text>
            <rect x="394" y={row.y} width="320" height="18" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
            <rect x="394" y={row.y} width={Math.min(320, row.val * 19)} height="18" rx="4" fill={row.color} />
            <text x="714" y={row.y - 6} textAnchor="end" fontSize="11" fontWeight="700" fill={row.color}>
              ±{row.val.toFixed(2)}%
            </text>
          </g>
        ))}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 2.1: Vector Anatomy & Types Interactive Canvas
// ---------------------------------------------------------------------------

export function VectorAnatomySim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mag, setMag] = useState(95);
  const [angleDeg, setAngleDeg] = useState(35);
  const [showEqual, setShowEqual] = useState(true);
  const [showNeg, setShowNeg] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1);

  const theta = playing ? ((angleDeg + time * 55) % 360) : angleDeg;
  const rad = (theta * Math.PI) / 180;
  const ox = 310;
  const oy = 175;
  const ax = ox + mag * Math.cos(rad);
  const ay = oy - mag * Math.sin(rad);
  const compX = mag * Math.cos(rad);
  const compY = mag * Math.sin(rad);

  const ux = ox + 40 * Math.cos(rad);
  const uy = oy - 40 * Math.sin(rad);

  return (
    <PhysicsSimulationCard
      code="2.1"
      title="Vector Anatomy & Types Interactive Canvas"
      subtitle="Adjust magnitude and angle to visualize rectangular components, the unit vector u-hat, negative vector -A, and equal parallel translation."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMag(95);
        setAngleDeg(35);
        setShowEqual(true);
        setShowNeg(true);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-center">
          <SimSlider label="Magnitude |A|" value={mag} min={40} max={125} step={1} unit="u" onChange={setMag} />
          <SimSlider label="Direction Angle" value={theta} min={0} max={360} step={1} unit="deg" onChange={(v) => { setPlaying(false); setAngleDeg(v); }} />
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={showEqual} onClick={() => setShowEqual((v) => !v)}>Equal Vector A&apos;</SimModeButton>
            <SimModeButton active={showNeg} onClick={() => setShowNeg((v) => !v)}>Negative -A</SimModeButton>
          </div>
        </div>
      }
      formulaReadout={`A = (${(compX / 10).toFixed(2)})i + (${(compY / 10).toFixed(2)})j  |  u_hat = (${Math.cos(rad).toFixed(2)})i + (${Math.sin(rad).toFixed(2)})j`}
      metrics={[
        { label: "Component A_x", value: `${(compX / 10).toFixed(2)} u`, tone: "cobalt" },
        { label: "Component A_y", value: `${(compY / 10).toFixed(2)} u`, tone: "green" },
        { label: "Unit Vector |u_hat|", value: "1.00 (pure dir)", tone: "slate" },
        { label: "Angle theta", value: `${theta.toFixed(0)} deg`, tone: "amber" },
      ]}
      explanation="A free vector is completely defined by its magnitude and direction—sliding it parallel to any new starting point produces an equal vector A', while reversing it 180 degrees gives its negative -A."
    >
      <svg viewBox="0 0 760 310" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="va-c" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#1B3B8C" />
          </marker>
          <marker id="va-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#15803D" />
          </marker>
          <marker id="va-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
          </marker>
        </defs>
        {/* Light grid */}
        {Array.from({ length: 19 }).map((_, i) => (
          <line key={`vx-${i}`} x1={i * 40} y1="0" x2={i * 40} y2="310" stroke="#F1F5F9" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`vy-${i}`} x1="0" y1={i * 40 + 15} x2="760" y2={i * 40 + 15} stroke="#F1F5F9" />
        ))}
        {/* Axes */}
        <line x1="60" y1={oy} x2="680" y2={oy} stroke="#94A3B8" strokeWidth="1.5" />
        <line x1={ox} y1="22" x2={ox} y2="294" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Negative vector -A */}
        {showNeg && (
          <g>
            <line
              x1={ox}
              y1={oy}
              x2={ox - mag * Math.cos(rad)}
              y2={oy + mag * Math.sin(rad)}
              stroke="#B45309"
              strokeWidth="2.4"
              strokeDasharray="6 4"
              markerEnd="url(#va-a)"
            />
            <text
              x={ox - mag * Math.cos(rad) - 12}
              y={oy + mag * Math.sin(rad) + 14}
              fontSize="11.5"
              fontWeight="700"
              fill="#B45309"
            >
              -A
            </text>
          </g>
        )}

        {/* Parallel equal vector A' */}
        {showEqual && (
          <g>
            <line
              x1={520}
              y1={190}
              x2={520 + mag * Math.cos(rad)}
              y2={190 - mag * Math.sin(rad)}
              stroke="#1B3B8C"
              strokeWidth="2.2"
              strokeDasharray="5 3"
              opacity="0.7"
              markerEnd="url(#va-c)"
            />
            <text
              x={520 + mag * Math.cos(rad) + 8}
              y={190 - mag * Math.sin(rad)}
              fontSize="11"
              fontWeight="700"
              fill="#1B3B8C"
            >
              A&apos; = A
            </text>
          </g>
        )}

        {/* Component projection dashed guides */}
        <line x1={ax} y1={oy} x2={ax} y2={ay} stroke="#15803D" strokeWidth="1.8" strokeDasharray="4 3" />
        <line x1={ox} y1={oy} x2={ax} y2={oy} stroke="#1B3B8C" strokeWidth="2.2" opacity="0.6" />
        <text x={(ox + ax) / 2} y={oy + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">
          A_x
        </text>
        <text x={ax + 8} y={(oy + ay) / 2} fontSize="10.5" fontWeight="700" fill="#15803D">
          A_y
        </text>

        {/* Main Vector A */}
        <line x1={ox} y1={oy} x2={ax} y2={ay} stroke="#1B3B8C" strokeWidth="3.2" markerEnd="url(#va-c)" />
        <text x={ax + 8} y={ay - 8} fontSize="12" fontWeight="700" fill="#0F172A">
          A
        </text>

        {/* Unit vector u-hat along A */}
        <line x1={ox} y1={oy} x2={ux} y2={uy} stroke="#15803D" strokeWidth="4" markerEnd="url(#va-g)" />
        <circle cx={ox} cy={oy} r="4.5" fill="#0F172A" />
        <rect x="24" y="20" width="194" height="58" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="36" y="40" fontSize="10.5" fontWeight="700" fill="#15803D">Green arrow = unit vector u_hat</text>
        <text x="36" y="58" fontSize="10.5" fontWeight="700" fill="#B45309">Dashed amber = opposite -A</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 2.2 (Sim 1): Parallelogram Law & Boat-River Crossing
// ---------------------------------------------------------------------------

export function BoatRiverSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [vBoat, setVBoat] = useState(6);
  const [vRiver, setVRiver] = useState(3);
  const [headingDeg, setHeadingDeg] = useState(90);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const riverWidth = 120;
  const rad = (headingDeg * Math.PI) / 180;
  const vx = vRiver + vBoat * Math.cos(rad);
  const vy = vBoat * Math.sin(rad);
  const vRes = Math.hypot(vx, vy);
  const crossTime = vy > 0.2 ? riverWidth / vy : Infinity;
  const drift = Number.isFinite(crossTime) ? vx * crossTime : 0;

  const progress = Number.isFinite(crossTime) ? (time % (crossTime * 0.14 + 0.5)) / (crossTime * 0.14) : 0;
  const clampedP = Math.min(1, progress);

  const startX = 240;
  const botY = 250;
  const topY = 58;
  const scaleV = 16;
  const endX = startX + (drift / riverWidth) * (botY - topY);
  const boatX = startX + (endX - startX) * clampedP;
  const boatY = botY - (botY - topY) * clampedP;

  return (
    <PhysicsSimulationCard
      code="2.2"
      title="Parallelogram Law & Boat-River Crossing"
      subtitle="Steer the boat heading against the flowing river current to compare minimum crossing time (90 deg) with zero-drift heading."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setVBoat(6);
        setVRiver(3);
        setHeadingDeg(90);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Boat Speed (v_b)" value={vBoat} min={3} max={10} step={0.5} unit="m/s" onChange={setVBoat} />
          <SimSlider label="River Current (v_r)" value={vRiver} min={0} max={7} step={0.5} unit="m/s" onChange={setVRiver} />
          <SimSlider label="Heading Angle" value={headingDeg} min={30} max={150} step={1} unit="deg" onChange={setHeadingDeg} />
        </div>
      }
      formulaReadout={`t = W / (v_b sin theta) = ${Number.isFinite(crossTime) ? crossTime.toFixed(1) : "inf"} s  |  drift = (v_r + v_b cos theta) t = ${drift.toFixed(1)} m`}
      metrics={[
        { label: "Resultant Speed", value: `${vRes.toFixed(2)} m/s`, tone: "cobalt" },
        { label: "Crossing Time", value: Number.isFinite(crossTime) ? `${crossTime.toFixed(1)} s` : "No cross", tone: "green" },
        { label: "Downstream Drift", value: `${drift >= 0 ? "+" : ""}${drift.toFixed(1)} m`, tone: Math.abs(drift) < 2 ? "green" : "amber" },
        { label: "Zero-Drift Angle", value: vRiver < vBoat ? `${(Math.acos(-vRiver / vBoat) * (180 / Math.PI)).toFixed(1)} deg` : "Impossible", tone: "slate" },
      ]}
      explanation="Heading straight across (90 deg) puts all of v_b across the bank for the shortest time, while aiming slightly upstream cancels v_r so the parallelogram resultant points straight north with zero drift."
    >
      <svg viewBox="0 0 760 305" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="br-c" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#1B3B8C" />
          </marker>
          <marker id="br-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#15803D" />
          </marker>
          <marker id="br-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
          </marker>
        </defs>
        {/* Banks */}
        <rect x="0" y="0" width="760" height={topY} fill="#F0FDF4" />
        <rect x="0" y={botY} width="760" height={55} fill="#F0FDF4" />
        <rect x="0" y={topY} width="760" height={botY - topY} fill="#EFF4FC" />
        <line x1="0" y1={topY} x2="760" y2={topY} stroke="#15803D" strokeWidth="2.5" />
        <line x1="0" y1={botY} x2="760" y2={botY} stroke="#15803D" strokeWidth="2.5" />

        {/* Flowing Streamlines */}
        {[92, 134, 176, 218].map((y, idx) => {
          const shift = (time * (26 + vRiver * 10) + idx * 55) % 190;
          return (
            <g key={y} opacity="0.55">
              {[0, 190, 380, 570].map((base) => (
                <line
                  key={base}
                  x1={(base + shift) % 760}
                  y1={y}
                  x2={((base + shift) % 760) + 28}
                  y2={y}
                  stroke="#93C5FD"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}
            </g>
          );
        })}

        {/* Drift guide */}
        <line x1={startX} y1={botY} x2={startX} y2={topY} stroke="#94A3B8" strokeDasharray="4 4" />
        <line x1={startX} y1={botY} x2={endX} y2={topY} stroke="#15803D" strokeWidth="2" strokeDasharray="6 4" />

        {/* Parallelogram Vectors at start */}
        <line x1={startX} y1={botY} x2={startX + vRiver * scaleV} y2={botY} stroke="#B45309" strokeWidth="2.4" markerEnd="url(#br-a)" />
        <line x1={startX} y1={botY} x2={startX + vBoat * Math.cos(rad) * scaleV} y2={botY - vBoat * Math.sin(rad) * scaleV} stroke="#1B3B8C" strokeWidth="2.4" markerEnd="url(#br-c)" />
        <line x1={startX} y1={botY} x2={startX + vx * scaleV} y2={botY - vy * scaleV} stroke="#15803D" strokeWidth="2.8" markerEnd="url(#br-g)" />

        {/* Animated Boat */}
        <g transform={`translate(${boatX}, ${boatY})`}>
          <circle r="10" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="-5,3 5,3 0,-7" fill="#FFFFFF" />
        </g>

        <text x="20" y="34" fontSize="11.5" fontWeight="700" fill="#15803D">Far Bank (Target)</text>
        <text x="20" y="282" fontSize="11.5" fontWeight="700" fill="#15803D">Near Bank (Launch)</text>
        <rect x="520" y="10" width="222" height="38" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="631" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
          Blue: v_b | Amber: v_r | Green: v_res
        </text>
        <text x="631" y="40" textAnchor="middle" fontSize="10" fill="#475569">
          Width W = {riverWidth} m
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 2.2 (Sim 2): Lawn Roller: Pushing vs. Pulling Force Resolution
// ---------------------------------------------------------------------------

export function LawnRollerSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [forceN, setForceN] = useState(120);
  const [angleDeg, setAngleDeg] = useState(35);
  const [massKg, setMassKg] = useState(40);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const mu = 0.25;
  const rad = (angleDeg * Math.PI) / 180;
  const mg = massKg * G_EARTH;
  const fVert = forceN * Math.sin(rad);
  const fHoriz = forceN * Math.cos(rad);
  const nPush = mg + fVert;
  const nPull = Math.max(0, mg - fVert);
  const fricPush = mu * nPush;
  const fricPull = mu * nPull;

  const shift = (time * 34) % 130;

  return (
    <PhysicsSimulationCard
      code="2.2"
      title="Lawn Roller: Pushing vs. Pulling Force Resolution"
      subtitle="Compare normal force and friction side by side as an identical force F acts downward (push) versus upward (pull)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setForceN(120);
        setAngleDeg(35);
        setMassKg(40);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Applied Force (F)" value={forceN} min={40} max={250} step={5} unit="N" onChange={setForceN} />
          <SimSlider label="Handle Angle" value={angleDeg} min={10} max={65} step={1} unit="deg" onChange={setAngleDeg} />
          <SimSlider label="Roller Mass (m)" value={massKg} min={20} max={80} step={2} unit="kg" onChange={setMassKg} />
        </div>
      }
      formulaReadout={`Push: N = mg + F sin theta = ${nPush.toFixed(0)} N  |  Pull: N = mg - F sin theta = ${nPull.toFixed(0)} N`}
      metrics={[
        { label: "Normal (Push)", value: `${nPush.toFixed(1)} N`, tone: "amber" },
        { label: "Normal (Pull)", value: `${nPull.toFixed(1)} N`, tone: "green" },
        { label: "Friction Difference", value: `${(fricPush - fricPull).toFixed(1)} N`, tone: "cobalt" },
        { label: "Horizontal F cos theta", value: `${fHoriz.toFixed(1)} N`, tone: "slate" },
      ]}
      explanation="Pushing directs F sin theta downward into the ground, increasing apparent weight and friction. Pulling lifts slightly upward with F sin theta, lowering normal force N and making the roller easier to move."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="lr-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#B45309" />
          </marker>
          <marker id="lr-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
          <marker id="lr-c" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#1B3B8C" />
          </marker>
        </defs>

        {/* Divider */}
        <line x1="380" y1="20" x2="380" y2="266" stroke="#E2E8F0" />

        {/* Left: PUSHING */}
        <text x="190" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
          PUSHING (Heavier Apparent Weight)
        </text>
        <line x1="26" y1="210" x2="354" y2="210" stroke="#0F172A" strokeWidth="2.4" />
        <g transform={`translate(${125 + shift}, 178)`}>
          <circle r="32" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.4" />
          <line x1="0" y1="0" x2={26 * Math.cos(shift * 0.05)} y2={26 * Math.sin(shift * 0.05)} stroke="#B45309" strokeWidth="2" />
          {/* Pushing handle vector pointing down-right */}
          <line x1={-70 * Math.cos(rad)} y1={-70 * Math.sin(rad)} x2="0" y2="0" stroke="#1B3B8C" strokeWidth="2.6" markerEnd="url(#lr-c)" />
          {/* Normal & down arrow */}
          <line x1="0" y1="0" x2="0" y2={38 + (fVert / 250) * 32} stroke="#B45309" strokeWidth="2.2" markerEnd="url(#lr-a)" />
        </g>
        <text x="190" y="236" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">
          N = {nPush.toFixed(0)} N | Friction = {fricPush.toFixed(1)} N
        </text>

        {/* Right: PULLING */}
        <text x="570" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803D">
          PULLING (Lighter Apparent Weight)
        </text>
        <line x1="406" y1="210" x2="734" y2="210" stroke="#0F172A" strokeWidth="2.4" />
        <g transform={`translate(${505 + shift}, 178)`}>
          <circle r="32" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.4" />
          <line x1="0" y1="0" x2={26 * Math.cos(shift * 0.05)} y2={26 * Math.sin(shift * 0.05)} stroke="#15803D" strokeWidth="2" />
          {/* Pulling handle vector pointing up-right */}
          <line x1="0" y1="0" x2={72 * Math.cos(rad)} y2={-72 * Math.sin(rad)} stroke="#15803D" strokeWidth="2.6" markerEnd="url(#lr-g)" />
          {/* Shorter effective down force */}
          <line x1="0" y1="0" x2="0" y2={Math.max(18, 38 - (fVert / 250) * 26)} stroke="#15803D" strokeWidth="2.2" markerEnd="url(#lr-g)" />
        </g>
        <text x="570" y="236" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">
          N = {nPull.toFixed(0)} N | Friction = {fricPull.toFixed(1)} N
        </text>

        {/* Bottom friction comparison strip */}
        <text x="380" y="268" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">
          Both use identical F cos theta = {fHoriz.toFixed(1)} N horizontally, but pulling saves {(fricPush - fricPull).toFixed(1)} N of friction (mu = 0.25).
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 2.3: Dot Product & Cross Product Geometric Lab
// ---------------------------------------------------------------------------

export function DotCrossProductSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [angleDeg, setAngleDeg] = useState(50);
  const [magA, setMagA] = useState(8);
  const [magB, setMagB] = useState(7);
  const { time, reset } = useSimClock(playing, speed, 1);

  const theta = playing ? ((angleDeg + time * 60) % 180) : angleDeg;
  const rad = (theta * Math.PI) / 180;
  const dot = magA * magB * Math.cos(rad);
  const cross = magA * magB * Math.sin(rad);

  const scale = 12;
  const ox = 155;
  const oy = 205;
  const bx = ox + magB * scale;
  const ax = ox + magA * Math.cos(rad) * scale;
  const ay = oy - magA * Math.sin(rad) * scale;

  const px = 490;
  const py = 212;
  const pbx = px + magB * scale;
  const pax = px + magA * Math.cos(rad) * scale;
  const pay = py - magA * Math.sin(rad) * scale;

  return (
    <PhysicsSimulationCard
      code="2.3"
      title="Dot Product & Cross Product Geometric Lab"
      subtitle="Sweep angle theta from 0 to 180 degrees to watch scalar projection (dot product) peak at 0 deg while parallelogram area (cross product) peaks at 90 deg."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setAngleDeg(50);
        setMagA(8);
        setMagB(7);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Angle Between Vectors" value={theta} min={0} max={180} step={1} unit="deg" onChange={(v) => { setPlaying(false); setAngleDeg(v); }} />
          <SimSlider label="Magnitude |A|" value={magA} min={3} max={10} step={0.5} unit="u" onChange={setMagA} />
          <SimSlider label="Magnitude |B|" value={magB} min={3} max={10} step={0.5} unit="u" onChange={setMagB} />
        </div>
      }
      formulaReadout={`A . B = AB cos theta = ${dot.toFixed(2)}  |  |A x B| = AB sin theta = ${cross.toFixed(2)}`}
      metrics={[
        { label: "Dot Product (A . B)", value: dot.toFixed(2), tone: dot >= 0 ? "cobalt" : "amber" },
        { label: "Cross Mag |A x B|", value: cross.toFixed(2), tone: "green" },
        { label: "Projection A cos theta", value: `${(magA * Math.cos(rad)).toFixed(2)} u`, tone: "slate" },
        { label: "Special Angle", value: Math.abs(theta - 90) < 3 ? "Perpendicular (Dot=0)" : theta < 3 ? "Parallel (Cross=0)" : `${theta.toFixed(0)} deg`, tone: "cobalt" },
      ]}
      explanation="The dot product measures how much of A points along B (falling to zero at 90 deg and negative beyond 90 deg). The cross product magnitude equals the shaded parallelogram area spanned by A and B (peaking at 90 deg)."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="dc-c" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#1B3B8C" />
          </marker>
          <marker id="dc-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
        </defs>
        <line x1="380" y1="22" x2="380" y2="268" stroke="#E2E8F0" />

        {/* Left: DOT PRODUCT PROJECTION */}
        <text x="190" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">
          Dot Product: Scalar Projection (A cos theta)
        </text>
        <line x1={65} y1={oy} x2={340} y2={oy} stroke="#E2E8F0" />
        <line x1={ox} y1={oy} x2={bx} y2={oy} stroke="#0F172A" strokeWidth="2.4" markerEnd="url(#dc-c)" />
        <line x1={ox} y1={oy} x2={ax} y2={ay} stroke="#1B3B8C" strokeWidth="2.8" markerEnd="url(#dc-c)" />
        <line x1={ax} y1={ay} x2={ax} y2={oy} stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1={ox} y1={oy} x2={ax} y2={oy} stroke={dot >= 0 ? "#1B3B8C" : "#B45309"} strokeWidth="5" opacity="0.65" />
        <text x={bx + 6} y={oy + 4} fontSize="11" fontWeight="700" fill="#0F172A">B</text>
        <text x={ax} y={ay - 8} fontSize="11" fontWeight="700" fill="#1B3B8C">A</text>
        <text x="190" y="256" textAnchor="middle" fontSize="11" fontWeight="700" fill={dot >= 0 ? "#1B3B8C" : "#B45309"}>
          A . B = {dot.toFixed(2)} {dot < 0 ? "(opposite component)" : "(aligned)"}
        </text>

        {/* Right: CROSS PRODUCT PARALLELOGRAM AREA */}
        <text x="570" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803D">
          Cross Product: Parallelogram Area (AB sin theta)
        </text>
        <polygon
          points={`${px},${py} ${pbx},${py} ${pbx + (pax - px)},${pay} ${pax},${pay}`}
          fill="#DCFCE7"
          stroke="#15803D"
          strokeWidth="1.4"
          opacity="0.85"
        />
        <line x1={px} y1={py} x2={pbx} y2={py} stroke="#0F172A" strokeWidth="2.4" markerEnd="url(#dc-g)" />
        <line x1={px} y1={py} x2={pax} y2={pay} stroke="#15803D" strokeWidth="2.8" markerEnd="url(#dc-g)" />
        <text x={pbx + 6} y={py + 4} fontSize="11" fontWeight="700" fill="#0F172A">B</text>
        <text x={pax} y={pay - 8} fontSize="11" fontWeight="700" fill="#15803D">A</text>
        <text x="570" y="256" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
          Area = |A x B| = {cross.toFixed(2)} sq units
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 2.4: Vector Field Explorer (Gradient, Divergence & Curl)
// ---------------------------------------------------------------------------

type FieldMode = "gradient" | "source" | "sink" | "curl";

export function VectorFieldsSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<FieldMode>("gradient");
  const [strength, setStrength] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 1);

  const cx = 380;
  const cy = 152;
  const cols = 9;
  const rows = 5;

  const getField = (x: number, y: number): { vx: number; vy: number } => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy) + 18;
    if (mode === "gradient") {
      return { vx: 1.0 * strength, vy: -0.25 * (dy / 120) * strength };
    }
    if (mode === "source") {
      return { vx: (dx / r) * strength, vy: (dy / r) * strength };
    }
    if (mode === "sink") {
      return { vx: -(dx / r) * strength, vy: -(dy / r) * strength };
    }
    return { vx: (-dy / r) * strength, vy: (dx / r) * strength };
  };

  const explainMap: Record<FieldMode, string> = {
    gradient: "Gradient (del phi) points straight uphill in the direction of steepest scalar increase—just like pointing up a temperature or elevation slope.",
    source: "Positive divergence (del . F > 0) means arrows radiate outward from a source, like water emerging from a central spring or electric field from a + charge.",
    sink: "Negative divergence (del . F < 0) pulls flow inward into a sink, like a drain or electric field ending on a - charge.",
    curl: "Non-zero curl (del x F) measures local rotation or swirling tendency, like a tiny paddle wheel spinning inside a whirlpool.",
  };

  const particles = Array.from({ length: 12 }).map((_, i) => {
    const phase = (time * 0.45 * strength + i / 12) % 1;
    const ang = (i / 12) * Math.PI * 2;
    if (mode === "gradient") {
      return { x: 100 + phase * 560, y: 66 + (i % 5) * 44 };
    }
    if (mode === "source") {
      const r = 16 + phase * 115;
      return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
    }
    if (mode === "sink") {
      const r = 131 - phase * 115;
      return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
    }
    const r = 42 + (i % 3) * 32;
    const a = ang + time * 1.4 * strength;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

  return (
    <PhysicsSimulationCard
      code="2.4"
      title="Vector Field Explorer (Gradient, Divergence & Curl)"
      subtitle="Switch between vector calculus operators and watch both field arrows and drifting test particles reveal the geometry of each operator."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("gradient");
        setStrength(1.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "gradient"} onClick={() => setMode("gradient")}>Gradient</SimModeButton>
            <SimModeButton active={mode === "source"} onClick={() => setMode("source")}>Divergence (+ Source)</SimModeButton>
            <SimModeButton active={mode === "sink"} onClick={() => setMode("sink")}>Divergence (- Sink)</SimModeButton>
            <SimModeButton active={mode === "curl"} onClick={() => setMode("curl")}>Curl (Vortex)</SimModeButton>
          </div>
          <SimSlider label="Field Strength" value={strength} min={0.4} max={1.8} step={0.1} unit="x" onChange={setStrength} />
        </div>
      }
      formulaReadout={
        mode === "gradient"
          ? `grad(phi) = (dphi/dx)i + (dphi/dy)j   |   Strength: ${strength.toFixed(1)}x`
          : mode === "source"
            ? `div(F) = dFx/dx + dFy/dy > 0 (Source)`
            : mode === "sink"
              ? `div(F) = dFx/dx + dFy/dy < 0 (Sink)`
              : `curl(F) = (dFy/dx - dFx/dy) k_hat != 0 (Rotation)`
      }
      metrics={[
        { label: "Active Operator", value: mode.toUpperCase(), tone: "cobalt" },
        { label: "Divergence Sign", value: mode === "source" ? "Positive (+)" : mode === "sink" ? "Negative (-)" : "Zero", tone: mode === "source" ? "green" : mode === "sink" ? "amber" : "slate" },
        { label: "Curl (Spin)", value: mode === "curl" ? "Counterclockwise" : "Irrotational (0)", tone: mode === "curl" ? "cobalt" : "slate" },
        { label: "Field Scale", value: `${strength.toFixed(1)}x`, tone: "slate" },
      ]}
      explanation={explainMap[mode]}
    >
      <svg viewBox="0 0 760 300" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="vf-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#1B3B8C" />
          </marker>
        </defs>

        {mode === "gradient" && (
          <>
            {[0, 1, 2, 3, 4].map((band) => (
              <rect
                key={band}
                x={60 + band * 128}
                y={24}
                width={128}
                height={252}
                fill="#EFF4FC"
                opacity={0.18 + band * 0.16}
              />
            ))}
            <text x="80" y="46" fontSize="10.5" fontWeight="700" fill="#475569">Low Value</text>
            <text x="680" y="46" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#1B3B8C">High Value</text>
          </>
        )}

        {/* Vector Grid */}
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const x = 100 + c * 70;
            const y = 52 + r * 50;
            const f = getField(x, y);
            const mag = Math.hypot(f.vx, f.vy) || 1;
            const len = Math.min(26, 12 + mag * 9);
            const ex = x + (f.vx / mag) * len;
            const ey = y + (f.vy / mag) * len;
            return (
              <line
                key={`${r}-${c}`}
                x1={x}
                y1={y}
                x2={ex}
                y2={ey}
                stroke="#1B3B8C"
                strokeWidth="1.7"
                opacity="0.72"
                markerEnd="url(#vf-arr)"
              />
            );
          })
        )}

        {/* Center marker for radial / curl modes */}
        {mode !== "gradient" && (
          <circle
            cx={cx}
            cy={cy}
            r="10"
            fill={mode === "source" ? "#15803D" : mode === "sink" ? "#B45309" : "#1B3B8C"}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        )}

        {/* Drifting test particles */}
        {particles.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r="4.5"
            fill="#15803D"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        ))}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 3.1: Synchronized x-t, v-t & a-t Motion Graphs
// ---------------------------------------------------------------------------

export function MotionGraphsSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [u, setU] = useState(2);
  const [accel, setAccel] = useState(1.5);
  const { time, reset } = useSimClock(playing, speed, 1);

  const tMax = 6;
  const tCur = time % tMax;
  const xCur = u * tCur + 0.5 * accel * tCur * tCur;
  const vCur = u + accel * tCur;

  const cartFrac = Math.max(0, Math.min(1, xCur / 42));
  const cartX = 76 + cartFrac * 608;

  const samplePts = (fn: (tt: number) => number, x0: number, y0: number, w: number, h: number, minY: number, maxY: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const tt = (i / 40) * tCur;
      const val = fn(tt);
      const px = x0 + (tt / tMax) * w;
      const normY = (val - minY) / (maxY - minY);
      const py = y0 + h - Math.max(0, Math.min(1, normY)) * h;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const xGraphPts = samplePts((tt) => u * tt + 0.5 * accel * tt * tt, 44, 152, 200, 108, -10, 50);
  const vGraphPts = samplePts((tt) => u + accel * tt, 280, 152, 200, 108, -6, 18);
  const aGraphPts = samplePts(() => accel, 516, 152, 200, 108, -4, 4);

  const vZeroY = 152 + 108 - ((0 - -6) / 24) * 108;
  const shadeEndX = 280 + (tCur / tMax) * 200;
  const shadeStartY = 152 + 108 - ((u + 6) / 24) * 108;
  const shadeEndY = 152 + 108 - ((vCur + 6) / 24) * 108;

  return (
    <PhysicsSimulationCard
      code="3.1"
      title="Synchronized x-t, v-t & a-t Motion Graphs"
      subtitle="Watch the moving cart synchronize live with position, velocity, and acceleration plots—including shaded displacement area under v-t."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setU(2);
        setAccel(1.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Initial Velocity (u)" value={u} min={-2} max={8} step={0.5} unit="m/s" onChange={setU} />
          <SimSlider label="Constant Acceleration (a)" value={accel} min={-2} max={3} step={0.5} unit="m/s^2" onChange={setAccel} />
        </div>
      }
      formulaReadout={`t = ${tCur.toFixed(2)} s  |  x(t) = ${xCur.toFixed(2)} m  |  v(t) = ${vCur.toFixed(2)} m/s  |  a = ${accel.toFixed(1)} m/s^2`}
      metrics={[
        { label: "Time (t)", value: `${tCur.toFixed(2)} s`, tone: "slate" },
        { label: "Position x(t)", value: `${xCur.toFixed(2)} m`, tone: "cobalt" },
        { label: "Velocity v(t)", value: `${vCur.toFixed(2)} m/s`, tone: "green" },
        { label: "Acceleration a", value: `${accel.toFixed(1)} m/s^2`, tone: "amber" },
      ]}
      explanation="The slope of the x-t curve at any instant equals velocity v(t). The shaded area beneath the v-t line from 0 to t equals total displacement x(t), while the flat a-t line shows constant acceleration."
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Top Track */}
        <text x="380" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Live Cart Track (x = 0 to 42 m)
        </text>
        <line x1="60" y1="86" x2="700" y2="86" stroke="#0F172A" strokeWidth="2.4" />
        {[0, 10, 20, 30, 40].map((mark) => {
          const mx = 76 + (mark / 42) * 608;
          return (
            <g key={mark}>
              <line x1={mx} y1="86" x2={mx} y2="95" stroke="#475569" strokeWidth="1.5" />
              <text x={mx} y="108" textAnchor="middle" fontSize="9.5" fill="#475569">{mark}m</text>
            </g>
          );
        })}
        <rect x={cartX - 20} y="56" width="40" height="24" rx="4" fill="#1B3B8C" />
        <circle cx={cartX - 11} cy="82" r="5" fill="#0F172A" />
        <circle cx={cartX + 11} cy="82" r="5" fill="#0F172A" />

        {/* Three Synchronized Graphs */}
        {[
          { x: 44, title: "x-t (Slope = v)", color: "#1B3B8C" },
          { x: 280, title: "v-t (Area = x)", color: "#15803D" },
          { x: 516, title: "a-t (Constant)", color: "#B45309" },
        ].map((g) => (
          <g key={g.title}>
            <rect x={g.x} y="152" width="200" height="108" rx="4" fill="#FAF9F6" stroke="#CBD5E1" />
            <text x={g.x + 100} y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill={g.color}>
              {g.title}
            </text>
          </g>
        ))}

        {/* Shaded displacement area under v-t */}
        <polygon
          points={`280,${vZeroY} 280,${shadeStartY} ${shadeEndX},${shadeEndY} ${shadeEndX},${vZeroY}`}
          fill="#DCFCE7"
          opacity="0.75"
        />
        <line x1="280" y1={vZeroY} x2="480" y2={vZeroY} stroke="#94A3B8" strokeDasharray="3 3" />

        <polyline fill="none" stroke="#1B3B8C" strokeWidth="2.4" points={xGraphPts} />
        <polyline fill="none" stroke="#15803D" strokeWidth="2.4" points={vGraphPts} />
        <polyline fill="none" stroke="#B45309" strokeWidth="2.4" points={aGraphPts} />

        <text x="380" y="282" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          Horizontal axis: time t = 0 to {tMax} s across all three synchronized graphs
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 3.2: Uniform Acceleration & Free-Fall Strobe Tower
// ---------------------------------------------------------------------------

export function FreeFallStrobeSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [u, setU] = useState(0);
  const [body, setBody] = useState<"earth" | "moon" | "mars">("earth");
  const { time, reset } = useSimClock(playing, speed, 1);

  const g = body === "earth" ? 9.81 : body === "moon" ? 1.62 : 3.71;
  const maxHeightM = 120;
  // Exact total fall time solving 0.5*g*t^2 + u*t - maxHeightM = 0
  const tFall = (-u + Math.sqrt(u * u + 2 * g * maxHeightM)) / g;
  const tCur = time % (tFall + 0.6);
  const tClamped = Math.min(tCur, tFall);
  const sCur = u * tClamped + 0.5 * g * tClamped * tClamped;
  const vCur = u + g * tClamped;

  const towerTop = 44;
  const towerH = 226;
  const yFromS = (s: number) => towerTop + Math.min(1, s / maxHeightM) * towerH;

  const strobeTimes: number[] = [];
  for (let ts = 0; ts <= tClamped; ts += 0.5) {
    strobeTimes.push(ts);
  }

  return (
    <PhysicsSimulationCard
      code="3.2"
      title="Uniform Acceleration & Free-Fall Strobe Tower"
      subtitle="Drop strobe snapshots every 0.5 s under Earth, Mars, or Moon gravity to see why distance grows quadratically with time."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setU(0);
        setBody("earth");
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <SimSlider label="Initial Downward Velocity (u)" value={u} min={0} max={18} step={1} unit="m/s" onChange={setU} />
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={body === "earth"} onClick={() => setBody("earth")}>Earth (9.81)</SimModeButton>
            <SimModeButton active={body === "mars"} onClick={() => setBody("mars")}>Mars (3.71)</SimModeButton>
            <SimModeButton active={body === "moon"} onClick={() => setBody("moon")}>Moon (1.62)</SimModeButton>
          </div>
        </div>
      }
      formulaReadout={`s = ut + 1/2 g t^2 = ${sCur.toFixed(1)} m  |  v = u + g t = ${vCur.toFixed(1)} m/s  |  t_fall = ${tFall.toFixed(2)} s`}
      metrics={[
        { label: "Gravity (g)", value: `${g.toFixed(2)} m/s^2`, tone: body === "earth" ? "cobalt" : body === "mars" ? "amber" : "slate" },
        { label: "Drop Distance (s)", value: `${sCur.toFixed(1)} m`, tone: "green" },
        { label: "Instant Speed (v)", value: `${vCur.toFixed(1)} m/s`, tone: "cobalt" },
        { label: "Impact Time", value: `${tFall.toFixed(2)} s`, tone: "amber" },
      ]}
      explanation="Every 0.5 s flash captures a wider vertical gap than the previous interval because velocity increases linearly (v = u + gt), causing distance fallen to scale quadratically (s ~ t^2)."
    >
      <svg viewBox="0 0 760 300" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Tower structure */}
        <rect x="200" y={towerTop} width="32" height={towerH} fill="#FAF9F6" stroke="#64748B" strokeWidth="1.8" />
        <line x1="160" y1={towerTop + towerH} x2="640" y2={towerTop + towerH} stroke="#0F172A" strokeWidth="2.8" />
        {[0, 30, 60, 90, 120].map((m) => (
          <g key={m}>
            <line x1="232" y1={yFromS(m)} x2="246" y2={yFromS(m)} stroke="#475569" strokeWidth="1.4" />
            <text x="190" y={yFromS(m) + 4} textAnchor="end" fontSize="10" fill="#475569">{m} m</text>
          </g>
        ))}

        {/* Strobe snapshot rings every 0.5 s */}
        {strobeTimes.map((ts, idx) => {
          const s = u * ts + 0.5 * g * ts * ts;
          const sy = yFromS(s);
          return (
            <g key={ts}>
              <circle cx="320" cy={sy} r="8" fill="#DBEAFE" stroke="#1B3B8C" strokeWidth="1.4" opacity="0.7" />
              <line x1="334" y1={sy} x2="365" y2={sy} stroke="#CBD5E1" strokeDasharray="3 2" />
              <text x="372" y={sy + 4} fontSize="9.5" fill="#334155">
                t = {ts.toFixed(1)} s ({s.toFixed(1)} m)
              </text>
              {idx > 0 && (
                <rect
                  x="275"
                  y={yFromS(u * (ts - 0.5) + 0.5 * g * (ts - 0.5) * (ts - 0.5))}
                  width="6"
                  height={Math.max(2, sy - yFromS(u * (ts - 0.5) + 0.5 * g * (ts - 0.5) * (ts - 0.5)))}
                  fill="#15803D"
                  opacity="0.55"
                />
              )}
            </g>
          );
        })}

        {/* Active Falling Sphere */}
        <circle cx="320" cy={yFromS(sCur)} r="10.5" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />

        <rect x="505" y="64" width="215" height="90" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="612" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Strobe Interval = 0.50 s
        </text>
        <text x="612" y="109" textAnchor="middle" fontSize="10.5" fill="#15803D">
          Green bars show distance gained
        </text>
        <text x="612" y="126" textAnchor="middle" fontSize="10.5" fill="#15803D">
          during each 0.5 s flash
        </text>
        <text x="612" y="144" textAnchor="middle" fontSize="10" fill="#64748B">
          Notice 1 : 3 : 5 odd-number spacing when u = 0
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 3.3: Projectile Motion & Complementary Angles Lab
// ---------------------------------------------------------------------------

export function ProjectileLabSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [v0, setV0] = useState(28);
  const [angleDeg, setAngleDeg] = useState(32);
  const [h0, setH0] = useState(0);
  const [showComp, setShowComp] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1);

  const calc = (angDeg: number) => {
    const rad = (angDeg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const vy0 = v0 * Math.sin(rad);
    const tFlight = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G_EARTH * h0)) / G_EARTH;
    const hMax = h0 + (vy0 * vy0) / (2 * G_EARTH);
    const range = vx * tFlight;
    return { vx, vy0, tFlight, hMax, range };
  };

  const main = calc(angleDeg);
  const compDeg = 90 - angleDeg;
  const comp = calc(compDeg);

  const maxRange = Math.max(main.range, showComp ? comp.range : 0, 120);
  const maxHeight = Math.max(main.hMax, showComp ? comp.hMax : 0, 50);

  const ox = 72;
  const groundY = 252;
  const scaleX = 630 / maxRange;
  const scaleY = 195 / maxHeight;

  const tCur = time % (main.tFlight + 0.6);
  const tClamped = Math.min(tCur, main.tFlight);
  const bx = main.vx * tClamped;
  const by = Math.max(0, h0 + main.vy0 * tClamped - 0.5 * G_EARTH * tClamped * tClamped);
  const vyCur = main.vy0 - G_EARTH * tClamped;

  const buildPath = (p: ReturnType<typeof calc>) => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const tt = (i / 50) * p.tFlight;
      const x = ox + p.vx * tt * scaleX;
      const y = groundY - Math.max(0, h0 + p.vy0 * tt - 0.5 * G_EARTH * tt * tt) * scaleY;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const cx = ox + bx * scaleX;
  const cy = groundY - by * scaleY;

  return (
    <PhysicsSimulationCard
      code="3.3"
      title="Projectile Motion & Complementary Angles Lab"
      subtitle="Explore parabolic flight with live v_x / v_y arrows and compare any launch angle against its complementary (90 - theta) ghost arc."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setV0(28);
        setAngleDeg(32);
        setH0(0);
        setShowComp(true);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center">
          <SimSlider label="Launch Speed (v0)" value={v0} min={12} max={42} step={1} unit="m/s" onChange={setV0} />
          <SimSlider label="Launch Angle" value={angleDeg} min={15} max={75} step={1} unit="deg" onChange={setAngleDeg} />
          <SimSlider label="Initial Height (h0)" value={h0} min={0} max={20} step={1} unit="m" onChange={setH0} />
          <SimModeButton active={showComp} onClick={() => setShowComp((v) => !v)}>
            {showComp ? `Ghost ${compDeg} deg ON` : "Show 90 - theta"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`T = ${main.tFlight.toFixed(2)} s  |  H_max = ${main.hMax.toFixed(1)} m  |  R = ${main.range.toFixed(1)} m`}
      metrics={[
        { label: "Flight Time (T)", value: `${main.tFlight.toFixed(2)} s`, tone: "slate" },
        { label: "Max Height (H)", value: `${main.hMax.toFixed(1)} m`, tone: "cobalt" },
        { label: "Range (R)", value: `${main.range.toFixed(1)} m`, tone: "green" },
        { label: `Ghost (${compDeg} deg) R`, value: `${comp.range.toFixed(1)} m`, tone: "amber" },
      ]}
      explanation="Horizontal velocity v_x remains constant while gravity changes v_y steadily by -9.81 m/s^2. On level ground (h0 = 0), complementary angles like 32 deg and 58 deg yield identical range because sin(2 theta) = sin(180 - 2 theta)."
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="pj-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
          <marker id="pj-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#B45309" />
          </marker>
        </defs>
        {/* Ground & Platform */}
        <line x1="36" y1={groundY} x2="726" y2={groundY} stroke="#0F172A" strokeWidth="2.4" />
        {h0 > 0 && (
          <rect x={ox - 24} y={groundY - h0 * scaleY} width="24" height={h0 * scaleY} fill="#CBD5E1" stroke="#475569" />
        )}

        {/* Complementary Ghost Arc */}
        {showComp && (
          <path d={buildPath(comp)} fill="none" stroke="#B45309" strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />
        )}

        {/* Main Arc */}
        <path d={buildPath(main)} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />

        {/* Velocity components on moving projectile */}
        <line x1={cx} y1={cy} x2={cx + main.vx * 1.4} y2={cy} stroke="#15803D" strokeWidth="2.2" markerEnd="url(#pj-g)" />
        <line x1={cx} y1={cy} x2={cx} y2={cy - vyCur * 1.4} stroke="#B45309" strokeWidth="2.2" markerEnd="url(#pj-a)" />
        <circle cx={cx} cy={cy} r="7.5" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />

        <text x={ox + main.range * scaleX} y={groundY + 18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">
          R = {main.range.toFixed(1)} m
        </text>
        <text x="580" y="34" fontSize="10.5" fontWeight="700" fill="#15803D">Green: v_x (constant)</text>
        <text x="580" y="50" fontSize="10.5" fontWeight="700" fill="#B45309">Amber: v_y (changes)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 3.4: Uniform Circular Motion & Centripetal Acceleration
// ---------------------------------------------------------------------------

export function CircularMotionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [omega, setOmega] = useState(2.2);
  const [radiusM, setRadiusM] = useState(2.0);
  const { time, reset } = useSimClock(playing, speed, 1);

  const theta = time * omega;
  const vTan = omega * radiusM;
  const aCent = omega * omega * radiusM;
  const period = (2 * Math.PI) / omega;

  const cx = 310;
  const cy = 152;
  const rPx = 42 + (radiusM / 3.5) * 76;
  const mx = cx + rPx * Math.cos(theta);
  const my = cy - rPx * Math.sin(theta);

  // Tangent unit vector (counterclockwise)
  const tx = -Math.sin(theta);
  const ty = -Math.cos(theta);
  const vLen = Math.min(72, 24 + vTan * 6);
  const aLen = Math.min(68, 20 + aCent * 2.4);

  // Inward radial unit vector
  const rx = -Math.cos(theta);
  const ry = Math.sin(theta);

  return (
    <PhysicsSimulationCard
      code="3.4"
      title="Uniform Circular Motion & Centripetal Acceleration"
      subtitle="Trace an orbiting mass with live tangential velocity v and inward centripetal acceleration a_c as angular speed omega and radius r change."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setOmega(2.2);
        setRadiusM(2.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Angular Speed (omega)" value={omega} min={0.6} max={4.5} step={0.1} unit="rad/s" onChange={setOmega} />
          <SimSlider label="Orbit Radius (r)" value={radiusM} min={0.8} max={3.5} step={0.1} unit="m" onChange={setRadiusM} />
        </div>
      }
      formulaReadout={`v = omega r = ${vTan.toFixed(2)} m/s  |  a_c = v^2 / r = omega^2 r = ${aCent.toFixed(2)} m/s^2`}
      metrics={[
        { label: "Tangential Speed (v)", value: `${vTan.toFixed(2)} m/s`, tone: "green" },
        { label: "Centripetal a_c", value: `${aCent.toFixed(2)} m/s^2`, tone: "amber" },
        { label: "Period (T)", value: `${period.toFixed(2)} s`, tone: "cobalt" },
        { label: "Angle Swept", value: `${((theta * 180) / Math.PI % 360).toFixed(0)} deg`, tone: "slate" },
      ]}
      explanation="Even when speed |v| stays steady, the velocity arrow constantly turns direction. That continuous inward bending requires acceleration a_c pointing strictly toward the center, perpendicular to v at every instant."
    >
      <svg viewBox="0 0 760 304" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="cm-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#15803D" />
          </marker>
          <marker id="cm-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
          </marker>
        </defs>

        {/* Orbit ring */}
        <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 4" />
        <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#1B3B8C" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="5" fill="#0F172A" />

        {/* Right-angle marker hint & vectors */}
        <line x1={mx} y1={my} x2={mx + tx * vLen} y2={my + ty * vLen} stroke="#15803D" strokeWidth="2.8" markerEnd="url(#cm-g)" />
        <line x1={mx} y1={my} x2={mx + rx * aLen} y2={my + ry * aLen} stroke="#B45309" strokeWidth="2.8" markerEnd="url(#cm-a)" />
        <circle cx={mx} cy={my} r="10" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />

        {/* Right-hand legend card */}
        <rect x="498" y="68" width="230" height="168" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="613" y="96" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Vector Geometry Check
        </text>
        <text x="518" y="124" fontSize="11" fontWeight="700" fill="#15803D">
          Green (v): tangent to orbit
        </text>
        <text x="518" y="144" fontSize="10.5" fill="#475569">
          v = {vTan.toFixed(2)} m/s
        </text>
        <text x="518" y="174" fontSize="11" fontWeight="700" fill="#B45309">
          Amber (a_c): toward center
        </text>
        <text x="518" y="194" fontSize="10.5" fill="#475569">
          a_c = {aCent.toFixed(2)} m/s^2
        </text>
        <text x="518" y="218" fontSize="10.5" fontWeight="600" fill="#1B3B8C">
          Angle between v and a_c = 90 deg
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}
