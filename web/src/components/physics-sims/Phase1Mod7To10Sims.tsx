"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const G = 9.81;
const R_GAS = 8.314;

// ---------------------------------------------------------------------------
// 7.1: Hooke's Law & Stress-Strain Tensile Curve Lab
// ---------------------------------------------------------------------------

function stressFromStrain(epsPct: number): number {
  if (epsPct <= 0.25) return epsPct * 800; // Elastic linear region up to 200 MPa
  if (epsPct <= 0.45) return 200 + (epsPct - 0.25) * 200; // Elastic limit -> yield 240 MPa
  if (epsPct <= 1.2) return 240 + Math.sin(((epsPct - 0.45) / 0.75) * (Math.PI / 2)) * 160; // Strain hardening -> UTS 400 MPa
  return Math.max(290, 400 - (epsPct - 1.2) * 220); // Necking -> fracture
}

export function StressStrainSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [manualStrain, setManualStrain] = useState(0.2);
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const strainPct = playing ? (0.04 + ((time * 0.45) % 1.6)) : manualStrain;
  const stressMPa = stressFromStrain(strainPct);
  const youngGPa = 80.0;

  const region =
    strainPct <= 0.25
      ? "Proportional Limit (Hooke's Law)"
      : strainPct <= 0.45
        ? "Yield Zone (Permanent Set)"
        : strainPct <= 1.2
          ? "Strain Hardening to UTS"
          : strainPct < 1.62
            ? "Necking Region"
            : "Fracture Point";

  const curvePts = Array.from({ length: 65 }).map((_, i) => {
    const e = (i / 64) * 1.65;
    const s = stressFromStrain(e);
    return `${(325 + (e / 1.7) * 385).toFixed(1)},${(236 - (s / 440) * 176).toFixed(1)}`;
  }).join(" ");

  const px = 325 + (strainPct / 1.7) * 385;
  const py = 236 - (stressMPa / 440) * 176;
  const wireLen = 84 + strainPct * 52;
  const neckFactor = strainPct > 1.2 ? Math.max(0.45, 1 - (strainPct - 1.2) * 0.9) : Math.max(0.84, 1 - strainPct * 0.08);

  return (
    <PhysicsSimulationCard
      code="7.1"
      title="Hooke's Law & Stress-Strain Tensile Curve Lab"
      subtitle="Stretch a steel test wire and trace the curve from linear elasticity through yield, ultimate tensile strength, necking, and fracture."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setManualStrain(0.2);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider
          label="Applied Strain (%)"
          value={strainPct}
          min={0.02}
          max={1.65}
          step={0.01}
          unit="%"
          decimals={2}
          onChange={(v) => {
            setPlaying(false);
            setManualStrain(v);
          }}
        />
      }
      formulaReadout={`sigma = ${stressMPa.toFixed(0)} MPa  |  epsilon = ${strainPct.toFixed(2)}%  |  Y_elastic = ${youngGPa.toFixed(1)} GPa`}
      metrics={[
        { label: "Engineering Stress", value: `${stressMPa.toFixed(0)} MPa`, tone: "cobalt" },
        { label: "Strain (dL / L)", value: `${strainPct.toFixed(2)}%`, tone: "slate" },
        { label: "Material Regime", value: region.split(" ")[0], tone: strainPct <= 0.25 ? "green" : strainPct <= 1.2 ? "amber" : "amber" },
        { label: "UTS Peak", value: "400 MPa", tone: "green" },
      ]}
      explanation={`${region}. Below 0.25% strain, stress is strictly proportional to strain (Hooke's Law) and unloading restores the wire completely. Beyond yield, atomic planes slip permanently until necking leads to fracture.`}
    >
      <svg viewBox="0 0 760 282" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Left: Wire under tension */}
        <rect x="78" y="34" width="128" height="16" fill="#334155" />
        <rect
          x={142 - 14 * neckFactor}
          y="50"
          width={28 * neckFactor}
          height={wireLen}
          rx="4"
          fill={strainPct > 1.2 ? "#FEF3C7" : "#DBEAFE"}
          stroke={strainPct > 1.2 ? "#B45309" : "#1B3B8C"}
          strokeWidth="2"
        />
        <rect x="114" y={50 + wireLen} width="56" height="28" rx="4" fill="#0F172A" />
        <text x="142" y={68 + wireLen} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
          Load
        </text>
        <text x="142" y="262" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          {region}
        </text>

        {/* Right: Stress-Strain Curve */}
        <line x1="325" y1="236" x2="720" y2="236" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="325" y1="44" x2="325" y2="236" stroke="#0F172A" strokeWidth="1.8" />
        <polyline points={curvePts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <circle cx={px} cy={py} r="7" fill={strainPct <= 0.25 ? "#15803D" : "#B45309"} stroke="#FFFFFF" strokeWidth="2" />
        <text x="382" y="138" fontSize="9.5" fontWeight="700" fill="#15803D">Yield</text>
        <text x="598" y="64" fontSize="9.5" fontWeight="700" fill="#1B3B8C">UTS (400 MPa)</text>
        <text x="698" y="128" fontSize="9.5" fontWeight="700" fill="#B45309">Fracture</text>
        <text x="720" y="254" textAnchor="end" fontSize="10" fill="#475569">Strain epsilon (%)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 7.2: Elastic Moduli (Young's, Bulk, Rigidity) & Poisson's Ratio
// ---------------------------------------------------------------------------

export function ElasticModuliSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"young" | "bulk" | "shear">("young");
  const [intensity, setIntensity] = useState(0.7);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const osc = playing ? (0.5 + 0.5 * Math.sin(time * 2.2)) * intensity : intensity;
  const poisson = 0.30;
  const strainLong = osc * 0.24;
  const strainLat = poisson * strainLong;

  const explain =
    mode === "young"
      ? "Young's modulus Y governs lengthwise stretching. Because Poisson's ratio sigma > 0, pulling a bar longer automatically pinches its width thinner."
      : mode === "bulk"
        ? "Bulk modulus B resists uniform hydrostatic pressure from every face, compressing volume V without altering shape."
        : "Rigidity (shear) modulus G measures resistance to sliding parallel layers across each other by a shear angle phi.";

  return (
    <PhysicsSimulationCard
      code="7.2"
      title="Elastic Moduli (Young's, Bulk, Rigidity) & Poisson's Ratio"
      subtitle="Switch between axial elongation, hydrostatic compression, and shear deformation to compare Y, B, G, and Poisson's ratio."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("young");
        setIntensity(0.7);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "young"} onClick={() => setMode("young")}>Young&apos;s + Poisson</SimModeButton>
            <SimModeButton active={mode === "bulk"} onClick={() => setMode("bulk")}>Bulk (Hydrostatic)</SimModeButton>
            <SimModeButton active={mode === "shear"} onClick={() => setMode("shear")}>Shear (Rigidity)</SimModeButton>
          </div>
          <SimSlider label="Applied Load Intensity" value={intensity} min={0.1} max={1.0} step={0.05} unit="x" decimals={2} onChange={setIntensity} />
        </div>
      }
      formulaReadout={
        mode === "young"
          ? `sigma = |dD/D| / |dL/L| = ${poisson.toFixed(2)}  |  Long. Strain = ${(strainLong * 100).toFixed(1)}%`
          : mode === "bulk"
            ? `B = -dP / (dV/V)  |  Volume reduction = ${(osc * 28).toFixed(1)}%`
            : `G = (F/A) / phi  |  Shear angle phi = ${(osc * 18).toFixed(1)} deg`
      }
      metrics={[
        { label: "Active Modulus", value: mode === "young" ? "Young's (Y)" : mode === "bulk" ? "Bulk (B)" : "Rigidity (G)", tone: "cobalt" },
        { label: "Poisson's Ratio", value: "0.30 (steel)", tone: "slate" },
        { label: "Deformation", value: mode === "young" ? `+${(strainLong * 100).toFixed(1)}% L` : mode === "bulk" ? `-${(osc * 28).toFixed(1)}% V` : `${(osc * 18).toFixed(1)} deg`, tone: "amber" },
        { label: "Restores When Free", value: "Elastic", tone: "green" },
      ]}
      explanation={explain}
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "young" && (
          <>
            <rect x="260" y="96" width="240" height="72" fill="none" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.6" />
            <rect
              x={260 - strainLong * 140}
              y={96 + strainLat * 120}
              width={240 + strainLong * 280}
              height={72 - strainLat * 240}
              rx="4"
              fill="#EFF4FC"
              stroke="#1B3B8C"
              strokeWidth="2.4"
            />
            <text x="380" y="136" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">
              Stretches Longer, Thins Laterally
            </text>
            <text x="380" y="218" textAnchor="middle" fontSize="10.5" fill="#475569">
              Dashed = original bar | Solid = deformed bar
            </text>
          </>
        )}

        {mode === "bulk" && (
          <>
            <rect x="290" y="54" width="180" height="156" fill="none" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.6" />
            <rect
              x={290 + osc * 28}
              y={54 + osc * 24}
              width={180 - osc * 56}
              height={156 - osc * 48}
              rx="6"
              fill="#F0FDF4"
              stroke="#15803D"
              strokeWidth="2.4"
            />
            <text x="380" y="136" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">
              Uniform Compression
            </text>
            <text x="380" y="236" textAnchor="middle" fontSize="10.5" fill="#475569">
              Pressure pushes equally on all faces
            </text>
          </>
        )}

        {mode === "shear" && (
          <>
            <rect x="290" y="72" width="180" height="130" fill="none" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.6" />
            <polygon
              points={`290,202 470,202 ${470 + osc * 62},72 ${290 + osc * 62},72`}
              fill="#FFFBEB"
              stroke="#B45309"
              strokeWidth="2.4"
            />
            <text x="380" y="142" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">
              Shear Angle phi = {(osc * 18).toFixed(1)} deg
            </text>
            <text x="380" y="234" textAnchor="middle" fontSize="10.5" fill="#475569">
              Bottom face fixed; top face slides tangentially
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 7.3: Surface Tension, Contact Angle & Capillary Rise
// ---------------------------------------------------------------------------

export function CapillaryRiseSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [radiusMm, setRadiusMm] = useState(0.5);
  const [liquid, setLiquid] = useState<"water" | "mercury">("water");
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const r = playing ? (0.2 + 0.65 * (0.5 + 0.5 * Math.sin(time))) : radiusMm;
  const T = liquid === "water" ? 0.0728 : 0.485;
  const rho = liquid === "water" ? 1000 : 13600;
  const thetaDeg = liquid === "water" ? 8 : 140;
  const hMeters = (2 * T * Math.cos((thetaDeg * Math.PI) / 180)) / ((r / 1000) * rho * G);
  const hMm = hMeters * 1000;

  const baseLiquidY = 178;
  const clampedPx = Math.max(-72, Math.min(115, hMm * 1.9));
  const meniscusY = baseLiquidY - clampedPx;
  const tubeW = 16 + r * 36;
  const cx = 380;

  return (
    <PhysicsSimulationCard
      code="7.3"
      title="Surface Tension, Contact Angle & Capillary Rise"
      subtitle="Narrow the glass tube radius or switch between wetting Water and non-wetting Mercury to compare rise versus depression."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setRadiusMm(0.5);
        setLiquid("water");
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <SimSlider label="Capillary Tube Radius (r)" value={r} min={0.2} max={1.5} step={0.05} unit="mm" decimals={2} onChange={(v) => { setPlaying(false); setRadiusMm(v); }} />
          <div className="flex gap-1.5">
            <SimModeButton active={liquid === "water"} onClick={() => setLiquid("water")}>Water (theta = 8 deg)</SimModeButton>
            <SimModeButton active={liquid === "mercury"} onClick={() => setLiquid("mercury")}>Mercury (theta = 140 deg)</SimModeButton>
          </div>
        </div>
      }
      formulaReadout={`h = 2 T cos theta / (r rho g) = ${hMm.toFixed(1)} mm`}
      metrics={[
        { label: "Liquid Level (h)", value: `${hMm >= 0 ? "+" : ""}${hMm.toFixed(1)} mm`, tone: hMm >= 0 ? "cobalt" : "amber" },
        { label: "Meniscus Shape", value: liquid === "water" ? "Concave (Rise)" : "Convex (Drop)", tone: liquid === "water" ? "cobalt" : "amber" },
        { label: "Surface Tension (T)", value: `${T.toFixed(4)} N/m`, tone: "slate" },
        { label: "Contact Angle", value: `${thetaDeg} deg`, tone: "green" },
      ]}
      explanation="Adhesion between water and glass pulls the meniscus upward along the walls (theta < 90 deg), creating rise proportional to 1/r. In mercury, cohesion exceeds adhesion (theta > 90 deg), so cos theta is negative and the column depresses below the bath level."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Beaker & bath */}
        <rect x="210" y={baseLiquidY} width="340" height="80" fill={liquid === "water" ? "#DBEAFE" : "#E2E8F0"} />
        <path d="M 210 112 V 258 H 550 V 112" fill="none" stroke="#0F172A" strokeWidth="2.4" />

        {/* Liquid inside capillary tube */}
        <rect
          x={cx - tubeW / 2}
          y={meniscusY}
          width={tubeW}
          height={258 - meniscusY}
          fill={liquid === "water" ? "#93C5FD" : "#94A3B8"}
        />
        {/* Meniscus curve */}
        <path
          d={`M ${cx - tubeW / 2} ${meniscusY + (liquid === "water" ? -8 : 8)} Q ${cx} ${meniscusY + (liquid === "water" ? 10 : -12)} ${cx + tubeW / 2} ${meniscusY + (liquid === "water" ? -8 : 8)}`}
          fill="none"
          stroke={liquid === "water" ? "#1B3B8C" : "#334155"}
          strokeWidth="2.4"
        />
        {/* Glass walls */}
        <line x1={cx - tubeW / 2} y1="36" x2={cx - tubeW / 2} y2="238" stroke="#0F172A" strokeWidth="2.4" />
        <line x1={cx + tubeW / 2} y1="36" x2={cx + tubeW / 2} y2="238" stroke="#0F172A" strokeWidth="2.4" />

        <line x1="210" y1={baseLiquidY} x2="550" y2={baseLiquidY} stroke="#64748B" strokeDasharray="4 3" />
        <text x={cx + tubeW / 2 + 16} y={meniscusY + 4} fontSize="11" fontWeight="700" fill={liquid === "water" ? "#1B3B8C" : "#B45309"}>
          h = {hMm >= 0 ? "+" : ""}{hMm.toFixed(1)} mm
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 7.4 (Sim 1): Stokes' Law & Terminal Velocity Column
// ---------------------------------------------------------------------------

export function TerminalVelocitySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [viscosity, setViscosity] = useState(0.8);
  const [radiusMm, setRadiusMm] = useState(6);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const rhoS = 7800; // steel
  const rhoF = 1260; // glycerin-like
  const r = radiusMm / 1000;
  const vol = (4 / 3) * Math.PI * r * r * r;
  const mg = vol * rhoS * G;
  const buoy = vol * rhoF * G;
  const vt = (2 * r * r * (rhoS - rhoF) * G) / (9 * viscosity);
  const tau = vt / G;
  const tCur = time % (tau * 5 + 1.2);
  const vNow = vt * (1 - Math.exp(-tCur / Math.max(0.05, tau)));
  const dragNow = 6 * Math.PI * viscosity * r * vNow;
  const yFrac = Math.min(1, tCur / Math.max(0.8, tau * 4.5));
  const yBall = 56 + yFrac * 195;

  return (
    <PhysicsSimulationCard
      code="7.4"
      title="Stokes' Law & Terminal Velocity Column"
      subtitle="Drop a steel sphere through viscous liquid and watch upward drag 6 pi eta r v grow until net force reaches zero."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setViscosity(0.8);
        setRadiusMm(6);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Fluid Viscosity (eta)" value={viscosity} min={0.2} max={2.0} step={0.1} unit="Pa s" onChange={setViscosity} />
          <SimSlider label="Sphere Radius (r)" value={radiusMm} min={3} max={10} step={0.5} unit="mm" onChange={setRadiusMm} />
        </div>
      }
      formulaReadout={`v_t = 2 r^2 (rho_s - rho_f) g / (9 eta) = ${vt.toFixed(3)} m/s  |  v(t) = ${vNow.toFixed(3)} m/s`}
      metrics={[
        { label: "Terminal Speed (v_t)", value: `${vt.toFixed(3)} m/s`, tone: "cobalt" },
        { label: "Current Speed (v)", value: `${vNow.toFixed(3)} m/s`, tone: "green" },
        { label: "Drag / (W - B)", value: `${Math.min(100, (dragNow / Math.max(1e-6, mg - buoy)) * 100).toFixed(0)}%`, tone: "amber" },
        { label: "Viscosity (eta)", value: `${viscosity.toFixed(1)} Pa s`, tone: "slate" },
      ]}
      explanation="At release, drag is zero so gravity pulls the sphere downward rapidly. As speed rises, Stokes drag (6 pi eta r v) grows until Drag + Buoyancy exactly balances Weight, locking the fall at constant terminal velocity v_t."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="tv-c" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#1B3B8C" />
          </marker>
          <marker id="tv-g" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#15803D" />
          </marker>
        </defs>
        <rect x="200" y="34" width="120" height="232" rx="6" fill="#EFF4FC" stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="260" cy={yBall} r={8 + radiusMm * 0.9} fill="#334155" stroke="#FFFFFF" strokeWidth="1.5" />
        <line x1="260" y1={yBall} x2="260" y2={yBall + 38} stroke="#1B3B8C" strokeWidth="2.4" markerEnd="url(#tv-c)" />
        <line x1="260" y1={yBall} x2="260" y2={yBall - Math.max(8, (vNow / Math.max(vt, 0.01)) * 38)} stroke="#15803D" strokeWidth="2.4" markerEnd="url(#tv-g)" />

        <text x="415" y="96" fontSize="11.5" fontWeight="700" fill="#0F172A">Balance Equation at Terminal Speed</text>
        <text x="415" y="128" fontSize="11" fill="#1B3B8C">Downward Weight: mg = {(mg * 1000).toFixed(1)} mN</text>
        <text x="415" y="152" fontSize="11" fill="#475569">Upward Buoyancy: B = {(buoy * 1000).toFixed(1)} mN</text>
        <text x="415" y="176" fontSize="11" fontWeight="700" fill="#15803D">Viscous Drag now: {(dragNow * 1000).toFixed(1)} mN</text>
        <text x="415" y="210" fontSize="10.5" fill="#B45309">
          {vNow >= vt * 0.97 ? "Terminal velocity reached (a = 0)" : "Accelerating toward terminal velocity..."}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 7.4 (Sim 2): Bernoulli's Venturi Pipe Flow
// ---------------------------------------------------------------------------

export function VenturiPipeSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [v1, setV1] = useState(2.0);
  const [narrowRatio, setNarrowRatio] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 1);

  const a1 = 1.0;
  const a2 = narrowRatio;
  const v2 = (v1 * a1) / a2;
  const rho = 1000;
  const deltaP = 0.5 * rho * (v2 * v2 - v1 * v1); // Pa

  const h1 = 96;
  const h2 = Math.max(22, 96 - deltaP / 180);

  return (
    <PhysicsSimulationCard
      code="7.4"
      title="Bernoulli's Venturi Pipe Flow"
      subtitle="Constrict the pipe throat to accelerate streamlines via continuity (A1 v1 = A2 v2) and watch manometer pressure drop."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setV1(2.0);
        setNarrowRatio(0.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Inlet Flow Speed (v1)" value={v1} min={0.8} max={3.5} step={0.1} unit="m/s" onChange={setV1} />
          <SimSlider label="Throat Area Ratio (A2 / A1)" value={narrowRatio} min={0.35} max={0.85} step={0.05} unit="x" decimals={2} onChange={setNarrowRatio} />
        </div>
      }
      formulaReadout={`v2 = v1 (A1/A2) = ${v2.toFixed(2)} m/s  |  P1 - P2 = 1/2 rho (v2^2 - v1^2) = ${(deltaP / 1000).toFixed(2)} kPa`}
      metrics={[
        { label: "Inlet Speed (v1)", value: `${v1.toFixed(2)} m/s`, tone: "cobalt" },
        { label: "Throat Speed (v2)", value: `${v2.toFixed(2)} m/s`, tone: "amber" },
        { label: "Pressure Drop (dP)", value: `${(deltaP / 1000).toFixed(2)} kPa`, tone: "green" },
        { label: "Flow Continuity", value: "A1 v1 = A2 v2", tone: "slate" },
      ]}
      explanation="Water is incompressible, so squeezing it through a narrower throat forces it to speed up. By Bernoulli's energy balance (P + 1/2 rho v^2 = const), higher kinetic speed lowers static pressure—shown directly by the lower throat column."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Manometer Tubes */}
        <rect x="172" y={176 - h1} width="24" height={h1} fill="#93C5FD" stroke="#1B3B8C" strokeWidth="1.5" />
        <rect x="368" y={176 - h2} width="24" height={h2} fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
        <text x="184" y={168 - h1} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">P1 (High)</text>
        <text x="380" y={168 - h2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">P2 (Low)</text>

        {/* Venturi Pipe */}
        <path
          d={`M 60 148 H 250 L 330 ${186 - 38 * narrowRatio} H 430 L 510 148 H 700 V 224 H 510 L 430 ${186 + 38 * narrowRatio} H 330 L 250 224 H 60 Z`}
          fill="#EFF4FC"
          stroke="#0F172A"
          strokeWidth="2.2"
        />

        {/* Animated Streamline tracer dots */}
        {Array.from({ length: 14 }).map((_, i) => {
          const p = ((time * (0.28 * v1) + i / 14) % 1);
          const x = 70 + p * 620;
          const isThroat = x >= 330 && x <= 430;
          const ySpread = isThroat ? narrowRatio * 20 : 20;
          return (
            <circle
              key={i}
              cx={x}
              cy={186 + (i % 3 - 1) * ySpread}
              r="3.8"
              fill={isThroat ? "#B45309" : "#1B3B8C"}
            />
          );
        })}
        <text x="380" y="256" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          Faster throat speed ({v2.toFixed(2)} m/s) pulls down static pressure by {(deltaP / 1000).toFixed(2)} kPa
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 8.1: Simple Harmonic Motion & Restoring Force
// ---------------------------------------------------------------------------

export function ShmRestoringSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [ampCm, setAmpCm] = useState(12);
  const [kConst, setKConst] = useState(25);
  const { time, reset } = useSimClock(playing, speed, 1);

  const mass = 1.0;
  const omega = Math.sqrt(kConst / mass);
  const xCm = ampCm * Math.cos(time * omega * 0.65);
  const forceN = -kConst * (xCm / 100);

  const eqX = 430;
  const bx = eqX + xCm * 11;

  const coils = 10;
  const springPath = (() => {
    const startX = 96;
    const step = (bx - startX) / coils;
    const pts = [`M ${startX} 148`];
    for (let i = 0; i < coils; i++) {
      pts.push(`L ${(startX + step * (i + 0.25)).toFixed(1)} 132`);
      pts.push(`L ${(startX + step * (i + 0.75)).toFixed(1)} 164`);
    }
    pts.push(`L ${bx} 148`);
    return pts.join(" ");
  })();

  return (
    <PhysicsSimulationCard
      code="8.1"
      title="Simple Harmonic Motion & Restoring Force"
      subtitle="Watch the restoring spring force F = -k x always point straight back toward equilibrium x = 0."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAmpCm(12);
        setKConst(25);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Amplitude (A)" value={ampCm} min={4} max={18} step={1} unit="cm" onChange={setAmpCm} />
          <SimSlider label="Spring Constant (k)" value={kConst} min={10} max={60} step={1} unit="N/m" onChange={setKConst} />
        </div>
      }
      formulaReadout={`F = -k x = -${kConst} * (${(xCm / 100).toFixed(3)}) = ${forceN.toFixed(2)} N  |  omega = ${omega.toFixed(2)} rad/s`}
      metrics={[
        { label: "Displacement (x)", value: `${xCm >= 0 ? "+" : ""}${xCm.toFixed(1)} cm`, tone: "cobalt" },
        { label: "Restoring Force (F)", value: `${forceN >= 0 ? "+" : ""}${forceN.toFixed(2)} N`, tone: "amber" },
        { label: "Angular Freq (omega)", value: `${omega.toFixed(2)} rad/s`, tone: "green" },
        { label: "Sign Relation", value: "Always opposite x", tone: "slate" },
      ]}
      explanation="The minus sign in F = -kx guarantees restoring behavior: stretching right (+x) creates a leftward pull (-F), and compressing left (-x) creates a rightward push (+F)."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="shm-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
          </marker>
        </defs>
        <rect x="74" y="106" width="22" height="86" fill="#334155" />
        <line x1="96" y1="176" x2="690" y2="176" stroke="#0F172A" strokeWidth="2.4" />
        <line x1={eqX} y1="68" x2={eqX} y2="196" stroke="#15803D" strokeDasharray="5 3" strokeWidth="2" />
        <text x={eqX} y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Equilibrium x = 0</text>
        <path d={springPath} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <rect x={bx} y="122" width="52" height="52" rx="5" fill="#1B3B8C" />
        <text x={bx + 26} y="152" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">1 kg</text>
        {Math.abs(forceN) > 0.2 && (
          <line
            x1={bx + 26}
            y1="100"
            x2={bx + 26 + forceN * 14}
            y2="100"
            stroke="#B45309"
            strokeWidth="3"
            markerEnd="url(#shm-a)"
          />
        )}
        <text x="380" y="226" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
          Amber arrow shows F = -k x pointing back toward x = 0
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 8.2: SHM Reference Circle & Synchronized x(t), v(t), a(t) Traces
// ---------------------------------------------------------------------------

export function ShmPhasorSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [freqHz, setFreqHz] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 1);

  const omega = 2 * Math.PI * freqHz;
  const phase = time * omega;
  const cx = 138;
  const cy = 152;
  const R = 74;
  const px = cx + R * Math.cos(phase);
  const py = cy - R * Math.sin(phase);

  const xVal = Math.sin(phase);
  const vVal = Math.cos(phase);
  const aVal = -Math.sin(phase);

  const makeWave = (fn: (p: number) => number, yBase: number, amp: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const f = i / 60;
      const p = phase - f * Math.PI * 3;
      pts.push(`${(280 + f * 435).toFixed(1)},${(yBase - fn(p) * amp).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <PhysicsSimulationCard
      code="8.2"
      title="SHM Reference Circle & Synchronized x(t), v(t), a(t) Traces"
      subtitle="See how uniform circular rotation projects directly onto sine waves for displacement, velocity (90 deg ahead), and acceleration (180 deg opposite)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFreqHz(0.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Oscillation Frequency (f)" value={freqHz} min={0.2} max={1.4} step={0.1} unit="Hz" onChange={setFreqHz} />
      }
      formulaReadout={`x = A sin(omega t)  |  v = A omega cos(omega t) (+90 deg)  |  a = -omega^2 x (180 deg)`}
      metrics={[
        { label: "Phase Angle", value: `${(((phase * 180) / Math.PI) % 360).toFixed(0)} deg`, tone: "slate" },
        { label: "x / A (Sine)", value: xVal.toFixed(2), tone: "cobalt" },
        { label: "v / v_max (Cos)", value: vVal.toFixed(2), tone: "green" },
        { label: "a / a_max (-Sin)", value: aVal.toFixed(2), tone: "amber" },
      ]}
      explanation="Projecting the tip of a steadily rotating phasor onto the vertical axis generates x(t). Velocity peaks as the mass crosses zero (90 deg phase lead), while acceleration peaks opposite x at both turning points (180 deg phase shift)."
    >
      <svg viewBox="0 0 760 304" className="block h-auto w-full bg-[#FFFFFF]">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#CBD5E1" strokeWidth="2" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#1B3B8C" strokeWidth="2.4" />
        <circle cx={px} cy={py} r="7" fill="#1B3B8C" />
        <line x1={px} y1={py} x2="280" y2={76 - xVal * 26} stroke="#94A3B8" strokeDasharray="3 3" />

        <text x="280" y="42" fontSize="10.5" fontWeight="700" fill="#1B3B8C">x(t) — Displacement</text>
        <polyline points={makeWave(Math.sin, 76, 26)} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />

        <text x="280" y="128" fontSize="10.5" fontWeight="700" fill="#15803D">v(t) — Velocity (+90 deg)</text>
        <polyline points={makeWave(Math.cos, 162, 26)} fill="none" stroke="#15803D" strokeWidth="2.4" />

        <text x="280" y="214" fontSize="10.5" fontWeight="700" fill="#B45309">a(t) — Acceleration (180 deg)</text>
        <polyline points={makeWave((p) => -Math.sin(p), 248, 26)} fill="none" stroke="#B45309" strokeWidth="2.4" />
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 8.3: Energy Exchange in Simple Harmonic Motion
// ---------------------------------------------------------------------------

export function ShmEnergySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [ampCm, setAmpCm] = useState(14);
  const [kConst, setKConst] = useState(40);
  const { time, reset } = useSimClock(playing, speed, 1);

  const A = ampCm / 100;
  const x = A * Math.cos(time * 2.2);
  const eTot = 0.5 * kConst * A * A;
  const uNow = 0.5 * kConst * x * x;
  const kNow = Math.max(0, eTot - uNow);

  const cx = 380;
  const baseY = 232;
  const wHalf = 220;
  const hPlot = 165;

  const uCurve = Array.from({ length: 49 }).map((_, i) => {
    const f = -1 + (i / 24);
    return `${(cx + f * wHalf).toFixed(1)},${(baseY - f * f * hPlot).toFixed(1)}`;
  }).join(" ");
  const kCurve = Array.from({ length: 49 }).map((_, i) => {
    const f = -1 + (i / 24);
    return `${(cx + f * wHalf).toFixed(1)},${(baseY - (1 - f * f) * hPlot).toFixed(1)}`;
  }).join(" ");

  const xPx = cx + (x / A) * wHalf;

  return (
    <PhysicsSimulationCard
      code="8.3"
      title="Energy Exchange in Simple Harmonic Motion"
      subtitle="Track the opposing parabolas K(x) and U(x) summing to constant total mechanical energy E = 1/2 k A^2."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAmpCm(14);
        setKConst(40);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Amplitude (A)" value={ampCm} min={6} max={20} step={1} unit="cm" onChange={setAmpCm} />
          <SimSlider label="Spring Constant (k)" value={kConst} min={20} max={80} step={2} unit="N/m" onChange={setKConst} />
        </div>
      }
      formulaReadout={`E = 1/2 k A^2 = ${eTot.toFixed(3)} J  |  K = ${kNow.toFixed(3)} J  |  U = ${uNow.toFixed(3)} J`}
      metrics={[
        { label: "Total Energy (E)", value: `${eTot.toFixed(3)} J`, tone: "slate" },
        { label: "Kinetic K(x)", value: `${kNow.toFixed(3)} J`, tone: "cobalt" },
        { label: "Potential U(x)", value: `${uNow.toFixed(3)} J`, tone: "green" },
        { label: "Equal K = U At", value: `±${(ampCm / Math.SQRT2).toFixed(1)} cm`, tone: "amber" },
      ]}
      explanation="At x = ±A velocity drops to zero so all energy is stored as elastic potential U. Passing x = 0 converts all energy into kinetic K. The two curves cross exactly at x = ±A / sqrt(2)."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1={cx - wHalf - 20} y1={baseY} x2={cx + wHalf + 20} y2={baseY} stroke="#0F172A" strokeWidth="1.8" />
        <line x1={cx - wHalf} y1={baseY - hPlot} x2={cx + wHalf} y2={baseY - hPlot} stroke="#64748B" strokeDasharray="5 4" strokeWidth="1.8" />
        <polyline points={uCurve} fill="none" stroke="#15803D" strokeWidth="2.6" />
        <polyline points={kCurve} fill="none" stroke="#1B3B8C" strokeWidth="2.6" />
        <line x1={xPx} y1={baseY - hPlot} x2={xPx} y2={baseY} stroke="#B45309" strokeDasharray="3 3" strokeWidth="1.8" />
        <circle cx={xPx} cy={baseY - (kNow / eTot) * hPlot} r="6.5" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={xPx} cy={baseY - (uNow / eTot) * hPlot} r="6.5" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x={cx + wHalf + 8} y={baseY - hPlot + 4} fontSize="10" fontWeight="700" fill="#475569">E_tot</text>
        <text x={cx} y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Blue: K(x) | Green: U(x) | Dashed: Constant Total E
        </text>
        <text x={cx - wHalf} y="252" textAnchor="middle" fontSize="10" fill="#475569">-A</text>
        <text x={cx} y="252" textAnchor="middle" fontSize="10" fill="#475569">0</text>
        <text x={cx + wHalf} y="252" textAnchor="middle" fontSize="10" fill="#475569">+A</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 8.4 (Sim 1): Simple Pendulum & Altitude/Mine Clock Shift
// ---------------------------------------------------------------------------

export function PendulumClockSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [lengthM, setLengthM] = useState(0.994);
  const [loc, setLoc] = useState<"sea" | "mountain" | "mine">("sea");
  const { time, reset } = useSimClock(playing, speed, 1);

  const gLocal = loc === "sea" ? 9.81 : loc === "mountain" ? 9.792 : 9.798;
  const period = 2 * Math.PI * Math.sqrt(lengthM / gLocal);
  const refPeriod = 2 * Math.PI * Math.sqrt(lengthM / 9.81);
  const secLostPerDay = 86400 * (1 - refPeriod / period);

  const omega = (2 * Math.PI) / period;
  const theta = 0.34 * Math.cos(time * omega * 1.4);
  const pivotX = 240;
  const pivotY = 44;
  const lPx = 95 + lengthM * 92;
  const bx = pivotX + lPx * Math.sin(theta);
  const by = pivotY + lPx * Math.cos(theta);

  return (
    <PhysicsSimulationCard
      code="8.4"
      title="Simple Pendulum & Altitude/Mine Clock Shift"
      subtitle="Move a pendulum clock from sea level to a high mountain or deep mine to see how lower g slows its period and loses seconds per day."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setLengthM(0.994);
        setLoc("sea");
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <SimSlider label="Pendulum Length (L)" value={lengthM} min={0.4} max={1.5} step={0.01} unit="m" decimals={2} onChange={setLengthM} />
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={loc === "sea"} onClick={() => setLoc("sea")}>Sea Level (9.81)</SimModeButton>
            <SimModeButton active={loc === "mountain"} onClick={() => setLoc("mountain")}>Mountain 6km (9.792)</SimModeButton>
            <SimModeButton active={loc === "mine"} onClick={() => setLoc("mine")}>Mine 8km (9.798)</SimModeButton>
          </div>
        </div>
      }
      formulaReadout={`T = 2 pi sqrt(L / g) = ${period.toFixed(4)} s  |  Drift vs Sea Level: ${secLostPerDay.toFixed(1)} s/day lost`}
      metrics={[
        { label: "Local Gravity (g)", value: `${gLocal.toFixed(3)} m/s^2`, tone: "cobalt" },
        { label: "Period (T)", value: `${period.toFixed(4)} s`, tone: "green" },
        { label: "Clock Drift / Day", value: `${secLostPerDay.toFixed(1)} s lost`, tone: secLostPerDay > 1 ? "amber" : "green" },
        { label: "Length (L)", value: `${lengthM.toFixed(2)} m`, tone: "slate" },
      ]}
      explanation="Because gravity weakens both high above sea level and deep inside a mine, the restoring pull weakens slightly—lengthening T and causing a pendulum clock calibrated at sea level to run slow."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="150" y1={pivotY} x2="330" y2={pivotY} stroke="#0F172A" strokeWidth="4" />
        <line x1={pivotX} y1={pivotY} x2={bx} y2={by} stroke="#475569" strokeWidth="2.4" />
        <circle cx={pivotX} cy={pivotY} r="5" fill="#0F172A" />
        <circle cx={bx} cy={by} r="15" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />

        <rect x="430" y="70" width="270" height="145" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="565" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Daily Clock Accuracy</text>
        <text x="565" y="138" textAnchor="middle" fontSize="22" fontWeight="700" fill={secLostPerDay > 1 ? "#B45309" : "#15803D"}>
          {secLostPerDay > 1 ? `-${secLostPerDay.toFixed(1)} s / day` : "0.0 s / day"}
        </text>
        <text x="565" y="170" textAnchor="middle" fontSize="10.5" fill="#475569">
          {loc === "sea" ? "Calibrated reference (g = 9.810)" : loc === "mountain" ? "Higher altitude lowers g via 1/r^2" : "Deeper shaft lowers enclosed mass g"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 8.4 (Sim 2): Series vs. Parallel Spring-Mass Oscillator
// ---------------------------------------------------------------------------

export function SeriesParallelSpringSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [k1, setK1] = useState(30);
  const [k2, setK2] = useState(30);
  const { time, reset } = useSimClock(playing, speed, 1);

  const m = 1.0;
  const kSer = (k1 * k2) / (k1 + k2);
  const kPar = k1 + k2;
  const tSer = 2 * Math.PI * Math.sqrt(m / kSer);
  const tPar = 2 * Math.PI * Math.sqrt(m / kPar);

  const ySer = 148 + 42 * Math.cos(time * Math.sqrt(kSer / m) * 0.65);
  const yPar = 148 + 42 * Math.cos(time * Math.sqrt(kPar / m) * 0.65);

  return (
    <PhysicsSimulationCard
      code="8.4"
      title="Series vs. Parallel Spring-Mass Oscillator"
      subtitle="Compare identical springs wired end-to-end (softer, slower) versus side-by-side (stiffer, faster)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setK1(30);
        setK2(30);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Spring Constant k1" value={k1} min={10} max={60} step={2} unit="N/m" onChange={setK1} />
          <SimSlider label="Spring Constant k2" value={k2} min={10} max={60} step={2} unit="N/m" onChange={setK2} />
        </div>
      }
      formulaReadout={`k_series = ${kSer.toFixed(1)} N/m (T = ${tSer.toFixed(2)} s)  |  k_parallel = ${kPar.toFixed(1)} N/m (T = ${tPar.toFixed(2)} s)`}
      metrics={[
        { label: "k_series", value: `${kSer.toFixed(1)} N/m`, tone: "amber" },
        { label: "Period (Series)", value: `${tSer.toFixed(2)} s`, tone: "amber" },
        { label: "k_parallel", value: `${kPar.toFixed(1)} N/m`, tone: "green" },
        { label: "Period (Parallel)", value: `${tPar.toFixed(2)} s`, tone: "green" },
      ]}
      explanation="Springs in series share the same force while their extensions add—making the pair softer and slowing oscillation. Springs in parallel share the same stretch while forces add—stiffening the system and speeding up oscillation."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="380" y1="22" x2="380" y2="244" stroke="#E2E8F0" />
        {/* Series (Left) */}
        <text x="190" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">
          Series (Softer, k = {kSer.toFixed(1)} N/m)
        </text>
        <line x1="120" y1="48" x2="260" y2="48" stroke="#0F172A" strokeWidth="3.2" />
        <line x1="190" y1="48" x2="190" y2={ySer - 20} stroke="#B45309" strokeWidth="3" strokeDasharray="6 4" />
        <rect x="164" y={ySer - 20} width="52" height="36" rx="5" fill="#B45309" />
        <text x="190" y={ySer + 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">1 kg</text>

        {/* Parallel (Right) */}
        <text x="570" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">
          Parallel (Stiffer, k = {kPar.toFixed(1)} N/m)
        </text>
        <line x1="500" y1="48" x2="640" y2="48" stroke="#0F172A" strokeWidth="3.2" />
        <line x1="552" y1="48" x2="552" y2={yPar - 20} stroke="#15803D" strokeWidth="3" strokeDasharray="6 4" />
        <line x1="588" y1="48" x2="588" y2={yPar - 20} stroke="#15803D" strokeWidth="3" strokeDasharray="6 4" />
        <rect x="544" y={yPar - 20} width="52" height="36" rx="5" fill="#15803D" />
        <text x="570" y={yPar + 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">1 kg</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 9.1: Transverse vs. Longitudinal Progressive Wave
// ---------------------------------------------------------------------------

export function ProgressiveWaveSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"transverse" | "longitudinal">("transverse");
  const [amp, setAmp] = useState(38);
  const [freq, setFreq] = useState(1.2);
  const [lambdaPx, setLambdaPx] = useState(180);
  const { time, reset } = useSimClock(playing, speed, 1);

  const vPx = freq * lambdaPx;
  const wavePts = Array.from({ length: 65 }).map((_, i) => {
    const x = 60 + (i / 64) * 640;
    const y = 148 - amp * Math.sin((2 * Math.PI * (x - 60)) / lambdaPx - 2 * Math.PI * freq * time * 0.6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="9.1"
      title="Transverse vs. Longitudinal Progressive Wave"
      subtitle="Switch between perpendicular crest/trough waves and longitudinal sound compressions/rarefactions while adjusting A, f, and wavelength."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("transverse");
        setAmp(38);
        setFreq(1.2);
        setLambdaPx(180);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-[auto_1fr_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "transverse"} onClick={() => setMode("transverse")}>Transverse</SimModeButton>
            <SimModeButton active={mode === "longitudinal"} onClick={() => setMode("longitudinal")}>Longitudinal</SimModeButton>
          </div>
          <SimSlider label="Amplitude (A)" value={amp} min={16} max={56} step={2} unit="px" onChange={setAmp} />
          <SimSlider label="Frequency (f)" value={freq} min={0.4} max={2.4} step={0.1} unit="Hz" onChange={setFreq} />
          <SimSlider label="Wavelength (lambda)" value={lambdaPx} min={100} max={280} step={10} unit="px" onChange={setLambdaPx} />
        </div>
      }
      formulaReadout={`v = f * lambda = ${freq.toFixed(1)} * ${(lambdaPx / 100).toFixed(2)} = ${(vPx / 100).toFixed(2)} m/s`}
      metrics={[
        { label: "Wave Mode", value: mode === "transverse" ? "Transverse" : "Longitudinal", tone: "cobalt" },
        { label: "Frequency (f)", value: `${freq.toFixed(1)} Hz`, tone: "slate" },
        { label: "Wavelength", value: `${(lambdaPx / 100).toFixed(2)} m`, tone: "green" },
        { label: "Wave Speed (v)", value: `${(vPx / 100).toFixed(2)} m/s`, tone: "amber" },
      ]}
      explanation={
        mode === "transverse"
          ? "In transverse waves (like strings or light), particles vibrate perpendicular to energy travel—creating crests and troughs."
          : "In longitudinal waves (like sound in air), particles vibrate back and forth parallel to energy travel—creating dense compressions and sparse rarefactions."
      }
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "transverse" ? (
          <>
            <line x1="60" y1="148" x2="700" y2="148" stroke="#CBD5E1" strokeDasharray="4 4" />
            <polyline points={wavePts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
            {Array.from({ length: 13 }).map((_, idx) => {
              const x = 60 + idx * 52;
              const y = 148 - amp * Math.sin((2 * Math.PI * (x - 60)) / lambdaPx - 2 * Math.PI * freq * time * 0.6);
              return <circle key={idx} cx={x} cy={y} r="5.5" fill={idx === 4 ? "#B45309" : "#15803D"} />;
            })}
            <text x="380" y="246" textAnchor="middle" fontSize="10.5" fill="#475569">
              Amber dot vibrates purely up &amp; down while crests travel rightward
            </text>
          </>
        ) : (
          <>
            {Array.from({ length: 24 }).map((_, idx) => {
              const baseX = 76 + idx * 26;
              const disp = (amp * 0.42) * Math.sin((2 * Math.PI * (baseX - 60)) / lambdaPx - 2 * Math.PI * freq * time * 0.6);
              return (
                <g key={idx}>
                  <line x1={baseX + disp} y1="88" x2={baseX + disp} y2="206" stroke={idx === 8 ? "#B45309" : "#1B3B8C"} strokeWidth={idx === 8 ? 3.2 : 1.8} />
                  <circle cx={baseX + disp} cy="148" r={idx === 8 ? 5.5 : 3.5} fill={idx === 8 ? "#B45309" : "#15803D"} />
                </g>
              );
            })}
            <text x="380" y="246" textAnchor="middle" fontSize="10.5" fill="#475569">
              Closely bunched lines = Compression | Spread-out lines = Rarefaction
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 9.2: Superposition & Standing Wave Harmonics
// ---------------------------------------------------------------------------

export function StandingWaveSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [harmonic, setHarmonic] = useState(2);
  const { time, reset } = useSimClock(playing, speed, 1);

  const lPx = 620;
  const x0 = 70;
  const yMid = 152;
  const amp = 56;
  const omega = 2.6;

  const rightPts: string[] = [];
  const leftPts: string[] = [];
  const sumPts: string[] = [];

  for (let i = 0; i <= 70; i++) {
    const f = i / 70;
    const x = x0 + f * lPx;
    const kX = harmonic * Math.PI * f;
    const wR = Math.sin(kX - omega * time) * (amp * 0.45);
    const wL = Math.sin(kX + omega * time) * (amp * 0.45);
    rightPts.push(`${x.toFixed(1)},${(yMid - wR).toFixed(1)}`);
    leftPts.push(`${x.toFixed(1)},${(yMid - wL).toFixed(1)}`);
    sumPts.push(`${x.toFixed(1)},${(yMid - (wR + wL)).toFixed(1)}`);
  }

  return (
    <PhysicsSimulationCard
      code="9.2"
      title="Superposition & Standing Wave Harmonics"
      subtitle="Watch two opposing waves add together to form stationary Nodes (zero motion) and Antinodes (peak oscillation)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setHarmonic(2);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#475569]">Harmonic n:</span>
          {[1, 2, 3, 4].map((n) => (
            <SimModeButton key={n} active={harmonic === n} onClick={() => setHarmonic(n)}>
              n = {n} ({n === 1 ? "Fundamental" : `${n} Loops`})
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`y = 2A sin(n pi x / L) cos(omega t)  |  Nodes = ${harmonic + 1}, Antinodes = ${harmonic}`}
      metrics={[
        { label: "Harmonic (n)", value: `n = ${harmonic}`, tone: "cobalt" },
        { label: "Nodes (Fixed)", value: `${harmonic + 1}`, tone: "amber" },
        { label: "Antinodes (Peak)", value: `${harmonic}`, tone: "green" },
        { label: "Wavelength", value: `2L / ${harmonic}`, tone: "slate" },
      ]}
      explanation="Opposing waves of equal amplitude and frequency interfere destructively at fixed Nodes and constructively at Antinodes, trapping vibration energy in place instead of carrying crests across the string."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1={x0} y1={yMid} x2={x0 + lPx} y2={yMid} stroke="#CBD5E1" strokeDasharray="4 4" />
        <polyline points={rightPts.join(" ")} fill="none" stroke="#93C5FD" strokeWidth="1.4" strokeDasharray="4 3" />
        <polyline points={leftPts.join(" ")} fill="none" stroke="#BBF7D0" strokeWidth="1.4" strokeDasharray="4 3" />
        <polyline points={sumPts.join(" ")} fill="none" stroke="#1B3B8C" strokeWidth="3.2" />

        {/* Highlight Nodes */}
        {Array.from({ length: harmonic + 1 }).map((_, idx) => (
          <circle key={`n-${idx}`} cx={x0 + (idx / harmonic) * lPx} cy={yMid} r="6.5" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
        ))}
        {/* Highlight Antinodes */}
        {Array.from({ length: harmonic }).map((_, idx) => (
          <text key={`a-${idx}`} x={x0 + ((idx + 0.5) / harmonic) * lPx} y={yMid - amp - 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">
            A
          </text>
        ))}
        <text x="380" y="262" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          Amber dots: Nodes (always zero) | Solid Cobalt: Resultant standing wave
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 9.3: Acoustic Beats & Driven Resonance Lab
// ---------------------------------------------------------------------------

export function BeatsResonanceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"beats" | "resonance">("beats");
  const [f1, setF1] = useState(256);
  const [f2, setF2] = useState(260);
  const { time, reset } = useSimClock(playing, speed, 1);

  const fBeat = Math.abs(f1 - f2);
  const fDrive = f2;
  const fNat = f1;
  const resAmp = 1 / Math.sqrt(Math.pow(fDrive - fNat, 2) + 9);

  const beatPts = Array.from({ length: 120 }).map((_, i) => {
    const t = i / 120;
    const carrier = Math.sin(2 * Math.PI * 18 * t - time * 2);
    const env = Math.cos(Math.PI * Math.max(1, fBeat) * t - time * 1.2);
    return `${(60 + t * 640).toFixed(1)},${(148 - 64 * env * carrier).toFixed(1)}`;
  }).join(" ");

  const envTop = Array.from({ length: 80 }).map((_, i) => {
    const t = i / 79;
    const env = Math.abs(Math.cos(Math.PI * Math.max(1, fBeat) * t - time * 1.2));
    return `${(60 + t * 640).toFixed(1)},${(148 - 66 * env).toFixed(1)}`;
  }).join(" ");

  const resPts = Array.from({ length: 80 }).map((_, i) => {
    const freq = 236 + (i / 79) * 40;
    const amp = 1 / Math.sqrt(Math.pow(freq - fNat, 2) + 9);
    return `${(60 + (i / 79) * 640).toFixed(1)},${(236 - amp * 480).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="9.3"
      title="Acoustic Beats & Driven Resonance Lab"
      subtitle="Combine two close frequencies to see the pulsing beat envelope, or switch to Resonance to tune driving frequency onto natural frequency."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("beats");
        setF1(256);
        setF2(260);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "beats"} onClick={() => setMode("beats")}>Acoustic Beats</SimModeButton>
            <SimModeButton active={mode === "resonance"} onClick={() => setMode("resonance")}>Resonance Peak</SimModeButton>
          </div>
          <SimSlider label={mode === "beats" ? "Frequency f1" : "Natural f0"} value={f1} min={248} max={264} step={1} unit="Hz" onChange={setF1} />
          <SimSlider label={mode === "beats" ? "Frequency f2" : "Driving f"} value={f2} min={240} max={272} step={1} unit="Hz" onChange={setF2} />
        </div>
      }
      formulaReadout={
        mode === "beats"
          ? `f_beat = |f1 - f2| = |${f1} - ${f2}| = ${fBeat} Hz`
          : `Mismatch |f - f0| = ${Math.abs(f2 - f1)} Hz  |  Relative Amplitude = ${(resAmp * 3).toFixed(2)}`
      }
      metrics={[
        { label: "Beat Frequency", value: `${fBeat} Hz`, tone: fBeat <= 6 ? "green" : "amber" },
        { label: "Tone 1 / f0", value: `${f1} Hz`, tone: "cobalt" },
        { label: "Tone 2 / Drive", value: `${f2} Hz`, tone: "slate" },
        { label: "Resonance Match", value: fBeat === 0 ? "Exact Peak!" : `${fBeat} Hz off`, tone: fBeat === 0 ? "green" : "amber" },
      ]}
      explanation={
        mode === "beats"
          ? "Two slightly mismatched notes drift in and out of phase, producing loud-soft pulses at f_beat = |f1 - f2|. Musicians tune strings until the audible beat vanishes to zero."
          : "Matching the driving frequency closely to the oscillator's natural frequency feeds energy in phase every cycle, producing a tall resonance peak."
      }
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "beats" ? (
          <>
            <line x1="60" y1="148" x2="700" y2="148" stroke="#E2E8F0" />
            <polyline points={beatPts} fill="none" stroke="#1B3B8C" strokeWidth="1.8" />
            <polyline points={envTop} fill="none" stroke="#B45309" strokeWidth="2.2" strokeDasharray="5 3" />
            <text x="380" y="252" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
              Dashed Amber Envelope: Pulsing loudness at {fBeat} beats/second
            </text>
          </>
        ) : (
          <>
            <line x1="60" y1="236" x2="700" y2="236" stroke="#0F172A" strokeWidth="1.8" />
            <polyline points={resPts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
            <circle
              cx={60 + ((fDrive - 236) / 40) * 640}
              cy={236 - resAmp * 480}
              r="7.5"
              fill={fBeat === 0 ? "#15803D" : "#B45309"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="380" y="262" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
              Slide Driving f onto {f1} Hz to hit peak resonance
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 9.4 (Sim 1): Vibrating Strings & Open/Closed Organ Pipes
// ---------------------------------------------------------------------------

export function OrganPipesSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [kind, setKind] = useState<"string" | "open" | "closed">("open");
  const [modeN, setModeN] = useState(1);
  const { time, reset } = useSimClock(playing, speed, 1);

  const safeN = kind === "closed" && modeN % 2 === 0 ? modeN + 1 : modeN;
  const vSound = kind === "string" ? 200 : 340;
  const freq = kind === "closed" ? (safeN * vSound) / 4 : (safeN * vSound) / 2;

  const wavePts = Array.from({ length: 65 }).map((_, i) => {
    const f = i / 64;
    const env =
      kind === "string"
        ? Math.sin(safeN * Math.PI * f)
        : kind === "open"
          ? Math.cos(safeN * Math.PI * f)
          : Math.cos((safeN * Math.PI * f) / 2);
    const y = 148 - 44 * env * Math.cos(time * 2.8);
    return `${(90 + f * 580).toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="9.4"
      title="Vibrating Strings & Open/Closed Organ Pipes"
      subtitle="Compare allowed standing displacement patterns across fixed strings, open-open pipes, and closed-one-end pipes."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setKind("open");
        setModeN(1);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={kind === "string"} onClick={() => setKind("string")}>Stretched String</SimModeButton>
            <SimModeButton active={kind === "open"} onClick={() => setKind("open")}>Open Pipe</SimModeButton>
            <SimModeButton active={kind === "closed"} onClick={() => setKind("closed")}>Closed Pipe (Odd)</SimModeButton>
          </div>
          <div className="flex gap-1.5">
            {(kind === "closed" ? [1, 3, 5] : [1, 2, 3]).map((n) => (
              <SimModeButton key={n} active={safeN === n} onClick={() => setModeN(n)}>
                Harmonic {n}
              </SimModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={
        kind === "closed"
          ? `Closed Pipe (L = 1 m): f_${safeN} = ${safeN} v / (4L) = ${freq.toFixed(0)} Hz`
          : `${kind === "open" ? "Open Pipe" : "String"} (L = 1 m): f_${safeN} = ${safeN} v / (2L) = ${freq.toFixed(0)} Hz`
      }
      metrics={[
        { label: "Instrument", value: kind.toUpperCase(), tone: "cobalt" },
        { label: "Active Harmonic", value: `n = ${safeN}`, tone: "amber" },
        { label: "Frequency (L=1m)", value: `${freq.toFixed(0)} Hz`, tone: "green" },
        { label: "Overtones Allowed", value: kind === "closed" ? "Odd Only" : "All Integers", tone: "slate" },
      ]}
      explanation="Boundary rules select the musical spectrum: fixed ends force Nodes (0 motion), open ends force Antinodes (max air swing), so a closed pipe can only fit odd quarter-wavelengths."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Pipe walls or string supports */}
        {kind !== "string" && (
          <>
            <line x1="90" y1="88" x2="670" y2="88" stroke="#0F172A" strokeWidth="3.5" />
            <line x1="90" y1="208" x2="670" y2="208" stroke="#0F172A" strokeWidth="3.5" />
            {kind === "closed" && (
              <line x1="670" y1="88" x2="670" y2="208" stroke="#B45309" strokeWidth="5" />
            )}
          </>
        )}
        {kind === "string" && (
          <>
            <circle cx="90" cy="148" r="7" fill="#0F172A" />
            <circle cx="670" cy="148" r="7" fill="#0F172A" />
          </>
        )}
        <line x1="90" y1="148" x2="670" y2="148" stroke="#CBD5E1" strokeDasharray="4 4" />
        <polyline points={wavePts} fill="none" stroke="#1B3B8C" strokeWidth="3.2" />
        <text x="380" y="250" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          {kind === "closed" ? "Open left end (Antinode) — Closed right wall (Node)" : kind === "open" ? "Open at both ends (Antinode at both ends)" : "Fixed at both ends (Node at both ends)"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 9.4 (Sim 2): Sound Intensity & Decibel (beta) Distance Meter
// ---------------------------------------------------------------------------

export function DecibelMeterSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [distM, setDistM] = useState(2.0);
  const [sourceW, setSourceW] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 1);

  const intensity = sourceW / (4 * Math.PI * distM * distM);
  const betaDb = 10 * Math.log10(intensity / 1e-12);
  const micX = 110 + ((distM - 1) / 15) * 560;

  return (
    <PhysicsSimulationCard
      code="9.4"
      title="Sound Intensity & Decibel (beta) Distance Meter"
      subtitle="Move the sound sensor outward to watch intensity fall as 1/r^2 while every doubling of distance trims decibels by 6 dB."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDistM(2.0);
        setSourceW(1.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Distance from Speaker (r)" value={distM} min={1} max={16} step={0.5} unit="m" onChange={setDistM} />
          <SimSlider label="Source Acoustic Power (P)" value={sourceW} min={0.1} max={4.0} step={0.1} unit="W" onChange={setSourceW} />
        </div>
      }
      formulaReadout={`I = P / (4 pi r^2) = ${intensity.toExponential(2)} W/m^2  |  beta = 10 log10(I / I0) = ${betaDb.toFixed(1)} dB`}
      metrics={[
        { label: "Distance (r)", value: `${distM.toFixed(1)} m`, tone: "slate" },
        { label: "Intensity (I)", value: `${intensity.toExponential(2)} W/m^2`, tone: "cobalt" },
        { label: "Sound Level (beta)", value: `${betaDb.toFixed(1)} dB`, tone: betaDb > 105 ? "amber" : "green" },
        { label: "At 2x Distance", value: `${(betaDb - 6.02).toFixed(1)} dB (-6 dB)`, tone: "cobalt" },
      ]}
      explanation="Spherical sound energy spreads across surface area 4 pi r^2, cutting intensity to 1/4 whenever distance doubles—which corresponds to a 10 log10(1/4) = -6.02 dB drop on the logarithmic decibel scale."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Expanding wavefront rings */}
        {[0, 1, 2, 3].map((i) => {
          const r = 24 + ((time * 90 + i * 70) % 280);
          return (
            <circle
              key={i}
              cx="96"
              cy="128"
              r={r}
              fill="none"
              stroke="#1B3B8C"
              strokeWidth="1.8"
              opacity={Math.max(0.08, 0.7 - r / 320)}
            />
          );
        })}
        <rect x="64" y="102" width="38" height="52" rx="6" fill="#1B3B8C" />
        <text x="83" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Src</text>

        {/* Microphone Sensor */}
        <line x1="96" y1="128" x2={micX} y2="128" stroke="#CBD5E1" strokeDasharray="4 4" />
        <circle cx={micX} cy="128" r="14" fill={betaDb > 105 ? "#FEF3C7" : "#F0FDF4"} stroke={betaDb > 105 ? "#B45309" : "#15803D"} strokeWidth="2.4" />
        <text x={micX} y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          {betaDb.toFixed(1)} dB
        </text>
        <text x="380" y="226" textAnchor="middle" fontSize="10.5" fill="#475569">
          Doubling distance cuts intensity to 25% (-6.02 dB).
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 10.1: Ideal Gas Laws Piston (Boyle, Charles & Pressure Law)
// ---------------------------------------------------------------------------

export function IdealGasLawsSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [law, setLaw] = useState<"boyle" | "charles" | "gaylussac">("boyle");
  const [vLiters, setVLiters] = useState(12);
  const [tempK, setTempK] = useState(300);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const nMoles = 1.0;
  const effV = playing && law !== "gaylussac" ? 8 + 10 * (0.5 + 0.5 * Math.sin(time)) : vLiters;
  const effT = law === "boyle" ? 300 : playing && law === "gaylussac" ? 250 + 220 * (0.5 + 0.5 * Math.sin(time)) : tempK;
  const effVFinal = law === "charles" ? (nMoles * R_GAS * effT) / 101.325 : effV;
  const pKpa = (nMoles * R_GAS * effT) / Math.max(2, effVFinal);

  const pistonY = 236 - Math.min(180, (effVFinal / 32) * 180);

  return (
    <PhysicsSimulationCard
      code="10.1"
      title="Ideal Gas Laws Piston (Boyle, Charles & Pressure Law)"
      subtitle="Lock T (Boyle), P (Charles), or V (Pressure Law) and manipulate the cylinder state variables obeying PV = nRT."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setLaw("boyle");
        setVLiters(12);
        setTempK(300);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={law === "boyle"} onClick={() => setLaw("boyle")}>Boyle (Lock T)</SimModeButton>
            <SimModeButton active={law === "charles"} onClick={() => setLaw("charles")}>Charles (Lock P)</SimModeButton>
            <SimModeButton active={law === "gaylussac"} onClick={() => setLaw("gaylussac")}>Pressure (Lock V)</SimModeButton>
          </div>
          {law === "boyle" ? (
            <SimSlider label="Volume (V)" value={effVFinal} min={5} max={28} step={0.5} unit="L" onChange={(v) => { setPlaying(false); setVLiters(v); }} />
          ) : (
            <SimSlider label="Temperature (T)" value={effT} min={200} max={500} step={5} unit="K" onChange={(v) => { setPlaying(false); setTempK(v); }} />
          )}
          <div className="text-xs text-[#475569]">
            n = 1.0 mol | P = {pKpa.toFixed(1)} kPa
          </div>
        </div>
      }
      formulaReadout={`P V = n R T  |  ${pKpa.toFixed(1)} kPa * ${effVFinal.toFixed(1)} L = ${effT.toFixed(0)} K * 8.314`}
      metrics={[
        { label: "Pressure (P)", value: `${pKpa.toFixed(1)} kPa`, tone: "amber" },
        { label: "Volume (V)", value: `${effVFinal.toFixed(1)} L`, tone: "cobalt" },
        { label: "Temperature (T)", value: `${effT.toFixed(0)} K`, tone: "green" },
        { label: "Locked Variable", value: law === "boyle" ? "T = 300 K" : law === "charles" ? "P = 101.3 kPa" : `V = ${effVFinal.toFixed(1)} L`, tone: "slate" },
      ]}
      explanation="Ideal gas pressure rises whenever molecules strike cylinder walls harder (higher T) or more often (smaller V). Holding any one of P, V, or T constant recovers the three classic gas laws."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="140" y={pistonY} width="120" height={236 - pistonY} fill="#EFF4FC" />
        <path d="M 140 50 V 236 H 260 V 50" fill="none" stroke="#0F172A" strokeWidth="3" />
        <rect x="140" y={pistonY - 14} width="120" height="14" rx="2" fill="#1B3B8C" />

        {Array.from({ length: 12 }).map((_, i) => {
          const px = 152 + ((i * 29 + time * (40 + effT * 0.14) * (i % 2 === 0 ? 1 : -1)) % 96 + 96) % 96;
          const hBox = Math.max(18, 224 - pistonY);
          const py = pistonY + 8 + (((i * 23 + time * (32 + effT * 0.11) * (i % 3 === 0 ? 1 : -1)) % hBox + hBox) % hBox);
          return <circle key={i} cx={px} cy={py} r="3.6" fill="#B45309" />;
        })}

        <rect x="370" y="64" width="320" height="162" rx="8" fill="#FAF9F6" stroke="#CBD5E1" />
        <text x="530" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
          Live State Reading (1.0 mol Ideal Gas)
        </text>
        <text x="530" y="132" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">
          Pressure: {pKpa.toFixed(1)} kPa
        </text>
        <text x="530" y="162" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B3B8C">
          Volume: {effVFinal.toFixed(1)} L
        </text>
        <text x="530" y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill="#15803D">
          Temperature: {effT.toFixed(0)} K
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 10.2: Kinetic Molecular Theory & RMS Speed Chamber
// ---------------------------------------------------------------------------

const GAS_SPECIES = {
  H2: { label: "H2", molarKg: 0.002, color: "#15803D" },
  N2: { label: "N2", molarKg: 0.028, color: "#1B3B8C" },
  O2: { label: "O2", molarKg: 0.032, color: "#0F172A" },
  CO2: { label: "CO2", molarKg: 0.044, color: "#B45309" },
} as const;

type GasKey = keyof typeof GAS_SPECIES;

export function RmsSpeedChamberSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [gas, setGas] = useState<GasKey>("N2");
  const [tempK, setTempK] = useState(300);
  const { time, reset } = useSimClock(playing, speed, 1);

  const spec = GAS_SPECIES[gas];
  const vRms = Math.sqrt((3 * R_GAS * tempK) / spec.molarKg);
  const animRate = vRms * 0.14;

  const boxW = 390;
  const boxH = 196;

  return (
    <PhysicsSimulationCard
      code="10.2"
      title="Kinetic Molecular Theory & RMS Speed Chamber"
      subtitle="Switch gas molar mass (H2, N2, O2, CO2) and Kelvin temperature T to observe molecular speeds obeying v_rms = sqrt(3RT/M)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setGas("N2");
        setTempK(300);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(GAS_SPECIES) as GasKey[]).map((k) => (
              <SimModeButton key={k} active={gas === k} onClick={() => setGas(k)}>
                {GAS_SPECIES[k].label} ({GAS_SPECIES[k].molarKg * 1000} g/mol)
              </SimModeButton>
            ))}
          </div>
          <SimSlider label="Temperature (T)" value={tempK} min={150} max={700} step={10} unit="K" onChange={setTempK} />
        </div>
      }
      formulaReadout={`v_rms = sqrt(3 R T / M) = ${vRms.toFixed(0)} m/s  (${gas}, ${tempK} K)`}
      metrics={[
        { label: "Gas Species", value: `${gas} (${spec.molarKg * 1000} g/mol)`, tone: "cobalt" },
        { label: "RMS Speed", value: `${vRms.toFixed(0)} m/s`, tone: "amber" },
        { label: "Avg KE / Molecule", value: `${(1.5 * 1.38e-23 * tempK * 1e21).toFixed(2)} zJ`, tone: "green" },
        { label: "Temperature (T)", value: `${tempK} K`, tone: "slate" },
      ]}
      explanation="At identical temperature, all gases share the same average kinetic energy (3/2 k_B T). Lighter H2 molecules must therefore move nearly 4.7 times faster than heavy CO2 molecules."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="64" y="34" width={boxW} height={boxH} rx="6" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
        {Array.from({ length: 18 }).map((_, idx) => {
          const sx = (idx * 53 + 21) % boxW;
          const sy = (idx * 37 + 19) % boxH;
          const vx = Math.cos(idx * 1.9);
          const vy = Math.sin(idx * 2.7);
          const rawX = (sx + vx * animRate * time) % (boxW * 2);
          const rawY = (sy + vy * animRate * time) % (boxH * 2);
          const px = 64 + (rawX < 0 ? rawX + boxW * 2 : rawX);
          const py = 34 + (rawY < 0 ? rawY + boxH * 2 : rawY);
          const bounceX = px > 64 + boxW ? 64 + boxW * 2 - (px - 64) : px;
          const bounceY = py > 34 + boxH ? 34 + boxH * 2 - (py - 34) : py;
          return (
            <circle
              key={idx}
              cx={Math.max(70, Math.min(64 + boxW - 6, bounceX))}
              cy={Math.max(40, Math.min(34 + boxH - 6, bounceY))}
              r="5"
              fill={spec.color}
            />
          );
        })}

        <rect x="492" y="54" width="212" height="156" rx="8" fill="#EFF4FC" stroke="#DBEAFE" />
        <text x="598" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">v_rms Comparison (m/s)</text>
        {(Object.keys(GAS_SPECIES) as GasKey[]).map((k, idx) => {
          const v = Math.sqrt((3 * R_GAS * tempK) / GAS_SPECIES[k].molarKg);
          const w = Math.min(168, (v / 2800) * 168);
          return (
            <g key={k}>
              <text x="510" y={116 + idx * 23} fontSize="10" fontWeight="700" fill={k === gas ? "#0F172A" : "#64748B"}>{k}</text>
              <rect x="540" y={107 + idx * 23} width={w} height="12" rx="2" fill={k === gas ? spec.color : "#CBD5E1"} />
            </g>
          );
        })}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 10.3: Degrees of Freedom & Mean Free Path Lab
// ---------------------------------------------------------------------------

export function DegreesFreePathSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [dof, setDof] = useState<3 | 5 | 6>(5);
  const [density, setDensity] = useState(12);
  const { time, reset } = useSimClock(playing, speed, 1);

  const gamma = 1 + 2 / dof;
  const relLambda = 12 / density;

  return (
    <PhysicsSimulationCard
      code="10.3"
      title="Degrees of Freedom & Mean Free Path Lab"
      subtitle="Switch gas molecular geometry (f = 3, 5, 6) to inspect heat-capacity ratio gamma while tuning density to see mean free path shrink."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDof(5);
        setDensity(12);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={dof === 3} onClick={() => setDof(3)}>Monoatomic (f=3)</SimModeButton>
            <SimModeButton active={dof === 5} onClick={() => setDof(5)}>Diatomic (f=5)</SimModeButton>
            <SimModeButton active={dof === 6} onClick={() => setDof(6)}>Polyatomic (f=6)</SimModeButton>
          </div>
          <SimSlider label="Gas Number Density" value={density} min={6} max={28} step={2} unit="particles" onChange={setDensity} />
        </div>
      }
      formulaReadout={`U = (f/2) nRT = (${dof}/2) nRT  |  gamma = 1 + 2/f = ${gamma.toFixed(3)}  |  lambda ~ 1 / n`}
      metrics={[
        { label: "Degrees of Freedom", value: `f = ${dof}`, tone: "cobalt" },
        { label: "Ratio gamma (Cp/Cv)", value: gamma.toFixed(3), tone: "green" },
        { label: "Rel. Mean Free Path", value: `${relLambda.toFixed(2)}x`, tone: "amber" },
        { label: "Equipartition", value: "1/2 k_B T per mode", tone: "slate" },
      ]}
      explanation="Every independent motion mode (translation, rotation) stores 1/2 k_B T of thermal energy. Packing more molecules into the same chamber cuts the average straight-line distance lambda between collisions."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="64" y="34" width="632" height="176" rx="6" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.2" />
        {/* Highlighted zigzag tracer path */}
        <polyline
          points={Array.from({ length: 6 }).map((_, i) => `${120 + i * (45 * relLambda)},${122 + (i % 2 === 0 ? -28 : 28)}`).join(" ")}
          fill="none"
          stroke="#B45309"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />
        {Array.from({ length: density }).map((_, idx) => {
          const x = 90 + ((idx * 67 + time * 30 * (idx % 2 === 0 ? 1 : -1)) % 580 + 580) % 580;
          const y = 52 + ((idx * 43 + time * 24 * (idx % 3 === 0 ? 1 : -1)) % 140 + 140) % 140;
          return <circle key={idx} cx={x} cy={y} r="6" fill={idx === 0 ? "#B45309" : "#1B3B8C"} opacity="0.85" />;
        })}
        <text x="380" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          {dof === 3 ? "3 translational modes" : dof === 5 ? "3 translational + 2 rotational modes" : "3 translational + 3 rotational modes"} | Dashed amber = mean free path lambda
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 10.4: Dew Point, Vapor Pressure & Relative Humidity Lab
// ---------------------------------------------------------------------------

function satVaporPressureKpa(tempC: number): number {
  // Simple Magnus-Tetens saturation curve for water vapor (kPa)
  return 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
}

export function DewPointHumiditySim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [airTempC, setAirTempC] = useState(28);
  const [dewPointC, setDewPointC] = useState(18);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const curT = playing ? (32 - ((time * 4.5) % 24)) : airTempC;
  const fActual = satVaporPressureKpa(dewPointC);
  const fSat = satVaporPressureKpa(curT);
  const rh = Math.min(100, (fActual / fSat) * 100);
  const condensing = curT <= dewPointC;

  return (
    <PhysicsSimulationCard
      code="10.4"
      title="Dew Point, Vapor Pressure & Relative Humidity Lab"
      subtitle="Cool humid air down toward its dew point and watch condensation droplets appear as Relative Humidity hits 100%."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setAirTempC(28);
        setDewPointC(18);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Air Temperature (T)" value={curT} min={8} max={38} step={0.5} unit="C" onChange={(v) => { setPlaying(false); setAirTempC(v); }} />
          <SimSlider label="Dew Point Temperature" value={dewPointC} min={8} max={26} step={0.5} unit="C" onChange={setDewPointC} />
        </div>
      }
      formulaReadout={`RH = (f / F) x 100% = (${fActual.toFixed(2)} / ${fSat.toFixed(2)}) x 100% = ${rh.toFixed(1)}%`}
      metrics={[
        { label: "Relative Humidity", value: `${rh.toFixed(1)}%`, tone: condensing ? "cobalt" : rh > 75 ? "amber" : "green" },
        { label: "Actual Vapor (f)", value: `${fActual.toFixed(2)} kPa`, tone: "slate" },
        { label: "Saturation Cap (F)", value: `${fSat.toFixed(2)} kPa`, tone: "cobalt" },
        { label: "Condensation", value: condensing ? "Dew Forming!" : "Clear Air", tone: condensing ? "amber" : "green" },
      ]}
      explanation="Warm air can hold exponentially more water vapor than cold air. Cooling air without removing moisture keeps f constant while shrinking the saturation ceiling F—driving RH up to 100% where dew droplets condense."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="80" y="38" width="250" height="186" rx="8" fill={condensing ? "#DBEAFE" : "#FAF9F6"} stroke={condensing ? "#1B3B8C" : "#CBD5E1"} strokeWidth="2.2" />
        <text x="205" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Air Chamber ({curT.toFixed(1)} C)
        </text>
        {Array.from({ length: 14 }).map((_, i) => (
          <circle
            key={i}
            cx={104 + ((i * 39) % 200)}
            cy={condensing ? 196 + (i % 2) * 14 : 92 + ((i * 23) % 98)}
            r={condensing ? 6 : 4}
            fill={condensing ? "#1B3B8C" : "#60A5FA"}
          />
        ))}
        <text x="205" y="246" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={condensing ? "#1B3B8C" : "#15803D"}>
          {condensing ? "Saturated: Dew droplets condensing" : "Unsaturated: Invisible water vapor"}
        </text>

        {/* Right: RH Meter */}
        <rect x="420" y="56" width="260" height="150" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="550" y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Relative Humidity Gauge</text>
        <rect x="448" y="114" width="204" height="24" rx="5" fill="#E2E8F0" />
        <rect x="448" y="114" width={(rh / 100) * 204} height="24" rx="5" fill={condensing ? "#1B3B8C" : rh > 75 ? "#B45309" : "#15803D"} />
        <text x="550" y="172" textAnchor="middle" fontSize="22" fontWeight="700" fill={condensing ? "#1B3B8C" : "#0F172A"}>
          {rh.toFixed(1)}% RH
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}
