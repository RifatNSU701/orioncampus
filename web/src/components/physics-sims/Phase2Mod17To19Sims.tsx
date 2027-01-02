"use client";

import { useState } from "react";
import type { PhysicsSpeed } from "@/components/PhysicsVisualizerControls";
import {
  PhysicsSimulationCard,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

const R_RYDBERG = 1.097373e7;
const COMPTON_PM = 2.4263; // h / (m_e c) in pm
const H_EV_S = 4.135668e-15;

// ---------------------------------------------------------------------------
// 17.1: Electromagnetic Wave & Huygens' Wavefront Construction
// ---------------------------------------------------------------------------

export function EmWaveHuygensSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"em" | "huygens">("em");
  const [freqScale, setFreqScale] = useState(1.0);
  const [nMedium, setNMedium] = useState(1.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const phase = time * 2.2 * freqScale;
  const waveletR = ((time * 28) % 62) + 8;

  const ePts = Array.from({ length: 72 }).map((_, i) => {
    const x = 60 + (i / 71) * 640;
    const y = 132 - Math.sin((i / 71) * Math.PI * 4 * freqScale - phase) * 66;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const bPts = Array.from({ length: 72 }).map((_, i) => {
    const s = Math.sin((i / 71) * Math.PI * 4 * freqScale - phase);
    const x = 60 + (i / 71) * 640 + s * 28;
    const y = 132 + s * 32;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="17.1"
      title="Electromagnetic Wave & Huygens' Wavefront Construction"
      subtitle="Toggle an orthogonal E perp B light wave propagating at c versus Huygens' secondary circular wavelets bending into a slower medium."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("em");
        setFreqScale(1.0);
        setNMedium(1.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "em"} onClick={() => setMode("em")}>EM Wave (E perp B)</SimModeButton>
            <SimModeButton active={mode === "huygens"} onClick={() => setMode("huygens")}>Huygens Wavelets</SimModeButton>
          </div>
          {mode === "em" ? (
            <SimSlider label="Frequency Multiplier" value={freqScale} min={0.6} max={2.0} step={0.1} unit="x" onChange={setFreqScale} />
          ) : (
            <SimSlider label="Lower Medium Index (n2)" value={nMedium} min={1.1} max={2.2} step={0.05} unit="" onChange={setNMedium} />
          )}
        </div>
      }
      formulaReadout={
        mode === "em"
          ? `c = 1 / sqrt(mu0 eps0) = 3.00 x10^8 m/s  |  E perp B perp direction of motion  |  E / B = c`
          : `v2 = c / n2 = ${(3 / nMedium).toFixed(2)} x10^8 m/s  |  Wavelet radius ratio r2/r1 = 1/n2 = ${(1 / nMedium).toFixed(2)}`
      }
      metrics={
        mode === "em"
          ? [
              { label: "Wave Speed", value: "3.00 x10^8 m/s", tone: "cobalt" },
              { label: "Angle (E to B)", value: "90 deg always", tone: "green" },
              { label: "Wave Type", value: "Transverse EM", tone: "slate" },
              { label: "Relative Freq", value: `${freqScale.toFixed(1)}x`, tone: "amber" },
            ]
          : [
              { label: "Speed in Air", value: "3.00 x10^8 m/s", tone: "cobalt" },
              { label: "Speed in Medium", value: `${(3 / nMedium).toFixed(2)} x10^8 m/s`, tone: "amber" },
              { label: "Index (n2)", value: nMedium.toFixed(2), tone: "slate" },
              { label: "Wavelet Ratio", value: (1 / nMedium).toFixed(2), tone: "green" },
            ]
      }
      explanation={
        mode === "em"
          ? "A changing electric field generates a perpendicular magnetic field, which in turn regenerates the electric field. Self-sustaining transverse waves travel through empty space at speed c."
          : "Every point on a wavefront acts as a source of circular secondary wavelets. Inside a denser medium (n2 > 1), wavelets expand slower (r2 = r1 / n2), tilting the common tangent wavefront toward the normal."
      }
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "em" ? (
          <>
            <line x1="50" y1="132" x2="715" y2="132" stroke="#0F172A" strokeWidth="1.8" />
            <text x="712" y="120" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0F172A">Propagation (c) -&gt;</text>
            {/* Vertical E-field arrows */}
            {Array.from({ length: 17 }).map((_, i) => {
              const x = 60 + i * 40;
              const y = 132 - Math.sin((i / 16) * Math.PI * 4 * freqScale - phase) * 66;
              return <line key={`e-${i}`} x1={x} y1="132" x2={x} y2={y} stroke="#1B3B8C" strokeWidth="1.5" opacity="0.6" />;
            })}
            <polyline points={ePts} fill="none" stroke="#1B3B8C" strokeWidth="3" />
            <polyline points={bPts} fill="none" stroke="#B45309" strokeWidth="2.6" strokeDasharray="6 3" />
            <text x="72" y="42" fontSize="11" fontWeight="700" fill="#1B3B8C">Solid Cobalt: Electric Field (E, vertical)</text>
            <text x="72" y="232" fontSize="11" fontWeight="700" fill="#B45309">Dashed Amber: Magnetic Field (B, horizontal depth)</text>
          </>
        ) : (
          <>
            <rect x="40" y="16" width="680" height="112" fill="#FAF9F6" />
            <rect x="40" y="128" width="680" height="112" fill="#EFF4FC" />
            <line x1="40" y1="128" x2="720" y2="128" stroke="#0F172A" strokeWidth="2.2" />
            {/* Secondary Huygens wavelets along interface */}
            {[180, 260, 340, 420, 500].map((cx, i) => {
              const rMed = Math.max(8, (waveletR + i * 10) / nMedium);
              return (
                <g key={cx}>
                  <circle cx={cx} cy="128" r="4" fill="#0F172A" />
                  <path
                    d={`M ${cx - rMed} 128 A ${rMed} ${rMed} 0 0 0 ${cx + rMed} 128`}
                    fill="none"
                    stroke="#1B3B8C"
                    strokeWidth="1.8"
                  />
                </g>
              );
            })}
            {/* Incident tilted wavefront */}
            <line x1="160" y1="42" x2="540" y2="126" stroke="#15803D" strokeWidth="2.8" />
            {/* Refracted envelope tangent (shallower tilt inside denser medium) */}
            <line x1="180" y1={128 + (waveletR / nMedium)} x2="500" y2={128 + ((waveletR + 40) / nMedium)} stroke="#B45309" strokeWidth="2.8" />
            <text x="64" y="42" fontSize="11" fontWeight="700" fill="#475569">Air (n1 = 1.00, faster)</text>
            <text x="64" y="220" fontSize="11" fontWeight="700" fill="#1B3B8C">Medium (n2 = {nMedium.toFixed(2)}, slower wavelets)</text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 17.2: Young's Double-Slit Interference Lab
// ---------------------------------------------------------------------------

export function YoungDoubleSlitSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [lambdaNm, setLambdaNm] = useState(550);
  const [slitMm, setSlitMm] = useState(0.5);
  const [distM, setDistM] = useState(1.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const betaMm = ((lambdaNm * 1e-9) * distM) / (slitMm * 1e-3) * 1000;
  const waveColor =
    lambdaNm < 490 ? "#2563EB" : lambdaNm < 565 ? "#15803D" : lambdaNm < 605 ? "#CA8A04" : "#DC2626";
  const ringStep = 28;
  const phasePx = (time * 34) % ringStep;
  const yS1 = 132 - Math.min(48, Math.max(18, slitMm * 48));
  const yS2 = 132 + Math.min(48, Math.max(18, slitMm * 48));

  return (
    <PhysicsSimulationCard
      code="17.2"
      title="Young's Double-Slit Interference Lab"
      subtitle="Watch coherent circular wave crests from S1 and S2 overlap onto the screen, creating bright/dark fringes spaced by beta = lambda D / d."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setLambdaNm(550);
        setSlitMm(0.5);
        setDistM(1.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-3">
          <SimSlider label="Wavelength (lambda)" value={lambdaNm} min={400} max={700} step={10} unit="nm" onChange={setLambdaNm} />
          <SimSlider label="Slit Spacing (d)" value={slitMm} min={0.2} max={1.0} step={0.05} unit="mm" onChange={setSlitMm} />
          <SimSlider label="Screen Distance (D)" value={distM} min={0.5} max={3.0} step={0.1} unit="m" onChange={setDistM} />
        </div>
      }
      formulaReadout={`beta = lambda D / d = ${betaMm.toFixed(2)} mm  (Bright fringes where path diff = n lambda)`}
      metrics={[
        { label: "Fringe Width (beta)", value: `${betaMm.toFixed(2)} mm`, tone: "green" },
        { label: "Wavelength", value: `${lambdaNm} nm`, tone: "cobalt" },
        { label: "Slit Spacing (d)", value: `${slitMm.toFixed(2)} mm`, tone: "slate" },
        { label: "Screen Distance (D)", value: `${distM.toFixed(1)} m`, tone: "amber" },
      ]}
      explanation="Where crest meets crest (path difference n lambda), waves reinforce into bright fringes. Where crest meets trough ((n + 1/2) lambda), they cancel into dark bands. Wider spacing beta occurs for longer lambda, larger D, or narrower d."
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Barrier with two slits */}
        <rect x="148" y="16" width="12" height={yS1 - 24} fill="#0F172A" />
        <rect x="148" y={yS1 + 8} width="12" height={yS2 - yS1 - 16} fill="#0F172A" />
        <rect x="148" y={yS2 + 8} width="12" height={240 - yS2} fill="#0F172A" />
        {/* Expanding wave arcs from S1 & S2 */}
        <clipPath id="yd-clip">
          <rect x="160" y="16" width="440" height="232" />
        </clipPath>
        <g clipPath="url(#yd-clip)">
          {Array.from({ length: 16 }).map((_, i) => {
            const r = i * ringStep + phasePx;
            return (
              <g key={i} fill="none" stroke={waveColor} strokeWidth="1.2" opacity="0.35">
                <circle cx="160" cy={yS1} r={r} />
                <circle cx="160" cy={yS2} r={r} />
              </g>
            );
          })}
        </g>
        {/* Observation Screen intensity pattern */}
        {Array.from({ length: 76 }).map((_, i) => {
          const y = 20 + i * 3;
          const dyMm = ((y - 132) / 14);
          const intensity = Math.pow(Math.cos((Math.PI * dyMm) / Math.max(0.4, betaMm)), 2);
          return <rect key={i} x="600" y={y} width="26" height="3.2" fill={waveColor} opacity={0.08 + intensity * 0.92} />;
        })}
        <rect x="600" y="20" width="26" height="228" fill="none" stroke="#0F172A" strokeWidth="1.8" />
        {/* Intensity Curve */}
        <polyline
          points={Array.from({ length: 76 }).map((_, i) => {
            const y = 20 + i * 3;
            const dyMm = ((y - 132) / 14);
            const intensity = Math.pow(Math.cos((Math.PI * dyMm) / Math.max(0.4, betaMm)), 2);
            return `${(634 + intensity * 84).toFixed(1)},${y}`;
          }).join(" ")}
          fill="none"
          stroke="#1B3B8C"
          strokeWidth="2.2"
        />
        <text x="676" y="256" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">Intensity Profile</text>
        <text x="142" y={yS1 + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#0F172A">S1</text>
        <text x="142" y={yS2 + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#0F172A">S2</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 17.3: Single-Slit Diffraction & Diffraction Grating Orders
// ---------------------------------------------------------------------------

export function DiffractionGratingSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"single" | "grating">("single");
  const [lambdaNm, setLambdaNm] = useState(540);
  const [slitUm, setSlitUm] = useState(2.5);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const lNow = playing ? 420 + 240 * (0.5 + 0.5 * Math.sin(time)) : lambdaNm;
  const sinMin = Math.min(1, (lNow * 1e-9) / (slitUm * 1e-6));
  const firstOrderDeg = (Math.asin(sinMin) * 180) / Math.PI;
  const waveColor = lNow < 490 ? "#2563EB" : lNow < 565 ? "#15803D" : lNow < 605 ? "#CA8A04" : "#DC2626";

  const pts = Array.from({ length: 181 }).map((_, i) => {
    const thetaDeg = -45 + i * 0.5;
    const thRad = (thetaDeg * Math.PI) / 180;
    const beta = (Math.PI * (slitUm * 1e-6) * Math.sin(thRad)) / (lNow * 1e-9);
    let intensity = 1;
    if (mode === "single") {
      intensity = Math.abs(beta) < 0.01 ? 1 : Math.pow(Math.sin(beta) / beta, 2);
    } else {
      const N = 8;
      const num = Math.sin(N * beta);
      const den = Math.sin(beta);
      intensity = Math.abs(den) < 0.02 ? 1 : Math.pow(num / (N * den), 2);
    }
    return `${(70 + (i / 180) * 620).toFixed(1)},${(222 - intensity * 168).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="17.3"
      title="Single-Slit Diffraction & Diffraction Grating Orders"
      subtitle="Compare the broad central envelope of single-slit diffraction against the razor-sharp spectral orders of a multi-slit grating."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("single");
        setLambdaNm(540);
        setSlitUm(2.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "single"} onClick={() => setMode("single")}>Single Slit (a)</SimModeButton>
            <SimModeButton active={mode === "grating"} onClick={() => setMode("grating")}>Grating (8 Slits, d)</SimModeButton>
          </div>
          <SimSlider label="Wavelength (lambda)" value={lNow} min={400} max={700} step={10} unit="nm" onChange={(v) => { setPlaying(false); setLambdaNm(v); }} />
          <SimSlider label={mode === "single" ? "Slit Width (a)" : "Grating Pitch (d)"} value={slitUm} min={1.2} max={5.0} step={0.1} unit="um" onChange={setSlitUm} />
        </div>
      }
      formulaReadout={
        mode === "single"
          ? `a sin(theta) = n lambda  ->  1st Minimum at theta = +- ${firstOrderDeg.toFixed(1)} deg`
          : `d sin(theta) = n lambda  ->  1st Principal Order at theta = +- ${firstOrderDeg.toFixed(1)} deg`
      }
      metrics={[
        { label: "Mode", value: mode === "single" ? "Single Slit" : "Grating (N=8)", tone: "cobalt" },
        { label: mode === "single" ? "1st Min Angle" : "1st Order Peak", value: `+-${firstOrderDeg.toFixed(1)} deg`, tone: "green" },
        { label: "Wavelength", value: `${lNow.toFixed(0)} nm`, tone: "amber" },
        { label: "Aperture Size", value: `${slitUm.toFixed(1)} um`, tone: "slate" },
      ]}
      explanation={
        mode === "single"
          ? "A single slit spreads light into a wide bright central maximum twice as broad as the side fringes, with dark minima at a sin(theta) = n lambda."
          : "Adding more equally spaced slits sharpens constructive interference into narrow, intense spectral spikes used in spectrometers to fingerprint elements."
      }
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="70" y1="222" x2="690" y2="222" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="380" y1="42" x2="380" y2="222" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.5" />
        <polyline points={pts} fill="none" stroke={waveColor} strokeWidth="2.8" />
        <text x="380" y="244" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">
          Diffraction Angle theta (-45 deg to +45 deg) | n = 0 Central Maximum at 0 deg
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 17.4: Polarization, Malus's Law & Brewster's Angle
// ---------------------------------------------------------------------------

export function PolarizationBrewsterSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"malus" | "brewster">("malus");
  const [thetaDeg, setThetaDeg] = useState(45);
  const [nGlass, setNGlass] = useState(1.52);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const thNow = mode === "malus" && playing ? (time * 60) % 180 : thetaDeg;
  const transmitted = Math.pow(Math.cos((thNow * Math.PI) / 180), 2) * 100;
  const brewsterDeg = (Math.atan(nGlass) * 180) / Math.PI;
  const brewsterRad = (brewsterDeg * Math.PI) / 180;
  const refractRad = ((90 - brewsterDeg) * Math.PI) / 180;

  return (
    <PhysicsSimulationCard
      code="17.4"
      title="Polarization, Malus's Law & Brewster's Angle"
      subtitle="Rotate the analyzer sheet to trace transmitted intensity I = I0 cos^2(theta), or inspect Brewster reflection polarization."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMode("malus");
        setThetaDeg(45);
        setNGlass(1.52);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "malus"} onClick={() => setMode("malus")}>Malus&apos;s Law</SimModeButton>
            <SimModeButton active={mode === "brewster"} onClick={() => setMode("brewster")}>Brewster&apos;s Angle</SimModeButton>
          </div>
          {mode === "malus" ? (
            <SimSlider label="Analyzer Angle (theta)" value={thNow} min={0} max={180} step={1} unit="deg" onChange={(v) => { setPlaying(false); setThetaDeg(v); }} />
          ) : (
            <SimSlider label="Surface Refractive Index (n)" value={nGlass} min={1.3} max={2.0} step={0.01} unit="" onChange={setNGlass} />
          )}
        </div>
      }
      formulaReadout={
        mode === "malus"
          ? `I = I0 cos^2(${thNow.toFixed(0)} deg) = ${transmitted.toFixed(1)}% of polarized I0`
          : `tan(theta_p) = n = ${nGlass.toFixed(2)}  ->  Brewster Angle theta_p = ${brewsterDeg.toFixed(1)} deg (90 deg between rays)`
      }
      metrics={
        mode === "malus"
          ? [
              { label: "Transmitted (I/I0)", value: `${transmitted.toFixed(1)}%`, tone: transmitted < 5 ? "amber" : "green" },
              { label: "Analyzer Angle", value: `${thNow.toFixed(0)} deg`, tone: "cobalt" },
              { label: "Extinction Angle", value: "90 deg (0%)", tone: "slate" },
              { label: "Polarizer Axis", value: "Vertical (0 deg)", tone: "slate" },
            ]
          : [
              { label: "Brewster Angle", value: `${brewsterDeg.toFixed(1)} deg`, tone: "green" },
              { label: "Reflected Ray", value: "100% Polarized", tone: "cobalt" },
              { label: "Refracted Angle", value: `${(90 - brewsterDeg).toFixed(1)} deg`, tone: "slate" },
              { label: "Ray Separation", value: "90.0 deg exact", tone: "amber" },
            ]
      }
      explanation={
        mode === "malus"
          ? "After vertical polarization passes light oscillating strictly vertically, a second analyzer tilted by theta transmits only the aligned amplitude component cos(theta), yielding intensity proportional to cos^2(theta)."
          : "At Brewster's angle tan(theta_p) = n, reflected and refracted rays meet at exactly 90 deg. Reflected glare becomes completely polarized parallel to the surface, which is why polarized sunglasses block horizontal road glare."
      }
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "malus" ? (
          <>
            <line x1="60" y1="125" x2="700" y2="125" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.6" />
            {/* Vertical polarizer */}
            <rect x="240" y="54" width="22" height="142" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
            <line x1="251" y1="68" x2="251" y2="182" stroke="#1B3B8C" strokeWidth="2" />
            <text x="251" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Polarizer (0 deg)</text>
            {/* Rotatable Analyzer */}
            <rect x="440" y="54" width="22" height="142" rx="4" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.4" />
            <g transform={`translate(451 125) rotate(${thNow})`}>
              <line x1="0" y1="-56" x2="0" y2="56" stroke="#B45309" strokeWidth="3" />
            </g>
            <text x="451" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Analyzer ({thNow.toFixed(0)} deg)</text>
            {/* Light beam strength indicator */}
            <rect x="462" y="108" width="180" height="34" fill="#15803D" opacity={Math.max(0.03, transmitted / 100)} />
            <text x="552" y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill={transmitted > 45 ? "#FFFFFF" : "#0F172A"}>
              I = {transmitted.toFixed(0)}%
            </text>
          </>
        ) : (
          <>
            <rect x="40" y="128" width="680" height="106" fill="#EFF4FC" />
            <line x1="40" y1="128" x2="720" y2="128" stroke="#0F172A" strokeWidth="2.2" />
            <line x1="380" y1="22" x2="380" y2="232" stroke="#94A3B8" strokeDasharray="5 4" />
            {/* Incident unpolarized */}
            <line x1={380 - 110 * Math.sin(brewsterRad)} y1={128 - 110 * Math.cos(brewsterRad)} x2="380" y2="128" stroke="#475569" strokeWidth="3" />
            {/* Reflected polarized */}
            <line x1="380" y1="128" x2={380 + 110 * Math.sin(brewsterRad)} y2={128 - 110 * Math.cos(brewsterRad)} stroke="#15803D" strokeWidth="3" />
            {/* Refracted ray at 90 deg from reflected */}
            <line x1="380" y1="128" x2={380 + 100 * Math.sin(refractRad)} y2={128 + 100 * Math.cos(refractRad)} stroke="#1B3B8C" strokeWidth="3" />
            <text x="560" y="72" fontSize="11" fontWeight="700" fill="#15803D">100% Polarized Glare</text>
            <text x="560" y="182" fontSize="11" fontWeight="700" fill="#1B3B8C">90 deg to reflected ray</text>
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.1: Michelson-Morley Interferometer & Invariant Speed of Light
// ---------------------------------------------------------------------------

export function MichelsonMorleySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [frameBeta, setFrameBeta] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  // Speed of light c is invariant in ALL inertial frames -> both arms take identical time!
  const trip = (time * 0.72) % 2;
  const armDist = trip <= 1 ? trip : 2 - trip; // 0 -> 1 -> 0
  const horizX = 380 + armDist * 165;
  const vertY = 148 - armDist * 105;

  return (
    <PhysicsSimulationCard
      code="18.1"
      title="Michelson-Morley Interferometer & Invariant Speed of Light"
      subtitle="Slide observer frame speed v/c and watch split light pulses return along both perpendicular arms simultaneously with zero fringe shift."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setFrameBeta(0.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Observer Frame Speed (v / c)" value={frameBeta} min={0} max={0.9} step={0.05} unit="c" onChange={setFrameBeta} />
      }
      formulaReadout={`Observed light speed = c = 3.00 x10^8 m/s (NOT c +- ${frameBeta.toFixed(2)}c)  |  Fringe Shift = 0.00`}
      metrics={[
        { label: "Frame Speed", value: `${frameBeta.toFixed(2)} c`, tone: "amber" },
        { label: "Arm Speed (Both)", value: "1.00 c exact", tone: "cobalt" },
        { label: "Phase Difference", value: "0.00 rad", tone: "green" },
        { label: "Fringe Shift", value: "Zero (Null Result)", tone: "green" },
      ]}
      explanation="If a luminous ether existed, motion at speed v would delay one arm relative to the other and shift the interference fringes. Michelson and Morley measured zero shift, proving c is identical for all inertial observers."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Beam splitter */}
        <line x1="358" y1="170" x2="402" y2="126" stroke="#1B3B8C" strokeWidth="4" />
        {/* Arm paths */}
        <line x1="160" y1="148" x2="545" y2="148" stroke="#E2E8F0" strokeWidth="3" />
        <line x1="380" y1="43" x2="380" y2="215" stroke="#E2E8F0" strokeWidth="3" />
        {/* Mirrors */}
        <rect x="545" y="122" width="10" height="52" fill="#0F172A" />
        <rect x="354" y="33" width="52" height="10" fill="#0F172A" />
        {/* Synchronized Pulses */}
        <circle cx={horizX} cy="148" r="8" fill="#15803D" />
        <circle cx="380" cy={vertY} r="8" fill="#B45309" />
        {/* Detector & Source */}
        <rect x="116" y="132" width="44" height="32" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="138" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">Laser</text>
        <rect x="348" y="212" width="64" height="24" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
        <text x="380" y="228" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Shift: 0</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.2 (Sim 1): Relativistic Light-Clock Time Dilation
// ---------------------------------------------------------------------------

export function LightClockDilationSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [beta, setBeta] = useState(0.6);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const cycleRest = (time * 0.85) % 2;
  const yRest = 190 - (cycleRest <= 1 ? cycleRest : 2 - cycleRest) * 116;

  // Moving clock takes gamma times longer per round trip
  const cycleMov = ((time * 0.85) / gamma) % 2;
  const yMov = 190 - (cycleMov <= 1 ? cycleMov : 2 - cycleMov) * 116;
  const shipX = 360 + ((time * 52 * beta) % 260);

  return (
    <PhysicsSimulationCard
      code="18.2"
      title="Relativistic Light-Clock Time Dilation"
      subtitle="Compare a stationary photon bouncing vertically against a moving spaceship photon traveling a longer diagonal path at the same speed c."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setBeta(0.6);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Spaceship Speed (v / c)" value={beta} min={0} max={0.95} step={0.05} unit="c" onChange={setBeta} />
      }
      formulaReadout={`gamma = 1 / sqrt(1 - v^2/c^2) = ${gamma.toFixed(3)}  |  t = gamma t0 = ${gamma.toFixed(2)} s (per 1.00 s proper)`}
      metrics={[
        { label: "Lorentz Factor (gamma)", value: gamma.toFixed(3), tone: "cobalt" },
        { label: "Spaceship Speed", value: `${beta.toFixed(2)} c`, tone: "amber" },
        { label: "Dilated Time (t)", value: `${gamma.toFixed(2)} s`, tone: "green" },
        { label: "Moving Clock Rate", value: `${(100 / gamma).toFixed(0)}% of rest`, tone: "slate" },
      ]}
      explanation="Because light travels at the exact same speed c in every frame, the photon bouncing inside a moving mirror clock traces a longer diagonal path and therefore ticks slower by factor gamma."
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Rest clock */}
        <text x="150" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">Stationary Clock (t0)</text>
        <rect x="115" y="62" width="70" height="10" rx="2" fill="#0F172A" />
        <rect x="115" y="192" width="70" height="10" rx="2" fill="#0F172A" />
        <line x1="150" y1="74" x2="150" y2="190" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.6" />
        <circle cx="150" cy={yRest} r="7" fill="#1B3B8C" />

        {/* Moving clock */}
        <text x="510" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">Moving Clock (v = {beta.toFixed(2)}c, ticks slower)</text>
        <line x1="360" y1="190" x2={Math.min(680, 360 + 180 * beta)} y2="74" stroke="#B45309" strokeDasharray="5 3" strokeWidth="2" />
        <rect x={shipX - 35} y="62" width="70" height="10" rx="2" fill="#0F172A" />
        <rect x={shipX - 35} y="192" width="70" height="10" rx="2" fill="#0F172A" />
        <circle cx={shipX} cy={yMov} r="7" fill="#15803D" />
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.2 (Sim 2): Length Contraction & Mass-Energy Equivalence
// ---------------------------------------------------------------------------

export function LengthContractionEnergySim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [beta, setBeta] = useState(0.75);
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const b = playing ? 0.1 + 0.85 * (0.5 + 0.5 * Math.sin(time)) : beta;
  const gamma = 1 / Math.sqrt(1 - b * b);
  const lFrac = 1 / gamma;
  const eRest = 1.0; // normalized mc^2
  const eTotal = gamma;
  const eKin = eTotal - eRest;

  return (
    <PhysicsSimulationCard
      code="18.2"
      title="Length Contraction & Mass-Energy Equivalence (E = mc^2)"
      subtitle="Accelerate a spacecraft toward light speed to watch its length contract L = L0 / gamma while kinetic energy surges far past rest energy."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setBeta(0.75);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Speed Ratio (v / c)" value={b} min={0} max={0.96} step={0.02} unit="c" onChange={(v) => { setPlaying(false); setBeta(v); }} />
      }
      formulaReadout={`L = L0 / gamma = ${(lFrac * 100).toFixed(1)}% L0  |  E_tot = gamma mc^2 = ${eTotal.toFixed(2)} mc^2  |  K = ${eKin.toFixed(2)} mc^2`}
      metrics={[
        { label: "Contracted Length", value: `${(lFrac * 100).toFixed(1)}% L0`, tone: "cobalt" },
        { label: "Lorentz Factor", value: gamma.toFixed(2), tone: "slate" },
        { label: "Rest Energy (mc^2)", value: "1.00 mc^2", tone: "green" },
        { label: "Relativistic K", value: `${eKin.toFixed(2)} mc^2`, tone: "amber" },
      ]}
      explanation="Moving objects shrink purely along their direction of travel (height stays constant). As v approaches c, gamma shoots toward infinity, demanding infinite kinetic energy to reach light speed."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Rest outline */}
        <rect x="80" y="76" width="240" height="58" rx="12" fill="none" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="2" />
        <text x="200" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">Rest Length L0 (100%)</text>
        {/* Contracted craft */}
        <rect x="80" y="76" width={240 * lFrac} height="58" rx="12" fill="#1B3B8C" />
        <text x={80 + (240 * lFrac) / 2} y="110" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
          {(lFrac * 100).toFixed(0)}%
        </text>
        {/* Energy Bars */}
        <rect x="440" y="156" width="80" height={Math.min(110, eRest * 28)} fill="#15803D" />
        <text x="480" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Rest 1.0</text>
        <rect x="560" y={184 - Math.min(140, eKin * 28)} width="80" height={Math.min(140, Math.max(4, eKin * 28))} fill="#B45309" />
        <text x="600" y={176 - Math.min(140, eKin * 28)} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">K = {eKin.toFixed(2)}</text>
        <line x1="410" y1="184" x2="680" y2="184" stroke="#0F172A" strokeWidth="1.8" />
        <text x="540" y="212" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Energy in units of m c^2</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.3: Photoelectric Effect & Stopping Potential Chamber
// ---------------------------------------------------------------------------

const METALS = [
  { key: "cs", name: "Cesium", phi: 2.14 },
  { key: "na", name: "Sodium", phi: 2.28 },
  { key: "zn", name: "Zinc", phi: 4.31 },
] as const;

export function PhotoelectricEffectSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [metalKey, setMetalKey] = useState<"cs" | "na" | "zn">("na");
  const [freqUnit, setFreqUnit] = useState(7.5); // x10^14 Hz
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const metal = METALS.find((m) => m.key === metalKey) ?? METALS[1];
  const photonEv = H_EV_S * freqUnit * 1e14;
  const kMax = Math.max(0, photonEv - metal.phi);
  const emits = photonEv > metal.phi;
  const f0Unit = metal.phi / (H_EV_S * 1e14);

  return (
    <PhysicsSimulationCard
      code="18.3"
      title="Photoelectric Effect & Stopping Potential Chamber"
      subtitle="Tune incoming photon frequency against metal work function phi_0. Electrons eject immediately only when h f > phi_0."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMetalKey("na");
        setFreqUnit(7.5);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-wrap gap-1.5">
            {METALS.map((m) => (
              <SimModeButton key={m.key} active={metalKey === m.key} onClick={() => setMetalKey(m.key)}>
                {m.name} ({m.phi} eV)
              </SimModeButton>
            ))}
          </div>
          <SimSlider label="Photon Frequency (f)" value={freqUnit} min={3.5} max={14.0} step={0.1} unit="x10^14 Hz" onChange={setFreqUnit} />
        </div>
      }
      formulaReadout={`K_max = h f - phi_0 = ${photonEv.toFixed(2)} - ${metal.phi.toFixed(2)} = ${kMax.toFixed(2)} eV  |  V0 = ${kMax.toFixed(2)} V`}
      metrics={[
        { label: "Photon Energy (hf)", value: `${photonEv.toFixed(2)} eV`, tone: "cobalt" },
        { label: "Threshold f0", value: `${f0Unit.toFixed(2)} x10^14 Hz`, tone: "slate" },
        { label: "K_max / Stopping V0", value: emits ? `${kMax.toFixed(2)} eV / V` : "0 (No Emission)", tone: emits ? "green" : "amber" },
        { label: "Target Metal", value: metal.name, tone: "slate" },
      ]}
      explanation="Light transfers energy in discrete photons of energy hf. If a single photon lacks the work function phi_0, zero electrons escape regardless of brightness. Excess energy becomes kinetic energy K_max = hf - phi_0."
    >
      <svg viewBox="0 0 760 242" className="block h-auto w-full bg-[#FFFFFF]">
        <rect x="200" y="54" width="22" height="134" rx="2" fill="#475569" />
        <rect x="538" y="54" width="22" height="134" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
        {/* Incoming photon pulses */}
        {[0, 0.33, 0.66].map((off) => {
          const f = (time * 0.55 + off) % 1;
          return <circle key={off} cx={60 + f * 140} cy={46 + f * 72} r="6" fill={freqUnit > 7.5 ? "#7C3AED" : freqUnit > 5.5 ? "#15803D" : "#DC2626"} />;
        })}
        {/* Ejected electrons */}
        {emits ? (
          [0, 0.25, 0.5, 0.75].map((off) => {
            const f = (time * (0.28 + kMax * 0.14) + off) % 1;
            return <circle key={off} cx={226 + f * 308} cy={88 + ((off * 120) % 72)} r="5" fill="#1B3B8C" />;
          })
        ) : (
          <text x="380" y="128" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
            Below threshold frequency f0 ({f0Unit.toFixed(2)} x10^14 Hz) - Zero electrons emitted
          </text>
        )}
        <text x="211" y="210" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Cathode ({metal.name})</text>
        <text x="549" y="210" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Collector</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.4 (Sim 1): Compton X-Ray Photon Scattering
// ---------------------------------------------------------------------------

export function ComptonScatteringSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [angleDeg, setAngleDeg] = useState(90);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const thDeg = playing ? 15 + 150 * (0.5 + 0.5 * Math.sin(time)) : angleDeg;
  const thRad = (thDeg * Math.PI) / 180;
  const lambda0 = 10.0; // pm incident X-ray
  const dLambda = COMPTON_PM * (1 - Math.cos(thRad));
  const lambdaOut = lambda0 + dLambda;
  const recoilRad = Math.atan2(Math.sin(thRad), lambdaOut / lambda0 - Math.cos(thRad));
  const recoilDeg = (recoilRad * 180) / Math.PI;

  return (
    <PhysicsSimulationCard
      code="18.4"
      title="Compton X-Ray Photon Scattering"
      subtitle="Scatter an X-ray photon (lambda_0 = 10.0 pm) off a stationary electron and observe exact wavelength shift Delta lambda = (h/mc)(1 - cos theta)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setAngleDeg(90);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Photon Scatter Angle (theta)" value={thDeg} min={10} max={180} step={2} unit="deg" onChange={(v) => { setPlaying(false); setAngleDeg(v); }} />
      }
      formulaReadout={`Delta lambda = 2.426 (1 - cos ${thDeg.toFixed(0)} deg) = ${dLambda.toFixed(2)} pm  |  lambda' = ${lambdaOut.toFixed(2)} pm`}
      metrics={[
        { label: "Wavelength Shift", value: `${dLambda.toFixed(2)} pm`, tone: "green" },
        { label: "Scattered lambda'", value: `${lambdaOut.toFixed(2)} pm`, tone: "cobalt" },
        { label: "Recoil Angle (phi)", value: `${recoilDeg.toFixed(1)} deg`, tone: "amber" },
        { label: "Max Shift (180 deg)", value: "4.85 pm", tone: "slate" },
      ]}
      explanation="In Compton scattering, a photon behaves like a billiard ball carrying momentum p = h/lambda. Giving kinetic energy to the recoiling electron lengthens the scattered photon wavelength by up to 2 lambda_C = 4.85 pm."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="120" y1="125" x2="620" y2="125" stroke="#CBD5E1" strokeDasharray="5 4" strokeWidth="1.5" />
        {/* Incident X-ray */}
        <line x1="120" y1="125" x2="368" y2="125" stroke="#1B3B8C" strokeWidth="3.2" />
        <text x="240" y="112" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">Incident: 10.0 pm</text>
        {/* Target electron */}
        <circle cx="380" cy="125" r="10" fill="#0F172A" />
        {/* Scattered photon */}
        <line x1="380" y1="125" x2={380 + 170 * Math.cos(thRad)} y2={125 - 108 * Math.sin(thRad)} stroke="#15803D" strokeWidth="3" />
        <text x={380 + 130 * Math.cos(thRad)} y={114 - 88 * Math.sin(thRad)} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">
          {lambdaOut.toFixed(1)} pm
        </text>
        {/* Recoil electron */}
        <line x1="380" y1="125" x2={380 + 130 * Math.cos(recoilRad)} y2={125 + 100 * Math.sin(recoilRad)} stroke="#B45309" strokeWidth="2.8" strokeDasharray="5 3" />
        <text x={380 + 115 * Math.cos(recoilRad)} y={144 + 86 * Math.sin(recoilRad)} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
          e- recoil ({recoilDeg.toFixed(0)} deg)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 18.4 (Sim 2): de Broglie Matter Wave & Heisenberg Uncertainty
// ---------------------------------------------------------------------------

export function DeBroglieUncertaintySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [velScale, setVelScale] = useState(5.0); // relative speed 1..10
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const lambdaPm = 727 / velScale; // scaled electron de Broglie wavelength (v in 10^6 m/s)
  const sigma = Math.max(24, 130 / velScale);
  const deltaP = velScale * 0.5;
  const pts = Array.from({ length: 120 }).map((_, i) => {
    const x = 60 + (i / 119) * 640;
    const dx = x - 380;
    const env = Math.exp(-(dx * dx) / (2 * sigma * sigma));
    const y = 132 - env * Math.cos((dx * velScale) / 14 - time * 3.2) * 78;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="18.4"
      title="de Broglie Matter Wave & Heisenberg Uncertainty"
      subtitle="Increase particle velocity/spread to shorten matter wavelength lambda = h/p and witness position-momentum squeezing."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setVelScale(5.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Electron Speed (v)" value={velScale} min={1.0} max={10.0} step={0.5} unit="x10^6 m/s" onChange={setVelScale} />
      }
      formulaReadout={`lambda = h / (m v) = ${lambdaPm.toFixed(0)} pm  |  Delta x * Delta p >= hbar / 2 (squeezing x widens p)`}
      metrics={[
        { label: "de Broglie lambda", value: `${lambdaPm.toFixed(0)} pm`, tone: "cobalt" },
        { label: "Position Spread dx", value: `+-${sigma.toFixed(0)} px`, tone: "green" },
        { label: "Momentum Spread dp", value: `${deltaP.toFixed(1)} units`, tone: "amber" },
        { label: "Product dx * dp", value: ">= hbar / 2", tone: "slate" },
      ]}
      explanation="Every moving particle carries wave properties with lambda = h/p. Localizing the wave packet tightly in space forces a mix of many wavelengths, widening momentum uncertainty dp so dx * dp >= hbar / 2 always holds."
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="60" y1="132" x2="700" y2="132" stroke="#CBD5E1" strokeWidth="1.6" />
        <polyline points={pts} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <text x="380" y="232" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
          Wave packet narrows as momentum rises (lambda = {lambdaPm.toFixed(0)} pm)
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 19.1: Rutherford Gold-Foil Scattering & Bohr Quantized Atom
// ---------------------------------------------------------------------------

export function RutherfordBohrSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [mode, setMode] = useState<"bohr" | "rutherford">("bohr");
  const [nShell, setNShell] = useState(2);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const rNm = nShell * nShell * 0.0529;
  const eEv = -13.6 / (nShell * nShell);
  const orbitR = 26 + nShell * 20;
  const theta = time * (2.6 / nShell);
  const prog = (time * 0.45) % 1;

  return (
    <PhysicsSimulationCard
      code="19.1"
      title="Rutherford Gold-Foil Scattering & Bohr Quantized Atom"
      subtitle="Toggle alpha particles deflecting off a dense positive nucleus versus Bohr quantized shells r_n = n^2 r_1 and E_n = -13.6/n^2 eV."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("bohr");
        setNShell(2);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-1.5">
            <SimModeButton active={mode === "bohr"} onClick={() => setMode("bohr")}>Bohr Orbits</SimModeButton>
            <SimModeButton active={mode === "rutherford"} onClick={() => setMode("rutherford")}>Gold-Foil Scattering</SimModeButton>
          </div>
          {mode === "bohr" && (
            <SimSlider label="Principal Quantum Number (n)" value={nShell} min={1} max={4} step={1} unit="" onChange={setNShell} />
          )}
        </div>
      }
      formulaReadout={
        mode === "bohr"
          ? `n = ${nShell}  |  r_n = ${rNm.toFixed(3)} nm  |  E_n = -13.6 / n^2 = ${eEv.toFixed(2)} eV`
          : `Most alpha particles pass straight through empty space; head-on shots rebound off tiny +Z nucleus`
      }
      metrics={
        mode === "bohr"
          ? [
              { label: "Shell Level (n)", value: `n = ${nShell}`, tone: "cobalt" },
              { label: "Orbit Radius", value: `${rNm.toFixed(3)} nm`, tone: "slate" },
              { label: "Energy (E_n)", value: `${eEv.toFixed(2)} eV`, tone: "green" },
              { label: "Angular Momentum", value: `${nShell} hbar`, tone: "amber" },
            ]
          : [
              { label: "Pass-Through", value: "~99.9%", tone: "green" },
              { label: "Large Deflection", value: "Rare (Nucleus)", tone: "amber" },
              { label: "Atom Structure", value: "Mostly Empty", tone: "cobalt" },
              { label: "Nucleus Charge", value: "Positive (+Ze)", tone: "slate" },
            ]
      }
      explanation={
        mode === "bohr"
          ? "Bohr proposed that electrons only occupy discrete stable orbits where angular momentum equals n hbar. Radii grow quadratically as n^2 while binding energy shrinks as -13.6 / n^2 eV."
          : "Rutherford's rare backscattered alpha particles proved the atom's positive charge and almost all its mass sit packed inside an extraordinarily tiny central nucleus."
      }
    >
      <svg viewBox="0 0 760 256" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "bohr" ? (
          <>
            {[1, 2, 3, 4].map((n) => (
              <circle
                key={n}
                cx="380"
                cy="128"
                r={26 + n * 20}
                fill="none"
                stroke={n === nShell ? "#1B3B8C" : "#CBD5E1"}
                strokeWidth={n === nShell ? 2.6 : 1.4}
                strokeDasharray={n === nShell ? undefined : "4 4"}
              />
            ))}
            <circle cx="380" cy="128" r="14" fill="#B45309" />
            <text x="380" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">+</text>
            <circle cx={380 + orbitR * Math.cos(theta)} cy={128 + orbitR * Math.sin(theta)} r="7.5" fill="#15803D" />
          </>
        ) : (
          <>
            <circle cx="380" cy="128" r="18" fill="#B45309" />
            <text x="380" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">+Au</text>
            {[-72, -38, 0, 38, 72].map((b, i) => {
              const path =
                b === 0
                  ? `M 80 128 L 348 128 L 80 138`
                  : `M 80 ${128 + b} Q 380 ${128 + b * 1.1} 680 ${128 + b + (b > 0 ? 44 : -44) * (Math.abs(b) < 45 ? 1 : 0.25)}`;
              return (
                <g key={i}>
                  <path d={path} fill="none" stroke={b === 0 ? "#B45309" : "#1B3B8C"} strokeWidth="2" />
                  <circle cx={80 + (b === 0 ? (prog < 0.5 ? prog * 536 : (1 - prog) * 536) : prog * 600)} cy={128 + b} r="4.5" fill={b === 0 ? "#B45309" : "#15803D"} />
                </g>
              );
            })}
          </>
        )}
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 19.2: Hydrogen Emission Spectrum Explorer
// ---------------------------------------------------------------------------

export function HydrogenSpectrumSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [nUpper, setNUpper] = useState(3);
  const [nLower, setNLower] = useState(2);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const safeUpper = Math.max(nLower + 1, nUpper);
  const invLambda = R_RYDBERG * (1 / (nLower * nLower) - 1 / (safeUpper * safeUpper));
  const lambdaNm = 1e9 / invLambda;
  const ePhoton = 1239.84 / lambdaNm;
  const series =
    nLower === 1 ? "Lyman (UV)" : nLower === 2 ? "Balmer (Visible)" : nLower === 3 ? "Paschen (IR)" : nLower === 4 ? "Brackett (IR)" : "Pfund (IR)";

  const photonColor =
    lambdaNm < 390 ? "#6D28D9" : lambdaNm < 450 ? "#2563EB" : lambdaNm < 500 ? "#0284C7" : lambdaNm < 570 ? "#15803D" : lambdaNm < 620 ? "#EA580C" : lambdaNm < 740 ? "#DC2626" : "#64748B";

  const yOfN = (n: number) => 210 - (n - 1) * 34;
  const jumpFrac = (time * 0.65) % 1;

  return (
    <PhysicsSimulationCard
      code="19.2"
      title="Hydrogen Emission Spectrum Explorer"
      subtitle="Pick upper level n_i and lower level n_f to emit a quantized photon and reveal Lyman, Balmer, Paschen, Brackett, or Pfund series."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setNUpper(3);
        setNLower(2);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SimSlider label="Upper Orbit (n_i)" value={safeUpper} min={Math.min(6, nLower + 1)} max={6} step={1} unit="" onChange={setNUpper} />
          <SimSlider label="Lower Orbit (n_f)" value={nLower} min={1} max={5} step={1} unit="" onChange={(v) => { setNLower(v); if (nUpper <= v) setNUpper(v + 1); }} />
        </div>
      }
      formulaReadout={`1/lambda = R_H (1/${nLower}^2 - 1/${safeUpper}^2)  ->  lambda = ${lambdaNm.toFixed(1)} nm  |  dE = ${ePhoton.toFixed(2)} eV (${series})`}
      metrics={[
        { label: "Series", value: series, tone: "cobalt" },
        { label: "Wavelength", value: `${lambdaNm.toFixed(1)} nm`, tone: "green" },
        { label: "Photon Energy", value: `${ePhoton.toFixed(2)} eV`, tone: "amber" },
        { label: "Transition", value: `n=${safeUpper} -> n=${nLower}`, tone: "slate" },
      ]}
      explanation="Atoms emit light only when an electron drops between discrete quantized energy levels. Every downward transition releases a photon whose wavelength uniquely fingerprints hydrogen."
    >
      <svg viewBox="0 0 760 242" className="block h-auto w-full bg-[#FFFFFF]">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <line x1="80" y1={yOfN(n)} x2="500" y2={yOfN(n)} stroke={n === safeUpper || n === nLower ? "#1B3B8C" : "#CBD5E1"} strokeWidth={n === safeUpper || n === nLower ? 2.4 : 1.4} />
            <text x="64" y={yOfN(n) + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#475569">n = {n}</text>
          </g>
        ))}
        {/* Transition arrow + emitted photon */}
        <line x1="290" y1={yOfN(safeUpper)} x2="290" y2={yOfN(nLower)} stroke={photonColor} strokeWidth="3" />
        <circle cx="290" cy={yOfN(safeUpper) + (yOfN(nLower) - yOfN(safeUpper)) * Math.min(1, jumpFrac * 1.4)} r="7" fill="#1B3B8C" />
        <circle cx={300 + jumpFrac * 240} cy={(yOfN(safeUpper) + yOfN(nLower)) / 2} r="7" fill={photonColor} />
        {/* Spectral line strip */}
        <rect x="560" y="34" width="150" height="176" rx="8" fill="#0F172A" />
        <line x1="560" y1={34 + Math.max(12, Math.min(164, ((lambdaNm - 90) / 1800) * 164))} x2="710" y2={34 + Math.max(12, Math.min(164, ((lambdaNm - 90) / 1800) * 164))} stroke={photonColor} strokeWidth="6" />
        <text x="635" y="228" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{lambdaNm.toFixed(1)} nm</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 19.3: Radioactive Decay Grid & Half-Life Curve
// ---------------------------------------------------------------------------

// Deterministic pseudo-random decay order for 100 nuclei so renders are pure
const DECAY_RANKS = Array.from({ length: 100 }, (_, i) => {
  const frac = (((i * 73 + 19) % 100) + 0.5) / 100;
  return -Math.log(1 - frac); // Normalized decay time in units of 1/lambda
});

export function RadioactiveDecaySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [halfLife, setHalfLife] = useState(4.0); // seconds
  const { time, reset } = useSimClock(playing, speed, 1);

  const lambda = Math.LN2 / halfLife;
  const elapsed = time % 18;
  const remainingCount = DECAY_RANKS.filter((r) => r / lambda > elapsed).length;
  const theoryN = 100 * Math.exp(-lambda * elapsed);

  const curvePts = Array.from({ length: 60 }).map((_, i) => {
    const t = (i / 59) * 18;
    const n = 100 * Math.exp(-lambda * t);
    return `${(350 + (t / 18) * 370).toFixed(1)},${(216 - (n / 100) * 168).toFixed(1)}`;
  }).join(" ");

  return (
    <PhysicsSimulationCard
      code="19.3"
      title="Radioactive Decay Grid & Half-Life Curve"
      subtitle="Watch 100 radioactive nuclei decay probabilistically across adjustable half-life T_1/2, synced against N = N0 e^(-lambda t)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setHalfLife(4.0);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Half-Life (T_1/2)" value={halfLife} min={1.5} max={10.0} step={0.5} unit="s" onChange={(v) => { reset(); setHalfLife(v); }} />
      }
      formulaReadout={`lambda = ln(2) / T_1/2 = ${lambda.toFixed(3)} /s  |  N(t) = 100 e^(-lambda t) = ${theoryN.toFixed(1)}`}
      metrics={[
        { label: "Elapsed Time", value: `${elapsed.toFixed(1)} s`, tone: "slate" },
        { label: "Undecayed (Grid)", value: `${remainingCount} / 100`, tone: "cobalt" },
        { label: "Theory N(t)", value: theoryN.toFixed(1), tone: "green" },
        { label: "Decay Constant", value: `${lambda.toFixed(3)} /s`, tone: "amber" },
      ]}
      explanation="Radioactive decay is exponential because every surviving nucleus has the same fixed chance of decaying per second. After every half-life T_1/2, roughly half of the remaining sample turns into daughter nuclei."
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        {/* 10x10 Nuclei Grid */}
        {DECAY_RANKS.map((r, i) => {
          const alive = r / lambda > elapsed;
          const col = i % 10;
          const row = Math.floor(i / 10);
          return <circle key={i} cx={68 + col * 24} cy={38 + row * 20} r="7.5" fill={alive ? "#1B3B8C" : "#CBD5E1"} />;
        })}
        {/* Exponential curve */}
        <line x1="350" y1="216" x2="722" y2="216" stroke="#0F172A" strokeWidth="1.8" />
        <line x1="350" y1="42" x2="350" y2="216" stroke="#0F172A" strokeWidth="1.8" />
        <polyline points={curvePts} fill="none" stroke="#15803D" strokeWidth="2.8" />
        <circle cx={350 + (elapsed / 18) * 370} cy={216 - (theoryN / 100) * 168} r="6.5" fill="#B45309" stroke="#FFFFFF" strokeWidth="2" />
        <text x="536" y="238" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">Time (0 to 18 s) | Cobalt = Parent | Grey = Daughter</text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 19.4 (Sim 1): Nuclear Fission Chain Reaction & Control Rods
// ---------------------------------------------------------------------------

export function NuclearFissionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [rodDepth, setRodDepth] = useState(50); // 0 withdrawn -> supercritical, 50 critical, 100 inserted -> subcritical
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const kEff = 1.65 - (rodDepth / 100) * 1.3;
  const status = kEff < 0.92 ? "Subcritical (Slowing)" : kEff <= 1.08 ? "Critical (Steady)" : "Supercritical (Rising)";
  const phase = (time * 0.65) % 2;

  return (
    <PhysicsSimulationCard
      code="19.4"
      title="Nuclear Fission Chain Reaction & Control Rods"
      subtitle="Slide neutron-absorbing control rods in and out to guide U-235 fission across Subcritical, Critical (k = 1), and Supercritical states."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setRodDepth(50);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Control Rod Insertion" value={rodDepth} min={0} max={100} step={5} unit="%" onChange={setRodDepth} />
      }
      formulaReadout={`U-235 + n -> Ba-141 + Kr-92 + 3n + 200 MeV  |  k_eff = ${kEff.toFixed(2)} (${status})`}
      metrics={[
        { label: "Multiplication (k)", value: kEff.toFixed(2), tone: kEff > 1.08 ? "amber" : kEff >= 0.92 ? "green" : "cobalt" },
        { label: "Reactor State", value: status.split(" ")[0], tone: kEff > 1.08 ? "amber" : kEff >= 0.92 ? "green" : "cobalt" },
        { label: "Rod Insertion", value: `${rodDepth}%`, tone: "slate" },
        { label: "Energy / Fission", value: "~200 MeV", tone: "green" },
      ]}
      explanation="Nuclear power reactors hold k_eff precisely at 1.00 using boron/cadmium control rods that absorb excess neutrons, maintaining steady heat output without runaway exponential growth."
    >
      <svg viewBox="0 0 760 238" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Control Rods dropping from top */}
        {[260, 500].map((rx) => (
          <rect key={rx} x={rx} y="16" width="16" height={24 + (rodDepth / 100) * 145} rx="3" fill="#334155" />
        ))}
        {/* U-235 Target */}
        {phase < 1 ? (
          <>
            <circle cx={140 + phase * 225} cy="128" r="6" fill="#0F172A" />
            <circle cx="380" cy="128" r="24" fill="#1B3B8C" />
            <text x="380" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">U-235</text>
          </>
        ) : (
          <>
            <circle cx={380 - (phase - 1) * 90} cy={128 - (phase - 1) * 44} r="17" fill="#15803D" />
            <text x={380 - (phase - 1) * 90} y={132 - (phase - 1) * 44} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">Ba</text>
            <circle cx={380 + (phase - 1) * 90} cy={128 + (phase - 1) * 44} r="15" fill="#B45309" />
            <text x={380 + (phase - 1) * 90} y={132 + (phase - 1) * 44} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">Kr</text>
            {/* 3 outgoing neutrons (absorbed count reflects rodDepth) */}
            {[-1, 0, 1].map((dy, i) => (
              <circle
                key={i}
                cx={380 + (phase - 1) * 180}
                cy={128 + dy * (phase - 1) * 65}
                r="5.5"
                fill={i === 0 && rodDepth > 60 ? "#CBD5E1" : "#0F172A"}
              />
            ))}
          </>
        )}
        <text x="380" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill={kEff > 1.08 ? "#B45309" : kEff >= 0.92 ? "#15803D" : "#1B3B8C"}>
          {status} (k_eff = {kEff.toFixed(2)})
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}

// ---------------------------------------------------------------------------
// 19.4 (Sim 2): Nuclear Fusion Mass Defect & Energy Release
// ---------------------------------------------------------------------------

export function NuclearFusionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const [tempMk, setTempMk] = useState(120); // million K
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const ignites = tempMk >= 80;
  const p = (time * 0.55) % 2;

  return (
    <PhysicsSimulationCard
      code="19.4"
      title="Nuclear Fusion Mass Defect & Energy Release"
      subtitle="Heat Deuterium and Tritium nuclei past the Coulomb barrier so they fuse into Helium-4 + neutron, converting 0.0189 u into 17.6 MeV."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTempMk(120);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider label="Plasma Temperature" value={tempMk} min={20} max={200} step={10} unit="Million K" onChange={setTempMk} />
      }
      formulaReadout={`D (2.0141 u) + T (3.0160 u) -> He-4 (4.0026 u) + n (1.0087 u)  |  dm = 0.0189 u = 17.6 MeV`}
      metrics={[
        { label: "Plasma Temp", value: `${tempMk} MK`, tone: ignites ? "green" : "amber" },
        { label: "Barrier Status", value: ignites ? "Fusion Active" : "Repelled (Too Cold)", tone: ignites ? "green" : "amber" },
        { label: "Mass Defect (dm)", value: "0.0189 u", tone: "cobalt" },
        { label: "Energy Released", value: "17.6 MeV", tone: "green" },
      ]}
      explanation="Positive D and T nuclei repel strongly until extreme temperature gives them enough speed to reach the short-range strong nuclear force. The missing 0.0189 u mass transforms into 17.6 MeV via E = mc^2."
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        {!ignites || p < 1 ? (
          <>
            <circle cx={ignites ? 180 + p * 185 : 180 + Math.sin(time * 2) * 105} cy="116" r="18" fill="#1B3B8C" />
            <text x={ignites ? 180 + p * 185 : 180 + Math.sin(time * 2) * 105} y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">D</text>
            <circle cx={ignites ? 580 - p * 185 : 580 - Math.sin(time * 2) * 105} cy="116" r="20" fill="#B45309" />
            <text x={ignites ? 580 - p * 185 : 580 - Math.sin(time * 2) * 105} y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">T</text>
          </>
        ) : (
          <>
            <circle cx={380 - (p - 1) * 110} cy="116" r="24" fill="#15803D" />
            <text x={380 - (p - 1) * 110} y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">He-4</text>
            <circle cx={380 + (p - 1) * 180} cy="116" r="9" fill="#0F172A" />
            <text x={380 + (p - 1) * 180} y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">n (14.1 MeV)</text>
          </>
        )}
        <text x="380" y="206" textAnchor="middle" fontSize="11" fontWeight="700" fill={ignites ? "#15803D" : "#B45309"}>
          {ignites ? "Fused! 0.0189 u mass defect converted to 17.6 MeV" : "Increase plasma temperature >= 80 MK to overcome Coulomb repulsion"}
        </text>
      </svg>
    </PhysicsSimulationCard>
  );
}
