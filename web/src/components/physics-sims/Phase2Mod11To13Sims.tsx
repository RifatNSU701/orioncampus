"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const K_COULOMB = 8.988e9;
const EPS0 = 8.854e-12;

// ---------------------------------------------------------------------------
// 11.1: Thermal Equilibrium & Temperature Scale Sync
// ---------------------------------------------------------------------------

export function ThermalEquilibriumSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [tA0, setTA0] = useState(85);
  const [tB0, setTB0] = useState(20);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const tEq = (tA0 + tB0) / 2;
  const decay = Math.exp(-time * 0.45);
  const tA = tEq + (tA0 - tEq) * decay;
  const tB = tEq + (tB0 - tEq) * decay;
  const tF = (tA * 9) / 5 + 32;
  const tK = tA + 273.15;

  const tempColor = (c: number) => (c > 55 ? "#B45309" : c > 35 ? "#1B3B8C" : "#60A5FA");

  return (
    <PhysicsSimulationCard
      code="11.1"
      title="Thermal Equilibrium & Temperature Scale Sync"
      subtitle="Watch two contacting blocks exchange heat from hot to cold until both reach equilibrium, synced across C, F, and K thermometers."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTA0(85);
        setTB0(20);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Initial Temp Block A" value={tA0} min={0} max={100} step={1} unit="C" onChange={(v) => { reset(); setTA0(v); }} />
          <SimSlider label="Initial Temp Block B" value={tB0} min={0} max={100} step={1} unit="C" onChange={(v) => { reset(); setTB0(v); }} />
        </div>
      }
      formulaReadout={`T_eq = ${tEq.toFixed(1)} C  |  T_F = (9/5)T_C + 32 = ${tF.toFixed(1)} F  |  T_K = T_C + 273.15 = ${tK.toFixed(2)} K`}
      metrics={[
        { label: "Block A (Now)", value: `${tA.toFixed(1)} C`, tone: tA > tB + 1 ? "amber" : "green" },
        { label: "Block B (Now)", value: `${tB.toFixed(1)} C`, tone: tB < tA - 1 ? "cobalt" : "green" },
        { label: "Equilibrium", value: `${tEq.toFixed(1)} C`, tone: "green" },
        { label: "A in Kelvin", value: `${tK.toFixed(2)} K`, tone: "slate" },
      ]}
      explanation="By the Zeroth Law of Thermodynamics, heat flows spontaneously from higher temperature to lower temperature until T_A = T_B and net heat transfer drops to zero."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Contacting Thermal Blocks */}
        <rect x="90" y="96" width="128" height="106" rx="8" fill={tempColor(tA)} opacity="0.2" stroke={tempColor(tA)} strokeWidth="2.6" />
        <text x="154" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0F172A">A: {tA.toFixed(1)} C</text>
        <text x="154" y="168" textAnchor="middle" fontSize="10.5" fill="#475569">Initial: {tA0} C</text>

        <rect x="220" y="96" width="128" height="106" rx="8" fill={tempColor(tB)} opacity="0.2" stroke={tempColor(tB)} strokeWidth="2.6" />
        <text x="284" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0F172A">B: {tB.toFixed(1)} C</text>
        <text x="284" y="168" textAnchor="middle" fontSize="10.5" fill="#475569">Initial: {tB0} C</text>

        <text x="219" y="232" textAnchor="middle" fontSize="11" fontWeight="700" fill={Math.abs(tA - tB) < 0.8 ? "#15803D" : "#B45309"}>
          {Math.abs(tA - tB) < 0.8 ? "Thermal Equilibrium Reached (Q_net = 0)" : tA > tB ? "Heat flows A -> B" : "Heat flows B -> A"}
        </text>

        {/* Three Synced Thermometers */}
        {[
          { label: "Celsius", val: `${tA.toFixed(1)} C`, frac: tA / 100, x: 465, color: "#1B3B8C" },
          { label: "Fahrenheit", val: `${tF.toFixed(1)} F`, frac: (tF - 32) / 180, x: 565, color: "#B45309" },
          { label: "Kelvin", val: `${tK.toFixed(1)} K`, frac: (tK - 273.15) / 100, x: 665, color: "#15803D" },
        ].map((th) => (
          <g key={th.label}>
            <rect x={th.x - 10} y="62" width="20" height="132" rx="10" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.8" />
            <rect
              x={th.x - 6}
              y={190 - Math.max(4, Math.min(1, th.frac) * 124)}
              width="12"
              height={Math.max(4, Math.min(1, th.frac) * 124)}
              rx="6"
              fill={th.color}
            />
            <circle cx={th.x} cy="196" r="14" fill={th.color} />
            <text x={th.x} y="48" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{th.label}</text>
            <text x={th.x} y="232" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={th.color}>{th.val}</text>
          </g>
        ))}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 11.2: First Law of Thermodynamics & Cp - Cv = R Piston
// ---------------------------------------------------------------------------

export function CpCvPistonSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [deltaT, setDeltaT] = useState(40);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const cv = 20.785; // monoatomic/ideal ref 5/2 R
  const rGas = 8.314;
  const cp = cv + rGas;
  const heatFrac = playing ? (0.5 + 0.5 * Math.sin(time * 1.4)) : 1;
  const curDT = deltaT * heatFrac;
  const dU = cv * curDT;
  const dW = rGas * curDT;
  const qConstV = dU;
  const qConstP = dU + dW;

  const pHeight = 96 + (curDT / 100) * 58;

  return (
    <PhysicsSimulationCard
      code="11.2"
      title="First Law of Thermodynamics & Cp - Cv = R Piston"
      subtitle="Heat two identical 1-mol cylinders by delta T and see why constant pressure needs extra heat R dT for expansion work."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDeltaT(40);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Target Temperature Rise (dT)" value={deltaT} min={10} max={100} step={2} unit="K" onChange={setDeltaT} />
      }
      formulaReadout={`dQ_P = dU + dW = ${dU.toFixed(0)} + ${dW.toFixed(0)} = ${qConstP.toFixed(0)} J  |  dQ_V = ${qConstV.toFixed(0)} J  |  Cp - Cv = R`}
      metrics={[
        { label: "Internal Energy (dU)", value: `${dU.toFixed(0)} J`, tone: "cobalt" },
        { label: "Expansion Work (P dV)", value: `${dW.toFixed(0)} J`, tone: "amber" },
        { label: "Heat at Const V", value: `${qConstV.toFixed(0)} J`, tone: "slate" },
        { label: "Heat at Const P", value: `${qConstP.toFixed(0)} J`, tone: "green" },
      ]}
      explanation="At constant volume, the piston is pinned so dW = 0 and every Joule heats the gas (Cv dT). At constant pressure, the piston rises and pushes outside air away—requiring an extra R dT of heat (Cp = Cv + R)."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Left: Constant Volume */}
        <text x="190" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">Constant Volume (Pinned, dW = 0)</text>
        <rect x="130" y="136" width="120" height="96" fill="#EFF4FC" />
        <path d="M 130 72 V 232 H 250 V 72" fill="none" stroke="#0F172A" strokeWidth="3" />
        <rect x="130" y="122" width="120" height="14" fill="#334155" />
        <text x="190" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">dU = {dU.toFixed(0)} J</text>
        <text x="190" y="256" textAnchor="middle" fontSize="10.5" fill="#475569">Q_V = {qConstV.toFixed(0)} J (100% into dU)</text>

        {/* Right: Constant Pressure */}
        <text x="560" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">Constant Pressure (Free Piston, dW = R dT)</text>
        <rect x="500" y={232 - pHeight} width="120" height={pHeight} fill="#F0FDF4" />
        <path d="M 500 54 V 232 H 620 V 54" fill="none" stroke="#0F172A" strokeWidth="3" />
        <rect x="500" y={218 - pHeight} width="120" height="14" fill="#15803D" />
        <text x="560" y={232 - pHeight / 2} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">
          dW = {dW.toFixed(0)} J
        </text>
        <text x="560" y="256" textAnchor="middle" fontSize="10.5" fill="#475569">
          Q_P = dU + dW = {qConstP.toFixed(0)} J (Cp = {cp.toFixed(1)} J/mol K)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 11.3: Four Thermodynamic Processes on a P-V Diagram
// ---------------------------------------------------------------------------

export function FourProcessesSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [activeProc, setActiveProc] = useState<"isothermal" | "adiabatic" | "isobaric" | "isochoric">("isothermal");
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const frac = playing ? (time * 0.45) % 1 : 1;
  const gamma = 1.4;
  const v0 = 1.0;
  const p0 = 4.0;
  const vEnd = 2.6;
  const xOfV = (v: number) => 110 + ((v - 0.6) / 2.4) * 560;
  const yOfP = (p: number) => 236 - (p / 4.6) * 180;

  const sample = (mode: "isothermal" | "adiabatic" | "isobaric" | "isochoric", limitFrac: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const f = (i / 40) * limitFrac;
      if (mode === "isochoric") {
        const p = p0 - f * 2.4;
        pts.push(`${xOfV(v0).toFixed(1)},${yOfP(p).toFixed(1)}`);
      } else {
        const v = v0 + f * (vEnd - v0);
        const p = mode === "isobaric" ? p0 : mode === "isothermal" ? (p0 * v0) / v : p0 * Math.pow(v0 / v, gamma);
        pts.push(`${xOfV(v).toFixed(1)},${yOfP(p).toFixed(1)}`);
      }
    }
    return pts.join(" ");
  };

  const sampleArea = (mode: "isothermal" | "adiabatic" | "isobaric" | "isochoric", limitFrac: number) => {
    if (mode === "isochoric") return "";
    const pts: string[] = [`${xOfV(v0).toFixed(1)},${yOfP(0).toFixed(1)}`];
    let lastV = v0;
    for (let i = 0; i <= 40; i++) {
      const f = (i / 40) * limitFrac;
      const v = v0 + f * (vEnd - v0);
      lastV = v;
      const p = mode === "isobaric" ? p0 : mode === "isothermal" ? (p0 * v0) / v : p0 * Math.pow(v0 / v, gamma);
      pts.push(`${xOfV(v).toFixed(1)},${yOfP(p).toFixed(1)}`);
    }
    pts.push(`${xOfV(lastV).toFixed(1)},${yOfP(0).toFixed(1)}`);
    return pts.join(" ");
  };

  const workApprox =
    activeProc === "isobaric"
      ? p0 * (vEnd - v0)
      : activeProc === "isothermal"
        ? p0 * v0 * Math.log(vEnd / v0)
        : activeProc === "adiabatic"
          ? (p0 * v0 - p0 * Math.pow(v0 / vEnd, gamma) * vEnd) / (gamma - 1)
          : 0;

  const activeColor =
    activeProc === "isobaric"
      ? "#15803D"
      : activeProc === "isothermal"
        ? "#1B3B8C"
        : activeProc === "adiabatic"
          ? "#B45309"
          : "#475569";

  return (
    <PhysicsSimulationCard
      code="11.3"
      title="Four Thermodynamic Processes on a P-V Diagram"
      subtitle="Compare Isothermal, Adiabatic (steeper by gamma), Isobaric, and Isochoric paths launching from the exact same initial state."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setActiveProc("isothermal");
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-1.5">
          <SimModeButton active={activeProc === "isobaric"} onClick={() => setActiveProc("isobaric")}>Isobaric (Const P)</SimModeButton>
          <SimModeButton active={activeProc === "isothermal"} onClick={() => setActiveProc("isothermal")}>Isothermal (Const T)</SimModeButton>
          <SimModeButton active={activeProc === "adiabatic"} onClick={() => setActiveProc("adiabatic")}>Adiabatic (Q = 0)</SimModeButton>
          <SimModeButton active={activeProc === "isochoric"} onClick={() => setActiveProc("isochoric")}>Isochoric (Const V)</SimModeButton>
        </div>
      }
      formulaReadout={
        activeProc === "isobaric"
          ? `W = P dV = ${workApprox.toFixed(2)} units (max work)`
          : activeProc === "isothermal"
            ? `PV = const  |  W = nRT ln(V2/V1) = ${workApprox.toFixed(2)} units`
            : activeProc === "adiabatic"
              ? `PV^1.4 = const (steeper by gamma = 1.4)  |  W = ${workApprox.toFixed(2)} units`
              : `dV = 0  |  W = 0.00 units (vertical line)`
      }
      metrics={[
        { label: "Selected Path", value: activeProc.toUpperCase(), tone: "cobalt" },
        { label: "Work Done (Area)", value: `${workApprox.toFixed(2)} L atm`, tone: "green" },
        { label: "Heat Flow (Q)", value: activeProc === "adiabatic" ? "Q = 0" : activeProc === "isochoric" ? "Q = dU" : activeProc === "isothermal" ? "Q = W" : "Q = dU + W", tone: "amber" },
        { label: "Adiabatic Index", value: "gamma = 1.40", tone: "slate" },
      ]}
      explanation="The adiabatic curve drops steeper than the isothermal curve by factor gamma because expanding with zero heat input cools the gas, lowering pressure faster than temperature-locked expansion."
    >
      <svg viewBox="0 0 760 282" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="92" y1="236" x2="700" y2="236" stroke="#0F172A" strokeWidth="2" />
        <line x1="92" y1="36" x2="92" y2="236" stroke="#0F172A" strokeWidth="2" />
        <text x="698" y="256" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">Volume (V)</text>
        <text x="72" y="48" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">P</text>

        {activeProc !== "isochoric" && (
          <polygon
            points={sampleArea(activeProc, frac)}
            fill={activeColor}
            opacity="0.16"
          />
        )}

        {(["isobaric", "isothermal", "adiabatic", "isochoric"] as const).map((proc) => {
          const isAct = proc === activeProc;
          const color = proc === "isobaric" ? "#15803D" : proc === "isothermal" ? "#1B3B8C" : proc === "adiabatic" ? "#B45309" : "#475569";
          return (
            <polyline
              key={proc}
              points={sample(proc, isAct ? frac : 1)}
              fill="none"
              stroke={color}
              strokeWidth={isAct ? 3.4 : 1.5}
              strokeDasharray={isAct ? undefined : "5 4"}
              opacity={isAct ? 1 : 0.45}
            />
          );
        })}

        <text x={xOfV(vEnd) + 8} y={yOfP(p0) + 4} fontSize="10" fontWeight="700" fill="#15803D">Isobaric</text>
        <text x={xOfV(vEnd) + 8} y={yOfP((p0 * v0) / vEnd) + 4} fontSize="10" fontWeight="700" fill="#1B3B8C">Isothermal</text>
        <text x={xOfV(vEnd) + 8} y={yOfP(p0 * Math.pow(v0 / vEnd, gamma)) + 8} fontSize="10" fontWeight="700" fill="#B45309">Adiabatic (steeper)</text>

        <circle cx={xOfV(v0)} cy={yOfP(p0)} r="6" fill="#0F172A" />
        <text x={xOfV(v0) - 8} y={yOfP(p0) - 10} fontSize="10" fontWeight="700" fill="#0F172A">Start (P0, V0)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 11.4 (Sim 1): Carnot Heat Engine & P-V Cycle Simulator
// ---------------------------------------------------------------------------

export function CarnotCycleSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [th, setTh] = useState(720);
  const [tc, setTc] = useState(300);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const safeTc = Math.min(tc, th - 80);
  const eff = (1 - safeTc / th) * 100;
  const stroke = Math.floor(time % 4);
  const u = (time % 4) - stroke;
  const pistonY =
    stroke === 0 ? 185 - u * 44 : stroke === 1 ? 141 - u * 42 : stroke === 2 ? 99 + u * 44 : 143 + u * 42;

  const strokeNames = [
    "1. Isothermal Expansion (Hot T_H)",
    "2. Adiabatic Expansion (Q = 0)",
    "3. Isothermal Compression (Cold T_C)",
    "4. Adiabatic Compression (Q = 0)",
  ];

  return (
    <PhysicsSimulationCard
      code="11.4"
      title="Carnot Heat Engine & P-V Cycle Simulator"
      subtitle="Sync the 4-stroke piston cylinder to its theoretical maximum Carnot efficiency eta = 1 - T_C / T_H."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTh(720);
        setTc(300);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Hot Source (T_H)" value={th} min={500} max={1000} step={10} unit="K" onChange={setTh} />
          <SimSlider label="Cold Sink (T_C)" value={safeTc} min={200} max={Math.min(480, th - 80)} step={10} unit="K" onChange={setTc} />
        </div>
      }
      formulaReadout={`eta = 1 - T_C / T_H = 1 - ${safeTc}/${th} = ${eff.toFixed(1)}%`}
      metrics={[
        { label: "Max Efficiency", value: `${eff.toFixed(1)}%`, tone: "green" },
        { label: "Active Stroke", value: `Step ${stroke + 1} / 4`, tone: "cobalt" },
        { label: "Hot Reservoir", value: `${th} K`, tone: "amber" },
        { label: "Cold Sink", value: `${safeTc} K`, tone: "slate" },
      ]}
      explanation="No heat engine running between T_H and T_C can beat the reversible Carnot ceiling. Achieving 100% efficiency would require T_C = 0 K (absolute zero), which is unattainable."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="120" y={pistonY} width="128" height={228 - pistonY} fill={stroke === 0 ? "#FEF3C7" : stroke === 2 ? "#DBEAFE" : "#FAF9F6"} />
        <path d="M 120 64 V 228 H 248 V 64" fill="none" stroke="#0F172A" strokeWidth="3.2" />
        <rect x="120" y={pistonY - 14} width="128" height="14" fill="#1B3B8C" />
        <text x="184" y="250" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{strokeNames[stroke]}</text>

        <path d="M 410 72 Q 490 92 548 118 Q 612 162 668 206 Q 570 198 506 184 Q 445 140 410 72 Z" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <text x="536" y="156" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">Net Work W</text>
        <text x="536" y="246" textAnchor="middle" fontSize="10.5" fill="#475569">P-V Indicator Loop (Max eta = {eff.toFixed(1)}%)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 11.4 (Sim 2): Refrigerator COP & Entropy Flow Diagram
// ---------------------------------------------------------------------------

export function RefrigeratorCopSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [tHot, setTHot] = useState(305);
  const [tCold, setTCold] = useState(268);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const safeCold = Math.min(tCold, tHot - 10);
  const cop = safeCold / (tHot - safeCold);
  const wIn = 100;
  const qCold = wIn * cop;
  const qHot = qCold + wIn;
  const dSCold = -qCold / safeCold;
  const dSHot = qHot / tHot;
  const dSNet = dSHot + dSCold;
  const pulse = (time * 36) % 44;

  return (
    <PhysicsSimulationCard
      code="11.4"
      title="Refrigerator COP & Entropy Flow Diagram"
      subtitle="Trace how mechanical work W pumps heat Q_C out of a cold chamber and dumps Q_H = Q_C + W into the warmer kitchen."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTHot(305);
        setTCold(268);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Warm Room Temp (T_H)" value={tHot} min={285} max={330} step={1} unit="K" onChange={setTHot} />
          <SimSlider label="Inside Fridge Temp (T_C)" value={safeCold} min={240} max={Math.min(280, tHot - 10)} step={1} unit="K" onChange={setTCold} />
        </div>
      }
      formulaReadout={`K = T_C/(T_H - T_C) = ${cop.toFixed(2)}  |  dS = Q_H/T_H - Q_C/T_C = ${dSHot.toFixed(2)} - ${Math.abs(dSCold).toFixed(2)} = ${dSNet.toFixed(2)} J/K`}
      metrics={[
        { label: "Max COP (K)", value: cop.toFixed(2), tone: "green" },
        { label: "Cold Entropy dS_C", value: `${dSCold.toFixed(2)} J/K`, tone: "cobalt" },
        { label: "Hot Entropy dS_H", value: `+${dSHot.toFixed(2)} J/K`, tone: "amber" },
        { label: "Exhaust Heat (Q_H)", value: `${qHot.toFixed(0)} J`, tone: "slate" },
      ]}
      explanation="A refrigerator warms the room behind it because it exhausts BOTH the heat pulled from food (Q_C) AND the electrical compressor work (W). In an ideal reversible cycle dS_net = 0 J/K; real irreversible losses make dS_net > 0."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="260" y="20" width="240" height="44" rx="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <text x="380" y="47" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">Kitchen (Hot T_H = {tHot} K)</text>

        <circle cx="380" cy="128" r="34" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <text x="380" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Pump</text>

        <rect x="260" y="190" width="240" height="44" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
        <text x="380" y="217" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803D">Fridge (Cold T_C = {safeCold} K)</text>

        {/* Upward moving heat arrows */}
        <line x1="380" y1="190" x2="380" y2="164" stroke="#15803D" strokeWidth="4" />
        <circle cx="380" cy={190 - (pulse % 28)} r="4.5" fill="#15803D" />
        <text x="415" y="180" fontSize="11" fontWeight="700" fill="#15803D">Q_C = {qCold.toFixed(0)} J</text>

        <line x1="380" y1="94" x2="380" y2="66" stroke="#B45309" strokeWidth="4" />
        <circle cx="380" cy={94 - (pulse % 28)} r="4.5" fill="#B45309" />
        <text x="415" y="84" fontSize="11" fontWeight="700" fill="#B45309">Q_H = {qHot.toFixed(0)} J</text>

        {/* Work arrow from right */}
        <line x1="510" y1="128" x2="416" y2="128" stroke="#1B3B8C" strokeWidth="3.5" />
        <text x="520" y="132" fontSize="11" fontWeight="700" fill="#1B3B8C">W_in = 100 J</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 12.1: Coulomb's Law & Electrostatic Force Lab
// ---------------------------------------------------------------------------

export function CoulombsLawSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"coulomb" | "induction">("coulomb");
  const [q1, setQ1] = useState(4);
  const [q2, setQ2] = useState(-3);
  const [distCm, setDistCm] = useState(20);
  const [rodSign, setRodSign] = useState<1 | -1>(1);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const r = playing ? 12 + 24 * (0.5 + 0.5 * Math.sin(time)) : distCm;
  const forceN = (K_COULOMB * Math.abs(q1 * 1e-6) * Math.abs(q2 * 1e-6)) / Math.pow(r / 100, 2);
  const attract = q1 * q2 < 0;
  const dir1 = attract ? 1 : -1;
  const len = Math.min(82, 18 + forceN * 12);

  const x1 = 380 - r * 5.2;
  const x2 = 380 + r * 5.2;
  const rodGap = playing ? 36 + 70 * (0.5 + 0.5 * Math.sin(time)) : (r - 10) * 3.1 + 26;
  const rodRightX = 330 - rodGap;
  const indStrength = Math.max(0.15, Math.min(1, 52 / rodGap));

  return (
    <PhysicsSimulationCard
      code="12.1"
      title="Coulomb's Law & Electrostatic Force Lab"
      subtitle={
        mode === "coulomb"
          ? "Flip charge signs or drag separation distance r to verify equal-and-opposite inverse-square electrostatic force."
          : "Move a charged rod near a neutral metal sphere to induce opposite surface charge on the near side and net attraction."
      }
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("coulomb");
        setQ1(4);
        setQ2(-3);
        setDistCm(20);
        setRodSign(1);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "coulomb"} onClick={() => setMode("coulomb")}>Coulomb Pairs</SimModeButton>
            <SimModeButton active={mode === "induction"} onClick={() => setMode("induction")}>Induction Rod</SimModeButton>
          </div>
          {mode === "coulomb" ? (
            <div className="grid gap-3 md:grid-cols-3">
              <SimSlider label="Charge q1" value={q1} min={-8} max={8} step={1} unit="uC" onChange={(v) => setQ1(v === 0 ? 1 : v)} />
              <SimSlider label="Charge q2" value={q2} min={-8} max={8} step={1} unit="uC" onChange={(v) => setQ2(v === 0 ? -1 : v)} />
              <SimSlider label="Separation (r)" value={r} min={10} max={42} step={1} unit="cm" onChange={(v) => { setPlaying(false); setDistCm(v); }} />
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-center">
              <div className="flex gap-1.5">
                <SimModeButton active={rodSign === 1} onClick={() => setRodSign(1)}>Positive Rod (+)</SimModeButton>
                <SimModeButton active={rodSign === -1} onClick={() => setRodSign(-1)}>Negative Rod (-)</SimModeButton>
              </div>
              <SimSlider label="Rod-Sphere Gap" value={r} min={10} max={42} step={1} unit="cm" onChange={(v) => { setPlaying(false); setDistCm(v); }} />
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "coulomb"
          ? `F = k |q1 q2| / r^2 = ${forceN.toFixed(2)} N  (${attract ? "Attractive" : "Repulsive"})`
          : `Induced polarization: near side ${rodSign > 0 ? "(-)" : "(+)"} closer than far side ${rodSign > 0 ? "(+)" : "(-)"} -> F_attract > F_repel`
      }
      metrics={
        mode === "coulomb"
          ? [
              { label: "Force on q1 & q2", value: `${forceN.toFixed(2)} N`, tone: "cobalt" },
              { label: "Interaction", value: attract ? "Attraction" : "Repulsion", tone: attract ? "green" : "amber" },
              { label: "Distance (r)", value: `${r.toFixed(0)} cm`, tone: "slate" },
              { label: "Inverse-Square", value: "2r -> F/4", tone: "cobalt" },
            ]
          : [
              { label: "Sphere Net Charge", value: "0 C (Neutral)", tone: "slate" },
              { label: "Near-Side Sign", value: rodSign > 0 ? "Negative (-)" : "Positive (+)", tone: rodSign > 0 ? "cobalt" : "amber" },
              { label: "Induced Strength", value: `${(indStrength * 100).toFixed(0)}%`, tone: "green" },
              { label: "Net Force", value: "Always Attractive", tone: "green" },
            ]
      }
      explanation={
        mode === "coulomb"
          ? "Even when |q1| and |q2| differ hugely, Newton's Third Law ensures both charges feel identical magnitude force F—pulling inward for opposite signs and pushing outward for like signs."
          : "Bringing a charged rod near a neutral conductor shifts mobile electrons without touching it. Because the opposite induced charge sits closer to the rod than the like charge, attraction always wins over repulsion."
      }
    >
      <svg viewBox="0 0 760 230" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="cl-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={mode === "induction" || attract ? "#15803D" : "#B45309"} />
          </marker>
        </defs>
        {mode === "coulomb" ? (
          <>
            <line x1={x1} y1="115" x2={x2} y2="115" stroke="#CBD5E1" strokeDasharray="4 4" />
            <line x1={x1} y1="115" x2={x1 + dir1 * len} y2="115" stroke={attract ? "#15803D" : "#B45309"} strokeWidth="3" markerEnd="url(#cl-g)" />
            <line x1={x2} y1="115" x2={x2 - dir1 * len} y2="115" stroke={attract ? "#15803D" : "#B45309"} strokeWidth="3" markerEnd="url(#cl-g)" />
            <circle cx={x1} cy="115" r="24" fill={q1 > 0 ? "#B45309" : "#1B3B8C"} />
            <text x={x1} y="120" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">{q1 > 0 ? `+${q1}` : q1}</text>
            <circle cx={x2} cy="115" r="24" fill={q2 > 0 ? "#B45309" : "#1B3B8C"} />
            <text x={x2} y="120" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">{q2 > 0 ? `+${q2}` : q2}</text>
            <text x="380" y="198" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={attract ? "#15803D" : "#B45309"}>
              Equal &amp; opposite force F = {forceN.toFixed(2)} N ({attract ? "Unlike charges attract" : "Like charges repel"})
            </text>
          </>
        ) : (
          <>
            {/* Charged Rod */}
            <rect x={rodRightX - 140} y="88" width="140" height="44" rx="8" fill={rodSign > 0 ? "#B45309" : "#1B3B8C"} />
            {[-112, -82, -52, -22].map((dx) => (
              <text key={dx} x={rodRightX + dx} y="116" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">
                {rodSign > 0 ? "+" : "-"}
              </text>
            ))}
            {/* Neutral Insulated Metal Sphere */}
            <rect x="444" y="160" width="12" height="36" fill="#CBD5E1" />
            <rect x="424" y="192" width="52" height="8" rx="3" fill="#64748B" />
            <circle cx="450" cy="110" r="56" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
            {/* Induced Charges */}
            {[-26, 0, 26].map((dy) => (
              <g key={dy} opacity={indStrength}>
                <text x="412" y={115 + dy} textAnchor="middle" fontSize="15" fontWeight="700" fill={rodSign > 0 ? "#1B3B8C" : "#B45309"}>
                  {rodSign > 0 ? "-" : "+"}
                </text>
                <text x="488" y={115 + dy} textAnchor="middle" fontSize="15" fontWeight="700" fill={rodSign > 0 ? "#B45309" : "#1B3B8C"}>
                  {rodSign > 0 ? "+" : "-"}
                </text>
              </g>
            ))}
            {/* Net attractive arrow on sphere */}
            <line x1="392" y1="110" x2={392 - 22 - indStrength * 26} y2="110" stroke="#15803D" strokeWidth="3" markerEnd="url(#cl-g)" />
            <text x="380" y="220" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
              Induced opposite charge stays closer to rod -&gt; Net attraction ({(indStrength * 100).toFixed(0)}% polarization)
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 12.2: Electric Field Lines, Dipole & Gauss's Law
// ---------------------------------------------------------------------------

export function GaussDipoleSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"point" | "dipole">("point");
  const [gaussRadius, setGaussRadius] = useState(72);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const rPx = playing ? 44 + 62 * (0.5 + 0.5 * Math.sin(time)) : gaussRadius;
  const qMicroC = mode === "point" ? 5 : 0; // Dipole centered at origin has 0 net enclosed if r large
  const qEnc = mode === "point" ? qMicroC : rPx > 65 ? 0 : 5;
  const flux = (qEnc * 1e-6) / EPS0 / 1e5; // in 10^5 N m^2/C

  return (
    <PhysicsSimulationCard
      code="12.2"
      title="Electric Field Lines, Dipole & Gauss's Law"
      subtitle="Expand or shrink the dashed Gaussian sphere and prove electric flux depends solely on enclosed charge Q_enc / eps0."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("point");
        setGaussRadius(72);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "point"} onClick={() => setMode("point")}>Single +5 uC Charge</SimModeButton>
            <SimModeButton active={mode === "dipole"} onClick={() => setMode("dipole")}>Dipole (+5 / -5 uC)</SimModeButton>
          </div>
          <SimSlider label="Gaussian Sphere Radius" value={rPx} min={38} max={118} step={2} unit="px" onChange={(v) => { setPlaying(false); setGaussRadius(v); }} />
        </div>
      }
      formulaReadout={`Phi_E = Q_enc / eps0 = ${flux.toFixed(2)} x 10^5 N m^2/C  (Independent of sphere radius!)`}
      metrics={[
        { label: "Enclosed Charge", value: `${qEnc} uC`, tone: qEnc === 0 ? "slate" : "amber" },
        { label: "Electric Flux Phi_E", value: `${flux.toFixed(2)}e5`, tone: "green" },
        { label: "Field Lines Crossing", value: mode === "point" ? "8 out (const)" : qEnc === 0 ? "Net 0" : "Outward", tone: "cobalt" },
        { label: "Sphere Radius", value: `${rPx.toFixed(0)} px`, tone: "slate" },
      ]}
      explanation="Field strength falls as 1/r^2 while sphere area grows as r^2, so their product (total flux through the Gaussian surface) stays strictly constant—equal to Q_enc / eps0."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "point" ? (
          <>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={380 + 18 * Math.cos(a)}
                  y1={140 + 18 * Math.sin(a)}
                  x2={380 + 125 * Math.cos(a)}
                  y2={140 + 125 * Math.sin(a)}
                  stroke="#1B3B8C"
                  strokeWidth="1.8"
                />
              );
            })}
            <circle cx="380" cy="140" r={rPx} fill="#EFF4FC" fillOpacity="0.25" stroke="#15803D" strokeWidth="2.4" strokeDasharray="6 4" />
            <circle cx="380" cy="140" r="18" fill="#B45309" />
            <text x="380" y="145" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">+5</text>
          </>
        ) : (
          <>
            <path d="M 335 140 Q 380 86 425 140" fill="none" stroke="#1B3B8C" strokeWidth="1.8" />
            <path d="M 335 140 Q 380 194 425 140" fill="none" stroke="#1B3B8C" strokeWidth="1.8" />
            <path d="M 335 140 Q 380 42 425 140" fill="none" stroke="#1B3B8C" strokeWidth="1.5" />
            <path d="M 335 140 Q 380 238 425 140" fill="none" stroke="#1B3B8C" strokeWidth="1.5" />
            <circle cx="335" cy="140" r={rPx} fill="#F0FDF4" fillOpacity="0.2" stroke="#15803D" strokeWidth="2.2" strokeDasharray="6 4" />
            <circle cx="335" cy="140" r="16" fill="#B45309" />
            <text x="335" y="145" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">+5</text>
            <circle cx="425" cy="140" r="16" fill="#1B3B8C" />
            <text x="425" y="145" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">-5</text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 12.3: Equipotential Surfaces & Electron-Volt Accelerator
// ---------------------------------------------------------------------------

export function EquipotentialSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [accelV, setAccelV] = useState(1200);
  const { time, reset } = useSimClock(playing, speed, 1);

  const frac = (time * 0.65) % 1;
  const ex = 150 + frac * 460;
  const keEv = accelV * frac;

  return (
    <PhysicsSimulationCard
      code="12.3"
      title="Equipotential Surfaces & Electron-Volt Accelerator"
      subtitle="Watch an electron accelerate across uniform equipotential lines (E perpendicular to V) gaining delta K = 1 eV per volt."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAccelV(1200);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Accelerating Voltage (dV)" value={accelV} min={200} max={5000} step={100} unit="V" onChange={setAccelV} />
      }
      formulaReadout={`dK = e * dV = ${keEv.toFixed(0)} eV  |  Target Max = ${accelV} eV (${(accelV * 1.602e-19).toExponential(2)} J)`}
      metrics={[
        { label: "Voltage Crossed", value: `${keEv.toFixed(0)} V`, tone: "cobalt" },
        { label: "Kinetic Gain (eV)", value: `${keEv.toFixed(0)} eV`, tone: "green" },
        { label: "Angle E to V-lines", value: "90 deg always", tone: "slate" },
        { label: "Final Speed", value: `${(Math.sqrt((2 * accelV * 1.602e-19) / 9.109e-31) / 1e6).toFixed(1)} Mm/s`, tone: "amber" },
      ]}
      explanation="Moving along an equipotential line requires zero work. Crossing perpendicularly across increasing voltage accelerates a negative electron and awards exactly 1 electron-volt (1.602 x 10^-19 J) per volt dropped."
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="130" y="54" width="16" height="140" fill="#1B3B8C" />
        <rect x="614" y="54" width="16" height="140" fill="#B45309" />
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={150 + f * 460} y1="54" x2={150 + f * 460} y2="194" stroke="#CBD5E1" strokeDasharray="5 4" />
            <text x={150 + f * 460} y="216" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
              {(f * accelV).toFixed(0)} V
            </text>
          </g>
        ))}
        <circle cx={ex} cy="124" r="9" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
        <text x={ex} y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">e- ({keEv.toFixed(0)} eV)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 12.4 (Sim 1): Parallel-Plate Capacitor & Dielectric Slab Lab
// ---------------------------------------------------------------------------

export function DielectricCapacitorSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [plateArea, setPlateArea] = useState(0.04);
  const [sepMm, setSepMm] = useState(2.5);
  const [kConst, setKConst] = useState(4.7);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const dEff = playing ? 1.4 + 2.6 * (0.5 + 0.5 * Math.sin(time)) : sepMm;
  const voltage = 12;
  const capPf = ((kConst * EPS0 * plateArea) / (dEff / 1000)) * 1e12;
  const energyNj = 0.5 * capPf * 1e-12 * voltage * voltage * 1e9;
  const gapPx = 42 + dEff * 16;
  const plateW = 190 + (plateArea / 0.08) * 230;
  const plateX = 380 - plateW / 2;
  const dipoleCols = Math.max(3, Math.floor((plateW - 36) / 62));

  return (
    <PhysicsSimulationCard
      code="12.4"
      title="Parallel-Plate Capacitor & Dielectric Slab Lab"
      subtitle="Vary plate area A, spacing d, and dielectric constant K to inspect induced dipoles, capacitance C = K eps0 A / d, and stored energy U."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setPlateArea(0.04);
        setSepMm(2.5);
        setKConst(4.7);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="grid gap-4 md:grid-cols-2">
            <SimSlider label="Plate Area (A)" value={plateArea} min={0.01} max={0.08} step={0.005} unit="m^2" onChange={setPlateArea} />
            <SimSlider label="Plate Separation (d)" value={dEff} min={1.0} max={5.0} step={0.1} unit="mm" onChange={(v) => { setPlaying(false); setSepMm(v); }} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[{ l: "Air (1)", k: 1 }, { l: "Paper (2.2)", k: 2.2 }, { l: "Glass (4.7)", k: 4.7 }, { l: "Mica (6)", k: 6 }].map((m) => (
              <SimModeButton key={m.l} active={Math.abs(kConst - m.k) < 0.05} onClick={() => setKConst(m.k)}>
                {m.l}
              </SimModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={`C = K eps0 A / d = ${capPf.toFixed(1)} pF  |  U = 1/2 C V^2 = ${energyNj.toFixed(1)} nJ (V = 12 V)`}
      metrics={[
        { label: "Capacitance (C)", value: `${capPf.toFixed(1)} pF`, tone: "cobalt" },
        { label: "Stored Energy (U)", value: `${energyNj.toFixed(1)} nJ`, tone: "green" },
        { label: "Plate Area (A)", value: `${plateArea.toFixed(3)} m^2`, tone: "slate" },
        { label: "Dielectric (K)", value: `${kConst.toFixed(1)}x`, tone: "amber" },
      ]}
      explanation="Inserting a dielectric aligns tiny internal dipoles opposing the applied electric field—lowering internal voltage for a fixed charge and boosting capacitance by factor K."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x={plateX} y={125 - gapPx / 2 - 14} width={plateW} height="14" rx="2" fill="#B45309" />
        <rect x={plateX} y={125 + gapPx / 2} width={plateW} height="14" rx="2" fill="#1B3B8C" />
        {kConst > 1.1 && (
          <>
            <rect x={plateX + 12} y={125 - gapPx / 2 + 2} width={plateW - 24} height={gapPx - 4} fill="#EFF4FC" stroke="#93C5FD" strokeDasharray="4 3" />
            {Array.from({ length: dipoleCols }).map((_, i) => {
              const cx = plateX + 24 + ((plateW - 48) * i) / Math.max(1, dipoleCols - 1);
              return (
                <g key={i}>
                  <rect x={cx - 8} y={111} width="16" height="28" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
                  <text x={cx} y={121} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B3B8C">-</text>
                  <text x={cx} y={135} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">+</text>
                </g>
              );
            })}
          </>
        )}
        <text x="380" y={125 - gapPx / 2 - 22} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">+Q Positive Plate ({plateArea.toFixed(3)} m^2)</text>
        <text x="380" y={125 + gapPx / 2 + 30} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">-Q Negative Plate</text>
        {kConst <= 1.1 && (
          <text x="380" y="129" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">Air Gap (K = 1.0)</text>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 12.4 (Sim 2): Series vs. Parallel Capacitor Network
// ---------------------------------------------------------------------------

export function CapacitorNetworkSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"series" | "parallel">("series");
  const [c1, setC1] = useState(4);
  const [c2, setC2] = useState(8);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const vTotal = 12;
  const cEq = mode === "series" ? (c1 * c2) / (c1 + c2) : c1 + c2;
  const q1 = mode === "series" ? cEq * vTotal : c1 * vTotal;
  const q2 = mode === "series" ? cEq * vTotal : c2 * vTotal;
  const v1 = q1 / c1;
  const v2 = q2 / c2;
  const pulse = playing ? (0.5 + 0.5 * Math.sin(time * 2)) : 1;

  return (
    <PhysicsSimulationCard
      code="12.4"
      title="Series vs. Parallel Capacitor Network"
      subtitle="Compare equivalent capacitance, branch charge Q, and voltage drop V across C1 and C2."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("series");
        setC1(4);
        setC2(8);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "series"} onClick={() => setMode("series")}>Series</SimModeButton>
            <SimModeButton active={mode === "parallel"} onClick={() => setMode("parallel")}>Parallel</SimModeButton>
          </div>
          <SimSlider label="Capacitor C1" value={c1} min={2} max={16} step={1} unit="uF" onChange={setC1} />
          <SimSlider label="Capacitor C2" value={c2} min={2} max={16} step={1} unit="uF" onChange={setC2} />
        </div>
      }
      formulaReadout={`C_eq = ${cEq.toFixed(2)} uF  |  V1 = ${v1.toFixed(1)} V, V2 = ${v2.toFixed(1)} V  |  Q1 = ${q1.toFixed(1)} uC, Q2 = ${q2.toFixed(1)} uC`}
      metrics={[
        { label: "Equivalent C_eq", value: `${cEq.toFixed(2)} uF`, tone: "cobalt" },
        { label: "Charge on C1", value: `${q1.toFixed(1)} uC`, tone: "green" },
        { label: "Charge on C2", value: `${q2.toFixed(1)} uC`, tone: "green" },
        { label: "Voltages (V1 / V2)", value: `${v1.toFixed(1)} / ${v2.toFixed(1)} V`, tone: "amber" },
      ]}
      explanation={
        mode === "series"
          ? "In series, both capacitors carry identical charge Q while the smaller capacitor holds the larger voltage share (V = Q/C)."
          : "In parallel, both capacitors see the full 12 V supply while their stored charges add directly (C_eq = C1 + C2)."
      }
    >
      <svg viewBox="0 0 760 220" className="block h-auto w-full bg-[#FFFFFF]">
        <text x="380" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
          {mode === "series" ? "Series Connection (Same Q, Split V)" : "Parallel Connection (Same V = 12 V, Split Q)"}
        </text>
        <rect x="140" y="74" width="200" height="96" rx="8" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="240" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B3B8C">C1 = {c1} uF</text>
        <text x="240" y="130" textAnchor="middle" fontSize="11" fill="#0F172A">V1 = {v1.toFixed(1)} V</text>
        <text x="240" y="150" textAnchor="middle" fontSize="11" fill="#15803D">Q1 = {(q1 * pulse).toFixed(1)} uC</text>

        <rect x="420" y="74" width="200" height="96" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
        <text x="520" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803D">C2 = {c2} uF</text>
        <text x="520" y="130" textAnchor="middle" fontSize="11" fill="#0F172A">V2 = {v2.toFixed(1)} V</text>
        <text x="520" y="150" textAnchor="middle" fontSize="11" fill="#15803D">Q2 = {(q2 * pulse).toFixed(1)} uC</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 13.1: Electron Drift Velocity & Thermal Resistance
// ---------------------------------------------------------------------------

export function ElectronDriftSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [tempC, setTempC] = useState(25);
  const { time, reset } = useSimClock(playing, speed, 1);

  const alpha = 0.004;
  const r0 = 10;
  const rNow = r0 * (1 + alpha * (tempC - 20));
  const vibAmp = 1.5 + (tempC / 140) * 7.5;
  const driftSpeed = 38 / (rNow / r0);

  return (
    <PhysicsSimulationCard
      code="13.1"
      title="Electron Drift Velocity & Thermal Resistance"
      subtitle="Heat the copper wire to watch lattice ions vibrate more vigorously, scattering drifting electrons and raising resistance R."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTempC(25);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Wire Temperature (T)" value={tempC} min={0} max={200} step={5} unit="C" onChange={setTempC} />
      }
      formulaReadout={`R = R0 [1 + alpha (T - T0)] = ${rNow.toFixed(2)} Ohm  (alpha = 0.004 / C)`}
      metrics={[
        { label: "Temperature", value: `${tempC} C`, tone: tempC > 100 ? "amber" : "slate" },
        { label: "Resistance (R)", value: `${rNow.toFixed(2)} Ohm`, tone: "amber" },
        { label: "Relative Drift (v_d)", value: `${(driftSpeed / 38 * 100).toFixed(0)}%`, tone: "cobalt" },
        { label: "Electron Direction", value: "Opposite to E-field", tone: "green" },
      ]}
      explanation="In metals, higher temperature causes fixed crystal ions to shake wider around their spots, increasing collisions with conduction electrons and lowering their net drift speed v_d."
    >
      <svg viewBox="0 0 760 228" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="64" y="48" width="632" height="132" rx="10" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
        {/* Lattice ions vibrating */}
        {Array.from({ length: 8 }).map((_, c) =>
          [0, 1].map((r) => {
            const jx = Math.sin(time * (4 + tempC * 0.04) + c * 1.4 + r * 2) * vibAmp;
            const jy = Math.cos(time * (4.3 + tempC * 0.04) + c + r * 1.7) * vibAmp;
            return (
              <circle key={`${c}-${r}`} cx={120 + c * 74 + jx} cy={86 + r * 56 + jy} r="10" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" />
            );
          })
        )}
        {/* Drifting free electrons (moving leftward opposite rightward E) */}
        {Array.from({ length: 12 }).map((_, i) => {
          const ex = 684 - (((i * 58 + time * driftSpeed) % 608 + 608) % 608);
          const ey = 66 + (i % 3) * 48;
          return <circle key={i} cx={ex} cy={ey} r="4.5" fill="#1B3B8C" />;
        })}
        <text x="380" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">E-field points Right ---&gt; | Free electrons drift Left &lt;---</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 13.2 (Sim 1): Series & Parallel Resistor Current Divider
// ---------------------------------------------------------------------------

export function CurrentDividerSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(20);
  const [volts, setVolts] = useState(12);
  const { time, reset } = useSimClock(playing, speed, 1);

  const i1 = volts / r1;
  const i2 = volts / r2;
  const iTotal = i1 + i2;
  const rPar = (r1 * r2) / (r1 + r2);

  return (
    <PhysicsSimulationCard
      code="13.2"
      title="Series & Parallel Resistor Current Divider"
      subtitle="Adjust branch resistors R1 and R2 to watch more current flow through the lower-resistance path."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setR1(10);
        setR2(20);
        setVolts(12);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Supply Voltage (V)" value={volts} min={4} max={24} step={1} unit="V" onChange={setVolts} />
          <SimSlider label="Branch R1" value={r1} min={4} max={40} step={1} unit="Ohm" onChange={setR1} />
          <SimSlider label="Branch R2" value={r2} min={4} max={40} step={1} unit="Ohm" onChange={setR2} />
        </div>
      }
      formulaReadout={`I1 = V/R1 = ${i1.toFixed(2)} A  |  I2 = V/R2 = ${i2.toFixed(2)} A  |  I_total = ${iTotal.toFixed(2)} A  |  R_eq = ${rPar.toFixed(2)} Ohm`}
      metrics={[
        { label: "Total Current", value: `${iTotal.toFixed(2)} A`, tone: "cobalt" },
        { label: "Branch 1 (R1)", value: `${i1.toFixed(2)} A`, tone: "green" },
        { label: "Branch 2 (R2)", value: `${i2.toFixed(2)} A`, tone: "amber" },
        { label: "Parallel R_eq", value: `${rPar.toFixed(2)} Ohm`, tone: "slate" },
      ]}
      explanation="In parallel, both resistors share identical voltage V, so current splits inversely with resistance: halving R1 doubles branch current I1."
    >
      <svg viewBox="0 0 760 228" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="120" y1="74" x2="640" y2="74" stroke="#15803D" strokeWidth="3" />
        <line x1="120" y1="158" x2="640" y2="158" stroke="#B45309" strokeWidth="3" />
        <line x1="120" y1="74" x2="120" y2="158" stroke="#0F172A" strokeWidth="3" />
        <line x1="640" y1="74" x2="640" y2="158" stroke="#0F172A" strokeWidth="3" />
        <rect x="330" y="56" width="100" height="36" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
        <text x="380" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">R1 = {r1} Ohm</text>
        <rect x="330" y="140" width="100" height="36" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <text x="380" y="163" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">R2 = {r2} Ohm</text>
        {Array.from({ length: 8 }).map((_, idx) => (
          <circle key={`b1-${idx}`} cx={140 + ((idx * 65 + time * i1 * 48) % 480)} cy="74" r="4.5" fill="#15803D" />
        ))}
        {Array.from({ length: 8 }).map((_, idx) => (
          <circle key={`b2-${idx}`} cx={140 + ((idx * 65 + time * i2 * 48) % 480)} cy="158" r="4.5" fill="#B45309" />
        ))}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 13.2 (Sim 2): Galvanometer to Ammeter (Shunt) & Voltmeter Conversion
// ---------------------------------------------------------------------------

export function MeterConversionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"ammeter" | "voltmeter">("ammeter");
  const [targetRange, setTargetRange] = useState(5);
  const { time, reset } = useSimClock(playing, speed, 1);

  const gOhm = 100;
  const iG = 0.005; // 5 mA full-scale coil
  const shunt = (iG * gOhm) / Math.max(0.01, targetRange - iG);
  const seriesR = (targetRange * 10) / iG - gOhm; // voltmeter range = targetRange * 10 V
  const pulse = (time * 38) % 80;

  return (
    <PhysicsSimulationCard
      code="13.2"
      title="Galvanometer to Ammeter (Shunt) & Voltmeter Conversion"
      subtitle="Toggle low parallel Shunt S (ammeter) vs. high series multiplier R_s (voltmeter) to see exact coil protection."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("ammeter");
        setTargetRange(5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "ammeter"} onClick={() => setMode("ammeter")}>Ammeter (Parallel Shunt S)</SimModeButton>
            <SimModeButton active={mode === "voltmeter"} onClick={() => setMode("voltmeter")}>Voltmeter (Series High R_s)</SimModeButton>
          </div>
          <SimSlider
            label={mode === "ammeter" ? "Target Current Range (A)" : "Target Voltage Scale (x10 V)"}
            value={targetRange}
            min={1}
            max={10}
            step={1}
            unit={mode === "ammeter" ? "A" : "x10 V"}
            onChange={setTargetRange}
          />
        </div>
      }
      formulaReadout={
        mode === "ammeter"
          ? `S = (I_g G) / (I - I_g) = ${shunt.toFixed(3)} Ohm (in parallel)`
          : `R_s = (V / I_g) - G = ${seriesR.toFixed(0)} Ohm (in series)`
      }
      metrics={[
        { label: "Coil Resistance (G)", value: "100 Ohm", tone: "slate" },
        { label: "Max Safe Coil I_g", value: "5.0 mA", tone: "cobalt" },
        { label: mode === "ammeter" ? "Required Shunt S" : "Required Series R_s", value: mode === "ammeter" ? `${shunt.toFixed(3)} Ohm` : `${(seriesR / 1000).toFixed(2)} kOhm`, tone: "green" },
        { label: "Expanded Range", value: mode === "ammeter" ? `${targetRange} A` : `${targetRange * 10} V`, tone: "amber" },
      ]}
      explanation={
        mode === "ammeter"
          ? "A tiny parallel shunt diverts 99%+ of total current safely around the delicate galvanometer coil so only 5 mA passes through G at full-scale deflection."
          : "Adding a large series resistor limits total current down to 5 mA even when measuring high voltages across circuit terminals."
      }
    >
      <svg viewBox="0 0 760 220" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "ammeter" ? (
          <>
            <line x1="160" y1="84" x2="600" y2="84" stroke="#1B3B8C" strokeWidth="2.5" />
            <line x1="260" y1="146" x2="500" y2="146" stroke="#15803D" strokeWidth="4" />
            <line x1="260" y1="84" x2="260" y2="146" stroke="#0F172A" strokeWidth="2.4" />
            <line x1="500" y1="84" x2="500" y2="146" stroke="#0F172A" strokeWidth="2.4" />
            <circle cx="380" cy="84" r="24" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />
            <text x="380" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">G (5mA)</text>
            <rect x="330" y="132" width="100" height="28" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
            <text x="380" y="150" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">S = {shunt.toFixed(2)} Ohm</text>
            <circle cx={260 + pulse * 3} cy="146" r="5" fill="#15803D" />
          </>
        ) : (
          <>
            <line x1="140" y1="110" x2="620" y2="110" stroke="#0F172A" strokeWidth="2.6" />
            <circle cx="300" cy="110" r="24" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />
            <text x="300" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">G</text>
            <rect x="390" y="92" width="150" height="36" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.2" />
            <text x="465" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">R_s = {(seriesR / 1000).toFixed(2)} kOhm</text>
            <circle cx={160 + pulse * 5} cy="110" r="4.5" fill="#B45309" />
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 13.3: EMF, Internal Resistance & Maximum Power Transfer
// ---------------------------------------------------------------------------

export function MaxPowerTransferSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [loadR, setLoadR] = useState(5);
  const [internalR, setInternalR] = useState(5);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const emf = 12;
  const r = playing ? 1 + 19 * (0.5 + 0.5 * Math.sin(time)) : loadR;
  const current = emf / (r + internalR);
  const vTerm = emf - current * internalR;
  const pOut = current * current * r;
  const pMax = (emf * emf) / (4 * internalR);

  const pts = Array.from({ length: 50 }).map((_, i) => {
    const rr = 0.5 + (i / 49) * 20;
    const ii = emf / (rr + internalR);
    const pp = ii * ii * rr;
    return `${(110 + (rr / 20.5) * 560).toFixed(1)},${(226 - (pp / Math.max(pMax, 1)) * 162).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="13.3"
      title="EMF, Internal Resistance & Maximum Power Transfer"
      subtitle="Sweep external load resistor R to watch terminal voltage climb while delivered power peaks sharply when R = r."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setLoadR(5);
        setInternalR(5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="External Load Resistor (R)" value={r} min={0.5} max={20} step={0.5} unit="Ohm" onChange={(v) => { setPlaying(false); setLoadR(v); }} />
          <SimSlider label="Battery Internal Resistance (r)" value={internalR} min={1} max={10} step={0.5} unit="Ohm" onChange={setInternalR} />
        </div>
      }
      formulaReadout={`V = E - I r = ${vTerm.toFixed(2)} V  |  P_load = I^2 R = ${pOut.toFixed(2)} W  (Peak ${pMax.toFixed(2)} W at R = r)`}
      metrics={[
        { label: "Output Power (P)", value: `${pOut.toFixed(2)} W`, tone: Math.abs(r - internalR) < 0.6 ? "green" : "cobalt" },
        { label: "Terminal Voltage (V)", value: `${vTerm.toFixed(2)} V`, tone: "slate" },
        { label: "Current (I)", value: `${current.toFixed(2)} A`, tone: "amber" },
        { label: "Match Condition", value: Math.abs(r - internalR) < 0.6 ? "Peak (R = r)!" : `r = ${internalR} Ohm`, tone: Math.abs(r - internalR) < 0.6 ? "green" : "slate" },
      ]}
      explanation="If load R is too tiny, current is high but almost all energy heats inside the battery r. If R is huge, voltage stays high but current collapses. Exact impedance matching (R = r) maximizes delivered power."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="110" y1="226" x2="680" y2="226" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="110" y1="54" x2="110" y2="226" stroke="#0F172A" strokeWidth="1.8" />
        <line x1={110 + (internalR / 20.5) * 560} y1="60" x2={110 + (internalR / 20.5) * 560} y2="226" stroke="#15803D" strokeDasharray="4 3" />
        <polyline points={pts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <circle
          cx={110 + (r / 20.5) * 560}
          cy={226 - (pOut / Math.max(pMax, 1)) * 162}
          r="7.5"
          fill={Math.abs(r - internalR) < 0.6 ? "#15803D" : "#B45309"}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <text x={110 + (internalR / 20.5) * 560} y="48" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">
          Peak at R = r = {internalR} Ohm
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 13.4: Kirchhoff's Laws & Wheatstone Bridge Null Balance
// ---------------------------------------------------------------------------

export function WheatstoneBalanceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [rVar, setRVar] = useState(120);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const P = 100;
  const Q = 200;
  const S = 240;
  const R = rVar;
  const vLeft = 10 * (R / (P + R));
  const vRight = 10 * (S / (Q + S));
  const vBridge = vLeft - vRight;
  const balanced = Math.abs(vBridge) < 0.08;
  const needleDeg = Math.max(-42, Math.min(42, vBridge * 22));
  const iLeftArm = 10 / (P + R);
  const iRightArm = 10 / (Q + S);
  const fL = (time * iLeftArm * 12) % 1;
  const fR = (time * iRightArm * 12) % 1;
  const fB = (time * Math.abs(vBridge) * 0.55) % 1;

  return (
    <PhysicsSimulationCard
      code="13.4"
      title="Kirchhoff's Laws & Wheatstone Bridge Null Balance"
      subtitle="Tune resistor R until P/Q = R/S and watch the animated branch currents balance so the galvanometer needle zeroes."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setRVar(120);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Adjustable Arm Resistor (R)" value={R} min={40} max={220} step={2} unit="Ohm" onChange={setRVar} />
      }
      formulaReadout={`P/Q = ${(P / Q).toFixed(2)}  |  R/S = ${(R / S).toFixed(2)}  |  V_bridge = ${vBridge.toFixed(3)} V`}
      metrics={[
        { label: "Bridge Status", value: balanced ? "Null Balance!" : "Unbalanced", tone: balanced ? "green" : "amber" },
        { label: "P / Q Ratio", value: (P / Q).toFixed(2), tone: "slate" },
        { label: "R / S Ratio", value: (R / S).toFixed(2), tone: balanced ? "green" : "cobalt" },
        { label: "Balance Target R", value: "120 Ohm", tone: "cobalt" },
      ]}
      explanation="When P/Q equals R/S, Kirchhoff's voltage divider puts both middle bridge nodes at the exact same potential—so zero current flows through the central galvanometer."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Diamond bridge lines */}
        <polygon points="380,44 210,140 380,236 550,140" fill="none" stroke="#0F172A" strokeWidth="2.6" />
        <line x1="210" y1="140" x2="550" y2="140" stroke={balanced ? "#15803D" : "#B45309"} strokeWidth="2.4" />
        {/* Animated outer branch current pulses */}
        {[0, 0.5].map((off) => {
          const tL = (fL + off) % 1;
          const tR = (fR + off) % 1;
          return (
            <g key={off}>
              <circle cx={380 - 170 * tL} cy={44 + 96 * tL} r="4.5" fill="#1B3B8C" />
              <circle cx={210 + 170 * tL} cy={140 + 96 * tL} r="4.5" fill="#1B3B8C" />
              <circle cx={380 + 170 * tR} cy={44 + 96 * tR} r="4.5" fill="#15803D" />
              <circle cx={550 - 170 * tR} cy={140 + 96 * tR} r="4.5" fill="#15803D" />
            </g>
          );
        })}
        {/* Bridge cross-current pulse when unbalanced */}
        {!balanced && (
          <circle
            cx={vBridge > 0 ? 210 + fB * 340 : 550 - fB * 340}
            cy="140"
            r="5"
            fill="#B45309"
          />
        )}
        {/* Labels */}
        <text x="270" y="84" fontSize="11" fontWeight="700" fill="#1B3B8C">P = 100 Ohm</text>
        <text x="445" y="84" fontSize="11" fontWeight="700" fill="#15803D">Q = 200 Ohm</text>
        <text x="250" y="206" fontSize="11" fontWeight="700" fill="#0F172A">R = {R.toFixed(0)} Ohm</text>
        <text x="445" y="206" fontSize="11" fontWeight="700" fill="#0F172A">S = 240 Ohm</text>
        {/* Central Galvanometer Dial */}
        <circle cx="380" cy="140" r="34" fill="#FFFFFF" stroke={balanced ? "#15803D" : "#B45309"} strokeWidth="2.6" />
        <line
          x1="380"
          y1="158"
          x2={380 + 24 * Math.sin((needleDeg * Math.PI) / 180)}
          y2={158 - 24 * Math.cos((needleDeg * Math.PI) / 180)}
          stroke={balanced ? "#15803D" : "#B45309"}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text x="380" y="168" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">0</text>
      </svg>
    </PhysicsSimulationCard>
  );
}
