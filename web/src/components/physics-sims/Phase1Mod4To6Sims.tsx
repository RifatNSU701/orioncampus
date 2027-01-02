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
const G_UNIV = 6.674e-11;
const M_EARTH = 5.972e24;
const R_EARTH_KM = 6371;

// ---------------------------------------------------------------------------
// 4.1: Newton's Laws & Impulse-Momentum Cushion Lab
// ---------------------------------------------------------------------------

export function ImpulseCushionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [deltaTMs, setDeltaTMs] = useState(120);
  const [massKg, setMassKg] = useState(60);
  const [impactV, setImpactV] = useState(14);
  const { time, reset } = useSimClock(playing, speed, 1);

  const deltaT = deltaTMs / 1000;
  const impulse = massKg * impactV;
  const avgForce = impulse / deltaT;
  const peakForce = avgForce * 2; // triangular pulse area = 0.5 * F_peak * dt = J

  const rigidDt = 0.02;
  const rigidPeak = (impulse / rigidDt) * 2;

  const cycle = time % 2.4;
  const frac = Math.min(1, cycle / 1.8);
  const cartX = 76 + frac * Math.min(200, 145 + deltaTMs * 0.22);

  // Build Force-Time curves on right side (x: 410..720, y base: 230)
  const plotX0 = 415;
  const plotW = 300;
  const baseY = 232;
  const maxDtChart = 0.24;
  const maxFChart = Math.max(peakForce * 1.15, rigidPeak * 0.42, 40000);

  const xAt = (tSec: number) => plotX0 + Math.min(1, tSec / maxDtChart) * plotW;
  const yAt = (force: number) =>
    baseY - Math.min(1, force / maxFChart) * 168;

  const curvePts = `M ${plotX0} ${baseY} L ${xAt(deltaT * 0.5)} ${yAt(peakForce)} L ${xAt(deltaT)} ${baseY} Z`;
  const rigidPts = `M ${plotX0} ${baseY} L ${xAt(rigidDt * 0.5)} ${yAt(rigidPeak)} L ${xAt(rigidDt)} ${baseY}`;

  return (
    <PhysicsSimulationCard
      code="4.1"
      title="Newton's Laws & Impulse-Momentum Cushion Lab"
      subtitle="Increase collision time with padding or an airbag and watch the peak force plunge while the impulse area stays constant."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setDeltaTMs(120);
        setMassKg(60);
        setImpactV(14);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Collision Time (dt)" value={deltaTMs} min={20} max={220} step={5} unit="ms" onChange={setDeltaTMs} />
          <SimSlider label="Passenger Mass (m)" value={massKg} min={30} max={100} step={2} unit="kg" onChange={setMassKg} />
          <SimSlider label="Impact Speed (v)" value={impactV} min={6} max={25} step={1} unit="m/s" onChange={setImpactV} />
        </div>
      }
      formulaReadout={`J = m dv = ${impulse.toFixed(0)} N s  |  F_avg = J / dt = ${(avgForce / 1000).toFixed(2)} kN  |  F_peak = ${(peakForce / 1000).toFixed(2)} kN`}
      metrics={[
        { label: "Constant Impulse (J)", value: `${impulse.toFixed(0)} N s`, tone: "cobalt" },
        { label: "Average Force", value: `${(avgForce / 1000).toFixed(2)} kN`, tone: deltaTMs > 100 ? "green" : "amber" },
        { label: "Peak Force (Triangular)", value: `${(peakForce / 1000).toFixed(2)} kN`, tone: deltaTMs > 100 ? "green" : "amber" },
        { label: "vs. 20 ms Rigid Stop", value: `${(rigidDt / deltaT * 100).toFixed(0)}% of peak`, tone: "slate" },
      ]}
      explanation="Stopping the same mass from the same speed demands a fixed impulse J = delta p. Stretching the stopping duration delta t spreads that momentum change over more time, dramatically lowering the peak force acting on the passenger."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="365" y1="22" x2="365" y2="264" stroke="#E2E8F0" />

        {/* Left: Crash cushion animation */}
        <text x="184" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Impact Barrier &amp; Crumple Cushion
        </text>
        <line x1="36" y1="205" x2="338" y2="205" stroke="#0F172A" strokeWidth="2.4" />
        {/* Rigid wall */}
        <rect x="310" y="96" width="20" height="109" fill="#334155" />
        {/* Cushion thickness scales with deltaTMs */}
        <rect
          x={310 - Math.max(8, (deltaTMs / 220) * 68)}
          y="124"
          width={Math.max(8, (deltaTMs / 220) * 68)}
          height="68"
          rx="4"
          fill={deltaTMs > 100 ? "#DCFCE7" : "#FEF3C7"}
          stroke={deltaTMs > 100 ? "#15803D" : "#B45309"}
          strokeWidth="2"
        />
        {/* Moving sled */}
        <g transform={`translate(${Math.min(cartX, 260)}, 144)`}>
          <rect x="-42" y="-12" width="56" height="40" rx="5" fill="#1B3B8C" />
          <circle cx="-28" cy="34" r="6" fill="#0F172A" />
          <circle cx="0" cy="34" r="6" fill="#0F172A" />
          <text x="-14" y="13" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            {massKg}kg
          </text>
        </g>
        <text x="184" y="242" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          Cushion duration: {deltaTMs} ms ({(deltaTMs / 20).toFixed(1)}x longer than rigid)
        </text>

        {/* Right: Force-Time Curve */}
        <text x="565" y="28" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Force-Time Pulse (Shaded Area = Constant Impulse J)
        </text>
        <line x1={plotX0} y1={baseY} x2={plotX0 + plotW} y2={baseY} stroke="#0F172A" strokeWidth="1.8" />
        <line x1={plotX0} y1="54" x2={plotX0} y2={baseY} stroke="#0F172A" strokeWidth="1.8" />
        <path d={curvePts} fill="#DBEAFE" stroke="#1B3B8C" strokeWidth="2.4" />
        <path d={rigidPts} fill="none" stroke="#B45309" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x={plotX0 + plotW} y={baseY + 18} textAnchor="end" fontSize="10" fill="#475569">
          Time (0 to 240 ms)
        </text>
        <text x={plotX0 + 8} y="66" fontSize="10" fontWeight="700" fill="#B45309">
          Dashed: 20 ms rigid impact
        </text>
        <text x={plotX0 + 8} y="82" fontSize="10" fontWeight="700" fill="#1B3B8C">
          Shaded: {deltaTMs} ms padded (J = {impulse.toFixed(0)} N s)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 4.2 (Sim 1): 1D Elastic vs. Inelastic Collision Track
// ---------------------------------------------------------------------------

export function CollisionTrackSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [m1, setM1] = useState(2.0);
  const [m2, setM2] = useState(3.0);
  const [u1, setU1] = useState(4.0);
  const [u2, setU2] = useState(-1.0);
  const [restitution, setRestitution] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 1);

  // Post-collision velocities from momentum conservation + coefficient of restitution e
  const v1 = (m1 * u1 + m2 * u2 - m2 * restitution * (u1 - u2)) / (m1 + m2);
  const v2 = (m1 * u1 + m2 * u2 + m1 * restitution * (u1 - u2)) / (m1 + m2);

  const pBefore = m1 * u1 + m2 * u2;
  const pAfter = m1 * v1 + m2 * v2;
  const keBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const keAfter = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;

  const tCycle = 4.0;
  const tImpact = 2.0;
  const tCur = time % tCycle;
  const hitX = 380;
  const pxScale = 34;

  const x1 = tCur < tImpact
    ? hitX - 24 - u1 * (tImpact - tCur) * pxScale
    : hitX - 24 + v1 * (tCur - tImpact) * pxScale;
  const x2 = tCur < tImpact
    ? hitX + 24 - u2 * (tImpact - tCur) * pxScale
    : hitX + 24 + v2 * (tCur - tImpact) * pxScale;

  const safeX1 = Math.max(46, Math.min(714, x1));
  const safeX2 = Math.max(46, Math.min(714, x2));
  const after = tCur >= tImpact;

  return (
    <PhysicsSimulationCard
      code="4.2"
      title="1D Elastic vs. Inelastic Collision Track"
      subtitle="Adjust cart masses, initial velocities, and restitution e to verify linear momentum conservation while tracking kinetic energy loss."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setM1(2.0);
        setM2(3.0);
        setU1(4.0);
        setU2(-1.0);
        setRestitution(1.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-5">
          <SimSlider label="Mass m1" value={m1} min={1} max={6} step={0.5} unit="kg" onChange={setM1} />
          <SimSlider label="Mass m2" value={m2} min={1} max={6} step={0.5} unit="kg" onChange={setM2} />
          <SimSlider label="Initial u1" value={u1} min={1} max={6} step={0.5} unit="m/s" onChange={setU1} />
          <SimSlider label="Initial u2" value={u2} min={-4} max={1} step={0.5} unit="m/s" onChange={setU2} />
          <SimSlider label="Restitution e" value={restitution} min={0} max={1} step={0.05} unit="" decimals={2} onChange={setRestitution} />
        </div>
      }
      formulaReadout={`p_total: ${pBefore.toFixed(2)} -> ${pAfter.toFixed(2)} kg m/s  |  v1 = ${v1.toFixed(2)} m/s, v2 = ${v2.toFixed(2)} m/s`}
      metrics={[
        { label: "Total Momentum (p)", value: `${pAfter.toFixed(2)} kg m/s`, tone: "cobalt" },
        { label: "KE Before", value: `${keBefore.toFixed(2)} J`, tone: "slate" },
        { label: "KE After", value: `${keAfter.toFixed(2)} J`, tone: keAfter < keBefore - 0.05 ? "amber" : "green" },
        { label: "KE Lost (Heat/Sound)", value: `${Math.max(0, keBefore - keAfter).toFixed(2)} J`, tone: restitution < 0.99 ? "amber" : "green" },
      ]}
      explanation="Total linear momentum stays conserved for every value of e. Kinetic energy is conserved only when e = 1 (perfectly elastic); lowering e to 0 produces a perfectly inelastic collision where both carts stick together and convert maximum kinetic energy into heat and deformation."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="36" y1="154" x2="724" y2="154" stroke="#0F172A" strokeWidth="2.6" />
        <line x1={hitX} y1="62" x2={hitX} y2="154" stroke="#CBD5E1" strokeDasharray="4 3" />
        <text x={hitX} y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={after ? "#15803D" : "#1B3B8C"}>
          {after ? "After Collision" : "Approaching Collision"} (e = {restitution.toFixed(2)})
        </text>

        {/* Cart 1 */}
        <g transform={`translate(${safeX1}, 122)`}>
          <rect x="-24" y="-14" width="48" height="36" rx="5" fill="#1B3B8C" />
          <circle cx="-13" cy="26" r="5" fill="#0F172A" />
          <circle cx="13" cy="26" r="5" fill="#0F172A" />
          <text x="0" y="8" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            {m1.toFixed(1)}kg
          </text>
          <text x="0" y="-22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">
            {(after ? v1 : u1).toFixed(1)} m/s
          </text>
        </g>

        {/* Cart 2 */}
        <g transform={`translate(${safeX2}, 122)`}>
          <rect x="-24" y="-14" width="48" height="36" rx="5" fill="#15803D" />
          <circle cx="-13" cy="26" r="5" fill="#0F172A" />
          <circle cx="13" cy="26" r="5" fill="#0F172A" />
          <text x="0" y="8" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            {m2.toFixed(1)}kg
          </text>
          <text x="0" y="-22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">
            {(after ? v2 : u2).toFixed(1)} m/s
          </text>
        </g>

        {/* Kinetic Energy Bar Comparison */}
        <text x="80" y="200" fontSize="11" fontWeight="700" fill="#334155">KE Before ({keBefore.toFixed(1)} J)</text>
        <rect x="210" y="188" width="470" height="16" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
        <rect x="210" y="188" width="470" height="16" rx="4" fill="#1B3B8C" />

        <text x="80" y="232" fontSize="11" fontWeight="700" fill="#334155">KE After ({keAfter.toFixed(1)} J)</text>
        <rect x="210" y="220" width="470" height="16" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
        <rect
          x="210"
          y="220"
          width={keBefore > 0 ? Math.max(0, (keAfter / keBefore) * 470) : 0}
          height="16"
          rx="4"
          fill={keAfter < keBefore - 0.05 ? "#B45309" : "#15803D"}
        />
        <text x="380" y="262" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          {restitution === 1 ? "Perfectly Elastic: 100% KE preserved" : restitution === 0 ? "Perfectly Inelastic: Carts lock together" : "Partially Inelastic: Some KE turns to heat"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 4.2 (Sim 2): Recoil & Rocket Thrust Momentum Simulator
// ---------------------------------------------------------------------------

export function RocketRecoilSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [exhaustV, setExhaustV] = useState(2400);
  const [burnRate, setBurnRate] = useState(12);
  const { time, reset } = useSimClock(playing, speed, 1);

  const mInitial = 500;
  const mDry = 220;
  const maxBurnT = (mInitial - mDry) / burnRate;
  const tCur = time % (maxBurnT + 2.5);
  const tBurn = Math.min(tCur, maxBurnT);
  const mNow = mInitial - burnRate * tBurn;
  const thrust = burnRate * exhaustV;
  const accel = thrust / mNow;
  const rocketV = exhaustV * Math.log(mInitial / mNow);
  const xFrac = Math.min(1, rocketV / 2000);
  const rocketX = 110 + xFrac * 510;

  return (
    <PhysicsSimulationCard
      code="4.2"
      title="Recoil & Rocket Thrust Momentum Simulator"
      subtitle="Watch continuous backward exhaust ejection drive forward rocket acceleration via conservation of linear momentum."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setExhaustV(2400);
        setBurnRate(12);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Exhaust Speed (v_ex)" value={exhaustV} min={1200} max={3600} step={100} unit="m/s" onChange={setExhaustV} />
          <SimSlider label="Fuel Burn Rate (dm/dt)" value={burnRate} min={5} max={25} step={1} unit="kg/s" onChange={setBurnRate} />
        </div>
      }
      formulaReadout={`F_thrust = v_ex (dm/dt) = ${(thrust / 1000).toFixed(1)} kN  |  dv = v_ex ln(m0 / m) = ${rocketV.toFixed(0)} m/s`}
      metrics={[
        { label: "Rocket Thrust", value: `${(thrust / 1000).toFixed(1)} kN`, tone: "amber" },
        { label: "Current Mass", value: `${mNow.toFixed(0)} kg`, tone: "slate" },
        { label: "Acceleration", value: `${accel.toFixed(1)} m/s^2`, tone: "cobalt" },
        { label: "Speed Reached", value: `${rocketV.toFixed(0)} m/s`, tone: "green" },
      ]}
      explanation="A rocket pushes exhaust gas backward at high speed; by Newton's Third Law and momentum conservation, the exhaust pushes the rocket forward. As fuel burns away, mass m shrinks, so the same thrust yields steadily higher acceleration."
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="20" y="20" width="720" height="190" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        {/* Reference stars / grid ticks */}
        {[120, 240, 360, 480, 600].map((x) => (
          <line key={x} x1={x} y1="20" x2={x} y2="210" stroke="#E2E8F0" strokeDasharray="3 4" />
        ))}

        {/* Exhaust plume particles */}
        {tCur <= maxBurnT &&
          Array.from({ length: 10 }).map((_, i) => {
            const p = ((time * 3 + i * 0.1) % 1);
            return (
              <circle
                key={i}
                cx={rocketX - 42 - p * (85 + burnRate * 2.5)}
                cy={115 + Math.sin(i * 2.4 + time * 8) * (5 + p * 12)}
                r={5 + p * 6}
                fill={i % 2 === 0 ? "#FDE68A" : "#B45309"}
                opacity={0.85 - p * 0.75}
              />
            );
          })}

        {/* Rocket body */}
        <g transform={`translate(${rocketX}, 115)`}>
          <rect x="-38" y="-18" width="66" height="36" rx="6" fill="#1B3B8C" />
          <polygon points="28,-18 58,0 28,18" fill="#0F172A" />
          <polygon points="-38,-18 -54,-28 -26,-18" fill="#B45309" />
          <polygon points="-38,18 -54,28 -26,18" fill="#B45309" />
          <circle cx="8" cy="0" r="6" fill="#DBEAFE" />
          <text x="-12" y="4" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
            {mNow.toFixed(0)}kg
          </text>
        </g>

        <text x="380" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={tCur <= maxBurnT ? "#B45309" : "#15803D"}>
          {tCur <= maxBurnT ? "Fuel Burning: Equal & opposite gas impulse accelerates rocket" : "Burnout Complete: Coasting at constant velocity"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 4.3 (Sim 1): Inclined Plane Friction Lab
// ---------------------------------------------------------------------------

export function InclinedPlaneSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [angleDeg, setAngleDeg] = useState(25);
  const [muS, setMuS] = useState(0.45);
  const [muK, setMuK] = useState(0.30);
  const { time, reset } = useSimClock(playing, speed, 1);

  const m = 10;
  const rad = (angleDeg * Math.PI) / 180;
  const mgPar = m * G * Math.sin(rad);
  const normal = m * G * Math.cos(rad);
  const maxStatic = muS * normal;
  const sliding = mgPar > maxStatic;
  const friction = sliding ? muK * normal : mgPar;
  const netForce = sliding ? mgPar - friction : 0;
  const accel = netForce / m;
  const slidePos = sliding ? ((time * time * accel * 0.65) % 1) : 0.25;

  const baseRightX = 600;
  const baseY = 248;
  const rampLen = 360;
  const topX = baseRightX - rampLen * Math.cos(rad);
  const topY = baseY - rampLen * Math.sin(rad);
  const bx = topX + (baseRightX - topX) * (0.2 + slidePos * 0.62);
  const by = topY + (baseY - topY) * (0.2 + slidePos * 0.62);

  return (
    <PhysicsSimulationCard
      code="4.3"
      title="Inclined Plane Friction Lab"
      subtitle="Tilt the ramp until mg sin theta overcomes static friction mu_s N and switches the block into kinetic sliding."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAngleDeg(25);
        setMuS(0.45);
        setMuK(0.30);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Ramp Angle (theta)" value={angleDeg} min={5} max={50} step={1} unit="deg" onChange={setAngleDeg} />
          <SimSlider label="Static Friction (mu_s)" value={muS} min={0.1} max={0.9} step={0.05} unit="" decimals={2} onChange={setMuS} />
          <SimSlider label="Kinetic Friction (mu_k)" value={muK} min={0.05} max={0.8} step={0.05} unit="" decimals={2} onChange={(v) => setMuK(Math.min(v, muS))} />
        </div>
      }
      formulaReadout={`mg sin theta = ${mgPar.toFixed(1)} N  |  f_s,max = ${maxStatic.toFixed(1)} N  |  a = ${accel.toFixed(2)} m/s^2`}
      metrics={[
        { label: "State", value: sliding ? "Kinetic Sliding" : "Static Rest", tone: sliding ? "amber" : "green" },
        { label: "Normal (mg cos theta)", value: `${normal.toFixed(1)} N`, tone: "cobalt" },
        { label: "Friction Force (f)", value: `${friction.toFixed(1)} N`, tone: "slate" },
        { label: "Critical Angle", value: `${(Math.atan(muS) * 180 / Math.PI).toFixed(1)} deg`, tone: "cobalt" },
      ]}
      explanation="The block remains stationary until the downhill gravity component mg sin theta exceeds maximum static friction mu_s mg cos theta (i.e., tan theta > mu_s). Once moving, lower kinetic friction mu_k takes over and accelerates the block down the slope."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ip-c" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#1B3B8C" />
          </marker>
          <marker id="ip-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#B45309" />
          </marker>
          <marker id="ip-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
        </defs>
        <polygon points={`${topX},${topY} ${topX},${baseY} ${baseRightX},${baseY}`} fill="#FAF9F6" stroke="#0F172A" strokeWidth="2.2" />
        <g transform={`translate(${bx}, ${by}) rotate(${angleDeg})`}>
          <rect x="-26" y="-34" width="52" height="34" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />
          <text x="0" y="-14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">10 kg</text>
          {/* Normal N vector */}
          <line x1="0" y1="-34" x2="0" y2={-34 - normal * 0.55} stroke="#1B3B8C" strokeWidth="2.2" markerEnd="url(#ip-c)" />
          {/* Friction f vector up-slope */}
          <line x1="-26" y1="-17" x2={-26 - friction * 0.9} y2="-17" stroke="#15803D" strokeWidth="2.2" markerEnd="url(#ip-g)" />
          {/* Down-slope mg sin theta vector */}
          <line x1="26" y1="-17" x2={26 + mgPar * 0.9} y2="-17" stroke="#B45309" strokeWidth="2.2" markerEnd="url(#ip-a)" />
        </g>
        <text x="640" y="72" fontSize="11" fontWeight="700" fill="#1B3B8C">Blue: Normal N</text>
        <text x="640" y="92" fontSize="11" fontWeight="700" fill="#B45309">Amber: mg sin theta</text>
        <text x="640" y="112" fontSize="11" fontWeight="700" fill="#15803D">Green: Friction f</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 4.3 (Sim 2): Banked Road Curve Dynamics
// ---------------------------------------------------------------------------

export function BankedCurveSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [carV, setCarV] = useState(22);
  const [radiusM, setRadiusM] = useState(80);
  const { time, reset } = useSimClock(playing, speed, 1);

  const idealRad = Math.atan((carV * carV) / (radiusM * G));
  const idealDeg = (idealRad * 180) / Math.PI;
  const wobble = playing ? Math.sin(time * 2.2) * 2.5 : 0;
  const normal = (1200 * G) / Math.cos(idealRad);
  const nSin = normal * Math.sin(idealRad);
  const nCos = 1200 * G;

  const cx = 380;
  const cy = 192;

  return (
    <PhysicsSimulationCard
      code="4.3"
      title="Banked Road Curve Dynamics"
      subtitle="See how tilting a highway curve resolves Normal force into vertical weight balance and horizontal centripetal steering."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setCarV(22);
        setRadiusM(80);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Design Speed (v)" value={carV} min={10} max={36} step={1} unit="m/s" onChange={setCarV} />
          <SimSlider label="Curve Radius (r)" value={radiusM} min={35} max={180} step={5} unit="m" onChange={setRadiusM} />
        </div>
      }
      formulaReadout={`tan theta = v^2 / (r g) = ${((carV * carV) / (radiusM * G)).toFixed(3)}  =>  theta = ${idealDeg.toFixed(1)} deg`}
      metrics={[
        { label: "Ideal Bank Angle", value: `${idealDeg.toFixed(1)} deg`, tone: "cobalt" },
        { label: "N sin theta (Centripetal)", value: `${(nSin / 1000).toFixed(2)} kN`, tone: "amber" },
        { label: "N cos theta (Weight)", value: `${(nCos / 1000).toFixed(2)} kN`, tone: "green" },
        { label: "Total Normal (N)", value: `${(normal / 1000).toFixed(2)} kN`, tone: "slate" },
      ]}
      explanation="At the ideal bank angle, the tilted road supplies the entire centripetal force through N sin theta without needing sideways tire friction—critical for rainy highway curves and velodromes."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="bk-c" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#1B3B8C" />
          </marker>
          <marker id="bk-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#B45309" />
          </marker>
          <marker id="bk-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#15803D" />
          </marker>
        </defs>
        <line x1="120" y1="238" x2="640" y2="238" stroke="#94A3B8" strokeDasharray="4 4" />
        <g transform={`translate(${cx}, ${cy}) rotate(${-(idealDeg * 0.8 + wobble * 0.15)})`}>
          <rect x="-175" y="0" width="350" height="14" rx="3" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="-34" y="-32" width="68" height="32" rx="6" fill="#1B3B8C" />
          <text x="0" y="-12" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">Car</text>
          {/* Normal arrow perpendicular to tilted road */}
          <line x1="0" y1="-32" x2="0" y2="-112" stroke="#1B3B8C" strokeWidth="2.8" markerEnd="url(#bk-c)" />
        </g>
        {/* Resolved horizontal & vertical arrows from center */}
        <line x1={cx} y1="160" x2={cx - 64} y2="160" stroke="#B45309" strokeWidth="2.4" markerEnd="url(#bk-a)" />
        <text x={cx - 72} y="164" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#B45309">
          N sin theta (to center)
        </text>
        <line x1={cx} y1="160" x2={cx} y2="92" stroke="#15803D" strokeWidth="2.4" markerEnd="url(#bk-g)" />
        <text x={cx + 12} y="102" fontSize="10.5" fontWeight="700" fill="#15803D">
          N cos theta = mg
        </text>
        <line x1={cx} y1="160" x2={cx} y2="226" stroke="#0F172A" strokeWidth="2.2" markerEnd="url(#bk-c)" />
        <text x={cx + 12} y="220" fontSize="10.5" fontWeight="700" fill="#0F172A">
          mg
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 4.4: Moment of Inertia, Torque & Angular Momentum Conservation
// ---------------------------------------------------------------------------

export function AngularMomentumSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"spin" | "torque">("spin");
  const [armRadius, setArmRadius] = useState(1.2);
  const [leverAngle, setLeverAngle] = useState(90);
  const { time, reset } = useSimClock(playing, speed, 1);

  const massEach = 2.0;
  const fixedL = 12.0; // conserved angular momentum kg m^2 / s
  const inertia = 2 * massEach * armRadius * armRadius;
  const omega = fixedL / inertia;
  const theta = time * omega;

  const rPx = 42 + (armRadius / 1.8) * 78;
  const cx = 310;
  const cy = 152;
  const forceN = 40;
  const torque = armRadius * forceN * Math.sin((leverAngle * Math.PI) / 180);

  return (
    <PhysicsSimulationCard
      code="4.4"
      title="Moment of Inertia, Torque & Angular Momentum Conservation"
      subtitle="Pull the rotating masses inward to cut I = sum m r^2 and watch omega jump to conserve L = I omega, or inspect lever-arm torque."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("spin");
        setArmRadius(1.2);
        setLeverAngle(90);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "spin"} onClick={() => setMode("spin")}>Conserved L = I omega</SimModeButton>
            <SimModeButton active={mode === "torque"} onClick={() => setMode("torque")}>Torque Lever Arm</SimModeButton>
          </div>
          <SimSlider label="Mass / Lever Radius (r)" value={armRadius} min={0.5} max={1.8} step={0.05} unit="m" decimals={2} onChange={setArmRadius} />
          {mode === "torque" ? (
            <SimSlider label="Force Angle (theta)" value={leverAngle} min={15} max={165} step={1} unit="deg" onChange={setLeverAngle} />
          ) : (
            <div className="text-xs text-[#475569]">L is locked at 12.0 kg m^2/s (zero external torque).</div>
          )}
        </div>
      }
      formulaReadout={
        mode === "spin"
          ? `I = 2 m r^2 = ${inertia.toFixed(2)} kg m^2  |  omega = L / I = ${omega.toFixed(2)} rad/s`
          : `tau = r F sin theta = ${armRadius.toFixed(2)} * 40 * sin(${leverAngle} deg) = ${torque.toFixed(2)} N m`
      }
      metrics={[
        { label: "Moment of Inertia (I)", value: `${inertia.toFixed(2)} kg m^2`, tone: "cobalt" },
        { label: mode === "spin" ? "Angular Speed (omega)" : "Applied Torque (tau)", value: mode === "spin" ? `${omega.toFixed(2)} rad/s` : `${torque.toFixed(2)} N m`, tone: "amber" },
        { label: "Angular Momentum (L)", value: `${fixedL.toFixed(1)} kg m^2/s`, tone: "green" },
        { label: "Radius (r)", value: `${armRadius.toFixed(2)} m`, tone: "slate" },
      ]}
      explanation={
        mode === "spin"
          ? "With zero external torque, L = I omega stays fixed. Pulling mass inward shrinks r^2 rapidly, so spin rate omega surges—the exact principle behind figure-skater spins and neutron-star rotation."
          : "Torque peaks when force acts perpendicular to the lever arm (90 deg). Pushing straight along the wrench handle (0 deg or 180 deg) creates zero twist."
      }
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "spin" ? (
          <>
            <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.8" />
            <g transform={`translate(${cx}, ${cy}) rotate(${-(theta * 180) / Math.PI})`}>
              <line x1={-rPx} y1="0" x2={rPx} y2="0" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
              <circle cx={-rPx} cy="0" r="14" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx={rPx} cy="0" r="14" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="0" cy="0" r="7" fill="#B45309" />
            </g>
            <rect x="500" y="76" width="224" height="148" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
            <text x="612" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
              Conserved Spin Balance
            </text>
            <text x="520" y="138" fontSize="11" fontWeight="700" fill="#1B3B8C">I = {inertia.toFixed(2)} kg m^2</text>
            <text x="520" y="164" fontSize="11" fontWeight="700" fill="#B45309">omega = {omega.toFixed(2)} rad/s</text>
            <text x="520" y="190" fontSize="11" fontWeight="700" fill="#15803D">L = I * omega = {fixedL.toFixed(1)} (const)</text>
          </>
        ) : (
          <>
            <defs>
              <marker id="tq-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
              </marker>
            </defs>
            <circle cx="200" cy="176" r="18" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.5" />
            <line x1="200" y1="176" x2={200 + armRadius * 170} y2="176" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
            <line
              x1={200 + armRadius * 170}
              y1="176"
              x2={200 + armRadius * 170 + 82 * Math.cos((leverAngle * Math.PI) / 180)}
              y2={176 - 82 * Math.sin((leverAngle * Math.PI) / 180)}
              stroke="#B45309"
              strokeWidth="3"
              markerEnd="url(#tq-a)"
            />
            <text x="380" y="256" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">
              Torque tau = {torque.toFixed(2)} N m (F = 40 N, angle = {leverAngle} deg)
            </text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 5.1: Constant vs. Variable Spring Force Work Lab
// ---------------------------------------------------------------------------

export function SpringWorkSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [kConst, setKConst] = useState(40);
  const [maxStretch, setMaxStretch] = useState(1.2);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const x = playing ? Math.abs(Math.sin(time)) * maxStretch : maxStretch;
  const fSpring = kConst * x;
  const workSpring = 0.5 * kConst * x * x;
  const workConst = fSpring * x;

  const anchorX = 68;
  const blockX = anchorX + 105 + x * 130;

  // Build spring coils
  const coils = 10;
  const coilPath = (() => {
    const startX = anchorX;
    const span = blockX - startX;
    const step = span / coils;
    const pts = [`M ${startX} 148`];
    for (let i = 0; i < coils; i++) {
      pts.push(`L ${(startX + step * (i + 0.25)).toFixed(1)} 132`);
      pts.push(`L ${(startX + step * (i + 0.75)).toFixed(1)} 164`);
    }
    pts.push(`L ${blockX} 148`);
    return pts.join(" ");
  })();

  const gx0 = 435;
  const gy0 = 228;
  const gW = 280;
  const gH = 165;
  const pxX = gx0 + (x / 1.8) * gW;
  const pyF = gy0 - Math.min(1, fSpring / 140) * gH;

  return (
    <PhysicsSimulationCard
      code="5.1"
      title="Constant vs. Variable Spring Force Work Lab"
      subtitle="Stretch a Hookean spring and compare triangular variable-force work (0.5 k x^2) against a constant-force rectangle (F x)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setKConst(40);
        setMaxStretch(1.2);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Spring Constant (k)" value={kConst} min={15} max={80} step={1} unit="N/m" onChange={setKConst} />
          <SimSlider label="Stretch Amplitude (x)" value={maxStretch} min={0.3} max={1.7} step={0.05} unit="m" decimals={2} onChange={setMaxStretch} />
        </div>
      }
      formulaReadout={`W_spring = 1/2 k x^2 = ${workSpring.toFixed(1)} J  |  W_const(F*x) = ${workConst.toFixed(1)} J`}
      metrics={[
        { label: "Extension (x)", value: `${x.toFixed(2)} m`, tone: "cobalt" },
        { label: "Spring Force (kx)", value: `${fSpring.toFixed(1)} N`, tone: "amber" },
        { label: "Spring Work (Area)", value: `${workSpring.toFixed(1)} J`, tone: "green" },
        { label: "Const-Force Work", value: `${workConst.toFixed(1)} J`, tone: "slate" },
      ]}
      explanation="A spring force grows linearly from 0 to kx as you pull it, so its F-x graph forms a triangle whose area (work done) is exactly half of the rectangle F_max * x."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="395" y1="22" x2="395" y2="256" stroke="#E2E8F0" />
        {/* Left: Spring & Mass */}
        <text x="198" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Hookean Spring Stretch</text>
        <rect x="44" y="108" width="24" height="80" fill="#334155" />
        <path d={coilPath} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <rect x={blockX} y="124" width="46" height="48" rx="5" fill="#15803D" />
        <text x={blockX + 23} y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m</text>
        <line x1="68" y1="172" x2="365" y2="172" stroke="#0F172A" strokeWidth="2" />

        {/* Right: F-x Graph */}
        <text x="575" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">F-x Graph (Area = Work Done)</text>
        <line x1={gx0} y1={gy0} x2={gx0 + gW} y2={gy0} stroke="#0F172A" strokeWidth="1.8" />
        <line x1={gx0} y1={gy0 - gH} x2={gx0} y2={gy0} stroke="#0F172A" strokeWidth="1.8" />
        {/* Constant force rectangle outline */}
        <rect x={gx0} y={pyF} width={pxX - gx0} height={gy0 - pyF} fill="none" stroke="#94A3B8" strokeDasharray="4 3" />
        {/* Triangular shaded work */}
        <polygon points={`${gx0},${gy0} ${pxX},${pyF} ${pxX},${gy0}`} fill="#DCFCE7" stroke="#15803D" strokeWidth="2.2" />
        <text x={gx0 + gW} y={gy0 + 18} textAnchor="end" fontSize="10" fill="#475569">Extension x (m)</text>
        <text x={gx0 + 8} y={gy0 - gH + 14} fontSize="10" fontWeight="700" fill="#15803D">Triangle = 1/2 k x^2</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 5.2: Work-Energy Theorem & Stopping Distance Lab
// ---------------------------------------------------------------------------

export function StoppingDistanceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [initV, setInitV] = useState(20);
  const [brakeF, setBrakeF] = useState(6000);
  const { time, reset } = useSimClock(playing, speed, 1);

  const mass = 1200;
  const ke0 = 0.5 * mass * initV * initV;
  const stopDist = ke0 / brakeF;
  const stopTime = (mass * initV) / brakeF;
  const tCur = time % (stopTime + 1.0);
  const tClamped = Math.min(tCur, stopTime);
  const accel = -brakeF / mass;
  const distNow = initV * tClamped + 0.5 * accel * tClamped * tClamped;

  const doubleDist = (0.5 * mass * (initV * 2) * (initV * 2)) / brakeF;
  const maxChartD = Math.max(stopDist * 1.15, 160);
  const carX = 64 + Math.min(1, distNow / maxChartD) * 620;

  return (
    <PhysicsSimulationCard
      code="5.2"
      title="Work-Energy Theorem & Stopping Distance Lab"
      subtitle="Watch why doubling driving speed quadruples braking distance because kinetic energy grows with v^2."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setInitV(20);
        setBrakeF(6000);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Initial Car Speed (v)" value={initV} min={10} max={35} step={1} unit="m/s" onChange={setInitV} />
          <SimSlider label="Braking Force (F)" value={brakeF} min={3000} max={12000} step={250} unit="N" onChange={setBrakeF} />
        </div>
      }
      formulaReadout={`F d = 1/2 m v^2  =>  d = ${ke0.toFixed(0)} / ${brakeF} = ${stopDist.toFixed(1)} m  (at 2v: ${doubleDist.toFixed(1)} m)`}
      metrics={[
        { label: "Initial KE", value: `${(ke0 / 1000).toFixed(1)} kJ`, tone: "cobalt" },
        { label: "Stopping Distance (d)", value: `${stopDist.toFixed(1)} m`, tone: "amber" },
        { label: "Stopping Time", value: `${stopTime.toFixed(2)} s`, tone: "slate" },
        { label: "Distance at 2x Speed", value: `${doubleDist.toFixed(1)} m (4x)`, tone: "amber" },
      ]}
      explanation="Every Joule of kinetic energy must be removed by negative braking work (-F d). Because K = 1/2 m v^2, doubling speed multiplies kinetic energy—and therefore stopping distance—by 2^2 = 4."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="48" y1="154" x2="712" y2="154" stroke="#0F172A" strokeWidth="2.8" />
        {/* Stopping distance bar */}
        <rect
          x="64"
          y="158"
          width={Math.min(620, (stopDist / maxChartD) * 620)}
          height="14"
          rx="3"
          fill="#FEF3C7"
          stroke="#B45309"
        />
        <g transform={`translate(${carX}, 122)`}>
          <rect x="-26" y="-12" width="52" height="32" rx="6" fill="#1B3B8C" />
          <circle cx="-14" cy="24" r="6" fill="#0F172A" />
          <circle cx="14" cy="24" r="6" fill="#0F172A" />
          <text x="0" y="8" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">Car</text>
        </g>
        <text x="64" y="198" fontSize="11" fontWeight="700" fill="#B45309">
          Braking stop at {stopDist.toFixed(1)} m (distance now: {distNow.toFixed(1)} m)
        </text>
        <text x="64" y="220" fontSize="10.5" fill="#475569">
          At {initV * 2} m/s (2x faster) with identical brakes, stopping requires {doubleDist.toFixed(1)} m (4x longer).
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 5.3: Mechanical Energy Conservation Track
// ---------------------------------------------------------------------------

export function EnergyTrackSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [frictionOn, setFrictionOn] = useState(false);
  const [startH, setStartH] = useState(8.0);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const m = 2.0;
  const totalE = m * G * startH;
  const decay = frictionOn ? Math.exp(-time * 0.25) : 1;
  const uNow = totalE * decay * (0.5 + 0.5 * Math.cos(time * 2.2));
  const thermal = totalE * (1 - decay);
  const kNow = Math.max(0, totalE - uNow - thermal);
  const hNow = uNow / (m * G);

  const trackPts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const f = i / 48;
    const x = 58 + f * 410;
    const hCurve = 0.5 + 0.5 * Math.cos(f * Math.PI * 2);
    const y = 228 - hCurve * 155;
    trackPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  const ballFrac = 0.5 + 0.5 * Math.sin(time * 1.1);
  const bx = 58 + ballFrac * 410;
  const by = 228 - (hNow / Math.max(startH, 0.1)) * 155;

  const bars = [
    { label: "Kinetic (K)", val: kNow, color: "#1B3B8C", x: 515 },
    { label: "Potential (U)", val: uNow, color: "#15803D", x: 575 },
    { label: "Thermal", val: thermal, color: "#B45309", x: 635 },
    { label: "Total E", val: totalE, color: "#0F172A", x: 695 },
  ];

  return (
    <PhysicsSimulationCard
      code="5.3"
      title="Mechanical Energy Conservation Track (Frictionless vs. Damped)"
      subtitle="Toggle friction to compare lossless K-U energy exchange with thermal dissipation while Total Energy remains strictly constant."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFrictionOn(false);
        setStartH(8.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <SimSlider label="Release Height (h0)" value={startH} min={4} max={12} step={0.5} unit="m" onChange={setStartH} />
          <SimModeButton active={frictionOn} onClick={() => { reset(); setFrictionOn((f) => !f); }}>
            {frictionOn ? "Friction ON (Damped)" : "Frictionless Mode"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`E_total = K + U + E_th = ${kNow.toFixed(1)} + ${uNow.toFixed(1)} + ${thermal.toFixed(1)} = ${totalE.toFixed(1)} J`}
      metrics={[
        { label: "Kinetic (K)", value: `${kNow.toFixed(1)} J`, tone: "cobalt" },
        { label: "Potential (U)", value: `${uNow.toFixed(1)} J`, tone: "green" },
        { label: "Thermal Loss", value: `${thermal.toFixed(1)} J`, tone: "amber" },
        { label: "Total Energy", value: `${totalE.toFixed(1)} J`, tone: "slate" },
      ]}
      explanation="Without friction, energy transforms seamlessly back and forth between potential U and kinetic K. Turning friction on drains mechanical energy into thermal energy—yet the sum K + U + E_th never changes."
    >
      <svg viewBox="0 0 760 278" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="488" y1="22" x2="488" y2="256" stroke="#E2E8F0" />
        <path d={trackPts.join(" ")} fill="none" stroke="#0F172A" strokeWidth="3.2" />
        <circle cx={bx} cy={by - 10} r="10.5" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <text x="263" y="258" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
          Height h = {hNow.toFixed(2)} m
        </text>
        {bars.map((b) => {
          const h = Math.max(2, (b.val / Math.max(totalE, 1)) * 165);
          return (
            <g key={b.label}>
              <rect x={b.x - 18} y={222 - h} width="36" height={h} rx="3" fill={b.color} />
              <text x={b.x} y="242" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                {b.label}
              </text>
              <text x={b.x} y={216 - h} textAnchor="middle" fontSize="9" fontWeight="700" fill={b.color}>
                {b.val.toFixed(0)}J
              </text>
            </g>
          );
        })}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 5.4: Well Water Pump & Efficiency Simulator
// ---------------------------------------------------------------------------

export function WellPumpSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [wellDepth, setWellDepth] = useState(12);
  const [waterHeight, setWaterHeight] = useState(6);
  const [efficiencyPct, setEfficiencyPct] = useState(75);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const safeWater = Math.min(waterHeight, wellDepth - 1);
  const hEff = wellDepth - safeWater / 2;
  const massWater = 2000;
  const liftTime = 60;
  const usefulPower = (massWater * G * hEff) / liftTime;
  const inputPower = usefulPower / (efficiencyPct / 100);
  const drainFrac = playing ? (time * 0.25) % 1 : 0.3;

  const wellTop = 64;
  const wellH = 188;
  const surfaceY = wellTop + ((wellDepth - safeWater) / wellDepth) * wellH;
  const curWaterY = surfaceY + drainFrac * (wellTop + wellH - surfaceY);
  const hEffY = wellTop + (hEff / wellDepth) * wellH;

  return (
    <PhysicsSimulationCard
      code="5.4"
      title="Well Water Pump & Efficiency Simulator"
      subtitle="Calculate the center-of-mass lift height h_eff when emptying a cylindrical well and see how pump efficiency raises required input power."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setWellDepth(12);
        setWaterHeight(6);
        setEfficiencyPct(75);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Total Well Depth" value={wellDepth} min={6} max={24} step={1} unit="m" onChange={setWellDepth} />
          <SimSlider label="Water Column Height" value={safeWater} min={2} max={Math.max(3, wellDepth - 1)} step={0.5} unit="m" onChange={setWaterHeight} />
          <SimSlider label="Pump Efficiency (eta)" value={efficiencyPct} min={40} max={98} step={1} unit="%" onChange={setEfficiencyPct} />
        </div>
      }
      formulaReadout={`h_eff = ${wellDepth} - ${safeWater}/2 = ${hEff.toFixed(2)} m  |  P_in = m g h_eff / (eta t) = ${(inputPower / 1000).toFixed(2)} kW`}
      metrics={[
        { label: "Center-of-Mass h_eff", value: `${hEff.toFixed(2)} m`, tone: "cobalt" },
        { label: "Useful Output Power", value: `${(usefulPower / 1000).toFixed(2)} kW`, tone: "green" },
        { label: "Input Electrical Power", value: `${(inputPower / 1000).toFixed(2)} kW`, tone: "amber" },
        { label: "Wasted Heat Power", value: `${((inputPower - usefulPower) / 1000).toFixed(2)} kW`, tone: "slate" },
      ]}
      explanation="Not every drop rises from the bottom of the well: the top layer lifts a shorter distance than the bottom layer. On average, the water mass behaves as if lifted from its center of mass at depth h_eff = empty_top + water_height / 2."
    >
      <svg viewBox="0 0 760 282" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Ground & Well */}
        <line x1="90" y1={wellTop} x2="380" y2={wellTop} stroke="#0F172A" strokeWidth="3" />
        <rect x="190" y={wellTop} width="120" height={wellH} fill="#FAF9F6" stroke="#334155" strokeWidth="2.4" />
        <rect x="192" y={curWaterY} width="116" height={Math.max(0, wellTop + wellH - curWaterY)} fill="#DBEAFE" />
        {/* Pump housing & pipe */}
        <rect x="234" y="24" width="32" height="32" rx="4" fill="#1B3B8C" />
        <line x1="250" y1="56" x2="250" y2={wellTop + wellH - 8} stroke="#475569" strokeWidth="5" />
        {/* Center of mass marker */}
        <line x1="172" y1={hEffY} x2="328" y2={hEffY} stroke="#B45309" strokeDasharray="5 3" strokeWidth="2" />
        <circle cx="250" cy={hEffY} r="5.5" fill="#B45309" />
        <text x="336" y={hEffY + 4} fontSize="10.5" fontWeight="700" fill="#B45309">
          h_eff = {hEff.toFixed(1)} m
        </text>
        {/* Power flow chart on right */}
        <rect x="460" y="64" width="250" height="168" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="585" y="92" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Power Budget (2000 kg in 60 s)
        </text>
        <text x="480" y="128" fontSize="10.5" fontWeight="700" fill="#15803D">Useful: {(usefulPower / 1000).toFixed(2)} kW</text>
        <rect x="480" y="136" width={Math.min(210, (usefulPower / inputPower) * 210)} height="18" rx="3" fill="#15803D" />
        <text x="480" y="182" fontSize="10.5" fontWeight="700" fill="#B45309">Input ({efficiencyPct}% eff): {(inputPower / 1000).toFixed(2)} kW</text>
        <rect x="480" y="190" width="210" height="18" rx="3" fill="#B45309" />
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 6.1: Kepler's Elliptical Orbit & Equal-Areas Law
// ---------------------------------------------------------------------------

export function KeplerOrbitSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [ecc, setEcc] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const a = 155;
  const b = a * Math.sqrt(1 - ecc * ecc);
  const c = a * ecc;
  const cx = 360;
  const cy = 152;
  const sunX = cx + c;
  const sunY = cy;

  // Solve Kepler's equation M = E - e sin(E) via 5 Newton iterations
  const meanAnom = (time * 1.4) % (Math.PI * 2);
  let E = meanAnom;
  for (let i = 0; i < 5; i++) {
    E = E - (E - ecc * Math.sin(E) - meanAnom) / (1 - ecc * Math.cos(E));
  }
  const px = cx + a * Math.cos(E);
  const py = cy - b * Math.sin(E);
  const distNorm = Math.hypot(px - sunX, py - sunY) / a;
  const relSpeed = Math.sqrt(2 / Math.max(0.2, distNorm) - 1);

  const wedgePath = (mStart: number, mEnd: number) => {
    const pts = [`M ${sunX} ${sunY}`];
    for (let i = 0; i <= 14; i++) {
      const mA = mStart + (mEnd - mStart) * (i / 14);
      let eA = mA;
      for (let k = 0; k < 4; k++) {
        eA = eA - (eA - ecc * Math.sin(eA) - mA) / (1 - ecc * Math.cos(eA));
      }
      pts.push(`L ${(cx + a * Math.cos(eA)).toFixed(1)} ${(cy - b * Math.sin(eA)).toFixed(1)}`);
    }
    pts.push("Z");
    return pts.join(" ");
  };

  return (
    <PhysicsSimulationCard
      code="6.1"
      title="Kepler's Elliptical Orbit & Equal-Areas Law"
      subtitle="Increase orbital eccentricity e to see equal-time wedges stretch wide at aphelion and narrow yet sweep fast at perihelion."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setEcc(0.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Orbital Eccentricity (e)" value={ecc} min={0} max={0.72} step={0.02} unit="" decimals={2} onChange={setEcc} />
      }
      formulaReadout={`dA / dt = L / (2 m) = constant  |  b = a sqrt(1 - e^2)  |  r_min/r_max = ${((1 - ecc) / (1 + ecc)).toFixed(2)}`}
      metrics={[
        { label: "Eccentricity (e)", value: ecc.toFixed(2), tone: "cobalt" },
        { label: "Relative Speed", value: `${relSpeed.toFixed(2)} v_avg`, tone: relSpeed > 1.05 ? "amber" : "slate" },
        { label: "Distance from Sun", value: `${distNorm.toFixed(2)} AU`, tone: "green" },
        { label: "Swept Area Rate", value: "Constant", tone: "green" },
      ]}
      explanation="Because gravity pulls straight toward the Sun, torque is zero and angular momentum L is conserved. Therefore, when the planet drops closer at perihelion it must move much faster so every equal time interval sweeps an identical area."
    >
      <svg viewBox="0 0 760 304" className="block h-auto w-full bg-[#FFFFFF]">
        <ellipse cx={cx} cy={cy} rx={a} ry={b} fill="none" stroke="#CBD5E1" strokeWidth="2.2" />
        {/* Two equal-area wedges: near perihelion (0..0.55) and near aphelion (pi..pi+0.55) */}
        <path d={wedgePath(-0.3, 0.25)} fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" opacity="0.8" />
        <path d={wedgePath(Math.PI - 0.28, Math.PI + 0.27)} fill="#DBEAFE" stroke="#1B3B8C" strokeWidth="1.4" opacity="0.8" />

        <circle cx={sunX} cy={sunY} r="14" fill="#B45309" stroke="#FDE68A" strokeWidth="4" />
        <text x={sunX} y={sunY + 32} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Sun (Focus)</text>
        <circle cx={px} cy={py} r="9" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <line x1={sunX} y1={sunY} x2={px} y2={py} stroke="#1B3B8C" strokeWidth="1.5" strokeDasharray="4 3" />

        <text x="615" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Perihelion (Fast)</text>
        <text x="115" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Aphelion (Slow)</text>
        <text x="380" y="286" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          Amber wedge area = Blue wedge area (equal swept time intervals)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 6.2: Variation of Gravity g (Core to Deep Space)
// ---------------------------------------------------------------------------

export function GravityProfileSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [rRatio, setRRatio] = useState(1.0);
  const [equatorSpin, setEquatorSpin] = useState(false);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const r = playing ? (0.05 + ((time * 0.55) % 2.95)) : rRatio;
  const baseG = r <= 1 ? G * r : G / (r * r);
  const spinPenalty = equatorSpin && r >= 0.99 && r <= 1.01 ? 0.034 : 0;
  const gVal = Math.max(0, baseG - spinPenalty);

  const gx0 = 260;
  const gyBase = 236;
  const gW = 440;
  const gH = 172;
  const pxX = gx0 + (r / 3) * gW;
  const pyG = gyBase - (gVal / G) * gH;

  const curvePts = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const rr = (i / 60) * 3;
      const gg = rr <= 1 ? G * rr : G / (rr * rr);
      pts.push(`${(gx0 + (rr / 3) * gW).toFixed(1)},${(gyBase - (gg / G) * gH).toFixed(1)}`);
    }
    return pts.join(" ");
  })();

  return (
    <PhysicsSimulationCard
      code="6.2"
      title="Variation of Gravity g (Core to Deep Space)"
      subtitle="Move a sensor probe from Earth's core (r = 0) through the surface (r = R) into deep space and watch g shift from linear to inverse-square."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setRRatio(1.0);
        setEquatorSpin(false);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <SimSlider label="Radial Position (r / R_Earth)" value={r} min={0} max={3} step={0.05} unit="R" decimals={2} onChange={(v) => { setPlaying(false); setRRatio(v); }} />
          <SimModeButton active={equatorSpin} onClick={() => setEquatorSpin((s) => !s)}>
            {equatorSpin ? "Equator Spin (-0.034 m/s^2)" : "Ignore Rotation"}
          </SimModeButton>
        </div>
      }
      formulaReadout={
        r <= 1
          ? `Inside Earth (r <= R): g = g0 (r / R) = ${gVal.toFixed(3)} m/s^2`
          : `Outside Earth (r > R): g = g0 (R / r)^2 = ${gVal.toFixed(3)} m/s^2`
      }
      metrics={[
        { label: "Distance (r)", value: `${r.toFixed(2)} R (${(r * R_EARTH_KM).toFixed(0)} km)`, tone: "slate" },
        { label: "Local Gravity (g)", value: `${gVal.toFixed(3)} m/s^2`, tone: "cobalt" },
        { label: "Region", value: r < 0.99 ? "Inside Core/Mantle" : r > 1.01 ? "Altitude Space" : "Surface (Peak)", tone: Math.abs(r - 1) <= 0.05 ? "green" : "amber" },
        { label: "Scaling Law", value: r <= 1 ? "Linear (~ r)" : "Inverse-Sq (~ 1/r^2)", tone: "cobalt" },
      ]}
      explanation="Inside a uniform sphere, outer shells cancel out, so only enclosed mass pulls inward—making g rise linearly from 0 at the core to 9.81 m/s^2 at the surface. Outside, total mass stays fixed while distance grows, so g drops as 1/r^2."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Left: Earth Cutaway */}
        <circle cx="128" cy="148" r="64" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <circle cx="128" cy="148" r="24" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
        <line x1="128" y1="148" x2={128 + r * 36} y2="148" stroke="#0F172A" strokeDasharray="3 3" />
        <circle cx={Math.min(242, 128 + r * 36)} cy="148" r="7" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
        <text x="128" y="242" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Earth Radius R = 6,371 km</text>

        {/* Right: g(r) Profile Graph */}
        <line x1={gx0} y1={gyBase} x2={gx0 + gW} y2={gyBase} stroke="#0F172A" strokeWidth="1.8" />
        <line x1={gx0} y1={gyBase - gH - 10} x2={gx0} y2={gyBase} stroke="#0F172A" strokeWidth="1.8" />
        <line x1={gx0 + gW / 3} y1={gyBase - gH - 6} x2={gx0 + gW / 3} y2={gyBase} stroke="#94A3B8" strokeDasharray="4 3" />
        <polyline points={curvePts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <circle cx={pxX} cy={pyG} r="7" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
        <text x={gx0 + gW / 3} y={gyBase + 18} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">r = R</text>
        <text x={gx0 + gW} y={gyBase + 18} textAnchor="end" fontSize="10" fill="#475569">3 R</text>
        <text x={gx0 + 10} y="46" fontSize="11.5" fontWeight="700" fill="#0F172A">g(r) Curve: Peak at Surface (9.81 m/s^2)</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 6.3: Gravitational Field Intensity & Potential Well
// ---------------------------------------------------------------------------

export function PotentialWellSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [rRatio, setRRatio] = useState(1.8);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const rR = playing ? (1.1 + 1.4 + 1.4 * Math.sin(time)) : rRatio;
  const rMeters = rR * R_EARTH_KM * 1000;
  const eField = (G_UNIV * M_EARTH) / (rMeters * rMeters);
  const vPot = -((G_UNIV * M_EARTH) / rMeters) / 1e6; // MJ/kg

  const wellPts = (() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const f = i / 50;
      const rr = 0.9 + f * 3.1;
      const x = 140 + f * 520;
      const y = 70 + (1 / rr) * 168;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  })();

  const probeX = 140 + ((rR - 0.9) / 3.1) * 520;
  const probeY = 70 + (1 / rR) * 168;

  return (
    <PhysicsSimulationCard
      code="6.3"
      title="Gravitational Field Intensity & Potential Well"
      subtitle="Slide a test mass into Earth's negative potential well V = -GM/r and observe why potential stays negative until infinity."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setRRatio(1.8);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Distance from Center (r / R)" value={rR} min={1.0} max={4.0} step={0.05} unit="R" decimals={2} onChange={(v) => { setPlaying(false); setRRatio(v); }} />
      }
      formulaReadout={`E = GM/r^2 = ${eField.toFixed(2)} N/kg  |  V = -GM/r = ${vPot.toFixed(2)} MJ/kg`}
      metrics={[
        { label: "Field Intensity (E)", value: `${eField.toFixed(2)} N/kg`, tone: "cobalt" },
        { label: "Potential (V)", value: `${vPot.toFixed(2)} MJ/kg`, tone: "amber" },
        { label: "Reference at Inf", value: "0.00 MJ/kg", tone: "slate" },
        { label: "Well Slope (-dV/dr)", value: "Pulls inward", tone: "green" },
      ]}
      explanation="Because gravity is always attractive, zero potential is defined at infinity. Moving closer to the planet means falling down into a deeper negative energy well; escaping requires supplying +|V| energy per kilogram."
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="120" y1="70" x2="680" y2="70" stroke="#94A3B8" strokeDasharray="5 4" />
        <text x="676" y="60" textAnchor="end" fontSize="10" fontWeight="700" fill="#64748B">V = 0 (Infinity)</text>
        <path d={wellPts} fill="none" stroke="#1B3B8C" strokeWidth="3" />
        <line x1={probeX} y1="70" x2={probeX} y2={probeY} stroke="#B45309" strokeDasharray="4 3" strokeWidth="1.8" />
        <circle cx={probeX} cy={probeY} r="9" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
        <text x={probeX} y={probeY + 24} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">
          V = {vPot.toFixed(1)} MJ/kg
        </text>
        <circle cx="96" cy="176" r="24" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="96" y="180" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">Earth</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 6.4 (Sim 1): Newton's Orbital Cannon & Escape Velocity
// ---------------------------------------------------------------------------

export function EscapeVelocitySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [launchKmS, setLaunchKmS] = useState(7.9);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const vOrb = 7.91;
  const vEsc = 11.19;
  const regime =
    launchKmS < 7.6
      ? "Sub-Orbital Impact"
      : launchKmS < 8.3
        ? "Circular Orbit (v_o)"
        : launchKmS < vEsc
          ? "Elliptical Orbit"
          : "Escape Trajectory (v >= v_e)";

  const cx = 380;
  const cy = 152;
  const rPlanet = 48;
  const theta = time * (1.2 + launchKmS * 0.08);
  const ecc = launchKmS < vOrb ? 0.35 : launchKmS < vEsc ? Math.min(0.65, (launchKmS - vOrb) * 0.2) : 1.1;

  const rPx =
    launchKmS >= vEsc
      ? Math.min(200, 66 + (theta % 6) * 28)
      : launchKmS < 7.6
        ? Math.max(rPlanet, 68 - (theta % 2.5) * 14)
        : 68 / (1 - ecc * Math.cos(theta) * 0.55);

  const px = cx + rPx * Math.sin(theta);
  const py = cy - rPx * Math.cos(theta);

  return (
    <PhysicsSimulationCard
      code="6.4"
      title="Newton's Orbital Cannon & Escape Velocity"
      subtitle="Slide launch speed from sub-orbital impact through circular orbit (7.9 km/s) and ellipse up to escape velocity (11.2 km/s)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setLaunchKmS(7.9);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Launch Speed" value={launchKmS} min={5.0} max={13.0} step={0.1} unit="km/s" onChange={setLaunchKmS} />
      }
      formulaReadout={`v_o = sqrt(GM/R) = 7.91 km/s  |  v_e = sqrt(2) v_o = 11.19 km/s  |  v = ${launchKmS.toFixed(1)} km/s`}
      metrics={[
        { label: "Launch Speed", value: `${launchKmS.toFixed(1)} km/s`, tone: "cobalt" },
        { label: "Trajectory Type", value: regime, tone: launchKmS >= vEsc ? "amber" : launchKmS >= 7.6 ? "green" : "slate" },
        { label: "Circular Orbit (v_o)", value: "7.91 km/s", tone: "green" },
        { label: "Escape Speed (v_e)", value: "11.19 km/s", tone: "amber" },
      ]}
      explanation="An orbiting spacecraft is constantly falling toward Earth, yet moving sideways fast enough that Earth's surface curves away underneath it. Reaching sqrt(2) * v_o = 11.2 km/s breaks free completely."
    >
      <svg viewBox="0 0 760 304" className="block h-auto w-full bg-[#FFFFFF]">
        <circle cx={cx} cy={cy} r={rPlanet} fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Earth</text>
        {/* Reference circular ring */}
        <circle cx={cx} cy={cy} r="68" fill="none" stroke="#15803D" strokeDasharray="4 4" opacity="0.65" />
        {launchKmS >= 7.6 && launchKmS < vEsc && (
          <ellipse
            cx={cx}
            cy={cy - (ecc * 32)}
            rx={68 + ecc * 28}
            ry={68 + ecc * 52}
            fill="none"
            stroke="#1B3B8C"
            strokeWidth="2"
          />
        )}
        <circle cx={px} cy={py} r="7" fill={launchKmS >= vEsc ? "#B45309" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="2" />
        <text x="380" y="286" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={launchKmS >= vEsc ? "#B45309" : "#15803D"}>
          {regime}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 6.4 (Sim 2): Geostationary vs. Low Earth Orbit Satellite
// ---------------------------------------------------------------------------

export function SatelliteOrbitSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [showLeo, setShowLeo] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1);

  const cx = 380;
  const cy = 152;
  const earthAngle = time * 0.45;
  const geoAngle = earthAngle; // synced 24h period!
  const leoAngle = earthAngle * 14.5; // ~95 min orbit (~15x faster)

  const geoR = 116;
  const leoR = 64;

  const gx = cx + geoR * Math.cos(geoAngle);
  const gy = cy - geoR * Math.sin(geoAngle);
  const lx = cx + leoR * Math.cos(leoAngle);
  const ly = cy - leoR * Math.sin(leoAngle);
  const markerX = cx + 40 * Math.cos(earthAngle);
  const markerY = cy - 40 * Math.sin(earthAngle);

  return (
    <PhysicsSimulationCard
      code="6.4"
      title="Geostationary vs. Low Earth Orbit Satellite"
      subtitle="See how a geostationary satellite stays locked above one ground dish while a Low Earth Orbit (LEO) satellite races around every 95 minutes."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setShowLeo(true);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#475569]">
            Notice the straight radial lock line between the equatorial ground station and the amber geostationary satellite.
          </p>
          <SimModeButton active={showLeo} onClick={() => setShowLeo((v) => !v)}>
            {showLeo ? "LEO Satellite ON" : "Show LEO Satellite"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`GEO: T = 24.0 h, h = 35,786 km, v = 3.07 km/s  |  LEO: T ~ 1.58 h, h ~ 550 km, v ~ 7.59 km/s`}
      metrics={[
        { label: "GEO Altitude", value: "35,786 km", tone: "amber" },
        { label: "GEO Period", value: "24.0 hours (locked)", tone: "green" },
        { label: "LEO Altitude", value: "~550 km", tone: "cobalt" },
        { label: "LEO Orbits / Day", value: "~14.5 orbits", tone: "slate" },
      ]}
      explanation="By Kepler's Third Law (T^2 ~ r^3), a satellite placed at 35,786 km above the equator takes exactly 24 hours per orbit—matching Earth's spin so ground antennas never have to move."
    >
      <svg viewBox="0 0 760 304" className="block h-auto w-full bg-[#FFFFFF]">
        <circle cx={cx} cy={cy} r={geoR} fill="none" stroke="#B45309" strokeDasharray="5 4" strokeWidth="1.5" />
        {showLeo && (
          <circle cx={cx} cy={cy} r={leoR} fill="none" stroke="#1B3B8C" strokeDasharray="3 3" strokeWidth="1.5" />
        )}
        <circle cx={cx} cy={cy} r="40" fill="#EFF4FC" stroke="#15803D" strokeWidth="2.2" />
        {/* Ground station radial line to GEO */}
        <line x1={markerX} y1={markerY} x2={gx} y2={gy} stroke="#B45309" strokeWidth="1.6" strokeDasharray="3 3" />
        <circle cx={markerX} cy={markerY} r="4.5" fill="#15803D" />

        {/* GEO Satellite */}
        <rect x={gx - 8} y={gy - 8} width="16" height="16" rx="3" fill="#B45309" stroke="#FFFFFF" strokeWidth="1.5" />
        {/* LEO Satellite */}
        {showLeo && (
          <circle cx={lx} cy={ly} r="6.5" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="1.5" />
        )}
        <text x="585" y="102" fontSize="11" fontWeight="700" fill="#B45309">Amber: Geostationary (24 h)</text>
        <text x="585" y="122" fontSize="11" fontWeight="700" fill="#1B3B8C">Blue: Low Earth Orbit (~95 min)</text>
        <text x="585" y="142" fontSize="11" fontWeight="700" fill="#15803D">Green Dot: Ground Station</text>
      </svg>
    </PhysicsSimulationCard>
  );
}
