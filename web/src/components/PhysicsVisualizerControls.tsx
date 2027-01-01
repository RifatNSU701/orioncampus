"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

export const PHYSICS_SPEED_OPTIONS = [0.25, 0.5, 1, 1.5] as const;
export type PhysicsSpeed = (typeof PHYSICS_SPEED_OPTIONS)[number];

/**
 * Calibrates the base simulation rate to 38% of the original speed so learners
 * can comfortably trace vectors, waveforms, orbits, and particle collisions at 1x.
 */
export const BASE_SIM_RATE = 0.38;

interface PhysicsPlaybackContextValue {
  speed: PhysicsSpeed;
  setSpeed: (next: PhysicsSpeed) => void;
}

const PhysicsPlaybackContext = createContext<PhysicsPlaybackContextValue>({
  speed: 1,
  setSpeed: () => {},
});

export function PhysicsPlaybackProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [speed, setSpeed] = useState<PhysicsSpeed>(1);
  const value = useMemo(() => ({ speed, setSpeed }), [speed]);

  return (
    <PhysicsPlaybackContext.Provider value={value}>
      {children}
    </PhysicsPlaybackContext.Provider>
  );
}

export function usePhysicsSpeed(): PhysicsPlaybackContextValue {
  return useContext(PhysicsPlaybackContext);
}

interface PhysicsVisualizerControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  speed: PhysicsSpeed;
  onSpeedChange: (speed: PhysicsSpeed) => void;
}

export function PhysicsVisualizerControls({
  playing,
  onTogglePlay,
  onReset,
  speed,
  onSpeedChange,
}: PhysicsVisualizerControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onTogglePlay}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
      >
        {playing ? (
          <>
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pause</span>
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Play</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9]"
        aria-label="Reset simulation"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Reset</span>
      </button>

      <div
        className="inline-flex items-center gap-0.5 rounded-md border border-[#E2E8F0] bg-[#FAF9F6] p-0.5"
        role="group"
        aria-label="Simulation speed"
      >
        {PHYSICS_SPEED_OPTIONS.map((opt) => {
          const active = speed === opt;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onSpeedChange(opt)}
              className={`rounded px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                active
                  ? "bg-[#1B3B8C] text-[#FFFFFF]"
                  : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              }`}
            >
              {opt}x
            </button>
          );
        })}
      </div>
    </div>
  );
}
