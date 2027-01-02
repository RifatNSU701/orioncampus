"use client";

import { useMemo, useState } from "react";
import {
  AISimulationCard,
  type AISpeed,
  SimModeButton,
  SimSlider,
  createSeededRng,
  useSimClock,
} from "@/components/ai-sims/AISimulationCard";

// ===========================================================================
// Shared Non-Convex Landscape Function (used in 5.1, 5.2, 5.3, 6.1)
// ===========================================================================

function multiPeakObjective(x: number): number {
  // x in [0, 100]: global peak near 73, local peak near 21, plateau near 44..54
  const globalPeak = 82 * Math.exp(-Math.pow((x - 73) / 10, 2));
  const localPeak = 56 * Math.exp(-Math.pow((x - 21) / 8, 2));
  const shoulder = 32 * Math.exp(-Math.pow((x - 49) / 13, 2));
  const flatPatch = x >= 44 && x <= 53 ? 32 : 0;
  return Math.max(8, globalPeak + localPeak * 0.85 + Math.max(shoulder * 0.5, flatPatch * 0.65));
}

function buildLandscapePath(xMin: number, xMax: number, w: number, h: number, padX: number, padY: number): string {
  const pts: string[] = [];
  const samples = 120;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = xMin + t * (xMax - xMin);
    const val = multiPeakObjective(x);
    const sx = padX + t * w;
    const sy = padY + h - (val / 100) * h;
    pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }
  return pts.join(" ");
}

// ===========================================================================
// 5.1: Hill Climbing on a Multi-Peak Landscape
// ===========================================================================

export function HillClimbingLandscapeSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"steepest" | "restart">("steepest");
  const [startX, setStartX] = useState(14);
  const { time, reset } = useSimClock(playing, speed, 1.5);

  const trace = useMemo(() => {
    const steps: Array<{ x: number; y: number; restart: number; status: string }> = [];
    const runAscent = (initX: number, restartId: number) => {
      let cur = initX;
      steps.push({ x: cur, y: multiPeakObjective(cur), restart: restartId, status: "Ascending" });
      for (let i = 0; i < 24; i++) {
        const left = Math.max(2, cur - 2.2);
        const right = Math.min(98, cur + 2.2);
        const fC = multiPeakObjective(cur);
        const fL = multiPeakObjective(left);
        const fR = multiPeakObjective(right);
        if (fL > fC && fL >= fR) {
          cur = left;
        } else if (fR > fC) {
          cur = right;
        } else {
          const isGlobal = multiPeakObjective(cur) > 75;
          steps.push({
            x: cur,
            y: fC,
            restart: restartId,
            status: isGlobal ? "Global Peak" : "Stuck: Local Opt",
          });
          break;
        }
        steps.push({ x: cur, y: multiPeakObjective(cur), restart: restartId, status: "Ascending" });
      }
    };
    runAscent(startX, 1);
    if (mode === "restart") {
      runAscent(48, 2);
      runAscent(65, 3);
    }
    return steps;
  }, [startX, mode]);

  const stepIdx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[stepIdx] ?? trace[0];
  const bestSoFar = trace.slice(0, stepIdx + 1).reduce((b, s) => (s.y > b.y ? s : b), trace[0]);
  const curve = useMemo(() => buildLandscapePath(0, 100, 680, 168, 40, 32), []);

  const px = (x: number) => 40 + (x / 100) * 680;
  const py = (y: number) => 32 + 168 - (y / 100) * 168;

  return (
    <AISimulationCard
      code="5.1"
      title="Hill Climbing on a Multi-Peak Landscape"
      subtitle="Click the landscape or drag the start slider to see Steepest-Ascent trap on local peaks while Random-Restart escapes to the global peak."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setStartX(14); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Current agent state", color: "#1B3B8C" },
        { label: "Global optimum (~73)", color: "#15803D" },
        { label: "Local trap (~21)", color: "#DC2626" },
      ]}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "steepest"} onClick={() => { setMode("steepest"); reset(); }}>
              Steepest-Ascent
            </SimModeButton>
            <SimModeButton active={mode === "restart"} onClick={() => { setMode("restart"); reset(); }}>
              Random-Restart (3 runs)
            </SimModeButton>
          </div>
          <div className="w-full sm:w-60">
            <SimSlider label="Start Position x0" value={startX} min={4} max={94} step={1} unit="" onChange={(v) => { setStartX(v); reset(); }} />
          </div>
        </div>
      }
      formulaReadout={`x_{t+1} = argmax_{x' in N(x_t)} f(x')  |  Best f(x) = ${bestSoFar.y.toFixed(1)} at x = ${bestSoFar.x.toFixed(0)}`}
      metrics={[
        { label: "Current x", value: cur.x.toFixed(1), tone: "cobalt" },
        { label: "Objective f(x)", value: cur.y.toFixed(1), tone: cur.y > 75 ? "green" : "amber" },
        { label: "Restart Run", value: `#${cur.restart}`, tone: "slate" },
        { label: "Status", value: cur.status, tone: cur.status.includes("Local") ? "red" : cur.status.includes("Global") ? "green" : "cobalt" },
      ]}
      explanation={`Pure hill climbing never moves downhill, so starting left of the valley (x < 35) traps it on the smaller local peak near x = 21. Random-restart hill climbing launches independent climbs from new seeds until discovering the global peak near x = 73.`}
    >
      <svg
        viewBox="0 0 760 236"
        className="block h-auto w-full cursor-pointer bg-[#FFFFFF]"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const frac = (e.clientX - rect.left) / rect.width;
          const xDomain = Math.max(4, Math.min(94, Math.round(((frac * 760 - 40) / 680) * 100)));
          setStartX(xDomain);
          reset();
        }}
      >
        <line x1="40" y1="200" x2="720" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
        <path d={`${curve} L 720 200 L 40 200 Z`} fill="#EFF4FC" />
        <path d={curve} fill="none" stroke="#1B3B8C" strokeWidth="2.5" />

        {/* Annotations */}
        <line x1={px(21)} y1={py(multiPeakObjective(21))} x2={px(21)} y2="200" stroke="#DC2626" strokeDasharray="4 3" />
        <text x={px(21)} y={py(multiPeakObjective(21)) - 10} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626">Local Peak</text>
        <text x={px(48)} y={py(multiPeakObjective(48)) - 10} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#B45309">Plateau</text>
        <line x1={px(73)} y1={py(multiPeakObjective(73))} x2={px(73)} y2="200" stroke="#15803D" strokeDasharray="4 3" />
        <text x={px(73)} y={py(multiPeakObjective(73)) - 10} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803D">Global Peak</text>

        {/* Trail */}
        {trace.slice(0, stepIdx + 1).map((pt, i) => (
          <circle key={i} cx={px(pt.x)} cy={py(pt.y)} r="3" fill={pt.restart === 1 ? "#1B3B8C" : "#15803D"} opacity="0.55" />
        ))}
        <circle cx={px(cur.x)} cy={py(cur.y)} r="9" fill={cur.y > 75 ? "#15803D" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="380" y="224" textAnchor="middle" fontSize="10" fill="#64748B">Click anywhere on the landscape to relocate start state x0.</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 5.2: Local Beam Search & Tabu Search Explorer
// ===========================================================================

export function BeamTabuSearchSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [beamK, setBeamK] = useState(3);
  const [tenure, setTenure] = useState(4);
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const step = Math.floor(time) % 10;
  const curve = useMemo(() => buildLandscapePath(0, 100, 680, 160, 40, 32), []);
  const px = (x: number) => 40 + (x / 100) * 680;
  const py = (y: number) => 32 + 160 - (y / 100) * 160;

  const beams = useMemo(() => {
    const starts = [12, 33, 56, 86, 44].slice(0, beamK);
    return starts.map((s) => {
      const path = [s];
      let cur = s;
      const tabu: number[] = [];
      for (let i = 0; i < 9; i++) {
        const candidates = [cur - 4, cur + 4].filter((v) => v >= 4 && v <= 96);
        const allowed = candidates.filter((v) => !tabu.includes(Math.round(v)));
        const pool = allowed.length > 0 ? allowed : candidates;
        pool.sort((a, b) => multiPeakObjective(b) - multiPeakObjective(a));
        const next = pool[0] ?? cur;
        tabu.push(Math.round(cur));
        if (tabu.length > tenure) tabu.shift();
        cur = next;
        path.push(cur);
      }
      return { path, tabu };
    });
  }, [beamK, tenure]);

  const currentBest = beams.reduce(
    (best, b) => {
      const x = b.path[step] ?? b.path[0];
      const y = multiPeakObjective(x);
      return y > best.y ? { x, y } : best;
    },
    { x: 0, y: -1 }
  );

  const activeTabuZone = beams[0]?.path.slice(Math.max(0, step - tenure), step) ?? [];

  return (
    <AISimulationCard
      code="5.2"
      title="Local Beam Search & Tabu Tenure Explorer"
      subtitle="Run k parallel states simultaneously while tabu tenure marks recently visited neighborhoods forbidden to prevent oscillation."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Active beam particles (k)", color: "#1B3B8C" },
        { label: "Tabu forbidden window", color: "#DC2626" },
        { label: "Best beam position", color: "#15803D" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Parallel Beam Width k" value={beamK} min={1} max={5} step={1} unit="beams" onChange={(v) => { setBeamK(v); reset(); }} />
          <SimSlider label="Tabu Tenure Window" value={tenure} min={1} max={6} step={1} unit="steps" onChange={(v) => { setTenure(v); reset(); }} />
        </div>
      }
      formulaReadout={`Beam(t) = top-k(Successors(Beam(t-1)))  |  Tabu Tenure = ${tenure} steps`}
      metrics={[
        { label: "Step", value: `${step} / 9`, tone: "cobalt" },
        { label: "Active Beams", value: `k = ${beamK}`, tone: "slate" },
        { label: "Best f(x)", value: currentBest.y.toFixed(1), tone: currentBest.y > 75 ? "green" : "amber" },
        { label: "Tabu Slots", value: `${activeTabuZone.length} locked`, tone: "red" },
      ]}
      explanation={`Local Beam Search keeps k active states sharing information across regions, drastically lowering the chance that every particle stalls in the same basin. Tabu tenure locks recently visited coordinates out of selection so a search cannot cycle back and forth across a ridge.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="40" y1="192" x2="720" y2="192" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Tabu forbidden zones */}
        {activeTabuZone.map((tx, i) => (
          <rect
            key={`${tx}-${i}`}
            x={px(tx) - 10}
            y="32"
            width="20"
            height="160"
            fill="#DC2626"
            opacity="0.12"
          />
        ))}
        <path d={curve} fill="none" stroke="#1B3B8C" strokeWidth="2.5" />
        {beams.map((b, idx) => {
          const bx = b.path[step] ?? b.path[0];
          const by = multiPeakObjective(bx);
          const isBest = Math.abs(by - currentBest.y) < 0.01;
          return (
            <g key={idx}>
              <circle cx={px(bx)} cy={py(by)} r={isBest ? 9 : 7} fill={isBest ? "#15803D" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="2" />
              <text x={px(bx)} y={py(by) - 13} textAnchor="middle" fontSize="9" fontWeight="700" fill={isBest ? "#15803D" : "#1B3B8C"}>
                B{idx + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 5.3: Simulated Annealing Boltzmann Explorer
// ===========================================================================

export function SimulatedAnnealingSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [initTemp, setInitTemp] = useState(40);
  const [alpha, setAlpha] = useState(0.92);
  const { time, reset } = useSimClock(playing, speed, 1.5);

  const trace = useMemo(() => {
    const rng = createSeededRng(5301 + Math.round(initTemp * 10) + Math.round(alpha * 100));
    const steps: Array<{ x: number; y: number; T: number; acceptedDownhill: boolean; prob: number }> = [];
    let x = 20;
    let T = initTemp;
    for (let i = 0; i < 40; i++) {
      const y = multiPeakObjective(x);
      const nextX = Math.max(4, Math.min(96, x + (rng() * 2 - 1) * 18));
      const ny = multiPeakObjective(nextX);
      const dE = ny - y;
      const prob = dE >= 0 ? 1 : T < 0.05 ? 0 : Math.exp(dE / T);
      let down = false;
      if (dE >= 0 || rng() < prob) {
        if (dE < 0) down = true;
        x = nextX;
      }
      steps.push({ x, y: multiPeakObjective(x), T, acceptedDownhill: down, prob });
      T = Math.max(0.05, T * alpha);
    }
    return steps;
  }, [initTemp, alpha]);

  const idx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[idx] ?? trace[0];
  const sampleDeltaE = -12;
  const boltzProb = cur.T < 0.05 ? 0 : Math.exp(sampleDeltaE / cur.T);
  const curve = useMemo(() => buildLandscapePath(0, 100, 390, 150, 32, 36), []);
  const px = (x: number) => 32 + (x / 100) * 390;
  const py = (y: number) => 36 + 150 - (y / 100) * 150;

  // Boltzmann acceptance curve P(dE=-12) vs T
  const pCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const temp = 0.5 + (i / 40) * 70;
      const p = Math.exp(-12 / temp);
      const sx = 468 + (i / 40) * 256;
      const sy = 186 - p * 140;
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const regime =
    cur.T > 20 ? "Hot (Random Walk)" : cur.T > 3 ? "Warm (Escaping Basins)" : "Frozen (Greedy Climb)";

  return (
    <AISimulationCard
      code="5.3"
      title="Simulated Annealing Boltzmann Explorer"
      subtitle="Slide initial temperature T and cooling rate alpha to watch P = exp(Delta E / T) transition from free exploration to greedy convergence."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Current particle", color: "#B45309" },
        { label: "Downhill move accepted", color: "#DC2626" },
        { label: "Acceptance curve P(dE=-12)", color: "#1B3B8C" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Initial Temperature T0" value={initTemp} min={1} max={70} step={1} unit="T" onChange={(v) => { setInitTemp(v); reset(); }} />
          <SimSlider label="Cooling Factor alpha" value={alpha} min={0.75} max={0.99} step={0.01} unit="" decimals={2} onChange={(v) => { setAlpha(v); reset(); }} />
        </div>
      }
      formulaReadout={`P(accept worse) = exp(Delta E / T)  |  T=${cur.T.toFixed(2)}  |  P(-12)=${(boltzProb * 100).toFixed(1)}%`}
      metrics={[
        { label: "Current Temp T", value: cur.T.toFixed(2), tone: "amber" },
        { label: "P(dE = -12)", value: `${(boltzProb * 100).toFixed(1)}%`, tone: "cobalt" },
        { label: "Energy / f(x)", value: cur.y.toFixed(1), tone: cur.y > 74 ? "green" : "slate" },
        { label: "Regime", value: regime.split(" ")[0] ?? "Warm", tone: cur.T > 20 ? "red" : cur.T > 3 ? "amber" : "green" },
      ]}
      explanation={`As T -> infinity, exp(Delta E / T) -> 1 so every worsening step is accepted (pure random walk escaping traps). As T -> 0+, exp(Delta E / T) -> 0 so annealing reduces identically to greedy hill climbing, locking onto the best peak reached.`}
    >
      <svg viewBox="0 0 760 222" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Left: Landscape */}
        <text x="227" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Annealing Landscape ({regime})</text>
        <line x1="32" y1="186" x2="422" y2="186" stroke="#94A3B8" strokeWidth="1.4" />
        <path d={curve} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />
        <circle
          cx={px(cur.x)}
          cy={py(cur.y)}
          r="9"
          fill={cur.acceptedDownhill ? "#DC2626" : "#B45309"}
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />

        {/* Right: Boltzmann Curve */}
        <rect x="448" y="28" width="290" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="593" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">P = exp(-12 / T)</text>
        <line x1="468" y1="186" x2="724" y2="186" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="468" y1="46" x2="468" y2="186" stroke="#94A3B8" strokeWidth="1.4" />
        <path d={pCurve} fill="none" stroke="#1B3B8C" strokeWidth="2.5" />
        <circle
          cx={468 + Math.min(1, cur.T / 70) * 256}
          cy={186 - boltzProb * 140}
          r="7"
          fill="#DC2626"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <text x="596" y="199" textAnchor="middle" fontSize="9.5" fill="#475569">Temperature T (0 -&gt; 70)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 5.4: Gradient Descent & Learning-Rate Stability
// ===========================================================================

export function GradientDescentSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [eta, setEta] = useState(0.28);
  const { time, reset } = useSimClock(playing, speed, 1.8);

  // f(x, y) = 0.5 x^2 + 2.5 y^2 -> grad = (x, 5y) -> critical eta_max = 2/5 = 0.40
  const trace = useMemo(() => {
    const pts: Array<{ x: number; y: number; f: number }> = [];
    let x = -4.2;
    let y = 1.6;
    for (let i = 0; i < 24; i++) {
      const f = 0.5 * x * x + 2.5 * y * y;
      pts.push({ x, y, f });
      const nx = x - eta * x;
      const ny = y - eta * 5 * y;
      if (Math.abs(nx) > 12 || Math.abs(ny) > 12) {
        pts.push({ x: Math.sign(nx) * 12, y: Math.sign(ny) * 12, f: 432 });
        break;
      }
      x = nx;
      y = ny;
    }
    return pts;
  }, [eta]);

  const idx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[idx] ?? trace[0];
  const stability = eta < 0.2 ? "Smooth Decay" : eta < 0.4 ? "Oscillating Convergence" : "Diverging!";
  const mapX = (x: number) => 380 + x * 44;
  const mapY = (y: number) => 126 - y * 40;

  return (
    <AISimulationCard
      code="5.4"
      title="Gradient Descent & Learning-Rate Stability"
      subtitle="Tune step size eta on an anisotropic contour bowl f(x,y) = 0.5x^2 + 2.5y^2 (stability limit eta < 0.40)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setEta(0.28); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Descent trajectory", color: "#1B3B8C" },
        { label: "Optimum (0,0)", color: "#15803D" },
        { label: "Divergence alert", color: "#DC2626" },
      ]}
      controls={
        <SimSlider label="Learning Rate eta" value={eta} min={0.04} max={0.48} step={0.02} unit="" decimals={2} onChange={(v) => { setEta(v); reset(); }} />
      }
      formulaReadout={`theta_{t+1} = theta_t - ${eta.toFixed(2)} * grad f(theta_t)  |  f = ${cur.f.toFixed(2)}`}
      metrics={[
        { label: "Iteration", value: `t = ${idx}`, tone: "cobalt" },
        { label: "Current Loss f", value: cur.f.toFixed(2), tone: cur.f < 0.5 ? "green" : cur.f > 30 ? "red" : "amber" },
        { label: "Stability Limit", value: "eta < 0.40", tone: "slate" },
        { label: "Behavior", value: stability.split(" ")[0] ?? "Smooth", tone: eta >= 0.4 ? "red" : eta >= 0.2 ? "amber" : "green" },
      ]}
      explanation={`Along the steeper y-axis (curvature 5), the stability limit is eta < 2/5 = 0.40. Small learning rates glide smoothly downhill; rates between 0.20 and 0.39 bounce across the canyon walls while shrinking; rates at or above 0.40 overshoot further each step and diverge.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Elliptical Level Contours */}
        {[1, 2, 4, 8, 14].map((lvl) => (
          <ellipse
            key={lvl}
            cx="380"
            cy="126"
            rx={Math.sqrt(2 * lvl) * 44}
            ry={Math.sqrt(lvl / 2.5) * 40}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
        ))}
        <circle cx="380" cy="126" r="5" fill="#15803D" />
        <text x="392" y="130" fontSize="9.5" fontWeight="700" fill="#15803D">(0,0)*</text>

        {/* Path */}
        {trace.slice(0, idx).map((pt, i) => {
          const nxt = trace[i + 1];
          if (!nxt) return null;
          return (
            <line
              key={i}
              x1={Math.max(20, Math.min(740, mapX(pt.x)))}
              y1={Math.max(16, Math.min(234, mapY(pt.y)))}
              x2={Math.max(20, Math.min(740, mapX(nxt.x)))}
              y2={Math.max(16, Math.min(234, mapY(nxt.y)))}
              stroke={eta >= 0.4 ? "#DC2626" : "#1B3B8C"}
              strokeWidth="2.2"
            />
          );
        })}
        <circle
          cx={Math.max(20, Math.min(740, mapX(cur.x)))}
          cy={Math.max(16, Math.min(234, mapY(cur.y)))}
          r="8"
          fill={eta >= 0.4 ? "#DC2626" : "#1B3B8C"}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 6.1: Chromosome Encoding & Fitness Landscape
// ===========================================================================

export function ChromosomeFitnessSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [spreadSeed, setSpreadSeed] = useState(1);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const population = useMemo(() => {
    const rng = createSeededRng(6100 + spreadSeed * 91);
    return Array.from({ length: 8 }, (_, idx) => {
      const gene = Math.floor(rng() * 64); // 6-bit integer 0..63
      const bits = gene.toString(2).padStart(6, "0");
      const x = (gene / 63) * 100;
      return { id: idx + 1, gene, bits, x, fit: multiPeakObjective(x) };
    });
  }, [spreadSeed]);

  const mean = population.reduce((s, p) => s + p.x, 0) / population.length;
  const stdDev = Math.sqrt(population.reduce((s, p) => s + (p.x - mean) ** 2, 0) / population.length);
  const best = population.reduce((b, p) => (p.fit > b.fit ? p : b), population[0]);
  const curve = useMemo(() => buildLandscapePath(0, 100, 680, 146, 40, 26), []);
  const pulse = Math.sin(time * 2.5) * 1.4;

  return (
    <AISimulationCard
      code="6.1"
      title="Chromosome Encoding & Fitness Landscape"
      subtitle="Map 6-bit binary chromosomes (genotype) onto real coordinates x (phenotype) and evaluate population spread on the fitness curve."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SimModeButton active={false} onClick={() => setSpreadSeed((s) => s + 1)}>
            Sample New Population Seed (#{spreadSeed})
          </SimModeButton>
        </div>
      }
      formulaReadout={`Genotype: 6-bit string  ->  x = (int / 63) * 100  |  Best: ${best.bits} -> ${best.fit.toFixed(1)}`}
      metrics={[
        { label: "Best Chromosome", value: best.bits, tone: "green" },
        { label: "Best Fitness", value: best.fit.toFixed(1), tone: "cobalt" },
        { label: "Population Diversity", value: `std = ${stdDev.toFixed(1)}`, tone: stdDev > 20 ? "green" : "amber" },
        { label: "Search Space", value: "2^6 = 64 states", tone: "slate" },
      ]}
      explanation={`Genetic Algorithms separate genotype (the compact bitstring manipulated by crossover and mutation) from phenotype (its decoded coordinate evaluated by the fitness function). Measuring coordinate standard deviation tracks whether the population retains healthy diversity or is collapsing prematurely.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="40" y1="172" x2="720" y2="172" stroke="#94A3B8" strokeWidth="1.4" />
        <path d={curve} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />
        {population.map((ind) => {
          const sx = 40 + (ind.x / 100) * 680;
          const sy = 26 + 146 - (ind.fit / 100) * 146;
          const isBest = ind.id === best.id;
          return (
            <g key={ind.id}>
              <line x1={sx} y1={sy} x2={sx} y2="172" stroke={isBest ? "#15803D" : "#CBD5E1"} strokeDasharray="3 2" />
              <circle cx={sx} cy={sy} r={(isBest ? 8 : 6) + (isBest ? pulse * 0.5 : 0)} fill={isBest ? "#15803D" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="1.8" />
              <text x={sx} y="192" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill={isBest ? "#15803D" : "#475569"}>
                {ind.bits}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 6.2: Roulette-Wheel vs. Tournament Selection Simulator
// ===========================================================================

export function SelectionCrossoverSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"roulette" | "tournament">("roulette");
  const [cutPoint, setCutPoint] = useState(3);
  const [mutRate, setMutRate] = useState(12);
  const { time, reset } = useSimClock(playing, speed, 1.1);

  const items = [
    { name: "C1", bits: "101101", fit: 46, color: "#1B3B8C" },
    { name: "C2", bits: "011010", fit: 26, color: "#15803D" },
    { name: "C3", bits: "110001", fit: 18, color: "#B45309" },
    { name: "C4", bits: "001011", fit: 10, color: "#475569" },
  ];
  const totalFit = items.reduce((s, x) => s + x.fit, 0);
  const wheelAngle = (time * 95) % 360;

  let accum = 0;
  const sectors = items.map((it) => {
    const startDeg = (accum / totalFit) * 360;
    const sweepDeg = (it.fit / totalFit) * 360;
    accum += it.fit;
    const sRad = ((startDeg - 90) * Math.PI) / 180;
    const eRad = ((startDeg + sweepDeg - 90) * Math.PI) / 180;
    const r = 74;
    const cx = 148;
    const cy = 114;
    const x1 = cx + Math.cos(sRad) * r;
    const y1 = cy + Math.sin(sRad) * r;
    const x2 = cx + Math.cos(eRad) * r;
    const y2 = cy + Math.sin(eRad) * r;
    const large = sweepDeg > 180 ? 1 : 0;
    return { ...it, startDeg, sweepDeg, d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z` };
  });

  const ptrAngle = (360 - wheelAngle) % 360;
  const selected = sectors.find((s) => ptrAngle >= s.startDeg && ptrAngle < s.startDeg + s.sweepDeg) ?? sectors[0];

  const parentA = items[0].bits;
  const parentB = items[1].bits;
  const child1Raw = parentA.slice(0, cutPoint) + parentB.slice(cutPoint);
  const child1 = child1Raw
    .split("")
    .map((ch, idx) => {
      const rng = createSeededRng(6200 + idx * 13 + mutRate);
      return rng() * 100 < mutRate ? (ch === "1" ? "0" : "1") : ch;
    })
    .join("");

  return (
    <AISimulationCard
      code="6.2"
      title="Roulette-Wheel Selection, Crossover & Mutation"
      subtitle="Spin a fitness-proportionate selection wheel (p_i = f_i / sum f_j), shift the crossover splice point, and flip bits via mutation rate."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-end gap-1.5">
            <SimModeButton active={mode === "roulette"} onClick={() => setMode("roulette")}>Roulette Wheel</SimModeButton>
            <SimModeButton active={mode === "tournament"} onClick={() => setMode("tournament")}>Tournament (k=2)</SimModeButton>
          </div>
          <SimSlider label="Crossover Splice Point" value={cutPoint} min={1} max={5} step={1} unit="bit" onChange={setCutPoint} />
          <SimSlider label="Mutation Rate" value={mutRate} min={0} max={40} step={2} unit="%" onChange={setMutRate} />
        </div>
      }
      formulaReadout={`p(i) = f_i / sum(f_j)  |  ${selected.name}: ${((selected.fit / totalFit) * 100).toFixed(0)}%  |  Child: ${child1}`}
      metrics={[
        { label: "Wheel Pick", value: selected.name, tone: "cobalt" },
        { label: "C1 Selection Prob", value: "46%", tone: "green" },
        { label: "Cut Point", value: `Index ${cutPoint}`, tone: "amber" },
        { label: "Mutation Rate", value: `${mutRate}%`, tone: "red" },
      ]}
      explanation={`Roulette-wheel selection assigns each individual a sector proportional to f_i / sum(f_j), favoring stronger parents without erasing weaker ones completely. Single-point crossover recombines high-fitness building blocks, while bit-flip mutation re-injects lost alleles.`}
    >
      <svg viewBox="0 0 760 228" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Wheel */}
        <g transform={`rotate(${wheelAngle} 148 114)`}>
          {sectors.map((s) => (
            <path key={s.name} d={s.d} fill={s.color} stroke="#FFFFFF" strokeWidth="2" opacity="0.92" />
          ))}
        </g>
        <polygon points="148,30 141,16 155,16" fill="#DC2626" />
        <text x="148" y="210" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
          {mode === "roulette" ? `Selected: ${selected.name} (${selected.fit}%)` : `Tournament winner favors higher f`}
        </text>

        {/* Crossover Diagram */}
        <rect x="304" y="26" width="424" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="516" y="48" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Single-Point Crossover &amp; Mutation</text>

        {[
          { label: "Parent A", str: parentA, y: 76, color: "#1B3B8C" },
          { label: "Parent B", str: parentB, y: 116, color: "#15803D" },
          { label: "Offspring", str: child1, y: 162, color: "#0F172A" },
        ].map((row) => (
          <g key={row.label} transform={`translate(332, ${row.y})`}>
            <text x="0" y="16" fontSize="10.5" fontWeight="700" fill="#475569">{row.label}</text>
            {row.str.split("").map((bit, i) => {
              const mutated = row.label === "Offspring" && bit !== child1Raw[i];
              return (
                <g key={i} transform={`translate(${94 + i * 44}, 0)`}>
                  <rect
                    x="0"
                    y="0"
                    width="36"
                    height="24"
                    rx="4"
                    fill={mutated ? "#FEF2F2" : i < cutPoint ? "#EFF4FC" : "#F0FDF4"}
                    stroke={mutated ? "#DC2626" : i < cutPoint ? "#1B3B8C" : "#15803D"}
                    strokeWidth={mutated ? 2 : 1.2}
                  />
                  <text x="18" y="16" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill={mutated ? "#DC2626" : row.color}>
                    {bit}
                  </text>
                </g>
              );
            })}
          </g>
        ))}

        {/* Cut Line */}
        <line x1={426 + cutPoint * 44 - 4} y1="68" x2={426 + cutPoint * 44 - 4} y2="192" stroke="#B45309" strokeWidth="2.4" strokeDasharray="5 3" />
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 6.3: Genetic Algorithm Multi-Generation Evolution
// ===========================================================================

export function GaEvolutionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mutProb, setMutProb] = useState(0.06);
  const [popSize, setPopSize] = useState(20);
  const { time, reset } = useSimClock(playing, speed, 2.0);

  const gens = useMemo(() => {
    const rng = createSeededRng(6300 + popSize * 19 + Math.round(mutProb * 1000));
    const len = 10;
    let pop: number[][] = Array.from({ length: popSize }, () =>
      Array.from({ length: len }, () => (rng() < 0.5 ? 1 : 0))
    );
    const history: Array<{ gen: number; best: number; avg: number; schema: number }> = [];
    for (let g = 0; g <= 25; g++) {
      const fits = pop.map((c) => c.reduce<number>((s, b) => s + b, 0));
      const best = Math.max(...fits);
      const avg = fits.reduce((s, v) => s + v, 0) / fits.length;
      const schemaCount = pop.filter((c) => c[0] === 1 && c[1] === 1).length / pop.length;
      history.push({ gen: g, best, avg, schema: schemaCount });

      // Elitism + tournament + crossover + mutation
      const next: number[][] = [];
      const bestIdx = fits.indexOf(best);
      next.push([...(pop[bestIdx] ?? pop[0])]);
      while (next.length < popSize) {
        const pick = () => {
          const i = Math.floor(rng() * popSize);
          const j = Math.floor(rng() * popSize);
          return fits[i] >= fits[j] ? pop[i] : pop[j];
        };
        const p1 = pick();
        const p2 = pick();
        const cut = 1 + Math.floor(rng() * (len - 1));
        const child = p1.slice(0, cut).concat(p2.slice(cut)).map((bit) =>
          rng() < mutProb ? 1 - bit : bit
        );
        next.push(child);
      }
      pop = next;
    }
    return history;
  }, [popSize, mutProb]);

  const curGen = Math.min(25, Math.floor(time));
  const cur = gens[curGen] ?? gens[0];
  const mapX = (g: number) => 56 + (g / 25) * 660;
  const mapY = (v: number) => 192 - (v / 10) * 148;
  const bestPath = gens.slice(0, curGen + 1).map((h, i) => `${i === 0 ? "M" : "L"} ${mapX(h.gen)} ${mapY(h.best)}`).join(" ");
  const avgPath = gens.slice(0, curGen + 1).map((h, i) => `${i === 0 ? "M" : "L"} ${mapX(h.gen)} ${mapY(h.avg)}`).join(" ");

  return (
    <AISimulationCard
      code="6.3"
      title="Genetic Algorithm Multi-Generation Evolution"
      subtitle="Watch Best Fitness, Average Fitness, and schema (11********) preservation evolve across 25 generations of OneMax optimization."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Best fitness (max 10)", color: "#15803D" },
        { label: "Population average", color: "#1B3B8C" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Population Size" value={popSize} min={10} max={40} step={2} unit="inds" onChange={(v) => { setPopSize(v); reset(); }} />
          <SimSlider label="Mutation Probability" value={mutProb} min={0.01} max={0.2} step={0.01} unit="" decimals={2} onChange={(v) => { setMutProb(v); reset(); }} />
        </div>
      }
      formulaReadout={`Gen ${curGen}/25  |  Best=${cur.best}/10  |  Avg=${cur.avg.toFixed(2)}  |  Schema(11*)=${(cur.schema * 100).toFixed(0)}%`}
      metrics={[
        { label: "Generation", value: `${curGen} / 25`, tone: "cobalt" },
        { label: "Best Fitness", value: `${cur.best} / 10`, tone: cur.best === 10 ? "green" : "amber" },
        { label: "Average Fitness", value: cur.avg.toFixed(2), tone: "slate" },
        { label: "Schema 11*", value: `${(cur.schema * 100).toFixed(0)}%`, tone: "green" },
      ]}
      explanation={`Elitism preserves the best solution monotonically while crossover multiplies short, above-average building blocks (schemas like 11********). Excessive mutation erodes those schemas and lowers the asymptotic population average even if the best string hits 10/10.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="56" y1="192" x2="716" y2="192" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="56" y1="44" x2="56" y2="192" stroke="#94A3B8" strokeWidth="1.4" />
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1="50" y1={mapY(v)} x2="716" y2={mapY(v)} stroke="#E2E8F0" strokeDasharray="3 3" />
            <text x="44" y={mapY(v) + 4} textAnchor="end" fontSize="9.5" fill="#475569">{v}</text>
          </g>
        ))}
        {bestPath && <path d={bestPath} fill="none" stroke="#15803D" strokeWidth="2.6" />}
        {avgPath && <path d={avgPath} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />}
        <text x="386" y="214" textAnchor="middle" fontSize="10" fill="#475569">Generation Number (0 to 25)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 6.4: Differential Evolution (DE/rand/1/bin) Vector Geometry
// ===========================================================================

export function DifferentialEvolutionSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [F, setF] = useState(0.75);
  const [CR, setCR] = useState(0.8);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  // Target x_i and three distinct donors r1, r2, r3
  const xi = { x: -2.0, y: 1.5 };
  const r1 = { x: 1.0, y: -1.4 };
  const r2 = { x: 2.2, y: 1.9 };
  const r3 = { x: -0.9, y: 0.4 };

  const diff = { x: r2.x - r3.x, y: r2.y - r3.y };
  const animScale = playing ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * 1.8)) : 1;
  const fEff = F * animScale;
  const vi = { x: r1.x + fEff * diff.x, y: r1.y + fEff * diff.y };
  // Binomial crossover simulation using CR
  const ui = { x: CR >= 0.5 ? vi.x : xi.x, y: CR >= 0.25 ? vi.y : xi.y };

  const cost = (p: { x: number; y: number }) => p.x * p.x + p.y * p.y;
  const trialWins = cost(ui) < cost(xi);
  const mx = (x: number) => 380 + x * 62;
  const my = (y: number) => 126 - y * 36;

  return (
    <AISimulationCard
      code="6.4"
      title="Differential Evolution (DE/rand/1/bin) Vector Geometry"
      subtitle="Explore how scaled vector differences v_i = x_{r1} + F*(x_{r2} - x_{r3}) drive continuous step sizes automatically."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Difference vector F*(r2 - r3)", color: "#B45309" },
        { label: "Mutant donor v_i", color: "#1B3B8C" },
        { label: "Trial vector u_i", color: "#15803D" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Scale Factor F" value={F} min={0.2} max={1.2} step={0.05} unit="" decimals={2} onChange={setF} />
          <SimSlider label="Crossover Rate CR" value={CR} min={0.1} max={1.0} step={0.05} unit="" decimals={2} onChange={setCR} />
        </div>
      }
      formulaReadout={`v_i = x_r1 + ${F.toFixed(2)}*(x_r2 - x_r3)  |  f(x_i)=${cost(xi).toFixed(2)} vs f(u_i)=${cost(ui).toFixed(2)}`}
      metrics={[
        { label: "Target Cost", value: cost(xi).toFixed(2), tone: "slate" },
        { label: "Trial Cost", value: cost(ui).toFixed(2), tone: trialWins ? "green" : "red" },
        { label: "Greedy Keep", value: trialWins ? "Replace x_i" : "Keep x_i", tone: trialWins ? "green" : "amber" },
        { label: "Step Magnitude", value: `${(fEff * Math.hypot(diff.x, diff.y)).toFixed(2)}`, tone: "cobalt" },
      ]}
      explanation={`Differential Evolution generates continuous mutation steps directly from the spread of the population (x_{r2} - x_{r3}). Early on, scattered vectors produce large exploratory leaps; as the swarm converges, step lengths shrink automatically for fine local polishing.`}
    >
      <svg viewBox="0 0 760 252" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p64-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#B45309" />
          </marker>
        </defs>
        {[1, 2.5, 4.5, 7].map((r) => (
          <circle key={r} cx={mx(0)} cy={my(0)} r={r * 24} fill="none" stroke="#E2E8F0" strokeWidth="1.2" />
        ))}
        <circle cx={mx(0)} cy={my(0)} r="4" fill="#15803D" />

        {/* Original difference */}
        <line x1={mx(r3.x)} y1={my(r3.y)} x2={mx(r2.x)} y2={my(r2.y)} stroke="#B45309" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#ai-p64-amber)" />
        {/* Scaled difference added to r1 */}
        <line x1={mx(r1.x)} y1={my(r1.y)} x2={mx(vi.x)} y2={my(vi.y)} stroke="#B45309" strokeWidth="2.8" markerEnd="url(#ai-p64-amber)" />

        {[
          { p: xi, lbl: "x_i", fill: "#475569" },
          { p: r1, lbl: "r1", fill: "#0F172A" },
          { p: r2, lbl: "r2", fill: "#B45309" },
          { p: r3, lbl: "r3", fill: "#B45309" },
          { p: vi, lbl: "v_i", fill: "#1B3B8C" },
          { p: ui, lbl: "u_i", fill: trialWins ? "#15803D" : "#DC2626" },
        ].map((item) => (
          <g key={item.lbl}>
            <circle cx={mx(item.p.x)} cy={my(item.p.y)} r="8" fill={item.fill} stroke="#FFFFFF" strokeWidth="2" />
            <text x={mx(item.p.x) + 12} y={my(item.p.y) + 4} fontSize="10" fontWeight="700" fill="#0F172A">{item.lbl}</text>
          </g>
        ))}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 7.1: CSP Constraint Graph Builder (Interactive Map Coloring)
// ===========================================================================

const CSP_COLORS = [
  { name: "Cobalt", hex: "#1B3B8C" },
  { name: "Green", hex: "#15803D" },
  { name: "Amber", hex: "#B45309" },
];

const CSP_NODES: Array<{ id: string; x: number; y: number }> = [
  { id: "WA", x: 112, y: 120 },
  { id: "NT", x: 256, y: 66 },
  { id: "SA", x: 274, y: 162 },
  { id: "Q", x: 432, y: 66 },
  { id: "NSW", x: 468, y: 156 },
  { id: "V", x: 604, y: 166 },
];

const CSP_EDGES: Array<[string, string]> = [
  ["WA", "NT"],
  ["WA", "SA"],
  ["NT", "SA"],
  ["NT", "Q"],
  ["SA", "Q"],
  ["SA", "NSW"],
  ["Q", "NSW"],
  ["SA", "V"],
  ["NSW", "V"],
];

export function CspConstraintGraphSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [assign, setAssign] = useState<Record<string, number>>({
    WA: 0,
    NT: 0,
    SA: 1,
    Q: 2,
    NSW: 0,
    V: 2,
  });
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const cycleColor = (id: string) => {
    setAssign((prev) => ({ ...prev, [id]: ((prev[id] ?? 0) + 1) % 3 }));
  };

  const conflicts = CSP_EDGES.filter(([u, v]) => assign[u] === assign[v]);
  const validDomainCounts = CSP_NODES.map((n) => {
    const used = new Set(
      CSP_EDGES.filter(([u, v]) => u === n.id || v === n.id).map(([u, v]) => assign[u === n.id ? v : u])
    );
    return { id: n.id, rem: 3 - used.size };
  });

  const pulse = Math.sin(time * 3) * 0.5 + 0.5;

  return (
    <AISimulationCard
      code="7.1"
      title="CSP Constraint Graph Builder (3-Coloring)"
      subtitle="Click any region node to cycle its color from domain {Cobalt, Green, Amber} and eliminate adjacent constraint violations."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setAssign({ WA: 0, NT: 0, SA: 1, Q: 2, NSW: 0, V: 2 });
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Satisfied edge (X != Y)", color: "#94A3B8" },
        { label: "Violated constraint", color: "#DC2626", dashed: true },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={conflicts.length === 0} onClick={() => setAssign({ WA: 0, NT: 1, SA: 2, Q: 0, NSW: 1, V: 0 })}>
            Auto-Solve (0 Conflicts)
          </SimModeButton>
          <SimModeButton active={conflicts.length > 0} onClick={() => setAssign({ WA: 0, NT: 0, SA: 0, Q: 2, NSW: 0, V: 2 })}>
            Load Conflict State
          </SimModeButton>
        </div>
      }
      formulaReadout={`Constraints: X_i != X_j for all (i,j) in E  |  Violations: ${conflicts.length} / ${CSP_EDGES.length}`}
      metrics={[
        { label: "Variables |X|", value: `${CSP_NODES.length}`, tone: "cobalt" },
        { label: "Constraints |C|", value: `${CSP_EDGES.length}`, tone: "slate" },
        { label: "Conflicts", value: `${conflicts.length}`, tone: conflicts.length === 0 ? "green" : "red" },
        { label: "Solution Valid?", value: conflicts.length === 0 ? "YES" : "NO", tone: conflicts.length === 0 ? "green" : "amber" },
      ]}
      explanation={`A Constraint Satisfaction Problem factors a state into variables (regions), finite domains ({Cobalt, Green, Amber}), and binary constraints (adjacent regions must differ). Notice how high-degree hub SA touches 5 edges, making it the tightest bottleneck variable.`}
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        {CSP_EDGES.map(([u, v]) => {
          const nu = CSP_NODES.find((n) => n.id === u);
          const nv = CSP_NODES.find((n) => n.id === v);
          if (!nu || !nv) return null;
          const bad = assign[u] === assign[v];
          return (
            <line
              key={`${u}-${v}`}
              x1={nu.x}
              y1={nu.y}
              x2={nv.x}
              y2={nv.y}
              stroke={bad ? "#DC2626" : "#94A3B8"}
              strokeWidth={bad ? 3 + pulse : 1.8}
              strokeDasharray={bad ? "6 4" : undefined}
            />
          );
        })}
        {CSP_NODES.map((n) => {
          const c = CSP_COLORS[assign[n.id] ?? 0];
          const rem = validDomainCounts.find((d) => d.id === n.id)?.rem ?? 0;
          return (
            <g key={n.id} onClick={() => cycleColor(n.id)} style={{ cursor: "pointer" }}>
              <circle cx={n.x} cy={n.y} r="26" fill={c.hex} stroke="#FFFFFF" strokeWidth="3" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">{n.id}</text>
              <text x={n.x} y={n.y + 40} textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">
                |D| free: {rem}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 7.2: Backtracking Search with MRV, Degree & LCV Heuristics
// ===========================================================================

export function BacktrackingOrderingSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [heuristic, setHeuristic] = useState<"naive" | "mrv">("mrv");
  const { time, reset } = useSimClock(playing, speed, 1.3);

  const steps = useMemo(() => {
    if (heuristic === "mrv") {
      return [
        { assign: { SA: 0 }, note: "Degree tie-break picks hub SA first -> Cobalt", bt: 0 },
        { assign: { SA: 0, NT: 1 }, note: "MRV narrows NT (2 legal colors) -> Green", bt: 0 },
        { assign: { SA: 0, NT: 1, Q: 2 }, note: "MRV narrows Q (1 legal color!) -> Amber", bt: 0 },
        { assign: { SA: 0, NT: 1, Q: 2, WA: 2 }, note: "WA forced to Amber", bt: 0 },
        { assign: { SA: 0, NT: 1, Q: 2, WA: 2, NSW: 1 }, note: "NSW forced to Green", bt: 0 },
        { assign: { SA: 0, NT: 1, Q: 2, WA: 2, NSW: 1, V: 2 }, note: "V forced to Amber. Solved with 0 backtracks!", bt: 0 },
      ];
    }
    return [
      { assign: { WA: 0 }, note: "Naive alphabetical picks WA -> Cobalt", bt: 0 },
      { assign: { WA: 0, V: 0 }, note: "Picks isolated V -> Cobalt (future conflict!)", bt: 0 },
      { assign: { WA: 0, V: 0, Q: 1 }, note: "Picks Q -> Green", bt: 0 },
      { assign: { WA: 0, V: 0, Q: 1, NSW: 2 }, note: "Picks NSW -> Amber", bt: 0 },
      { assign: { WA: 0, V: 0, Q: 1, NSW: 2 }, note: "DEAD END! SA has 0 legal colors -> Backtrack #1", bt: 1 },
      { assign: { WA: 0, V: 1, Q: 1, NSW: 2 }, note: "DEAD END! NT/SA conflict -> Backtrack #2", bt: 2 },
      { assign: { WA: 0, V: 0, Q: 0, NSW: 1, NT: 1, SA: 2 }, note: "Solved after 2 backtracks (extra work).", bt: 2 },
    ];
  }, [heuristic]);

  const idx = Math.min(steps.length - 1, Math.floor(time));
  const cur = steps[idx] ?? steps[0];

  return (
    <AISimulationCard
      code="7.2"
      title="Backtracking Search: Naive vs. MRV + Degree + LCV"
      subtitle="Step through variable assignment orderings to see why failing first on constrained hubs avoids dead-end backtracks."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={heuristic === "mrv"} onClick={() => { setHeuristic("mrv"); reset(); }}>
            MRV + Degree + LCV (Smart)
          </SimModeButton>
          <SimModeButton active={heuristic === "naive"} onClick={() => { setHeuristic("naive"); reset(); }}>
            Naive Alphabetical Order
          </SimModeButton>
        </div>
      }
      formulaReadout={`Fail-first (MRV) + Hub tie-break (Degree)  |  Backtracks = ${cur.bt}`}
      metrics={[
        { label: "Heuristic", value: heuristic === "mrv" ? "MRV+Degree" : "Naive", tone: "cobalt" },
        { label: "Step", value: `${idx + 1} / ${steps.length}`, tone: "slate" },
        { label: "Assigned", value: `${Object.keys(cur.assign).length} / 6`, tone: "green" },
        { label: "Backtracks", value: `${cur.bt}`, tone: cur.bt > 0 ? "red" : "green" },
      ]}
      explanation={`MRV chooses the unassigned variable with the fewest remaining legal values (detecting dead ends immediately). Breaking ties with Degree picks hub SA first so its domain restriction immediately cascades across five neighbors.`}
    >
      <svg viewBox="0 0 760 228" className="block h-auto w-full bg-[#FFFFFF]">
        {CSP_EDGES.map(([u, v]) => {
          const nu = CSP_NODES.find((n) => n.id === u);
          const nv = CSP_NODES.find((n) => n.id === v);
          if (!nu || !nv) return null;
          return <line key={`${u}-${v}`} x1={nu.x} y1={nu.y} x2={nv.x} y2={nv.y} stroke="#CBD5E1" strokeWidth="1.8" />;
        })}
        {CSP_NODES.map((n) => {
          const val = (cur.assign as Record<string, number | undefined>)[n.id];
          const color = val !== undefined ? CSP_COLORS[val]?.hex ?? "#1B3B8C" : "#FAF9F6";
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="24" fill={color} stroke={val !== undefined ? "#0F172A" : "#94A3B8"} strokeWidth="2" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={val !== undefined ? "#FFFFFF" : "#334155"}>{n.id}</text>
            </g>
          );
        })}
        <text x="380" y="216" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={cur.note.includes("DEAD END") ? "#DC2626" : "#0F172A"}>
          {cur.note}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 7.3: AC-3 Arc Consistency Propagator
// ===========================================================================

interface Ac3Snapshot {
  arc: string;
  action: string;
  dx: number[];
  dy: number[];
  dz: number[];
  queueLen: number;
}

const AC3_TRACE: Ac3Snapshot[] = [
  { arc: "Init", action: "Constraints: X < Y, Y < Z, Z != 3", dx: [1, 2, 3], dy: [1, 2, 3], dz: [1, 2], queueLen: 4 },
  { arc: "(Y, Z)", action: "Check Y < Z with Z in {1,2}: prune Y=2,3", dx: [1, 2, 3], dy: [1], dz: [1, 2], queueLen: 4 },
  { arc: "(X, Y)", action: "Re-enqueued! Check X < Y with Y={1}: prune ALL X!", dx: [], dy: [1], dz: [1, 2], queueLen: 2 },
  { arc: "FAIL", action: "Domain X empty -> Inconsistency detected before search!", dx: [], dy: [1], dz: [1, 2], queueLen: 0 },
];

export function Ac3PropagationSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [useSolvable, setUseSolvable] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const solvableTrace: Ac3Snapshot[] = [
    { arc: "Init", action: "Constraints: X < Y, Y < Z over {1, 2, 3}", dx: [1, 2, 3], dy: [1, 2, 3], dz: [1, 2, 3], queueLen: 4 },
    { arc: "(X, Y)", action: "No Y > 3 exists -> prune X = 3", dx: [1, 2], dy: [1, 2, 3], dz: [1, 2, 3], queueLen: 3 },
    { arc: "(Y, Z)", action: "No Z > 3 exists -> prune Y = 3", dx: [1, 2], dy: [1, 2], dz: [1, 2, 3], queueLen: 3 },
    { arc: "(X, Y)", action: "Re-check X < Y with Y in {1,2}: prune X = 2", dx: [1], dy: [1, 2], dz: [1, 2, 3], queueLen: 2 },
    { arc: "(Y, X)", action: "Check Y > X with X={1}: prune Y = 1", dx: [1], dy: [2], dz: [1, 2, 3], queueLen: 2 },
    { arc: "(Z, Y)", action: "Check Z > Y with Y={2}: prune Z = 1, 2 -> Unique {3}!", dx: [1], dy: [2], dz: [3], queueLen: 0 },
  ];

  const trace = useSolvable ? solvableTrace : AC3_TRACE;
  const idx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[idx] ?? trace[0];

  const renderDomain = (label: string, vals: number[], x: number) => (
    <g transform={`translate(${x}, 76)`}>
      <rect x="0" y="0" width="160" height="92" rx="8" fill={vals.length === 0 ? "#FEF2F2" : "#FAF9F6"} stroke={vals.length === 0 ? "#DC2626" : "#CBD5E1"} strokeWidth="2" />
      <text x="80" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">Domain({label})</text>
      <g transform="translate(22, 42)">
        {[1, 2, 3].map((v, i) => {
          const alive = vals.includes(v);
          return (
            <g key={v} transform={`translate(${i * 42}, 0)`}>
              <rect x="0" y="0" width="32" height="32" rx="6" fill={alive ? "#1B3B8C" : "#FEF2F2"} stroke={alive ? "#1B3B8C" : "#FECACA"} />
              <text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill={alive ? "#FFFFFF" : "#DC2626"} textDecoration={alive ? undefined : "line-through"}>
                {v}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );

  return (
    <AISimulationCard
      code="7.3"
      title="AC-3 Arc Consistency Propagator"
      subtitle="Pop directed arcs (X_i, X_j) from the queue, prune unsupported values, and re-enqueue neighbor arcs until convergence or wipeout."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={useSolvable} onClick={() => { setUseSolvable(true); reset(); }}>
            Solvable Instance (X&lt;Y&lt;Z)
          </SimModeButton>
          <SimModeButton active={!useSolvable} onClick={() => { setUseSolvable(false); reset(); }}>
            Unsolvable Wipeout (Z != 3)
          </SimModeButton>
        </div>
      }
      formulaReadout={`Active Arc: ${cur.arc}  |  Queue Size: ${cur.queueLen}  |  AC-3 Time: O(c * d^3)`}
      metrics={[
        { label: "Popped Arc", value: cur.arc, tone: cur.arc === "FAIL" ? "red" : "cobalt" },
        { label: "|D(X)|", value: `{${cur.dx.join(",")}}`, tone: cur.dx.length === 0 ? "red" : "slate" },
        { label: "|D(Y)|", value: `{${cur.dy.join(",")}}`, tone: "slate" },
        { label: "|D(Z)|", value: `{${cur.dz.join(",")}}`, tone: cur.dz.length === 1 ? "green" : "slate" },
      ]}
      explanation={`AC-3 eliminates impossible values before backtracking begins. Whenever REVISE shrinks a domain D(X_i), every neighbor arc (X_k, X_i) must be re-added to the queue because X_k may now lose its only valid partner.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <text x="380" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={cur.arc === "FAIL" ? "#DC2626" : "#1B3B8C"}>
          {cur.action}
        </text>
        {renderDomain("X", cur.dx, 70)}
        {renderDomain("Y", cur.dy, 300)}
        {renderDomain("Z", cur.dz, 530)}
        <text x="265" y="126" textAnchor="middle" fontSize="16" fontWeight="700" fill="#475569">&lt;</text>
        <text x="495" y="126" textAnchor="middle" fontSize="16" fontWeight="700" fill="#475569">&lt;</text>
        <text x="380" y="202" textAnchor="middle" fontSize="10" fill="#64748B">
          Strikethrough values were pruned because no consistent partner existed across the active arc.
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 7.4: Tree-Structured CSP & Min-Conflicts N-Queens Local Search
// ===========================================================================

function queenConflicts(board: number[]): number {
  let c = 0;
  for (let i = 0; i < board.length; i++) {
    for (let j = i + 1; j < board.length; j++) {
      if (board[i] === board[j] || Math.abs(board[i] - board[j]) === Math.abs(i - j)) {
        c += 1;
      }
    }
  }
  return c;
}

function solveMinConflictsTrace(n: number): Array<{ board: number[]; conflicts: number; movedCol: number | null }> {
  const rng = createSeededRng(7400 + n * 53);
  const board = Array.from({ length: n }, () => Math.floor(rng() * n));
  const trace: Array<{ board: number[]; conflicts: number; movedCol: number | null }> = [
    { board: [...board], conflicts: queenConflicts(board), movedCol: null },
  ];

  for (let step = 0; step < 30; step++) {
    if (queenConflicts(board) === 0) break;
    const conflictedCols = board
      .map((_, col) => {
        let hit = 0;
        for (let other = 0; other < n; other++) {
          if (other === col) continue;
          if (board[other] === board[col] || Math.abs(board[other] - board[col]) === Math.abs(other - col)) hit++;
        }
        return { col, hit };
      })
      .filter((x) => x.hit > 0);
    if (conflictedCols.length === 0) break;
    const pick = conflictedCols[Math.floor(rng() * conflictedCols.length)].col;
    let bestRows: number[] = [];
    let bestScore = Infinity;
    for (let r = 0; r < n; r++) {
      const prev = board[pick];
      board[pick] = r;
      const sc = queenConflicts(board);
      board[pick] = prev;
      if (sc < bestScore) {
        bestScore = sc;
        bestRows = [r];
      } else if (sc === bestScore) {
        bestRows.push(r);
      }
    }
    board[pick] = bestRows[Math.floor(rng() * bestRows.length)] ?? board[pick];
    trace.push({ board: [...board], conflicts: queenConflicts(board), movedCol: pick });
  }
  return trace;
}

export function MinConflictsQueensSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [n, setN] = useState(6);
  const { time, reset } = useSimClock(playing, speed, 1.4);

  const trace = useMemo(() => solveMinConflictsTrace(n), [n]);
  const idx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[idx] ?? trace[0];

  const cellSz = Math.floor(204 / n);
  const ox = 380 - (cellSz * n) / 2;
  const oy = 16;

  return (
    <AISimulationCard
      code="7.4"
      title="Min-Conflicts N-Queens Local Search"
      subtitle="Repair a full board iteratively by picking a conflicted column and sliding its queen to the row with minimum attacking conflicts."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Moved queen (current repair)", color: "#1B3B8C" },
        { label: "Attacking pair line", color: "#DC2626", dashed: true },
        { label: "Zero-conflict valid board", color: "#15803D" },
      ]}
      controls={
        <SimSlider label="Board Size N (N-Queens)" value={n} min={4} max={8} step={1} unit="queens" onChange={(v) => { setN(v); reset(); }} />
      }
      formulaReadout={`row = argmin_r Conflicts(col, r)  |  Step ${idx}: ${cur.conflicts} attacking pairs`}
      metrics={[
        { label: "Board Size", value: `${n} x ${n}`, tone: "cobalt" },
        { label: "Repair Step", value: `${idx} / ${trace.length - 1}`, tone: "slate" },
        { label: "Conflicts", value: `${cur.conflicts}`, tone: cur.conflicts === 0 ? "green" : "red" },
        { label: "Solved?", value: cur.conflicts === 0 ? "YES (0 pairs)" : "Repairing", tone: cur.conflicts === 0 ? "green" : "amber" },
      ]}
      explanation={`Tree-structured CSPs solve in linear O(n d^2) time without backtracking; for dense puzzles like N-Queens, Min-Conflicts local search repairs complete assignments so quickly that runtime stays nearly independent of N on large boards.`}
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Chessboard */}
        <g transform={`translate(${ox}, ${oy})`}>
          {Array.from({ length: n }, (_, r) =>
            Array.from({ length: n }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * cellSz}
                y={r * cellSz}
                width={cellSz}
                height={cellSz}
                fill={(r + c) % 2 === 0 ? "#FAF9F6" : "#E2E8F0"}
                stroke="#CBD5E1"
                strokeWidth="0.6"
              />
            ))
          )}
          {/* Conflict Lines */}
          {cur.board.map((r1, c1) =>
            cur.board.map((r2, c2) => {
              if (c2 <= c1) return null;
              if (r1 !== r2 && Math.abs(r1 - r2) !== Math.abs(c1 - c2)) return null;
              return (
                <line
                  key={`${c1}-${c2}`}
                  x1={(c1 + 0.5) * cellSz}
                  y1={(r1 + 0.5) * cellSz}
                  x2={(c2 + 0.5) * cellSz}
                  y2={(r2 + 0.5) * cellSz}
                  stroke="#DC2626"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              );
            })
          )}
          {/* Queens */}
          {cur.board.map((row, col) => {
            const isMoved = cur.movedCol === col;
            return (
              <g key={col}>
                <circle
                  cx={(col + 0.5) * cellSz}
                  cy={(row + 0.5) * cellSz}
                  r={Math.max(8, cellSz * 0.34)}
                  fill={cur.conflicts === 0 ? "#15803D" : isMoved ? "#1B3B8C" : "#0F172A"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={(col + 0.5) * cellSz}
                  y={(row + 0.5) * cellSz + 4}
                  textAnchor="middle"
                  fontSize={Math.max(8, Math.floor(cellSz * 0.32))}
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  Q
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </AISimulationCard>
  );
}
