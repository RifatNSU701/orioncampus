"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  ANIMATION_META,
  type PhysicsAnimationKey,
  type PhysicsPhase1AnimationKey,
} from "@/lib/animation-map";

interface PhysicsVisualizersPhase1Props {
  animationKey: PhysicsPhase1AnimationKey;
}

const G = 9.81;

/**
 * Shared animation frame clock. Updates state strictly inside rAF callbacks
 * so React Compiler / ESLint hook rules stay completely clean.
 */
export function useSimTime(playing: boolean, speedScale = 1) {
  const [time, setTime] = useState(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      lastRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastRef.current !== null) {
        const dt = Math.min((now - lastRef.current) / 1000, 0.05);
        setTime((prev) => prev + dt * speedScale);
      }
      lastRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastRef.current = null;
    };
  }, [playing, speedScale]);

  const reset = () => {
    lastRef.current = null;
    setTime(0);
  };

  return { time, reset };
}

export function VisualizerShell({
  animationKey,
  playing,
  onTogglePlay,
  onReset,
  controls,
  formulaReadout,
  metrics,
  children,
}: {
  animationKey: PhysicsAnimationKey;
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  controls: ReactNode;
  formulaReadout: string;
  metrics: Array<{ label: string; value: string; tone?: "cobalt" | "green" | "amber" | "slate" }>;
  children: ReactNode;
}) {
  const meta = ANIMATION_META[animationKey];

  const toneClass = (tone?: "cobalt" | "green" | "amber" | "slate") => {
    switch (tone) {
      case "green":
        return "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]";
      case "amber":
        return "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
      case "cobalt":
        return "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]";
      default:
        return "border-[#E2E8F0] bg-[#FAF9F6] text-[#0F172A]";
    }
  };

  return (
    <div className="space-y-4">
      {/* Header + Playback Bar */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
                Interactive Lab Visual
              </span>
              <span className="text-xs font-medium text-[#64748B]">
                {meta.badge}
              </span>
            </div>
            <h2 className="mt-1.5 font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
              {meta.title}
            </h2>
            <p className="mt-0.5 text-sm text-[#475569]">{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#153073]"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Play
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
              aria-label="Reset simulation"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Interactive Sliders / Modes */}
        <div className="mt-4 border-t border-[#E2E8F0] pt-3.5">{controls}</div>
      </div>

      {/* SVG Stage */}
      <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="w-full overflow-x-auto">{children}</div>
      </div>

      {/* Live Formula & Readout Bar */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
          <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Live Formula &amp; Telemetry
          </span>
          <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#0F172A]">
            {formulaReadout}
          </code>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`rounded-md border px-3 py-2 ${toneClass(m.tone)}`}
            >
              <div className="text-[10.5px] font-semibold tracking-wider uppercase opacity-80">
                {m.label}
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#334155]">{label}</span>
        <span className="font-mono font-semibold text-[#1B3B8C]">
          {Number.isInteger(step) ? value.toFixed(0) : value.toFixed(step < 0.1 ? 2 : 1)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E2E8F0] accent-[#1B3B8C]"
      />
    </label>
  );
}

export function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? "border-[#1B3B8C] bg-[#1B3B8C] text-white"
          : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155] hover:border-[#94A3B8] hover:bg-[#F1F5F9]"
      }`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// 1. Module 1: Vernier Caliper
// ---------------------------------------------------------------------------

function VernierCaliperViz() {
  const [playing, setPlaying] = useState(false);
  const [manualWidth, setManualWidth] = useState(2.34);
  const { time, reset } = useSimTime(playing, 0.45);

  const widthCm = playing
    ? Math.round((2.4 + 1.8 * Math.sin(time)) * 100) / 100
    : manualWidth;

  const totalMm = Math.round(widthCm * 100) / 10; // mm with 0.1 mm resolution
  const msrMm = Math.floor(totalMm + 1e-6);
  const msrCm = msrMm / 10;
  const vsd = Math.round((totalMm - msrMm) * 10) % 10;
  const readingCm = msrCm + vsd * 0.01;

  // Geometry: 1 cm = 100 px (so 1 mm = 10 px, 1 vernier div = 9 px)
  const originX = 110;
  const pxPerMm = 10;
  const jawX = originX + totalMm * pxPerMm;
  const matchMainMm = msrMm + vsd * 1;
  const matchX = originX + matchMainMm * pxPerMm;

  return (
    <VisualizerShell
      animationKey="phys-measurement-vernier"
      playing={playing}
      onTogglePlay={() => {
        if (!playing) {
          setManualWidth(widthCm);
        }
        setPlaying((p) => !p);
      }}
      onReset={() => {
        setPlaying(false);
        reset();
        setManualWidth(2.34);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
          <SliderControl
            label="Object Width (Main + Vernier)"
            value={widthCm}
            min={0.2}
            max={4.6}
            step={0.01}
            unit="cm"
            onChange={(v) => {
              setPlaying(false);
              setManualWidth(v);
            }}
          />
          <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
            {[
              { label: "Coin 1.87", v: 1.87 },
              { label: "Tube 2.34", v: 2.34 },
              { label: "Block 3.62", v: 3.62 },
            ].map((sample) => (
              <ModeButton
                key={sample.label}
                active={!playing && Math.abs(widthCm - sample.v) < 0.005}
                onClick={() => {
                  setPlaying(false);
                  setManualWidth(sample.v);
                }}
              >
                {sample.label}
              </ModeButton>
            ))}
          </div>
        </div>
      }
      formulaReadout={`Total = ${msrCm.toFixed(1)} cm + (${vsd} x 0.01 cm) = ${readingCm.toFixed(2)} cm`}
      metrics={[
        { label: "Main Scale (MSR)", value: `${msrCm.toFixed(1)} cm`, tone: "slate" },
        { label: "Vernier Coincidence", value: `Div #${vsd}`, tone: "green" },
        { label: "Least Count (LC)", value: "0.01 cm", tone: "amber" },
        { label: "Total Reading", value: `${readingCm.toFixed(2)} cm`, tone: "cobalt" },
      ]}
    >
      <svg viewBox="0 0 760 270" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        <defs>
          <pattern id="vernierGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="760" height="270" fill="url(#vernierGrid)" />

        {/* Fixed jaw + main beam */}
        <path
          d={`M ${originX - 28} 48 H 705 V 118 H ${originX} V 225 L ${originX - 20} 185 V 118 H ${originX - 28} Z`}
          fill="#FAF9F6"
          stroke="#0F172A"
          strokeWidth="2"
        />

        {/* Object clamped between jaws */}
        <rect
          x={originX}
          y={152}
          width={Math.max(4, jawX - originX)}
          height={42}
          rx="2"
          fill="#EFF4FC"
          stroke="#1B3B8C"
          strokeWidth="1.8"
        />
        <text
          x={(originX + jawX) / 2}
          y={177}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#1B3B8C"
        >
          {widthCm >= 0.75 ? `${readingCm.toFixed(2)} cm` : ""}
        </text>

        {/* Main scale ticks (0 to 58 mm) */}
        {Array.from({ length: 58 }, (_, i) => {
          const x = originX + i * pxPerMm;
          const isCm = i % 10 === 0;
          const isHalf = i % 5 === 0 && !isCm;
          const tickH = isCm ? 24 : isHalf ? 16 : 10;
          return (
            <g key={`ms-${i}`}>
              <line
                x1={x}
                y1={118}
                x2={x}
                y2={118 - tickH}
                stroke={i === msrMm ? "#1B3B8C" : "#0F172A"}
                strokeWidth={isCm ? 1.8 : i === msrMm ? 2 : 1}
              />
              {isCm && (
                <text
                  x={x}
                  y={84}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#0F172A"
                >
                  {i / 10}
                </text>
              )}
            </g>
          );
        })}
        <text x={688} y={70} textAnchor="end" fontSize="11" fontWeight="600" fill="#64748B">
          MAIN SCALE (cm)
        </text>

        {/* Sliding Vernier jaw */}
        <path
          d={`M ${jawX} 118 H ${jawX + 114} V 154 H ${jawX + 20} V 185 L ${jawX} 225 Z`}
          fill="#FFFFFF"
          stroke="#1B3B8C"
          strokeWidth="2"
        />

        {/* 10 Vernier scale ticks (9 mm / 10 = 0.9 mm spacing) */}
        {Array.from({ length: 11 }, (_, i) => {
          const vx = jawX + i * (pxPerMm * 0.9);
          const isMatch = i === vsd;
          return (
            <g key={`vs-${i}`}>
              <line
                x1={vx}
                y1={118}
                x2={vx}
                y2={isMatch ? 142 : 134}
                stroke={isMatch ? "#15803D" : "#1B3B8C"}
                strokeWidth={isMatch ? 2.4 : 1.2}
              />
              {i % 5 === 0 || isMatch ? (
                <text
                  x={vx}
                  y={150}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={isMatch ? "700" : "500"}
                  fill={isMatch ? "#15803D" : "#475569"}
                >
                  {i}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Coincidence highlight marker */}
        <line
          x1={matchX}
          y1={88}
          x2={matchX}
          y2={144}
          stroke="#15803D"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <rect
          x={matchX - 58}
          y={18}
          width="116"
          height="22"
          rx="4"
          fill="#F0FDF4"
          stroke="#BBF7D0"
        />
        <text
          x={matchX}
          y={33}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          fill="#15803D"
        >
          Aligns at VSD = {vsd}
        </text>
        <text x={jawX + 58} y={168} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#64748B">
          VERNIER (10 div = 9 mm)
        </text>

        {/* Bottom MSR callout */}
        <line
          x1={originX}
          y1={240}
          x2={jawX}
          y2={240}
          stroke="#B45309"
          strokeWidth="1.6"
        />
        <line x1={originX} y1={234} x2={originX} y2={246} stroke="#B45309" strokeWidth="1.6" />
        <line x1={jawX} y1={234} x2={jawX} y2={246} stroke="#B45309" strokeWidth="1.6" />
        <text
          x={(originX + jawX) / 2}
          y={258}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#B45309"
        >
          Width = {readingCm.toFixed(2)} cm
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 2. Module 2: Boat-River Vector Resolution
// ---------------------------------------------------------------------------

function BoatRiverViz() {
  const [playing, setPlaying] = useState(true);
  const [angleDeg, setAngleDeg] = useState(90);
  const [boatSpeed, setBoatSpeed] = useState(5.0);
  const [riverSpeed, setRiverSpeed] = useState(2.5);
  const { time, reset } = useSimTime(playing, 1);

  const riverWidthM = 100;
  const rad = (angleDeg * Math.PI) / 180;
  const vbx = boatSpeed * Math.cos(rad);
  const vby = boatSpeed * Math.sin(rad);
  const vrx = vbx + riverSpeed;
  const vry = vby;
  const vRes = Math.hypot(vrx, vry);
  const crossTime = riverWidthM / Math.max(vby, 0.2);
  const driftM = vrx * crossTime;

  const progress = (time * 0.28) % 1;
  const startX = 280;
  const bankBottomY = 248;
  const bankTopY = 58;
  const driftPx = Math.max(-230, Math.min(410, driftM * 1.1));
  const boatX = startX + driftPx * progress;
  const boatY = bankBottomY - (bankBottomY - bankTopY) * progress;

  // Vector preview scale
  const vecScale = 18;
  const pBx = startX + vbx * vecScale;
  const pBy = bankBottomY - vby * vecScale;
  const pRx = startX + vrx * vecScale;
  const pRy = bankBottomY - vry * vecScale;
  const zeroDriftDeg =
    boatSpeed > riverSpeed
      ? Math.round((Math.acos(-riverSpeed / boatSpeed) * 180) / Math.PI)
      : null;

  return (
    <VisualizerShell
      animationKey="phys-vectors-boat-river"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAngleDeg(90);
        setBoatSpeed(5.0);
        setRiverSpeed(2.5);
      }}
      controls={
        <div className="space-y-3">
          <div className="grid gap-4 md:grid-cols-3">
            <SliderControl
              label="Boat Heading Angle (from bank)"
              value={angleDeg}
              min={30}
              max={150}
              step={1}
              unit="deg"
              onChange={setAngleDeg}
            />
            <SliderControl
              label="Boat Speed (in still water)"
              value={boatSpeed}
              min={3}
              max={8}
              step={0.5}
              unit="m/s"
              onChange={setBoatSpeed}
            />
            <SliderControl
              label="River Current Speed"
              value={riverSpeed}
              min={0.5}
              max={4}
              step={0.5}
              unit="m/s"
              onChange={setRiverSpeed}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <ModeButton active={angleDeg === 90} onClick={() => setAngleDeg(90)}>
              Min Crossing Time (90 deg)
            </ModeButton>
            {zeroDriftDeg !== null && (
              <ModeButton
                active={Math.abs(angleDeg - zeroDriftDeg) <= 1}
                onClick={() => setAngleDeg(zeroDriftDeg)}
              >
                Zero Drift Heading ({zeroDriftDeg} deg)
              </ModeButton>
            )}
          </div>
        </div>
      }
      formulaReadout={`t = W / (v_b sin θ) | drift = (v_r + v_b cos θ) t | W = ${riverWidthM} m`}
      metrics={[
        { label: "Resultant Speed", value: `${vRes.toFixed(2)} m/s`, tone: "cobalt" },
        { label: "Crossing Time", value: `${crossTime.toFixed(1)} s`, tone: "green" },
        {
          label: "Downstream Drift",
          value: `${Math.abs(driftM) < 1 ? "0.0" : driftM.toFixed(1)} m`,
          tone: Math.abs(driftM) < 2 ? "green" : "amber",
        },
        { label: "Perpendicular Vy", value: `${vby.toFixed(2)} m/s`, tone: "slate" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        <defs>
          <marker id="arrCobalt" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#1B3B8C" />
          </marker>
          <marker id="arrAmber" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#B45309" />
          </marker>
          <marker id="arrGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#15803D" />
          </marker>
        </defs>

        {/* Banks */}
        <rect x="0" y="0" width="760" height={bankTopY} fill="#F0FDF4" />
        <rect x="0" y={bankBottomY} width="760" height={52} fill="#F0FDF4" />
        <rect x="0" y={bankTopY} width="760" height={bankBottomY - bankTopY} fill="#EFF4FC" />
        <line x1="0" y1={bankTopY} x2="760" y2={bankTopY} stroke="#15803D" strokeWidth="2" />
        <line x1="0" y1={bankBottomY} x2="760" y2={bankBottomY} stroke="#15803D" strokeWidth="2" />

        {/* Flowing streamlines */}
        {[85, 118, 152, 186, 220].map((y, row) => {
          const offset = (time * riverSpeed * 22 + row * 47) % 140;
          return Array.from({ length: 7 }, (_, i) => {
            const x = i * 140 + offset - 90;
            return (
              <line
                key={`s-${row}-${i}`}
                x1={x}
                y1={y}
                x2={x + 42}
                y2={y}
                stroke="#BFDBFE"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          });
        })}

        {/* Direct-across reference line */}
        <line
          x1={startX}
          y1={bankBottomY}
          x2={startX}
          y2={bankTopY}
          stroke="#94A3B8"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <text x={startX} y={40} textAnchor="middle" fontSize="11" fontWeight="600" fill="#15803D">
          Target Point (0 m drift)
        </text>

        {/* Parallelogram guide */}
        <polygon
          points={`${startX},${bankBottomY} ${pBx},${pBy} ${pRx},${pRy} ${startX + riverSpeed * vecScale},${bankBottomY}`}
          fill="rgba(27,59,140,0.06)"
          stroke="#94A3B8"
          strokeDasharray="4 3"
          strokeWidth="1.1"
        />

        {/* Projected full path */}
        <line
          x1={startX}
          y1={bankBottomY}
          x2={startX + driftPx}
          y2={bankTopY}
          stroke="#15803D"
          strokeWidth="1.8"
          strokeDasharray="6 4"
        />

        {/* Velocity vectors from start */}
        <line
          x1={startX}
          y1={bankBottomY}
          x2={pBx}
          y2={pBy}
          stroke="#1B3B8C"
          strokeWidth="2.4"
          markerEnd="url(#arrCobalt)"
        />
        <line
          x1={startX}
          y1={bankBottomY}
          x2={startX + riverSpeed * vecScale}
          y2={bankBottomY}
          stroke="#B45309"
          strokeWidth="2.4"
          markerEnd="url(#arrAmber)"
        />
        <line
          x1={startX}
          y1={bankBottomY}
          x2={pRx}
          y2={pRy}
          stroke="#15803D"
          strokeWidth="2.6"
          markerEnd="url(#arrGreen)"
        />

        {/* Legend labels */}
        <text x={pBx - 6} y={pBy - 8} fontSize="11" fontWeight="700" fill="#1B3B8C" textAnchor="end">
          v_b ({boatSpeed.toFixed(1)})
        </text>
        <text
          x={startX + riverSpeed * vecScale + 6}
          y={bankBottomY + 18}
          fontSize="11"
          fontWeight="700"
          fill="#B45309"
        >
          v_r ({riverSpeed.toFixed(1)})
        </text>
        <text x={pRx + 8} y={pRy - 6} fontSize="11" fontWeight="700" fill="#15803D">
          v_res ({vRes.toFixed(1)} m/s)
        </text>

        {/* Width indicator */}
        <line x1={48} y1={bankTopY} x2={48} y2={bankBottomY} stroke="#475569" strokeWidth="1.3" />
        <text x={58} y={(bankTopY + bankBottomY) / 2} fontSize="11" fontWeight="600" fill="#334155">
          W = {riverWidthM} m
        </text>

        {/* Animated Boat */}
        <g transform={`translate(${boatX}, ${boatY}) rotate(${90 - angleDeg})`}>
          <path d="M 0 -13 L 8 4 L 5 11 H -5 L -8 4 Z" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>

        <text x={20} y={280} fontSize="11" fontWeight="600" fill="#15803D">
          Starting Bank
        </text>
        <text x={20} y={32} fontSize="11" fontWeight="600" fill="#15803D">
          Opposite Bank
        </text>
        <circle cx={startX + driftPx} cy={bankTopY} r={5} fill="#15803D" />
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 3. Module 3: Projectile Motion Simulator
// ---------------------------------------------------------------------------

function ProjectileViz() {
  const [playing, setPlaying] = useState(true);
  const [angleDeg, setAngleDeg] = useState(45);
  const [speed, setSpeed] = useState(24);
  const { time, reset } = useSimTime(playing, 1);

  const rad = (angleDeg * Math.PI) / 180;
  const vx0 = speed * Math.cos(rad);
  const vy0 = speed * Math.sin(rad);
  const flightT = (2 * vy0) / G;
  const maxH = (vy0 * vy0) / (2 * G);
  const range = (speed * speed * Math.sin(2 * rad)) / G;

  const tCurr = time % (flightT + 0.6);
  const tClamped = Math.min(tCurr, flightT);
  const xM = vx0 * tClamped;
  const yM = Math.max(0, vy0 * tClamped - 0.5 * G * tClamped * tClamped);
  const vyCurr = vy0 - G * tClamped;

  // Fixed coordinate box so range/height comparisons are immediately visible
  const ox = 56;
  const oy = 252;
  const maxWorldX = 128; // m
  const maxWorldY = 64; // m
  const sx = 660 / maxWorldX;
  const sy = 212 / maxWorldY;

  const pathD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const tt = (flightT * i) / 50;
      const px = ox + vx0 * tt * sx;
      const py = oy - (vy0 * tt - 0.5 * G * tt * tt) * sy;
      pts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [flightT, vx0, vy0, sx, sy]);

  const px = ox + xM * sx;
  const py = oy - yM * sy;
  const apexX = ox + (range / 2) * sx;
  const apexY = oy - maxH * sy;
  const vecScale = 1.65;

  return (
    <VisualizerShell
      animationKey="phys-dynamics-projectile"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAngleDeg(45);
        setSpeed(24);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Launch Angle"
            value={angleDeg}
            min={15}
            max={75}
            step={1}
            unit="deg"
            onChange={setAngleDeg}
          />
          <SliderControl
            label="Initial Launch Speed"
            value={speed}
            min={10}
            max={34}
            step={1}
            unit="m/s"
            onChange={setSpeed}
          />
        </div>
      }
      formulaReadout="T = 2 v0 sin θ / g | H = v0² sin²θ / 2g | R = v0² sin(2θ) / g"
      metrics={[
        { label: "Time of Flight (T)", value: `${flightT.toFixed(2)} s`, tone: "slate" },
        { label: "Max Height (H)", value: `${maxH.toFixed(1)} m`, tone: "amber" },
        { label: "Range (R)", value: `${range.toFixed(1)} m`, tone: "green" },
        { label: "Live (vx, vy)", value: `(${vx0.toFixed(1)}, ${vyCurr.toFixed(1)}) m/s`, tone: "cobalt" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        {/* Grid */}
        {[0, 20, 40, 60, 80, 100, 120].map((m) => (
          <g key={`gx-${m}`}>
            <line x1={ox + m * sx} y1={34} x2={ox + m * sx} y2={oy} stroke="#F1F5F9" />
            <text x={ox + m * sx} y={oy + 18} textAnchor="middle" fontSize="10" fill="#64748B">
              {m}m
            </text>
          </g>
        ))}
        {[0, 20, 40, 60].map((m) => (
          <g key={`gy-${m}`}>
            <line x1={ox} y1={oy - m * sy} x2={720} y2={oy - m * sy} stroke="#F1F5F9" />
            <text x={ox - 8} y={oy - m * sy + 4} textAnchor="end" fontSize="10" fill="#64748B">
              {m}m
            </text>
          </g>
        ))}

        {/* Ground */}
        <line x1={ox} y1={oy} x2={730} y2={oy} stroke="#0F172A" strokeWidth="2" />
        <line x1={ox} y1={32} x2={ox} y2={oy} stroke="#0F172A" strokeWidth="1.5" />

        {/* Trajectory */}
        <path d={pathD} fill="none" stroke="#1B3B8C" strokeWidth="2" strokeDasharray="6 4" />

        {/* Apex marker */}
        <line x1={apexX} y1={apexY} x2={apexX} y2={oy} stroke="#B45309" strokeDasharray="3 3" strokeWidth="1.2" />
        <circle cx={apexX} cy={apexY} r="3.5" fill="#B45309" />
        <text x={apexX} y={Math.max(22, apexY - 9)} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#B45309">
          Apex H = {maxH.toFixed(1)} m (vy = 0)
        </text>

        {/* Velocity component arrows on live ball */}
        <defs>
          <marker id="pArrC" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#1B3B8C" />
          </marker>
          <marker id="pArrA" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#B45309" />
          </marker>
        </defs>
        <line
          x1={px}
          y1={py}
          x2={px + vx0 * vecScale}
          y2={py}
          stroke="#1B3B8C"
          strokeWidth="2.2"
          markerEnd="url(#pArrC)"
        />
        {Math.abs(vyCurr) > 0.8 && (
          <line
            x1={px}
            y1={py}
            x2={px}
            y2={py - vyCurr * vecScale}
            stroke="#B45309"
            strokeWidth="2.2"
            markerEnd="url(#pArrA)"
          />
        )}
        <text x={px + vx0 * vecScale + 6} y={py + 4} fontSize="10" fontWeight="700" fill="#1B3B8C">
          vx
        </text>
        {Math.abs(vyCurr) > 1.5 && (
          <text x={px - 18} y={py - vyCurr * vecScale} fontSize="10" fontWeight="700" fill="#B45309">
            vy
          </text>
        )}

        {/* Ball */}
        <circle cx={px} cy={py} r="8" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />

        {/* Range badge */}
        <text x={Math.min(685, ox + range * sx)} y={oy + 35} textAnchor="middle" fontSize="11" fontWeight="600" fill="#15803D">
          Range R = {range.toFixed(1)} m
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 4. Module 4: Banked Curve Cross-Section & Free-Body Diagram
// ---------------------------------------------------------------------------

function BankedCurveViz() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(22);
  const [radius, setRadius] = useState(80);
  const { time, reset } = useSimTime(playing, 1);

  const tanTheta = (speed * speed) / (radius * G);
  const thetaRad = Math.atan(tanTheta);
  const thetaDeg = (thetaRad * 180) / Math.PI;
  const drawDeg = Math.min(38, Math.max(6, thetaDeg));
  const drawRad = (drawDeg * Math.PI) / 180;

  const mass = 1200; // kg
  const mg = mass * G;
  const normalN = mg / Math.cos(thetaRad);
  const ac = (speed * speed) / radius;

  const cx = 380;
  const cy = 196;
  const bob = playing ? Math.sin(time * (speed / 6)) * 1.6 : 0;

  // Normal vector drawn along perp to wedge (up-left toward center of curve)
  const nLen = 104;
  const nx = -nLen * Math.sin(drawRad);
  const ny = -nLen * Math.cos(drawRad);

  return (
    <VisualizerShell
      animationKey="phys-newtonian-banking"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setSpeed(22);
        setRadius(80);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Curve Speed (v)"
            value={speed}
            min={10}
            max={34}
            step={1}
            unit="m/s"
            onChange={setSpeed}
          />
          <SliderControl
            label="Turn Radius (r)"
            value={radius}
            min={40}
            max={150}
            step={5}
            unit="m"
            onChange={setRadius}
          />
        </div>
      }
      formulaReadout="tan θ = v² / (r g) | N sin θ = m v² / r | N cos θ = m g"
      metrics={[
        { label: "Required Bank Angle", value: `${thetaDeg.toFixed(1)} deg`, tone: "cobalt" },
        { label: "Normal Force (N)", value: `${(normalN / 1000).toFixed(2)} kN`, tone: "slate" },
        { label: "Centripetal (N sin θ)", value: `${((normalN * Math.sin(thetaRad)) / 1000).toFixed(2)} kN`, tone: "green" },
        { label: "Centripetal Accel", value: `${ac.toFixed(2)} m/s²`, tone: "amber" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        <defs>
          <marker id="bArrC" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#1B3B8C" />
          </marker>
          <marker id="bArrA" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#B45309" />
          </marker>
          <marker id="bArrG" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#15803D" />
          </marker>
        </defs>

        {/* Ground base */}
        <line x1="120" y1="252" x2="640" y2="252" stroke="#0F172A" strokeWidth="2" />

        {/* Dynamic banked road wedge (slopes up toward right so center of turn is LEFT) */}
        <polygon
          points={`200,252 570,252 570,${252 - 370 * Math.tan(drawRad)}`}
          fill="#FAF9F6"
          stroke="#0F172A"
          strokeWidth="2"
        />

        {/* Center of curvature pointer */}
        <line x1="72" y1="154" x2="188" y2="154" stroke="#64748B" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#bArrC)" />
        <text x="130" y="144" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">
          Toward Curve Center
        </text>

        {/* Angle arc */}
        <text x="268" y="242" fontSize="12" fontWeight="700" fill="#1B3B8C">
          θ = {thetaDeg.toFixed(1)} deg
        </text>

        {/* Car body centered on wedge */}
        <g transform={`translate(${cx}, ${cy + bob}) rotate(${-drawDeg})`}>
          <rect x="-34" y="-14" width="68" height="26" rx="6" fill="#1B3B8C" stroke="#0F172A" strokeWidth="1.6" />
          <rect x="-20" y="-26" width="40" height="14" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.4" />
          <circle cx="-20" cy="14" r="7" fill="#0F172A" />
          <circle cx="20" cy="14" r="7" fill="#0F172A" />
        </g>

        {/* Force Vectors from car COM */}
        <line
          x1={cx}
          y1={cy + bob}
          x2={cx}
          y2={cy + bob + 82}
          stroke="#B45309"
          strokeWidth="2.6"
          markerEnd="url(#bArrA)"
        />
        <text x={cx + 10} y={cy + bob + 74} fontSize="11.5" fontWeight="700" fill="#B45309">
          mg (Weight)
        </text>

        <line
          x1={cx}
          y1={cy + bob}
          x2={cx + nx}
          y2={cy + bob + ny}
          stroke="#1B3B8C"
          strokeWidth="2.8"
          markerEnd="url(#bArrC)"
        />
        <text x={cx + nx - 8} y={cy + bob + ny - 8} textAnchor="end" fontSize="11.5" fontWeight="700" fill="#1B3B8C">
          N (Normal)
        </text>

        {/* Vertical component N cos theta */}
        <line
          x1={cx}
          y1={cy + bob}
          x2={cx}
          y2={cy + bob + ny}
          stroke="#15803D"
          strokeWidth="2.2"
          strokeDasharray="5 3"
          markerEnd="url(#bArrG)"
        />
        <text x={cx + 10} y={cy + bob + ny + 12} fontSize="11" fontWeight="700" fill="#15803D">
          N cos θ = mg
        </text>

        {/* Horizontal centripetal component N sin theta */}
        <line
          x1={cx}
          y1={cy + bob + ny}
          x2={cx + nx}
          y2={cy + bob + ny}
          stroke="#1B3B8C"
          strokeWidth="2.2"
          strokeDasharray="5 3"
          markerEnd="url(#bArrC)"
        />
        <text
          x={cx + nx / 2}
          y={cy + bob + ny - 10}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#1B3B8C"
        >
          N sin θ
        </text>

        {/* Right info note */}
        <rect x="596" y="42" width="144" height="72" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="668" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
          Zero-Friction Ideal
        </text>
        <text x="668" y="83" textAnchor="middle" fontSize="10" fill="#475569">
          Car holds turn cleanly
        </text>
        <text x="668" y="99" textAnchor="middle" fontSize="10" fill="#475569">
          even on slick ice!
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 5. Module 5: Work & Mechanical Energy Conservation (Roller / Spring)
// ---------------------------------------------------------------------------

function WorkEnergyViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"roller" | "spring">("roller");
  const [h0, setH0] = useState(8);
  const [amp, setAmp] = useState(0.8);
  const { time, reset } = useSimTime(playing, 1);

  const mass = 2.0;
  const kSpring = 50;

  let E = 0;
  let U = 0;
  let K = 0;
  let v = 0;
  let ballX = 90;
  let ballY = 120;
  const trackX = (u: number) => 60 + u * 440; // u in [0, 1]
  const trackHeightM = (u: number) =>
    h0 * (0.5 * (1 + Math.cos(Math.PI * 2 * u))); // smooth hill-valley-hill!

  const uCurr = 0.5 - 0.5 * Math.cos(time * 1.45);
  if (mode === "roller") {
    E = mass * G * h0;
    const h = trackHeightM(uCurr);
    U = mass * G * h;
    K = Math.max(0, E - U);
    v = Math.sqrt((2 * K) / mass);
    ballX = trackX(uCurr);
    ballY = 248 - (h / 10) * 188;
  } else {
    E = 0.5 * kSpring * amp * amp;
    const xDisp = amp * Math.cos(time * Math.sqrt(kSpring / mass) * 0.65);
    U = 0.5 * kSpring * xDisp * xDisp;
    K = Math.max(0, E - U);
    v = Math.sqrt((2 * K) / mass);
    ballX = 280 + xDisp * 140;
    ballY = 186;
  }

  const maxBarE = mode === "roller" ? mass * G * 10 : 0.5 * kSpring * 1 * 1;
  const barH = (val: number) => Math.max(2, (val / maxBarE) * 165);

  const trackD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 60 + u * 440;
      const h = h0 * (0.5 * (1 + Math.cos(Math.PI * 2 * u)));
      const y = 248 - (h / 10) * 188;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [h0]);

  const springD = (() => {
    const leftX = 76;
    const rightX = ballX - 20;
    const coils = 10;
    const step = (rightX - leftX) / coils;
    let d = `M ${leftX} 186`;
    for (let i = 1; i < coils; i++) {
      const sx = leftX + i * step;
      const sy = i % 2 === 0 ? 170 : 202;
      d += ` L ${sx.toFixed(1)} ${sy}`;
    }
    d += ` L ${rightX.toFixed(1)} 186`;
    return d;
  })();

  return (
    <VisualizerShell
      animationKey="phys-work-energy-roller"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setH0(8);
        setAmp(0.8);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "roller"} onClick={() => setMode("roller")}>
              Roller Track
            </ModeButton>
            <ModeButton active={mode === "spring"} onClick={() => setMode("spring")}>
              Spring-Mass
            </ModeButton>
          </div>
          {mode === "roller" ? (
            <SliderControl
              label="Starting Hill Height (h0)"
              value={h0}
              min={2}
              max={10}
              step={0.5}
              unit="m"
              onChange={setH0}
            />
          ) : (
            <SliderControl
              label="Spring Amplitude (A)"
              value={amp}
              min={0.2}
              max={1.0}
              step={0.1}
              unit="m"
              onChange={setAmp}
            />
          )}
        </div>
      }
      formulaReadout={
        mode === "roller"
          ? "E = K + U = 1/2 m v² + m g h = constant (m = 2.0 kg)"
          : "E = K + U = 1/2 m v² + 1/2 k x² = constant (k = 50 N/m)"
      }
      metrics={[
        { label: "Kinetic (K)", value: `${K.toFixed(1)} J`, tone: "cobalt" },
        { label: "Potential (U)", value: `${U.toFixed(1)} J`, tone: "amber" },
        { label: "Total (E = K + U)", value: `${E.toFixed(1)} J`, tone: "green" },
        { label: "Live Speed (v)", value: `${v.toFixed(2)} m/s`, tone: "slate" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        {/* Left animation panel */}
        {mode === "roller" ? (
          <g>
            <line x1="48" y1="248" x2="515" y2="248" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d={`${trackD} L 500 248 L 60 248 Z`} fill="#FAF9F6" />
            <path d={trackD} fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <circle cx={ballX} cy={ballY - 10} r="10" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
            <text x="60" y="270" fontSize="10.5" fill="#64748B">
              Frictionless Hill-Valley Track (Zero heat loss)
            </text>
          </g>
        ) : (
          <g>
            <rect x="60" y="130" width="16" height="106" fill="#0F172A" rx="2" />
            <line x1="60" y1="236" x2="490" y2="236" stroke="#0F172A" strokeWidth="2" />
            <line x1="280" y1="126" x2="280" y2="246" stroke="#94A3B8" strokeDasharray="4 3" />
            <text x="280" y="118" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">
              Equilibrium x = 0
            </text>
            <path d={springD} fill="none" stroke="#1B3B8C" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x={ballX - 20} y="160" width="40" height="52" rx="4" fill="#1B3B8C" stroke="#0F172A" strokeWidth="1.6" />
            <text x={ballX} y="191" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
              2 kg
            </text>
          </g>
        )}

        {/* Right synchronized Energy Bar Meters */}
        <line x1="538" y1="30" x2="538" y2="268" stroke="#E2E8F0" />
        <text x="646" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Energy Meters (J)
        </text>
        <line x1="560" y1="248" x2="734" y2="248" stroke="#0F172A" strokeWidth="1.5" />
        {/* Constant E dashed line */}
        <line
          x1="560"
          y1={248 - barH(E)}
          x2="734"
          y2={248 - barH(E)}
          stroke="#15803D"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        {/* K bar */}
        <rect x="572" y={248 - barH(K)} width="36" height={barH(K)} fill="#1B3B8C" rx="3" />
        <text x="590" y="266" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">
          K
        </text>
        {/* U bar */}
        <rect x="628" y={248 - barH(U)} width="36" height={barH(U)} fill="#B45309" rx="3" />
        <text x="646" y="266" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
          U
        </text>
        {/* E total bar */}
        <rect x="684" y={248 - barH(E)} width="36" height={barH(E)} fill="#15803D" rx="3" />
        <text x="702" y="266" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">
          E
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 6. Module 6: Satellite Orbit & Escape Velocity
// ---------------------------------------------------------------------------

type OrbitMode = "suborbital" | "circular" | "elliptical" | "escape";

function GravitationOrbitViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<OrbitMode>("circular");
  const { time, reset } = useSimTime(playing, 1);

  const cx = 380;
  const cy = 152;
  const earthR = 52;
  const orbitR = 92;

  let satX = cx;
  let satY = cy - orbitR;
  let vLive = 7.67;
  let altKm = 400;

  if (mode === "suborbital") {
    const u = (time * 0.42) % 1;
    const ang = -Math.PI / 2 + u * 1.48;
    const r = earthR + 28 * Math.sin(u * Math.PI);
    satX = cx + r * Math.cos(ang);
    satY = cy + r * Math.sin(ang);
    vLive = 5.4;
    altKm = Math.round(((r - earthR) / 28) * 350);
  } else if (mode === "circular") {
    const ang = -Math.PI / 2 + time * 1.1;
    satX = cx + orbitR * Math.cos(ang);
    satY = cy + orbitR * Math.sin(ang);
    vLive = 7.67;
    altKm = 400;
  } else if (mode === "elliptical") {
    const a = 148;
    const c = 56; // focus offset -> perigee = 92, apogee = 204
    const b = Math.sqrt(a * a - c * c);
    const M = time * 0.95;
    const E = M + 0.37 * Math.sin(M);
    satX = cx + c + a * Math.cos(E);
    satY = cy + b * Math.sin(E);
    const dist = Math.hypot(satX - cx, satY - cy);
    altKm = Math.round(Math.max(400, (dist - earthR) * 18));
    vLive = Math.sqrt((7.67 * 7.67 * orbitR * 2) / dist - 1.8);
  } else {
    const u = (time * 0.34) % 1;
    const s = u * 2.4;
    satX = cx + s * 130;
    satY = cy - orbitR - s * s * 14 + s * 20;
    vLive = Math.max(4.8, 11.2 - s * 2.4);
    altKm = Math.round(400 + s * 2400);
  }

  return (
    <VisualizerShell
      animationKey="phys-gravitation-orbit"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setMode("circular");
      }}
      controls={
        <div className="flex flex-wrap gap-2">
          <ModeButton active={mode === "suborbital"} onClick={() => setMode("suborbital")}>
            Sub-orbital (5.4 km/s)
          </ModeButton>
          <ModeButton active={mode === "circular"} onClick={() => setMode("circular")}>
            Circular Orbit (7.7 km/s)
          </ModeButton>
          <ModeButton active={mode === "elliptical"} onClick={() => setMode("elliptical")}>
            Elliptical Orbit (9.5 km/s)
          </ModeButton>
          <ModeButton active={mode === "escape"} onClick={() => setMode("escape")}>
            Escape Trajectory (11.2 km/s)
          </ModeButton>
        </div>
      }
      formulaReadout="v_o = sqrt(G M / r) | v_esc = sqrt(2 G M / R) = 11.2 km/s (Earth surface)"
      metrics={[
        { label: "Mode", value: mode.charAt(0).toUpperCase() + mode.slice(1), tone: "cobalt" },
        { label: "Altitude", value: `${altKm} km`, tone: "slate" },
        { label: "Live Speed", value: `${vLive.toFixed(2)} km/s`, tone: mode === "escape" ? "green" : "amber" },
        { label: "Surface Escape", value: "11.2 km/s", tone: "green" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        {/* Subtle orbital grid rings */}
        <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke="#E2E8F0" strokeDasharray="4 4" />
        <circle cx={cx} cy={cy} r={140} fill="none" stroke="#F1F5F9" />

        {/* Trajectory curves */}
        {mode === "suborbital" && (
          <path
            d={`M ${cx} ${cy - orbitR + 40} Q ${cx + 68} ${cy - 68} ${cx + earthR * Math.sin(1.48)} ${cy - earthR * Math.cos(1.48)}`}
            fill="none"
            stroke="#B45309"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        )}
        {mode === "circular" && (
          <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke="#1B3B8C" strokeWidth="2" strokeDasharray="6 4" />
        )}
        {mode === "elliptical" && (
          <ellipse
            cx={cx + 56}
            cy={cy}
            rx={148}
            ry={Math.sqrt(148 * 148 - 56 * 56)}
            fill="none"
            stroke="#1B3B8C"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        )}
        {mode === "escape" && (
          <path
            d={`M ${cx} ${cy - orbitR} Q ${cx + 150} ${cy - 90} 720 34`}
            fill="none"
            stroke="#15803D"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        )}

        {/* Earth */}
        <circle cx={cx} cy={cy} r={earthR + 8} fill="#EFF4FC" />
        <circle cx={cx} cy={cy} r={earthR} fill="#DBEAFE" stroke="#1B3B8C" strokeWidth="2" />
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">
          Earth
        </text>
        <text x={cx} y={cy + 19} textAnchor="middle" fontSize="9.5" fill="#475569">
          R = 6,371 km
        </text>

        {/* Gravity pull vector */}
        <line
          x1={satX}
          y1={satY}
          x2={satX + ((cx - satX) / Math.max(1, Math.hypot(cx - satX, cy - satY))) * 26}
          y2={satY + ((cy - satY) / Math.max(1, Math.hypot(cx - satX, cy - satY))) * 26}
          stroke="#B45309"
          strokeWidth="2"
        />

        {/* Spacecraft */}
        <circle cx={satX} cy={satY} r="7" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <text x={Math.min(705, satX + 12)} y={Math.max(24, satY - 8)} fontSize="10.5" fontWeight="600" fill="#0F172A">
          {vLive.toFixed(1)} km/s
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 7. Module 7: Bernoulli Venturi Pipe & Capillary Rise Toggle
// ---------------------------------------------------------------------------

function MatterBernoulliViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"venturi" | "capillary">("venturi");
  const [ratio, setRatio] = useState(0.55); // d2 / d1
  const [capRadiusMm, setCapRadiusMm] = useState(0.45);
  const { time, reset } = useSimTime(playing, 1);

  const v1 = 2.0;
  const v2 = v1 / (ratio * ratio);
  const rho = 1000;
  const deltaP = 0.5 * rho * (v2 * v2 - v1 * v1); // Pa
  const colDrop = Math.min(82, deltaP / 180);

  // Capillary rise for water: T = 0.0728 N/m, theta = 0 deg
  const T_water = 0.0728;
  const capH_mm = ((2 * T_water) / (rho * G * (capRadiusMm * 1e-3))) * 1000;
  const refH_mm = ((2 * T_water) / (rho * G * 1e-3)) * 1000;

  const pipeTop = (x: number) => {
    const center = 196;
    const wideHalf = 54;
    const narrowHalf = wideHalf * ratio;
    const bell = Math.exp(-Math.pow((x - 380) / 108, 2));
    return center - (wideHalf - (wideHalf - narrowHalf) * bell);
  };
  const pipeBot = (x: number) => 392 - pipeTop(x);

  return (
    <VisualizerShell
      animationKey="phys-matter-bernoulli"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setRatio(0.55);
        setCapRadiusMm(0.45);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "venturi"} onClick={() => setMode("venturi")}>
              Venturi Pipe (Bernoulli)
            </ModeButton>
            <ModeButton active={mode === "capillary"} onClick={() => setMode("capillary")}>
              Capillary Rise
            </ModeButton>
          </div>
          {mode === "venturi" ? (
            <SliderControl
              label="Throat Diameter Ratio (d2 / d1)"
              value={ratio}
              min={0.45}
              max={0.85}
              step={0.05}
              unit=""
              onChange={setRatio}
            />
          ) : (
            <SliderControl
              label="Tube Radius (r)"
              value={capRadiusMm}
              min={0.25}
              max={1.2}
              step={0.05}
              unit="mm"
              onChange={setCapRadiusMm}
            />
          )}
        </div>
      }
      formulaReadout={
        mode === "venturi"
          ? "A1 v1 = A2 v2 | P1 + 1/2 rho v1² = P2 + 1/2 rho v2²"
          : "h = (2 T cos θ) / (rho g r) (water in glass, T = 0.0728 N/m)"
      }
      metrics={
        mode === "venturi"
          ? [
              { label: "Wide Speed (v1)", value: `${v1.toFixed(2)} m/s`, tone: "slate" },
              { label: "Throat Speed (v2)", value: `${v2.toFixed(2)} m/s`, tone: "cobalt" },
              { label: "Pressure Drop", value: `${(deltaP / 1000).toFixed(2)} kPa`, tone: "amber" },
              { label: "Area Ratio (A1/A2)", value: `${(1 / (ratio * ratio)).toFixed(2)}x`, tone: "green" },
            ]
          : [
              { label: "Active Radius (r)", value: `${capRadiusMm.toFixed(2)} mm`, tone: "cobalt" },
              { label: "Capillary Rise (h)", value: `${capH_mm.toFixed(1)} mm`, tone: "green" },
              { label: "Ref Tube (1.0 mm)", value: `${refH_mm.toFixed(1)} mm`, tone: "slate" },
              { label: "Surface Tension", value: "0.073 N/m", tone: "amber" },
            ]
      }
    >
      {mode === "venturi" ? (
        <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
          {/* Vertical pressure columns */}
          {[
            { x: 165, drop: 0, label: "P1 (High)" },
            { x: 380, drop: colDrop, label: "P2 (Low)" },
            { x: 595, drop: 6, label: "P3" },
          ].map((col) => {
            const topY = pipeTop(col.x);
            const waterTop = 44 + col.drop;
            return (
              <g key={col.label}>
                <rect x={col.x - 14} y="32" width="28" height={topY - 32} fill="#FAF9F6" stroke="#0F172A" strokeWidth="1.6" />
                <rect x={col.x - 13} y={waterTop} width="26" height={Math.max(4, topY - waterTop + 2)} fill="#BFDBFE" />
                <text x={col.x} y="24" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={col.x === 380 ? "#B45309" : "#1B3B8C"}>
                  {col.label}
                </text>
              </g>
            );
          })}

          {/* Pipe outline */}
          <path
            d={`M 70 ${pipeTop(70)} ${Array.from({ length: 63 }, (_, i) => `L ${70 + i * 10} ${pipeTop(70 + i * 10)}`).join(" ")} L 690 ${pipeBot(690)} ${Array.from({ length: 63 }, (_, i) => `L ${690 - i * 10} ${pipeBot(690 - i * 10)}`).join(" ")} Z`}
            fill="#EFF4FC"
            stroke="#0F172A"
            strokeWidth="2.2"
          />

          {/* Streamline particles moving faster through throat */}
          {[-0.55, 0, 0.55].map((lane, li) =>
            Array.from({ length: 7 }, (_, pi) => {
              const rawU = (time * 0.25 + pi / 7 + li * 0.04) % 1;
              // Warp spacing slightly so particles stretch apart inside narrow throat
              const x = 78 + rawU * 604;
              const yMid = 196;
              const half = pipeBot(x) - yMid - 8;
              const isThroat = Math.abs(x - 380) < 90;
              return (
                <circle
                  key={`fp-${li}-${pi}`}
                  cx={x}
                  cy={yMid + lane * half}
                  r={isThroat ? 4.5 : 4}
                  fill={isThroat ? "#B45309" : "#1B3B8C"}
                />
              );
            })
          )}

          <text x="380" y="280" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            Narrower throat speeds fluid up -&gt; static pressure drops visibly in center column
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
          {/* Reservoir */}
          <rect x="140" y="210" width="480" height="62" fill="#EFF4FC" stroke="#0F172A" strokeWidth="2" />
          <line x1="140" y1="210" x2="620" y2="210" stroke="#1B3B8C" strokeWidth="2" />

          {/* Active adjustable tube */}
          {(() => {
            const wPx = 14 + capRadiusMm * 34;
            const hPx = Math.min(165, capH_mm * 2.55);
            const x = 290 - wPx / 2;
            const waterTop = 210 - hPx;
            return (
              <g>
                <rect x={x} y="34" width={wPx} height="202" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
                <path
                  d={`M ${x + 1} ${waterTop} Q ${290} ${waterTop + 8} ${x + wPx - 1} ${waterTop} L ${x + wPx - 1} 236 L ${x + 1} 236 Z`}
                  fill="#BFDBFE"
                />
                <text x={290} y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">
                  r = {capRadiusMm.toFixed(2)} mm | h = {capH_mm.toFixed(1)} mm
                </text>
              </g>
            );
          })()}

          {/* Reference 1.0 mm tube */}
          {(() => {
            const wPx = 14 + 1.0 * 34;
            const hPx = Math.min(165, refH_mm * 2.55);
            const x = 490 - wPx / 2;
            const waterTop = 210 - hPx;
            return (
              <g>
                <rect x={x} y="34" width={wPx} height="202" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.6" />
                <path
                  d={`M ${x + 1} ${waterTop} Q ${490} ${waterTop + 6} ${x + wPx - 1} ${waterTop} L ${x + wPx - 1} 236 L ${x + 1} 236 Z`}
                  fill="#E2E8F0"
                />
                <text x={490} y="24" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748B">
                  Ref: r = 1.00 mm | h = {refH_mm.toFixed(1)} mm
                </text>
              </g>
            );
          })()}

          <text x="380" y="290" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
            Smaller tube radius produces higher concave meniscus rise (h proportional to 1 / r)
          </text>
        </svg>
      )}
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 8. Module 8: Synchronized Simple Pendulum + Reference Circle + Sine Trace
// ---------------------------------------------------------------------------

function PeriodicShmViz() {
  const [playing, setPlaying] = useState(true);
  const [lengthM, setLengthM] = useState(1.2);
  const [ampDeg, setAmpDeg] = useState(22);
  const { time, reset } = useSimTime(playing, 1);

  const omega = Math.sqrt(G / lengthM);
  const periodT = 2 * Math.PI * Math.sqrt(lengthM / G);
  const phase = omega * time;
  const ampRad = (ampDeg * Math.PI) / 180;
  const theta = ampRad * Math.cos(phase);
  const vNorm = -Math.sin(phase);
  const xNorm = Math.cos(phase);

  // Pendulum coordinates
  const pOx = 135;
  const pOy = 46;
  const pLenPx = 88 + lengthM * 36;
  const bobX = pOx + pLenPx * Math.sin(theta);
  const bobY = pOy + pLenPx * Math.cos(theta);

  // Reference circle coordinates
  const rcX = 330;
  const rcY = 152;
  const rcR = 62;
  const dotX = rcX + rcR * Math.sin(phase);
  const dotY = rcY - rcR * xNorm;

  // Sine displacement & velocity traces
  const wavePath = (isVel: boolean) => {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const x = 426 + i * 4.4;
      const ph = phase - i * 0.14;
      const y = rcY - rcR * (isVel ? -Math.sin(ph) * 0.85 : Math.cos(ph));
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <VisualizerShell
      animationKey="phys-periodic-shm"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setLengthM(1.2);
        setAmpDeg(22);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Pendulum Length (L)"
            value={lengthM}
            min={0.4}
            max={2.4}
            step={0.1}
            unit="m"
            onChange={setLengthM}
          />
          <SliderControl
            label="Initial Swing Amplitude"
            value={ampDeg}
            min={10}
            max={30}
            step={1}
            unit="deg"
            onChange={setAmpDeg}
          />
        </div>
      }
      formulaReadout="T = 2 pi sqrt(L / g) | x(t) = A cos(omega t) | F_restoring = -m g sin θ"
      metrics={[
        { label: "Period (T)", value: `${periodT.toFixed(2)} s`, tone: "cobalt" },
        { label: "Angular Freq (omega)", value: `${omega.toFixed(2)} rad/s`, tone: "slate" },
        { label: "Live Angle (theta)", value: `${((theta * 180) / Math.PI).toFixed(1)} deg`, tone: "amber" },
        { label: "Normalized Vel", value: `${vNorm.toFixed(2)}`, tone: "green" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        {/* Panel dividers */}
        <line x1="246" y1="22" x2="246" y2="278" stroke="#E2E8F0" />
        <line x1="412" y1="22" x2="412" y2="278" stroke="#E2E8F0" />

        {/* Pendulum panel */}
        <text x="125" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Simple Pendulum
        </text>
        <line x1="90" y1={pOy} x2="180" y2={pOy} stroke="#0F172A" strokeWidth="3" />
        <line x1={pOx} y1={pOy} x2={pOx} y2={pOy + pLenPx + 14} stroke="#CBD5E1" strokeDasharray="4 4" />
        <line x1={pOx} y1={pOy} x2={bobX} y2={bobY} stroke="#0F172A" strokeWidth="2" />
        {/* Restoring force arrow */}
        <line
          x1={bobX}
          y1={bobY}
          x2={bobX - Math.sin(theta) * 95}
          y2={bobY + Math.sin(theta) * Math.sin(theta) * 40}
          stroke="#B45309"
          strokeWidth="2.4"
        />
        <circle cx={bobX} cy={bobY} r="13" fill="#1B3B8C" stroke="#FFFFFF" strokeWidth="2" />
        <text x="125" y="276" textAnchor="middle" fontSize="10" fontWeight="600" fill="#B45309">
          Amber: Restoring force toward center
        </text>

        {/* Reference circle panel */}
        <text x={rcX} y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Reference Circle
        </text>
        <circle cx={rcX} cy={rcY} r={rcR} fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.6" />
        <line x1={rcX - rcR - 10} y1={rcY} x2={rcX + rcR + 10} y2={rcY} stroke="#E2E8F0" />
        <line x1={rcX} y1={rcY} x2={dotX} y2={dotY} stroke="#1B3B8C" strokeWidth="2" />
        <circle cx={dotX} cy={dotY} r="5.5" fill="#1B3B8C" />
        <line x1={dotX} y1={dotY} x2="426" y2={dotY} stroke="#94A3B8" strokeDasharray="3 3" />

        {/* Live Sine Traces panel */}
        <text x="586" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
          Scrolling Displacement &amp; Velocity
        </text>
        <line x1="426" y1={rcY} x2="736" y2={rcY} stroke="#CBD5E1" />
        <path d={wavePath(true)} fill="none" stroke="#15803D" strokeWidth="1.8" strokeDasharray="4 3" />
        <path d={wavePath(false)} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <circle cx="426" cy={dotY} r="5" fill="#1B3B8C" />

        <text x="434" y="264" fontSize="10.5" fontWeight="600" fill="#1B3B8C">
          Solid Cobalt: Displacement x(t)
        </text>
        <text x="434" y="280" fontSize="10.5" fontWeight="600" fill="#15803D">
          Dashed Green: Velocity v(t) (90 deg ahead)
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 9. Module 9: Standing Waves & Acoustic Beats
// ---------------------------------------------------------------------------

function WavesStandingViz() {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<"standing" | "beats">("standing");
  const [harmonic, setHarmonic] = useState(2);
  const [f1, setF1] = useState(6);
  const [f2, setF2] = useState(7);
  const { time, reset } = useSimTime(playing, 1);

  const fBeat = Math.abs(f1 - f2);
  const xStart = 60;
  const xEnd = 700;
  const span = xEnd - xStart;
  const midY = 152;
  const ampPx = 74;

  const standingD = (waveType: "sum" | "inc" | "ref") => {
    const pts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = xStart + u * span;
      const k = harmonic * Math.PI * u;
      const w = 2.6 * time * Math.sqrt(harmonic);
      let y = 0;
      if (waveType === "sum") {
        y = ampPx * Math.sin(k) * Math.cos(w);
      } else if (waveType === "inc") {
        y = (ampPx / 2) * Math.sin(k - w);
      } else {
        y = (ampPx / 2) * Math.sin(k + w);
      }
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${(midY - y).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const beatsD = (isEnv: boolean, sign = 1) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const x = xStart + u * span;
      const tt = u * 2.0 + time * 0.16;
      const env = Math.cos(Math.PI * (f1 - f2) * tt);
      const y = isEnv
        ? sign * 76 * Math.abs(env)
        : 76 * env * Math.sin(Math.PI * (f1 + f2) * tt);
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${(midY - y).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <VisualizerShell
      animationKey="phys-waves-standing"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setHarmonic(2);
        setF1(6);
        setF2(7);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex gap-2">
            <ModeButton active={mode === "standing"} onClick={() => setMode("standing")}>
              Standing Waves
            </ModeButton>
            <ModeButton active={mode === "beats"} onClick={() => setMode("beats")}>
              Acoustic Beats
            </ModeButton>
          </div>
          {mode === "standing" ? (
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <span className="text-xs font-medium text-[#475569]">Harmonic Mode:</span>
              {[1, 2, 3, 4].map((n) => (
                <ModeButton key={n} active={harmonic === n} onClick={() => setHarmonic(n)}>
                  n = {n}
                </ModeButton>
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <SliderControl label="Source f1" value={f1} min={4} max={10} step={0.5} unit="Hz" onChange={setF1} />
              <SliderControl label="Source f2" value={f2} min={4} max={10} step={0.5} unit="Hz" onChange={setF2} />
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "standing"
          ? `lambda_${harmonic} = 2L / ${harmonic} | Nodes = ${harmonic + 1} | Antinodes = ${harmonic}`
          : `f_beat = |f1 - f2| = |${f1.toFixed(1)} - ${f2.toFixed(1)}| = ${fBeat.toFixed(1)} Hz`
      }
      metrics={
        mode === "standing"
          ? [
              { label: "Harmonic (n)", value: `${harmonic}`, tone: "cobalt" },
              { label: "Nodes (Zero)", value: `${harmonic + 1}`, tone: "slate" },
              { label: "Antinodes (Max)", value: `${harmonic}`, tone: "amber" },
              { label: "Wavelength", value: `2L / ${harmonic}`, tone: "green" },
            ]
          : [
              { label: "Frequency f1", value: `${f1.toFixed(1)} Hz`, tone: "cobalt" },
              { label: "Frequency f2", value: `${f2.toFixed(1)} Hz`, tone: "slate" },
              { label: "Beat Frequency", value: `${fBeat.toFixed(1)} Hz`, tone: "amber" },
              { label: "Carrier Avg", value: `${((f1 + f2) / 2).toFixed(1)} Hz`, tone: "green" },
            ]
      }
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        <line x1={xStart} y1={midY} x2={xEnd} y2={midY} stroke="#CBD5E1" strokeWidth="1.2" />

        {mode === "standing" ? (
          <g>
            {/* Fixed boundary posts */}
            <rect x={xStart - 8} y={62} width="8" height="180" fill="#0F172A" rx="2" />
            <rect x={xEnd} y={62} width="8" height="180" fill="#0F172A" rx="2" />

            {/* Traveling component waves */}
            <path d={standingD("inc")} fill="none" stroke="#15803D" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.65" />
            <path d={standingD("ref")} fill="none" stroke="#B45309" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.65" />

            {/* Resultant standing wave */}
            <path d={standingD("sum")} fill="none" stroke="#1B3B8C" strokeWidth="3.2" strokeLinecap="round" />

            {/* Node dots */}
            {Array.from({ length: harmonic + 1 }, (_, i) => {
              const nx = xStart + (i / harmonic) * span;
              return (
                <g key={`n-${i}`}>
                  <circle cx={nx} cy={midY} r="6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
                  <text x={nx} y={midY + 24} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                    N
                  </text>
                </g>
              );
            })}

            {/* Antinode markers */}
            {Array.from({ length: harmonic }, (_, i) => {
              const ax = xStart + ((i + 0.5) / harmonic) * span;
              return (
                <g key={`a-${i}`}>
                  <line x1={ax} y1={midY - ampPx} x2={ax} y2={midY + ampPx} stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx={ax} cy={midY - ampPx} r="3.5" fill="#B45309" />
                  <text x={ax} y={midY - ampPx - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
                    A
                  </text>
                </g>
              );
            })}

            <text x="380" y="276" textAnchor="middle" fontSize="11" fill="#475569">
              Dashed waves travel opposite ways; their sum locks Nodes in place while Antinodes swing peak-to-peak
            </text>
          </g>
        ) : (
          <g>
            <path d={beatsD(true, 1)} fill="none" stroke="#B45309" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d={beatsD(true, -1)} fill="none" stroke="#B45309" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d={beatsD(false)} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />
            <text x="380" y="276" textAnchor="middle" fontSize="11" fill="#475569">
              Dashed amber envelope swells loud and quiet {fBeat.toFixed(1)} times every second
            </text>
          </g>
        )}
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// 10. Module 10: Ideal Gas Chamber & Kinetic Theory
// ---------------------------------------------------------------------------

interface ParticleSeed {
  x0: number;
  y0: number;
  ux: number;
  uy: number;
  speedMul: number;
}

const GAS_PARTICLES: ParticleSeed[] = Array.from({ length: 22 }, (_, i) => {
  const angle = (i * 137.5 * Math.PI) / 180;
  return {
    x0: 0.12 + ((i * 37) % 76) / 100,
    y0: 0.12 + ((i * 53) % 76) / 100,
    ux: Math.cos(angle),
    uy: Math.sin(angle),
    speedMul: 0.72 + ((i * 19) % 10) * 0.06,
  };
});

function triangleBounce(pos: number, min: number, max: number) {
  const span = Math.max(10, max - min);
  const period = 2 * span;
  const m = (((pos - min) % period) + period) % period;
  return m <= span ? min + m : max - (m - span);
}

function GasKineticViz() {
  const [playing, setPlaying] = useState(true);
  const [tempK, setTempK] = useState(300);
  const [volumeL, setVolumeL] = useState(8.0);
  const { time, reset } = useSimTime(playing, 1);

  const nMoles = 0.25;
  const R = 8.314;
  const M_N2 = 0.028; // kg/mol
  const pressureKpa = (nMoles * R * tempK) / volumeL; // kPa (since L -> 10^-3 m^3 cancels Pa -> kPa)
  const vRms = Math.sqrt((3 * R * tempK) / M_N2);

  // Cylinder geometry
  const cylLeft = 104;
  const cylRight = 500;
  const cylTop = 58;
  const cylBot = 248;
  const pistonX = cylLeft + ((volumeL - 0) / 10) * (cylRight - cylLeft);
  const speedPxPerSec = Math.sqrt(tempK / 300) * 140;
  const maxP = 320;
  const pFrac = Math.min(1, pressureKpa / maxP);

  return (
    <VisualizerShell
      animationKey="phys-gas-kinetic"
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setTempK(300);
        setVolumeL(8.0);
      }}
      controls={
        <div className="grid gap-4 md:grid-cols-2">
          <SliderControl
            label="Gas Temperature (T)"
            value={tempK}
            min={150}
            max={600}
            step={10}
            unit="K"
            onChange={setTempK}
          />
          <SliderControl
            label="Chamber Volume (V)"
            value={volumeL}
            min={4.0}
            max={10.0}
            step={0.2}
            unit="L"
            onChange={setVolumeL}
          />
        </div>
      }
      formulaReadout="P V = n R T | v_rms = sqrt(3 R T / M) | N2 gas (n = 0.25 mol)"
      metrics={[
        { label: "Temperature (T)", value: `${tempK} K`, tone: tempK > 420 ? "amber" : "slate" },
        { label: "Volume (V)", value: `${volumeL.toFixed(1)} L`, tone: "cobalt" },
        { label: "Pressure (P)", value: `${pressureKpa.toFixed(1)} kPa`, tone: pressureKpa > 190 ? "amber" : "green" },
        { label: "RMS Speed", value: `${vRms.toFixed(0)} m/s`, tone: "cobalt" },
      ]}
    >
      <svg viewBox="0 0 760 300" className="block w-full min-w-[600px] bg-[#FFFFFF]">
        {/* Chamber interior */}
        <rect
          x={cylLeft}
          y={cylTop}
          width={Math.max(40, pistonX - cylLeft)}
          height={cylBot - cylTop}
          fill={tempK > 430 ? "#FFFBEB" : "#FAF9F6"}
        />

        {/* Thick cylinder walls */}
        <path
          d={`M ${cylRight + 24} ${cylTop} H ${cylLeft} V ${cylBot} H ${cylRight + 24}`}
          fill="none"
          stroke="#0F172A"
          strokeWidth="4"
        />

        {/* Volume ruler along bottom */}
        {[2, 4, 6, 8, 10].map((v) => {
          const rx = cylLeft + (v / 10) * (cylRight - cylLeft);
          return (
            <g key={`vr-${v}`}>
              <line x1={rx} y1={cylBot} x2={rx} y2={cylBot + 8} stroke="#64748B" strokeWidth="1.5" />
              <text x={rx} y={cylBot + 22} textAnchor="middle" fontSize="10" fill="#475569">
                {v}L
              </text>
            </g>
          );
        })}

        {/* Movable cobalt piston */}
        <rect x={pistonX} y={cylTop + 2} width="18" height={cylBot - cylTop - 4} fill="#1B3B8C" rx="2" />
        <rect x={pistonX + 18} y="143" width="38" height="18" fill="#64748B" rx="2" />
        <text x={pistonX + 9} y={cylTop - 10} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">
          Piston
        </text>

        {/* Elastic bouncing molecules */}
        {GAS_PARTICLES.map((p, i) => {
          const xStart = cylLeft + 8 + p.x0 * Math.max(24, pistonX - cylLeft - 16);
          const yStart = cylTop + 8 + p.y0 * (cylBot - cylTop - 16);
          const x = triangleBounce(
            xStart + p.ux * p.speedMul * speedPxPerSec * time,
            cylLeft + 7,
            Math.max(cylLeft + 18, pistonX - 7)
          );
          const y = triangleBounce(
            yStart + p.uy * p.speedMul * speedPxPerSec * time,
            cylTop + 7,
            cylBot - 7
          );
          const fast = p.speedMul * Math.sqrt(tempK / 300) > 1.08;
          return (
            <circle
              key={`gp-${i}`}
              cx={x}
              cy={y}
              r="5"
              fill={fast ? "#B45309" : "#1B3B8C"}
              opacity="0.88"
            />
          );
        })}

        {/* Pressure Gauge Column on right */}
        <line x1="590" y1="36" x2="590" y2="262" stroke="#E2E8F0" />
        <text x="668" y="48" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          Wall Pressure
        </text>
        <rect x="644" y="64" width="48" height="174" rx="5" fill="#FAF9F6" stroke="#0F172A" strokeWidth="1.8" />
        <rect
          x="646"
          y={236 - pFrac * 170}
          width="44"
          height={Math.max(4, pFrac * 170)}
          rx="3"
          fill={pressureKpa > 190 ? "#B45309" : "#15803D"}
        />
        <text x="668" y="260" textAnchor="middle" fontSize="12" fontWeight="700" fill={pressureKpa > 190 ? "#B45309" : "#15803D"}>
          {pressureKpa.toFixed(1)} kPa
        </text>
      </svg>
    </VisualizerShell>
  );
}

// ---------------------------------------------------------------------------
// Public Dispatcher
// ---------------------------------------------------------------------------

export function PhysicsVisualizersPhase1({
  animationKey,
}: PhysicsVisualizersPhase1Props) {
  switch (animationKey) {
    case "phys-measurement-vernier":
      return <VernierCaliperViz />;
    case "phys-vectors-boat-river":
      return <BoatRiverViz />;
    case "phys-dynamics-projectile":
      return <ProjectileViz />;
    case "phys-newtonian-banking":
      return <BankedCurveViz />;
    case "phys-work-energy-roller":
      return <WorkEnergyViz />;
    case "phys-gravitation-orbit":
      return <GravitationOrbitViz />;
    case "phys-matter-bernoulli":
      return <MatterBernoulliViz />;
    case "phys-periodic-shm":
      return <PeriodicShmViz />;
    case "phys-waves-standing":
      return <WavesStandingViz />;
    case "phys-gas-kinetic":
      return <GasKineticViz />;
  }
}
