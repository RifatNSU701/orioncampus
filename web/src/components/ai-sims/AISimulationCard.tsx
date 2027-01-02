"use client";

import type { ReactNode } from "react";
import { Info } from "lucide-react";
import {
  PhysicsVisualizerControls,
  type PhysicsSpeed,
} from "@/components/PhysicsVisualizerControls";
import {
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/physics-sims/PhysicsSimulationCard";

export type AISpeed = PhysicsSpeed;
export { SimModeButton, SimSlider, useSimClock };

export interface AISimMetric {
  label: string;
  value: string;
  tone?: "cobalt" | "green" | "amber" | "red" | "slate";
}

export interface AISimLegendItem {
  label: string;
  color: string;
  dashed?: boolean;
}

/**
 * Deterministic seeded PRNG (Mulberry32) so simulations are repeatable,
 * SSR-safe, and free of React hydration mismatches.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface AISimulationCardProps {
  code: string;
  title: string;
  subtitle: string;
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  speed: AISpeed;
  onSpeedChange: (speed: AISpeed) => void;
  controls: ReactNode;
  legend?: AISimLegendItem[];
  formulaReadout: string;
  metrics: AISimMetric[];
  explanation: string;
  children: ReactNode;
}

export function AISimulationCard({
  code,
  title,
  subtitle,
  playing,
  onTogglePlay,
  onReset,
  speed,
  onSpeedChange,
  controls,
  legend,
  formulaReadout,
  metrics,
  explanation,
  children,
}: AISimulationCardProps) {
  const toneClass = (tone?: AISimMetric["tone"]) => {
    switch (tone) {
      case "green":
        return "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]";
      case "amber":
        return "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
      case "red":
        return "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]";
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
              Interactive AI Simulation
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

      {/* Optional Legend Row */}
      {legend && legend.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[11px] font-medium text-[#475569] sm:px-5">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              {item.dashed ? (
                <span
                  className="inline-block h-0 w-4 border-t-2 border-dashed"
                  style={{ borderColor: item.color }}
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm border border-[#0F172A]/15"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
              )}
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}

      {/* Responsive SVG / Canvas Simulation Stage */}
      <div className="w-full overflow-hidden bg-[#FFFFFF]">{children}</div>

      {/* Live Formula & Telemetry Bar */}
      <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
          <span className="text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
            Live Telemetry &amp; Formula
          </span>
          <code className="break-words rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#0F172A]">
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

      {/* Concept Explanation Strip */}
      <div className="flex items-start gap-2.5 border-t border-[#DBEAFE] bg-[#EFF4FC]/70 px-4 py-3 text-xs leading-relaxed text-[#1E3A8A] sm:px-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B8C]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[#0F172A]">Key mechanism: </strong>
          {explanation}
        </p>
      </div>
    </article>
  );
}
