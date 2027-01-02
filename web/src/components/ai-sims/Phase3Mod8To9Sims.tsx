"use client";

import { useMemo, useState } from "react";
import {
  AISimulationCard,
  type AISpeed,
  SimModeButton,
  SimSlider,
  useSimClock,
} from "@/components/ai-sims/AISimulationCard";

// ===========================================================================
// 8.1: Zero-Sum Game Tree & Utility Explorer (Nim Take 1 or 2)
// ===========================================================================

interface NimNode {
  id: string;
  stones: number;
  depth: number;
  player: "MAX" | "MIN";
  x: number;
  y: number;
  parent: string | null;
  moveTaken: number | null;
  utility: number;
}

function buildNimTree(initialStones: number): NimNode[] {
  const nodes: NimNode[] = [];
  const levels: NimNode[][] = [];

  const create = (
    stones: number,
    depth: number,
    player: "MAX" | "MIN",
    parent: string | null,
    moveTaken: number | null
  ): NimNode => {
    const id = `${parent ?? "R"}-${stones}-${depth}-${moveTaken ?? 0}`;
    const node: NimNode = {
      id,
      stones,
      depth,
      player,
      x: 0,
      y: 40 + depth * 56,
      parent,
      moveTaken,
      utility: 0,
    };
    nodes.push(node);
    if (!levels[depth]) levels[depth] = [];
    levels[depth].push(node);

    if (stones === 0 || depth >= 3) {
      // Misere-free Nim: player unable to move loses -> utility +1 if MIN stuck, -1 if MAX stuck
      if (stones === 0) {
        node.utility = player === "MAX" ? -1 : 1;
      } else {
        // Depth-capped optimal evaluation for Nim (take 1 or 2): mod 3 === 0 is losing for player to move
        const curWins = stones % 3 !== 0;
        node.utility = player === "MAX" ? (curWins ? 1 : -1) : curWins ? -1 : 1;
      }
      return node;
    }

    const moves = stones >= 2 ? [1, 2] : [1];
    const children = moves.map((mv) =>
      create(stones - mv, depth + 1, player === "MAX" ? "MIN" : "MAX", id, mv)
    );
    node.utility =
      player === "MAX"
        ? Math.max(...children.map((c) => c.utility))
        : Math.min(...children.map((c) => c.utility));
    return node;
  };

  create(initialStones, 0, "MAX", null, null);
  for (const row of levels) {
    row.forEach((n, i) => {
      n.x = 68 + ((i + 0.5) / row.length) * 624;
    });
  }
  return nodes;
}

export function GameTreeUtilitySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [stones, setStones] = useState(4);
  const { time, reset } = useSimClock(playing, speed, 1.2);

  const tree = useMemo(() => buildNimTree(stones), [stones]);
  const activeIdx = Math.floor(time) % tree.length;
  const active = tree[activeIdx] ?? tree[0];
  const root = tree[0];
  const branching = 2;
  const estFullTree = Math.pow(branching, stones);

  return (
    <AISimulationCard
      code="8.1"
      title="Zero-Sum Game Tree & Utility Explorer (Nim)"
      subtitle="Explore alternating MAX and MIN plies for Take-1-or-2 Nim, tracing terminal utilities (+1 win, -1 loss) and branching growth."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "MAX player turn (+1 goal)", color: "#1B3B8C" },
        { label: "MIN opponent turn (-1 goal)", color: "#B45309" },
        { label: "Optimal utility (+1)", color: "#15803D" },
      ]}
      controls={
        <SimSlider
          label="Initial Stones (Nim Pile)"
          value={stones}
          min={2}
          max={6}
          step={1}
          unit="stones"
          onChange={(v) => {
            setStones(v);
            reset();
          }}
        />
      }
      formulaReadout={`U_MAX = -U_MIN  |  Full Tree O(b^m) ~ 2^${stones} = ${estFullTree}  |  Root Value: ${root.utility >= 0 ? "+1" : "-1"}`}
      metrics={[
        { label: "Active Node", value: `${active.stones} left (${active.player})`, tone: active.player === "MAX" ? "cobalt" : "amber" },
        { label: "Tree Nodes Shown", value: `${tree.length} nodes`, tone: "slate" },
        { label: "Root Outcome", value: root.utility === 1 ? "MAX Wins (+1)" : "MIN Wins (-1)", tone: root.utility === 1 ? "green" : "red" },
        { label: "Winning Rule", value: "n mod 3 != 0", tone: "cobalt" },
      ]}
      explanation={`In a deterministic zero-sum game, MAX's gain equals MIN's exact loss. Expanding Take-1-or-2 Nim shows that multiples of 3 (0, 3, 6) are losing states for the player to move, so MAX plays to leave MIN with a multiple of 3.`}
    >
      <svg viewBox="0 0 760 250" className="block h-auto w-full bg-[#FFFFFF]">
        {tree.map((n) => {
          if (!n.parent) return null;
          const p = tree.find((x) => x.id === n.parent);
          if (!p) return null;
          return (
            <g key={`e-${n.id}`}>
              <line x1={p.x} y1={p.y + 15} x2={n.x} y2={n.y - 15} stroke="#CBD5E1" strokeWidth="1.6" />
              <text
                x={(p.x + n.x) / 2 + (n.x < p.x ? -8 : 8)}
                y={(p.y + n.y) / 2}
                fontSize="8.5"
                fontWeight="700"
                fill="#475569"
              >
                -{n.moveTaken}
              </text>
            </g>
          );
        })}

        {tree.map((n, idx) => {
          const isAct = idx === activeIdx;
          const stroke = n.player === "MAX" ? "#1B3B8C" : "#B45309";
          const fill = isAct ? (n.player === "MAX" ? "#EFF4FC" : "#FFFBEB") : n.utility === 1 && n.stones === 0 ? "#F0FDF4" : "#FFFFFF";
          return (
            <g key={n.id}>
              {n.player === "MAX" ? (
                <polygon
                  points={`${n.x},${n.y - 16} ${n.x - 17},${n.y + 14} ${n.x + 17},${n.y + 14}`}
                  fill={fill}
                  stroke={isAct ? "#15803D" : stroke}
                  strokeWidth={isAct ? 2.8 : 1.8}
                />
              ) : (
                <polygon
                  points={`${n.x - 17},${n.y - 14} ${n.x + 17},${n.y - 14} ${n.x},${n.y + 16}`}
                  fill={fill}
                  stroke={isAct ? "#15803D" : stroke}
                  strokeWidth={isAct ? 2.8 : 1.8}
                />
              )}
              <text x={n.x} y={n.y + (n.player === "MAX" ? 8 : -2)} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">
                {n.stones}
              </text>
              <text x={n.x} y={n.y + 26} textAnchor="middle" fontSize="8" fontWeight="700" fill={n.utility > 0 ? "#15803D" : "#DC2626"}>
                {n.utility > 0 ? "+1" : "-1"}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 8.2: Minimax Backpropagation Animator
// ===========================================================================

const MINIMAX_DEFAULT_LEAVES = [3, 12, 8, 2, 14, 5, 4, 6];

export function MinimaxBackpropSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [leaves, setLeaves] = useState<number[]>(MINIMAX_DEFAULT_LEAVES);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  // Depth-3 binary tree: root(MAX) -> L1(MIN:2) -> L2(MAX:4) -> leaves(8)
  const stage = Math.floor(time) % 4; // 0: leaves, 1: L2 MAX, 2: L1 MIN, 3: Root MAX
  const l2 = [
    Math.max(leaves[0], leaves[1]),
    Math.max(leaves[2], leaves[3]),
    Math.max(leaves[4], leaves[5]),
    Math.max(leaves[6], leaves[7]),
  ];
  const l1 = [Math.min(l2[0], l2[1]), Math.min(l2[2], l2[3])];
  const rootVal = Math.max(l1[0], l1[1]);

  const bestL1 = l1[0] >= l1[1] ? 0 : 1;
  const bestL2 = bestL1 === 0 ? (l2[0] <= l2[1] ? 0 : 1) : l2[2] <= l2[3] ? 2 : 3;
  const bestLeaf = leaves[bestL2 * 2] >= leaves[bestL2 * 2 + 1] ? bestL2 * 2 : bestL2 * 2 + 1;

  const adjustLeaf = (idx: number, delta: number) => {
    setLeaves((prev) => prev.map((v, i) => (i === idx ? Math.max(-5, Math.min(20, v + delta)) : v)));
  };

  const leafX = (i: number) => 68 + i * 89;
  const l2X = (i: number) => (leafX(i * 2) + leafX(i * 2 + 1)) / 2;
  const l1X = (i: number) => (l2X(i * 2) + l2X(i * 2 + 1)) / 2;

  return (
    <AISimulationCard
      code="8.2"
      title="Minimax Backpropagation Animator"
      subtitle="Click any leaf utility (+3 cycle) and watch worst-case optimal values propagate upward from leaves through MAX, MIN, and Root."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setLeaves(MINIMAX_DEFAULT_LEAVES); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "MAX ply", color: "#1B3B8C" },
        { label: "MIN ply", color: "#B45309" },
        { label: "Principal Variation (PV)", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap items-center gap-1.5">
          {leaves.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => adjustLeaf(i, v >= 16 ? -15 : 3)}
              className="rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-1 font-mono text-[11px] font-semibold text-[#0F172A] hover:border-[#1B3B8C] hover:bg-[#EFF4FC]"
            >
              L{i + 1}: {v}
            </button>
          ))}
        </div>
      }
      formulaReadout={`V(s) = max_{a} min_{b} max_{c} U(s')  |  Root Value = ${rootVal}  |  PV Leaf: L${bestLeaf + 1}`}
      metrics={[
        { label: "Backprop Stage", value: ["Leaves", "L2 (MAX)", "L1 (MIN)", "Root (MAX)"][stage] ?? "Root", tone: "cobalt" },
        { label: "L1 MIN Values", value: `[${l1[0]}, ${l1[1]}]`, tone: "amber" },
        { label: "Optimal Value", value: `${rootVal}`, tone: "green" },
        { label: "Optimal Branch", value: bestL1 === 0 ? "Left Subtree" : "Right Subtree", tone: "slate" },
      ]}
      explanation={`Minimax backs up utilities recursively under the assumption of an optimal adversary. Every MAX ply takes the highest child value while every MIN ply minimizes MAX's outcome, tracing a unique Principal Variation down to leaf L${bestLeaf + 1}.`}
    >
      <svg viewBox="0 0 760 252" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Edges Root -> L1 */}
        {[0, 1].map((i) => (
          <line
            key={`r-${i}`}
            x1="380"
            y1="44"
            x2={l1X(i)}
            y2="98"
            stroke={stage >= 3 && bestL1 === i ? "#15803D" : "#CBD5E1"}
            strokeWidth={stage >= 3 && bestL1 === i ? 3.5 : 1.6}
          />
        ))}
        {/* Edges L1 -> L2 */}
        {[0, 1, 2, 3].map((i) => {
          const p = Math.floor(i / 2);
          const onPv = stage >= 3 && bestL1 === p && bestL2 === i;
          return (
            <line
              key={`l1-${i}`}
              x1={l1X(p)}
              y1="98"
              x2={l2X(i)}
              y2="154"
              stroke={onPv ? "#15803D" : "#CBD5E1"}
              strokeWidth={onPv ? 3.2 : 1.6}
            />
          );
        })}
        {/* Edges L2 -> Leaf */}
        {leaves.map((_, i) => {
          const p = Math.floor(i / 2);
          const onPv = stage >= 3 && bestL2 === p && bestLeaf === i;
          return (
            <line
              key={`l2-${i}`}
              x1={l2X(p)}
              y1="154"
              x2={leafX(i)}
              y2="210"
              stroke={onPv ? "#15803D" : "#CBD5E1"}
              strokeWidth={onPv ? 3 : 1.4}
            />
          );
        })}

        {/* Root MAX */}
        <circle cx="380" cy="44" r="20" fill={stage >= 3 ? "#EFF4FC" : "#FFFFFF"} stroke={stage >= 3 ? "#15803D" : "#1B3B8C"} strokeWidth="2.5" />
        <text x="380" y="49" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">{stage >= 3 ? rootVal : "?"}</text>
        <text x="412" y="48" fontSize="9.5" fontWeight="700" fill="#1B3B8C">MAX</text>

        {/* L1 MIN */}
        {l1.map((v, i) => (
          <g key={`n1-${i}`}>
            <circle cx={l1X(i)} cy="98" r="18" fill={stage >= 2 ? "#FFFBEB" : "#FFFFFF"} stroke={stage >= 3 && bestL1 === i ? "#15803D" : "#B45309"} strokeWidth="2.2" />
            <text x={l1X(i)} y="103" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">{stage >= 2 ? v : "?"}</text>
          </g>
        ))}

        {/* L2 MAX */}
        {l2.map((v, i) => (
          <g key={`n2-${i}`}>
            <circle cx={l2X(i)} cy="154" r="16" fill={stage >= 1 ? "#EFF4FC" : "#FFFFFF"} stroke={stage >= 3 && bestL2 === i ? "#15803D" : "#1B3B8C"} strokeWidth="2" />
            <text x={l2X(i)} y="159" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{stage >= 1 ? v : "?"}</text>
          </g>
        ))}

        {/* Leaves */}
        {leaves.map((v, i) => (
          <g key={`lf-${i}`} onClick={() => adjustLeaf(i, v >= 16 ? -15 : 3)} style={{ cursor: "pointer" }}>
            <rect
              x={leafX(i) - 18}
              y="196"
              width="36"
              height="28"
              rx="6"
              fill={stage >= 3 && bestLeaf === i ? "#F0FDF4" : "#FAF9F6"}
              stroke={stage >= 3 && bestLeaf === i ? "#15803D" : "#94A3B8"}
              strokeWidth={stage >= 3 && bestLeaf === i ? 2.4 : 1.4}
            />
            <text x={leafX(i)} y="214" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{v}</text>
          </g>
        ))}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 8.3: Alpha-Beta Pruning Visualizer
// ===========================================================================

interface AbStep {
  node: string;
  alpha: number;
  beta: number;
  prunedLeaves: number[];
  visitedLeaves: number[];
  note: string;
}

const AB_BEST_LEAVES = [5, 4, 6, 7, 2, 1, 8, 9]; // triggers BOTH beta-cutoff & alpha-cutoff (3/8 pruned)
const AB_WORST_LEAVES = [5, 4, 3, 2, 7, 6, 6, 5]; // triggers 0 cutoffs (0/8 pruned)

function runAlphaBetaTrace(leaves: number[]): AbStep[] {
  const steps: AbStep[] = [];
  const visited: number[] = [];
  const pruned: number[] = [];

  const push = (node: string, alpha: number, beta: number, note: string) => {
    steps.push({
      node,
      alpha,
      beta,
      visitedLeaves: [...visited],
      prunedLeaves: [...pruned],
      note,
    });
  };

  let rootAlpha = -Infinity;
  const rootBeta = Infinity;
  push("Root", rootAlpha, rootBeta, "Start MAX root with (-inf, +inf)");

  for (let m = 0; m < 2; m++) {
    let minVal = Infinity;
    let minBeta = rootBeta;
    const minAlpha = rootAlpha;
    push(`M${m}`, minAlpha, minBeta, `Enter MIN node M${m}`);

    for (let x = 0; x < 2; x++) {
      const mxIdx = m * 2 + x;
      let maxVal = -Infinity;
      let localAlpha = minAlpha;
      const localBeta = minBeta;
      for (let c = 0; c < 2; c++) {
        const leafIdx = mxIdx * 2 + c;
        const lv = leaves[leafIdx];
        visited.push(leafIdx);
        maxVal = Math.max(maxVal, lv);
        localAlpha = Math.max(localAlpha, maxVal);
        push(`L${leafIdx + 1}`, localAlpha, localBeta, `Eval leaf L${leafIdx + 1} = ${lv}`);
        if (localBeta <= localAlpha && c === 0) {
          pruned.push(mxIdx * 2 + 1);
          push(`CUT-L${mxIdx * 2 + 2}`, localAlpha, localBeta, `Beta-cutoff! ${localBeta} <= ${localAlpha}`);
          break;
        }
      }
      minVal = Math.min(minVal, maxVal);
      minBeta = Math.min(minBeta, minVal);
      push(`M${m}`, minAlpha, minBeta, `Update M${m} beta = ${minBeta}`);
      if (minBeta <= minAlpha && x === 0) {
        const remMx = m * 2 + 1;
        pruned.push(remMx * 2, remMx * 2 + 1);
        push(`CUT-X${remMx}`, minAlpha, minBeta, `Alpha-cutoff! ${minBeta} <= ${minAlpha}`);
        break;
      }
    }
    rootAlpha = Math.max(rootAlpha, minVal);
    push("Root", rootAlpha, rootBeta, `Update Root alpha = ${rootAlpha}`);
  }
  return steps;
}

const fmtB = (v: number) => (v === -Infinity ? "-inf" : v === Infinity ? "+inf" : `${v}`);

export function AlphaBetaPruningSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [ordering, setOrdering] = useState<"best" | "worst">("best");
  const { time, reset } = useSimClock(playing, speed, 1.45);

  const leaves = ordering === "best" ? AB_BEST_LEAVES : AB_WORST_LEAVES;
  const trace = useMemo(() => runAlphaBetaTrace(leaves), [leaves]);
  const idx = Math.min(trace.length - 1, Math.floor(time));
  const snap = trace[idx] ?? trace[0];

  const finalPruned = trace[trace.length - 1]?.prunedLeaves.length ?? 0;
  const prunedPct = Math.round((finalPruned / 8) * 100);
  const lx = (i: number) => 68 + i * 89;
  const x2 = (i: number) => (lx(i * 2) + lx(i * 2 + 1)) / 2;
  const x1 = (i: number) => (x2(i * 2) + x2(i * 2 + 1)) / 2;

  return (
    <AISimulationCard
      code="8.3"
      title="Alpha-Beta Pruning Visualizer"
      subtitle="Toggle Best-Order vs. Worst-Order move sorting to watch beta <= alpha cutoffs slice away provably irrelevant subtrees."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Evaluated leaf", color: "#15803D" },
        { label: "Pruned by cutoff", color: "#DC2626", dashed: true },
        { label: "Current window (alpha, beta)", color: "#1B3B8C" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={ordering === "best"} onClick={() => { setOrdering("best"); reset(); }}>
            Strong Move Ordering (Prunes)
          </SimModeButton>
          <SimModeButton active={ordering === "worst"} onClick={() => { setOrdering("worst"); reset(); }}>
            Weak Move Ordering (0 Cuts)
          </SimModeButton>
        </div>
      }
      formulaReadout={`Cutoff: beta <= alpha  |  Active (${fmtB(snap.alpha)}, ${fmtB(snap.beta)})  |  ${snap.note}`}
      metrics={[
        { label: "Active Focus", value: snap.node, tone: snap.node.startsWith("CUT") ? "red" : "cobalt" },
        { label: "Leaves Evaluated", value: `${snap.visitedLeaves.length} / 8`, tone: "green" },
        { label: "Leaves Pruned", value: `${snap.prunedLeaves.length} / 8`, tone: snap.prunedLeaves.length > 0 ? "red" : "amber" },
        { label: "Total Pruned %", value: `${prunedPct}%`, tone: prunedPct > 0 ? "green" : "amber" },
      ]}
      explanation={`Alpha tracks the best guaranteed score for MAX along the current path, while beta tracks the lowest score MIN can force. Whenever beta <= alpha, exploring further children cannot change the final root decision, so those leaves are cut safely with identical Minimax output.`}
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Edges */}
        {[0, 1].map((i) => (
          <line key={`r-${i}`} x1="380" y1="42" x2={x1(i)} y2="96" stroke="#CBD5E1" strokeWidth="1.8" />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const p = Math.floor(i / 2);
          const allCut = snap.prunedLeaves.includes(i * 2) && snap.prunedLeaves.includes(i * 2 + 1);
          return (
            <line
              key={`m-${i}`}
              x1={x1(p)}
              y1="96"
              x2={x2(i)}
              y2="150"
              stroke={allCut ? "#DC2626" : "#CBD5E1"}
              strokeWidth={allCut ? 2.2 : 1.6}
              strokeDasharray={allCut ? "5 4" : undefined}
            />
          );
        })}
        {leaves.map((_, i) => {
          const p = Math.floor(i / 2);
          const isCut = snap.prunedLeaves.includes(i);
          return (
            <line
              key={`l-${i}`}
              x1={x2(p)}
              y1="150"
              x2={lx(i)}
              y2="204"
              stroke={isCut ? "#DC2626" : "#CBD5E1"}
              strokeWidth={isCut ? 2.2 : 1.5}
              strokeDasharray={isCut ? "5 4" : undefined}
            />
          );
        })}

        {/* Root & Internal */}
        <rect x="330" y="24" width="100" height="36" rx="8" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2" />
        <text x="380" y="46" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
          Root ({fmtB(snap.alpha)}, {fmtB(snap.beta)})
        </text>
        {[0, 1].map((i) => (
          <g key={`mn-${i}`}>
            <circle cx={x1(i)} cy="96" r="18" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
            <text x={x1(i)} y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">M{i}</text>
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <g key={`mx-${i}`}>
            <circle cx={x2(i)} cy="150" r="16" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
            <text x={x2(i)} y="154" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">X{i}</text>
          </g>
        ))}

        {/* Leaves */}
        {leaves.map((v, i) => {
          const isCut = snap.prunedLeaves.includes(i);
          const isVis = snap.visitedLeaves.includes(i);
          return (
            <g key={`lf-${i}`}>
              <rect
                x={lx(i) - 18}
                y="190"
                width="36"
                height="28"
                rx="6"
                fill={isCut ? "#FEF2F2" : isVis ? "#F0FDF4" : "#FAF9F6"}
                stroke={isCut ? "#DC2626" : isVis ? "#15803D" : "#94A3B8"}
                strokeWidth={isCut || isVis ? 2.2 : 1.3}
              />
              <text
                x={lx(i)}
                y="208"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={isCut ? "#DC2626" : "#0F172A"}
                textDecoration={isCut ? "line-through" : undefined}
              >
                {v}
              </text>
              {isCut && (
                <text x={lx(i)} y="232" textAnchor="middle" fontSize="8" fontWeight="700" fill="#DC2626">
                  CUT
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
// 8.4: Expectiminimax & MCTS (UCT) Tree Explorer
// ===========================================================================

export function ExpectiminimaxMctsSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"expectiminimax" | "mcts">("mcts");
  const [prob, setProb] = useState(0.6);
  const [uctC, setUctC] = useState(1.4);
  const { time, reset } = useSimClock(playing, speed, 1.0);

  // Expectiminimax values: Chance L = p*12 + (1-p)*2, Chance R = p*6 + (1-p)*8
  const expL = prob * 12 + (1 - prob) * 2;
  const expR = prob * 6 + (1 - prob) * 8;
  const bestExp = expL >= expR ? "Left Action" : "Right Action";

  // MCTS UCT scores
  const totalN = 20;
  const mctsChildren = [
    { name: "Move A", w: 7, n: 10 },
    { name: "Move B", w: 5, n: 6 },
    { name: "Move C", w: 2, n: 4 },
  ].map((ch) => {
    const exploit = ch.w / ch.n;
    const explore = uctC * Math.sqrt(Math.log(totalN) / ch.n);
    return { ...ch, exploit, explore, uct: exploit + explore };
  });
  const bestMcts = mctsChildren.reduce((b, c) => (c.uct > b.uct ? c : b), mctsChildren[0]);
  const mctsPhase = Math.floor(time) % 4;
  const phaseNames = ["1. Selection (UCT)", "2. Expansion", "3. Rollout Sim", "4. Backprop"];

  return (
    <AISimulationCard
      code="8.4"
      title="Expectiminimax & MCTS (UCT) Tree Explorer"
      subtitle="Switch between chance-node expectation E[U] and the 4-phase Monte Carlo Tree Search loop governed by UCT exploration constant c."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "mcts"} onClick={() => { setMode("mcts"); reset(); }}>
              MCTS (UCT) Loop
            </SimModeButton>
            <SimModeButton active={mode === "expectiminimax"} onClick={() => { setMode("expectiminimax"); reset(); }}>
              Expectiminimax
            </SimModeButton>
          </div>
          <div className="w-full sm:w-64">
            {mode === "expectiminimax" ? (
              <SimSlider label="Outcome Probability p" value={prob} min={0.1} max={0.9} step={0.05} unit="" decimals={2} onChange={setProb} />
            ) : (
              <SimSlider label="UCT Constant c" value={uctC} min={0.2} max={2.5} step={0.1} unit="" decimals={1} onChange={setUctC} />
            )}
          </div>
        </div>
      }
      formulaReadout={
        mode === "expectiminimax"
          ? `E[L] = ${prob.toFixed(2)}*12 + ${(1 - prob).toFixed(2)}*2 = ${expL.toFixed(2)}  |  E[R] = ${expR.toFixed(2)}`
          : `UCT = w/n + ${uctC.toFixed(1)}*sqrt(ln(20)/n)  |  Pick: ${bestMcts.name} (${bestMcts.uct.toFixed(2)})`
      }
      metrics={
        mode === "expectiminimax"
          ? [
              { label: "Chance Left E[U]", value: expL.toFixed(2), tone: expL >= expR ? "green" : "slate" },
              { label: "Chance Right E[U]", value: expR.toFixed(2), tone: expR > expL ? "green" : "slate" },
              { label: "Best Action", value: bestExp, tone: "cobalt" },
              { label: "Crossover p", value: "p = 0.50", tone: "amber" },
            ]
          : [
              { label: "Active Phase", value: phaseNames[mctsPhase]?.slice(3) ?? "Select", tone: "cobalt" },
              { label: "Selected Move", value: bestMcts.name, tone: "green" },
              { label: "Best UCT", value: bestMcts.uct.toFixed(3), tone: "amber" },
              { label: "Root Visits N", value: `${totalN}`, tone: "slate" },
            ]
      }
      explanation={
        mode === "expectiminimax"
          ? `Chance nodes weight outcomes by their probability distribution rather than assuming an adversary picks the worst roll. Raising p above 0.50 flips the optimal MAX choice from the safer Right branch to the high-upside Left branch.`
          : `Monte Carlo Tree Search avoids huge branching factors by balancing Exploitation (w/n) against Exploration (c * sqrt(ln N / n)). Larger c pushes visits toward under-sampled Move C, while smaller c concentrates on high-win Move A.`
      }
    >
      <svg viewBox="0 0 760 244" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "expectiminimax" ? (
          <g>
            <line x1="380" y1="48" x2="210" y2="112" stroke={expL >= expR ? "#15803D" : "#CBD5E1"} strokeWidth={expL >= expR ? 3.2 : 1.8} />
            <line x1="380" y1="48" x2="550" y2="112" stroke={expR > expL ? "#15803D" : "#CBD5E1"} strokeWidth={expR > expL ? 3.2 : 1.8} />
            <line x1="210" y1="112" x2="128" y2="190" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="210" y1="112" x2="292" y2="190" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="550" y1="112" x2="468" y2="190" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="550" y1="112" x2="632" y2="190" stroke="#94A3B8" strokeWidth="1.8" />

            <circle cx="380" cy="48" r="22" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
            <text x="380" y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">MAX</text>

            {/* Chance Nodes */}
            <polygon points="210,88 242,112 210,136 178,112" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.2" />
            <text x="210" y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{expL.toFixed(1)}</text>

            <polygon points="550,88 582,112 550,136 518,112" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.2" />
            <text x="550" y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{expR.toFixed(1)}</text>

            {[
              { x: 128, u: 12, p: prob },
              { x: 292, u: 2, p: 1 - prob },
              { x: 468, u: 6, p: prob },
              { x: 632, u: 8, p: 1 - prob },
            ].map((o, i) => (
              <g key={i}>
                <rect x={o.x - 28} y="178" width="56" height="34" rx="6" fill="#FAF9F6" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x={o.x} y="194" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">U={o.u}</text>
                <text x={o.x} y="207" textAnchor="middle" fontSize="8.8" fill="#475569">p={o.p.toFixed(2)}</text>
              </g>
            ))}
          </g>
        ) : (
          <g>
            {/* 4-Phase MCTS Header Bar */}
            {phaseNames.map((lbl, i) => (
              <g key={lbl} transform={`translate(${26 + i * 180}, 16)`}>
                <rect
                  x="0"
                  y="0"
                  width="168"
                  height="28"
                  rx="6"
                  fill={mctsPhase === i ? "#1B3B8C" : "#FAF9F6"}
                  stroke={mctsPhase === i ? "#1B3B8C" : "#CBD5E1"}
                />
                <text x="84" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill={mctsPhase === i ? "#FFFFFF" : "#334155"}>
                  {lbl}
                </text>
              </g>
            ))}

            {/* Tree */}
            <circle cx="380" cy="86" r="22" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.2" />
            <text x="380" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">N={totalN}</text>
            {mctsChildren.map((ch, i) => {
              const cx = 170 + i * 210;
              const isBest = ch.name === bestMcts.name;
              return (
                <g key={ch.name}>
                  <line x1="380" y1="108" x2={cx} y2="152" stroke={isBest ? "#15803D" : "#CBD5E1"} strokeWidth={isBest ? 3.2 : 1.6} />
                  <rect
                    x={cx - 72}
                    y="152"
                    width="144"
                    height="64"
                    rx="8"
                    fill={isBest ? "#F0FDF4" : "#FAF9F6"}
                    stroke={isBest ? "#15803D" : "#CBD5E1"}
                    strokeWidth={isBest ? 2.4 : 1.5}
                  />
                  <text x={cx} y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                    {ch.name} ({ch.w}/{ch.n})
                  </text>
                  <text x={cx} y="188" textAnchor="middle" fontSize="9.5" fill="#475569">
                    w/n={ch.exploit.toFixed(2)} + exp={ch.explore.toFixed(2)}
                  </text>
                  <text x={cx} y="205" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isBest ? "#15803D" : "#1B3B8C"}>
                    UCT = {ch.uct.toFixed(3)}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 9.1: Normal-Form Payoff Matrix & IESDS Eliminator
// ===========================================================================

interface MatrixGame {
  id: string;
  label: string;
  rows: string[];
  cols: string[];
  payoffs: Array<Array<[number, number]>>;
  elimSteps: Array<{ kind: "row" | "col"; idx: number; reason: string }>;
}

const IESDS_GAMES: MatrixGame[] = [
  {
    id: "pd",
    label: "Prisoner's Dilemma",
    rows: ["Coop", "Defect"],
    cols: ["Coop", "Defect"],
    payoffs: [
      [[3, 3], [0, 5]],
      [[5, 0], [1, 1]],
    ],
    elimSteps: [
      { kind: "row", idx: 0, reason: "Row 'Coop' strictly dominated by 'Defect' (3<5, 0<1)" },
      { kind: "col", idx: 0, reason: "Col 'Coop' strictly dominated by 'Defect' (3<5, 0<1)" },
    ],
  },
  {
    id: "g3",
    label: "3x3 Dominated Game",
    rows: ["T", "M", "B"],
    cols: ["L", "C", "R"],
    payoffs: [
      [[4, 1], [6, 2], [5, 4]],
      [[2, 2], [4, 3], [6, 5]],
      [[3, 0], [2, 1], [1, 3]],
    ],
    elimSteps: [
      { kind: "col", idx: 0, reason: "Col L strictly dominated by R (1<4, 2<5, 0<3)" },
      { kind: "row", idx: 2, reason: "Row B strictly dominated by T (2<6, 1<5)" },
      { kind: "col", idx: 1, reason: "Col C strictly dominated by R (2<4, 3<5)" },
      { kind: "row", idx: 0, reason: "Row T strictly dominated by M (5<6) -> Survivor (M, R)" },
    ],
  },
  {
    id: "stag",
    label: "Stag Hunt",
    rows: ["Stag", "Hare"],
    cols: ["Stag", "Hare"],
    payoffs: [
      [[4, 4], [0, 3]],
      [[3, 0], [2, 2]],
    ],
    elimSteps: [],
  },
];

export function NormalFormIesdsSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [gameIdx, setGameIdx] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const game = IESDS_GAMES[gameIdx] ?? IESDS_GAMES[0];
  const step = Math.min(game.elimSteps.length, Math.floor(time) % (game.elimSteps.length + 1));
  const activeElims = game.elimSteps.slice(0, step);
  const cutRows = new Set(activeElims.filter((e) => e.kind === "row").map((e) => e.idx));
  const cutCols = new Set(activeElims.filter((e) => e.kind === "col").map((e) => e.idx));
  const latestReason = activeElims[activeElims.length - 1]?.reason ?? (game.elimSteps.length === 0 ? "No strictly dominated strategies exist." : "Ready to start IESDS sweeps.");

  const cellW = game.cols.length === 3 ? 132 : 168;
  const cellH = game.rows.length === 3 ? 52 : 66;
  const ox = 200;
  const oy = 64;

  return (
    <AISimulationCard
      code="9.1"
      title="Normal-Form Payoff Matrix & IESDS Eliminator"
      subtitle="Iteratively strike out strictly dominated rows and columns to reveal rationalizable surviving strategy profiles."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {IESDS_GAMES.map((g, i) => (
            <SimModeButton key={g.id} active={i === gameIdx} onClick={() => { setGameIdx(i); reset(); }}>
              {g.label}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Step ${step}/${game.elimSteps.length}  |  ${latestReason}`}
      metrics={[
        { label: "Game", value: game.label.split(" ")[0] ?? "Game", tone: "cobalt" },
        { label: "Rows Left", value: `${game.rows.length - cutRows.size} / ${game.rows.length}`, tone: "slate" },
        { label: "Cols Left", value: `${game.cols.length - cutCols.size} / ${game.cols.length}`, tone: "slate" },
        { label: "Eliminated", value: `${activeElims.length}`, tone: activeElims.length > 0 ? "red" : "green" },
      ]}
      explanation={`A strategy is strictly dominated when another option always yields a strictly higher payoff regardless of what opponents play. Iterated Elimination of Strictly Dominated Strategies (IESDS) removes dominated choices round by round until only rationalizable strategies survive.`}
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Column Headers */}
        {game.cols.map((col, c) => (
          <text
            key={col}
            x={ox + c * cellW + cellW / 2}
            y={oy - 14}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={cutCols.has(c) ? "#DC2626" : "#B45309"}
            textDecoration={cutCols.has(c) ? "line-through" : undefined}
          >
            Col: {col}
          </text>
        ))}
        {/* Rows */}
        {game.rows.map((row, r) => (
          <g key={row}>
            <text
              x={ox - 16}
              y={oy + r * cellH + cellH / 2 + 4}
              textAnchor="end"
              fontSize="11.5"
              fontWeight="700"
              fill={cutRows.has(r) ? "#DC2626" : "#1B3B8C"}
              textDecoration={cutRows.has(r) ? "line-through" : undefined}
            >
              Row: {row}
            </text>
            {game.cols.map((_, c) => {
              const isCut = cutRows.has(r) || cutCols.has(c);
              const [u1, u2] = game.payoffs[r][c];
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={ox + c * cellW}
                    y={oy + r * cellH}
                    width={cellW - 6}
                    height={cellH - 6}
                    rx="6"
                    fill={isCut ? "#FEF2F2" : "#F0FDF4"}
                    stroke={isCut ? "#FECACA" : "#15803D"}
                    strokeWidth={isCut ? 1 : 1.8}
                  />
                  <text
                    x={ox + c * cellW + (cellW - 6) / 2}
                    y={oy + r * cellH + (cellH - 6) / 2 + 5}
                    textAnchor="middle"
                    fontSize="13"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill={isCut ? "#DC2626" : "#0F172A"}
                    opacity={isCut ? 0.55 : 1}
                  >
                    ({u1}, {u2})
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 9.2: Pure Nash Equilibrium & Pareto Frontier Finder
// ===========================================================================

interface TwoByTwoGame {
  id: string;
  label: string;
  rLabels: [string, string];
  cLabels: [string, string];
  m: [[[number, number], [number, number]], [[number, number], [number, number]]];
}

const PURE_NASH_GAMES: TwoByTwoGame[] = [
  {
    id: "pd",
    label: "Prisoner's Dilemma",
    rLabels: ["Coop", "Defect"],
    cLabels: ["Coop", "Defect"],
    m: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]],
  },
  {
    id: "stag",
    label: "Stag Hunt",
    rLabels: ["Stag", "Hare"],
    cLabels: ["Stag", "Hare"],
    m: [[[4, 4], [0, 3]], [[3, 0], [2, 2]]],
  },
  {
    id: "chicken",
    label: "Chicken",
    rLabels: ["Swerve", "Straight"],
    cLabels: ["Swerve", "Straight"],
    m: [[[0, 0], [-1, 1]], [[1, -1], [-10, -10]]],
  },
  {
    id: "bos",
    label: "Battle of Sexes",
    rLabels: ["Opera", "Game"],
    cLabels: ["Opera", "Game"],
    m: [[[3, 2], [0, 0]], [[0, 0], [2, 3]]],
  },
];

export function PureNashParetoSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [idx, setIdx] = useState(0);
  const { time, reset } = useSimClock(playing, speed, 0.7);

  const activeIdx = playing ? Math.floor(time / 2) % PURE_NASH_GAMES.length : idx;
  const g = PURE_NASH_GAMES[activeIdx] ?? PURE_NASH_GAMES[0];

  const rowBR = new Set<string>();
  const colBR = new Set<string>();
  for (let c = 0; c < 2; c++) {
    const mx = Math.max(g.m[0][c][0], g.m[1][c][0]);
    for (let r = 0; r < 2; r++) if (g.m[r][c][0] === mx) rowBR.add(`${r},${c}`);
  }
  for (let r = 0; r < 2; r++) {
    const mx = Math.max(g.m[r][0][1], g.m[r][1][1]);
    for (let c = 0; c < 2; c++) if (g.m[r][c][1] === mx) colBR.add(`${r},${c}`);
  }

  const allOutcomes = [0, 1].flatMap((r) => [0, 1].map((c) => ({ r, c, u1: g.m[r][c][0], u2: g.m[r][c][1] })));
  const paretoSet = new Set(
    allOutcomes
      .filter((o) => !allOutcomes.some((q) => q.u1 >= o.u1 && q.u2 >= o.u2 && (q.u1 > o.u1 || q.u2 > o.u2)))
      .map((o) => `${o.r},${o.c}`)
  );
  const nashCells = allOutcomes.filter((o) => rowBR.has(`${o.r},${o.c}`) && colBR.has(`${o.r},${o.c}`));

  return (
    <AISimulationCard
      code="9.2"
      title="Pure Nash Equilibrium & Pareto Frontier Finder"
      subtitle="Automatically underline Row and Column best responses to locate stable Pure Nash equilibria and collectively optimal Pareto outcomes."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Pure Nash Equilibrium (mutual BR)", color: "#15803D" },
        { label: "Row BR underline", color: "#1B3B8C" },
        { label: "Column BR underline", color: "#B45309" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {PURE_NASH_GAMES.map((gm, i) => (
            <SimModeButton key={gm.id} active={activeIdx === i} onClick={() => { setPlaying(false); setIdx(i); }}>
              {gm.label}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Pure Nash: u1(r*,c*) >= u1(r,c*) AND u2(r*,c*) >= u2(r*,c)  |  Found: ${nashCells.length}`}
      metrics={[
        { label: "Game", value: g.label, tone: "cobalt" },
        { label: "Pure Nash Count", value: `${nashCells.length}`, tone: "green" },
        { label: "Pareto Optimal", value: `${paretoSet.size} / 4 cells`, tone: "amber" },
        { label: "All Nash Pareto?", value: nashCells.every((c) => paretoSet.has(`${c.r},${c.c}`)) ? "YES" : "NO (Dilemma!)", tone: nashCells.every((c) => paretoSet.has(`${c.r},${c.c}`)) ? "green" : "red" },
      ]}
      explanation={`A cell is a Pure Nash Equilibrium when both players' payoffs are underlined (neither wants to unilaterally deviate). Notice that in Prisoner's Dilemma, the unique Nash (1,1) is NOT Pareto-optimal because (3,3) improves both players simultaneously.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {g.cLabels.map((lbl, c) => (
          <text key={lbl} x={275 + c * 204} y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
            Col: {lbl}
          </text>
        ))}
        {g.rLabels.map((lbl, r) => (
          <g key={lbl}>
            <text x="158" y={92 + r * 74} textAnchor="end" fontSize="12" fontWeight="700" fill="#1B3B8C">
              Row: {lbl}
            </text>
            {g.cLabels.map((_, c) => {
              const k = `${r},${c}`;
              const isNash = rowBR.has(k) && colBR.has(k);
              const isPar = paretoSet.has(k);
              const [u1, u2] = g.m[r][c];
              return (
                <g key={k} transform={`translate(${176 + c * 204}, ${50 + r * 74})`}>
                  <rect
                    x="0"
                    y="0"
                    width="196"
                    height="66"
                    rx="8"
                    fill={isNash ? "#F0FDF4" : "#FAF9F6"}
                    stroke={isNash ? "#15803D" : "#CBD5E1"}
                    strokeWidth={isNash ? 2.6 : 1.4}
                  />
                  <text x="72" y="36" textAnchor="middle" fontSize="16" fontFamily="monospace" fontWeight="700" fill="#1B3B8C" textDecoration={rowBR.has(k) ? "underline" : undefined}>
                    {u1}
                  </text>
                  <text x="98" y="36" textAnchor="middle" fontSize="16" fontFamily="monospace" fill="#64748B">,</text>
                  <text x="124" y="36" textAnchor="middle" fontSize="16" fontFamily="monospace" fontWeight="700" fill="#B45309" textDecoration={colBR.has(k) ? "underline" : undefined}>
                    {u2}
                  </text>
                  <text x="98" y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={isNash ? "#15803D" : isPar ? "#B45309" : "#64748B"}>
                    {isNash && isPar ? "Nash + Pareto" : isNash ? "Pure Nash" : isPar ? "Pareto Optimal" : "Dominated"}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 9.3: Mixed-Strategy Nash Equilibrium & Best-Response Curves
// ===========================================================================

export function MixedNashCurvesSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [a11, setA11] = useState(3); // Row Opera, Col Opera
  const [b11, setB11] = useState(2); // Col payoff at (0,0)
  const { time, reset } = useSimClock(playing, speed, 0.7);

  // Battle of Sexes family: [[(a11, b11), (0, 0)], [(0, 0), (2, 3)]]
  const rowA = playing ? 2 + Math.sin(time * 1.4) * 1.5 : a11;
  const denomQ = rowA + 2;
  const qStar = 2 / denomQ; // indifference: q * rowA = (1 - q) * 2
  const denomP = b11 + 3;
  const pStar = 3 / denomP; // indifference: p * b11 = (1 - p) * 3
  const eu1 = qStar * rowA;
  const eu2 = pStar * b11;

  const px = (p: number) => 120 + p * 260;
  const py = (q: number) => 200 - q * 160;

  return (
    <AISimulationCard
      code="9.3"
      title="Mixed-Strategy Nash Equilibrium & Best-Response Curves"
      subtitle="Plot Row's best response p*(q) against Column's best response q*(p) to locate the exact indifference crossing (p*, q*)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setA11(3); setB11(2); setPlaying(false); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Row BR curve p*(q)", color: "#1B3B8C" },
        { label: "Column BR curve q*(p)", color: "#B45309" },
        { label: "Mixed Nash (p*, q*)", color: "#15803D" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Row Payoff at (Opera, Opera)" value={rowA} min={1} max={6} step={0.5} unit="" onChange={(v) => { setPlaying(false); setA11(v); }} />
          <SimSlider label="Col Payoff at (Opera, Opera)" value={b11} min={1} max={6} step={0.5} unit="" onChange={(v) => { setPlaying(false); setB11(v); }} />
        </div>
      }
      formulaReadout={`p* = 3/(${b11.toFixed(1)}+3) = ${pStar.toFixed(2)}  |  q* = 2/(${rowA.toFixed(1)}+2) = ${qStar.toFixed(2)}`}
      metrics={[
        { label: "Row Mix p*", value: `${(pStar * 100).toFixed(1)}%`, tone: "cobalt" },
        { label: "Col Mix q*", value: `${(qStar * 100).toFixed(1)}%`, tone: "amber" },
        { label: "Row E[u1]", value: eu1.toFixed(2), tone: "green" },
        { label: "Col E[u2]", value: eu2.toFixed(2), tone: "green" },
      ]}
      explanation={`To make an opponent indifferent between pure strategies, each player chooses their mixing probability based on the OPPONENT'S payoffs. Raising Row's payoff at (Opera, Opera) actually forces Column to lower q* so Row stays indifferent.`}
    >
      <svg viewBox="0 0 760 228" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Axes */}
        <rect x="120" y="40" width="260" height="160" fill="#FAF9F6" stroke="#CBD5E1" />
        <text x="250" y="218" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">Row Probability p (Opera)</text>
        <text x="86" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309" transform="rotate(-90 86 122)">Col Prob q</text>

        {/* Row BR step curve */}
        <polyline
          points={`${px(0)},${py(0)} ${px(0)},${py(qStar)} ${px(1)},${py(qStar)} ${px(1)},${py(1)}`}
          fill="none"
          stroke="#1B3B8C"
          strokeWidth="3"
        />
        {/* Col BR step curve */}
        <polyline
          points={`${px(0)},${py(0)} ${px(pStar)},${py(0)} ${px(pStar)},${py(1)} ${px(1)},${py(1)}`}
          fill="none"
          stroke="#B45309"
          strokeWidth="3"
        />

        {/* Equilibrium Intersection */}
        <circle cx={px(pStar)} cy={py(qStar)} r="8" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x={px(pStar) + 12} y={py(qStar) - 10} fontSize="10" fontWeight="700" fill="#15803D">
          ({pStar.toFixed(2)}, {qStar.toFixed(2)})
        </text>

        {/* Right summary matrix */}
        <rect x="444" y="46" width="276" height="148" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="582" y="70" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Current Payoff Matrix</text>
        <text x="518" y="108" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#1B3B8C">({rowA.toFixed(1)}, {b11.toFixed(1)})</text>
        <text x="646" y="108" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#475569">(0.0, 0.0)</text>
        <text x="518" y="152" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#475569">(0.0, 0.0)</text>
        <text x="646" y="152" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#B45309">(2.0, 3.0)</text>
        <line x1="468" y1="126" x2="696" y2="126" stroke="#CBD5E1" />
        <line x1="582" y1="86" x2="582" y2="174" stroke="#CBD5E1" />
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 9.4: Extensive-Form Backward Induction & Repeated Games Simulator
// ===========================================================================

export function ExtensiveRepeatedGamesSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"extensive" | "repeated">("repeated");
  const [opponent, setOpponent] = useState<"tft" | "defect" | "alt">("tft");
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const rounds = useMemo(() => {
    const hist: Array<{ r: number; opp: "C" | "D"; tft: "C" | "D"; grim: "C" | "D"; allD: "C" | "D"; sTft: number; sGrim: number; sAllD: number }> = [];
    let sTft = 0;
    let sGrim = 0;
    let sAllD = 0;
    let grimTriggered = false;
    let lastOpp: "C" | "D" = "C";
    const pay = (a: "C" | "D", b: "C" | "D") => (a === "C" && b === "C" ? 3 : a === "C" ? 0 : b === "C" ? 5 : 1);

    for (let r = 1; r <= 10; r++) {
      const opp: "C" | "D" = opponent === "defect" ? "D" : opponent === "alt" ? (r % 2 === 0 ? "D" : "C") : r === 1 ? "C" : r === 4 ? "D" : "C";
      const tft: "C" | "D" = r === 1 ? "C" : lastOpp;
      const grim: "C" | "D" = grimTriggered ? "D" : "C";
      const allD: "C" | "D" = "D";
      if (opp === "D") grimTriggered = true;
      sTft += pay(tft, opp);
      sGrim += pay(grim, opp);
      sAllD += pay(allD, opp);
      hist.push({ r, opp, tft, grim, allD, sTft, sGrim, sAllD });
      lastOpp = opp;
    }
    return hist;
  }, [opponent]);

  const step = Math.min(rounds.length - 1, Math.floor(time));
  const cur = rounds[step] ?? rounds[0];

  return (
    <AISimulationCard
      code="9.4"
      title="Backward Induction & Iterated Prisoner's Dilemma"
      subtitle="Switch between sequential Subgame Perfect threat pruning and a 10-round repeated dilemma scoring Tit-for-Tat, Grim Trigger, and Always Defect."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={mode === "repeated"} onClick={() => { setMode("repeated"); reset(); }}>Repeated IPD (10 rds)</SimModeButton>
          <SimModeButton active={mode === "extensive"} onClick={() => { setMode("extensive"); reset(); }}>Backward Induction Tree</SimModeButton>
          {mode === "repeated" && (
            <>
              <SimModeButton active={opponent === "tft"} onClick={() => { setOpponent("tft"); reset(); }}>vs. Mostly Coop (1 slip)</SimModeButton>
              <SimModeButton active={opponent === "alt"} onClick={() => { setOpponent("alt"); reset(); }}>vs. Alternator</SimModeButton>
              <SimModeButton active={opponent === "defect"} onClick={() => { setOpponent("defect"); reset(); }}>vs. Always Defect</SimModeButton>
            </>
          )}
        </div>
      }
      formulaReadout={
        mode === "extensive"
          ? "SPE: (Enter, Accommodate) -> (2, 1)  |  Trim non-credible threat Fight (-1 < 1)"
          : `Round ${cur.r}/10  |  TFT=${cur.sTft}  |  Grim=${cur.sGrim}  |  AllD=${cur.sAllD}`
      }
      metrics={
        mode === "extensive"
          ? [
              { label: "Challenger Move", value: "Enter", tone: "cobalt" },
              { label: "Incumbent Move", value: "Accommodate", tone: "green" },
              { label: "Trimmed Threat", value: "Fight (-1 < 1)", tone: "red" },
              { label: "SPE Payoff", value: "(2, 1)", tone: "green" },
            ]
          : [
              { label: "Round", value: `${cur.r} / 10`, tone: "cobalt" },
              { label: "Tit-for-Tat", value: `${cur.sTft} pts`, tone: "green" },
              { label: "Grim Trigger", value: `${cur.sGrim} pts`, tone: "amber" },
              { label: "Always Defect", value: `${cur.sAllD} pts`, tone: "slate" },
            ]
      }
      explanation={
        mode === "extensive"
          ? `Backward induction solves the final decision node first: once the Challenger enters, the Incumbent strictly prefers Accommodate (1) over Fight (-1). Knowing the threat to Fight is non-credible, the Challenger enters to earn 2 > 0.`
          : `Repeated play enables reciprocity: against a mostly cooperative partner with one accidental defection, Tit-for-Tat forgives and recovers mutual cooperation (+3/round), whereas Grim Trigger punishes forever.`
      }
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "extensive" ? (
          <g>
            <line x1="180" y1="114" x2="360" y2="54" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="180" y1="114" x2="360" y2="162" stroke="#15803D" strokeWidth="3.5" />
            <line x1="360" y1="162" x2="570" y2="112" stroke="#15803D" strokeWidth="3.5" />
            <line x1="360" y1="162" x2="570" y2="206" stroke="#DC2626" strokeWidth="2.4" strokeDasharray="6 4" />

            <circle cx="180" cy="114" r="24" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
            <text x="180" y="110" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1B3B8C">Challenger</text>
            <text x="180" y="122" textAnchor="middle" fontSize="9" fill="#0F172A">Move 1</text>

            <rect x="360" y="34" width="108" height="40" rx="8" fill="#FAF9F6" stroke="#CBD5E1" />
            <text x="414" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">Stay Out (0, 3)</text>

            <circle cx="360" cy="162" r="24" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.4" />
            <text x="360" y="158" textAnchor="middle" fontSize="9" fontWeight="700" fill="#B45309">Incumbent</text>
            <text x="360" y="170" textAnchor="middle" fontSize="9" fill="#0F172A">Move 2</text>

            <rect x="570" y="92" width="144" height="40" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.4" />
            <text x="642" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">Accommodate (2, 1)</text>

            <rect x="570" y="186" width="144" height="40" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
            <text x="642" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626" textDecoration="line-through">Fight (-3, -1)</text>
          </g>
        ) : (
          <g>
            {[
              { label: "Tit-for-Tat", val: cur.sTft, color: "#15803D", y: 46 },
              { label: "Grim Trigger", val: cur.sGrim, color: "#B45309", y: 100 },
              { label: "Always Defect", val: cur.sAllD, color: "#1B3B8C", y: 154 },
            ].map((b) => (
              <g key={b.label}>
                <text x="148" y={b.y + 20} textAnchor="end" fontSize="11" fontWeight="700" fill="#0F172A">{b.label}</text>
                <rect x="164" y={b.y} width="520" height="30" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
                <rect x="164" y={b.y} width={Math.max(8, (b.val / 50) * 520)} height="30" rx="6" fill={b.color} />
                <text x={174 + Math.max(8, (b.val / 50) * 520)} y={b.y + 19} fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                  {b.val}
                </text>
              </g>
            ))}
            <text x="380" y="214" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
              Rounds completed: {rounds.slice(0, step + 1).map((x) => `${x.r}:${x.opp}`).join("  ")}
            </text>
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}
