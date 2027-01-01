"use client";

import { useState, type ReactNode } from "react";
import { type PhysicsPhase2AnimationKey } from "@/lib/animation-map";
import { PhysicsPlaybackProvider } from "@/components/PhysicsVisualizerControls";
import {
  ModeButton,
  SliderControl,
  VisualizerShell,
  useSimTime,
} from "@/components/PhysicsVisualizersPhase1";

interface PhysicsVisualizersPhase2Props {
  animationKey: PhysicsPhase2AnimationKey;
}

// ---------------------------------------------------------------------------
// 11. Module 11: Carnot Heat Engine & P-V Indicator Diagram
// ---------------------------------------------------------------------------

function ThermoCarnotViz() {
  const [playing, setPlaying] = useState(true);
  const [th, setTh] = useState(700);
  const [tc, setTc] = useState(300);
  const { time, reset } = useSimTime(playing, 0.7);

  const safeTc = Math.min(tc, th - 80);
  const efficiency = (1 - safeTc / th) * 100;
  const copRef = safeTc / (th - safeTc);

  const cyclePos = time % 4; // 0..1 Iso Exp, 1..2 Adia Exp, 2..3 Iso Comp, 3..4 Adia Comp
  const strokeIdx = Math.floor(cyclePos);
  const u = cyclePos - strokeIdx;

  // Simplified Carnot loop vertices in SVG P-V space
  // A(V1,P1) -> B(V2,P2) -> C(V3,P3) -> D(V4,P4)
  const pScale = (th - 200) / 800;
  const cScale = (safeTc - 150) / 600;
  const ptA = { x: 420, y: 120 - pScale * 55 };
  const ptB = { x: 545, y: 158 - pScale * 40 };
  const ptC = { x: 650, y: 238 - cScale * 18 };
  const ptD = { x: 500, y: 215 - cScale * 22 };

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  let dot = ptA;
  let strokeLabel = "1. Isothermal Expansion (Hot T_H)";
  let pistonFrac = 0.25;
  let heatTag = "Q_in (+)";

  if (strokeIdx === 0) {
    dot = { x: lerp(ptA.x, ptB.x, u), y: lerp(ptA.y, ptB.y, Math.pow(u, 0.75)) };
    strokeLabel = "1. Isothermal Expansion (T_H)";
    pistonFrac = lerp(0.22, 0.56, u);
    heatTag = "Absorbs Q_H";
  } else if (strokeIdx === 1) {
    dot = { x: lerp(ptB.x, ptC.x, u), y: lerp(ptB.y, ptC.y, Math.pow(u, 0.68)) };
    strokeLabel = "2. Adiabatic Expansion (Q = 0)";
    pistonFrac = lerp(0.56, 0.88, u);
    heatTag = "Insulated (Q = 0)";
  } else if (strokeIdx === 2) {
    dot = { x: lerp(ptC.x, ptD.x, u), y: lerp(ptC.y, ptD.y, Math.pow(u, 1.1)) };
    strokeLabel = "3. Isothermal Compression (T_C)";
    pistonFrac = lerp(0.88, 0.50, u);
    heatTag = "Rejects Q_C";
  } else {
    dot = { x: lerp(ptD.x, ptA.x, u), y: lerp(ptD.y, ptA.y, Math.pow(u, 0.9)) };
    strokeLabel = "4. Adiabatic Compression (Q = 0)";
    pistonFrac = lerp(0.50, 0.22, u);
    heatTag = "Insulated (Q = 0)";
  }

  const pvPath = `M ${ptA.x} ${ptA.y} Q ${(ptA.x + ptB.x) / 2 - 12} ${(ptA.y + ptB.y) / 2 + 12} ${ptB.x} ${ptB.y} Q ${(ptB.x + ptC.x) / 2 - 16} ${(ptB.y + ptC.y) / 2 + 16} ${ptC.x} ${ptC.y} Q ${(ptC.x + ptD.x) / 2 + 8} ${(ptC.y + ptD.y) / 2 + 10} ${ptD.x} ${ptD.y} Q ${(ptD.x + ptA.x) / 2 + 14} ${(ptD.y + ptA.y) / 2 + 12} ${ptA.x} ${ptA.y} Z`;

  const cylTop = 70;
  const cylBot = 240;
  const pistonY = cylBot - pistonFrac * 130;

  return (
    <VisualizerShell
      animationKey="phys-thermo-carnot"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTh(700);
        setTc(300);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Hot Reservoir (T_H)"
            value={th}
            min={500}
            max={1000}
            step={10}
            unit="K"
            onChange={(v) => {
              setTh(v);
              if (tc > v - 80) setTc(v - 80);
            }}
          />
          <SliderControl
            label="Cold Reservoir (T_C)"
            value={safeTc}
            min={200}
            max={Math.min(480, th - 80)}
            step={10}
            unit="K"
            onChange={setTc}
          />
        </div>
      }
      formulaReadout={`eta = 1 - T_C / T_H = 1 - ${safeTc}/${th} = ${efficiency.toFixed(1)}%`}
      metrics={[
        { label: "Active Stroke", value: `Step ${strokeIdx + 1} / 4`, tone: "cobalt" },
        { label: "Max Efficiency", value: `${efficiency.toFixed(1)}%`, tone: "green" },
        { label: "Heat Exchange", value: heatTag, tone: strokeIdx === 0 ? "amber" : strokeIdx === 2 ? "cobalt" : "slate" },
        { label: "Refrig. COP", value: `${copRef.toFixed(2)}`, tone: "slate" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Piston cylinder on left */}
        <text x="190" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Carnot Cylinder
        </text>
        <rect
          x="120"
          y={pistonY}
          width="140"
          height={cylBot - pistonY}
          fill={strokeIdx === 0 ? "#FEF3C7" : strokeIdx === 2 ? "#DBEAFE" : "#FAF9F6"}
        />
        <path d={`M 120 ${cylTop} V ${cylBot} H 260 V ${cylTop}`} fill="none" stroke="#0F172A" strokeWidth="3.5" />
        <rect x="122" y={pistonY - 16} width="136" height="16" fill="#1B3B8C" rx="2" />
        <rect x="182" y={pistonY - 46} width="16" height="30" fill="#64748B" rx="2" />

        {/* Base reservoir plate */}
        <rect
          x="110"
          y={cylBot + 4}
          width="160"
          height="22"
          rx="3"
          fill={strokeIdx === 0 ? "#FFFBEB" : strokeIdx === 2 ? "#EFF4FC" : "#F1F5F9"}
          stroke={strokeIdx === 0 ? "#B45309" : strokeIdx === 2 ? "#1B3B8C" : "#64748B"}
          strokeWidth="1.6"
        />
        <text
          x="190"
          y={cylBot + 19}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={strokeIdx === 0 ? "#B45309" : strokeIdx === 2 ? "#1B3B8C" : "#475569"}
        >
          {strokeIdx === 0 ? `Hot Sink ${th} K` : strokeIdx === 2 ? `Cold Sink ${safeTc} K` : "Adiabatic Pad"}
        </text>

        <text x="190" y="286" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
          {strokeLabel}
        </text>

        {/* P-V Indicator Diagram on right */}
        <line x1="350" y1="24" x2="350" y2="276" stroke="#E2E8F0" />
        <text x="550" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          P-V Indicator Diagram (Area = Net Work W)
        </text>
        <line x1="388" y1="252" x2="700" y2="252" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="388" y1="48" x2="388" y2="252" stroke="#0F172A" strokeWidth="1.8" />
        <text x="372" y="56" fontSize="11" fontWeight="700" fill="#0F172A">P</text>
        <text x="698" y="270" fontSize="11" fontWeight="700" fill="#0F172A">V</text>

        <path d={pvPath} fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <text x={ptA.x - 10} y={ptA.y - 6} fontSize="10" fontWeight="700" fill="#B45309">1 (A)</text>
        <text x={ptB.x + 6} y={ptB.y - 4} fontSize="10" fontWeight="700" fill="#B45309">2 (B)</text>
        <text x={ptC.x + 6} y={ptC.y + 4} fontSize="10" fontWeight="700" fill="#1B3B8C">3 (C)</text>
        <text x={ptD.x - 24} y={ptD.y + 14} fontSize="10" fontWeight="700" fill="#1B3B8C">4 (D)</text>

        <text x="528" y="182" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">
          Net Work W
        </text>
        <circle cx={dot.x} cy={dot.y} r="7" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 12. Module 12: Parallel-Plate Capacitor & Dielectric Slab
// ---------------------------------------------------------------------------

function ElectrostaticsCapacitorViz() {
  const [playing, setPlaying] = useState(false);
  const [insertionPct, setInsertionPct] = useState(50);
  const [kConst, setKConst] = useState(4.7);
  const { time, reset } = useSimTime(playing, 0.8);

  const frac = playing ? 0.5 + 0.45 * Math.sin(time) : insertionPct / 100;
  const eps0 = 8.854e-12;
  const area = 0.04; // m^2
  const d = 0.002; // 2 mm
  const voltage = 12.0; // V
  const c0_pF = ((eps0 * area) / d) * 1e12;
  const kEff = 1 + frac * (kConst - 1);
  const c_pF = c0_pF * kEff;
  const energy_nJ = 0.5 * c_pF * 1e-12 * voltage * voltage * 1e9;
  const charge_nC = c_pF * 1e-12 * voltage * 1e9;

  const plateLeft = 210;
  const plateW = 340;
  const slabW = frac * plateW;

  return (
    <VisualizerShell
      animationKey="phys-electrostatics-capacitor"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setInsertionPct(50);
        setKConst(4.7);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[1.2fr_1fr] md:items-center">
          <SliderControl
            label="Dielectric Slab Insertion"
            value={Math.round(frac * 100)}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => {
              setPlaying(false);
              setInsertionPct(v);
            }}
          />
          <div className="flex flex-wrap gap-1.5 md:justify-end">
            {[
              { label: "Air (1.0)", k: 1.0 },
              { label: "Paper (2.2)", k: 2.2 },
              { label: "Glass (4.7)", k: 4.7 },
              { label: "Mica (6.0)", k: 6.0 },
            ].map((m) => (
              <ModeButton key={m.label} active={Math.abs(kConst - m.k) < 0.05} onClick={() => setKConst(m.k)}>
                {m.label}
              </ModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={`C = K_eff eps0 A / d | U = 1/2 C V² (V = ${voltage} V constant)`}
      metrics={[
        { label: "Effective K", value: `${kEff.toFixed(2)}`, tone: "amber" },
        { label: "Capacitance (C)", value: `${c_pF.toFixed(1)} pF`, tone: "cobalt" },
        { label: "Charge (+Q / -Q)", value: `${charge_nC.toFixed(2)} nC`, tone: "slate" },
        { label: "Stored Energy (U)", value: `${energy_nJ.toFixed(1)} nJ`, tone: "green" },
      ]}
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Battery wires */}
        <path d="M 100 105 V 68 H 210 M 100 165 V 202 H 210" fill="none" stroke="#0F172A" strokeWidth="2" />
        <line x1="84" y1="105" x2="116" y2="105" stroke="#1B3B8C" strokeWidth="3" />
        <line x1="92" y1="120" x2="108" y2="120" stroke="#0F172A" strokeWidth="2" />
        <line x1="84" y1="150" x2="116" y2="150" stroke="#1B3B8C" strokeWidth="3" />
        <line x1="92" y1="165" x2="108" y2="165" stroke="#0F172A" strokeWidth="2" />
        <text x="64" y="138" textAnchor="end" fontSize="11" fontWeight="700" fill="#1B3B8C">
          12 V
        </text>

        {/* Top positive plate */}
        <rect x={plateLeft} y="58" width={plateW} height="16" rx="2" fill="#1B3B8C" />
        {/* Bottom negative plate */}
        <rect x={plateLeft} y="196" width={plateW} height="16" rx="2" fill="#0F172A" />

        {/* +Q and -Q signs scaled by capacitance */}
        {(() => {
          const count = Math.min(11, Math.max(4, Math.round(4 + frac * (kConst - 1) * 1.1)));
          return Array.from({ length: count }, (_, i) => {
            const x = plateLeft + 24 + (i / Math.max(1, count - 1)) * (plateW - 48);
            return (
              <g key={`q-${i}`}>
                <text x={x} y="48" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">+</text>
                <text x={x} y="232" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B3B8C">-</text>
              </g>
            );
          });
        })()}

        {/* Electric field lines */}
        {Array.from({ length: 8 }, (_, i) => {
          const x = plateLeft + 28 + i * 40;
          return (
            <g key={`ef-${i}`}>
              <line x1={x} y1="76" x2={x} y2="194" stroke="#93C5FD" strokeWidth="1.6" />
              <polygon points={`${x - 4},182 ${x + 4},182 ${x},192`} fill="#1B3B8C" />
            </g>
          );
        })}

        {/* Sliding dielectric slab */}
        {slabW > 2 && (
          <g>
            <rect
              x={plateLeft + plateW - slabW}
              y="82"
              width={slabW}
              height="106"
              rx="3"
              fill="#FEF3C7"
              fillOpacity="0.88"
              stroke="#B45309"
              strokeWidth="2"
            />
            {slabW > 95 && (
              <text
                x={plateLeft + plateW - slabW / 2}
                y="139"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#92400E"
              >
                Dielectric K = {kConst.toFixed(1)}
              </text>
            )}
          </g>
        )}

        <text x="640" y="130" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          Bound dipoles oppose E
        </text>
        <text x="640" y="148" textAnchor="middle" fontSize="10.5" fill="#15803D">
          Extra charge drawn in
        </text>
        <text x="380" y="262" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          Base air capacitance C0 = {c0_pF.toFixed(1)} pF | Plate gap d = 2.0 mm | Area A = 0.04 m²
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 13. Module 13: Balanced Wheatstone Bridge
// ---------------------------------------------------------------------------

function CurrentWheatstoneViz() {
  const [playing, setPlaying] = useState(true);
  const [rVal, setRVal] = useState(15);
  const { time, reset } = useSimTime(playing, 1);

  const P = 10;
  const Q = 20;
  const S = 30;
  const ratioDiff = P / Q - rVal / S; // 0 exactly at R = 15!
  const balanced = Math.abs(rVal - 15) < 0.25;
  const needleDeg = Math.max(-42, Math.min(42, ratioDiff * 95));
  const pulseOffset = (time * 36) % 24;

  // Diamond nodes
  const top = { x: 380, y: 48 };
  const bot = { x: 380, y: 244 };
  const left = { x: 210, y: 146 };
  const right = { x: 550, y: 146 };

  return (
    <VisualizerShell
      animationKey="phys-current-wheatstone"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setRVal(15);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[1.5fr_auto] md:items-center">
          <SliderControl
            label="Adjustable Arm Resistor R (Balance at 15.0 Ω)"
            value={rVal}
            min={5}
            max={35}
            step={0.5}
            unit="Ω"
            onChange={setRVal}
          />
          <ModeButton active={balanced} onClick={() => setRVal(15)}>
            Snap to Balance (15 Ω)
          </ModeButton>
        </div>
      }
      formulaReadout={`P / Q = ${(P / Q).toFixed(2)} | R / S = ${(rVal / S).toFixed(2)} | ${balanced ? "BALANCED (Ig = 0)" : "UNBALANCED"}`}
      metrics={[
        { label: "Ratio P / Q", value: `${(P / Q).toFixed(2)}`, tone: "slate" },
        { label: "Ratio R / S", value: `${(rVal / S).toFixed(2)}`, tone: balanced ? "green" : "amber" },
        { label: "Bridge Status", value: balanced ? "Null (Ig = 0)" : "Current Flowing", tone: balanced ? "green" : "amber" },
        { label: "Deflection Angle", value: `${needleDeg.toFixed(1)} deg`, tone: "cobalt" },
      ]}
    >
      <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Outer battery supply lines */}
        <path d={`M ${left.x} ${left.y} H 96 V 262 H 664 V 146 H ${right.x}`} fill="none" stroke="#94A3B8" strokeWidth="1.8" />
        <text x="96" y="134" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">12 V</text>

        {/* Four bridge arms */}
        <line x1={left.x} y1={left.y} x2={top.x} y2={top.y} stroke="#0F172A" strokeWidth="2.4" />
        <line x1={top.x} y1={top.y} x2={right.x} y2={right.y} stroke="#0F172A" strokeWidth="2.4" />
        <line x1={left.x} y1={left.y} x2={bot.x} y2={bot.y} stroke="#0F172A" strokeWidth="2.4" />
        <line x1={bot.x} y1={bot.y} x2={right.x} y2={right.y} stroke="#0F172A" strokeWidth="2.4" />

        {/* Flowing dashed current pulses along outer arms */}
        <line x1={left.x} y1={left.y} x2={top.x} y2={top.y} stroke="#1B3B8C" strokeWidth="2" strokeDasharray="5 19" strokeDashoffset={-pulseOffset} />
        <line x1={top.x} y1={top.y} x2={right.x} y2={right.y} stroke="#1B3B8C" strokeWidth="2" strokeDasharray="5 19" strokeDashoffset={-pulseOffset} />
        <line x1={left.x} y1={left.y} x2={bot.x} y2={bot.y} stroke="#15803D" strokeWidth="2" strokeDasharray="5 19" strokeDashoffset={-pulseOffset} />
        <line x1={bot.x} y1={bot.y} x2={right.x} y2={right.y} stroke="#15803D" strokeWidth="2" strokeDasharray="5 19" strokeDashoffset={-pulseOffset} />

        {/* Central Galvanometer branch */}
        <line x1={top.x} y1={top.y} x2={bot.x} y2={bot.y} stroke={balanced ? "#15803D" : "#B45309"} strokeWidth="2.2" />
        {!balanced && (
          <line
            x1={top.x}
            y1={top.y}
            x2={bot.x}
            y2={bot.y}
            stroke="#B45309"
            strokeWidth="3"
            strokeDasharray="4 14"
            strokeDashoffset={ratioDiff > 0 ? -pulseOffset : pulseOffset}
          />
        )}

        {/* Galvanometer circular dial */}
        <circle cx="380" cy="146" r="36" fill="#FFFFFF" stroke={balanced ? "#15803D" : "#B45309"} strokeWidth="2.4" />
        <path d="M 355 154 A 26 26 0 0 1 405 154" fill="none" stroke="#CBD5E1" strokeWidth="2" />
        <line x1="380" y1="120" x2="380" y2="127" stroke="#15803D" strokeWidth="2" />
        <g transform={`translate(380, 152) rotate(${needleDeg})`}>
          <line x1="0" y1="0" x2="0" y2="-28" stroke={balanced ? "#15803D" : "#B45309"} strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <circle cx="380" cy="152" r="3.5" fill="#0F172A" />
        <text x="380" y="172" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">G</text>

        {/* Resistor labels */}
        <rect x="256" y="74" width="66" height="24" rx="4" fill="#FAF9F6" stroke="#1B3B8C" />
        <text x="289" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">P = {P} Ω</text>

        <rect x="438" y="74" width="66" height="24" rx="4" fill="#FAF9F6" stroke="#1B3B8C" />
        <text x="471" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Q = {Q} Ω</text>

        <rect x="252" y="194" width="76" height="24" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
        <text x="290" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">R = {rVal.toFixed(1)} Ω</text>

        <rect x="438" y="194" width="66" height="24" rx="4" fill="#F0FDF4" stroke="#15803D" />
        <text x="471" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">S = {S} Ω</text>

        {/* Corner dots */}
        {[top, bot, left, right].map((pt, idx) => (
          <circle key={`node-${idx}`} cx={pt.x} cy={pt.y} r="5" fill="#0F172A" />
        ))}
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 14. Module 14: Lorentz Force & Cyclotron Motion
// ---------------------------------------------------------------------------

function MagnetismLorentzViz() {
  const [playing, setPlaying] = useState(true);
  const [speedMul, setSpeedMul] = useState(4.0); // x10^6 m/s
  const [bField, setBField] = useState(0.5); // T
  const { time, reset } = useSimTime(playing, 1);

  const mP = 1.67e-27;
  const qP = 1.6e-19;
  const rMeters = (mP * speedMul * 1e6) / (qP * bField);
  const periodNs = ((2 * Math.PI * mP) / (qP * bField)) * 1e9;
  const drawR = Math.min(108, Math.max(24, rMeters * 640));

  const omegaDraw = bField * 3.1;
  const ang = time * omegaDraw;
  const cx = 340;
  const cy = 148;
  const px = cx + drawR * Math.cos(ang);
  const py = cy + drawR * Math.sin(ang);

  // Tangent velocity (counter-clockwise => vx = -sin, vy = cos)
  // For positive charge moving CCW in B into page (x): v x B points INWARD (centripetal)!
  const vLen = 30 + speedMul * 5;
  const vx = -Math.sin(ang) * vLen;
  const vy = Math.cos(ang) * vLen;
  const fLen = Math.min(54, 18 + speedMul * bField * 6);
  const fx = -Math.cos(ang) * fLen;
  const fy = -Math.sin(ang) * fLen;

  return (
    <VisualizerShell
      animationKey="phys-magnetism-lorentz"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setSpeedMul(4.0);
        setBField(0.5);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl label="Proton Speed (x10^6 m/s)" value={speedMul} min={2} max={8} step={0.5} unit="Mm/s" onChange={setSpeedMul} />
          <SliderControl label="Magnetic Field B (into page)" value={bField} min={0.2} max={1.2} step={0.1} unit="T" onChange={setBField} />
        </div>
      }
      formulaReadout="r = m v / (q B) | T = 2 pi m / (q B) | F = q (v x B)"
      metrics={[
        { label: "Orbit Radius (r)", value: `${(rMeters * 100).toFixed(2)} cm`, tone: "cobalt" },
        { label: "Period (T)", value: `${periodNs.toFixed(1)} ns`, tone: "green" },
        { label: "Magnetic Force", value: `${((qP * speedMul * 1e6 * bField) * 1e13).toFixed(2)} x10^-13 N`, tone: "amber" },
        { label: "Work Done by B", value: "0.00 J", tone: "slate" },
      ]}
    >
      <svg viewBox="0 0 760 295" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="mArrC" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#1B3B8C" />
          </marker>
          <marker id="mArrA" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#B45309" />
          </marker>
        </defs>

        {/* Uniform B into page grid (x marks) */}
        {Array.from({ length: 11 }, (_, xi) =>
          Array.from({ length: 5 }, (_, yi) => {
            const x = 68 + xi * 48;
            const y = 44 + yi * 52;
            return (
              <text key={`bx-${xi}-${yi}`} x={x} y={y} fontSize="13" fill="#CBD5E1" fontWeight="600" textAnchor="middle">
                x
              </text>
            );
          })
        )}

        {/* Orbit ring */}
        <circle cx={cx} cy={cy} r={drawR} fill="none" stroke="#1B3B8C" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx={cx} cy={cy} r="3" fill="#0F172A" />

        {/* Velocity tangent & Force inward vectors */}
        <line x1={px} y1={py} x2={px + vx} y2={py + vy} stroke="#1B3B8C" strokeWidth="2.5" markerEnd="url(#mArrC)" />
        <line x1={px} y1={py} x2={px + fx} y2={py + fy} stroke="#B45309" strokeWidth="2.5" markerEnd="url(#mArrA)" />
        <circle cx={px} cy={py} r="9" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <text x={px} y={py + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">+</text>

        {/* Right legend box */}
        <rect x="576" y="42" width="164" height="114" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="592" y="66" fontSize="11" fontWeight="700" fill="#0F172A">Vectors (Right-Hand)</text>
        <text x="592" y="88" fontSize="10.5" fontWeight="600" fill="#1B3B8C">Cobalt: Velocity v (tangent)</text>
        <text x="592" y="108" fontSize="10.5" fontWeight="600" fill="#B45309">Amber: Force F (inward)</text>
        <text x="592" y="128" fontSize="10.5" fontWeight="600" fill="#64748B">x Grid: B into screen</text>
        <text x="592" y="146" fontSize="10" fill="#15803D">Note: v always perp to F</text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 15. Module 15: AC Generator & Step-Up/Step-Down Transformer Toggle
// ---------------------------------------------------------------------------

function InductionAcViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"generator" | "transformer">("generator");
  const [np, setNp] = useState(400);
  const [ns, setNs] = useState(100);
  const { time, reset } = useSimTime(playing, 1);

  const theta = time * 2.2;
  const e0 = 220 * Math.SQRT2;
  const emf = e0 * Math.sin(theta);
  const flux = Math.cos(theta); // normalized

  const vp = 240;
  const vs = (vp * ns) / np;
  const ratio = ns / np;
  const ip = 2.0;
  const is = (ip * np) / ns;

  const waveD = () => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = 350 + i * 4.7;
      const ph = theta - i * 0.14;
      const y = 148 - Math.sin(ph) * 86;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <VisualizerShell
      animationKey="phys-induction-ac"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setNp(400);
        setNs(100);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "generator"} onClick={() => setMode("generator")}>
              AC Generator
            </ModeButton>
            <ModeButton active={mode === "transformer"} onClick={() => setMode("transformer")}>
              Transformer
            </ModeButton>
          </div>
          {mode === "transformer" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <SliderControl label="Primary Turns (Np)" value={np} min={100} max={800} step={50} unit="turns" onChange={setNp} />
              <SliderControl label="Secondary Turns (Ns)" value={ns} min={50} max={800} step={50} unit="turns" onChange={setNs} />
            </div>
          ) : (
            <div className="text-xs font-medium text-[#475569] md:text-right">
              Coil rotation cuts magnetic flux lines: EMF peaks when coil plane lies parallel to B (flux = 0).
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "generator"
          ? "EMF(t) = N B A omega sin(omega t) = -N dPhi_B / dt"
          : "V_s / V_p = N_s / N_p = I_p / I_s (ideal, V_p = 240 V)"
      }
      metrics={
        mode === "generator"
          ? [
              { label: "Live EMF", value: `${emf.toFixed(0)} V`, tone: "cobalt" },
              { label: "Peak EMF (E0)", value: `${e0.toFixed(0)} V`, tone: "slate" },
              { label: "Norm Flux (Phi)", value: `${flux.toFixed(2)}`, tone: "amber" },
              { label: "Angle (theta)", value: `${(((theta * 180) / Math.PI) % 360).toFixed(0)} deg`, tone: "green" },
            ]
          : [
              { label: "Type", value: ns > np ? "Step-Up" : ns < np ? "Step-Down" : "1:1 Isolation", tone: ns >= np ? "amber" : "green" },
              { label: "Secondary V_s", value: `${vs.toFixed(1)} V`, tone: "cobalt" },
              { label: "Secondary I_s", value: `${is.toFixed(2)} A`, tone: "slate" },
              { label: "Turns Ratio", value: `${ratio.toFixed(2)}x`, tone: "green" },
            ]
      }
    >
      {mode === "generator" ? (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Magnets */}
          <rect x="44" y="96" width="52" height="104" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
          <text x="70" y="153" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">N</text>
          <rect x="244" y="96" width="52" height="104" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
          <text x="270" y="153" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B3B8C">S</text>

          {/* Field lines */}
          {[116, 148, 180].map((y) => (
            <line key={`bf-${y}`} x1="98" y1={y} x2="242" y2={y} stroke="#CBD5E1" strokeDasharray="4 4" />
          ))}

          {/* Rotating coil side cross-section */}
          {(() => {
            const x1 = 170 - Math.cos(theta) * 52;
            const y1 = 148 - Math.sin(theta) * 52;
            const x2 = 170 + Math.cos(theta) * 52;
            const y2 = 148 + Math.sin(theta) * 52;
            return (
              <g>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1B3B8C" strokeWidth="4" />
                <circle cx={x1} cy={y1} r="7" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx={x2} cy={y2} r="7" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.5" />
              </g>
            );
          })()}
          <text x="170" y="248" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
            Spinning Coil Cross-Section
          </text>

          {/* Divider + live EMF sine trace */}
          <line x1="322" y1="24" x2="322" y2="266" stroke="#E2E8F0" />
          <text x="538" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
            Induced Sinusoidal EMF Wave
          </text>
          <line x1="350" y1="148" x2="730" y2="148" stroke="#CBD5E1" />
          <path d={waveD()} fill="none" stroke="#1B3B8C" strokeWidth="2.6" />
          <circle cx="350" cy={148 - Math.sin(theta) * 86} r="6" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      ) : (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Laminated soft iron core */}
          <rect x="200" y="56" width="360" height="178" rx="8" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="256" y="102" width="248" height="86" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />

          {/* Oscillating magnetic flux pulse inside core */}
          <rect
            x="212"
            y="68"
            width="336"
            height="154"
            rx="6"
            fill="none"
            stroke="#15803D"
            strokeWidth="2.2"
            strokeDasharray="8 10"
            strokeDashoffset={-(time * 40) % 18}
          />

          {/* Primary coils */}
          {(() => {
            const pCount = Math.min(10, Math.max(3, Math.round(np / 80)));
            return Array.from({ length: pCount }, (_, i) => {
              const y = 100 + (i / Math.max(1, pCount - 1)) * 90;
              return <line key={`pc-${i}`} x1="184" y1={y} x2="270" y2={y + 5} stroke="#1B3B8C" strokeWidth="4" strokeLinecap="round" />;
            });
          })()}

          {/* Secondary coils */}
          {(() => {
            const sCount = Math.min(10, Math.max(2, Math.round(ns / 80)));
            return Array.from({ length: sCount }, (_, i) => {
              const y = 100 + (i / Math.max(1, sCount - 1)) * 90;
              return <line key={`sc-${i}`} x1="490" y1={y} x2="576" y2={y + 5} stroke="#B45309" strokeWidth="4" strokeLinecap="round" />;
            });
          })()}

          <text x="112" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">Primary</text>
          <text x="112" y="156" textAnchor="middle" fontSize="11" fill="#334155">Np = {np}</text>
          <text x="112" y="172" textAnchor="middle" fontSize="11" fill="#334155">Vp = 240 V</text>

          <text x="650" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">Secondary</text>
          <text x="650" y="156" textAnchor="middle" fontSize="11" fill="#334155">Ns = {ns}</text>
          <text x="650" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">Vs = {vs.toFixed(1)} V</text>
          <text x="380" y="264" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            Shared alternating flux links both windings: ideal power stays equal ({(vp * ip).toFixed(0)} W)
          </text>
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 16. Module 16: Prism Dispersion & Convex Lens Ray Tracing
// ---------------------------------------------------------------------------

function GeomOpticsPrismViz() {
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<"prism" | "lens">("prism");
  const [apexDeg, setApexDeg] = useState(60);
  const [objDistCm, setObjDistCm] = useState(40);
  const { time, reset } = useSimTime(playing, 0.8);

  const fCm = 20;
  const effObj = mode === "lens" && playing ? 42 + 22 * Math.sin(time) : objDistCm;
  const uCart = -effObj;
  const invV = 1 / fCm + 1 / uCart;
  const isNearFocus = Math.abs(invV) < 0.002;
  const vCart = isNearFocus ? 999 : 1 / invV;
  const mag = isNearFocus ? 0 : vCart / uCart;

  // Prism rays
  const spread = (apexDeg - 30) / 50;
  const colors = [
    { name: "Red", hex: "#DC2626", dy: -34 - spread * 14 },
    { name: "Orange", hex: "#D97706", dy: -20 - spread * 12 },
    { name: "Yellow", hex: "#CA8A04", dy: -6 - spread * 10 },
    { name: "Green", hex: "#15803D", dy: 8 - spread * 4 },
    { name: "Blue", hex: "#1B3B8C", dy: 24 + spread * 12 },
    { name: "Violet", hex: "#6D28D9", dy: 42 + spread * 24 },
  ];

  // Lens coordinates (center x = 380, y = 148, 3.6 px per cm)
  const lx = 380;
  const ly = 148;
  const sc = 3.2;
  const ox = lx + uCart * sc;
  const oh = 44;
  const ix = isNearFocus ? 740 : Math.max(40, Math.min(730, lx + vCart * sc));
  const ih = isNearFocus ? 0 : mag * oh;

  return (
    <VisualizerShell
      animationKey="phys-geom-optics-prism"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setApexDeg(60);
        setObjDistCm(40);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "prism"} onClick={() => setMode("prism")}>
              Prism Dispersion
            </ModeButton>
            <ModeButton active={mode === "lens"} onClick={() => setMode("lens")}>
              Convex Lens Rays
            </ModeButton>
          </div>
          {mode === "prism" ? (
            <SliderControl label="Prism Apex Angle (A)" value={apexDeg} min={30} max={75} step={1} unit="deg" onChange={setApexDeg} />
          ) : (
            <SliderControl
              label="Object Distance |u| (f = 20 cm)"
              value={effObj}
              min={12}
              max={75}
              step={1}
              unit="cm"
              onChange={(v) => {
                setPlaying(false);
                setObjDistCm(v);
              }}
            />
          )}
        </div>
      }
      formulaReadout={
        mode === "prism"
          ? "delta ≈ (n - 1) A | Violet refracts more than Red (n_v > n_r)"
          : "1/v - 1/u = 1/f | m = v / u (Cartesian, f = +20 cm)"
      }
      metrics={
        mode === "prism"
          ? [
              { label: "Apex Angle (A)", value: `${apexDeg} deg`, tone: "cobalt" },
              { label: "Least Deviated", value: "Red (~700 nm)", tone: "amber" },
              { label: "Most Deviated", value: "Violet (~400 nm)", tone: "slate" },
              { label: "Spread Factor", value: `${(0.8 + spread * 1.1).toFixed(2)}x`, tone: "green" },
            ]
          : [
              { label: "Object |u|", value: `${effObj.toFixed(0)} cm`, tone: "slate" },
              { label: "Image v", value: isNearFocus ? "Infinity" : `${vCart.toFixed(1)} cm`, tone: "cobalt" },
              { label: "Magnification", value: isNearFocus ? "Max" : `${mag.toFixed(2)}x`, tone: "amber" },
              { label: "Image Nature", value: isNearFocus ? "At Focus" : vCart > 0 ? "Real, Inverted" : "Virtual, Upright", tone: "green" },
            ]
      }
    >
      {mode === "prism" ? (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* White light beam */}
          <line x1="60" y1="158" x2="310" y2="128" stroke="#475569" strokeWidth="5" />
          <text x="155" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
            White Sunlight
          </text>

          {/* Dispersed spectrum exiting right face */}
          {colors.map((c, i) => (
            <g key={c.name}>
              <line x1="310" y1="128" x2="420" y2={122 + i * 7} stroke={c.hex} strokeWidth="2.2" opacity="0.7" />
              <line x1="420" y1={122 + i * 7} x2="660" y2={182 + c.dy} stroke={c.hex} strokeWidth="3.2" />
              <text x="672" y={186 + c.dy} fontSize="10.5" fontWeight="600" fill={c.hex}>
                {c.name}
              </text>
            </g>
          ))}

          {/* Glass prism */}
          <polygon
            points={`360,${70 - spread * 14} 265,244 455,244`}
            fill="#EFF4FC"
            fillOpacity="0.65"
            stroke="#1B3B8C"
            strokeWidth="2.4"
          />
          <text x="360" y="268" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            Crown Glass Prism (A = {apexDeg} deg)
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Principal axis */}
          <line x1="20" y1={ly} x2="740" y2={ly} stroke="#94A3B8" strokeWidth="1.4" />
          {/* Focal markers */}
          {[-fCm, fCm].map((fc) => (
            <g key={`f-${fc}`}>
              <circle cx={lx + fc * sc} cy={ly} r="3.5" fill="#B45309" />
              <text x={lx + fc * sc} y={ly + 18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                F
              </text>
            </g>
          ))}

          {/* Convex lens */}
          <path d={`M ${lx} 42 Q ${lx + 24} ${ly} ${lx} 254 Q ${lx - 24} ${ly} ${lx} 42 Z`} fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />

          {/* Object arrow */}
          <line x1={ox} y1={ly} x2={ox} y2={ly - oh} stroke="#0F172A" strokeWidth="3" />
          <polygon points={`${ox - 5},${ly - oh + 9} ${ox + 5},${ly - oh + 9} ${ox},${ly - oh}`} fill="#0F172A" />
          <text x={ox} y={ly + 18} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">Obj</text>

          {/* Principal rays */}
          <line x1={ox} y1={ly - oh} x2={lx} y2={ly - oh} stroke="#1B3B8C" strokeWidth="1.8" />
          <line x1={lx} y1={ly - oh} x2={ix} y2={isNearFocus ? ly - oh + 50 : ly - ih} stroke="#1B3B8C" strokeWidth="1.8" />
          <line x1={ox} y1={ly - oh} x2={ix} y2={isNearFocus ? ly + oh : ly - ih} stroke="#15803D" strokeWidth="1.8" />

          {/* Image arrow */}
          {!isNearFocus && (
            <g>
              <line
                x1={ix}
                y1={ly}
                x2={ix}
                y2={ly - ih}
                stroke={vCart > 0 ? "#B45309" : "#15803D"}
                strokeWidth="3"
                strokeDasharray={vCart > 0 ? undefined : "5 3"}
              />
              <text x={ix} y={vCart > 0 ? ly - ih + 16 : ly - ih - 8} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={vCart > 0 ? "#B45309" : "#15803D"}>
                {vCart > 0 ? "Real Image" : "Virtual Image"}
              </text>
            </g>
          )}
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 17. Module 17: Young's Double-Slit Interference
// ---------------------------------------------------------------------------

function PhysOpticsDoubleSlitViz() {
  const [playing, setPlaying] = useState(true);
  const [lambdaNm, setLambdaNm] = useState(560);
  const [slitMm, setSlitMm] = useState(0.4);
  const { time, reset } = useSimTime(playing, 1);

  const screenDistM = 1.5;
  const betaMm = ((lambdaNm * 1e-9 * screenDistM) / (slitMm * 1e-3)) * 1000;
  const gapPx = 26 + slitMm * 75;
  const slit1Y = 145 - gapPx / 2;
  const slit2Y = 145 + gapPx / 2;
  const waveRingSpacing = 12 + (lambdaNm - 400) / 22;
  const ringPhase = (time * 32) % waveRingSpacing;

  const waveColor =
    lambdaNm < 470 ? "#1B3B8C" : lambdaNm < 570 ? "#15803D" : lambdaNm < 610 ? "#B45309" : "#DC2626";

  return (
    <VisualizerShell
      animationKey="phys-phys-optics-doubleslit"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setLambdaNm(560);
        setSlitMm(0.4);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl label="Light Wavelength (lambda)" value={lambdaNm} min={400} max={700} step={10} unit="nm" onChange={setLambdaNm} />
          <SliderControl label="Slit Separation (d)" value={slitMm} min={0.2} max={0.8} step={0.05} unit="mm" onChange={setSlitMm} />
        </div>
      }
      formulaReadout={`beta = lambda D / d (D = 1.50 m fixed) = ${betaMm.toFixed(2)} mm`}
      metrics={[
        { label: "Wavelength", value: `${lambdaNm} nm`, tone: "cobalt" },
        { label: "Slit Gap (d)", value: `${slitMm.toFixed(2)} mm`, tone: "slate" },
        { label: "Fringe Width", value: `${betaMm.toFixed(2)} mm`, tone: "green" },
        { label: "Bright Order", value: "Delta x = n lambda", tone: "amber" },
      ]}
    >
      <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <clipPath id="ydseClip">
            <rect x="170" y="18" width="440" height="254" />
          </clipPath>
        </defs>

        {/* Incident plane waves */}
        {[35, 65, 95, 125, 150].map((x) => (
          <line key={`in-${x}`} x1={x} y1="44" x2={x} y2="246" stroke={waveColor} strokeWidth="2" opacity="0.45" />
        ))}

        {/* Barrier with two slits */}
        <rect x="164" y="18" width="12" height={slit1Y - 24} fill="#0F172A" />
        <rect x="164" y={slit1Y + 6} width="12" height={slit2Y - slit1Y - 12} fill="#0F172A" />
        <rect x="164" y={slit2Y + 6} width="12" height={266 - slit2Y} fill="#0F172A" />

        {/* Expanding circular coherent wavefronts */}
        <g clipPath="url(#ydseClip)">
          {Array.from({ length: 18 }, (_, i) => {
            const r = i * waveRingSpacing + ringPhase;
            return (
              <g key={`wr-${i}`}>
                <circle cx="176" cy={slit1Y} r={r} fill="none" stroke={waveColor} strokeWidth="1.2" opacity="0.32" />
                <circle cx="176" cy={slit2Y} r={r} fill="none" stroke={waveColor} strokeWidth="1.2" opacity="0.32" />
              </g>
            );
          })}
        </g>

        {/* Viewing screen fringe intensity strip */}
        <rect x="610" y="18" width="24" height="254" fill="#0F172A" />
        {Array.from({ length: 127 }, (_, i) => {
          const y = 18 + i * 2;
          const dyMm = ((y - 145) / 14);
          const phase = (Math.PI * dyMm) / betaMm;
          const intensity = Math.pow(Math.cos(phase), 2);
          return (
            <rect
              key={`fr-${i}`}
              x="612"
              y={y}
              width="20"
              height="2"
              fill={waveColor}
              opacity={intensity}
            />
          );
        })}

        <text x="646" y="42" fontSize="10.5" fontWeight="700" fill="#0F172A">Screen</text>
        <text x="646" y="149" fontSize="10" fontWeight="600" fill={waveColor}>Central Max</text>
        <text x="646" y="166" fontSize="9.5" fill="#475569">beta = {betaMm.toFixed(2)} mm</text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 18. Module 18: Photoelectric Effect Chamber
// ---------------------------------------------------------------------------

const METALS = [
  { name: "Cesium", phi: 2.1 },
  { name: "Sodium", phi: 2.3 },
  { name: "Zinc", phi: 4.3 },
  { name: "Copper", phi: 4.7 },
];

function ModernPhotoelectricViz() {
  const [playing, setPlaying] = useState(true);
  const [freq14, setFreq14] = useState(8.0); // x10^14 Hz
  const [metalIdx, setMetalIdx] = useState(1); // Sodium
  const { time, reset } = useSimTime(playing, 1);

  const metal = METALS[metalIdx];
  const h_eV = 4.1357e-15; // eV*s
  const photonEv = h_eV * freq14 * 1e14;
  const f0_14 = (metal.phi / h_eV) / 1e14;
  const kMax = Math.max(0, photonEv - metal.phi);
  const emits = photonEv > metal.phi;

  const photonColor =
    freq14 > 9.0 ? "#6D28D9" : freq14 > 6.5 ? "#1B3B8C" : freq14 > 5.2 ? "#15803D" : "#B45309";

  return (
    <VisualizerShell
      animationKey="phys-modern-photoelectric"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFreq14(8.0);
        setMetalIdx(1);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[1.2fr_1fr] md:items-center">
          <SliderControl label="Light Frequency (x10^14 Hz)" value={freq14} min={3.5} max={14} step={0.1} unit="" onChange={setFreq14} />
          <div className="flex flex-wrap gap-1.5 md:justify-end">
            {METALS.map((m, idx) => (
              <ModeButton key={m.name} active={metalIdx === idx} onClick={() => setMetalIdx(idx)}>
                {m.name} ({m.phi} eV)
              </ModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={`K_max = h f - phi0 = ${photonEv.toFixed(2)} - ${metal.phi.toFixed(2)} = ${kMax.toFixed(2)} eV`}
      metrics={[
        { label: "Photon Energy", value: `${photonEv.toFixed(2)} eV`, tone: "cobalt" },
        { label: "Threshold f0", value: `${f0_14.toFixed(2)} x10^14 Hz`, tone: "slate" },
        { label: "Max KE (K_max)", value: `${kMax.toFixed(2)} eV`, tone: emits ? "green" : "amber" },
        { label: "Stopping Voltage", value: emits ? `${kMax.toFixed(2)} V` : "No Emission", tone: emits ? "green" : "amber" },
      ]}
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Evacuated chamber tube */}
        <rect x="130" y="64" width="500" height="156" rx="22" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
        {/* Cathode metal plate */}
        <rect x="190" y="88" width="18" height="108" rx="2" fill="#64748B" stroke="#0F172A" strokeWidth="1.6" />
        <text x="199" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{metal.name}</text>

        {/* Anode collector plate */}
        <rect x="550" y="88" width="16" height="108" rx="2" fill="#1B3B8C" stroke="#0F172A" strokeWidth="1.6" />
        <text x="558" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Collector</text>

        {/* Incoming photons */}
        {[0, 0.33, 0.66].map((phase, i) => {
          const u = (time * 0.75 + phase) % 1;
          const x = 60 + u * 130;
          const y = 30 + i * 24 + u * 72;
          return <circle key={`ph-${i}`} cx={x} cy={y} r="6" fill={photonColor} opacity={1 - u * 0.2} />;
        })}

        {/* Ejected photoelectrons only when f > f0 */}
        {emits ? (
          [0, 0.2, 0.4, 0.6, 0.8].map((phase, i) => {
            const speedF = 0.45 + Math.sqrt(kMax) * 0.28;
            const u = (time * speedF + phase) % 1;
            const x = 212 + u * 332;
            const y = 104 + i * 20 + Math.sin(u * 4 + i) * 5;
            return (
              <g key={`el-${i}`}>
                <circle cx={x} cy={y} r="6" fill="#1B3B8C" />
                <text x={x} y={y + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill="#FFFFFF">-</text>
              </g>
            );
          })
        ) : (
          <text x="380" y="148" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#B45309">
            Photon energy below work function ({metal.phi} eV) — Zero electrons emitted
          </text>
        )}

        <text x="380" y="264" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          {emits
            ? "Emission active! Increasing frequency raises electron speed; increasing brightness raises count."
            : `Raise frequency past ${f0_14.toFixed(2)} x 10^14 Hz to eject electrons from ${metal.name}.`}
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 19. Module 19: Bohr Hydrogen Atom & Radioactive Half-Life Toggle
// ---------------------------------------------------------------------------

function AtomicBohrViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"bohr" | "decay">("bohr");
  const [nHigh, setNHigh] = useState(3);
  const [nLow, setNLow] = useState(2);
  const [halfLives, setHalfLives] = useState(2);
  const { time, reset } = useSimTime(playing, 1);

  const safeLow = Math.min(nLow, nHigh - 1);
  const RH = 1.097e7;
  const lambdaNm = (1 / (RH * (1 / (safeLow * safeLow) - 1 / (nHigh * nHigh)))) * 1e9;
  const dE = 13.6 * (1 / (safeLow * safeLow) - 1 / (nHigh * nHigh));
  const seriesName = safeLow === 1 ? "Lyman (UV)" : safeLow === 2 ? "Balmer (Visible)" : "Paschen (IR)";

  // Jump cycle
  const cycleU = time % 2.4;
  const rShell = (n: number) => 22 + n * 21;
  const rCurr = cycleU < 1.1 ? rShell(nHigh) : rShell(safeLow);
  const ex = 260 + rCurr * Math.cos(time * 2.5);
  const ey = 148 + rCurr * Math.sin(time * 2.5);
  const photonR = cycleU >= 1.1 ? (cycleU - 1.1) * 180 : 0;

  // Decay nuclei grid (40 dots)
  const progHalf = mode === "decay" && playing ? (time * 0.45) % 4.2 : halfLives;
  const remainingFrac = Math.pow(0.5, progHalf);
  const remainingCount = Math.round(40 * remainingFrac);

  return (
    <VisualizerShell
      animationKey="phys-atomic-bohr"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setNHigh(3);
        setNLow(2);
        setHalfLives(2);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "bohr"} onClick={() => setMode("bohr")}>Bohr Jumps</ModeButton>
            <ModeButton active={mode === "decay"} onClick={() => setMode("decay")}>Half-Life Decay</ModeButton>
          </div>
          {mode === "bohr" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <SliderControl label="Initial Shell (n_i)" value={nHigh} min={2} max={5} step={1} unit="" onChange={(v) => { setNHigh(v); if (nLow >= v) setNLow(v - 1); }} />
              <SliderControl label="Target Shell (n_f)" value={safeLow} min={1} max={Math.max(1, nHigh - 1)} step={1} unit="" onChange={setNLow} />
            </div>
          ) : (
            <SliderControl
              label="Elapsed Half-Lives (t / T_1/2)"
              value={progHalf}
              min={0}
              max={4}
              step={0.1}
              unit="T_1/2"
              onChange={(v) => {
                setPlaying(false);
                setHalfLives(v);
              }}
            />
          )}
        </div>
      }
      formulaReadout={
        mode === "bohr"
          ? `1/lambda = R_H (1/${safeLow}² - 1/${nHigh}²) -> ${lambdaNm.toFixed(1)} nm`
          : `N(t) = N0 (1/2)^(t / T_1/2) -> ${(remainingFrac * 100).toFixed(1)}% remaining`
      }
      metrics={
        mode === "bohr"
          ? [
              { label: "Series", value: seriesName, tone: "cobalt" },
              { label: "Wavelength", value: `${lambdaNm.toFixed(1)} nm`, tone: "green" },
              { label: "Photon Energy", value: `${dE.toFixed(2)} eV`, tone: "amber" },
              { label: "Transition", value: `n=${nHigh} -> n=${safeLow}`, tone: "slate" },
            ]
          : [
              { label: "Elapsed", value: `${progHalf.toFixed(1)} T_1/2`, tone: "cobalt" },
              { label: "Remaining %", value: `${(remainingFrac * 100).toFixed(1)}%`, tone: "green" },
              { label: "Undecayed Dots", value: `${remainingCount} / 40`, tone: "slate" },
              { label: "Decayed Dots", value: `${40 - remainingCount} / 40`, tone: "amber" },
            ]
      }
    >
      {mode === "bohr" ? (
        <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Concentric shells */}
          {[1, 2, 3, 4, 5].map((n) => (
            <g key={`sh-${n}`}>
              <circle
                cx="260"
                cy="148"
                r={rShell(n)}
                fill="none"
                stroke={n === nHigh ? "#B45309" : n === safeLow ? "#15803D" : "#E2E8F0"}
                strokeWidth={n === nHigh || n === safeLow ? 2 : 1.2}
                strokeDasharray={n === nHigh || n === safeLow ? undefined : "3 3"}
              />
              <text x={260 + rShell(n) + 4} y="146" fontSize="9.5" fontWeight="600" fill="#64748B">n={n}</text>
            </g>
          ))}

          {/* Nucleus */}
          <circle cx="260" cy="148" r="10" fill="#B45309" />
          <text x="260" y="152" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">p+</text>

          {/* Electron */}
          <circle cx={ex} cy={ey} r="7" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="1.8" />

          {/* Emitted photon wave pulse */}
          {cycleU >= 1.1 && (
            <circle
              cx="260"
              cy="148"
              r={photonR}
              fill="none"
              stroke={safeLow === 1 ? "#6D28D9" : safeLow === 2 ? "#DC2626" : "#B45309"}
              strokeWidth="2.4"
              opacity={Math.max(0, 1 - photonR / 220)}
            />
          )}

          {/* Right energy ladder */}
          <line x1="450" y1="30" x2="450" y2="266" stroke="#E2E8F0" />
          <text x="595" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Hydrogen Energy Levels</text>
          {[1, 2, 3, 4, 5].map((n) => {
            const energy = -13.6 / (n * n);
            const y = 60 + ((0 - energy) / 14) * 195;
            return (
              <g key={`el-${n}`}>
                <line x1="490" y1={y} x2="670" y2={y} stroke={n === nHigh ? "#B45309" : n === safeLow ? "#15803D" : "#94A3B8"} strokeWidth={n === nHigh || n === safeLow ? 2.6 : 1.4} />
                <text x="680" y={y + 4} fontSize="10" fontWeight="600" fill="#334155">n={n} ({energy.toFixed(2)} eV)</text>
              </g>
            );
          })}
        </svg>
      ) : (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Dot grid (40 parent/daughter atoms) */}
          <text x="175" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Sample Nuclei (40 atoms)</text>
          {Array.from({ length: 40 }, (_, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            const alive = (i * 17) % 40 < remainingCount;
            return (
              <circle
                key={`nd-${i}`}
                cx={85 + col * 26}
                cy={82 + row * 28}
                r="8"
                fill={alive ? "#1B3B8C" : "#E2E8F0"}
                stroke={alive ? "#0F172A" : "#94A3B8"}
                strokeWidth="1.2"
              />
            );
          })}
          <text x="175" y="250" textAnchor="middle" fontSize="10.5" fill="#475569">
            Cobalt: Undecayed parent | Grey: Decayed daughter
          </text>

          {/* Exponential decay curve */}
          <line x1="340" y1="242" x2="710" y2="242" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="340" y1="48" x2="340" y2="242" stroke="#0F172A" strokeWidth="1.8" />
          <path
            d={Array.from({ length: 65 }, (_, i) => {
              const t = (i / 64) * 4;
              const x = 340 + (t / 4) * 355;
              const y = 242 - Math.pow(0.5, t) * 175;
              return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(" ")}
            fill="none"
            stroke="#15803D"
            strokeWidth="2.6"
          />
          <circle
            cx={340 + (progHalf / 4) * 355}
            cy={242 - remainingFrac * 175}
            r="7"
            fill="#B45309"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          {[0, 1, 2, 3, 4].map((k) => (
            <text key={`tk-${k}`} x={340 + (k / 4) * 355} y="260" textAnchor="middle" fontSize="10" fill="#475569">
              {k} T
            </text>
          ))}
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 20. Module 20: Full-Wave Bridge Rectifier & Logic Gate Sandbox
// ---------------------------------------------------------------------------

type GateType = "AND" | "OR" | "NAND" | "NOR" | "XOR";

function evalGate(gate: GateType, a: 0 | 1, b: 0 | 1): 0 | 1 {
  switch (gate) {
    case "AND":
      return a && b ? 1 : 0;
    case "OR":
      return a || b ? 1 : 0;
    case "NAND":
      return a && b ? 0 : 1;
    case "NOR":
      return a || b ? 0 : 1;
    case "XOR":
      return a !== b ? 1 : 0;
  }
}

function ElectronicsDiodeViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"rectifier" | "logic">("rectifier");
  const [gate, setGate] = useState<GateType>("AND");
  const [inA, setInA] = useState<0 | 1>(1);
  const [inB, setInB] = useState<0 | 1>(0);
  const { time, reset } = useSimTime(playing, 1);

  const outVal = evalGate(gate, inA, inB);
  const acWave = (offsetX: number, yMid: number, rectified: boolean) => {
    const pts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = offsetX + u * 270;
      const s = Math.sin(u * Math.PI * 4 - time * 3.2);
      const val = rectified ? Math.abs(s) : s;
      const y = yMid - val * 36;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <VisualizerShell
      animationKey="phys-electronics-diode"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setInA(1);
        setInB(0);
        setGate("AND");
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "rectifier"} onClick={() => setMode("rectifier")}>
              Bridge Rectifier
            </ModeButton>
            <ModeButton active={mode === "logic"} onClick={() => setMode("logic")}>
              Logic Gates
            </ModeButton>
          </div>
          {mode === "logic" ? (
            <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
              {(["AND", "OR", "NAND", "NOR", "XOR"] as GateType[]).map((g) => (
                <ModeButton key={g} active={gate === g} onClick={() => setGate(g)}>
                  {g}
                </ModeButton>
              ))}
              <ModeButton active={inA === 1} onClick={() => setInA(inA === 1 ? 0 : 1)}>
                A = {inA}
              </ModeButton>
              <ModeButton active={inB === 1} onClick={() => setInB(inB === 1 ? 0 : 1)}>
                B = {inB}
              </ModeButton>
            </div>
          ) : (
            <div className="text-xs font-medium text-[#475569] md:text-right">
              4-diode bridge flips negative half-cycles upright so load sees continuous pulsating DC (ripple = 2f).
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "rectifier"
          ? "V_dc (full-wave) = 2 V_m / pi ≈ 0.637 V_m | f_ripple = 2 f_in"
          : `${gate}(${inA}, ${inB}) = ${outVal} | Active row highlighted below`
      }
      metrics={
        mode === "rectifier"
          ? [
              { label: "Diodes Used", value: "4 (Bridge)", tone: "cobalt" },
              { label: "DC Average", value: "0.637 V_m", tone: "green" },
              { label: "Input Freq", value: "50 Hz AC", tone: "slate" },
              { label: "Ripple Freq", value: "100 Hz DC", tone: "amber" },
            ]
          : [
              { label: "Gate", value: gate, tone: "cobalt" },
              { label: "Input A", value: `${inA}`, tone: inA ? "green" : "slate" },
              { label: "Input B", value: `${inB}`, tone: inB ? "green" : "slate" },
              { label: "Output Y", value: `${outVal}`, tone: outVal ? "green" : "amber" },
            ]
      }
    >
      {mode === "rectifier" ? (
        <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
          {/* AC Input wave */}
          <text x="195" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">AC Input (Sine Wave)</text>
          <line x1="60" y1="108" x2="330" y2="108" stroke="#CBD5E1" />
          <path d={acWave(60, 108, false)} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />

          {/* Bridge block indicator */}
          <rect x="352" y="84" width="60" height="122" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
          <text x="382" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">4-Diode</text>
          <text x="382" y="154" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">Bridge</text>

          {/* Pulsating DC Output wave */}
          <text x="570" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">Pulsating DC Output</text>
          <line x1="435" y1="212" x2="705" y2="212" stroke="#CBD5E1" />
          <path d={acWave(435, 212, true)} fill="none" stroke="#15803D" strokeWidth="2.6" />
          <line x1="435" y1="189" x2="705" y2="189" stroke="#B45309" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="570" y="182" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#B45309">V_dc = 0.637 V_m</text>
        </svg>
      ) : (
        <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Inputs */}
          <line x1="90" y1="112" x2="210" y2="112" stroke={inA ? "#15803D" : "#94A3B8"} strokeWidth="3" />
          <line x1="90" y1="168" x2="210" y2="168" stroke={inB ? "#15803D" : "#94A3B8"} strokeWidth="3" />
          <circle cx="80" cy="112" r="14" fill={inA ? "#15803D" : "#FAF9F6"} stroke="#0F172A" strokeWidth="1.8" />
          <text x="80" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill={inA ? "#FFFFFF" : "#0F172A"}>{inA}</text>
          <circle cx="80" cy="168" r="14" fill={inB ? "#15803D" : "#FAF9F6"} stroke="#0F172A" strokeWidth="1.8" />
          <text x="80" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill={inB ? "#FFFFFF" : "#0F172A"}>{inB}</text>

          {/* Gate Body */}
          <rect x="210" y="88" width="118" height="104" rx="14" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.6" />
          <text x="269" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1B3B8C">{gate}</text>

          {/* Output */}
          <line x1="328" y1="140" x2="404" y2="140" stroke={outVal ? "#15803D" : "#B45309"} strokeWidth="3" />
          <circle cx="418" cy="140" r="18" fill={outVal ? "#15803D" : "#FFFBEB"} stroke={outVal ? "#15803D" : "#B45309"} strokeWidth="2.4" />
          <text x="418" y="145" textAnchor="middle" fontSize="13" fontWeight="700" fill={outVal ? "#FFFFFF" : "#B45309"}>{outVal}</text>

          {/* Live Truth Table */}
          <rect x="488" y="42" width="224" height="196" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
          <text x="600" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Truth Table: {gate}</text>
          <text x="530" y="96" fontSize="10.5" fontWeight="700" fill="#64748B">A</text>
          <text x="595" y="96" fontSize="10.5" fontWeight="700" fill="#64748B">B</text>
          <text x="665" y="96" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Y</text>
          {([[0, 0], [0, 1], [1, 0], [1, 1]] as Array<[0 | 1, 0 | 1]>).map(([ra, rb], ri) => {
            const active = ra === inA && rb === inB;
            const ry = evalGate(gate, ra, rb);
            const rowY = 122 + ri * 28;
            return (
              <g key={`tt-${ri}`}>
                {active && <rect x="498" y={rowY - 16} width="204" height="24" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.2" />}
                <text x="530" y={rowY} fontSize="11.5" fontWeight={active ? "700" : "500"} fill="#0F172A">{ra}</text>
                <text x="595" y={rowY} fontSize="11.5" fontWeight={active ? "700" : "500"} fill="#0F172A">{rb}</text>
                <text x="665" y={rowY} fontSize="11.5" fontWeight="700" fill={ry ? "#15803D" : "#B45309"}>{ry}</text>
              </g>
            );
          })}
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 21. Module 21: Hubble Expansion & Stellar Evolution Lifecycle
// ---------------------------------------------------------------------------

const STAGES = [
  { name: "Main Sequence", r: 36, color: "#FEF3C7", stroke: "#B45309", desc: "Fuses hydrogen into helium in hydrostatic balance (Sun ~10 Gyr span)." },
  { name: "Red Giant", r: 64, color: "#FEE2E2", stroke: "#DC2626", desc: "Core contracts while outer envelope swells dramatically as helium ignites." },
  { name: "White Dwarf", r: 16, color: "#EFF4FC", stroke: "#1B3B8C", desc: "Earth-sized dense ember supported by electron degeneracy (max 1.4 M_sun)." },
  { name: "Neutron Star", r: 9, color: "#DBEAFE", stroke: "#0F172A", desc: "20-km city-wide remnant held up by neutron degeneracy after supernova." },
  { name: "Black Hole", r: 22, color: "#0F172A", stroke: "#1B3B8C", desc: "Core collapses past Schwarzschild radius R_s = 2GM/c²; light cannot escape." },
];

function AstrophysicsHubbleViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"hubble" | "stellar">("hubble");
  const [distMpc, setDistMpc] = useState(150);
  const [stageIdx, setStageIdx] = useState(0);
  const { time, reset } = useSimTime(playing, 1);

  const H0 = 70; // km/s/Mpc
  const vRec = H0 * distMpc;
  const z = vRec / 300000;
  const lambdaObs = 656.3 * (1 + z);
  const stretch = 1 + ((time * 0.25) % 0.9);
  const activeStage = STAGES[stageIdx];

  return (
    <VisualizerShell
      animationKey="phys-astrophysics-hubble"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDistMpc(150);
        setStageIdx(0);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "hubble"} onClick={() => setMode("hubble")}>Hubble Redshift</ModeButton>
            <ModeButton active={mode === "stellar"} onClick={() => setMode("stellar")}>Stellar Lifecycle</ModeButton>
          </div>
          {mode === "hubble" ? (
            <SliderControl label="Selected Galaxy Distance (d)" value={distMpc} min={50} max={400} step={10} unit="Mpc" onChange={setDistMpc} />
          ) : (
            <div className="flex flex-wrap gap-1.5 md:justify-end">
              {STAGES.map((st, idx) => (
                <ModeButton key={st.name} active={stageIdx === idx} onClick={() => setStageIdx(idx)}>
                  {st.name}
                </ModeButton>
              ))}
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "hubble"
          ? `v = H0 d = 70 x ${distMpc} = ${vRec} km/s | z ≈ v / c = ${z.toFixed(4)}`
          : `Stage: ${activeStage.name} | Chandrasekhar = 1.4 M_sun | R_s = 2GM / c²`
      }
      metrics={
        mode === "hubble"
          ? [
              { label: "Distance (d)", value: `${distMpc} Mpc`, tone: "slate" },
              { label: "Recession Speed", value: `${vRec} km/s`, tone: "cobalt" },
              { label: "Redshift (z)", value: `${z.toFixed(4)}`, tone: "amber" },
              { label: "H-alpha Observed", value: `${lambdaObs.toFixed(1)} nm`, tone: "green" },
            ]
          : [
              { label: "Stage", value: activeStage.name, tone: "cobalt" },
              { label: "Sun R_s", value: "2.95 km", tone: "slate" },
              { label: "H0 Constant", value: "70 km/s/Mpc", tone: "green" },
              { label: "Cosmic Age", value: "~13.8 Gyr", tone: "amber" },
            ]
      }
    >
      {mode === "hubble" ? (
        <svg viewBox="0 0 760 290" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Expanding grid line */}
          <line x1="60" y1="108" x2="700" y2="108" stroke="#CBD5E1" strokeDasharray="4 4" />
          <circle cx="80" cy="108" r="10" fill="#1B3B8C" />
          <text x="80" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Milky Way</text>

          {[
            { d: 50, xBase: 165, label: "50 Mpc" },
            { d: 150, xBase: 260, label: "150 Mpc" },
            { d: 250, xBase: 355, label: "250 Mpc" },
          ].map((g) => {
            const gx = 80 + (g.xBase - 80) * stretch;
            return (
              <g key={g.label}>
                <ellipse cx={gx} cy="108" rx="18" ry="8" fill="#EFF4FC" stroke="#B45309" strokeWidth="1.8" />
                <text x={gx} y="136" textAnchor="middle" fontSize="10" fontWeight="600" fill="#B45309">{g.label}</text>
              </g>
            );
          })}

          {/* Spectral line redshift strip */}
          <text x="380" y="182" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
            Hydrogen-alpha Spectral Line Shift (Lab 656.3 nm -&gt; {lambdaObs.toFixed(1)} nm)
          </text>
          <rect x="110" y="200" width="540" height="36" rx="4" fill="#FAF9F6" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="360" y1="200" x2="360" y2="236" stroke="#15803D" strokeWidth="2.6" strokeDasharray="3 2" />
          <text x="360" y="254" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#15803D">Lab 656.3 nm</text>

          <line x1={360 + z * 1900} y1="200" x2={360 + z * 1900} y2="236" stroke="#DC2626" strokeWidth="3.2" />
          <text x={Math.min(620, 360 + z * 1900)} y="254" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626">
            Observed {lambdaObs.toFixed(1)} nm
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
          {/* Horizontal timeline */}
          <line x1="80" y1="128" x2="680" y2="128" stroke="#CBD5E1" strokeWidth="2" />
          {STAGES.map((st, idx) => {
            const sx = 100 + idx * 140;
            const active = idx === stageIdx;
            return (
              <g key={st.name} onClick={() => setStageIdx(idx)} className="cursor-pointer">
                <circle
                  cx={sx}
                  cy="128"
                  r={active ? st.r : Math.max(8, st.r * 0.55)}
                  fill={st.color}
                  stroke={st.stroke}
                  strokeWidth={active ? 3 : 1.6}
                />
                <text x={sx} y="218" textAnchor="middle" fontSize="10.5" fontWeight={active ? "700" : "500"} fill={active ? "#1B3B8C" : "#475569"}>
                  {st.name}
                </text>
              </g>
            );
          })}
          <rect x="110" y="236" width="540" height="30" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
          <text x="380" y="255" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A">
            {activeStage.desc}
          </text>
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// Public Dispatcher
// ---------------------------------------------------------------------------

export function PhysicsVisualizersPhase2({
  animationKey,
}: PhysicsVisualizersPhase2Props) {
  let content: ReactNode;
  switch (animationKey) {
    case "phys-thermo-carnot":
      content = <ThermoCarnotViz />;
      break;
    case "phys-electrostatics-capacitor":
      content = <ElectrostaticsCapacitorViz />;
      break;
    case "phys-current-wheatstone":
      content = <CurrentWheatstoneViz />;
      break;
    case "phys-magnetism-lorentz":
      content = <MagnetismLorentzViz />;
      break;
    case "phys-induction-ac":
      content = <InductionAcViz />;
      break;
    case "phys-geom-optics-prism":
      content = <GeomOpticsPrismViz />;
      break;
    case "phys-phys-optics-doubleslit":
      content = <PhysOpticsDoubleSlitViz />;
      break;
    case "phys-modern-photoelectric":
      content = <ModernPhotoelectricViz />;
      break;
    case "phys-atomic-bohr":
      content = <AtomicBohrViz />;
      break;
    case "phys-electronics-diode":
      content = <ElectronicsDiodeViz />;
      break;
    case "phys-astrophysics-hubble":
      content = <AstrophysicsHubbleViz />;
      break;
  }

  return (
    <PhysicsPlaybackProvider key={animationKey}>
      {content}
    </PhysicsPlaybackProvider>
  );
}
