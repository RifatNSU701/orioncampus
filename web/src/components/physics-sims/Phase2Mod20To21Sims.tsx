"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const H0_HUBBLE = 70; // km/s/Mpc
const C_KM_S = 299792.458;

// ---------------------------------------------------------------------------
// 20.1: Energy Bands & p-type / n-type Semiconductor Doping
// ---------------------------------------------------------------------------

type BandMode = "conductor" | "insulator" | "intrinsic" | "ntype" | "ptype";

const BAND_INFO: Record<
  BandMode,
  { label: string; gapEv: string; gapPx: number; desc: string }
> = {
  conductor: {
    label: "Conductor (Metal)",
    gapEv: "0.0 eV (Overlap)",
    gapPx: 0,
    desc: "Valence and conduction bands overlap, so sea of free electrons conducts effortlessly at any temperature.",
  },
  insulator: {
    label: "Insulator (Glass)",
    gapEv: "~5.0 eV (Wide Gap)",
    gapPx: 88,
    desc: "A huge forbidden energy gap blocks electrons from jumping into the conduction band at ordinary temperatures.",
  },
  intrinsic: {
    label: "Intrinsic Silicon",
    gapEv: "1.1 eV (Narrow Gap)",
    gapPx: 46,
    desc: "Pure silicon conducts weakly at room temperature; raising temperature excites equal electron-hole pairs across the 1.1 eV gap.",
  },
  ntype: {
    label: "n-type (Donor P/As)",
    gapEv: "1.1 eV (Donor 0.05 eV below CB)",
    gapPx: 46,
    desc: "Pentavalent donor atoms sit just below the conduction band, easily donating abundant free majority electrons.",
  },
  ptype: {
    label: "p-type (Acceptor B/Al)",
    gapEv: "1.1 eV (Acceptor 0.05 eV above VB)",
    gapPx: 46,
    desc: "Trivalent acceptor atoms sit just above the valence band, capturing electrons and leaving mobile majority holes (+).",
  },
};

export function EnergyBandsDopingSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<BandMode>("ntype");
  const [tempK, setTempK] = useState(300);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const info = BAND_INFO[mode];
  const thermalFrac = (tempK - 100) / 500;
  const cbTop = 28;
  const cbBottom = mode === "conductor" ? 128 : 96 - info.gapPx / 2;
  const vbTop = mode === "conductor" ? 110 : 128 + info.gapPx / 2;
  const vbBottom = 212;

  const freeElectrons =
    mode === "conductor"
      ? 10
      : mode === "insulator"
        ? 0
        : mode === "ntype"
          ? 6 + Math.round(thermalFrac * 3)
          : mode === "intrinsic"
            ? 1 + Math.round(thermalFrac * 4)
            : Math.round(thermalFrac * 2);

  const freeHoles =
    mode === "conductor" || mode === "insulator"
      ? 0
      : mode === "ptype"
        ? 6 + Math.round(thermalFrac * 3)
        : mode === "intrinsic"
          ? 1 + Math.round(thermalFrac * 4)
          : Math.round(thermalFrac * 2);

  return (
    <PhysicsSimulationCard
      code="20.1"
      title="Energy Bands & p-type / n-type Semiconductor Doping"
      subtitle="Switch material type and raise temperature T to watch electrons and holes populate the conduction and valence bands."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("ntype");
        setTempK(300);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(["conductor", "insulator", "intrinsic", "ntype", "ptype"] as BandMode[]).map((m) => (
              <SimModeButton key={m} active={mode === m} onClick={() => setMode(m)}>
                {BAND_INFO[m].label}
              </SimModeButton>
            ))}
          </div>
          <SimSlider label="Temperature (T)" value={tempK} min={100} max={600} step={25} unit="K" onChange={setTempK} />
        </div>
      }
      formulaReadout={`Material: ${info.label}  |  Band Gap E_g = ${info.gapEv}  |  T = ${tempK} K`}
      metrics={[
        { label: "Conduction Electrons", value: `${freeElectrons}`, tone: "cobalt" },
        { label: "Mobile Holes (+)", value: `${freeHoles}`, tone: "amber" },
        { label: "Majority Carrier", value: mode === "insulator" ? "None" : mode === "ptype" ? "Holes (+)" : mode === "intrinsic" ? "Equal e- / h+" : "Electrons (-)", tone: "green" },
        { label: "Band Gap", value: info.gapEv.split(" ")[0] + " eV", tone: "slate" },
      ]}
      explanation={info.desc}
    >
      <svg viewBox="0 0 760 238" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Conduction Band */}
        <rect x="130" y={cbTop} width="500" height={Math.max(46, cbBottom - cbTop + 18)} rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="148" y={cbTop + 18} fontSize="11" fontWeight="700" fill="#1B3B8C">Conduction Band (Empty / Mobile Electrons)</text>
        {/* Valence Band */}
        <rect x="130" y={vbTop} width="500" height={Math.max(46, vbBottom - vbTop)} rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <text x="148" y={vbBottom - 10} fontSize="11" fontWeight="700" fill="#B45309">Valence Band (Bound States / Mobile Holes)</text>
        {/* Impurity Levels */}
        {mode === "ntype" && (
          <line x1="150" y1={cbBottom + 24} x2="610" y2={cbBottom + 24} stroke="#15803D" strokeWidth="2" strokeDasharray="6 4" />
        )}
        {mode === "ptype" && (
          <line x1="150" y1={vbTop - 10} x2="610" y2={vbTop - 10} stroke="#15803D" strokeWidth="2" strokeDasharray="6 4" />
        )}
        {/* Mobile Electrons */}
        {Array.from({ length: freeElectrons }).map((_, i) => {
          const ex = 160 + ((i * 55 + time * (26 + tempK * 0.08)) % 440);
          const ey = cbTop + 34 + (i % 2) * 16;
          return (
            <g key={`e-${i}`}>
              <circle cx={ex} cy={ey} r="7" fill="#1B3B8C" />
              <text x={ex} y={ey + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">-</text>
            </g>
          );
        })}
        {/* Mobile Holes */}
        {Array.from({ length: freeHoles }).map((_, i) => {
          const hx = 600 - ((i * 58 + time * (18 + tempK * 0.05)) % 440);
          const hy = vbTop + 20 + (i % 2) * 14;
          return (
            <g key={`h-${i}`}>
              <circle cx={hx} cy={hy} r="7" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.2" />
              <text x={hx} y={hy + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">+</text>
            </g>
          );
        })}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 20.2 (Sim 1): p-n Junction Depletion Layer & I-V Characteristic
// ---------------------------------------------------------------------------

export function PnJunctionIvSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [biasV, setBiasV] = useState(0.75);
  const { time, reset } = useSimClock(playing, speed, 0.75);

  const vNow = playing ? -3.0 + 4.2 * (0.5 + 0.5 * Math.sin(time)) : biasV;
  const deplWidth = Math.max(8, Math.min(116, 44 - vNow * 16));
  const currentMa =
    vNow <= 0 ? -0.02 : vNow < 0.55 ? 0.05 : Math.min(40, 0.1 * Math.exp((vNow - 0.52) * 9.5));
  const conducting = vNow >= 0.65;

  const curvePts = Array.from({ length: 65 }).map((_, i) => {
    const v = -5 + (i / 64) * 6.2; // -5 to +1.2 V
    const ii = v <= 0 ? -0.02 : v < 0.55 ? 0.05 : Math.min(40, 0.1 * Math.exp((v - 0.52) * 9.5));
    return `${(430 + ((v + 5) / 6.2) * 280).toFixed(1)},${(198 - (ii / 40) * 144).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="20.2"
      title="p-n Junction Depletion Layer & I-V Characteristic"
      subtitle="Sweep bias voltage from -5.0 V (reverse) to +1.2 V (forward) to shrink the depletion zone and climb the 0.7 V silicon knee."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setBiasV(0.75);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Bias Voltage (V_d)" value={vNow} min={-5.0} max={1.2} step={0.05} unit="V" onChange={(v) => { setPlaying(false); setBiasV(v); }} />
      }
      formulaReadout={`V_d = ${vNow.toFixed(2)} V  |  I_d = ${currentMa.toFixed(2)} mA  |  Silicon Knee ~ 0.70 V`}
      metrics={[
        { label: "Bias Mode", value: vNow < -0.1 ? "Reverse Bias" : conducting ? "Forward (ON)" : "Threshold", tone: conducting ? "green" : vNow < -0.1 ? "amber" : "cobalt" },
        { label: "Depletion Width", value: `${deplWidth.toFixed(0)} px`, tone: "slate" },
        { label: "Diode Current", value: `${currentMa.toFixed(2)} mA`, tone: conducting ? "green" : "cobalt" },
        { label: "Barrier Voltage", value: "0.70 V (Si)", tone: "amber" },
      ]}
      explanation="Reverse bias pulls majority carriers away from the junction, widening the insulating depletion layer so almost zero current flows. Forward bias above 0.7 V overcomes the built-in barrier and switches the silicon diode on."
    >
      <svg viewBox="0 0 760 242" className="block h-auto w-full bg-[#FFFFFF]">
        {/* p-type & n-type blocks */}
        <rect x="44" y="64" width="160" height="114" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <rect x="204" y="64" width="160" height="114" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        {/* Depletion Zone centered at x=204 */}
        <rect x={204 - deplWidth / 2} y="64" width={deplWidth} height="114" fill="#E2E8F0" stroke="#64748B" strokeDasharray="4 3" />
        <text x="124" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">p-type (Holes +)</text>
        <text x="284" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">n-type (Electrons -)</text>
        <text x="204" y="52" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Depletion Zone ({deplWidth.toFixed(0)} px)</text>
        {/* Crossing carriers when forward conducting */}
        {conducting && [0, 0.25, 0.5, 0.75].map((off) => {
          const f = (time * 0.7 + off) % 1;
          return <circle key={off} cx={64 + f * 280} cy={121 + (off % 0.5 === 0 ? -18 : 18)} r="5" fill="#15803D" />;
        })}

        {/* I-V Curve */}
        <line x1="430" y1="198" x2="710" y2="198" stroke="#0F172A" strokeWidth="1.8" />
        <line x1={430 + (5 / 6.2) * 280} y1="48" x2={430 + (5 / 6.2) * 280} y2="206" stroke="#0F172A" strokeWidth="1.6" />
        <polyline points={curvePts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <circle
          cx={430 + ((vNow + 5) / 6.2) * 280}
          cy={198 - (currentMa / 40) * 144}
          r="6.5"
          fill={conducting ? "#15803D" : "#B45309"}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <text x="570" y="226" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Silicon Diode I-V Curve (Knee at 0.7 V)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 20.2 (Sim 2): Half-Wave vs. Full-Wave Bridge Rectifier
// ---------------------------------------------------------------------------

export function BridgeRectifierSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [topology, setTopology] = useState<"half" | "full">("full");
  const [capOn, setCapOn] = useState(false);
  const { time, reset } = useSimClock(playing, speed, 1);

  const acPts = Array.from({ length: 80 }).map((_, i) => {
    const f = i / 79;
    return `${(60 + f * 640).toFixed(1)},${(90 - Math.sin(f * Math.PI * 4 - time * 2.4) * 42).toFixed(1)}`;
  }).join(" ");

  const dcPts = Array.from({ length: 80 }).map((_, i) => {
    const f = i / 79;
    const raw = Math.sin(f * Math.PI * 4 - time * 2.4);
    const rect = topology === "half" ? Math.max(0, raw) : Math.abs(raw);
    const val = capOn
      ? topology === "full"
        ? 0.78 + 0.22 * rect
        : 0.52 + 0.48 * rect
      : rect;
    return `${(60 + f * 640).toFixed(1)},${(206 - val * 56).toFixed(1)}`;
  }).join(" ");

  const ripplePct = capOn ? (topology === "full" ? 12 : 31) : topology === "full" ? 48 : 121;

  return (
    <PhysicsSimulationCard
      code="20.2"
      title="Half-Wave vs. Full-Wave Bridge Rectifier"
      subtitle="Compare 1-diode half-wave blocking against 4-diode full-wave bridge rectification, and switch on a smoothing filter capacitor."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTopology("full");
        setCapOn(false);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={topology === "half"} onClick={() => setTopology("half")}>Half-Wave (1 Diode)</SimModeButton>
          <SimModeButton active={topology === "full"} onClick={() => setTopology("full")}>Full-Wave Bridge (4 Diodes)</SimModeButton>
          <SimModeButton active={capOn} onClick={() => setCapOn((c) => !c)}>
            Smoothing Capacitor: {capOn ? "ON" : "OFF"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`Topology: ${topology === "full" ? "Full-Wave Bridge" : "Half-Wave"}  |  Filter C: ${capOn ? "ON (Low Ripple)" : "OFF (Pulsating DC)"}`}
      metrics={[
        { label: "Active Diodes", value: topology === "full" ? "4 (2 per half)" : "1", tone: "cobalt" },
        { label: "Ripple Factor", value: `${ripplePct}%`, tone: capOn ? "green" : "amber" },
        { label: "Output Frequency", value: topology === "full" ? "2 f_in" : "f_in", tone: "slate" },
        { label: "Signal Quality", value: capOn && topology === "full" ? "Smooth DC" : "Pulsating DC", tone: capOn && topology === "full" ? "green" : "amber" },
      ]}
      explanation="A half-wave rectifier discards every negative half-cycle. A 4-diode bridge flips negative halves upward so power pulses twice as fast, and a parallel capacitor holds charge across valleys to yield steady DC."
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="60" y1="90" x2="700" y2="90" stroke="#CBD5E1" strokeDasharray="4 4" />
        <text x="64" y="34" fontSize="10.5" fontWeight="700" fill="#1B3B8C">AC Input (V_in)</text>
        <polyline points={acPts} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <line x1="60" y1="206" x2="700" y2="206" stroke="#0F172A" strokeWidth="1.6" />
        <text x="64" y="142" fontSize="10.5" fontWeight="700" fill="#15803D">Rectified DC Output (V_out)</text>
        <polyline points={dcPts} fill="none" stroke="#15803D" strokeWidth="3" />
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 20.3: NPN Transistor Switch & Common-Emitter Amplifier
// ---------------------------------------------------------------------------

export function NpnTransistorSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"amp" | "switch">("amp");
  const [ibUa, setIbUa] = useState(40);
  const [betaGain, setBetaGain] = useState(120);
  const { time, reset } = useSimClock(playing, speed, 1);

  const icRawMa = (ibUa * 1e-6 * betaGain) * 1000;
  const saturated = icRawMa >= 15;
  const icMa = Math.min(15, icRawMa);
  const ieMa = icMa + ibUa / 1000;

  const inPts = Array.from({ length: 64 }).map((_, i) => {
    const f = i / 63;
    return `${(380 + f * 330).toFixed(1)},${(84 - Math.sin(f * Math.PI * 4 - time * 2.2) * 16).toFixed(1)}`;
  }).join(" ");

  const outAmp = Math.min(54, (betaGain / 120) * 38);
  const outPts = Array.from({ length: 64 }).map((_, i) => {
    const f = i / 63;
    // Inverted 180 deg amplified output
    return `${(380 + f * 330).toFixed(1)},${(176 + Math.sin(f * Math.PI * 4 - time * 2.2) * outAmp).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="20.3"
      title="NPN Transistor Switch & Common-Emitter Amplifier"
      subtitle="Control collector current I_C = beta I_B using tiny microamp base currents, or inspect 180 deg inverted common-emitter AC amplification."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("amp");
        setIbUa(40);
        setBetaGain(120);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "amp"} onClick={() => setMode("amp")}>CE Amplifier (180 deg Inverted)</SimModeButton>
            <SimModeButton active={mode === "switch"} onClick={() => setMode("switch")}>Digital Switch (Cutoff / Sat)</SimModeButton>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <SimSlider label="Base Current (I_B)" value={ibUa} min={0} max={120} step={5} unit="uA" onChange={setIbUa} />
            <SimSlider label="Current Gain (beta)" value={betaGain} min={50} max={250} step={10} unit="x" onChange={setBetaGain} />
          </div>
        </div>
      }
      formulaReadout={`I_C = beta I_B = ${icMa.toFixed(2)} mA ${saturated ? "(SATURATED)" : ""}  |  I_E = I_B + I_C = ${ieMa.toFixed(2)} mA`}
      metrics={[
        { label: "Base Current (I_B)", value: `${ibUa} uA`, tone: "cobalt" },
        { label: "Collector (I_C)", value: `${icMa.toFixed(2)} mA`, tone: saturated ? "amber" : "green" },
        { label: "Emitter (I_E)", value: `${ieMa.toFixed(2)} mA`, tone: "slate" },
        { label: "Operating Region", value: ibUa === 0 ? "Cutoff (OFF)" : saturated ? "Saturation (ON)" : "Active Linear", tone: ibUa === 0 ? "slate" : saturated ? "amber" : "green" },
      ]}
      explanation="A tiny microamp change into the NPN base regulates a milliamp collector current beta times larger. In a common-emitter amplifier, rising input pulls collector voltage down, creating an inverted amplified waveform."
    >
      <svg viewBox="0 0 760 238" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Transistor Schematic Symbol */}
        <circle cx="200" cy="119" r="52" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
        <line x1="176" y1="88" x2="176" y2="150" stroke="#0F172A" strokeWidth="4" />
        <line x1="100" y1="119" x2="176" y2="119" stroke="#1B3B8C" strokeWidth="2.8" />
        <line x1="176" y1="104" x2="232" y2="62" stroke="#15803D" strokeWidth="3" />
        <line x1="176" y1="134" x2="232" y2="176" stroke="#B45309" strokeWidth="3" />
        <text x="116" y="108" fontSize="10.5" fontWeight="700" fill="#1B3B8C">B: {ibUa} uA</text>
        <text x="242" y="64" fontSize="10.5" fontWeight="700" fill="#15803D">C: {icMa.toFixed(1)} mA</text>
        <text x="242" y="182" fontSize="10.5" fontWeight="700" fill="#B45309">E: {ieMa.toFixed(1)} mA</text>

        {mode === "amp" ? (
          <>
            <text x="382" y="54" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Small Input (v_in)</text>
            <line x1="380" y1="84" x2="710" y2="84" stroke="#CBD5E1" strokeDasharray="4 4" />
            <polyline points={inPts} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
            <text x="382" y="132" fontSize="10.5" fontWeight="700" fill="#15803D">Amplified Inverted Output (v_out)</text>
            <line x1="380" y1="176" x2="710" y2="176" stroke="#CBD5E1" strokeDasharray="4 4" />
            <polyline points={outPts} fill="none" stroke="#15803D" strokeWidth="3" />
          </>
        ) : (
          <>
            <rect x="440" y="74" width="210" height="90" rx="10" fill={ibUa === 0 ? "#FAF9F6" : saturated ? "#FFFBEB" : "#F0FDF4"} stroke={ibUa === 0 ? "#94A3B8" : saturated ? "#B45309" : "#15803D"} strokeWidth="2.6" />
            <text x="545" y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0F172A">
              {ibUa === 0 ? "SWITCH OPEN" : saturated ? "FULLY ON (SAT)" : "PARTIAL ON"}
            </text>
            <text x="545" y="138" textAnchor="middle" fontSize="11" fill="#475569">I_C = {icMa.toFixed(2)} mA</text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 20.4: Digital Logic Gates & Binary/Decimal/Hex Lab
// ---------------------------------------------------------------------------

type GateType = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR";

function evalGate(g: GateType, a: 0 | 1, b: 0 | 1): 0 | 1 {
  switch (g) {
    case "AND": return (a & b) as 0 | 1;
    case "OR": return (a | b) as 0 | 1;
    case "NOT": return (a ? 0 : 1);
    case "NAND": return ((a & b) ? 0 : 1);
    case "NOR": return ((a | b) ? 0 : 1);
    case "XOR": return (a ^ b) as 0 | 1;
  }
}

export function LogicGatesBaseSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [gate, setGate] = useState<GateType>("XOR");
  const [inA, setInA] = useState<0 | 1>(1);
  const [inB, setInB] = useState<0 | 1>(0);
  const [bits, setBits] = useState<[0 | 1, 0 | 1, 0 | 1, 0 | 1]>([1, 0, 1, 0]);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const out = evalGate(gate, inA, inB);
  const decVal = bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3];
  const hexVal = decVal.toString(16).toUpperCase();
  const pulse = (time * 90) % 140;

  return (
    <PhysicsSimulationCard
      code="20.4"
      title="Digital Logic Gates & Binary/Decimal/Hex Lab"
      subtitle="Toggle logic gate inputs to watch live signal flow and truth-table state, plus convert 4-bit binary values to decimal and hex."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setGate("XOR");
        setInA(1);
        setInB(0);
        setBits([1, 0, 1, 0]);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(["AND", "OR", "NOT", "NAND", "NOR", "XOR"] as GateType[]).map((g) => (
              <SimModeButton key={g} active={gate === g} onClick={() => setGate(g)}>{g}</SimModeButton>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SimModeButton active={inA === 1} onClick={() => setInA(inA === 1 ? 0 : 1)}>Input A: {inA}</SimModeButton>
            {gate !== "NOT" && (
              <SimModeButton active={inB === 1} onClick={() => setInB(inB === 1 ? 0 : 1)}>Input B: {inB}</SimModeButton>
            )}
            <span className="ml-2 text-xs font-semibold text-[#475569]">4-bit Binary:</span>
            {bits.map((b, idx) => (
              <SimModeButton
                key={idx}
                active={b === 1}
                onClick={() => {
                  const next = [...bits] as [0 | 1, 0 | 1, 0 | 1, 0 | 1];
                  next[idx] = b === 1 ? 0 : 1;
                  setBits(next);
                }}
              >
                {b}
              </SimModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={`${gate}(${inA}${gate === "NOT" ? "" : `, ${inB}`}) = ${out}  |  Binary ${bits.join("")} = Decimal ${decVal} = Hex 0x${hexVal}`}
      metrics={[
        { label: "Gate Output (Y)", value: `${out} (${out ? "HIGH" : "LOW"})`, tone: out ? "green" : "slate" },
        { label: "Binary (4-bit)", value: bits.join(""), tone: "cobalt" },
        { label: "Decimal", value: `${decVal}`, tone: "amber" },
        { label: "Hexadecimal", value: `0x${hexVal}`, tone: "green" },
      ]}
      explanation="Digital processors combine billions of microscopic transistor switches into logic gates (AND, OR, NOT, XOR) operating on binary 0/1 voltage levels. Four binary bits map cleanly to one hexadecimal digit (0 to F)."
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Input Wires */}
        <line x1="80" y1={gate === "NOT" ? 113 : 82} x2="260" y2={gate === "NOT" ? 113 : 82} stroke={inA ? "#15803D" : "#94A3B8"} strokeWidth="4" />
        {inA === 1 && <circle cx={80 + pulse} cy={gate === "NOT" ? 113 : 82} r="5.5" fill="#15803D" />}
        {gate !== "NOT" && (
          <>
            <line x1="80" y1="144" x2="260" y2="144" stroke={inB ? "#15803D" : "#94A3B8"} strokeWidth="4" />
            {inB === 1 && <circle cx={80 + pulse} cy="144" r="5.5" fill="#15803D" />}
          </>
        )}
        {/* Gate Box */}
        <rect x="260" y="64" width="120" height="98" rx="12" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.8" />
        <text x="320" y="120" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1B3B8C">{gate}</text>
        {/* Output Wire */}
        <line x1="380" y1="113" x2="540" y2="113" stroke={out ? "#15803D" : "#94A3B8"} strokeWidth="4" />
        {out === 1 && <circle cx={385 + (pulse % 140)} cy="113" r="6" fill="#15803D" />}
        <circle cx="556" cy="113" r="22" fill={out ? "#15803D" : "#FAF9F6"} stroke={out ? "#15803D" : "#94A3B8"} strokeWidth="2.4" />
        <text x="556" y="119" textAnchor="middle" fontSize="15" fontWeight="700" fill={out ? "#FFFFFF" : "#475569"}>{out}</text>

        {/* Compact Truth Table */}
        <text x="655" y="48" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Truth Table</text>
        {(gate === "NOT" ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).map(([a, b], i) => {
          const yVal = evalGate(gate, a as 0 | 1, b as 0 | 1);
          const isMatch = a === inA && (gate === "NOT" || b === inB);
          return (
            <g key={i}>
              <rect x="605" y={62 + i * 32} width="100" height="26" rx="4" fill={isMatch ? "#F0FDF4" : "#FAF9F6"} stroke={isMatch ? "#15803D" : "#E2E8F0"} />
              <text x="655" y={79 + i * 32} textAnchor="middle" fontSize="11" fontWeight={isMatch ? "700" : "500"} fill={isMatch ? "#15803D" : "#475569"}>
                {gate === "NOT" ? `${a} -> ${yVal}` : `${a}  ${b} -> ${yVal}`}
              </text>
            </g>
          );
        })}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 21.1: Stellar Parallax & Astronomical Distance Scales
// ---------------------------------------------------------------------------

export function StellarParallaxSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [distPc, setDistPc] = useState(2.0);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const parallaxArcsec = 1 / distPc;
  const distLy = distPc * 3.2616;
  const distAu = distPc * 206265;
  const earthY = 128 + Math.sin(time * 1.1) * 62;
  const shiftPx = (parallaxArcsec / 2) * 58 * (-Math.sin(time * 1.1));

  return (
    <PhysicsSimulationCard
      code="21.1"
      title="Stellar Parallax & Astronomical Distance Scales (AU, ly, pc)"
      subtitle="Watch Earth orbit the Sun (1 AU baseline), shifting a nearby star against distant background stars per d(pc) = 1 / p(arcsec)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDistPc(2.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Star Distance (d)" value={distPc} min={0.5} max={10.0} step={0.5} unit="pc" onChange={setDistPc} />
      }
      formulaReadout={`p = 1 / d = ${parallaxArcsec.toFixed(3)} arcsec  |  d = ${distPc.toFixed(1)} pc = ${distLy.toFixed(2)} ly = ${(distAu / 1e5).toFixed(2)} x10^5 AU`}
      metrics={[
        { label: "Parallax Angle (p)", value: `${parallaxArcsec.toFixed(3)}"`, tone: "green" },
        { label: "Parsecs (pc)", value: `${distPc.toFixed(1)} pc`, tone: "cobalt" },
        { label: "Light-Years (ly)", value: `${distLy.toFixed(2)} ly`, tone: "amber" },
        { label: "Baseline", value: "1.00 AU", tone: "slate" },
      ]}
      explanation="One parsec is the distance where a 1 AU orbital baseline subtends exactly 1 arcsecond. Closer stars swing farther back and forth against fixed background stars every six months."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Sun & Earth orbit */}
        <ellipse cx="140" cy="128" rx="22" ry="62" fill="none" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.6" />
        <circle cx="140" cy="128" r="14" fill="#B45309" />
        <circle cx="140" cy={earthY} r="7.5" fill="#1B3B8C" />
        {/* Nearby star */}
        <circle cx="380" cy="128" r="10" fill="#15803D" />
        <line x1="140" y1={earthY} x2="680" y2={128 + shiftPx * 1.6} stroke="#1B3B8C" strokeDasharray="5 3" strokeWidth="1.8" />
        {/* Distant background backdrop */}
        <rect x="664" y="34" width="20" height="188" rx="4" fill="#FAF9F6" stroke="#94A3B8" />
        <circle cx="674" cy={128 + shiftPx * 1.6} r="6" fill="#15803D" />
        <text x="140" y="218" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Earth Orbit (1 AU)</text>
        <text x="380" y="158" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Nearby Star</text>
        <text x="674" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Backdrop</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 21.2 (Sim 1): Stellar Evolution Lifecycle by Mass
// ---------------------------------------------------------------------------

export function StellarEvolutionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [massSun, setMassSun] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 0.75);

  const stageIdx = Math.floor(time % 4);
  const remnant = massSun < 8 ? "White Dwarf" : massSun < 20 ? "Neutron Star" : "Black Hole";
  const stageLabels = [
    "1. Protostar (Gas Collapse)",
    "2. Main Sequence (H -> He Fusion)",
    massSun < 8 ? "3. Red Giant" : "3. Red Supergiant",
    `4. ${remnant}`,
  ];
  const radiusPx = stageIdx === 0 ? 34 : stageIdx === 1 ? 26 + Math.min(20, massSun) : stageIdx === 2 ? 68 : remnant === "White Dwarf" ? 18 : 12;
  const color = stageIdx === 2 ? "#B45309" : stageIdx === 3 ? (remnant === "Black Hole" ? "#0F172A" : "#1B3B8C") : massSun >= 8 ? "#1B3B8C" : "#B45309";

  return (
    <PhysicsSimulationCard
      code="21.2"
      title="Stellar Evolution Lifecycle by Mass"
      subtitle="Slide initial mass from 0.5 to 25 M_sun to watch whether a star ends as a White Dwarf, Neutron Star, or Black Hole."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMassSun(1.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Initial Star Mass" value={massSun} min={0.5} max={25.0} step={0.5} unit="M_sun" onChange={setMassSun} />
      }
      formulaReadout={`Mass = ${massSun.toFixed(1)} M_sun  |  Stage: ${stageLabels[stageIdx]}  |  Remnant: ${remnant}`}
      metrics={[
        { label: "Final Remnant", value: remnant, tone: remnant === "Black Hole" ? "slate" : remnant === "Neutron Star" ? "cobalt" : "green" },
        { label: "Current Stage", value: `${stageIdx + 1} / 4`, tone: "amber" },
        { label: "Chandrasekhar Limit", value: "1.4 M_sun core", tone: "slate" },
        { label: "Mass", value: `${massSun.toFixed(1)} M_sun`, tone: "cobalt" },
      ]}
      explanation="A star's mass dictates its death. Low- and medium-mass stars shed gentle planetary nebulae leaving a White Dwarf supported below the 1.4 M_sun Chandrasekhar limit, while massive stars explode as supernovae into Neutron Stars or Black Holes."
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <circle cx="380" cy="108" r={radiusPx} fill={color} stroke={remnant === "Black Hole" && stageIdx === 3 ? "#B45309" : undefined} strokeWidth="3" />
        <text x="380" y="204" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
          {stageLabels[stageIdx]}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 21.2 (Sim 2): Black Hole Event Horizon & Gravitational Light Bending
// ---------------------------------------------------------------------------

export function BlackHoleHorizonSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [massSun, setMassSun] = useState(15);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const rsKm = 2.953 * massSun; // 2GM/c^2 approx 2.953 km per solar mass
  const horizonPx = 18 + (massSun / 50) * 34;
  const f = (time * 0.45) % 1;

  return (
    <PhysicsSimulationCard
      code="21.2"
      title="Black Hole Event Horizon & Gravitational Light Bending"
      subtitle="Scale black-hole mass to expand Schwarzschild radius R_s = 2GM/c^2 and observe grazing light rays lensing or spiraling inward."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMassSun(15);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Black Hole Mass" value={massSun} min={5} max={50} step={1} unit="M_sun" onChange={setMassSun} />
      }
      formulaReadout={`R_s = 2 G M / c^2 = ${rsKm.toFixed(1)} km  (Escape speed equals c at Event Horizon)`}
      metrics={[
        { label: "Schwarzschild R_s", value: `${rsKm.toFixed(1)} km`, tone: "cobalt" },
        { label: "Mass", value: `${massSun} M_sun`, tone: "slate" },
        { label: "Far Photon", value: "Deflected (Lensed)", tone: "green" },
        { label: "Inner Photon", value: "Captured Inside R_s", tone: "amber" },
      ]}
      explanation="Extreme spacetime curvature bends passing starlight even though photons have zero rest mass. Any photon passing inside the capture boundary spirals across the event horizon R_s and can never escape."
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Deflected outer ray */}
        <path d="M 60 44 Q 380 48 700 84" fill="none" stroke="#15803D" strokeWidth="2.4" />
        {/* Strongly bent ray */}
        <path d="M 60 88 Q 360 92 670 198" fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        {/* Captured ray */}
        <path d={`M 60 ${126 - horizonPx * 0.4} Q 270 ${126 - horizonPx * 0.35} 380 120`} fill="none" stroke="#B45309" strokeWidth="2.4" strokeDasharray="5 3" />
        {/* Black Hole Event Horizon */}
        <circle cx="380" cy="120" r={horizonPx + 10} fill="#FFFBEB" stroke="#B45309" strokeDasharray="4 4" strokeWidth="1.5" />
        <circle cx="380" cy="120" r={horizonPx} fill="#0F172A" />
        {/* Animated photon dots */}
        <circle cx={60 + f * 640} cy={44 + f * f * 40} r="5" fill="#15803D" />
        <circle cx={60 + f * 310} cy={126 - horizonPx * 0.4} r="5" fill="#B45309" />
        <text x="380" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Event Horizon R_s = {rsKm.toFixed(1)} km (dashed amber ring = photon sphere)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 21.3: Hubble Expansion & Cosmological Redshift
// ---------------------------------------------------------------------------

export function HubbleRedshiftSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [distMpc, setDistMpc] = useState(350);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const vKmS = H0_HUBBLE * distMpc;
  const zRedshift = vKmS / C_KM_S;
  const scaleFactor = 1 + ((time * 0.14) % 0.65);

  return (
    <PhysicsSimulationCard
      code="21.3"
      title="Hubble Expansion & Cosmological Redshift"
      subtitle="Watch galaxies recede faster at greater distances (v = H0 d), stretching emitted hydrogen spectral lines toward the red end."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDistMpc(350);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Galaxy Distance (d)" value={distMpc} min={50} max={900} step={25} unit="Mpc" onChange={setDistMpc} />
      }
      formulaReadout={`v = H0 d = 70 x ${distMpc} = ${vKmS.toFixed(0)} km/s  |  Redshift z ~ v/c = ${zRedshift.toFixed(3)}`}
      metrics={[
        { label: "Recession Speed (v)", value: `${vKmS.toFixed(0)} km/s`, tone: "amber" },
        { label: "Redshift (z)", value: zRedshift.toFixed(3), tone: "cobalt" },
        { label: "Hubble Constant H0", value: "70 km/s/Mpc", tone: "slate" },
        { label: "H-alpha Shifted", value: `${(656.3 * (1 + zRedshift)).toFixed(0)} nm`, tone: "green" },
      ]}
      explanation="Space itself expands uniformly, carrying distant galaxies away faster the farther they are. Expanding space stretches light wavelengths en route, producing Hubble's cosmological redshift."
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Expanding grid dots */}
        {[-2, -1, 0, 1, 2].map((gx) =>
          [-1, 0, 1].map((gy) => (
            <circle key={`${gx}-${gy}`} cx={190 + gx * 58 * scaleFactor} cy={112 + gy * 48 * scaleFactor} r={gx === 0 && gy === 0 ? 7 : 5} fill={gx === 0 && gy === 0 ? "#1B3B8C" : "#B45309"} />
          ))
        )}
        <text x="190" y="218" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Expanding Space Grid (a(t) = {scaleFactor.toFixed(2)})</text>
        {/* Spectral line shift */}
        <rect x="420" y="54" width="290" height="50" rx="6" fill="#0F172A" />
        <line x1="470" y1="54" x2="470" y2="104" stroke="#2563EB" strokeWidth="4" />
        <line x1="560" y1="54" x2="560" y2="104" stroke="#15803D" strokeWidth="4" />
        <line x1="635" y1="54" x2="635" y2="104" stroke="#DC2626" strokeWidth="4" />
        <text x="420" y="44" fontSize="10.5" fontWeight="700" fill="#0F172A">Lab Hydrogen Lines (Rest Frame)</text>

        <rect x="420" y="138" width="290" height="50" rx="6" fill="#0F172A" />
        <line x1={470 + zRedshift * 240} y1="138" x2={470 + zRedshift * 240} y2="188" stroke="#2563EB" strokeWidth="4" />
        <line x1={560 + zRedshift * 240} y1="138" x2={560 + zRedshift * 240} y2="188" stroke="#15803D" strokeWidth="4" />
        <line x1={Math.min(704, 635 + zRedshift * 240)} y1="138" x2={Math.min(704, 635 + zRedshift * 240)} y2="188" stroke="#DC2626" strokeWidth="4" />
        <text x="420" y="128" fontSize="10.5" fontWeight="700" fill="#B45309">Observed Distant Galaxy (Redshifted z = {zRedshift.toFixed(3)})</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 21.4: Big Bang Cosmic Timeline & Dark Matter Rotation Curve
// ---------------------------------------------------------------------------

const EPOCHS = [
  { name: "Big Bang / Inflation", age: "t < 10^-32 s", temp: "> 10^27 K", r: 16, note: "Extreme density and rapid expansion of space begins." },
  { name: "Nucleosynthesis", age: "3 minutes", temp: "10^9 K", r: 34, note: "Protons and neutrons fuse into primordial Hydrogen and Helium." },
  { name: "CMB Recombination", age: "380,000 yr", temp: "3,000 K", r: 58, note: "Neutral atoms form and the universe becomes transparent, releasing the CMB." },
  { name: "First Stars & Galaxies", age: "400 Myr", temp: "60 K", r: 84, note: "Gravity collapses gas clouds into the first bright stars and galaxies." },
  { name: "Present Day Universe", age: "13.8 Gyr", temp: "2.73 K", r: 112, note: "Accelerating expansion cools the CMB background to 2.73 K today." },
] as const;

export function CosmicTimelineDarkMatterSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"timeline" | "darkmatter">("timeline");
  const [epochIdx, setEpochIdx] = useState(2);
  const [showDarkMatter, setShowDarkMatter] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const curIdx = mode === "timeline" && playing ? Math.floor(time % EPOCHS.length) : epochIdx;
  const ep = EPOCHS[curIdx];

  const kepPts = Array.from({ length: 40 }).map((_, i) => {
    const r = 1 + (i / 39) * 29; // kpc
    const v = r < 4 ? (r / 4) * 220 : 220 * Math.sqrt(4 / r);
    return `${(110 + (r / 30) * 560).toFixed(1)},${(206 - (v / 260) * 145).toFixed(1)}`;
  }).join(" ");

  const obsPts = Array.from({ length: 40 }).map((_, i) => {
    const r = 1 + (i / 39) * 29;
    const v = r < 4 ? (r / 4) * 220 : 220 + 6 * Math.sin(r * 0.4);
    return `${(110 + (r / 30) * 560).toFixed(1)},${(206 - (v / 260) * 145).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="21.4"
      title="Big Bang Cosmic Timeline & Dark Matter Rotation Curve"
      subtitle="Scrub cosmic epochs from the Big Bang to 13.8 Gyr, or compare Keplerian dropoff against observed flat galaxy rotation speeds."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("timeline");
        setEpochIdx(2);
        setShowDarkMatter(true);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "timeline"} onClick={() => setMode("timeline")}>Big Bang Timeline</SimModeButton>
            <SimModeButton active={mode === "darkmatter"} onClick={() => setMode("darkmatter")}>Dark Matter Curve</SimModeButton>
            {mode === "darkmatter" && (
              <SimModeButton active={showDarkMatter} onClick={() => setShowDarkMatter((d) => !d)}>
                Observed Flat Curve: {showDarkMatter ? "ON" : "OFF"}
              </SimModeButton>
            )}
          </div>
          {mode === "timeline" && (
            <SimSlider label="Cosmic Epoch Step" value={curIdx} min={0} max={4} step={1} unit="" onChange={(v) => { setPlaying(false); setEpochIdx(v); }} />
          )}
        </div>
      }
      formulaReadout={
        mode === "timeline"
          ? `${ep.name} (${ep.age})  |  Cosmic Background Temperature T = ${ep.temp}`
          : `Expected Keplerian v(r) ~ 1/sqrt(r)  vs.  Observed flat ~220 km/s -> Dark Matter halo mass required`
      }
      metrics={
        mode === "timeline"
          ? [
              { label: "Epoch", value: ep.name.split(" ")[0], tone: "cobalt" },
              { label: "Age", value: ep.age, tone: "slate" },
              { label: "Temperature", value: ep.temp, tone: "amber" },
              { label: "Step", value: `${curIdx + 1} / 5`, tone: "green" },
            ]
          : [
              { label: "Outer Star Speed", value: showDarkMatter ? "~220 km/s (Flat)" : "~80 km/s (Kepler)", tone: showDarkMatter ? "green" : "amber" },
              { label: "Expected Curve", value: "v ~ 1/sqrt(r)", tone: "cobalt" },
              { label: "Galaxy Radius", value: "0 to 30 kpc", tone: "slate" },
              { label: "Missing Mass Proof", value: "Dark Matter Halo", tone: "green" },
            ]
      }
      explanation={
        mode === "timeline"
          ? ep.note
          : "Stars far from a galaxy's bright core should orbit slower by Kepler's law, just like Neptune orbits slower than Mercury. Because observed outer stars race at a flat ~220 km/s, an invisible Dark Matter halo supplies extra gravity."
      }
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "timeline" ? (
          <>
            <circle cx="380" cy="116" r={ep.r} fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.8" />
            <text x="380" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">{ep.age}</text>
            <text x="380" y="130" textAnchor="middle" fontSize="10.5" fill="#B45309">T = {ep.temp}</text>
            <text x="380" y="220" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">{ep.name}</text>
          </>
        ) : (
          <>
            <line x1="110" y1="206" x2="674" y2="206" stroke="#0F172A" strokeWidth="1.8" />
            <line x1="110" y1="44" x2="110" y2="206" stroke="#0F172A" strokeWidth="1.8" />
            <polyline points={kepPts} fill="none" stroke="#1B3B8C" strokeWidth="2.6" strokeDasharray="6 4" />
            {showDarkMatter && <polyline points={obsPts} fill="none" stroke="#15803D" strokeWidth="3.2" />}
            <text x="670" y="224" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">Distance from Galactic Center (kpc)</text>
            <text x="122" y="54" fontSize="10.5" fontWeight="700" fill="#15803D">Solid Green: Observed (Flat ~220 km/s)</text>
            <text x="122" y="72" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Dashed Cobalt: Visible Matter Only (Keplerian)</text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}
