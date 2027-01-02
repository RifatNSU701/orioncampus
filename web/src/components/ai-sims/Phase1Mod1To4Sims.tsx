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
// Shared Grid Helpers for Search Simulations
// ===========================================================================

interface Cell {
  r: number;
  c: number;
}

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

function parseCell(k: string): Cell {
  const [r, c] = k.split(",").map(Number);
  return { r, c };
}

function runGridBfs(
  rows: number,
  cols: number,
  start: Cell,
  goal: Cell,
  walls: Set<string>,
  mode: "bfs" | "dfs"
): { order: string[]; path: string[]; peakFrontier: number } {
  const sKey = cellKey(start.r, start.c);
  const gKey = cellKey(goal.r, goal.c);
  const frontier: string[] = [sKey];
  const seen = new Set<string>([sKey]);
  const parent = new Map<string, string | null>([[sKey, null]]);
  const order: string[] = [];
  let peakFrontier = 1;
  const dirs =
    mode === "bfs"
      ? [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ]
      : [
          [-1, 0],
          [0, -1],
          [1, 0],
          [0, 1],
        ];

  while (frontier.length > 0) {
    peakFrontier = Math.max(peakFrontier, frontier.length);
    const cur = mode === "bfs" ? frontier.shift() : frontier.pop();
    if (!cur) break;
    order.push(cur);
    if (cur === gKey) break;
    const { r, c } = parseCell(cur);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = cellKey(nr, nc);
      if (walls.has(nk) || seen.has(nk)) continue;
      seen.add(nk);
      parent.set(nk, cur);
      frontier.push(nk);
    }
  }

  const path: string[] = [];
  if (parent.has(gKey)) {
    let trace: string | null = gKey;
    while (trace !== null) {
      path.push(trace);
      trace = parent.get(trace) ?? null;
    }
    path.reverse();
  }
  return { order, path, peakFrontier };
}

function computeDistanceMap(
  rows: number,
  cols: number,
  goal: Cell,
  walls: Set<string>
): Map<string, number> {
  const dist = new Map<string, number>();
  const gKey = cellKey(goal.r, goal.c);
  dist.set(gKey, 0);
  const queue: string[] = [gKey];
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (!cur) break;
    const d = dist.get(cur) ?? 0;
    const { r, c } = parseCell(cur);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = cellKey(nr, nc);
      if (walls.has(nk) || dist.has(nk)) continue;
      dist.set(nk, d + 1);
      queue.push(nk);
    }
  }
  return dist;
}

function runInformedGrid(
  rows: number,
  cols: number,
  start: Cell,
  goal: Cell,
  walls: Set<string>,
  algo: "greedy" | "astar",
  weight = 1
): { order: string[]; path: string[]; peakFrontier: number; cost: number } {
  const h = (r: number, c: number) =>
    Math.abs(r - goal.r) + Math.abs(c - goal.c);
  const sKey = cellKey(start.r, start.c);
  const gKey = cellKey(goal.r, goal.c);
  const open: Array<{ key: string; g: number; f: number; tie: number }> = [
    { key: sKey, g: 0, f: h(start.r, start.c), tie: 0 },
  ];
  const bestG = new Map<string, number>([[sKey, 0]]);
  const closed = new Set<string>();
  const parent = new Map<string, string | null>([[sKey, null]]);
  const order: string[] = [];
  let peakFrontier = 1;
  let seq = 1;
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  while (open.length > 0) {
    peakFrontier = Math.max(peakFrontier, open.length);
    open.sort((a, b) => a.f - b.f || a.tie - b.tie);
    const cur = open.shift();
    if (!cur) break;
    if (closed.has(cur.key)) continue;
    closed.add(cur.key);
    order.push(cur.key);
    if (cur.key === gKey) break;
    const { r, c } = parseCell(cur.key);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = cellKey(nr, nc);
      if (walls.has(nk)) continue;
      const ng = cur.g + 1;
      if (ng < (bestG.get(nk) ?? Infinity)) {
        bestG.set(nk, ng);
        parent.set(nk, cur.key);
        const hv = h(nr, nc);
        const fv = algo === "greedy" ? hv : ng + weight * hv;
        open.push({ key: nk, g: ng, f: fv, tie: seq++ });
      }
    }
  }

  const path: string[] = [];
  if (parent.has(gKey)) {
    let trace: string | null = gKey;
    while (trace !== null) {
      path.push(trace);
      trace = parent.get(trace) ?? null;
    }
    path.reverse();
  }
  const cost = path.length > 0 ? path.length - 1 : Infinity;
  return { order, path, peakFrontier, cost };
}

// ===========================================================================
// 1.1: Agent-Environment PEAS Loop
// ===========================================================================

interface PeasDomain {
  id: string;
  label: string;
  performance: string;
  environment: string;
  actuators: string;
  sensors: string;
  percepts: string[];
  actions: string[];
  baseReward: number;
}

const PEAS_DOMAINS: PeasDomain[] = [
  {
    id: "drone",
    label: "Delivery Drone",
    performance: "On-time drops, zero collisions, low battery",
    environment: "Urban airspace, wind gusts, buildings, GPS",
    actuators: "Rotors, tilt gimbals, cargo latch",
    sensors: "LiDAR, stereo camera, IMU, barometer",
    percepts: ["Clear +5m", "Crosswind +4m/s", "Obstacle 3m Ahead", "Drop Zone Lock"],
    actions: ["Cruise Forward", "Compensate Yaw", "Climb +2m", "Release Parcel"],
    baseReward: 24,
  },
  {
    id: "warehouse",
    label: "Warehouse Robot",
    performance: "Picks/hour, accuracy, aisle safety",
    environment: "Racks, conveyor belts, forklifts, boxes",
    actuators: "Drive wheels, lift mast, suction gripper",
    sensors: "Barcode scanner, depth cam, bumper switch",
    percepts: ["SKU-481 Detected", "Aisle Clear", "Forklift Crossing", "Bin Full"],
    actions: ["Grasp Crate", "Follow Guide", "Yield Stop", "Index Next Bin"],
    baseReward: 18,
  },
  {
    id: "triage",
    label: "Clinical Triage",
    performance: "Diagnostic sensitivity, wait time, safety",
    environment: "Patients, vitals streams, lab queues",
    actuators: "Priority alert, clinician note, lab order",
    sensors: "EHR feed, pulse ox, lab API, symptoms",
    percepts: ["SpO2 99% Normal", "HR Elevated 118", "Fever 39.1 C", "Lab Panel Ready"],
    actions: ["Standard Queue", "Flag Urgent", "Request ECG", "Notify Physician"],
    baseReward: 30,
  },
];

export function AgentPeasLoopSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [domainIdx, setDomainIdx] = useState(0);
  const [sensorNoise, setSensorNoise] = useState(12);
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const domain = PEAS_DOMAINS[domainIdx] ?? PEAS_DOMAINS[0];
  const cycleCount = Math.floor(time / 4);
  const phase = time % 4; // 0-1 env->sensor, 1-2 sensor->agent, 2-3 agent->actuator, 3-4 actuator->env
  const stageIdx = Math.floor(phase);
  const stageFrac = phase - stageIdx;

  const perceptIdx = cycleCount % domain.percepts.length;
  const noisyFlip = useMemo(() => {
    const rng = createSeededRng(4101 + cycleCount * 17 + Math.round(sensorNoise));
    return rng() * 100 < sensorNoise;
  }, [cycleCount, sensorNoise]);

  const utilityScore = useMemo(() => {
    let total = 0;
    const steps = Math.max(1, cycleCount + 1);
    for (let i = 0; i < steps; i++) {
      const rng = createSeededRng(4101 + i * 17 + Math.round(sensorNoise));
      const err = rng() * 100 < sensorNoise;
      total += err ? -12 : domain.baseReward;
    }
    return total;
  }, [cycleCount, domain.baseReward, sensorNoise]);

  const recentPercepts = Array.from({ length: 4 }, (_, offset) => {
    const idx = Math.max(0, cycleCount - (3 - offset));
    return {
      step: idx + 1,
      label: domain.percepts[idx % domain.percepts.length],
    };
  });

  const pulsePos = (() => {
    if (stageIdx === 0) return { x: 185 + stageFrac * 145, y: 80 };
    if (stageIdx === 1) return { x: 420 + stageFrac * 130, y: 80 };
    if (stageIdx === 2) return { x: 580 - stageFrac * 145, y: 196 };
    return { x: 345 - stageFrac * 155, y: 196 };
  })();

  const activeLabels = ["Sensing Percept", "Policy Mapping", "Sending Action", "Updating State"];

  return (
    <AISimulationCard
      code="1.1"
      title="Agent-Environment PEAS Loop"
      subtitle="Trace how a rational agent maps its percept sequence through sensors and actuators to maximize expected performance utility."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setSensorNoise(12);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Percept flow (Env -> Agent)", color: "#1B3B8C" },
        { label: "Action flow (Agent -> Env)", color: "#15803D" },
        { label: "Noisy percept penalty", color: "#DC2626" },
      ]}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {PEAS_DOMAINS.map((d, i) => (
              <SimModeButton
                key={d.id}
                active={i === domainIdx}
                onClick={() => setDomainIdx(i)}
              >
                {d.label}
              </SimModeButton>
            ))}
          </div>
          <div className="w-full sm:w-64">
            <SimSlider
              label="Sensor Noise Rate"
              value={sensorNoise}
              min={0}
              max={60}
              step={2}
              unit="%"
              onChange={setSensorNoise}
            />
          </div>
        </div>
      }
      formulaReadout={`a_t = f(P*_t)  |  E[U] = sum(R_t)  |  Active: ${domain.actions[perceptIdx]}`}
      metrics={[
        { label: "Loop Cycle", value: `t = ${cycleCount + 1}`, tone: "cobalt" },
        { label: "Current Stage", value: activeLabels[stageIdx] ?? "Sensing", tone: "slate" },
        {
          label: "Cumulative Utility",
          value: `${utilityScore >= 0 ? "+" : ""}${utilityScore}`,
          tone: utilityScore >= 0 ? "green" : "red",
        },
        {
          label: "Percept Status",
          value: noisyFlip ? "Noisy Reading" : "Clean Reading",
          tone: noisyFlip ? "red" : "green",
        },
      ]}
      explanation={`A rational agent does not simply copy human habits; it selects action a_t from percept sequence P*_t to maximize expected utility under its PEAS performance measure. Higher sensor noise introduces corrupted percepts that lower cumulative reward even when the policy function stays optimal.`}
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p11-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#1B3B8C" />
          </marker>
          <marker id="ai-p11-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#15803D" />
          </marker>
        </defs>

        {/* Connecting Loops */}
        <path d="M 190 80 L 325 80" stroke="#1B3B8C" strokeWidth="2.5" markerEnd="url(#ai-p11-blue)" />
        <path d="M 425 80 L 555 80" stroke="#1B3B8C" strokeWidth="2.5" markerEnd="url(#ai-p11-blue)" />
        <path d="M 635 125 L 635 196 L 440 196" fill="none" stroke="#15803D" strokeWidth="2.5" markerEnd="url(#ai-p11-green)" />
        <path d="M 335 196 L 195 196" stroke="#15803D" strokeWidth="2.5" markerEnd="url(#ai-p11-green)" />

        {/* Environment Box */}
        <rect x="28" y="42" width="162" height="190" rx="10" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="109" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Environment</text>
        <text x="109" y="92" textAnchor="middle" fontSize="10" fill="#475569">{domain.label}</text>
        <rect x="42" y="108" width="134" height="58" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="109" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B3B8C">Active Percept</text>
        <text x="109" y="144" textAnchor="middle" fontSize="10" fontWeight="600" fill={noisyFlip ? "#DC2626" : "#0F172A"}>
          {noisyFlip ? "Noise-Skewed Signal" : domain.percepts[perceptIdx]}
        </text>
        <text x="109" y="186" textAnchor="middle" fontSize="9" fill="#64748B">P: {domain.performance.slice(0, 25)}</text>
        <text x="109" y="202" textAnchor="middle" fontSize="9" fill="#64748B">E: {domain.environment.slice(0, 25)}</text>

        {/* Sensors Node */}
        <rect x="330" y="50" width="95" height="60" rx="8" fill={stageIdx === 0 || stageIdx === 1 ? "#EFF4FC" : "#FFFFFF"} stroke="#1B3B8C" strokeWidth={stageIdx <= 1 ? 2.2 : 1.3} />
        <text x="377" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Sensors</text>
        <text x="377" y="92" textAnchor="middle" fontSize="9" fill="#475569">Noise: {sensorNoise}%</text>

        {/* Agent Function Box */}
        <rect x="560" y="42" width="172" height="84" rx="10" fill={stageIdx === 1 ? "#EFF4FC" : "#FFFFFF"} stroke="#1B3B8C" strokeWidth={stageIdx === 1 ? 2.4 : 1.5} />
        <text x="646" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Rational Agent</text>
        <text x="646" y="88" textAnchor="middle" fontSize="10" fill="#1B3B8C">Policy: f(P* -&gt; a)</text>
        <text x="646" y="108" textAnchor="middle" fontSize="10" fontWeight="600" fill="#15803D">{domain.actions[perceptIdx]}</text>

        {/* Actuators Node */}
        <rect x="340" y="166" width="96" height="60" rx="8" fill={stageIdx >= 2 ? "#F0FDF4" : "#FFFFFF"} stroke="#15803D" strokeWidth={stageIdx >= 2 ? 2.2 : 1.3} />
        <text x="388" y="191" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">Actuators</text>
        <text x="388" y="208" textAnchor="middle" fontSize="9" fill="#475569">{domain.actuators.split(",")[0]}</text>

        {/* Animated Signal Token */}
        <circle
          cx={pulsePos.x}
          cy={pulsePos.y}
          r="8"
          fill={stageIdx <= 1 ? (noisyFlip ? "#DC2626" : "#1B3B8C") : "#15803D"}
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Percept Sequence Tape */}
        <rect x="220" y="242" width="510" height="28" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="234" y="260" fontSize="10" fontWeight="700" fill="#475569">P* History:</text>
        {recentPercepts.map((p, idx) => (
          <g key={`${p.step}-${idx}`}>
            <rect
              x={306 + idx * 104}
              y={247}
              width="98"
              height="18"
              rx="4"
              fill={idx === 3 ? "#EFF4FC" : "#FFFFFF"}
              stroke={idx === 3 ? "#1B3B8C" : "#CBD5E1"}
            />
            <text
              x={355 + idx * 104}
              y={260}
              textAnchor="middle"
              fontSize="8.8"
              fontWeight={idx === 3 ? "700" : "500"}
              fill="#0F172A"
            >
              t{p.step}: {p.label.slice(0, 12)}
            </text>
          </g>
        ))}

        {/* Labels */}
        <text x="260" y="68" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1B3B8C">Percepts</text>
        <text x="490" y="68" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1B3B8C">Signal</text>
        <text x="530" y="214" textAnchor="middle" fontSize="10" fontWeight="600" fill="#15803D">Selected Action</text>
        <text x="264" y="214" textAnchor="middle" fontSize="10" fontWeight="600" fill="#15803D">Effect</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 1.2: Environment Properties Matrix Explorer
// ===========================================================================

export function EnvironmentPropertiesSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [observable, setObservable] = useState(true);
  const [deterministic, setDeterministic] = useState(true);
  const [isStatic, setIsStatic] = useState(true);
  const [discrete, setDiscrete] = useState(true);
  const [singleAgent, setSingleAgent] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1);

  const complexity =
    (observable ? 0 : 22) +
    (deterministic ? 0 : 20) +
    (isStatic ? 0 : 18) +
    (discrete ? 0 : 18) +
    (singleAgent ? 0 : 22);

  const recommendation =
    complexity <= 18
      ? "Classical Tree/Graph Search"
      : complexity <= 42
        ? "Model-Based / Belief-State Planner"
        : complexity <= 70
          ? "Probabilistic MDP / Replanning Agent"
          : "Multi-Agent Game-Theoretic / RL Policy";

  const matchedExample = (() => {
    if (observable && deterministic && isStatic && discrete && singleAgent) return "Crossword / 8-Puzzle";
    if (!singleAgent && observable && deterministic && isStatic) return "Chess / Go";
    if (!observable && !deterministic && !isStatic && !discrete && !singleAgent) return "Autonomous City Driving";
    if (!observable && !deterministic) return "Medical Diagnosis / Poker";
    if (!isStatic && !discrete) return "Quadrotor Flight Control";
    return "Dynamic Warehouse Fleet";
  })();

  const props = [
    { name: "Observability", on: observable, onLabel: "Fully Observable", offLabel: "Partially Observable", risk: "Requires internal belief tracking", toggle: () => setObservable((v) => !v) },
    { name: "Determinism", on: deterministic, onLabel: "Deterministic", offLabel: "Stochastic", risk: "Requires expected-utility hedging", toggle: () => setDeterministic((v) => !v) },
    { name: "Dynamics", on: isStatic, onLabel: "Static", offLabel: "Dynamic", risk: "World changes during deliberation", toggle: () => setIsStatic((v) => !v) },
    { name: "Space", on: discrete, onLabel: "Discrete", offLabel: "Continuous", risk: "Needs gradients or sampling", toggle: () => setDiscrete((v) => !v) },
    { name: "Agency", on: singleAgent, onLabel: "Single-Agent", offLabel: "Multi-Agent", risk: "Requires adversarial/game reasoning", toggle: () => setSingleAgent((v) => !v) },
  ];

  const gaugeAngle = -90 + (complexity / 100) * 180 + Math.sin(time * 1.8) * (complexity > 0 ? 1.5 : 0);
  const needleRad = (gaugeAngle * Math.PI) / 180;
  const nx = 595 + Math.sin(needleRad) * 68;
  const ny = 180 - Math.cos(needleRad) * 68;

  return (
    <AISimulationCard
      code="1.2"
      title="Environment Properties Matrix Explorer"
      subtitle="Toggle the five classic task-environment dimensions and observe how policy architecture and belief complexity escalate."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        reset();
        setObservable(true);
        setDeterministic(true);
        setIsStatic(true);
        setDiscrete(true);
        setSingleAgent(true);
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {props.map((p) => (
            <SimModeButton key={p.name} active={!p.on} onClick={p.toggle}>
              {p.on ? p.onLabel : p.offLabel}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Complexity Index = ${complexity}/100  |  Architecture: ${recommendation}`}
      metrics={[
        { label: "Complexity Index", value: `${complexity} / 100`, tone: complexity < 30 ? "green" : complexity < 65 ? "amber" : "red" },
        { label: "Policy Class", value: recommendation.split(" ")[0] ?? "Search", tone: "cobalt" },
        { label: "Matched Domain", value: matchedExample, tone: "slate" },
        { label: "Belief Memory", value: observable ? "Stateless OK" : "History Required", tone: observable ? "green" : "amber" },
      ]}
      explanation={`The hardest environments combine partial observability, stochastic transitions, dynamic deadlines, continuous controls, and competing agents. Each property you flip away from the simple ideal forces the agent from lookup tables toward belief states, probability, and strategic equilibrium.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Five Property Bars */}
        <text x="32" y="28" fontSize="12" fontWeight="700" fill="#0F172A">Dimension Stress Profile</text>
        {props.map((p, idx) => {
          const y = 48 + idx * 36;
          const pct = p.on ? 0.16 : 0.92;
          const pulse = p.on ? 0 : Math.sin(time * 2.4 + idx) * 6;
          return (
            <g key={p.name}>
              <text x="32" y={y + 15} fontSize="11" fontWeight="600" fill="#334155">{p.name}</text>
              <rect x="132" y={y + 3} width="290" height="18" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
              <rect
                x="132"
                y={y + 3}
                width={Math.max(16, 290 * pct + pulse)}
                height="18"
                rx="4"
                fill={p.on ? "#15803D" : "#B45309"}
              />
              <text x="142" y={y + 15.5} fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {p.on ? p.onLabel : p.offLabel}
              </text>
            </g>
          );
        })}

        {/* Policy Complexity Gauge */}
        <rect x="466" y="24" width="266" height="202" rx="10" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="599" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Policy Complexity Gauge</text>
        <path d="M 510 180 A 85 85 0 0 1 680 180" fill="none" stroke="#E2E8F0" strokeWidth="16" strokeLinecap="round" />
        <path d="M 510 180 A 85 85 0 0 1 560 105" fill="none" stroke="#15803D" strokeWidth="16" strokeLinecap="round" opacity="0.8" />
        <path d="M 562 104 A 85 85 0 0 1 638 104" fill="none" stroke="#B45309" strokeWidth="16" opacity="0.8" />
        <path d="M 640 105 A 85 85 0 0 1 680 180" fill="none" stroke="#DC2626" strokeWidth="16" strokeLinecap="round" opacity="0.8" />
        <line x1="595" y1="180" x2={nx} y2={ny} stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="595" cy="180" r="6" fill="#1B3B8C" />
        <text x="599" y="206" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">{recommendation}</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 1.3: Reflex vs. Model-Based vs. Utility-Based Agent Grid
// ===========================================================================

interface AgentSimStep {
  r: number;
  c: number;
  dirt: string[];
  cleaned: number;
  battery: number;
  utility: number;
  note: string;
}

function simulateCleaningAgent(kind: "reflex" | "model" | "utility"): AgentSimStep[] {
  const rows = 4;
  const cols = 5;
  const initialDirt = [
    cellKey(0, 2),
    cellKey(1, 0),
    cellKey(1, 3),
    cellKey(2, 4),
    cellKey(3, 1),
    cellKey(3, 3),
  ];
  const dirtSet = new Set(initialDirt);
  const visited = new Set<string>([cellKey(0, 0)]);
  let r = 0;
  let c = 0;
  let battery = 100;
  let cleaned = 0;
  let utility = 0;
  let dir = 1;
  const trace: AgentSimStep[] = [
    { r, c, dirt: [...dirtSet], cleaned, battery, utility, note: "Start at (0,0)" },
  ];

  for (let t = 0; t < 24 && battery > 0; t++) {
    const ck = cellKey(r, c);
    if (dirtSet.has(ck)) {
      dirtSet.delete(ck);
      cleaned += 1;
      battery -= 2;
      utility += 25;
      trace.push({ r, c, dirt: [...dirtSet], cleaned, battery, utility, note: "Suck dirt (+25)" });
      continue;
    }

    if (kind === "reflex") {
      // Blind horizontal patrol: misses other rows once dirt in row 0 is cleared
      if (c + dir < 0 || c + dir >= cols) {
        dir = -dir;
      } else {
        c += dir;
      }
      battery -= 3;
      utility -= 2;
      trace.push({ r, c, dirt: [...dirtSet], cleaned, battery, utility, note: "Rule: bounce on row" });
    } else if (kind === "model") {
      // Systematic lawnmower sweep using internal visited model
      const next = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]
        .map(([dr, dc]) => ({ nr: r + dr, nc: c + dc }))
        .filter(({ nr, nc }) => nr >= 0 && nr < rows && nc >= 0 && nc < cols);
      const unvisited = next.find(({ nr, nc }) => !visited.has(cellKey(nr, nc)));
      const pick = unvisited ?? next[0];
      if (pick) {
        r = pick.nr;
        c = pick.nc;
      }
      visited.add(cellKey(r, c));
      battery -= 3;
      utility -= 2;
      trace.push({
        r,
        c,
        dirt: [...dirtSet],
        cleaned,
        battery,
        utility,
        note: unvisited ? "Explore unvisited cell" : "Backtrack via map",
      });
    } else {
      // Utility-based: choose step maximizing dirt closeness minus battery step cost
      if (dirtSet.size === 0) {
        trace.push({ r, c, dirt: [], cleaned, battery, utility, note: "Idle: zero marginal gain" });
        continue;
      }
      const next = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]
        .map(([dr, dc]) => ({ nr: r + dr, nc: c + dc }))
        .filter(({ nr, nc }) => nr >= 0 && nr < rows && nc >= 0 && nc < cols);
      let bestMove = next[0];
      let bestScore = -Infinity;
      for (const mv of next) {
        let minDist = Infinity;
        for (const dk of dirtSet) {
          const dc = parseCell(dk);
          const d = Math.abs(mv.nr - dc.r) + Math.abs(mv.nc - dc.c);
          if (d < minDist) minDist = d;
        }
        const score = 25 - minDist * 3 - (visited.has(cellKey(mv.nr, mv.nc)) ? 1.5 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestMove = mv;
        }
      }
      if (bestMove) {
        r = bestMove.nr;
        c = bestMove.nc;
      }
      visited.add(cellKey(r, c));
      battery -= 3;
      utility -= 2;
      trace.push({ r, c, dirt: [...dirtSet], cleaned, battery, utility, note: "Max expected utility" });
    }
  }
  return trace;
}

export function AgentArchitectureGridSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const { time, reset } = useSimClock(playing, speed, 1.8);

  const traces = useMemo(
    () => ({
      reflex: simulateCleaningAgent("reflex"),
      model: simulateCleaningAgent("model"),
      utility: simulateCleaningAgent("utility"),
    }),
    []
  );

  const step = Math.min(24, Math.floor(time));
  const panels: Array<{ title: string; key: "reflex" | "model" | "utility"; color: string; x: number }> = [
    { title: "Simple Reflex", key: "reflex", color: "#B45309", x: 18 },
    { title: "Model-Based", key: "model", color: "#1B3B8C", x: 266 },
    { title: "Utility-Based", key: "utility", color: "#15803D", x: 514 },
  ];

  const utilStep = traces.utility[Math.min(step, traces.utility.length - 1)];
  const modStep = traces.model[Math.min(step, traces.model.length - 1)];
  const refStep = traces.reflex[Math.min(step, traces.reflex.length - 1)];

  return (
    <AISimulationCard
      code="1.3"
      title="Reflex vs. Model-Based vs. Utility-Based Agent Grid"
      subtitle="Run three classic agent architectures side by side on the same 5x4 floor to compare coverage, battery, and cumulative utility."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Dirt target (+25 utility)", color: "#B45309" },
        { label: "Reflex agent", color: "#B45309" },
        { label: "Model-based agent", color: "#1B3B8C" },
        { label: "Utility-based agent", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
          <span>
            Synchronized step clock: <strong className="font-mono text-[#0F172A]">t = {step} / 24</strong> (each move costs -2 utility and 3% battery; cleaning grants +25).
          </span>
          <SimModeButton active={step >= 24} onClick={reset}>
            Replay from t = 0
          </SimModeButton>
        </div>
      }
      formulaReadout={`U(a) = +25 * Cleaned - 2 * Moves  |  Step ${step}: Reflex=${refStep.utility}, Model=${modStep.utility}, Utility=${utilStep.utility}`}
      metrics={[
        { label: "Simple Reflex", value: `${refStep.cleaned}/6 | U=${refStep.utility}`, tone: "amber" },
        { label: "Model-Based", value: `${modStep.cleaned}/6 | U=${modStep.utility}`, tone: "cobalt" },
        { label: "Utility-Based", value: `${utilStep.cleaned}/6 | U=${utilStep.utility}`, tone: "green" },
        { label: "Best Battery Left", value: `${utilStep.battery}%`, tone: "slate" },
      ]}
      explanation={`A simple reflex agent lacks memory, so it oscillates on row 0 after missing off-row dirt. A model-based agent tracks visited cells to explore systematically, while a utility-based agent steers straight toward the nearest remaining target and halts once additional moves yield negative net gain.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {panels.map((p) => {
          const list = traces[p.key];
          const cur = list[Math.min(step, list.length - 1)] ?? list[0];
          const cellSize = 42;
          return (
            <g key={p.key} transform={`translate(${p.x}, 18)`}>
              <rect x="0" y="0" width="228" height="214" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
              <text x="114" y="20" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={p.color}>{p.title}</text>
              <g transform="translate(9, 30)">
                {Array.from({ length: 4 }, (_, r) =>
                  Array.from({ length: 5 }, (_, c) => {
                    const k = cellKey(r, c);
                    const hasDirt = cur.dirt.includes(k);
                    const isAgent = cur.r === r && cur.c === c;
                    return (
                      <g key={k} transform={`translate(${c * cellSize}, ${r * cellSize})`}>
                        <rect
                          x="1"
                          y="1"
                          width={cellSize - 2}
                          height={cellSize - 2}
                          rx="4"
                          fill={isAgent ? "#EFF4FC" : "#FFFFFF"}
                          stroke={isAgent ? p.color : "#E2E8F0"}
                          strokeWidth={isAgent ? 2 : 1}
                        />
                        {hasDirt && (
                          <circle cx={cellSize / 2} cy={cellSize / 2} r="7" fill="#B45309" opacity="0.85" />
                        )}
                        {isAgent && (
                          <circle cx={cellSize / 2} cy={cellSize / 2} r="11" fill={p.color} stroke="#FFFFFF" strokeWidth="2" />
                        )}
                      </g>
                    );
                  })
                )}
              </g>
              <text x="114" y="206" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
                {cur.note}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 1.4: Hierarchical Control Architecture
// ===========================================================================

export function HierarchicalControlSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [obstacleActive, setObstacleActive] = useState(true);
  const [replanLatency, setReplanLatency] = useState(2);
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const cycleT = time % 12; // 0..12
  const obstacleWindow = obstacleActive && cycleT >= 4 && cycleT < 4 + replanLatency + 1.5;
  const activeLayer =
    obstacleActive && cycleT >= 4 && cycleT < 5.5
      ? 3
      : obstacleActive && cycleT >= 5.5 && cycleT < 5.5 + replanLatency
        ? 2
        : cycleT < 2.5
          ? 1
          : 2;

  const progress = Math.min(1, cycleT / 11.5);
  const robotX = 72 + progress * 600;
  const robotY = obstacleWindow ? 198 : 226;

  const layerNames: Record<number, string> = {
    1: "L1: High-Level Mission Planner",
    2: "L2: Mid-Level Path Layer",
    3: "L3: Low-Level Reflex Controller",
  };

  const handoffLog = [
    { t: "0.0s", layer: "L1 Planner", msg: "Goal assigned: Deliver Parcel A -> Dock B" },
    { t: "2.5s", layer: "L2 Path", msg: "Tracking spline waypoints at 1.2 m/s" },
    { t: "4.0s", layer: "L3 Reflex", msg: obstacleActive ? "Preempt! Dynamic obstacle < 1.2m" : "Clear corridor confirmed" },
    { t: `${(4 + replanLatency * 0.5).toFixed(1)}s`, layer: "L2 Path", msg: obstacleActive ? "Detour arc injected cleanly" : "Nominal cruise resumed" },
  ];

  return (
    <AISimulationCard
      code="1.4"
      title="Hierarchical Control Architecture"
      subtitle="Observe a 3-layer delivery robot separating slow strategic planning from fast safety reflexes via clean real-time handoffs."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "L1 Strategic (0.5 Hz)", color: "#1B3B8C" },
        { label: "L2 Path Layer (5 Hz)", color: "#15803D" },
        { label: "L3 Safety Reflex (50 Hz)", color: "#DC2626" },
      ]}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SimModeButton active={obstacleActive} onClick={() => setObstacleActive((v) => !v)}>
            {obstacleActive ? "Dynamic Obstacle: ON" : "Dynamic Obstacle: OFF"}
          </SimModeButton>
          <div className="w-full sm:w-64">
            <SimSlider
              label="L2 Replan Latency"
              value={replanLatency}
              min={1}
              max={4}
              step={0.5}
              unit="s"
              onChange={setReplanLatency}
            />
          </div>
        </div>
      }
      formulaReadout={`f_L3 (50 Hz) >> f_L2 (5 Hz) >> f_L1 (0.5 Hz)  |  Active: ${layerNames[activeLayer]}`}
      metrics={[
        { label: "Active Layer", value: `Layer ${activeLayer}`, tone: activeLayer === 3 ? "red" : activeLayer === 2 ? "green" : "cobalt" },
        { label: "Loop Rate", value: activeLayer === 3 ? "50 Hz" : activeLayer === 2 ? "5 Hz" : "0.5 Hz", tone: "slate" },
        { label: "Cycle Time", value: `${cycleT.toFixed(1)} s`, tone: "cobalt" },
        { label: "Safety Status", value: obstacleWindow ? "Detour Active" : "Nominal", tone: obstacleWindow ? "amber" : "green" },
      ]}
      explanation={`Hierarchical separation lets the slow top layer compute multi-step routes while the ultra-fast bottom reflex layer reacts immediately to unexpected obstacles without waiting for a global replan. Once safe clearance returns, control hands smoothly back to the mid-level path layer.`}
    >
      <svg viewBox="0 0 760 280" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Three Layer Architecture Stack */}
        {[
          { id: 1, y: 24, title: "Layer 1: High-Level Planner (0.5 Hz)", desc: "Decompose delivery order into Dock waypoints", color: "#1B3B8C" },
          { id: 2, y: 78, title: "Layer 2: Mid-Level Path Layer (5 Hz)", desc: "Generate collision-free curve and speed profile", color: "#15803D" },
          { id: 3, y: 132, title: "Layer 3: Low-Level Obstacle Reflex (50 Hz)", desc: "Emergency brake & lateral sidestep override", color: "#DC2626" },
        ].map((layer) => {
          const active = activeLayer === layer.id;
          return (
            <g key={layer.id}>
              <rect
                x="30"
                y={layer.y}
                width="390"
                height="44"
                rx="8"
                fill={active ? "#EFF4FC" : "#FAF9F6"}
                stroke={active ? layer.color : "#CBD5E1"}
                strokeWidth={active ? 2.5 : 1.2}
              />
              <circle cx="52" cy={layer.y + 22} r="7" fill={active ? layer.color : "#CBD5E1"} />
              <text x="70" y={layer.y + 19} fontSize="11" fontWeight="700" fill="#0F172A">{layer.title}</text>
              <text x="70" y={layer.y + 34} fontSize="9.5" fill="#475569">{layer.desc}</text>
            </g>
          );
        })}

        {/* Handoff Log Card */}
        <rect x="444" y="24" width="286" height="152" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="460" y="46" fontSize="11" fontWeight="700" fill="#0F172A">Real-Time Layer Handoff Log</text>
        {handoffLog.map((entry, idx) => (
          <g key={entry.t} transform={`translate(460, ${66 + idx * 26})`}>
            <text x="0" y="0" fontSize="9.5" fontWeight="700" fill="#1B3B8C">{entry.t}</text>
            <text x="38" y="0" fontSize="9.5" fontWeight="700" fill="#334155">{entry.layer}:</text>
            <text x="0" y="12" fontSize="9" fill="#475569">{entry.msg}</text>
          </g>
        ))}

        {/* Corridor Track */}
        <rect x="30" y="190" width="700" height="68" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <line x1="60" y1="226" x2="700" y2="226" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        {obstacleActive && (
          <g>
            <rect x="332" y="210" width="24" height="32" rx="4" fill="#DC2626" opacity="0.9" />
            <text x="344" y="204" textAnchor="middle" fontSize="9" fontWeight="700" fill="#DC2626">Obstacle</text>
          </g>
        )}
        <rect x="690" y="208" width="26" height="36" rx="4" fill="#15803D" />
        <text x="703" y="203" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803D">Dock</text>
        <circle cx={robotX} cy={robotY} r="13" fill={activeLayer === 3 ? "#DC2626" : "#1B3B8C"} stroke="#FFFFFF" strokeWidth="2" />
        <text x={robotX} y={robotY + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#FFFFFF">R</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 2.1: State-Space Graph & Search Tree Explorer
// ===========================================================================

const SS_NODES: Record<string, { x: number; y: number }> = {
  S: { x: 86, y: 130 },
  A: { x: 240, y: 66 },
  B: { x: 240, y: 194 },
  C: { x: 420, y: 66 },
  D: { x: 420, y: 194 },
  E: { x: 560, y: 130 },
  G: { x: 678, y: 130 },
};

const SS_EDGES: Array<[string, string]> = [
  ["S", "A"],
  ["S", "B"],
  ["A", "C"],
  ["A", "B"], // cycle-forming cross edge
  ["B", "D"],
  ["C", "E"],
  ["D", "E"],
  ["E", "G"],
  ["C", "A"], // directed cycle back
  ["D", "B"], // directed cycle back
];

export function StateSpaceGraphSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [useGraphSearch, setUseGraphSearch] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1.45);

  const trace = useMemo(() => {
    const adj = new Map<string, string[]>();
    for (const [u, v] of SS_EDGES) {
      const list = adj.get(u) ?? [];
      list.push(v);
      adj.set(u, list);
    }
    const frontier: string[] = ["S"];
    const explored = new Set<string>();
    const steps: Array<{
      current: string;
      frontier: string[];
      explored: string[];
      cyclesBlocked: number;
      revisits: number;
    }> = [];
    let cyclesBlocked = 0;
    let revisits = 0;

    for (let iter = 0; iter < 16 && frontier.length > 0; iter++) {
      const cur = frontier.shift();
      if (!cur) break;
      if (useGraphSearch && explored.has(cur)) {
        cyclesBlocked += 1;
        continue;
      }
      if (!useGraphSearch && explored.has(cur)) {
        revisits += 1;
      }
      explored.add(cur);
      const nexts = adj.get(cur) ?? [];
      for (const n of nexts) {
        if (useGraphSearch && (explored.has(n) || frontier.includes(n))) {
          cyclesBlocked += 1;
          continue;
        }
        frontier.push(n);
      }
      steps.push({
        current: cur,
        frontier: [...frontier],
        explored: [...explored],
        cyclesBlocked,
        revisits,
      });
      if (cur === "G") break;
    }
    return steps;
  }, [useGraphSearch]);

  const idx = Math.min(trace.length - 1, Math.floor(time));
  const snap = trace[idx] ?? trace[0];

  return (
    <AISimulationCard
      code="2.1"
      title="State-Space Graph & Search Tree Explorer"
      subtitle="Compare Graph Search (with an Explored Set) against Tree Search on a cyclic state graph to see how duplicate loops are caught."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Current expansion", color: "#B45309" },
        { label: "Frontier (OPEN)", color: "#1B3B8C" },
        { label: "Explored (CLOSED)", color: "#15803D" },
        { label: "Cycle-forming edge", color: "#DC2626", dashed: true },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={useGraphSearch} onClick={() => { setUseGraphSearch(true); reset(); }}>
            Graph Search (Explored Set ON)
          </SimModeButton>
          <SimModeButton active={!useGraphSearch} onClick={() => { setUseGraphSearch(false); reset(); }}>
            Tree Search (No Cycle Check)
          </SimModeButton>
        </div>
      }
      formulaReadout={`Step ${idx + 1}/${trace.length}  |  Expanding: ${snap.current}  |  Frontier: [${snap.frontier.slice(0, 6).join(", ")}]`}
      metrics={[
        { label: "Current Node", value: snap.current, tone: "amber" },
        { label: "Explored Size", value: `${snap.explored.length} states`, tone: "green" },
        { label: "Frontier Size", value: `${snap.frontier.length} queued`, tone: "cobalt" },
        {
          label: useGraphSearch ? "Cycles Blocked" : "State Revisits",
          value: `${useGraphSearch ? snap.cyclesBlocked : snap.revisits}`,
          tone: useGraphSearch ? "green" : "red",
        },
      ]}
      explanation={`Tree search treats every path to state A or B as brand new, wasting expansions revisiting cyclic edges (C -> A, D -> B). Graph search records expanded states in an Explored Set so redundant branches are pruned immediately before entering the frontier.`}
    >
      <svg viewBox="0 0 760 260" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p21-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#94A3B8" />
          </marker>
          <marker id="ai-p21-cyc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#DC2626" />
          </marker>
        </defs>

        {SS_EDGES.map(([u, v]) => {
          const nu = SS_NODES[u];
          const nv = SS_NODES[v];
          if (!nu || !nv) return null;
          const isCycle = (u === "C" && v === "A") || (u === "D" && v === "B");
          if (isCycle) {
            const cy = u === "C" ? 20 : 240;
            return (
              <path
                key={`${u}-${v}`}
                d={`M ${nu.x} ${nu.y} Q ${(nu.x + nv.x) / 2} ${cy} ${nv.x} ${nv.y}`}
                fill="none"
                stroke="#DC2626"
                strokeWidth="1.8"
                strokeDasharray="5 4"
                markerEnd="url(#ai-p21-cyc)"
              />
            );
          }
          return (
            <line
              key={`${u}-${v}`}
              x1={nu.x}
              y1={nu.y}
              x2={nv.x}
              y2={nv.y}
              stroke="#94A3B8"
              strokeWidth="2"
              markerEnd="url(#ai-p21-arr)"
            />
          );
        })}

        {Object.entries(SS_NODES).map(([id, pt]) => {
          const isCur = snap.current === id;
          const isExp = snap.explored.includes(id);
          const isFront = snap.frontier.includes(id);
          const fill = isCur ? "#FFFBEB" : isExp ? "#F0FDF4" : isFront ? "#EFF4FC" : "#FFFFFF";
          const stroke = isCur ? "#B45309" : isExp ? "#15803D" : isFront ? "#1B3B8C" : "#94A3B8";
          return (
            <g key={id}>
              <circle cx={pt.x} cy={pt.y} r="22" fill={fill} stroke={stroke} strokeWidth={isCur ? 3 : 2} />
              <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
                {id}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 2.2: BFS vs. DFS Frontier Race
// ===========================================================================

const RACE_MAZES: Record<string, { label: string; walls: string[] }> = {
  open: {
    label: "Open Room",
    walls: ["2,3", "2,4", "3,3"],
  },
  corridor: {
    label: "Corridor Maze",
    walls: ["0,2", "1,2", "2,2", "2,4", "3,4", "4,4", "4,2", "4,1"],
  },
  spiral: {
    label: "Branching Barrier",
    walls: ["1,1", "1,2", "1,3", "1,4", "3,2", "3,3", "3,4", "3,5"],
  },
};

const RACE_ROWS = 5;
const RACE_COLS = 7;
const RACE_START: Cell = { r: 2, c: 0 };
const RACE_GOAL: Cell = { r: 2, c: 6 };

export function BfsDfsRaceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mazeKey, setMazeKey] = useState<"open" | "corridor" | "spiral">("corridor");
  const { time, reset } = useSimClock(playing, speed, 2.2);

  const rows = RACE_ROWS;
  const cols = RACE_COLS;
  const start = RACE_START;
  const goal = RACE_GOAL;

  const { bfs, dfs } = useMemo(() => {
    const walls = new Set(RACE_MAZES[mazeKey]?.walls ?? []);
    return {
      bfs: runGridBfs(RACE_ROWS, RACE_COLS, RACE_START, RACE_GOAL, walls, "bfs"),
      dfs: runGridBfs(RACE_ROWS, RACE_COLS, RACE_START, RACE_GOAL, walls, "dfs"),
    };
  }, [mazeKey]);

  const walls = new Set(RACE_MAZES[mazeKey]?.walls ?? []);
  const maxLen = Math.max(bfs.order.length, dfs.order.length);
  const step = Math.min(maxLen, Math.floor(time));
  const bfsSeen = new Set(bfs.order.slice(0, step));
  const dfsSeen = new Set(dfs.order.slice(0, step));
  const bfsDone = step >= bfs.order.length;
  const dfsDone = step >= dfs.order.length;

  const drawGrid = (
    offsetX: number,
    title: string,
    seen: Set<string>,
    path: string[],
    done: boolean,
    accent: string
  ) => {
    const sz = 44;
    const pathSet = new Set(done ? path : []);
    return (
      <g transform={`translate(${offsetX}, 20)`}>
        <text x={(cols * sz) / 2} y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill={accent}>
          {title}
        </text>
        <g transform="translate(0, 26)">
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const k = cellKey(r, c);
              const isWall = walls.has(k);
              const isS = r === start.r && c === start.c;
              const isG = r === goal.r && c === goal.c;
              const inPath = pathSet.has(k);
              const isSeen = seen.has(k);
              const fill = isWall
                ? "#0F172A"
                : isS
                  ? "#15803D"
                  : isG
                    ? "#B45309"
                    : inPath
                      ? "#15803D"
                      : isSeen
                        ? "#DBEAFE"
                        : "#FFFFFF";
              return (
                <rect
                  key={k}
                  x={c * sz + 1}
                  y={r * sz + 1}
                  width={sz - 2}
                  height={sz - 2}
                  rx="4"
                  fill={fill}
                  stroke={inPath ? "#15803D" : "#CBD5E1"}
                  strokeWidth={inPath ? 2 : 1}
                />
              );
            })
          )}
        </g>
        <text x={(cols * sz) / 2} y="264" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          {done ? `Reached! Path: ${path.length - 1} steps` : `Expanded: ${seen.size} nodes`}
        </text>
      </g>
    );
  };

  return (
    <AISimulationCard
      code="2.2"
      title="BFS vs. DFS Frontier Race"
      subtitle="Watch FIFO Queue (BFS) expand evenly in rings versus LIFO Stack (DFS) diving deep down single corridors."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Start", color: "#15803D" },
        { label: "Goal", color: "#B45309" },
        { label: "Explored", color: "#DBEAFE" },
        { label: "Wall", color: "#0F172A" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          {(["open", "corridor", "spiral"] as const).map((k) => (
            <SimModeButton
              key={k}
              active={mazeKey === k}
              onClick={() => {
                setMazeKey(k);
                reset();
              }}
            >
              {RACE_MAZES[k]?.label}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`BFS Time/Space: O(b^d)  |  DFS Space: O(b*m)  |  Optimal steps: ${bfs.path.length - 1}`}
      metrics={[
        { label: "BFS Expanded", value: `${bfsSeen.size} / ${bfs.order.length}`, tone: "cobalt" },
        { label: "BFS Path Len", value: `${bfs.path.length - 1} steps`, tone: "green" },
        { label: "DFS Expanded", value: `${dfsSeen.size} / ${dfs.order.length}`, tone: "amber" },
        {
          label: "DFS Path Len",
          value: `${dfs.path.length - 1} steps`,
          tone: dfs.path.length === bfs.path.length ? "green" : "red",
        },
      ]}
      explanation={`Because BFS pops the oldest node from a FIFO queue, it guarantees the shortest hop count in unweighted grids. DFS pops the newest node from a LIFO stack, using far less memory (O(bm)) but often winding along a longer suboptimal route.`}
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        {drawGrid(44, "BFS (FIFO Queue — Shortest Hop)", bfsSeen, bfs.path, bfsDone, "#1B3B8C")}
        {drawGrid(408, "DFS (LIFO Stack — Deep First)", dfsSeen, dfs.path, dfsDone, "#B45309")}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 2.3: Uniform-Cost Search (UCS) Weighted Graph
// ===========================================================================

export function UniformCostSearchSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [directWeight, setDirectWeight] = useState(14);
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const nodes: Record<string, { x: number; y: number }> = {
    S: { x: 96, y: 132 },
    M: { x: 380, y: 58 },
    A: { x: 256, y: 196 },
    B: { x: 386, y: 212 },
    C: { x: 520, y: 196 },
    G: { x: 664, y: 132 },
  };

  const trace = useMemo(() => {
    const edges: Record<string, Array<{ to: string; w: number }>> = {
      S: [
        { to: "M", w: directWeight },
        { to: "A", w: 2 },
      ],
      M: [{ to: "G", w: 2 }],
      A: [{ to: "B", w: 2 }],
      B: [{ to: "C", w: 2 }],
      C: [{ to: "G", w: 2 }],
      G: [],
    };
    const pq: Array<{ id: string; g: number; path: string[] }> = [
      { id: "S", g: 0, path: ["S"] },
    ];
    const settled = new Map<string, number>();
    const steps: Array<{
      current: string;
      g: number;
      settled: Record<string, number>;
      pq: Array<{ id: string; g: number }>;
      path: string[];
    }> = [];

    while (pq.length > 0) {
      pq.sort((a, b) => a.g - b.g);
      const cur = pq.shift();
      if (!cur || settled.has(cur.id)) continue;
      settled.set(cur.id, cur.g);
      for (const e of edges[cur.id] ?? []) {
        if (!settled.has(e.to)) {
          pq.push({ id: e.to, g: cur.g + e.w, path: [...cur.path, e.to] });
        }
      }
      steps.push({
        current: cur.id,
        g: cur.g,
        settled: Object.fromEntries(settled.entries()),
        pq: pq
          .slice()
          .sort((a, b) => a.g - b.g)
          .map((x) => ({ id: x.id, g: x.g })),
        path: cur.path,
      });
      if (cur.id === "G") break;
    }
    return steps;
  }, [directWeight]);

  const idx = Math.min(trace.length - 1, Math.floor(time));
  const snap = trace[idx] ?? trace[0];
  const ucsCost = trace[trace.length - 1]?.g ?? 8;
  const bfsCost = directWeight + 2;
  const done = idx === trace.length - 1;

  const edgeList: Array<[string, string, number]> = [
    ["S", "M", directWeight],
    ["M", "G", 2],
    ["S", "A", 2],
    ["A", "B", 2],
    ["B", "C", 2],
    ["C", "G", 2],
  ];

  return (
    <AISimulationCard
      code="2.3"
      title="Uniform-Cost Search (UCS) Weighted Graph"
      subtitle="Adjust the upper shortcut weight to see how UCS expands by lowest cumulative cost g(n) instead of fewest hops."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Settled optimal g(n)", color: "#15803D" },
        { label: "Expanding now", color: "#B45309" },
        { label: "Upper shortcut (BFS picks this)", color: "#DC2626" },
      ]}
      controls={
        <SimSlider
          label="Upper Edge Weight w(S -> M)"
          value={directWeight}
          min={2}
          max={20}
          step={1}
          unit="cost"
          onChange={(v) => {
            setDirectWeight(v);
            reset();
          }}
        />
      }
      formulaReadout={`Priority: min g(n)  |  BFS picks S->M->G (${bfsCost})  |  UCS picks ${trace[trace.length - 1]?.path.join("->")} (${ucsCost})`}
      metrics={[
        { label: "Current Pop", value: `${snap.current} (g=${snap.g})`, tone: "amber" },
        { label: "UCS Optimal Cost", value: `${ucsCost}`, tone: "green" },
        { label: "BFS (2-hop) Cost", value: `${bfsCost}`, tone: bfsCost > ucsCost ? "red" : "green" },
        {
          label: "Queue Peek",
          value: snap.pq.length > 0 ? `${snap.pq[0].id}:${snap.pq[0].g}` : "Empty",
          tone: "cobalt",
        },
      ]}
      explanation={`BFS minimizes edge count, so it always prefers the 2-hop path S -> M -> G even when w(S, M) = ${directWeight}. UCS relaxes nodes in priority-queue order of cumulative path cost g(n), discovering the cheaper 4-hop detour whenever the shortcut cost exceeds 6.`}
    >
      <svg viewBox="0 0 760 272" className="block h-auto w-full bg-[#FFFFFF]">
        {edgeList.map(([u, v, w]) => {
          const nu = nodes[u];
          const nv = nodes[v];
          if (!nu || !nv) return null;
          const onFinalPath =
            done &&
            snap.path.includes(u) &&
            snap.path.includes(v) &&
            snap.path.indexOf(v) === snap.path.indexOf(u) + 1;
          return (
            <g key={`${u}-${v}`}>
              <line
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke={onFinalPath ? "#15803D" : u === "S" && v === "M" ? "#DC2626" : "#94A3B8"}
                strokeWidth={onFinalPath ? 4 : 2}
              />
              <rect
                x={(nu.x + nv.x) / 2 - 14}
                y={(nu.y + nv.y) / 2 - 11}
                width="28"
                height="20"
                rx="4"
                fill="#FFFFFF"
                stroke="#E2E8F0"
              />
              <text
                x={(nu.x + nv.x) / 2}
                y={(nu.y + nv.y) / 2 + 3}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={u === "S" && v === "M" && bfsCost > ucsCost ? "#DC2626" : "#0F172A"}
              >
                {w}
              </text>
            </g>
          );
        })}
        {Object.entries(nodes).map(([id, pt]) => {
          const gVal = snap.settled[id];
          const isCur = snap.current === id;
          return (
            <g key={id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="22"
                fill={isCur ? "#FFFBEB" : gVal !== undefined ? "#F0FDF4" : "#FFFFFF"}
                stroke={isCur ? "#B45309" : gVal !== undefined ? "#15803D" : "#94A3B8"}
                strokeWidth={isCur ? 3 : 2}
              />
              <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
                {id}
              </text>
              {gVal !== undefined && (
                <text x={pt.x} y={pt.y + 36} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803D">
                  g={gVal}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 2.4: Depth-Limited, Iterative Deepening (IDS) & Bidirectional Search
// ===========================================================================

export function DepthLimitedIdsBidirectionalSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"dls" | "ids" | "bi">("ids");
  const [limit, setLimit] = useState(3);
  const { time, reset } = useSimClock(playing, speed, 1.15);

  const depth = 4; // 0..4 binary tree (31 nodes), goal at depth 3 or 4
  const activeLimit =
    mode === "dls" ? limit : mode === "ids" ? Math.min(depth, Math.floor(time) % (depth + 1)) : 2;
  const biStep = Math.min(2, Math.floor(time) % 3);

  const treeNodes = useMemo(() => {
    const list: Array<{ id: number; d: number; x: number; y: number; parent: number | null }> = [];
    for (let d = 0; d <= 3; d++) {
      const count = 1 << d;
      for (let i = 0; i < count; i++) {
        const id = (1 << d) - 1 + i;
        const x = 60 + ((i + 0.5) / count) * 640;
        const y = 42 + d * 60;
        list.push({ id, d, x, y, parent: d === 0 ? null : Math.floor((id - 1) / 2) });
      }
    }
    return list;
  }, []);

  const goalId = 12; // depth 3
  const goalPath = [0, 2, 5, 12];
  const dlsFound = limit >= 3;
  const idsCumulative = [1, 3, 7, 15].slice(0, activeLimit + 1).reduce((a, b) => a + b, 0);
  const biNodes = biStep === 0 ? 2 : biStep === 1 ? 6 : 10;
  const uniNodes = 15;

  return (
    <AISimulationCard
      code="2.4"
      title="Depth-Limited, Iterative Deepening & Bidirectional Search"
      subtitle="Switch between fixed cutoff DLS, repeated linear-memory IDS, and meeting-in-the-middle Bidirectional search."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Forward frontier / visited", color: "#1B3B8C" },
        { label: "Backward frontier (Bidirectional)", color: "#15803D" },
        { label: "Pruned by cutoff", color: "#DC2626" },
        { label: "Goal node", color: "#B45309" },
      ]}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "dls"} onClick={() => { setMode("dls"); reset(); }}>DLS (Fixed Cutoff)</SimModeButton>
            <SimModeButton active={mode === "ids"} onClick={() => { setMode("ids"); reset(); }}>IDS (Iterative)</SimModeButton>
            <SimModeButton active={mode === "bi"} onClick={() => { setMode("bi"); reset(); }}>Bidirectional</SimModeButton>
          </div>
          {mode === "dls" && (
            <div className="w-full sm:w-56">
              <SimSlider label="Depth Cutoff l" value={limit} min={0} max={3} step={1} unit="plies" onChange={setLimit} />
            </div>
          )}
        </div>
      }
      formulaReadout={
        mode === "bi"
          ? `Bidirectional: 2 * b^(d/2)  <<  b^d  (${biNodes} vs ${uniNodes} nodes)`
          : `Space: O(b*d)  |  Cutoff l = ${activeLimit}  |  Goal Depth = 3`
      }
      metrics={[
        { label: "Search Mode", value: mode.toUpperCase(), tone: "cobalt" },
        {
          label: mode === "bi" ? "Meet Depth" : "Depth Cutoff",
          value: mode === "bi" ? `Step ${biStep}/2` : `l = ${activeLimit}`,
          tone: "amber",
        },
        {
          label: "Nodes Expanded",
          value: mode === "dls" ? `${(1 << (Math.min(limit, 3) + 1)) - 1}` : mode === "ids" ? `${idsCumulative} cum.` : `${biNodes}`,
          tone: mode === "bi" ? "green" : "slate",
        },
        {
          label: "Outcome",
          value: mode === "dls" ? (dlsFound ? "Found" : "Cutoff!") : mode === "ids" ? (activeLimit >= 3 ? "Found" : "Deepening") : biStep >= 2 ? "Frontiers Met" : "Expanding",
          tone: mode === "dls" && !dlsFound ? "red" : "green",
        },
      ]}
      explanation={`DLS misses goals deeper than its fixed cutoff l. IDS fixes that by incrementing l = 0, 1, 2, ... while keeping DFS linear memory O(bd). Bidirectional search expands from both start and goal simultaneously, reducing O(b^d) work to O(2 b^(d/2)).`}
    >
      <svg viewBox="0 0 760 264" className="block h-auto w-full bg-[#FFFFFF]">
        {treeNodes.map((n) => {
          if (n.parent === null) return null;
          const p = treeNodes[n.parent];
          if (!p) return null;
          return (
            <line key={`e-${n.id}`} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke="#CBD5E1" strokeWidth="1.6" />
          );
        })}

        {mode !== "bi" && activeLimit < 3 && (
          <g>
            <line x1="40" y1={42 + activeLimit * 60 + 28} x2="720" y2={42 + activeLimit * 60 + 28} stroke="#DC2626" strokeWidth="2" strokeDasharray="6 4" />
            <text x="716" y={42 + activeLimit * 60 + 22} textAnchor="end" fontSize="10" fontWeight="700" fill="#DC2626">
              Cutoff l = {activeLimit}
            </text>
          </g>
        )}

        {treeNodes.map((n) => {
          const isGoal = n.id === goalId;
          const fwdHit = mode === "bi" ? n.d <= biStep && n.id !== goalId : n.d <= activeLimit;
          const bwdHit = mode === "bi" && (n.id === goalId || (biStep >= 1 && n.id === 5) || (biStep >= 2 && n.id === 2));
          const met = mode === "bi" && fwdHit && bwdHit;
          const fill = met
            ? "#15803D"
            : isGoal
              ? "#FFFBEB"
              : bwdHit
                ? "#F0FDF4"
                : fwdHit
                  ? "#EFF4FC"
                  : "#FFFFFF";
          const stroke = met
            ? "#15803D"
            : isGoal
              ? "#B45309"
              : bwdHit
                ? "#15803D"
                : fwdHit
                  ? "#1B3B8C"
                  : "#CBD5E1";
          const isSolEdge = mode === "bi" && biStep === 2 && goalPath.includes(n.id);
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="15" fill={fill} stroke={stroke} strokeWidth={isGoal || isSolEdge ? 2.6 : 1.6} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={met ? "#FFFFFF" : "#0F172A"}>
                {n.id === 0 ? "S" : isGoal ? "G" : n.id}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 3.1: Heuristic Grid Visualizer (Manhattan / Euclidean / Chebyshev)
// ===========================================================================

const HEURISTIC_ROWS = 5;
const HEURISTIC_COLS = 8;
const HEURISTIC_START: Cell = { r: 2, c: 1 };
const HEURISTIC_GOAL: Cell = { r: 2, c: 6 };

export function HeuristicGridSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [metric, setMetric] = useState<"manhattan" | "euclidean" | "chebyshev">("manhattan");
  const [walls, setWalls] = useState<Set<string>>(() => new Set(["1,4", "2,4", "3,4", "3,3"]));
  const { time, reset } = useSimClock(playing, speed, 1.2);

  const rows = HEURISTIC_ROWS;
  const cols = HEURISTIC_COLS;
  const goal = HEURISTIC_GOAL;
  const start = HEURISTIC_START;

  const activeMetric = playing
    ? (["manhattan", "euclidean", "chebyshev"] as const)[Math.floor(time / 2) % 3]
    : metric;

  const hVal = (r: number, c: number) => {
    const dx = Math.abs(r - goal.r);
    const dy = Math.abs(c - goal.c);
    if (activeMetric === "manhattan") return dx + dy;
    if (activeMetric === "euclidean") return Math.hypot(dx, dy);
    return Math.max(dx, dy);
  };

  const trueDistMap = useMemo(
    () => computeDistanceMap(HEURISTIC_ROWS, HEURISTIC_COLS, HEURISTIC_GOAL, walls),
    [walls]
  );
  const hStart = hVal(start.r, start.c);
  const trueStart = trueDistMap.get(cellKey(start.r, start.c)) ?? Infinity;

  const toggleWall = (r: number, c: number) => {
    if ((r === start.r && c === start.c) || (r === goal.r && c === goal.c)) return;
    setWalls((prev) => {
      const next = new Set(prev);
      const k = cellKey(r, c);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const sz = 52;
  return (
    <AISimulationCard
      code="3.1"
      title="Heuristic Grid Visualizer"
      subtitle="Click any grid cell to place or clear obstacles, then compare Manhattan, Euclidean, and Chebyshev distance heatmaps."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        reset();
        setMetric("manhattan");
        setWalls(new Set(["1,4", "2,4", "3,4", "3,3"]));
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Lower h(n) (near goal)", color: "#EFF4FC" },
        { label: "Higher h(n) (far)", color: "#1B3B8C" },
        { label: "Obstacle (click to toggle)", color: "#0F172A" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(["manhattan", "euclidean", "chebyshev"] as const).map((m) => (
            <SimModeButton
              key={m}
              active={activeMetric === m}
              onClick={() => {
                setPlaying(false);
                setMetric(m);
              }}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)} Distance
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={
        activeMetric === "manhattan"
          ? "h_M = |dx| + |dy|  (4-way admissible)"
          : activeMetric === "euclidean"
            ? "h_E = sqrt(dx^2 + dy^2)  (straight-line)"
            : "h_C = max(|dx|, |dy|)  (8-way admissible)"
      }
      metrics={[
        { label: "Active Metric", value: activeMetric, tone: "cobalt" },
        { label: "h(Start)", value: hStart.toFixed(2), tone: "slate" },
        { label: "True h*(Start)", value: Number.isFinite(trueStart) ? `${trueStart}` : "Blocked", tone: Number.isFinite(trueStart) ? "green" : "red" },
        {
          label: "Admissible (4-way)",
          value: Number.isFinite(trueStart) && hStart <= trueStart ? "YES (h <= h*)" : "Check Path",
          tone: Number.isFinite(trueStart) && hStart <= trueStart ? "green" : "amber",
        },
      ]}
      explanation={`On a 4-way grid without diagonal moves, Manhattan distance is exact when unobstructed and always satisfies h(n) <= h*(n) around walls (admissible). Euclidean and Chebyshev are lower still—still admissible, yet less informed because they relax movement constraints further.`}
    >
      <svg viewBox="0 0 760 286" className="block h-auto w-full bg-[#FFFFFF]">
        <g transform="translate(172, 13)">
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const k = cellKey(r, c);
              const isWall = walls.has(k);
              const isS = r === start.r && c === start.c;
              const isG = r === goal.r && c === goal.c;
              const hv = hVal(r, c);
              const shade = Math.min(1, hv / 9);
              const fill = isWall
                ? "#0F172A"
                : isG
                  ? "#15803D"
                  : isS
                    ? "#B45309"
                    : `rgba(27, 59, 140, ${(0.08 + shade * 0.65).toFixed(2)})`;
              return (
                <g
                  key={k}
                  transform={`translate(${c * sz}, ${r * sz})`}
                  onClick={() => toggleWall(r, c)}
                  style={{ cursor: isS || isG ? "default" : "pointer" }}
                >
                  <rect x="1" y="1" width={sz - 2} height={sz - 2} rx="5" fill={fill} stroke="#FFFFFF" strokeWidth="1.5" />
                  {!isWall && (
                    <text
                      x={sz / 2}
                      y={sz / 2 + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={isS || isG || shade > 0.55 ? "#FFFFFF" : "#0F172A"}
                    >
                      {isS ? "S" : isG ? "G" : activeMetric === "euclidean" ? hv.toFixed(1) : hv}
                    </text>
                  )}
                </g>
              );
            })
          )}
        </g>
        <text x="380" y="280" textAnchor="middle" fontSize="10" fill="#64748B">
          Click cells to toggle walls. True 4-way distance h*(S) recalculates live.
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 3.2: Greedy Best-First vs. A* Search
// ===========================================================================

const GREEDY_ROWS = 5;
const GREEDY_COLS = 7;
const GREEDY_START: Cell = { r: 2, c: 1 };
const GREEDY_GOAL: Cell = { r: 2, c: 6 };

export function GreedyVsAStarSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [walls, setWalls] = useState<Set<string>>(() => new Set(["1,2", "1,3", "1,4", "2,4", "3,4", "3,3", "3,2"]));
  const { time, reset } = useSimClock(playing, speed, 2.2);

  const rows = GREEDY_ROWS;
  const cols = GREEDY_COLS;
  const start = GREEDY_START;
  const goal = GREEDY_GOAL;

  const { greedy, astar, optimalLen } = useMemo(() => {
    const g = runInformedGrid(GREEDY_ROWS, GREEDY_COLS, GREEDY_START, GREEDY_GOAL, walls, "greedy");
    const a = runInformedGrid(GREEDY_ROWS, GREEDY_COLS, GREEDY_START, GREEDY_GOAL, walls, "astar", 1);
    return { greedy: g, astar: a, optimalLen: a.cost };
  }, [walls]);

  const maxStep = Math.max(greedy.order.length, astar.order.length);
  const step = Math.min(maxStep, Math.floor(time));
  const gSeen = new Set(greedy.order.slice(0, step));
  const aSeen = new Set(astar.order.slice(0, step));

  const toggleWall = (r: number, c: number) => {
    if ((r === start.r && c === start.c) || (r === goal.r && c === goal.c)) return;
    setWalls((prev) => {
      const next = new Set(prev);
      const k = cellKey(r, c);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
    reset();
  };

  const renderBoard = (
    ox: number,
    label: string,
    seen: Set<string>,
    path: string[],
    done: boolean,
    color: string
  ) => {
    const sz = 44;
    const pSet = new Set(done ? path : []);
    return (
      <g transform={`translate(${ox}, 18)`}>
        <text x={(cols * sz) / 2} y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill={color}>
          {label}
        </text>
        <g transform="translate(0, 26)">
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const k = cellKey(r, c);
              const isWall = walls.has(k);
              const isS = r === start.r && c === start.c;
              const isG = r === goal.r && c === goal.c;
              const fill = isWall
                ? "#0F172A"
                : isS
                  ? "#15803D"
                  : isG
                    ? "#B45309"
                    : pSet.has(k)
                      ? color
                      : seen.has(k)
                        ? "#DBEAFE"
                        : "#FFFFFF";
              return (
                <rect
                  key={k}
                  x={c * sz + 1}
                  y={r * sz + 1}
                  width={sz - 2}
                  height={sz - 2}
                  rx="4"
                  fill={fill}
                  stroke="#CBD5E1"
                  onClick={() => toggleWall(r, c)}
                  style={{ cursor: isS || isG ? "default" : "pointer" }}
                />
              );
            })
          )}
        </g>
        <text x={(cols * sz) / 2} y="264" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          {done ? `Cost: ${path.length - 1} | Expanded: ${seen.size}` : `Expanding: ${seen.size}`}
        </text>
      </g>
    );
  };

  return (
    <AISimulationCard
      code="3.2"
      title="Greedy Best-First vs. A* Search"
      subtitle="Watch Greedy chase h(n) straight into the U-shaped obstacle pocket while A* combines g(n) + h(n) to guarantee optimality."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setWalls(new Set(["1,2", "1,3", "1,4", "2,4", "3,4", "3,3", "3,2"]));
        reset();
      }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Start", color: "#15803D" },
        { label: "Goal", color: "#B45309" },
        { label: "Greedy path", color: "#DC2626" },
        { label: "A* optimal path", color: "#1B3B8C" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={walls.size === 7} onClick={() => { setWalls(new Set(["1,2", "1,3", "1,4", "2,4", "3,4", "3,3", "3,2"])); reset(); }}>
            U-Trap Preset
          </SimModeButton>
          <SimModeButton active={walls.size === 3} onClick={() => { setWalls(new Set(["1,4", "2,4", "3,4"])); reset(); }}>
            Vertical Wall
          </SimModeButton>
        </div>
      }
      formulaReadout={`Greedy: f = h(n)  |  A*: f = g(n) + h(n)  |  Optimal Cost = ${Number.isFinite(optimalLen) ? optimalLen : "INF"}`}
      metrics={[
        { label: "Greedy Path", value: Number.isFinite(greedy.cost) ? `${greedy.cost}` : "Blocked", tone: greedy.cost > optimalLen ? "red" : "amber" },
        { label: "A* Path Cost", value: Number.isFinite(astar.cost) ? `${astar.cost}` : "Blocked", tone: "green" },
        { label: "Greedy Expanded", value: `${greedy.order.length}`, tone: "amber" },
        { label: "A* Expanded", value: `${astar.order.length}`, tone: "cobalt" },
      ]}
      explanation={`Greedy Best-First ignores path cost g(n) completely, so it charges straight toward the goal until trapped inside a concave U-wall. A* adds g(n) back into f(n) = g(n) + h(n), naturally diverting around barriers with an admissible heuristic to return the shortest path.`}
    >
      <svg viewBox="0 0 760 296" className="block h-auto w-full bg-[#FFFFFF]">
        {renderBoard(44, "Greedy Best-First  f(n) = h(n)", gSeen, greedy.path, step >= greedy.order.length, "#DC2626")}
        {renderBoard(408, "A* Search  f(n) = g(n) + h(n)", aSeen, astar.path, step >= astar.order.length, "#1B3B8C")}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 3.3: Admissibility & Consistency Checker (Weighted A*)
// ===========================================================================

const WEIGHTED_ASTAR_NODES: Record<string, { x: number; y: number; h: number }> = {
  S: { x: 88, y: 120, h: 6 },
  A: { x: 266, y: 54, h: 5 },
  B: { x: 266, y: 186, h: 1 }, // deceptively low h near expensive tail
  C: { x: 472, y: 54, h: 2 },
  D: { x: 472, y: 186, h: 1 },
  G: { x: 668, y: 120, h: 0 },
};

const WEIGHTED_ASTAR_EDGES: Array<[string, string, number]> = [
  ["S", "A", 2],
  ["A", "C", 2],
  ["C", "G", 2], // optimal: cost 6
  ["S", "B", 3],
  ["B", "D", 4],
  ["D", "G", 4], // suboptimal: cost 11
];

export function AdmissibilityWeightSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [weight, setWeight] = useState(1.0);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const w = playing ? Number(((time * 0.4) % 3).toFixed(1)) : weight;

  // Weighted graph where w > 1.3 causes direct heuristic-tempted suboptimal route
  const graphNodes = WEIGHTED_ASTAR_NODES;
  const edges = WEIGHTED_ASTAR_EDGES;

  const { path, cost, expanded } = useMemo(() => {
    const adj = new Map<string, Array<{ to: string; c: number }>>();
    for (const [u, v, c] of WEIGHTED_ASTAR_EDGES) {
      const l = adj.get(u) ?? [];
      l.push({ to: v, c });
      adj.set(u, l);
    }
    const open = [{ id: "S", g: 0, f: w * 6, path: ["S"] }];
    const closed = new Set<string>();
    const exp: string[] = [];
    while (open.length > 0) {
      open.sort((a, b) => a.f - b.f || a.g - b.g);
      const cur = open.shift();
      if (!cur || closed.has(cur.id)) continue;
      closed.add(cur.id);
      exp.push(cur.id);
      if (cur.id === "G") return { path: cur.path, cost: cur.g, expanded: exp };
      for (const e of adj.get(cur.id) ?? []) {
        if (closed.has(e.to)) continue;
        const ng = cur.g + e.c;
        const h = WEIGHTED_ASTAR_NODES[e.to]?.h ?? 0;
        open.push({ id: e.to, g: ng, f: ng + w * h, path: [...cur.path, e.to] });
      }
    }
    return { path: ["S"], cost: Infinity, expanded: exp };
  }, [w]);

  const optimalCost = 6;
  const isOptimal = cost === optimalCost;

  return (
    <AISimulationCard
      code="3.3"
      title="Admissibility & Consistency Checker (Weighted A*)"
      subtitle="Scale heuristic weight w in f(n) = g(n) + w * h(n) to observe the exact boundary where overestimation breaks optimality."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setPlaying(false); reset(); setWeight(1.0); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Returned path (optimal)", color: "#15803D" },
        { label: "Returned path (suboptimal)", color: "#DC2626" },
        { label: "Expanded nodes", color: "#1B3B8C" },
      ]}
      controls={
        <SimSlider
          label="Heuristic Weight w"
          value={w}
          min={0}
          max={3}
          step={0.1}
          unit="x"
          onChange={(v) => { setPlaying(false); setWeight(v); }}
        />
      }
      formulaReadout={`f(n) = g(n) + ${w.toFixed(1)} * h(n)  |  Bound: C <= ${Math.max(1, w).toFixed(1)} * C*`}
      metrics={[
        { label: "Path Cost", value: `${cost} (C* = ${optimalCost})`, tone: isOptimal ? "green" : "red" },
        { label: "Suboptimality", value: `${(cost / optimalCost).toFixed(2)}x`, tone: isOptimal ? "green" : "amber" },
        { label: "Nodes Expanded", value: `${expanded.length}`, tone: "cobalt" },
        { label: "Admissible?", value: w <= 1 ? "YES (w <= 1)" : "NO (Inadmissible)", tone: w <= 1 ? "green" : "red" },
      ]}
      explanation={`When w <= 1, weighted h(n) never overestimates true remaining cost, guaranteeing optimal path C* = 6. Raising w above 1 trades optimality for speed: node B's small heuristic lures Weighted A* down the expensive lower branch S -> B -> D -> G (cost 11), bounded by w * C*.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {edges.map(([u, v, c]) => {
          const nu = graphNodes[u];
          const nv = graphNodes[v];
          if (!nu || !nv) return null;
          const onPath = path.includes(u) && path.includes(v) && path.indexOf(v) === path.indexOf(u) + 1;
          return (
            <g key={`${u}-${v}`}>
              <line
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke={onPath ? (isOptimal ? "#15803D" : "#DC2626") : "#CBD5E1"}
                strokeWidth={onPath ? 4 : 2}
              />
              <rect x={(nu.x + nv.x) / 2 - 14} y={(nu.y + nv.y) / 2 - 11} width="28" height="20" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
              <text x={(nu.x + nv.x) / 2} y={(nu.y + nv.y) / 2 + 3} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                {c}
              </text>
            </g>
          );
        })}
        {Object.entries(graphNodes).map(([id, n]) => {
          const hit = expanded.includes(id);
          const inP = path.includes(id);
          return (
            <g key={id}>
              <circle
                cx={n.x}
                cy={n.y}
                r="22"
                fill={inP ? (isOptimal ? "#F0FDF4" : "#FEF2F2") : hit ? "#EFF4FC" : "#FFFFFF"}
                stroke={inP ? (isOptimal ? "#15803D" : "#DC2626") : hit ? "#1B3B8C" : "#94A3B8"}
                strokeWidth={inP ? 3 : 1.8}
              />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">{id}</text>
              <text x={n.x} y={n.y + 36} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
                w*h={(w * n.h).toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 3.4: IDA* & Memory-Bounded Search
// ===========================================================================

export function IdaStarContourSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [manualIter, setManualIter] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const thresholds = [4, 6, 8, 10];
  const iterIdx = playing ? Math.floor(time) % thresholds.length : manualIter;
  const bound = thresholds[iterIdx] ?? 4;

  const gridF = [
    [4, 5, 6, 7, 8, 9, 10],
    [5, 6, 7, 8, 9, 10, 11],
    [6, 7, 8, 8, 9, 10, 10],
    [7, 8, 9, 10, 11, 11, 12],
  ];
  let insideCount = 0;
  let nextPruned = Infinity;
  for (const row of gridF) {
    for (const v of row) {
      if (v <= bound) insideCount += 1;
      else if (v < nextPruned) nextPruned = v;
    }
  }
  const sz = 62;

  return (
    <AISimulationCard
      code="3.4"
      title="IDA* & Memory-Bounded f-Cost Contours"
      subtitle="Step through iterative f-cost contour thresholds to see how IDA* stays optimal using only a tiny DFS call stack."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { reset(); setManualIter(0); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Inside contour (f <= bound)", color: "#DBEAFE" },
        { label: "Pruned frontier (sets next bound)", color: "#FEF2F2" },
        { label: "Goal reached", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {thresholds.map((t, i) => (
            <SimModeButton
              key={t}
              active={iterIdx === i}
              onClick={() => { setPlaying(false); setManualIter(i); }}
            >
              Contour f &lt;= {t}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Next bound = min{ f(n) | f(n) > ${bound} } = ${Number.isFinite(nextPruned) ? nextPruned : "Done"}  |  Mem: O(b*d)`}
      metrics={[
        { label: "Current Threshold", value: `f <= ${bound}`, tone: "cobalt" },
        { label: "Active Cells", value: `${insideCount} / 28`, tone: "slate" },
        { label: "Next Min Pruned", value: Number.isFinite(nextPruned) ? `${nextPruned}` : "Goal Hit", tone: bound >= 10 ? "green" : "amber" },
        { label: "IDA* Stack Mem", value: `${Math.min(7, bound - 2)} slots`, tone: "green" },
      ]}
      explanation={`Standard A* stores every generated frontier node in memory, exhausting RAM on large puzzles. IDA* replaces the priority queue with repeated depth-first sweeps capped by f(n) <= bound, bumping the bound to the smallest pruned f-value until the goal appears inside the contour.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        <g transform="translate(163, 18)">
          {gridF.map((row, r) =>
            row.map((fv, c) => {
              const inside = fv <= bound;
              const isBoundary = fv === nextPruned;
              const isGoal = r === 2 && c === 6;
              const isStart = r === 0 && c === 0;
              const fill = isGoal && inside
                ? "#15803D"
                : isStart
                  ? "#1B3B8C"
                  : inside
                    ? "#DBEAFE"
                    : isBoundary
                      ? "#FEF2F2"
                      : "#FAF9F6";
              const stroke = isBoundary ? "#DC2626" : inside ? "#1B3B8C" : "#CBD5E1";
              return (
                <g key={`${r}-${c}`} transform={`translate(${c * sz}, ${r * 52})`}>
                  <rect x="2" y="2" width={sz - 4} height="48" rx="6" fill={fill} stroke={stroke} strokeWidth={isBoundary || inside ? 2 : 1} />
                  <text x={sz / 2} y="23" textAnchor="middle" fontSize="11" fontWeight="700" fill={isStart || (isGoal && inside) ? "#FFFFFF" : "#0F172A"}>
                    {isStart ? "S" : isGoal ? "G" : `f=${fv}`}
                  </text>
                  <text x={sz / 2} y="38" textAnchor="middle" fontSize="8.8" fill={isStart || (isGoal && inside) ? "#DBEAFE" : "#475569"}>
                    {inside ? "in" : isBoundary ? "next" : "cut"}
                  </text>
                </g>
              );
            })
          )}
        </g>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 4.1: Classical Planning State-Transition Graph (Blocks World STRIPS)
// ===========================================================================

interface StripsStep {
  action: string;
  pre: string[];
  add: string[];
  del: string[];
  state: string[];
  stacks: string[][];
}

const BLOCKS_PLAN: StripsStep[] = [
  {
    action: "Initial State",
    pre: [],
    add: [],
    del: [],
    state: ["On(C,A)", "OnTable(A)", "OnTable(B)", "Clear(C)", "Clear(B)", "HandEmpty"],
    stacks: [["A", "C"], ["B"]],
  },
  {
    action: "Unstack(C, A)",
    pre: ["On(C,A)", "Clear(C)", "HandEmpty"],
    add: ["Holding(C)", "Clear(A)"],
    del: ["On(C,A)", "Clear(C)", "HandEmpty"],
    state: ["OnTable(A)", "OnTable(B)", "Clear(A)", "Clear(B)", "Holding(C)"],
    stacks: [["A"], ["B"]],
  },
  {
    action: "PutDown(C)",
    pre: ["Holding(C)"],
    add: ["OnTable(C)", "Clear(C)", "HandEmpty"],
    del: ["Holding(C)"],
    state: ["OnTable(A)", "OnTable(B)", "OnTable(C)", "Clear(A)", "Clear(B)", "Clear(C)", "HandEmpty"],
    stacks: [["A"], ["B"], ["C"]],
  },
  {
    action: "PickUp(B)",
    pre: ["OnTable(B)", "Clear(B)", "HandEmpty"],
    add: ["Holding(B)"],
    del: ["OnTable(B)", "Clear(B)", "HandEmpty"],
    state: ["OnTable(A)", "OnTable(C)", "Clear(A)", "Clear(C)", "Holding(B)"],
    stacks: [["A"], ["C"]],
  },
  {
    action: "Stack(B, C)",
    pre: ["Holding(B)", "Clear(C)"],
    add: ["On(B,C)", "Clear(B)", "HandEmpty"],
    del: ["Holding(B)", "Clear(C)"],
    state: ["OnTable(A)", "OnTable(C)", "On(B,C)", "Clear(A)", "Clear(B)", "HandEmpty"],
    stacks: [["A"], ["C", "B"]],
  },
  {
    action: "PickUp(A) -> Stack(A, B)",
    pre: ["OnTable(A)", "Clear(A)", "Clear(B)", "HandEmpty"],
    add: ["On(A,B)", "Clear(A)", "HandEmpty"],
    del: ["OnTable(A)", "Clear(B)"],
    state: ["OnTable(C)", "On(B,C)", "On(A,B)", "Clear(A)", "HandEmpty"],
    stacks: [["C", "B", "A"]],
  },
];

export function StripsBlocksPlanningSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [manualIdx, setManualIdx] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const idx = playing ? Math.floor(time) % BLOCKS_PLAN.length : manualIdx;
  const step = BLOCKS_PLAN[idx] ?? BLOCKS_PLAN[0];
  const held = step.state.find((s) => s.startsWith("Holding("))?.slice(8, 9) ?? null;

  return (
    <AISimulationCard
      code="4.1"
      title="Classical Planning State-Transition Graph (STRIPS)"
      subtitle="Step through Blocks World operators to inspect preconditions, add-lists (+), delete-lists (-), and symbolic state updates."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { reset(); setManualIdx(0); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Add-list predicate (+)", color: "#15803D" },
        { label: "Delete-list predicate (-)", color: "#DC2626" },
        { label: "Holding block", color: "#B45309" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {BLOCKS_PLAN.map((s, i) => (
            <SimModeButton
              key={s.action}
              active={idx === i}
              onClick={() => { setPlaying(false); setManualIdx(i); }}
            >
              {i}: {s.action.split(" ")[0]}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`s' = (s \\ Del(a)) U Add(a)  |  Operator: ${step.action}`}
      metrics={[
        { label: "Plan Step", value: `${idx} / ${BLOCKS_PLAN.length - 1}`, tone: "cobalt" },
        { label: "Active Fluents", value: `${step.state.length} true`, tone: "slate" },
        { label: "Added (+)", value: `${step.add.length}`, tone: "green" },
        { label: "Deleted (-)", value: `${step.del.length}`, tone: "red" },
      ]}
      explanation={`STRIPS action schemas replace brittle whole-world tables with compact symbolic deltas: an action fires only when its Preconditions hold, removing fluents in Del(a) and asserting new facts in Add(a) until goal On(A,B) & On(B,C) becomes true.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Table visual */}
        <rect x="28" y="198" width="290" height="14" rx="4" fill="#0F172A" />
        <text x="173" y="232" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">Goal Tower: A on B on C</text>

        {held && (
          <g>
            <line x1="173" y1="22" x2="173" y2="56" stroke="#B45309" strokeWidth="3" />
            <rect x="148" y="56" width="50" height="36" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.2" />
            <text x="173" y="79" textAnchor="middle" fontSize="15" fontWeight="700" fill="#B45309">{held}</text>
            <text x="208" y="78" fontSize="9.5" fontWeight="600" fill="#B45309">Holding({held})</text>
          </g>
        )}

        {step.stacks.map((col, cIdx) =>
          col.map((blk, level) => {
            const x = 58 + cIdx * 84;
            const y = 160 - level * 40;
            const blkColor = blk === "A" ? "#1B3B8C" : blk === "B" ? "#15803D" : "#475569";
            return (
              <g key={`${cIdx}-${blk}`}>
                <rect x={x} y={y} width="52" height="36" rx="6" fill={blkColor} />
                <text x={x + 26} y={y + 23} textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">{blk}</text>
              </g>
            );
          })
        )}

        {/* STRIPS Panel */}
        <rect x="348" y="20" width="382" height="206" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="366" y="42" fontSize="11.5" fontWeight="700" fill="#0F172A">Action Schema: {step.action}</text>
        <text x="366" y="68" fontSize="10" fontWeight="700" fill="#1B3B8C">PRE: {step.pre.length ? step.pre.join(", ") : "(initial world)"}</text>
        <text x="366" y="92" fontSize="10" fontWeight="700" fill="#15803D">ADD (+): {step.add.length ? step.add.join(", ") : "none"}</text>
        <text x="366" y="116" fontSize="10" fontWeight="700" fill="#DC2626">DEL (-): {step.del.length ? step.del.join(", ") : "none"}</text>
        <line x1="366" y1="132" x2="712" y2="132" stroke="#E2E8F0" />
        <text x="366" y="152" fontSize="10" fontWeight="700" fill="#475569">Current State Facts ({step.state.length}):</text>
        <text x="366" y="172" fontSize="9.5" fill="#0F172A">{step.state.slice(0, 4).join("  |  ")}</text>
        <text x="366" y="190" fontSize="9.5" fill="#0F172A">{step.state.slice(4).join("  |  ")}</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 4.2: Forward vs. Backward (Regression) Planning Search
// ===========================================================================

export function ForwardBackwardPlanningSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [distractors, setDistractors] = useState(8);
  const { time, reset } = useSimClock(playing, speed, 1.2);

  // Relevant goal: Cargo C1 at Airport A2 using Plane P1
  const fwdBranching = 2 + distractors * 3;
  const bwdBranching = 2; // only actions achieving At(C1, A2) / In(C1, P1)
  const depth = 3;
  const fwdSpace = Math.pow(fwdBranching, depth);
  const bwdSpace = Math.pow(bwdBranching, depth);
  const ratio = Math.round(fwdSpace / bwdSpace);
  const wave = Math.sin(time * 2.2) * 0.5 + 0.5;

  return (
    <AISimulationCard
      code="4.2"
      title="Forward vs. Backward (Regression) Planning Search"
      subtitle="Add irrelevant cargo crates and airports to watch forward branching explode while goal regression stays focused."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Forward irrelevant fan-out", color: "#DC2626" },
        { label: "Backward relevant subgoals", color: "#15803D" },
      ]}
      controls={
        <SimSlider
          label="Irrelevant Distractor Objects (Cargo / Airports)"
          value={distractors}
          min={1}
          max={12}
          step={1}
          unit="objs"
          onChange={setDistractors}
        />
      }
      formulaReadout={`b_fwd = ${fwdBranching}  vs  b_bwd = ${bwdBranching}  |  Depth-3 Ratio: ${ratio.toLocaleString()}x fewer states`}
      metrics={[
        { label: "Forward Branching", value: `b = ${fwdBranching}`, tone: "red" },
        { label: "Backward Branching", value: `b = ${bwdBranching}`, tone: "green" },
        { label: "Fwd Tree (d=3)", value: fwdSpace.toLocaleString(), tone: "amber" },
        { label: "Regression Gain", value: `${ratio.toLocaleString()}x smaller`, tone: "cobalt" },
      ]}
      explanation={`Forward progression blindly enumerates every applicable action (loading unrelated boxes, flying empty planes). Backward regression starts from the goal At(C1, Airport) and considers only relevant actions whose Add-list achieves an unsatisfied goal fluent, ignoring distractors altogether.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Forward Panel */}
        <rect x="24" y="20" width="346" height="210" rx="8" fill="#FEF2F2" stroke="#FECACA" />
        <text x="197" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#DC2626">
          Forward Progression (b = {fwdBranching})
        </text>
        {Array.from({ length: Math.min(18, fwdBranching) }, (_, i) => {
          const tx = 44 + (i / Math.max(1, Math.min(18, fwdBranching) - 1)) * 306;
          return (
            <line
              key={i}
              x1="197"
              y1="72"
              x2={tx}
              y2={176}
              stroke="#DC2626"
              strokeWidth={i === 3 ? 2.4 : 1.1}
              opacity={i === 3 ? 1 : 0.35 + wave * 0.2}
            />
          );
        })}
        <circle cx="197" cy="72" r="18" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
        <text x="197" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Init</text>
        <text x="197" y="208" textAnchor="middle" fontSize="10" fontWeight="600" fill="#991B1B">
          {fwdSpace.toLocaleString()} states at depth 3
        </text>

        {/* Backward Panel */}
        <rect x="390" y="20" width="346" height="210" rx="8" fill="#F0FDF4" stroke="#BBF7D0" />
        <text x="563" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">
          Backward Regression (b = {bwdBranching})
        </text>
        {[
          { x1: 563, y1: 72, x2: 492, y2: 126, label: "Unload(C1)" },
          { x1: 563, y1: 72, x2: 634, y2: 126, label: "Fly(P1,A2)" },
          { x1: 492, y1: 126, x2: 528, y2: 176, label: "Load(C1)" },
          { x1: 634, y1: 126, x2: 598, y2: 176, label: "At(P1,A1)" },
        ].map((e) => (
          <g key={e.label}>
            <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#15803D" strokeWidth="2.4" />
            <circle cx={e.x2} cy={e.y2} r="14" fill="#FFFFFF" stroke="#15803D" strokeWidth="1.8" />
          </g>
        ))}
        <circle cx="563" cy="72" r="18" fill="#15803D" />
        <text x="563" y="76" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">Goal</text>
        <text x="563" y="208" textAnchor="middle" fontSize="10" fontWeight="600" fill="#15803D">
          Only {bwdSpace} states at depth 3
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 4.3: Planning Graph (GraphPlan) Level Builder
// ===========================================================================

export function GraphPlanBuilderSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [showMutex, setShowMutex] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const level = Math.min(2, Math.floor(time) % 3); // 0: S0, 1: S0-A0-S1, 2: S0-A0-S1-A1-S2

  return (
    <AISimulationCard
      code="4.3"
      title="Planning Graph (GraphPlan) Level Builder"
      subtitle="Expand alternating proposition (S) and action (A) layers with mutex conflict links to extract level-cost heuristics."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "State proposition (S_i)", color: "#1B3B8C" },
        { label: "Action operator (A_i)", color: "#15803D" },
        { label: "Mutex link (cannot co-occur)", color: "#DC2626", dashed: true },
      ]}
      controls={
        <SimModeButton active={showMutex} onClick={() => setShowMutex((m) => !m)}>
          {showMutex ? "Mutex Edges: VISIBLE" : "Mutex Edges: HIDDEN"}
        </SimModeButton>
      }
      formulaReadout={`h_level(goal) = ${level === 2 ? "2" : "..."}  |  Expanded through S${level}`}
      metrics={[
        { label: "Built Level", value: `S${level}`, tone: "cobalt" },
        { label: "Goal Ready?", value: level >= 2 ? "Yes (non-mutex)" : "Not yet", tone: level >= 2 ? "green" : "amber" },
        { label: "Mutex Links", value: showMutex ? (level === 0 ? "0" : level === 1 ? "2" : "4") : "Hidden", tone: "red" },
        { label: "No-op Links", value: "Persistence active", tone: "slate" },
      ]}
      explanation={`A Planning Graph builds relaxed reachability layers in polynomial time. Mutex links mark actions that destroy each other's effects or preconditions (like Eat(Cake) vs NoOp(Have(Cake))), giving a tight admissible level-cost heuristic before backward extraction runs.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Headers */}
        <text x="80" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">S0</text>
        {level >= 1 && <text x="230" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">A0</text>}
        {level >= 1 && <text x="380" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">S1</text>}
        {level >= 2 && <text x="530" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">A1</text>}
        {level >= 2 && <text x="680" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">S2</text>}

        {/* S0 */}
        <rect x="28" y="64" width="104" height="32" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
        <text x="80" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Have(Cake)</text>

        {/* A0 */}
        {level >= 1 && (
          <g>
            <line x1="132" y1="80" x2="180" y2="66" stroke="#94A3B8" strokeWidth="1.6" />
            <line x1="132" y1="80" x2="180" y2="146" stroke="#94A3B8" strokeWidth="1.6" />
            <rect x="180" y="50" width="100" height="32" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.6" />
            <text x="230" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">NoOp(Have)</text>
            <rect x="180" y="130" width="100" height="32" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.6" />
            <text x="230" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Eat(Cake)</text>
            {showMutex && (
              <line x1="230" y1="82" x2="230" y2="130" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="4 3" />
            )}
          </g>
        )}

        {/* S1 */}
        {level >= 1 && (
          <g>
            <line x1="280" y1="66" x2="328" y2="66" stroke="#94A3B8" strokeWidth="1.6" />
            <line x1="280" y1="146" x2="328" y2="146" stroke="#94A3B8" strokeWidth="1.6" />
            <rect x="328" y="50" width="104" height="32" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
            <text x="380" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Have(Cake)</text>
            <rect x="328" y="130" width="104" height="32" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
            <text x="380" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Eaten(Cake)</text>
            {showMutex && (
              <line x1="380" y1="82" x2="380" y2="130" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="4 3" />
            )}
          </g>
        )}

        {/* A1 & S2 */}
        {level >= 2 && (
          <g>
            <line x1="432" y1="66" x2="480" y2="66" stroke="#94A3B8" strokeWidth="1.6" />
            <line x1="432" y1="146" x2="480" y2="146" stroke="#94A3B8" strokeWidth="1.6" />
            <rect x="480" y="50" width="100" height="32" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.6" />
            <text x="530" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Bake(Cake)</text>
            <rect x="480" y="130" width="100" height="32" rx="4" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.6" />
            <text x="530" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">NoOp(Eaten)</text>
            <line x1="580" y1="66" x2="628" y2="66" stroke="#94A3B8" strokeWidth="1.6" />
            <line x1="580" y1="146" x2="628" y2="146" stroke="#94A3B8" strokeWidth="1.6" />
            <rect x="628" y="50" width="104" height="32" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.2" />
            <text x="680" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Have(Cake)</text>
            <rect x="628" y="130" width="104" height="32" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.2" />
            <text x="680" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Eaten(Cake)</text>
          </g>
        )}

        <text x="380" y="218" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          {level === 2
            ? "Both goal literals appear non-mutex in S2 via Eat(Cake) then Bake(Cake)."
            : "Advancing graph levels until Have(Cake) & Eaten(Cake) coexist safely."}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 4.4: Partial-Order Planning (POP) Causal Links & Threat Resolution
// ===========================================================================

export function PopCausalLinksSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [resolution, setResolution] = useState<"conflict" | "promote" | "demote">("conflict");
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const activeRes = playing
    ? (["conflict", "demote", "promote"] as const)[Math.floor(time / 2) % 3]
    : resolution;

  const drainX = activeRes === "demote" ? 132 : activeRes === "promote" ? 610 : 380;
  const drainY = activeRes === "conflict" ? 174 : 112;
  const isConsistent = activeRes !== "conflict";

  return (
    <AISimulationCard
      code="4.4"
      title="Partial-Order Planning (POP) Causal Links & Threats"
      subtitle="Resolve a threatening action that clobbers Have(Fuel) by applying Demotion (order before) or Promotion (order after)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setPlaying(false); reset(); setResolution("conflict"); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Causal link protecting Have(Fuel)", color: "#15803D" },
        { label: "Threatening clobber edge", color: "#DC2626", dashed: true },
        { label: "Ordering constraint", color: "#1B3B8C" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={activeRes === "conflict"} onClick={() => { setPlaying(false); setResolution("conflict"); }}>
            Unresolved Threat
          </SimModeButton>
          <SimModeButton active={activeRes === "demote"} onClick={() => { setPlaying(false); setResolution("demote"); }}>
            Demotion (Before Buy)
          </SimModeButton>
          <SimModeButton active={activeRes === "promote"} onClick={() => { setPlaying(false); setResolution("promote"); }}>
            Promotion (After Fly)
          </SimModeButton>
        </div>
      }
      formulaReadout={`Causal Link: Buy(Fuel) --Have(Fuel)--> Fly(Home)  |  Drain(Fuel) deletes Have(Fuel)`}
      metrics={[
        { label: "Threat Status", value: isConsistent ? "Resolved" : "Clobbered!", tone: isConsistent ? "green" : "red" },
        { label: "Resolution", value: activeRes === "conflict" ? "None" : activeRes === "demote" ? "Drain < Buy" : "Fly < Drain", tone: "cobalt" },
        { label: "Order Commit", value: "Least-commitment", tone: "slate" },
        { label: "Plan Valid?", value: isConsistent ? "YES" : "NO", tone: isConsistent ? "green" : "red" },
      ]}
      explanation={`Partial-Order Planning leaves independent steps unordered until a causal threat appears. Because Drain(Fuel) deletes Have(Fuel) needed between Buy(Fuel) and Fly(Home), the planner resolves the conflict either by Demotion (Drain < Buy) or Promotion (Fly < Drain).`}
    >
      <svg viewBox="0 0 760 245" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p44-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#15803D" />
          </marker>
          <marker id="ai-p44-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#DC2626" />
          </marker>
          <marker id="ai-p44-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#1B3B8C" />
          </marker>
        </defs>

        {/* Causal Link */}
        <line x1="306" y1="86" x2="448" y2="86" stroke="#15803D" strokeWidth="3" markerEnd="url(#ai-p44-green)" />
        <rect x="330" y="64" width="102" height="18" rx="4" fill="#F0FDF4" stroke="#BBF7D0" />
        <text x="381" y="76" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803D">Have(Fuel)</text>

        {/* Buy & Fly Nodes */}
        <rect x="196" y="62" width="110" height="48" rx="8" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="251" y="90" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Buy(Fuel)</text>

        <rect x="454" y="62" width="110" height="48" rx="8" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="509" y="90" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Fly(Home)</text>

        {/* Threat Edge or Ordering Resolution */}
        {activeRes === "conflict" && (
          <g>
            <line x1="380" y1="174" x2="380" y2="94" stroke="#DC2626" strokeWidth="2.4" strokeDasharray="5 4" markerEnd="url(#ai-p44-red)" />
            <text x="454" y="146" fontSize="9.5" fontWeight="700" fill="#DC2626">clobbers Have(Fuel)</text>
          </g>
        )}
        {activeRes === "demote" && (
          <line x1="156" y1="112" x2="196" y2="92" stroke="#1B3B8C" strokeWidth="2.4" markerEnd="url(#ai-p44-blue)" />
        )}
        {activeRes === "promote" && (
          <line x1="564" y1="92" x2="604" y2="112" stroke="#1B3B8C" strokeWidth="2.4" markerEnd="url(#ai-p44-blue)" />
        )}

        {/* Threatening Node */}
        <rect
          x={drainX - 60}
          y={drainY - 22}
          width="120"
          height="46"
          rx="8"
          fill={isConsistent ? "#FAF9F6" : "#FEF2F2"}
          stroke={isConsistent ? "#1B3B8C" : "#DC2626"}
          strokeWidth="2.2"
        />
        <text x={drainX} y={drainY - 2} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Drain(Fuel)</text>
        <text x={drainX} y={drainY + 13} textAnchor="middle" fontSize="8.8" fill="#DC2626">del: Have(Fuel)</text>

        <text x="380" y="226" textAnchor="middle" fontSize="10" fontWeight="600" fill={isConsistent ? "#15803D" : "#DC2626"}>
          {activeRes === "conflict"
            ? "Invalid linearization exists: Buy(Fuel) -> Drain(Fuel) -> Fly(Home) fails!"
            : activeRes === "demote"
              ? "Ordered Drain(Fuel) BEFORE Buy(Fuel): link Have(Fuel) stays protected."
              : "Ordered Drain(Fuel) AFTER Fly(Home): link Have(Fuel) stays protected."}
        </text>
      </svg>
    </AISimulationCard>
  );
}
