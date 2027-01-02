"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import {
  BASE_SIM_RATE,
  PhysicsVisualizerControls,
  type PhysicsSpeed,
} from "@/components/PhysicsVisualizerControls";

export interface SimMetric {
  label: string;
  value: string;
  tone?: "cobalt" | "green" | "amber" | "slate";
}

/**
 * Shared requestAnimationFrame clock for all sub-module simulations.
 * Clamps dt <= 0.05 s so background tab switches never cause jumps, and
 * scales base motion cleanly by BASE_SIM_RATE * rateScale * speed.
 */
export function useSimClock(
  playing: boolean,
  speed: PhysicsSpeed,
  rateScale = 1
) {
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
        const rawDt = (now - lastRef.current) / 1000;
        const dt = Math.min(Math.max(rawDt, 0), 0.05);
        setTime((prev) => prev + dt * BASE_SIM_RATE * rateScale * speed);
      }
      lastRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastRef.current = null;
    };
  }, [playing, speed, rateScale]);

  const reset = () => {
    lastRef.current = null;
    setTime(0);
  };

  return { time, reset };
}

export function SimSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  decimals,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
  onChange: (val: number) => void;
}) {
  const precision =
    typeof decimals === "number"
      ? decimals
      : Number.isInteger(step)
        ? 0
        : step < 0.05
          ? 2
          : 1;

  return (
    <label className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#334155]">{label}</span>
        <span className="font-mono font-semibold text-[#1B3B8C] tabular-nums">
          {value.toFixed(precision)}
          {unit ? ` ${unit}` : ""}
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

export function SimModeButton({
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
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
          : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:border-[#94A3B8] hover:bg-[#FAF9F6]"
      }`}
    >
      {children}
    </button>
  );
}

interface PhysicsSimulationCardProps {
  code: string;
  title: string;
  subtitle: string;
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  speed: PhysicsSpeed;
  onSpeedChange: (speed: PhysicsSpeed) => void;
  controls: ReactNode;
  formulaReadout: string;
  metrics: SimMetric[];
  explanation: string;
  children: ReactNode;
}

export function PhysicsSimulationCard({
  code,
  title,
  subtitle,
  playing,
  onTogglePlay,
  onReset,
  speed,
  onSpeedChange,
  controls,
  formulaReadout,
  metrics,
  explanation,
  children,
}: PhysicsSimulationCardProps) {
  const toneClass = (tone?: SimMetric["tone"]) => {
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
    <article className="w-full min-w-0 overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
      <div className="h-1 w-full bg-[#1B3B8C]" />

      {/* Header + Universal Playback & Speed Controls */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2 py-0.5 text-[10.5px] font-semibold tracking-wider text-[#1B3B8C] uppercase">
              Interactive Simulation
            </span>
            <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#475569]">
              {code}
            </span>
          </div>
          <h4 className="mt-1.5 font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
            {title}
          </h4>
          <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {subtitle}
          </p>
        </div>

        <div className="shrink-0">
          <PhysicsVisualizerControls
            playing={playing}
            onTogglePlay={onTogglePlay}
            onReset={onReset}
            speed={speed}
            onSpeedChange={onSpeedChange}
          />
        </div>
      </div>

      {/* Parameter Sliders / Mode Toggles */}
      <div className="border-b border-[#E2E8F0] bg-[#FAF9F6]/70 px-4 py-3.5 sm:px-5">
        {controls}
      </div>

      {/* Responsive SVG Simulation Stage */}
      <div className="w-full overflow-hidden bg-[#FFFFFF]">{children}</div>

      {/* Live Formula & SI Telemetry Bar */}
      <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
          <span className="text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
            Live Telemetry &amp; Formula
          </span>
          <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#0F172A] break-words">
            {formulaReadout}
          </code>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`rounded-md border px-3 py-2 ${toneClass(m.tone)}`}
            >
              <div className="text-[10px] font-semibold tracking-wider uppercase opacity-80">
                {m.label}
              </div>
              <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums sm:text-sm">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scientific Explanation Strip */}
      <div className="flex items-start gap-2.5 border-t border-[#DBEAFE] bg-[#EFF4FC]/70 px-4 py-3 text-xs leading-relaxed text-[#1E3A8A] sm:px-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B8C]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#0F172A]">Why this happens: </strong>
          {explanation}
        </p>
      </div>
    </article>
  );
}
