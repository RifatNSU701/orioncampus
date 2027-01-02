"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const MU0 = 4 * Math.PI * 1e-7;
const E_CHARGE = 1.602e-19;
const M_REF = 1.673e-27;

// ---------------------------------------------------------------------------
// 14.1 (Sim 1): Lorentz Force & Cyclotron Circular Motion
// ---------------------------------------------------------------------------

export function LorentzCyclotronSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [velMm, setVelMm] = useState(4.5); // x10^6 m/s
  const [bField, setBField] = useState(0.8); // Tesla
  const [sign, setSign] = useState<1 | -1>(1);
  const { time, reset } = useSimClock(playing, speed, 1);

  const v = velMm * 1e6;
  const rMeters = (M_REF * v) / (E_CHARGE * bField);
  const rCm = rMeters * 100;
  const omega = (E_CHARGE * bField) / M_REF; // rad/s real
  const visualOmega = 1.3 * (bField / 0.8);
  // +q curves CCW (negative screen angle rate), -q curves CW (positive screen angle rate)
  // Entry reference at bottom/top so v x B points strictly inward for B into page (-z)
  const theta = sign > 0 ? Math.PI / 2 - time * visualOmega : -Math.PI / 2 + time * visualOmega;
  const rPx = Math.max(24, Math.min(98, (rCm / 15) * 90));
  const cx = 380;
  const cy = 140;
  const px = cx + rPx * Math.cos(theta);
  const py = cy + rPx * Math.sin(theta);

  // Tangent unit vector along motion
  const tx = sign > 0 ? Math.sin(theta) : -Math.sin(theta);
  const ty = sign > 0 ? -Math.cos(theta) : Math.cos(theta);
  // Inward magnetic force unit vector
  const fx = (cx - px) / rPx;
  const fy = (cy - py) / rPx;

  return (
    <PhysicsSimulationCard
      code="14.1"
      title="Lorentz Force & Cyclotron Circular Motion"
      subtitle="A charged particle (|q| = e, proton reference mass) enters a uniform inward magnetic field (x). Vary v, B, and charge sign."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setVelMm(4.5);
        setBField(0.8);
        setSign(1);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={sign === 1} onClick={() => setSign(1)}>+q (CCW)</SimModeButton>
            <SimModeButton active={sign === -1} onClick={() => setSign(-1)}>-q (CW)</SimModeButton>
          </div>
          <SimSlider label="Speed (v)" value={velMm} min={1.5} max={9.0} step={0.1} unit="x10^6 m/s" onChange={setVelMm} />
          <SimSlider label="Magnetic Field (B)" value={bField} min={0.3} max={2.0} step={0.1} unit="T" onChange={setBField} />
        </div>
      }
      formulaReadout={`r = mv / (|q|B) = ${rCm.toFixed(2)} cm  |  omega = |q|B / m = ${(omega / 1e7).toFixed(2)} x10^7 rad/s`}
      metrics={[
        { label: "Orbit Radius (r)", value: `${rCm.toFixed(2)} cm`, tone: "cobalt" },
        { label: "Sense of Orbit", value: sign > 0 ? "Counterclockwise" : "Clockwise", tone: sign > 0 ? "amber" : "green" },
        { label: "Magnetic Field B", value: `${bField.toFixed(1)} T (into page)`, tone: "slate" },
        { label: "Work by B-field", value: "0 J (speed const)", tone: "green" },
      ]}
      explanation="Because magnetic force F = q(v x B) is always perpendicular to velocity v, it changes only the direction of motion, never the speed. It acts as a pure centripetal force bending +q counterclockwise and -q clockwise when B points into the page."
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="lc-vel" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
          <marker id="lc-fb" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#B45309" />
          </marker>
        </defs>
        <rect x="64" y="20" width="632" height="240" rx="10" fill="#FAF9F6" stroke="#E2E8F0" strokeWidth="1.8" />
        {/* Uniform inward magnetic field crosses */}
        {Array.from({ length: 10 }).map((_, col) =>
          Array.from({ length: 4 }).map((__, row) => {
            const gx = 110 + col * 60;
            const gy = 54 + row * 58;
            return (
              <g key={`${col}-${row}`} stroke="#CBD5E1" strokeWidth="1.6">
                <line x1={gx - 5} y1={gy - 5} x2={gx + 5} y2={gy + 5} />
                <line x1={gx + 5} y1={gy - 5} x2={gx - 5} y2={gy + 5} />
              </g>
            );
          })
        )}
        {/* Cyclotron Orbit */}
        <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#1B3B8C" strokeWidth="2.2" strokeDasharray="6 4" />
        <circle cx={cx} cy={cy} r="3" fill="#475569" />
        {/* Velocity & Lorentz Force vectors */}
        <line x1={px} y1={py} x2={px + tx * 42} y2={py + ty * 42} stroke="#15803D" strokeWidth="2.6" markerEnd="url(#lc-vel)" />
        <line x1={px} y1={py} x2={px + fx * 34} y2={py + fy * 34} stroke="#B45309" strokeWidth="2.6" markerEnd="url(#lc-fb)" />
        {/* Particle */}
        <circle cx={px} cy={py} r="10" fill={sign > 0 ? "#B45309" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="2" />
        <text x={px} y={py + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
          {sign > 0 ? "+" : "-"}
        </text>
        {/* Legend */}
        <text x="80" y="42" fontSize="10.5" fontWeight="700" fill="#475569">B into page (x)</text>
        <text x="680" y="42" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#15803D">Green: v (tangent)</text>
        <text x="680" y="58" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#B45309">Amber: F_B (radial)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 14.1 (Sim 2): Hall Effect Transverse Charge Separation
// ---------------------------------------------------------------------------

export function HallEffectSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [bField, setBField] = useState(0.8);
  const [currentA, setCurrentA] = useState(4.0);
  const [thicknessMm, setThicknessMm] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  // Reference doped semiconductor carrier density n = 5e22 m^-3 for clear mV-scale Hall voltage
  const nDensity = 5e22;
  const tMeters = thicknessMm * 1e-3;
  const vHallMv = ((bField * currentA) / (nDensity * E_CHARGE * tMeters)) * 1e3;
  const equilFactor = Math.min(1, vHallMv / 2.5);
  const curveDrop = 24 * equilFactor;

  return (
    <PhysicsSimulationCard
      code="14.1"
      title="Hall Effect Transverse Charge Separation"
      subtitle="Electrons drift left through a ribbon in an inward B-field, deflecting downward until Hall electric force balances magnetic force."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setBField(0.8);
        setCurrentA(4.0);
        setThicknessMm(0.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Magnetic Field (B)" value={bField} min={0.2} max={2.0} step={0.1} unit="T" onChange={setBField} />
          <SimSlider label="Current (I)" value={currentA} min={1.0} max={10.0} step={0.5} unit="A" onChange={setCurrentA} />
          <SimSlider label="Ribbon Thickness (t)" value={thicknessMm} min={0.2} max={2.0} step={0.1} unit="mm" onChange={setThicknessMm} />
        </div>
      }
      formulaReadout={`V_H = B I / (n |q| t) = ${vHallMv.toFixed(2)} mV  (n = 5.0 x10^22 m^-3)`}
      metrics={[
        { label: "Hall Voltage (V_H)", value: `${vHallMv.toFixed(2)} mV`, tone: "green" },
        { label: "Upper Ribbon Edge", value: "Positive (+)", tone: "amber" },
        { label: "Lower Ribbon Edge", value: "Negative (-)", tone: "cobalt" },
        { label: "Steady Condition", value: "F_E = F_B", tone: "slate" },
      ]}
      explanation="Drifting electrons experience a downward magnetic force into the lower ribbon edge, accumulating negative charge there and positive ions on top. The resulting transverse Hall field E_H pushes upward until F_E cancels F_B and later electrons travel straight."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="he-e" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#15803D" />
          </marker>
        </defs>
        {/* Ribbon Conductor */}
        <rect x="110" y="66" width="540" height="128" rx="6" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.4" />
        {/* B field crosses */}
        {Array.from({ length: 8 }).map((_, c) =>
          [0, 1].map((r) => {
            const gx = 152 + c * 66;
            const gy = 104 + r * 52;
            return (
              <g key={`${c}-${r}`} stroke="#CBD5E1" strokeWidth="1.5">
                <line x1={gx - 4} y1={gy - 4} x2={gx + 4} y2={gy + 4} />
                <line x1={gx + 4} y1={gy - 4} x2={gx - 4} y2={gy + 4} />
              </g>
            );
          })
        )}
        {/* Edge charges */}
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={i} opacity={0.35 + 0.65 * equilFactor}>
            <text x={175 + i * 82} y="86" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">+</text>
            <text x={175 + i * 82} y="186" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B3B8C">-</text>
          </g>
        ))}
        {/* Hall E-field arrow */}
        <line x1="380" y1="92" x2="380" y2="168" stroke="#15803D" strokeWidth="2.2" strokeDasharray="4 3" markerEnd="url(#he-e)" />
        <text x="392" y="135" fontSize="10.5" fontWeight="700" fill="#15803D">E_H</text>
        {/* Drifting electrons curving slightly toward lower edge */}
        {Array.from({ length: 10 }).map((_, i) => {
          const frac = ((i * 0.1 + time * (0.14 + currentA * 0.02)) % 1 + 1) % 1;
          const ex = 635 - frac * 510;
          const ey = 122 + (i % 2 === 0 ? -10 : 6) + Math.min(1, frac * 3) * curveDrop * 0.45;
          return <circle key={i} cx={ex} cy={ey} r="4.5" fill="#1B3B8C" />;
        })}
        {/* Voltmeter across edges */}
        <line x1="680" y1="66" x2="680" y2="108" stroke="#15803D" strokeWidth="2" />
        <line x1="650" y1="66" x2="680" y2="66" stroke="#15803D" strokeWidth="2" />
        <line x1="680" y1="194" x2="680" y2="152" stroke="#15803D" strokeWidth="2" />
        <line x1="650" y1="194" x2="680" y2="194" stroke="#15803D" strokeWidth="2" />
        <circle cx="680" cy="130" r="22" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
        <text x="680" y="134" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803D">V_H</text>
        <text x="380" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
          Conventional Current I -&gt;  |  Electrons drift &lt;-  |  B into page (x)
        </text>
        <text x="380" y="232" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
          Measured Transverse Hall Voltage: {vHallMv.toFixed(2)} mV
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 14.2: Biot-Savart Wire & Solenoid Magnetic Field Lab
// ---------------------------------------------------------------------------

export function BiotSavartLabSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"wire" | "solenoid">("wire");
  const [currentA, setCurrentA] = useState(4.0);
  const [radiusCm, setRadiusCm] = useState(4.0);
  const [turnsPerM, setTurnsPerM] = useState(800);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const bWireUt = ((MU0 * currentA) / (2 * Math.PI * (radiusCm / 100))) * 1e6;
  const bSolMt = MU0 * turnsPerM * currentA * 1e3;
  const probePx = 30 + (radiusCm / 10) * 86;

  return (
    <PhysicsSimulationCard
      code="14.2"
      title="Biot-Savart Wire & Solenoid Magnetic Field Lab"
      subtitle="Switch between a straight conductor's concentric circular field (1/r) and a solenoid's uniform internal magnetic field."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("wire");
        setCurrentA(4.0);
        setRadiusCm(4.0);
        setTurnsPerM(800);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "wire"} onClick={() => setMode("wire")}>Straight Wire (mu0 I / 2 pi r)</SimModeButton>
            <SimModeButton active={mode === "solenoid"} onClick={() => setMode("solenoid")}>Solenoid (mu0 n I)</SimModeButton>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <SimSlider label="Current (I)" value={currentA} min={0.5} max={10.0} step={0.5} unit="A" onChange={setCurrentA} />
            {mode === "wire" ? (
              <SimSlider label="Radial Distance (r)" value={radiusCm} min={1.0} max={10.0} step={0.5} unit="cm" onChange={setRadiusCm} />
            ) : (
              <SimSlider label="Turns Density (n)" value={turnsPerM} min={200} max={2000} step={100} unit="turns/m" onChange={setTurnsPerM} />
            )}
          </div>
        </div>
      }
      formulaReadout={
        mode === "wire"
          ? `B = mu0 I / (2 pi r) = ${bWireUt.toFixed(1)} uT  (falls off as 1/r)`
          : `B = mu0 n I = ${bSolMt.toFixed(2)} mT  (uniform inside core)`
      }
      metrics={[
        { label: "Field Magnitude B", value: mode === "wire" ? `${bWireUt.toFixed(1)} uT` : `${bSolMt.toFixed(2)} mT`, tone: "cobalt" },
        { label: "Current (I)", value: `${currentA.toFixed(1)} A`, tone: "amber" },
        { label: mode === "wire" ? "Probe Radius (r)" : "Turns Density (n)", value: mode === "wire" ? `${radiusCm.toFixed(1)} cm` : `${turnsPerM}/m`, tone: "slate" },
        { label: "Geometry", value: mode === "wire" ? "Concentric CCW" : "Uniform Axial", tone: "green" },
      ]}
      explanation={
        mode === "wire"
          ? "By the right-hand grip rule, thumb pointing out of the page wraps fingers counterclockwise around the wire. Field strength weakens smoothly as 1/r farther from the axis."
          : "Inside a long tightly wound solenoid, radial field components from opposite windings cancel while axial components add constructively, creating a nearly uniform field B = mu0 n I."
      }
    >
      <svg viewBox="0 0 760 272" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "wire" ? (
          <>
            {[36, 64, 92, 118].map((r, i) => (
              <circle key={r} cx="380" cy="136" r={r} fill="none" stroke="#DBEAFE" strokeWidth={3 - i * 0.4} />
            ))}
            <circle cx="380" cy="136" r={probePx} fill="none" stroke="#15803D" strokeWidth="2.4" strokeDasharray="6 4" />
            {/* Animated CCW direction dots */}
            {[36, 64, 92].map((r, ri) =>
              [0, 1, 2, 3].map((k) => {
                const ang = (k * Math.PI) / 2 - time * (0.9 + currentA * 0.14) / (ri * 0.35 + 1);
                return (
                  <circle
                    key={`${r}-${k}`}
                    cx={380 + r * Math.cos(ang)}
                    cy={136 + r * Math.sin(ang)}
                    r="4"
                    fill="#1B3B8C"
                  />
                );
              })
            )}
            <circle cx="380" cy="136" r="14" fill="#B45309" />
            <circle cx="380" cy="136" r="4.5" fill="#FFFFFF" />
            <circle cx={380 + probePx} cy="136" r="6" fill="#15803D" />
            <text x={380 + probePx + 10} y="140" fontSize="10.5" fontWeight="700" fill="#15803D">
              B = {bWireUt.toFixed(1)} uT
            </text>
            <text x="380" y="254" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
              Wire cross-section (current out of page, dot) | Concentric CCW magnetic field lines
            </text>
          </>
        ) : (
          <>
            {/* Solenoid Core */}
            <rect x="170" y="88" width="420" height="96" rx="6" fill="#EFF4FC" stroke="#94A3B8" strokeWidth="1.6" />
            {/* Coils along top and bottom */}
            {Array.from({ length: Math.min(18, Math.max(6, Math.floor(turnsPerM / 110))) }).map((_, i, arr) => {
              const x = 190 + (i / (arr.length - 1)) * 380;
              return (
                <g key={i}>
                  <circle cx={x} cy="84" r="7" fill="#B45309" />
                  <circle cx={x} cy="84" r="2.2" fill="#FFFFFF" />
                  <circle cx={x} cy="188" r="7" fill="#1B3B8C" />
                  <line x1={x - 3} y1={185} x2={x + 3} y2={191} stroke="#FFFFFF" strokeWidth="1.5" />
                  <line x1={x + 3} y1={185} x2={x - 3} y2={191} stroke="#FFFFFF" strokeWidth="1.5" />
                </g>
              );
            })}
            {/* Uniform internal field lines + moving pulses */}
            {[112, 136, 160].map((y) => (
              <g key={y}>
                <line x1="120" y1={y} x2="640" y2={y} stroke="#15803D" strokeWidth="2" />
                {[0, 0.33, 0.66].map((off) => {
                  const f = (time * (0.18 + currentA * 0.03) + off) % 1;
                  return <circle key={off} cx={130 + f * 500} cy={y} r="3.5" fill="#15803D" />;
                })}
              </g>
            ))}
            <text x="140" y="140" textAnchor="end" fontSize="13" fontWeight="700" fill="#1B3B8C">S</text>
            <text x="620" y="140" fontSize="13" fontWeight="700" fill="#B45309">N</text>
            <text x="380" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
              Uniform internal field B = {bSolMt.toFixed(2)} mT ({turnsPerM} turns/m, {currentA.toFixed(1)} A)
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 14.3: Parallel Current-Carrying Wires & Galvanometer Loop Torque
// ---------------------------------------------------------------------------

export function WireForceTorqueSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"wires" | "torque">("wires");
  const [sameDir, setSameDir] = useState(true);
  const [i1, setI1] = useState(5);
  const [i2, setI2] = useState(5);
  const [distCm, setDistCm] = useState(6);
  const [angleDeg, setAngleDeg] = useState(60);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const fPerM = ((MU0 * i1 * i2) / (2 * Math.PI * (distCm / 100))) * 1e6; // uN/m
  const bow = Math.min(26, (fPerM / 200) * 18) * (sameDir ? 1 : -1);
  const liveAngle = mode === "torque" && playing ? (time * 55) % 360 : angleDeg;
  const rad = (liveAngle * Math.PI) / 180;
  // N = 50 turns, A = 0.02 m^2, B = 0.4 T, I = i1
  const torque = 50 * i1 * 0.02 * 0.4 * Math.sin(rad);

  const wx1 = 300 - distCm * 10;
  const wx2 = 460 + distCm * 10;

  return (
    <PhysicsSimulationCard
      code="14.3"
      title="Parallel Current-Carrying Wires & Galvanometer Loop Torque"
      subtitle="Compare attraction/repulsion between parallel wires, or inspect magnetic torque tau = NIAB sin(theta) on a rotating coil."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("wires");
        setSameDir(true);
        setI1(5);
        setI2(5);
        setDistCm(6);
        setAngleDeg(60);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "wires"} onClick={() => setMode("wires")}>Parallel Wires</SimModeButton>
            <SimModeButton active={mode === "torque"} onClick={() => setMode("torque")}>Galvanometer Loop Torque</SimModeButton>
            {mode === "wires" && (
              <>
                <SimModeButton active={sameDir} onClick={() => setSameDir(true)}>Same Direction (Attract)</SimModeButton>
                <SimModeButton active={!sameDir} onClick={() => setSameDir(false)}>Opposite (Repel)</SimModeButton>
              </>
            )}
          </div>
          {mode === "wires" ? (
            <div className="grid gap-4 md:grid-cols-3">
              <SimSlider label="Current I1" value={i1} min={1} max={12} step={1} unit="A" onChange={setI1} />
              <SimSlider label="Current I2" value={i2} min={1} max={12} step={1} unit="A" onChange={setI2} />
              <SimSlider label="Separation (d)" value={distCm} min={2} max={12} step={1} unit="cm" onChange={setDistCm} />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <SimSlider label="Coil Current (I)" value={i1} min={1} max={10} step={0.5} unit="A" onChange={setI1} />
              <SimSlider label="Normal Angle (theta)" value={liveAngle} min={0} max={180} step={1} unit="deg" onChange={(v) => { setPlaying(false); setAngleDeg(v); }} />
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "wires"
          ? `F / L = mu0 I1 I2 / (2 pi d) = ${fPerM.toFixed(1)} uN/m  (${sameDir ? "Attractive" : "Repulsive"})`
          : `tau = N I A B sin(theta) = ${Math.abs(torque).toFixed(3)} N m  (N=50, A=0.02 m^2, B=0.4 T)`
      }
      metrics={
        mode === "wires"
          ? [
              { label: "Force per Meter", value: `${fPerM.toFixed(1)} uN/m`, tone: "cobalt" },
              { label: "Interaction", value: sameDir ? "Attract" : "Repel", tone: sameDir ? "green" : "amber" },
              { label: "Wire Currents", value: `${i1} A, ${i2} A`, tone: "slate" },
              { label: "Distance (d)", value: `${distCm} cm`, tone: "slate" },
            ]
          : [
              { label: "Torque |tau|", value: `${Math.abs(torque).toFixed(3)} N m`, tone: "green" },
              { label: "Angle (theta)", value: `${liveAngle.toFixed(0)} deg`, tone: "cobalt" },
              { label: "Peak Torque", value: `${(50 * i1 * 0.02 * 0.4).toFixed(3)} N m`, tone: "amber" },
              { label: "Zero Torque At", value: "0 / 180 deg", tone: "slate" },
            ]
      }
      explanation={
        mode === "wires"
          ? "Each wire sits inside the magnetic field created by the other. Applying F = IL x B shows parallel currents pull together (defining the Ampere) while antiparallel currents push apart."
          : "Opposite sides of the current loop feel equal-and-opposite magnetic forces forming a torque couple. Torque peaks when the loop plane lies parallel to B (normal angle theta = 90 deg) and vanishes at theta = 0 deg."
      }
    >
      <svg viewBox="0 0 760 258" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="wft-f" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill={sameDir ? "#15803D" : "#B45309"} />
          </marker>
        </defs>
        {mode === "wires" ? (
          <>
            <path d={`M ${wx1} 36 Q ${wx1 + bow} 128 ${wx1} 220`} fill="none" stroke="#1B3B8C" strokeWidth="6" />
            <path d={`M ${wx2} 36 Q ${wx2 - bow} 128 ${wx2} 220`} fill="none" stroke="#1B3B8C" strokeWidth="6" />
            {/* Current dots */}
            {[0, 0.25, 0.5, 0.75].map((off) => {
              const f1 = (time * (0.2 + i1 * 0.03) + off) % 1;
              const f2 = (time * (0.2 + i2 * 0.03) + off) % 1;
              return (
                <g key={off}>
                  <circle cx={wx1 + bow * 4 * f1 * (1 - f1)} cy={210 - f1 * 165} r="3.5" fill="#FFFFFF" />
                  <circle cx={wx2 - bow * 4 * f2 * (1 - f2)} cy={sameDir ? 210 - f2 * 165 : 45 + f2 * 165} r="3.5" fill="#FFFFFF" />
                </g>
              );
            })}
            {/* Force arrows */}
            <line x1={wx1 + bow} y1="128" x2={wx1 + bow + (sameDir ? 38 : -38)} y2="128" stroke={sameDir ? "#15803D" : "#B45309"} strokeWidth="3" markerEnd="url(#wft-f)" />
            <line x1={wx2 - bow} y1="128" x2={wx2 - bow + (sameDir ? -38 : 38)} y2="128" stroke={sameDir ? "#15803D" : "#B45309"} strokeWidth="3" markerEnd="url(#wft-f)" />
            <text x="380" y="244" textAnchor="middle" fontSize="11" fontWeight="700" fill={sameDir ? "#15803D" : "#B45309"}>
              {sameDir ? "Parallel currents attract" : "Opposite currents repel"} | F/L = {fPerM.toFixed(1)} uN/m
            </text>
          </>
        ) : (
          <>
            <rect x="80" y="76" width="66" height="106" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
            <text x="113" y="135" textAnchor="middle" fontSize="22" fontWeight="700" fill="#B45309">N</text>
            <rect x="614" y="76" width="66" height="106" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
            <text x="647" y="135" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1B3B8C">S</text>
            {/* Field lines */}
            {[96, 129, 162].map((y) => (
              <line key={y} x1="150" y1={y} x2="610" y2={y} stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.5" />
            ))}
            {/* Rotating loop side-view bar */}
            <g transform={`translate(380 129) rotate(${liveAngle - 90})`}>
              <line x1="-88" y1="0" x2="88" y2="0" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
              <circle cx="-88" cy="0" r="8" fill="#B45309" />
              <circle cx="88" cy="0" r="8" fill="#1B3B8C" />
              {/* Normal vector */}
              <line x1="0" y1="0" x2="0" y2="-48" stroke="#15803D" strokeWidth="2.4" strokeDasharray="4 3" />
              <text x="10" y="-44" fontSize="10" fontWeight="700" fill="#15803D">n</text>
            </g>
            {/* Torque couple forces on loop ends */}
            <line
              x1={380 - 88 * Math.sin(rad)}
              y1={129 + 88 * Math.cos(rad)}
              x2={380 - 88 * Math.sin(rad)}
              y2={129 + 88 * Math.cos(rad) - 38}
              stroke="#15803D"
              strokeWidth="2.8"
            />
            <line
              x1={380 + 88 * Math.sin(rad)}
              y1={129 - 88 * Math.cos(rad)}
              x2={380 + 88 * Math.sin(rad)}
              y2={129 - 88 * Math.cos(rad) + 38}
              stroke="#15803D"
              strokeWidth="2.8"
            />
            <text x="380" y="242" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">
              Torque tau = {Math.abs(torque).toFixed(3)} N m (max at 90 deg)
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 14.4: Terrestrial Magnetism (Dip Angle delta) & Magnetic Domains
// ---------------------------------------------------------------------------

export function EarthMagnetismDomainsSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"dip" | "domains">("dip");
  const [latitude, setLatitude] = useState(35);
  const [material, setMaterial] = useState<"dia" | "para" | "ferro">("ferro");
  const [extField, setExtField] = useState(60);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const liveLat = mode === "dip" && playing ? Math.sin(time) * 85 : latitude;
  const latRad = (liveLat * Math.PI) / 180;
  const dipDeg = Math.max(-90, Math.min(90, (Math.atan(2 * Math.tan(latRad)) * 180) / Math.PI));
  const dipRad = (dipDeg * Math.PI) / 180;
  const bTotal = 50; // uT typical Earth field
  const hComp = bTotal * Math.cos(dipRad);
  const vComp = bTotal * Math.sin(dipRad);

  return (
    <PhysicsSimulationCard
      code="14.4"
      title="Terrestrial Magnetism (Dip Angle delta) & Magnetic Domains"
      subtitle="Move from equator to pole to watch Earth's dip needle rotate, or inspect atomic domain alignment in Dia, Para, and Ferromagnets."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("dip");
        setLatitude(35);
        setMaterial("ferro");
        setExtField(60);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "dip"} onClick={() => setMode("dip")}>Earth Dip Angle (delta)</SimModeButton>
            <SimModeButton active={mode === "domains"} onClick={() => setMode("domains")}>Magnetic Domains</SimModeButton>
          </div>
          {mode === "dip" ? (
            <SimSlider label="Magnetic Latitude" value={liveLat} min={-90} max={90} step={1} unit="deg" onChange={(v) => { setPlaying(false); setLatitude(v); }} />
          ) : (
            <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
              <div className="flex flex-wrap gap-1.5">
                <SimModeButton active={material === "dia"} onClick={() => setMaterial("dia")}>Diamagnetic</SimModeButton>
                <SimModeButton active={material === "para"} onClick={() => setMaterial("para")}>Paramagnetic</SimModeButton>
                <SimModeButton active={material === "ferro"} onClick={() => setMaterial("ferro")}>Ferromagnetic</SimModeButton>
              </div>
              <SimSlider label="External Field (B_ext)" value={extField} min={0} max={100} step={5} unit="%" onChange={setExtField} />
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "dip"
          ? `delta = ${dipDeg.toFixed(1)} deg  |  H = B cos(delta) = ${hComp.toFixed(1)} uT  |  V = B sin(delta) = ${vComp.toFixed(1)} uT`
          : `Material: ${material.toUpperCase()}  |  B_ext = ${extField}%  |  Susceptibility: ${material === "dia" ? "chi < 0 (repelled)" : material === "para" ? "chi > 0 (weakly attracted)" : "chi >> 1 (domain-locked)"}`
      }
      metrics={
        mode === "dip"
          ? [
              { label: "Dip Angle (delta)", value: `${dipDeg.toFixed(1)} deg`, tone: "cobalt" },
              { label: "Horizontal (H)", value: `${hComp.toFixed(1)} uT`, tone: "green" },
              { label: "Vertical (V)", value: `${Math.abs(vComp).toFixed(1)} uT`, tone: "amber" },
              { label: "Total Field (B)", value: `${bTotal} uT`, tone: "slate" },
            ]
          : [
              { label: "Type", value: material === "dia" ? "Diamagnetic" : material === "para" ? "Paramagnetic" : "Ferromagnetic", tone: "cobalt" },
              { label: "External Field", value: `${extField}%`, tone: "amber" },
              { label: "Alignment", value: material === "dia" ? "Weakly Opposing" : material === "para" ? "Partial With B" : extField > 20 ? "Strongly Locked" : "Spontaneous Domains", tone: "green" },
              { label: "Retentivity", value: material === "ferro" ? "High" : "Zero", tone: "slate" },
            ]
      }
      explanation={
        mode === "dip"
          ? "At the magnetic equator, field lines run horizontally so dip angle delta = 0 deg and V = 0. Moving toward either pole tips the dip needle steeper until delta = +-90 deg vertically."
          : "Diamagnets gently oppose an applied field, paramagnets partially align only while B_ext is present, and ferromagnets group atoms into strong domains that align rapidly and retain magnetism."
      }
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "dip" ? (
          <>
            {/* Horizon + vertical reference */}
            <line x1="200" y1="128" x2="560" y2="128" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.6" />
            <line x1="380" y1="36" x2="380" y2="220" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.6" />
            <circle cx="380" cy="128" r="82" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.2" />
            {/* H and V components */}
            <line x1="380" y1="128" x2={380 + 74 * Math.cos(dipRad)} y2="128" stroke="#15803D" strokeWidth="3" />
            <line x1={380 + 74 * Math.cos(dipRad)} y1="128" x2={380 + 74 * Math.cos(dipRad)} y2={128 + 74 * Math.sin(dipRad)} stroke="#B45309" strokeWidth="3" />
            {/* Dip Needle */}
            <g transform={`translate(380 128) rotate(${dipDeg})`}>
              <polygon points="0,-6 74,0 0,6" fill="#1B3B8C" />
              <polygon points="0,-6 -74,0 0,6" fill="#94A3B8" />
            </g>
            <circle cx="380" cy="128" r="5" fill="#0F172A" />
            <text x="580" y="132" fontSize="11" fontWeight="700" fill="#15803D">H = {hComp.toFixed(1)} uT</text>
            <text x="380" y="238" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
              Magnetic Latitude {liveLat.toFixed(0)} deg -&gt; Dip Angle delta = {dipDeg.toFixed(1)} deg
            </text>
          </>
        ) : (
          <>
            <text x="380" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">
              External Field B_ext {extField > 0 ? "-----> (Rightward)" : "= 0 (Removed)"}
            </text>
            <rect x="150" y="54" width="460" height="164" rx="10" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.2" />
            {Array.from({ length: 6 }).map((_, col) =>
              Array.from({ length: 3 }).map((__, row) => {
                const idx = col * 3 + row;
                const randomBase = ((idx * 137) % 360) - 180;
                const f = extField / 100;
                const angle =
                  material === "dia"
                    ? 180 * Math.min(1, f * 0.9) + randomBase * (1 - f * 0.6)
                    : material === "para"
                      ? randomBase * (1 - f * 0.72)
                      : f > 0.05
                        ? randomBase * Math.max(0.03, (1 - f) * 0.25)
                        : idx % 3 === 0 ? 15 : -12;
                const cx = 200 + col * 72;
                const cy = 92 + row * 48;
                return (
                  <g key={idx} transform={`translate(${cx} ${cy}) rotate(${angle})`}>
                    <line x1="-18" y1="0" x2="14" y2="0" stroke={material === "dia" ? "#B45309" : material === "ferro" ? "#15803D" : "#1B3B8C"} strokeWidth="3" />
                    <polygon points="10,-5 20,0 10,5" fill={material === "dia" ? "#B45309" : material === "ferro" ? "#15803D" : "#1B3B8C"} />
                  </g>
                );
              })
            )}
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 15.1: Faraday's Law & Lenz's Law Moving Magnet Coil
// ---------------------------------------------------------------------------

export function FaradayLenzSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [manualPos, setManualPos] = useState(0); // -1 left of coil, 0 inside, +1 right
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const pos = playing ? Math.sin(time * 1.45) * 0.95 : manualPos;
  const vel = playing ? Math.cos(time * 1.45) * 1.45 * 0.95 : 0;
  // Flux Gaussian centered at x=0 (inside coil)
  const flux = Math.exp(-pos * pos * 3.8);
  const dFluxDt = -2 * pos * 3.8 * flux * vel;
  const emf = -12 * dFluxDt; // N = 12 visual scaling
  const magX = 240 + pos * 115;
  const needleDeg = Math.max(-44, Math.min(44, emf * 2.2));
  const nearPole = !playing ? "None" : pos < 0 ? (vel > 0 ? "N (repels)" : "S (attracts)") : vel < 0 ? "S (repels)" : "N (attracts)";

  return (
    <PhysicsSimulationCard
      code="15.1"
      title="Faraday's Law & Lenz's Law Moving Magnet Coil"
      subtitle="Move a bar magnet through a solenoid coil and observe changing magnetic flux, Lenz's opposing pole, and galvanometer deflection."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setPlaying(true);
        setManualPos(0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Magnet Position (x)" value={pos} min={-1} max={1} step={0.02} unit="" onChange={(v) => { setPlaying(false); setManualPos(v); }} />
      }
      formulaReadout={`EMF = -N dPhi/dt = ${emf.toFixed(2)} V  |  Flux Phi = ${flux.toFixed(2)} Wb  |  Induced Left Face: ${nearPole}`}
      metrics={[
        { label: "Induced EMF", value: `${emf.toFixed(2)} V`, tone: Math.abs(emf) > 1 ? "amber" : "slate" },
        { label: "Coil Flux (Phi)", value: `${flux.toFixed(2)} Wb`, tone: "cobalt" },
        { label: "Lenz Opposing Pole", value: nearPole, tone: "green" },
        { label: "Magnet Motion", value: Math.abs(vel) < 0.05 ? "Stationary" : vel > 0 ? "Moving Right" : "Moving Left", tone: "slate" },
      ]}
      explanation="Only a CHANGING magnetic flux induces voltage. Holding the magnet still inside the coil produces zero EMF. When moving, Lenz's Law forces the coil to form a magnetic pole that opposes the magnet's motion, conserving energy."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Coil loops */}
        {Array.from({ length: 7 }).map((_, i) => (
          <ellipse key={i} cx={370 + i * 24} cy="128" rx="14" ry="62" fill="none" stroke="#1B3B8C" strokeWidth="3" />
        ))}
        {/* Moving Bar Magnet */}
        <rect x={magX - 56} y="106" width="56" height="44" rx="4" fill="#1B3B8C" />
        <rect x={magX} y="106" width="56" height="44" rx="4" fill="#B45309" />
        <text x={magX - 28} y="133" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">S</text>
        <text x={magX + 28} y="133" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">N</text>
        {/* Wires to Galvanometer */}
        <path d="M 370 190 V 214 H 612 V 162" fill="none" stroke="#0F172A" strokeWidth="2.2" />
        <path d="M 514 190 V 202 H 584 V 162" fill="none" stroke="#0F172A" strokeWidth="2.2" />
        {/* Galvanometer */}
        <circle cx="598" cy="128" r="38" fill="#FAF9F6" stroke={Math.abs(emf) > 0.8 ? "#B45309" : "#15803D"} strokeWidth="2.6" />
        <line
          x1="598"
          y1="146"
          x2={598 + 26 * Math.sin((needleDeg * Math.PI) / 180)}
          y2={146 - 26 * Math.cos((needleDeg * Math.PI) / 180)}
          stroke="#B45309"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <text x="598" y="160" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">G</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 15.2: Self-Inductance & Eddy-Current Braking Lab
// ---------------------------------------------------------------------------

export function EddyCurrentInductanceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [inductanceMh, setInductanceMh] = useState(200);
  const [coilCurrent, setCoilCurrent] = useState(2.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const cycle = time % 4.5;
  const yPlastic = Math.min(206, 48 + 0.5 * 145 * cycle * cycle);
  const yCopper = Math.min(206, 48 + 38 * cycle);
  const energyJ = 0.5 * (inductanceMh / 1000) * coilCurrent * coilCurrent;

  return (
    <PhysicsSimulationCard
      code="15.2"
      title="Self-Inductance & Eddy-Current Braking Lab"
      subtitle="Compare a magnet dropping freely through plastic versus slowed smoothly by circulating eddy currents inside copper, plus U = 1/2 L I^2."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setInductanceMh(200);
        setCoilCurrent(2.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Inductance (L)" value={inductanceMh} min={20} max={500} step={20} unit="mH" onChange={setInductanceMh} />
          <SimSlider label="Inductor Current (I)" value={coilCurrent} min={0.5} max={8.0} step={0.5} unit="A" onChange={setCoilCurrent} />
        </div>
      }
      formulaReadout={`U = 1/2 L I^2 = ${energyJ.toFixed(3)} J  |  Copper braking via induced eddy loops (Lenz's Law)`}
      metrics={[
        { label: "Plastic Tube Fall", value: yPlastic >= 205 ? "Bottom Reached" : "Free Fall", tone: "amber" },
        { label: "Copper Tube Fall", value: yCopper >= 205 ? "Landed Gently" : "Braked by Eddy", tone: "green" },
        { label: "Inductor Energy (U)", value: `${energyJ.toFixed(3)} J`, tone: "cobalt" },
        { label: "Time in Drop", value: `${cycle.toFixed(1)} s`, tone: "slate" },
      ]}
      explanation="A falling magnet creates changing flux in the conducting copper wall, driving swirling eddy currents whose own magnetic field pushes upward to slow the drop. Plastic is an insulator so no eddy currents form."
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Plastic tube */}
        <rect x="170" y="34" width="66" height="196" rx="4" fill="#FAF9F6" stroke="#94A3B8" strokeWidth="2.4" />
        <rect x="183" y={yPlastic} width="40" height="22" rx="3" fill="#B45309" />
        <text x="203" y="246" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Plastic (No Eddy)</text>

        {/* Copper tube */}
        <rect x="360" y="34" width="66" height="196" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="3.2" />
        {/* Swirling eddy loop rings */}
        {yCopper < 205 && (
          <>
            <ellipse cx="393" cy={Math.max(46, yCopper - 10)} rx="38" ry="8" fill="none" stroke="#15803D" strokeWidth="2" strokeDasharray="5 3" />
            <ellipse cx="393" cy={Math.min(220, yCopper + 32)} rx="38" ry="8" fill="none" stroke="#1B3B8C" strokeWidth="2" strokeDasharray="5 3" />
          </>
        )}
        <rect x="373" y={yCopper} width="40" height="22" rx="3" fill="#1B3B8C" />
        <text x="393" y="246" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Copper (Eddy Braked)</text>

        {/* Inductor Energy Gauge */}
        <rect x="560" y="54" width="44" height="162" rx="6" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="2" />
        <rect
          x="564"
          y={212 - Math.min(154, (energyJ / 16) * 154)}
          width="36"
          height={Math.min(154, Math.max(4, (energyJ / 16) * 154))}
          rx="4"
          fill="#1B3B8C"
        />
        <text x="582" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">U = 1/2 L I^2</text>
        <text x="582" y="236" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">{energyJ.toFixed(2)} J</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 15.3 (Sim 1): Rotating Coil AC Generator
// ---------------------------------------------------------------------------

export function AcGeneratorSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [freqHz, setFreqHz] = useState(1.2);
  const [bField, setBField] = useState(0.8);
  const { time, reset } = useSimClock(playing, speed, 1);

  const omega = 2 * Math.PI * freqHz;
  const theta = omega * time;
  const nTurns = 20;
  const area = 0.05;
  const fluxMax = nTurns * bField * area;
  const emfMax = fluxMax * omega;
  const curFlux = fluxMax * Math.cos(theta);
  const curEmf = emfMax * Math.sin(theta);

  const wave = (fn: (t: number) => number, color: string, dashed?: boolean) => {
    const pts = Array.from({ length: 64 }).map((_, i) => {
      const f = i / 63;
      const x = 350 + f * 372;
      const y = 136 - fn(f * Math.PI * 4) * 72;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    return (
      <polyline points={pts} fill="none" stroke={color} strokeWidth={dashed ? 1.8 : 2.8} strokeDasharray={dashed ? "5 4" : undefined} />
    );
  };

  const markerX = 350 + (((theta % (Math.PI * 4)) + Math.PI * 4) % (Math.PI * 4)) / (Math.PI * 4) * 372;

  return (
    <PhysicsSimulationCard
      code="15.3"
      title="Rotating Coil AC Generator"
      subtitle="Spin a coil inside a uniform magnetic field and sync live flux Phi(t) = NBA cos(omega t) against induced EMF E(t) = E0 sin(omega t)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFreqHz(1.2);
        setBField(0.8);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Rotation Frequency (f)" value={freqHz} min={0.4} max={3.0} step={0.2} unit="Hz" onChange={setFreqHz} />
          <SimSlider label="Magnetic Field (B)" value={bField} min={0.2} max={1.6} step={0.1} unit="T" onChange={setBField} />
        </div>
      }
      formulaReadout={`E0 = NBA omega = ${emfMax.toFixed(2)} V  |  E(t) = ${curEmf.toFixed(2)} V  |  Phi(t) = ${curFlux.toFixed(2)} Wb`}
      metrics={[
        { label: "Peak EMF (E0)", value: `${emfMax.toFixed(2)} V`, tone: "cobalt" },
        { label: "Instant EMF", value: `${curEmf.toFixed(2)} V`, tone: "green" },
        { label: "Instant Flux", value: `${curFlux.toFixed(2)} Wb`, tone: "slate" },
        { label: "Phase Lead", value: "90 deg (sin vs cos)", tone: "amber" },
      ]}
      explanation="Induced EMF depends on how FAST flux changes, not its value. When the coil lies parallel to the field, flux is zero yet changing fastest, producing peak positive or negative voltage."
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Poles */}
        <rect x="34" y="88" width="44" height="96" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <text x="56" y="142" textAnchor="middle" fontSize="18" fontWeight="700" fill="#B45309">N</text>
        <rect x="262" y="88" width="44" height="96" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="284" y="142" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1B3B8C">S</text>
        {/* Spinning Coil End-View */}
        <g transform={`translate(170 136) rotate(${(theta * 180) / Math.PI})`}>
          <line x1="-58" y1="0" x2="58" y2="0" stroke="#0F172A" strokeWidth="5.5" />
          <circle cx="-58" cy="0" r="7.5" fill="#B45309" />
          <circle cx="58" cy="0" r="7.5" fill="#1B3B8C" />
        </g>
        {/* Synchronized Graph */}
        <line x1="350" y1="136" x2="722" y2="136" stroke="#CBD5E1" strokeWidth="1.6" />
        <line x1="350" y1="48" x2="350" y2="224" stroke="#0F172A" strokeWidth="1.8" />
        {wave((t) => Math.cos(t), "#64748B", true)}
        {wave((t) => Math.sin(t), "#1B3B8C")}
        <circle cx={markerX} cy={136 - Math.sin(theta) * 72} r="5.5" fill="#15803D" />
        <circle cx={markerX} cy={136 - Math.cos(theta) * 72} r="4.5" fill="#64748B" />
        <text x="536" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Solid: EMF sin(wt)  |  Dashed: Flux cos(wt)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 15.3 (Sim 2): Step-Up / Step-Down Transformer & Grid Loss
// ---------------------------------------------------------------------------

export function TransformerGridSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [nPrimary, setNPrimary] = useState(100);
  const [nSecondary, setNSecondary] = useState(400);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const pSupply = 10000; // 10 kW plant
  const vP = 250;
  const rLine = 1.5; // Ohm cable resistance
  const vS = vP * (nSecondary / nPrimary);
  const iS = pSupply / vS;
  const pLoss = iS * iS * rLine;
  const effPct = Math.max(0, ((pSupply - pLoss) / pSupply) * 100);
  const hot = pLoss > 500;

  return (
    <PhysicsSimulationCard
      code="15.3"
      title="Step-Up / Step-Down Transformer & Grid Loss"
      subtitle="Adjust turns N_p and N_s for a 10 kW supply (V_p = 250 V, R_line = 1.5 Ohm) and watch cable I^2 R losses plummet at high voltage."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setNPrimary(100);
        setNSecondary(400);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Primary Turns (N_p)" value={nPrimary} min={50} max={500} step={25} unit="turns" onChange={setNPrimary} />
          <SimSlider label="Secondary Turns (N_s)" value={nSecondary} min={50} max={1000} step={25} unit="turns" onChange={setNSecondary} />
        </div>
      }
      formulaReadout={`V_s/V_p = N_s/N_p  ->  V_s = ${vS.toFixed(0)} V  |  I_s = ${iS.toFixed(1)} A  |  P_loss = I_s^2 R = ${pLoss.toFixed(0)} W`}
      metrics={[
        { label: "Secondary Voltage", value: `${vS.toFixed(0)} V`, tone: "cobalt" },
        { label: "Line Current (I_s)", value: `${iS.toFixed(1)} A`, tone: "slate" },
        { label: "Cable Heat Loss", value: `${pLoss.toFixed(0)} W`, tone: hot ? "amber" : "green" },
        { label: "Grid Efficiency", value: `${effPct.toFixed(1)}%`, tone: hot ? "amber" : "green" },
      ]}
      explanation="Ideal transformers keep power constant (V_p I_p = V_s I_s). Stepping voltage UP by 10x drops current by 10x and slashes resistive cable heating I^2 R by a dramatic factor of 100."
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Laminated Iron Core */}
        <path d="M 150 56 H 330 V 180 H 150 Z M 184 90 V 146 H 296 V 90 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" fillRule="evenodd" />
        {/* Primary winding indicator */}
        {Array.from({ length: Math.min(8, Math.max(3, Math.round(nPrimary / 70))) }).map((_, i, arr) => (
          <rect key={i} x="142" y={74 + (i / arr.length) * 86} width="50" height="7" rx="3" fill="#1B3B8C" />
        ))}
        {/* Secondary winding indicator */}
        {Array.from({ length: Math.min(10, Math.max(3, Math.round(nSecondary / 100))) }).map((_, i, arr) => (
          <rect key={i} x="288" y={68 + (i / arr.length) * 96} width="50" height="7" rx="3" fill="#15803D" />
        ))}
        {/* Transmission lines */}
        <line x1="338" y1="86" x2="646" y2="86" stroke={hot ? "#B45309" : "#15803D"} strokeWidth="4" />
        <line x1="338" y1="150" x2="646" y2="150" stroke={hot ? "#B45309" : "#15803D"} strokeWidth="4" />
        {[0, 0.33, 0.66].map((off) => (
          <circle key={off} cx={350 + ((time * (0.2 + iS * 0.015) + off) % 1) * 280} cy="86" r="4.5" fill="#FFFFFF" stroke={hot ? "#B45309" : "#15803D"} strokeWidth="1.5" />
        ))}
        <rect x="646" y="70" width="76" height="96" rx="8" fill="#FAF9F6" stroke="#0F172A" strokeWidth="2" />
        <text x="684" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Load</text>
        <text x="684" y="132" textAnchor="middle" fontSize="10" fill="#15803D">{vS.toFixed(0)} V</text>
        <text x="492" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill={hot ? "#B45309" : "#15803D"}>
          Cable loss: {pLoss.toFixed(0)} W ({effPct.toFixed(1)}% eff.)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 15.4: AC RMS Values & Series RLC Resonance Lab
// ---------------------------------------------------------------------------

export function RlcResonanceSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [freq, setFreq] = useState(80);
  const [lMh, setLMh] = useState(150);
  const [cUf, setCUf] = useState(25);
  const [rOhm, setROhm] = useState(30);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const fNow = playing ? 25 + 165 * (0.5 + 0.5 * Math.sin(time)) : freq;
  const L = lMh * 1e-3;
  const C = cUf * 1e-6;
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const xL = 2 * Math.PI * fNow * L;
  const xC = 1 / (2 * Math.PI * fNow * C);
  const Z = Math.sqrt(rOhm * rOhm + Math.pow(xL - xC, 2));
  const vRms = 12;
  const iRms = vRms / Z;
  const iMax = vRms / rOhm;
  const atRes = Math.abs(fNow - f0) < 4;

  const curvePts = Array.from({ length: 65 }).map((_, i) => {
    const ff = 20 + (i / 64) * 180;
    const xl = 2 * Math.PI * ff * L;
    const xc = 1 / (2 * Math.PI * ff * C);
    const z = Math.sqrt(rOhm * rOhm + Math.pow(xl - xc, 2));
    const ii = vRms / z;
    return `${(96 + ((ff - 20) / 180) * 580).toFixed(1)},${(220 - (ii / iMax) * 155).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="15.4"
      title="AC RMS Values & Series RLC Resonance Lab"
      subtitle="Sweep source frequency f until inductive reactance X_L cancels capacitive reactance X_C, driving current to its resonant peak."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setFreq(80);
        setLMh(150);
        setCUf(25);
        setROhm(30);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SimSlider label="Frequency (f)" value={fNow} min={20} max={200} step={1} unit="Hz" onChange={(v) => { setPlaying(false); setFreq(v); }} />
          <SimSlider label="Inductance (L)" value={lMh} min={50} max={400} step={10} unit="mH" onChange={setLMh} />
          <SimSlider label="Capacitance (C)" value={cUf} min={10} max={100} step={5} unit="uF" onChange={setCUf} />
          <SimSlider label="Resistance (R)" value={rOhm} min={10} max={100} step={5} unit="Ohm" onChange={setROhm} />
        </div>
      }
      formulaReadout={`f0 = 1/(2 pi sqrt(LC)) = ${f0.toFixed(1)} Hz  |  X_L = ${xL.toFixed(1)}, X_C = ${xC.toFixed(1)}  |  Z = ${Z.toFixed(1)} Ohm`}
      metrics={[
        { label: "Resonance f0", value: `${f0.toFixed(1)} Hz`, tone: "green" },
        { label: "Impedance (Z)", value: `${Z.toFixed(1)} Ohm`, tone: atRes ? "green" : "cobalt" },
        { label: "I_rms (12 V src)", value: `${(iRms * 1000).toFixed(0)} mA`, tone: "amber" },
        { label: "I_peak (sqrt(2) I)", value: `${(iRms * Math.SQRT2 * 1000).toFixed(0)} mA`, tone: "slate" },
      ]}
      explanation="At resonance f0, X_L = X_C so reactive opposition cancels completely and impedance hits its floor Z = R, producing maximum AC current (the principle behind radio tuning circuits)."
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="96" y1="220" x2="684" y2="220" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="96" y1="54" x2="96" y2="220" stroke="#0F172A" strokeWidth="1.8" />
        {f0 >= 20 && f0 <= 200 && (
          <line x1={96 + ((f0 - 20) / 180) * 580} y1="62" x2={96 + ((f0 - 20) / 180) * 580} y2="220" stroke="#15803D" strokeDasharray="5 4" strokeWidth="1.6" />
        )}
        <polyline points={curvePts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <circle
          cx={96 + ((fNow - 20) / 180) * 580}
          cy={220 - (iRms / iMax) * 155}
          r="7"
          fill={atRes ? "#15803D" : "#B45309"}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <text x="682" y="240" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">Frequency (Hz)</text>
        <text x="96" y="42" fontSize="10.5" fontWeight="700" fill="#1B3B8C">I_rms(f) peaking at f0 = {f0.toFixed(1)} Hz</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 16.1: Snell's Law, Total Internal Reflection & Optical Fiber
// ---------------------------------------------------------------------------

export function SnellTirFiberSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"snell" | "fiber">("snell");
  const [theta1Deg, setTheta1Deg] = useState(35);
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const th1 = mode === "snell" && playing ? 10 + 70 * (0.5 + 0.5 * Math.sin(time)) : theta1Deg;
  const r1 = (th1 * Math.PI) / 180;
  const sinT2 = (n1 / n2) * Math.sin(r1);
  const isTir = sinT2 > 1;
  const th2Deg = isTir ? th1 : (Math.asin(sinT2) * 180) / Math.PI;
  const r2 = (th2Deg * Math.PI) / 180;
  const critDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  const fiberGuided = n1 > n2 && th1 >= (critDeg ?? 90);
  const fiberPts: [number, number][] = [
    [80, 128],
    [190, 92],
    [310, 164],
    [430, 92],
    [550, 164],
    [670, 92],
  ];
  const segCount = fiberPts.length - 1;
  const fProgress = (time * 0.42) % 1;
  const segScaled = fProgress * segCount;
  const segIdx = Math.min(segCount - 1, Math.floor(segScaled));
  const segFrac = segScaled - segIdx;
  const pulseX = fiberPts[segIdx][0] + (fiberPts[segIdx + 1][0] - fiberPts[segIdx][0]) * segFrac;
  const pulseY = fiberPts[segIdx][1] + (fiberPts[segIdx + 1][1] - fiberPts[segIdx][1]) * segFrac;

  return (
    <PhysicsSimulationCard
      code="16.1"
      title="Snell's Law, Total Internal Reflection & Optical Fiber"
      subtitle="Cross the critical angle theta_c to trigger Total Internal Reflection, or test guided light bouncing inside a glass optical fiber."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("snell");
        setTheta1Deg(35);
        setN1(1.5);
        setN2(1.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "snell"} onClick={() => setMode("snell")}>Interface Refraction &amp; TIR</SimModeButton>
            <SimModeButton active={mode === "fiber"} onClick={() => { setN2(1.38); setTheta1Deg(70); setMode("fiber"); }}>Optical Fiber Bounce</SimModeButton>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <SimSlider label="Incidence Angle (theta_1)" value={th1} min={5} max={85} step={1} unit="deg" onChange={(v) => { setPlaying(false); setTheta1Deg(v); }} />
            <SimSlider label="Medium 1 Index (n1)" value={n1} min={1.2} max={2.4} step={0.02} unit="" onChange={setN1} />
            <SimSlider label="Medium 2 Index (n2)" value={n2} min={1.0} max={1.6} step={0.02} unit="" onChange={setN2} />
          </div>
        </div>
      }
      formulaReadout={`n1 sin(theta_1) = n2 sin(theta_2)  |  ${critDeg !== null ? `theta_c = ${critDeg.toFixed(1)} deg` : "No TIR (n1 <= n2)"}  |  ${isTir ? "TOTAL INTERNAL REFLECTION" : `theta_2 = ${th2Deg.toFixed(1)} deg`}`}
      metrics={[
        { label: "Status", value: isTir ? "TIR Active" : "Refracting", tone: isTir ? "green" : "cobalt" },
        { label: "Critical Angle", value: critDeg !== null ? `${critDeg.toFixed(1)} deg` : "None", tone: "amber" },
        { label: "Incidence / Out", value: `${th1.toFixed(1)} / ${th2Deg.toFixed(1)} deg`, tone: "slate" },
        { label: "Core Guided", value: fiberGuided ? "Yes (Lossless)" : "No (Leaking)", tone: fiberGuided ? "green" : "amber" },
      ]}
      explanation="Light traveling from a denser medium (n1 > n2) bends away from the normal. Once incidence reaches critical angle arcsin(n2/n1), 100% reflects back inside—trapping data pulses inside optical fibers across oceans."
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "snell" ? (
          <>
            <rect x="40" y="16" width="680" height="112" fill="#FAF9F6" />
            <rect x="40" y="128" width="680" height="112" fill="#EFF4FC" />
            <line x1="40" y1="128" x2="720" y2="128" stroke="#0F172A" strokeWidth="2.2" />
            <line x1="380" y1="20" x2="380" y2="236" stroke="#94A3B8" strokeDasharray="5 4" strokeWidth="1.5" />
            {/* Incident ray from bottom-left (medium 1) */}
            <line x1={380 - 110 * Math.sin(r1)} y1={128 + 110 * Math.cos(r1)} x2="380" y2="128" stroke="#1B3B8C" strokeWidth="3.2" />
            {/* Reflected ray */}
            <line x1="380" y1="128" x2={380 + 110 * Math.sin(r1)} y2={128 + 110 * Math.cos(r1)} stroke={isTir ? "#15803D" : "#94A3B8"} strokeWidth={isTir ? 3.4 : 1.6} />
            {/* Refracted ray when not TIR */}
            {!isTir && (
              <line x1="380" y1="128" x2={380 + 110 * Math.sin(r2)} y2={128 - 110 * Math.cos(r2)} stroke="#B45309" strokeWidth="3" />
            )}
            <text x="64" y="44" fontSize="11" fontWeight="700" fill="#475569">Medium 2 (n2 = {n2.toFixed(2)})</text>
            <text x="64" y="220" fontSize="11" fontWeight="700" fill="#1B3B8C">Medium 1 (n1 = {n1.toFixed(2)})</text>
          </>
        ) : (
          <>
            {/* Cladding */}
            <rect x="80" y="64" width="600" height="128" rx="8" fill="#E2E8F0" />
            {/* Core */}
            <rect x="80" y="92" width="600" height="72" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
            {/* Bouncing Zig-Zag Ray */}
            <polyline
              points={fiberGuided ? "80,128 190,92 310,164 430,92 550,164 670,92" : "80,128 190,92 260,64"}
              fill="none"
              stroke={fiberGuided ? "#15803D" : "#B45309"}
              strokeWidth="3.2"
            />
            {fiberGuided && (
              <circle cx={pulseX} cy={pulseY} r="6" fill="#15803D" />
            )}
            <text x="380" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill={fiberGuided ? "#15803D" : "#B45309"}>
              {fiberGuided ? "Guided Total Internal Reflection inside Core!" : "Angle below critical angle - ray escapes into cladding"}
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 16.2: Prism Minimum Deviation & White-Light Dispersion
// ---------------------------------------------------------------------------

export function PrismDispersionSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [whiteLight, setWhiteLight] = useState(false);
  const [incDeg, setIncDeg] = useState(48);
  const [nGlass, setNGlass] = useState(1.52);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const apexDeg = 60;
  const i1 = playing ? 34 + 34 * (0.5 + 0.5 * Math.sin(time)) : incDeg;
  const trace = (nVal: number) => {
    const sinR1 = Math.sin((i1 * Math.PI) / 180) / nVal;
    if (Math.abs(sinR1) > 1) return null;
    const r1 = (Math.asin(sinR1) * 180) / Math.PI;
    const r2 = apexDeg - r1;
    const sinI2 = nVal * Math.sin((r2 * Math.PI) / 180);
    if (sinI2 > 1) return { r1, r2, i2: null, dev: null };
    const i2 = (Math.asin(sinI2) * 180) / Math.PI;
    return { r1, r2, i2, dev: i1 + i2 - apexDeg };
  };

  const mono = trace(nGlass);
  const deltaMin = 2 * (Math.asin(Math.min(1, nGlass * Math.sin((apexDeg * Math.PI) / 360))) * 180) / Math.PI - apexDeg;
  const spectrum = [
    { name: "R", n: nGlass - 0.025, color: "#DC2626" },
    { name: "O", n: nGlass - 0.012, color: "#EA580C" },
    { name: "Y", n: nGlass, color: "#CA8A04" },
    { name: "G", n: nGlass + 0.014, color: "#15803D" },
    { name: "B", n: nGlass + 0.028, color: "#2563EB" },
    { name: "V", n: nGlass + 0.042, color: "#7C3AED" },
  ];

  return (
    <PhysicsSimulationCard
      code="16.2"
      title="Prism Minimum Deviation & White-Light Dispersion"
      subtitle="Tune incidence angle i1 through a 60 deg glass prism to reach minimum deviation delta_m, or split white light into its full spectrum."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setWhiteLight(false);
        setIncDeg(48);
        setNGlass(1.52);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={!whiteLight} onClick={() => setWhiteLight(false)}>Single Ray</SimModeButton>
            <SimModeButton active={whiteLight} onClick={() => setWhiteLight(true)}>White Light</SimModeButton>
          </div>
          <SimSlider label="Incidence Angle (i1)" value={i1} min={28} max={76} step={1} unit="deg" onChange={(v) => { setPlaying(false); setIncDeg(v); }} />
          <SimSlider label="Glass Index (n)" value={nGlass} min={1.4} max={1.72} step={0.01} unit="" onChange={setNGlass} />
        </div>
      }
      formulaReadout={`delta = i1 + i2 - A = ${mono?.dev != null ? `${mono.dev.toFixed(1)} deg` : "TIR inside"}  |  delta_min (symmetric) = ${deltaMin.toFixed(1)} deg`}
      metrics={[
        { label: "Deviation (delta)", value: mono?.dev != null ? `${mono.dev.toFixed(1)} deg` : "TIR", tone: "cobalt" },
        { label: "Min Deviation", value: `${deltaMin.toFixed(1)} deg`, tone: "green" },
        { label: "Internal r1 / r2", value: mono ? `${mono.r1.toFixed(1)} / ${mono.r2.toFixed(1)} deg` : "-", tone: "slate" },
        { label: "Symmetry Check", value: mono && Math.abs(mono.r1 - mono.r2) < 1.5 ? "At Minimum!" : "Asymmetric", tone: mono && Math.abs(mono.r1 - mono.r2) < 1.5 ? "green" : "amber" },
      ]}
      explanation="Deviation hits its minimum precisely when the ray passes symmetrically through the prism (r1 = r2 = A/2). Because glass bends shorter violet wavelengths slightly more than red, white light fans into a spectrum."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Equilateral prism */}
        <polygon points="380,38 265,232 495,232" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        {/* Incoming ray */}
        <line x1="120" y1={146 + (i1 - 45) * 1.4} x2="322" y2="136" stroke={whiteLight ? "#475569" : "#1B3B8C"} strokeWidth="3.2" />
        {!whiteLight ? (
          mono && mono.dev !== null ? (
            <>
              <line x1="322" y1="136" x2="438" y2={136 + (mono.r1 - 18) * 1.8} stroke="#1B3B8C" strokeWidth="2.8" />
              <line
                x1="438"
                y1={136 + (mono.r1 - 18) * 1.8}
                x2="650"
                y2={136 + (mono.r1 - 18) * 1.8 + Math.tan(((mono.dev - 10) * Math.PI) / 180) * 165}
                stroke="#15803D"
                strokeWidth="3"
              />
            </>
          ) : (
            <text x="380" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">Internal TIR at 2nd face</text>
          )
        ) : (
          spectrum.map((ray, idx) => {
            const tr = trace(ray.n);
            const yExit = 136 + idx * 6.5 - 10;
            const yEnd = yExit + (tr?.dev ?? 42) * 1.85 - 24;
            return (
              <g key={ray.name}>
                <line x1="322" y1="136" x2={438 + idx * 2} y2={yExit} stroke={ray.color} strokeWidth="2.2" />
                <line x1={438 + idx * 2} y1={yExit} x2="660" y2={yEnd} stroke={ray.color} strokeWidth="2.4" />
              </g>
            );
          })
        )}
        <text x="380" y="250" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Apex A = 60 deg | n = {nGlass.toFixed(2)}</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 16.3: Thin Convex & Concave Lens Interactive Ray Tracer
// ---------------------------------------------------------------------------

export function ThinLensRaySim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [lensType, setLensType] = useState<"convex" | "concave">("convex");
  const [uCm, setUCm] = useState(40);
  const [fMag, setFMag] = useState(20);
  const { time, reset } = useSimClock(playing, speed, 0.75);

  const u = playing ? 16 + 44 * (0.5 + 0.5 * Math.sin(time)) : uCm;
  const f = lensType === "convex" ? fMag : -fMag;
  const atFocus = Math.abs(u - f) < 1.2;
  const v = atFocus ? 9999 : (u * f) / (u - f);
  const mag = atFocus ? 0 : -v / u;

  const scale = 4.2;
  const ox = 380;
  const oy = 136;
  const objH = 42;
  const objX = ox - u * scale;
  const imgX = ox + Math.max(-320, Math.min(320, v * scale));
  const imgH = atFocus ? 0 : Math.max(-92, Math.min(92, mag * objH));
  const isReal = v > 0 && !atFocus;

  return (
    <PhysicsSimulationCard
      code="16.3"
      title="Thin Convex & Concave Lens Interactive Ray Tracer"
      subtitle="Drag object distance u and focal length f to trace all three principal rays and inspect real vs. virtual image formation."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setLensType("convex");
        setUCm(40);
        setFMag(20);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={lensType === "convex"} onClick={() => setLensType("convex")}>Convex (+f)</SimModeButton>
            <SimModeButton active={lensType === "concave"} onClick={() => setLensType("concave")}>Concave (-f)</SimModeButton>
          </div>
          <SimSlider label="Object Distance (u)" value={u} min={10} max={75} step={1} unit="cm" onChange={(val) => { setPlaying(false); setUCm(val); }} />
          <SimSlider label="Focal Length |f|" value={fMag} min={10} max={28} step={1} unit="cm" onChange={setFMag} />
        </div>
      }
      formulaReadout={`1/u + 1/v = 1/f  ->  v = ${atFocus ? "infinity" : `${v.toFixed(1)} cm`}  |  m = -v/u = ${atFocus ? "-" : mag.toFixed(2)}x`}
      metrics={[
        { label: "Image Distance (v)", value: atFocus ? "Infinity" : `${v.toFixed(1)} cm`, tone: "cobalt" },
        { label: "Magnification (m)", value: atFocus ? "-" : `${Math.abs(mag).toFixed(2)}x`, tone: "amber" },
        { label: "Image Type", value: atFocus ? "Parallel Rays" : isReal ? "Real & Inverted" : "Virtual & Erect", tone: isReal ? "green" : "amber" },
        { label: "Lens Focus (f)", value: `${f > 0 ? "+" : ""}${f} cm`, tone: "slate" },
      ]}
      explanation="Every thin lens obeys 1/u + 1/v = 1/f. When an object sits outside a convex lens focal point, rays genuinely converge to form a real inverted image. Inside f (or for any concave lens), rays diverge and trace backward to a virtual upright image."
    >
      <svg viewBox="0 0 760 272" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Optical Axis */}
        <line x1="20" y1={oy} x2="740" y2={oy} stroke="#94A3B8" strokeWidth="1.5" />
        {/* Thin Lens */}
        <line x1={ox} y1="24" x2={ox} y2="248" stroke="#1B3B8C" strokeWidth="3.2" />
        <text x={ox} y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">{lensType === "convex" ? "Convex" : "Concave"}</text>
        {/* Focal Points */}
        <circle cx={ox - fMag * scale} cy={oy} r="4" fill="#B45309" />
        <text x={ox - fMag * scale} y={oy + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">F</text>
        <circle cx={ox + fMag * scale} cy={oy} r="4" fill="#B45309" />
        <text x={ox + fMag * scale} y={oy + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">F&apos;</text>
        {/* Object Arrow */}
        <line x1={objX} y1={oy} x2={objX} y2={oy - objH} stroke="#0F172A" strokeWidth="4" />
        <polygon points={`${objX},${oy - objH - 8} ${objX - 6},${oy - objH + 2} ${objX + 6},${oy - objH + 2}`} fill="#0F172A" />
        {/* Ray 1: Parallel -> through F' (or appears from virtual F) */}
        <line x1={objX} y1={oy - objH} x2={ox} y2={oy - objH} stroke="#15803D" strokeWidth="2" />
        {lensType === "convex" ? (
          <line x1={ox} y1={oy - objH} x2={ox + 260} y2={oy - objH + (objH / (fMag * scale)) * 260} stroke="#15803D" strokeWidth="2" />
        ) : (
          <>
            <line x1={ox} y1={oy - objH} x2={ox + 260} y2={oy - objH - (objH / (fMag * scale)) * 260} stroke="#15803D" strokeWidth="2" />
            <line x1={ox} y1={oy - objH} x2={ox - fMag * scale} y2={oy} stroke="#15803D" strokeDasharray="4 3" strokeWidth="1.6" />
          </>
        )}
        {/* Ray 2: Through Optical Center */}
        <line x1={objX} y1={oy - objH} x2={ox + 260} y2={oy - objH + ((objH / (u * scale)) * (u * scale + 260))} stroke="#1B3B8C" strokeWidth="2" />
        {/* Ray 3: Through front Focus F (convex) or aimed at far Focus F' (concave) -> emerges parallel */}
        {lensType === "convex" ? (
          Math.abs(u - fMag) > 1.5 && (
            <>
              <line
                x1={objX}
                y1={oy - objH}
                x2={ox}
                y2={oy - objH + (objH * (u * scale)) / ((u - fMag) * scale)}
                stroke="#B45309"
                strokeWidth="1.9"
              />
              <line
                x1={ox}
                y1={oy - objH + (objH * (u * scale)) / ((u - fMag) * scale)}
                x2={ox + 260}
                y2={oy - objH + (objH * (u * scale)) / ((u - fMag) * scale)}
                stroke="#B45309"
                strokeWidth="1.9"
              />
            </>
          )
        ) : (
          <>
            <line
              x1={objX}
              y1={oy - objH}
              x2={ox}
              y2={oy - objH + (objH * (u * scale)) / ((u + fMag) * scale)}
              stroke="#B45309"
              strokeWidth="1.9"
            />
            <line
              x1={ox}
              y1={oy - objH + (objH * (u * scale)) / ((u + fMag) * scale)}
              x2={ox + fMag * scale}
              y2={oy}
              stroke="#B45309"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1={ox}
              y1={oy - objH + (objH * (u * scale)) / ((u + fMag) * scale)}
              x2={ox + 260}
              y2={oy - objH + (objH * (u * scale)) / ((u + fMag) * scale)}
              stroke="#B45309"
              strokeWidth="1.9"
            />
          </>
        )}
        {/* Image Arrow */}
        {!atFocus && (
          <>
            <line
              x1={imgX}
              y1={oy}
              x2={imgX}
              y2={oy - imgH}
              stroke={isReal ? "#15803D" : "#B45309"}
              strokeWidth="3.8"
              strokeDasharray={isReal ? undefined : "5 3"}
            />
            <text x={imgX} y={imgH > 0 ? oy - imgH - 8 : oy - imgH + 14} textAnchor="middle" fontSize="10" fontWeight="700" fill={isReal ? "#15803D" : "#B45309"}>
              {isReal ? "Real" : "Virtual"}
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 16.4 (Sim 1): Compound Microscope Two-Lens Ray Path
// ---------------------------------------------------------------------------

export function CompoundMicroscopeSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [fo, setFo] = useState(2.2);
  const [fe, setFe] = useState(5.0);
  const [uRatio, setURatio] = useState(1.25); // uo = uRatio * fo
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const ratio = playing ? 1.15 + 0.45 * (0.5 + 0.5 * Math.sin(time)) : uRatio;
  const uo = fo * ratio;
  const vo = (uo * fo) / (uo - fo);
  const mo = vo / uo;
  const D = 25;
  const me = 1 + D / fe;
  const mTotal = mo * me;

  return (
    <PhysicsSimulationCard
      code="16.4"
      title="Compound Microscope Two-Lens Ray Path"
      subtitle="See how a short-focus objective forms a magnified real intermediate image that the eyepiece enlarges into a huge virtual image."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setFo(2.2);
        setFe(5.0);
        setURatio(1.25);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Objective f_o" value={fo} min={1.5} max={4.0} step={0.1} unit="cm" onChange={setFo} />
          <SimSlider label="Eyepiece f_e" value={fe} min={3.0} max={8.0} step={0.2} unit="cm" onChange={setFe} />
          <SimSlider label="Specimen Ratio (u_o / f_o)" value={ratio} min={1.1} max={1.8} step={0.05} unit="x" onChange={(v) => { setPlaying(false); setURatio(v); }} />
        </div>
      }
      formulaReadout={`M = M_o x M_e = (v_o/u_o) x (1 + D/f_e) = ${mo.toFixed(1)} x ${me.toFixed(1)} = ${mTotal.toFixed(1)}x`}
      metrics={[
        { label: "Objective M_o", value: `${mo.toFixed(1)}x`, tone: "cobalt" },
        { label: "Eyepiece M_e", value: `${me.toFixed(1)}x`, tone: "green" },
        { label: "Total Magnification", value: `${mTotal.toFixed(1)}x`, tone: "amber" },
        { label: "Interm. v_o", value: `${vo.toFixed(1)} cm`, tone: "slate" },
      ]}
      explanation="Placing the tiny specimen just beyond the objective focal point f_o throws a strongly magnified inverted real image inside the focal length of the eyepiece, which then acts as a magnifying glass."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="20" y1="126" x2="740" y2="126" stroke="#94A3B8" strokeWidth="1.4" />
        {/* Specimen */}
        <line x1="126" y1="126" x2="126" y2="104" stroke="#0F172A" strokeWidth="3.5" />
        <text x="126" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Object</text>
        {/* Objective lens */}
        <line x1="196" y1="44" x2="196" y2="208" stroke="#1B3B8C" strokeWidth="3.2" />
        <text x="196" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Objective</text>
        {/* Intermediate real image */}
        <line x1="430" y1="126" x2="430" y2={126 + Math.min(72, mo * 13)} stroke="#15803D" strokeWidth="3.4" />
        <text x="430" y={142 + Math.min(72, mo * 13)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Real I1 ({mo.toFixed(1)}x)</text>
        {/* Eyepiece lens */}
        <line x1="510" y1="36" x2="510" y2="216" stroke="#B45309" strokeWidth="3.2" />
        <text x="510" y="26" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Eyepiece</text>
        {/* Rays through objective */}
        <line x1="126" y1="104" x2="196" y2="104" stroke="#1B3B8C" strokeWidth="1.8" />
        <line x1="196" y1="104" x2="430" y2={126 + Math.min(72, mo * 13)} stroke="#1B3B8C" strokeWidth="1.8" />
        <line x1="126" y1="104" x2="430" y2={126 + Math.min(72, mo * 13)} stroke="#15803D" strokeWidth="1.6" />
        {/* Rays diverging after eyepiece into eye */}
        <line x1="430" y1={126 + Math.min(72, mo * 13)} x2="640" y2={126 + Math.min(92, mo * 18)} stroke="#B45309" strokeWidth="1.8" />
        <line x1="510" y1="126" x2="640" y2={126 + Math.min(92, mo * 18)} stroke="#B45309" strokeDasharray="4 3" strokeWidth="1.6" />
        {/* Final virtual callout */}
        <text x="645" y="114" fontSize="11" fontWeight="700" fill="#B45309">Virtual Final</text>
        <text x="645" y="130" fontSize="11" fontWeight="700" fill="#B45309">M = {mTotal.toFixed(1)}x</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 16.4 (Sim 2): Astronomical Telescope Angular Magnification
// ---------------------------------------------------------------------------

export function TelescopeSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [foCm, setFoCm] = useState(80);
  const [feCm, setFeCm] = useState(10);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const mag = foCm / feCm;
  const tubeLen = foCm + feCm;
  const pulse = (time * 180) % 520;
  const eyeX = 160 + (tubeLen / 140) * 440;
  const focusX = 160 + (foCm / 140) * 440;

  return (
    <PhysicsSimulationCard
      code="16.4"
      title="Astronomical Telescope Angular Magnification"
      subtitle="Parallel starlight enters a long-focus objective, meets at shared focal plane F_o = F_e, and exits magnified by M = f_o / f_e."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFoCm(80);
        setFeCm(10);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Objective Focal Length (f_o)" value={foCm} min={40} max={120} step={5} unit="cm" onChange={setFoCm} />
          <SimSlider label="Eyepiece Focal Length (f_e)" value={feCm} min={4} max={20} step={1} unit="cm" onChange={setFeCm} />
        </div>
      }
      formulaReadout={`M = f_o / f_e = ${mag.toFixed(1)}x  |  Normal Tube Length L = f_o + f_e = ${tubeLen.toFixed(0)} cm`}
      metrics={[
        { label: "Angular Mag (M)", value: `${mag.toFixed(1)}x`, tone: "green" },
        { label: "Tube Length (L)", value: `${tubeLen.toFixed(0)} cm`, tone: "cobalt" },
        { label: "Objective f_o", value: `${foCm} cm`, tone: "slate" },
        { label: "Eyepiece f_e", value: `${feCm} cm`, tone: "amber" },
      ]}
      explanation="A refracting telescope magnifies angular separation, not physical distance. Longer objective focal length f_o and shorter eyepiece focal length f_e both increase angular magnification M = f_o / f_e."
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="20" y1="118" x2="740" y2="118" stroke="#94A3B8" strokeWidth="1.4" />
        {/* Objective */}
        <line x1="160" y1="36" x2="160" y2="200" stroke="#1B3B8C" strokeWidth="4" />
        <text x="160" y="24" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Objective (f_o={foCm})</text>
        {/* Eyepiece */}
        <line x1={eyeX} y1="68" x2={eyeX} y2="168" stroke="#B45309" strokeWidth="3.2" />
        <text x={eyeX} y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Eyepiece</text>
        {/* Shared focal plane */}
        <line x1={focusX} y1="90" x2={focusX} y2="146" stroke="#15803D" strokeDasharray="4 3" strokeWidth="1.6" />
        <text x={focusX} y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">F_o = F_e</text>
        {/* Parallel starlight rays */}
        <line x1="30" y1="68" x2="160" y2="68" stroke="#1B3B8C" strokeWidth="2.2" />
        <line x1="30" y1="168" x2="160" y2="168" stroke="#1B3B8C" strokeWidth="2.2" />
        <line x1="160" y1="68" x2={focusX} y2="118" stroke="#1B3B8C" strokeWidth="2" />
        <line x1="160" y1="168" x2={focusX} y2="118" stroke="#1B3B8C" strokeWidth="2" />
        <line x1={focusX} y1="118" x2={eyeX} y2="86" stroke="#15803D" strokeWidth="2" />
        <line x1={focusX} y1="118" x2={eyeX} y2="150" stroke="#15803D" strokeWidth="2" />
        {/* Parallel exiting beams */}
        <line x1={eyeX} y1="86" x2="725" y2="86" stroke="#B45309" strokeWidth="2.2" />
        <line x1={eyeX} y1="150" x2="725" y2="150" stroke="#B45309" strokeWidth="2.2" />
        {/* Moving wavefront pulse */}
        <circle cx={40 + pulse} cy="118" r="5" fill="#15803D" />
        <text x="380" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          L = f_o + f_e = {tubeLen} cm  |  Angular Magnification M = {mag.toFixed(1)}x
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}
