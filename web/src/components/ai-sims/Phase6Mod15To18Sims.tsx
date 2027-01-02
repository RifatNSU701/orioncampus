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
// 15.1: Hypothesis Space & k-Fold Cross-Validation Visualizer
// ===========================================================================

export function KFoldCrossValSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [k, setK] = useState<3 | 5 | 10>(5);
  const { time, reset } = useSimClock(playing, speed, 1.0);

  const foldScores = useMemo(() => {
    const rng = createSeededRng(15100 + k * 37);
    return Array.from({ length: k }, (_, i) => 0.84 + (rng() - 0.5) * 0.08 + (i % 2 === 0 ? 0.01 : -0.005));
  }, [k]);

  const activeFold = Math.floor(time) % k;
  const meanScore = foldScores.reduce((s, v) => s + v, 0) / foldScores.length;
  const stdScore = Math.sqrt(foldScores.reduce((s, v) => s + (v - meanScore) ** 2, 0) / foldScores.length);
  const barW = Math.floor(620 / k);

  return (
    <AISimulationCard
      code="15.1"
      title="Hypothesis Space & k-Fold Cross-Validation"
      subtitle="Rotate train/validation partitions across k folds to estimate out-of-sample accuracy without wasting scarce labeled data."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Training folds (k - 1)", color: "#1B3B8C" },
        { label: "Validation fold (held out)", color: "#B45309" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          {([3, 5, 10] as const).map((val) => (
            <SimModeButton key={val} active={k === val} onClick={() => { setK(val); reset(); }}>
              k = {val} Folds ({Math.round(((val - 1) / val) * 100)}% train)
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`CV_k = (1/${k}) * sum Score_j = ${(meanScore * 100).toFixed(2)}% +- ${(stdScore * 100).toFixed(2)}%`}
      metrics={[
        { label: "Active Split", value: `Fold ${activeFold + 1} / ${k}`, tone: "amber" },
        { label: "Fold Val Score", value: `${(foldScores[activeFold] * 100).toFixed(2)}%`, tone: "cobalt" },
        { label: "Mean CV Score", value: `${(meanScore * 100).toFixed(2)}%`, tone: "green" },
        { label: "Std Dev", value: `+-${(stdScore * 100).toFixed(2)}%`, tone: "slate" },
      ]}
      explanation={`Every single sample serves inside the held-out validation fold exactly once. Larger k gives each model more training data (lower bias) at the cost of fitting k separate models instead of a single train/test split.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Fold Ribbon */}
        <text x="70" y="34" fontSize="11" fontWeight="700" fill="#0F172A">Active Partition Rotation (Fold {activeFold + 1} held out)</text>
        {Array.from({ length: k }, (_, i) => {
          const isVal = i === activeFold;
          return (
            <g key={i}>
              <rect
                x={70 + i * barW}
                y="46"
                width={barW - 4}
                height="44"
                rx="6"
                fill={isVal ? "#FFFBEB" : "#EFF4FC"}
                stroke={isVal ? "#B45309" : "#1B3B8C"}
                strokeWidth={isVal ? 2.4 : 1.4}
              />
              <text x={70 + i * barW + (barW - 4) / 2} y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill={isVal ? "#B45309" : "#1B3B8C"}>
                F{i + 1}
              </text>
              <text x={70 + i * barW + (barW - 4) / 2} y="80" textAnchor="middle" fontSize="8.5" fill="#475569">
                {isVal ? "VAL" : "TRN"}
              </text>
            </g>
          );
        })}

        {/* Per-Fold Score Bars */}
        <line x1="70" y1="190" x2="690" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        {foldScores.map((sc, i) => {
          const h = Math.max(12, ((sc - 0.72) / 0.24) * 70);
          const isVal = i === activeFold;
          return (
            <g key={i}>
              <rect x={70 + i * barW + 4} y={190 - h} width={barW - 12} height={h} rx="4" fill={isVal ? "#B45309" : "#15803D"} opacity={isVal ? 1 : 0.65} />
              <text x={70 + i * barW + (barW - 4) / 2} y={184 - h} textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                {(sc * 100).toFixed(0)}%
              </text>
            </g>
          );
        })}
        <text x="380" y="212" textAnchor="middle" fontSize="10" fill="#475569">Per-fold validation accuracy (mean {(meanScore * 100).toFixed(2)}%)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 15.2: Linear & Logistic Regression Gradient Descent Lab
// ===========================================================================

const LIN_PTS = [
  { x: 1, y: 1.8 }, { x: 2, y: 2.9 }, { x: 3, y: 3.4 }, { x: 4, y: 4.5 }, { x: 5, y: 5.2 }, { x: 6, y: 6.4 },
];
const LOG_PTS = [
  { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2.8, y: 0 }, { x: 4.2, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 1 },
];

export function LinearLogisticGdSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"linear" | "logistic">("linear");
  const [eta, setEta] = useState(0.06);
  const { time, reset } = useSimClock(playing, speed, 2.5);

  const trace = useMemo(() => {
    const out: Array<{ w: number; b: number; loss: number }> = [];
    let w = mode === "linear" ? 0.1 : 0.2;
    let b = mode === "linear" ? 0.0 : -0.5;
    const pts = mode === "linear" ? LIN_PTS : LOG_PTS;

    for (let t = 0; t < 40; t++) {
      let dw = 0;
      let db = 0;
      let loss = 0;
      for (const p of pts) {
        if (mode === "linear") {
          const err = w * p.x + b - p.y;
          dw += (2 / pts.length) * err * p.x;
          db += (2 / pts.length) * err;
          loss += (err * err) / pts.length;
        } else {
          const z = w * p.x + b;
          const pred = 1 / (1 + Math.exp(-z));
          const eps = 1e-6;
          loss += -(p.y * Math.log(pred + eps) + (1 - p.y) * Math.log(1 - pred + eps)) / pts.length;
          dw += ((pred - p.y) * p.x) / pts.length;
          db += (pred - p.y) / pts.length;
        }
      }
      out.push({ w, b, loss });
      w -= eta * dw;
      b -= eta * db;
    }
    return out;
  }, [mode, eta]);

  const idx = Math.min(trace.length - 1, Math.floor(time));
  const cur = trace[idx] ?? trace[0];
  const mx = (x: number) => 66 + ((x - 0.5) / 6.0) * 620;
  const my = (y: number) => (mode === "linear" ? 190 - (y / 7.5) * 150 : 190 - y * 150);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const x = 0.5 + (i / 50) * 6.0;
      const y = mode === "linear" ? cur.w * x + cur.b : 1 / (1 + Math.exp(-(cur.w * x + cur.b)));
      const sx = 66 + ((x - 0.5) / 6.0) * 620;
      const sy = mode === "linear" ? 190 - (y / 7.5) * 150 : 190 - y * 150;
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${Math.max(24, Math.min(198, sy)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [cur.w, cur.b, mode]);

  return (
    <AISimulationCard
      code="15.2"
      title="Linear & Logistic Regression Gradient Descent"
      subtitle="Switch between MSE line fitting and Binary Cross-Entropy sigmoid classification while adjusting learning rate eta."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={mode === "linear"} onClick={() => { setMode("linear"); setEta(0.06); reset(); }}>Linear MSE</SimModeButton>
            <SimModeButton active={mode === "logistic"} onClick={() => { setMode("logistic"); setEta(0.35); reset(); }}>Logistic Sigmoid</SimModeButton>
          </div>
          <div className="w-full sm:w-60">
            <SimSlider label="Learning Rate eta" value={eta} min={0.01} max={mode === "linear" ? 0.1 : 1.0} step={0.01} unit="" decimals={2} onChange={(v) => { setEta(v); reset(); }} />
          </div>
        </div>
      }
      formulaReadout={mode === "linear" ? `y_hat = ${cur.w.toFixed(2)}x + ${cur.b.toFixed(2)}  |  MSE = ${cur.loss.toFixed(3)}` : `p(x) = sigmoid(${cur.w.toFixed(2)}x + ${cur.b.toFixed(2)})  |  BCE = ${cur.loss.toFixed(3)}`}
      metrics={[
        { label: "Epoch", value: `${idx + 1} / 40`, tone: "cobalt" },
        { label: "Weight w", value: cur.w.toFixed(3), tone: "slate" },
        { label: "Bias b", value: cur.b.toFixed(3), tone: "slate" },
        { label: mode === "linear" ? "MSE Loss" : "Cross-Entropy", value: cur.loss.toFixed(3), tone: cur.loss < 0.35 ? "green" : "amber" },
      ]}
      explanation={`Gradient descent updates parameters opposite to the loss slope at every epoch. Linear regression minimizes squared residuals (MSE) to fit continuous trends; logistic regression passes w*x + b through a sigmoid to minimize binary cross-entropy over probabilities in (0, 1).`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="66" y1="190" x2="686" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="66" y1="40" x2="66" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        <path d={curvePath} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        {(mode === "linear" ? LIN_PTS : LOG_PTS).map((p, i) => (
          <circle key={i} cx={mx(p.x)} cy={my(p.y)} r="6" fill={p.y === 0 ? "#DC2626" : "#15803D"} stroke="#FFFFFF" strokeWidth="1.8" />
        ))}
        <text x="380" y="212" textAnchor="middle" fontSize="10" fill="#475569">Input feature x (epoch {idx + 1}/40)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 15.3: Decision Tree Entropy & Information Gain Splitter
// ===========================================================================

const TREE_SAMPLES = [
  { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 1 }, { x: 5, y: 0 },
  { x: 6, y: 1 }, { x: 7, y: 1 }, { x: 8, y: 1 }, { x: 9, y: 1 }, { x: 10, y: 1 },
];

function entropyBits(arr: Array<{ x: number; y: number }>): number {
  if (arr.length === 0) return 0;
  const p1 = arr.filter((a) => a.y === 1).length / arr.length;
  const p0 = 1 - p1;
  return (p1 > 0 ? -p1 * Math.log2(p1) : 0) + (p0 > 0 ? -p0 * Math.log2(p0) : 0);
}

export function DecisionTreeEntropySim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [thresh, setThresh] = useState(5.5);
  const { reset } = useSimClock(playing, speed, 1);

  const left = TREE_SAMPLES.filter((s) => s.x <= thresh);
  const right = TREE_SAMPLES.filter((s) => s.x > thresh);
  const hParent = entropyBits(TREE_SAMPLES);
  const hL = entropyBits(left);
  const hR = entropyBits(right);
  const weighted = (left.length / TREE_SAMPLES.length) * hL + (right.length / TREE_SAMPLES.length) * hR;
  const ig = hParent - weighted;

  return (
    <AISimulationCard
      code="15.3"
      title="Decision Tree Entropy & Information Gain Splitter"
      subtitle="Slide the split threshold across 10 binary-labeled samples to maximize Information Gain IG = H(Parent) - weighted child entropy."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setThresh(5.5); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={<SimSlider label="Split Threshold (x <= t)" value={thresh} min={1.5} max={9.5} step={1} unit="" decimals={1} onChange={setThresh} />}
      formulaReadout={`IG = H(S) - [(|L|/N)H(L) + (|R|/N)H(R)] = ${hParent.toFixed(3)} - ${weighted.toFixed(3)} = ${ig.toFixed(3)} bits`}
      metrics={[
        { label: "Parent H(S)", value: `${hParent.toFixed(3)} bits`, tone: "slate" },
        { label: "Left H(L)", value: `${hL.toFixed(3)} (${left.length})`, tone: hL === 0 ? "green" : "amber" },
        { label: "Right H(R)", value: `${hR.toFixed(3)} (${right.length})`, tone: hR === 0 ? "green" : "amber" },
        { label: "Info Gain IG", value: `${ig.toFixed(3)} bits`, tone: ig >= 0.5 ? "green" : "cobalt" },
      ]}
      explanation={`A split at t = 5.5 places nearly pure negative examples left and 100% positive examples right (H(R) = 0.000 bits), maximizing Information Gain. Pure leaves stop needing further recursion.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="60" y1="86" x2="700" y2="86" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Threshold line */}
        <line x1={60 + ((thresh - 0.5) / 10) * 640} y1="30" x2={60 + ((thresh - 0.5) / 10) * 640} y2="128" stroke="#1B3B8C" strokeWidth="2.8" strokeDasharray="6 4" />
        <text x={60 + ((thresh - 0.5) / 10) * 640} y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B3B8C">t = {thresh.toFixed(1)}</text>

        {TREE_SAMPLES.map((s) => {
          const sx = 60 + ((s.x - 0.5) / 10) * 640;
          return (
            <g key={s.x}>
              <circle cx={sx} cy="86" r="13" fill={s.y === 1 ? "#15803D" : "#DC2626"} stroke="#FFFFFF" strokeWidth="2" />
              <text x={sx} y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">{s.y}</text>
              <text x={sx} y="114" textAnchor="middle" fontSize="9" fill="#475569">x={s.x}</text>
            </g>
          );
        })}

        {/* Resulting Split Nodes */}
        <rect x="118" y="142" width="212" height="60" rx="8" fill={hL === 0 ? "#F0FDF4" : "#FAF9F6"} stroke={hL === 0 ? "#15803D" : "#CBD5E1"} strokeWidth="2" />
        <text x="224" y="166" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Left Child (x &lt;= {thresh.toFixed(1)})</text>
        <text x="224" y="186" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">n={left.length} | H={hL.toFixed(3)} bits</text>

        <rect x="430" y="142" width="212" height="60" rx="8" fill={hR === 0 ? "#F0FDF4" : "#FAF9F6"} stroke={hR === 0 ? "#15803D" : "#CBD5E1"} strokeWidth="2" />
        <text x="536" y="166" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Right Child (x &gt; {thresh.toFixed(1)})</text>
        <text x="536" y="186" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">n={right.length} | H={hR.toFixed(3)} bits</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 15.4: Bias-Variance Tradeoff, Regularization & ROC-AUC Explorer
// ===========================================================================

const ROC_SCORES = [
  { s: 0.94, y: 1 }, { s: 0.88, y: 1 }, { s: 0.81, y: 0 }, { s: 0.74, y: 1 }, { s: 0.65, y: 1 },
  { s: 0.56, y: 0 }, { s: 0.44, y: 1 }, { s: 0.36, y: 0 }, { s: 0.21, y: 0 }, { s: 0.08, y: 0 },
];

export function BiasVarianceRocSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [degree, setDegree] = useState(4);
  const [lambda, setLambda] = useState(0.5);
  const [threshold, setThreshold] = useState(0.5);
  const { reset } = useSimClock(playing, speed, 1);

  const effComplexity = Math.max(1, degree - lambda * 1.4);
  const biasSq = Math.max(0.05, 0.95 * Math.exp(-0.55 * effComplexity));
  const variance = Math.min(1.1, 0.03 * Math.exp(0.45 * effComplexity));
  const regime = effComplexity < 2.2 ? "Underfitting" : effComplexity <= 5.2 ? "Balanced Fit" : "Overfitting";

  const tp = ROC_SCORES.filter((r) => r.s >= threshold && r.y === 1).length;
  const fp = ROC_SCORES.filter((r) => r.s >= threshold && r.y === 0).length;
  const fn = ROC_SCORES.filter((r) => r.s < threshold && r.y === 1).length;
  const tn = ROC_SCORES.filter((r) => r.s < threshold && r.y === 0).length;
  const prec = tp + fp > 0 ? tp / (tp + fp) : 1;
  const rec = tp + fn > 0 ? tp / (tp + fn) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;

  return (
    <AISimulationCard
      code="15.4"
      title="Bias-Variance Tradeoff, L2 Penalty & ROC Threshold"
      subtitle="Vary polynomial degree d and L2 regularization lambda to manage complexity, while sliding classification threshold to trace Precision, Recall, F1, and ROC."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setDegree(4); setLambda(0.5); setThreshold(0.5); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SimSlider label="Polynomial Degree d" value={degree} min={1} max={9} step={1} unit="" onChange={setDegree} />
          <SimSlider label="L2 Penalty lambda" value={lambda} min={0} max={3} step={0.2} unit="" decimals={1} onChange={setLambda} />
          <SimSlider label="Classifier Threshold" value={threshold} min={0.05} max={0.95} step={0.05} unit="" decimals={2} onChange={setThreshold} />
        </div>
      }
      formulaReadout={`E[Err] = Bias^2 (${biasSq.toFixed(2)}) + Var (${variance.toFixed(2)})  |  F1 = ${f1.toFixed(2)}  (TPR=${rec.toFixed(2)}, FPR=${fpr.toFixed(2)})`}
      metrics={[
        { label: "Fit Regime", value: regime, tone: regime === "Balanced Fit" ? "green" : "red" },
        { label: "Precision", value: `${(prec * 100).toFixed(0)}%`, tone: "cobalt" },
        { label: "Recall (TPR)", value: `${(rec * 100).toFixed(0)}%`, tone: "amber" },
        { label: "F1 Score", value: f1.toFixed(3), tone: f1 >= 0.75 ? "green" : "slate" },
      ]}
      explanation={`L2 regularization shrinks large polynomial weights, pulling an overfit degree-9 model back toward optimal test error. Raising decision threshold cuts false positives (higher precision) at the cost of missed positives (lower recall).`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Left: Bias-Variance Bars */}
        <rect x="34" y="24" width="330" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="199" y="46" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Bias^2 vs Variance ({regime})</text>
        {[
          { label: "Bias^2", val: biasSq, color: "#1B3B8C", x: 96 },
          { label: "Variance", val: variance, color: "#DC2626", x: 184 },
          { label: "Total Err", val: biasSq + variance, color: "#B45309", x: 272 },
        ].map((b) => {
          const h = Math.min(110, b.val * 64);
          return (
            <g key={b.label}>
              <rect x={b.x - 24} y={170 - h} width="48" height={h} rx="5" fill={b.color} />
              <text x={b.x} y={162 - h} textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#0F172A">{b.val.toFixed(2)}</text>
              <text x={b.x} y="186" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{b.label}</text>
            </g>
          );
        })}

        {/* Right: ROC Space */}
        <rect x="412" y="24" width="314" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="569" y="46" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">ROC Curve Operating Point</text>
        <line x1="454" y1="172" x2="684" y2="62" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
        <polyline points="454,172 454,128 500,106 500,84 546,62 684,62" fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <circle cx={454 + fpr * 230} cy={172 - rec * 110} r="8" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.2" />
        <text x="569" y="191" textAnchor="middle" fontSize="9.5" fill="#475569">FPR = {fpr.toFixed(2)}  |  TPR = {rec.toFixed(2)}</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 16.1: Single Perceptron vs. 2-Layer MLP on XOR
// ===========================================================================

export function PerceptronVsMlpXorSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [gate, setGate] = useState<"and" | "xor">("xor");
  const [model, setModel] = useState<"perceptron" | "mlp">("mlp");
  const { reset } = useSimClock(playing, speed, 1);

  const pts = [
    { x1: 0, x2: 0, y: 0 },
    { x1: 0, x2: 1, y: gate === "xor" ? 1 : 0 },
    { x1: 1, x2: 0, y: gate === "xor" ? 1 : 0 },
    { x1: 1, x2: 1, y: gate === "xor" ? 0 : 1 },
  ];

  const accuracy = gate === "and" ? "4 / 4 (100%)" : model === "perceptron" ? "3 / 4 (75% MAX)" : "4 / 4 (100%)";

  return (
    <AISimulationCard
      code="16.1"
      title="Single Perceptron vs. 2-Layer MLP on XOR"
      subtitle="Compare a single linear boundary against a 2-neuron hidden layer slicing the input plane cleanly for non-linear XOR."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={gate === "and"} onClick={() => setGate("and")}>AND Gate (Linear)</SimModeButton>
          <SimModeButton active={gate === "xor"} onClick={() => setGate("xor")}>XOR Gate (Non-Linear)</SimModeButton>
          <SimModeButton active={model === "perceptron"} onClick={() => setModel("perceptron")}>Single Perceptron</SimModeButton>
          <SimModeButton active={model === "mlp"} onClick={() => setModel("mlp")}>2-Layer MLP</SimModeButton>
        </div>
      }
      formulaReadout={`XOR = (x1 OR x2) AND NOT(x1 AND x2)  |  Accuracy: ${accuracy}`}
      metrics={[
        { label: "Target Gate", value: gate.toUpperCase(), tone: "cobalt" },
        { label: "Architecture", value: model === "mlp" ? "2-2-1 MLP" : "1 Perceptron", tone: "slate" },
        { label: "Accuracy", value: accuracy, tone: gate === "xor" && model === "perceptron" ? "red" : "green" },
        { label: "Separable?", value: gate === "and" ? "Linearly YES" : model === "mlp" ? "Hidden Band YES" : "Impossible", tone: gate === "xor" && model === "perceptron" ? "red" : "green" },
      ]}
      explanation={`A single perceptron can draw only one straight hyperplane, so no line in 2D separates (0,1)+(1,0) from (0,0)+(1,1). Adding two hidden neurons lets the network draw two parallel cuts and enclose the active XOR band exactly.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Input Space */}
        <rect x="240" y="24" width="280" height="176" rx="8" fill="#FAF9F6" stroke="#CBD5E1" />
        {model === "mlp" && gate === "xor" && (
          <polygon points="240,124 380,24 520,24 520,86 380,200 240,200" fill="#EFF4FC" opacity="0.9" />
        )}
        {gate === "and" && (
          <line x1="364" y1="24" x2="520" y2="128" stroke="#1B3B8C" strokeWidth="3" />
        )}
        {gate === "xor" && model === "perceptron" && (
          <line x1="260" y1="40" x2="500" y2="188" stroke="#DC2626" strokeWidth="3" strokeDasharray="6 4" />
        )}
        {gate === "xor" && model === "mlp" && (
          <>
            <line x1="240" y1="124" x2="380" y2="24" stroke="#1B3B8C" strokeWidth="2.8" />
            <line x1="380" y1="200" x2="520" y2="86" stroke="#1B3B8C" strokeWidth="2.8" />
          </>
        )}

        {pts.map((p) => {
          const cx = p.x1 === 0 ? 304 : 456;
          const cy = p.x2 === 0 ? 156 : 70;
          return (
            <g key={`${p.x1}-${p.x2}`}>
              <circle cx={cx} cy={cy} r="16" fill={p.y === 1 ? "#15803D" : "#DC2626"} stroke="#FFFFFF" strokeWidth="2.4" />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">{p.y}</text>
              <text x={cx} y={cy + 29} textAnchor="middle" fontSize="9.5" fill="#475569">({p.x1},{p.x2})</text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 16.2: Activation Function & Derivative Explorer
// ===========================================================================

type ActKind = "sigmoid" | "tanh" | "relu" | "leaky" | "gelu";

function evalAct(kind: ActKind, z: number): { g: number; gp: number } {
  if (kind === "sigmoid") {
    const s = 1 / (1 + Math.exp(-z));
    return { g: s, gp: s * (1 - s) };
  }
  if (kind === "tanh") {
    const t = Math.tanh(z);
    return { g: t, gp: 1 - t * t };
  }
  if (kind === "relu") return { g: Math.max(0, z), gp: z > 0 ? 1 : 0 };
  if (kind === "leaky") return { g: z > 0 ? z : 0.1 * z, gp: z > 0 ? 1 : 0.1 };
  // GELU approx via tanh
  const c = Math.sqrt(2 / Math.PI);
  const u = c * (z + 0.044715 * z * z * z);
  const th = Math.tanh(u);
  const g = 0.5 * z * (1 + th);
  const du = c * (1 + 3 * 0.044715 * z * z);
  const gp = 0.5 * (1 + th) + 0.5 * z * (1 - th * th) * du;
  return { g, gp };
}

export function ActivationDerivativeSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [act, setAct] = useState<ActKind>("sigmoid");
  const [zProbe, setZProbe] = useState(2.2);
  const { time, reset } = useSimClock(playing, speed, 1.0);

  const z = playing ? Math.sin(time) * 3.8 : zProbe;
  const cur = evalAct(act, z);
  const vanishing = Math.abs(cur.gp) < 0.12;
  const mx = (v: number) => 80 + ((v + 4) / 8) * 600;
  const my = (v: number) => 136 - v * 46;

  const gPath = Array.from({ length: 81 }, (_, i) => {
    const x = -4 + (i / 80) * 8;
    return `${i === 0 ? "M" : "L"} ${mx(x).toFixed(1)} ${Math.max(18, Math.min(208, my(evalAct(act, x).g))).toFixed(1)}`;
  }).join(" ");
  const gpPath = Array.from({ length: 81 }, (_, i) => {
    const x = -4 + (i / 80) * 8;
    return `${i === 0 ? "M" : "L"} ${mx(x).toFixed(1)} ${Math.max(18, Math.min(208, my(evalAct(act, x).gp))).toFixed(1)}`;
  }).join(" ");

  return (
    <AISimulationCard
      code="16.2"
      title="Activation Function & Derivative Explorer"
      subtitle="Compare g(z) and its gradient g'(z) across five non-linearities and inspect vanishing-gradient saturation zones."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setPlaying(false); setZProbe(2.2); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Activation g(z)", color: "#1B3B8C" },
        { label: "Derivative g'(z)", color: "#B45309" },
      ]}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["sigmoid", "tanh", "relu", "leaky", "gelu"] as const).map((k) => (
              <SimModeButton key={k} active={act === k} onClick={() => setAct(k)}>{k.toUpperCase()}</SimModeButton>
            ))}
          </div>
          <div className="w-full sm:w-56">
            <SimSlider label="Input Probe z" value={z} min={-4} max={4} step={0.1} unit="" decimals={1} onChange={(v) => { setPlaying(false); setZProbe(v); }} />
          </div>
        </div>
      }
      formulaReadout={`z = ${z.toFixed(1)}  |  g(z) = ${cur.g.toFixed(3)}  |  g'(z) = ${cur.gp.toFixed(3)}`}
      metrics={[
        { label: "Activation", value: act.toUpperCase(), tone: "cobalt" },
        { label: "g(z)", value: cur.g.toFixed(3), tone: "slate" },
        { label: "Slope g'(z)", value: cur.gp.toFixed(3), tone: vanishing ? "red" : "green" },
        { label: "Gradient Health", value: vanishing ? "Vanishing!" : "Healthy", tone: vanishing ? "red" : "green" },
      ]}
      explanation={`Sigmoid and Tanh saturate at large |z|, shrinking g'(z) near 0 and starving early layers of gradient signal. ReLU preserves slope 1 for all positive inputs, while Leaky ReLU and GELU prevent dead negative neurons completely.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="80" y1={my(0)} x2="680" y2={my(0)} stroke="#94A3B8" strokeWidth="1.2" />
        <line x1={mx(0)} y1="18" x2={mx(0)} y2="208" stroke="#94A3B8" strokeWidth="1.2" />
        <path d={gPath} fill="none" stroke="#1B3B8C" strokeWidth="2.8" />
        <path d={gpPath} fill="none" stroke="#B45309" strokeWidth="2.4" strokeDasharray="5 3" />
        <line x1={mx(z)} y1="18" x2={mx(z)} y2="208" stroke={vanishing ? "#DC2626" : "#15803D"} strokeWidth="1.8" strokeDasharray="3 3" />
        <circle cx={mx(z)} cy={Math.max(18, Math.min(208, my(cur.g)))} r="6" fill="#1B3B8C" />
        <circle cx={mx(z)} cy={Math.max(18, Math.min(208, my(cur.gp)))} r="6" fill={vanishing ? "#DC2626" : "#B45309"} />
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 16.3: Live Forward Pass & Backpropagation Chain-Rule Animator
// ===========================================================================

export function BackpropChainRuleSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [lr, setLr] = useState(0.5);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  // Exact 2-2-1 sigmoid backprop step for x=[0.8, 0.4], y=1
  const sig = (v: number) => 1 / (1 + Math.exp(-v));
  const w1 = 0.5;
  const w2 = -0.3;
  const w3 = 0.8;
  const x1 = 0.8;
  const x2 = 0.4;
  const h1 = sig(w1 * x1 + w2 * x2);
  const yHat = sig(w3 * h1);
  const loss = 0.5 * (yHat - 1) * (yHat - 1);
  const dOut = (yHat - 1) * yHat * (1 - yHat);
  const gradW3 = dOut * h1;
  const gradW1 = dOut * w3 * h1 * (1 - h1) * x1;
  const phase = Math.floor(time) % 3; // 0: forward, 1: backward delta, 2: weight update

  return (
    <AISimulationCard
      code="16.3"
      title="Forward Pass & Backpropagation Chain-Rule Animator"
      subtitle="Trace forward activation values, reverse error deltas delta^[l], and exact partial derivative updates dL/dw_ij."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Forward pass activation", color: "#1B3B8C" },
        { label: "Backward gradient delta", color: "#DC2626" },
        { label: "Weight update step", color: "#15803D" },
      ]}
      controls={<SimSlider label="Step Learning Rate" value={lr} min={0.1} max={1.5} step={0.1} unit="" decimals={1} onChange={setLr} />}
      formulaReadout={`dL/dw3 = ${gradW3.toFixed(4)}  |  w3_new = ${(w3 - lr * gradW3).toFixed(4)}  |  dL/dw1 = ${gradW1.toFixed(4)}`}
      metrics={[
        { label: "Phase", value: ["Forward", "Backprop", "Update"][phase] ?? "Forward", tone: phase === 1 ? "red" : phase === 2 ? "green" : "cobalt" },
        { label: "Pred y_hat", value: yHat.toFixed(3), tone: "slate" },
        { label: "MSE Loss", value: loss.toFixed(3), tone: "amber" },
        { label: "Output delta", value: dOut.toFixed(4), tone: "red" },
      ]}
      explanation={`Backpropagation applies the chain rule right-to-left: the output delta multiplies downstream error by sigmoid'(z), then flows backwards through w3 into hidden unit h1 to compute exact gradients without redundant recomputation.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Edges */}
        <line x1="160" y1="68" x2="360" y2="112" stroke={phase === 1 ? "#DC2626" : "#1B3B8C"} strokeWidth="2.8" />
        <line x1="160" y1="158" x2="360" y2="112" stroke="#94A3B8" strokeWidth="2" />
        <line x1="400" y1="112" x2="584" y2="112" stroke={phase === 1 ? "#DC2626" : phase === 2 ? "#15803D" : "#1B3B8C"} strokeWidth="3.5" />

        {/* Nodes */}
        {[
          { cx: 140, cy: 68, lbl: `x1=${x1}`, col: "#1B3B8C" },
          { cx: 140, cy: 158, lbl: `x2=${x2}`, col: "#475569" },
          { cx: 380, cy: 112, lbl: `h1=${h1.toFixed(2)}`, col: "#1B3B8C" },
          { cx: 608, cy: 112, lbl: `y=${yHat.toFixed(2)}`, col: phase === 1 ? "#DC2626" : "#15803D" },
        ].map((n) => (
          <g key={n.lbl}>
            <circle cx={n.cx} cy={n.cy} r="28" fill="#FAF9F6" stroke={n.col} strokeWidth="2.6" />
            <text x={n.cx} y={n.cy + 4} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">{n.lbl}</text>
          </g>
        ))}

        {/* Edge Labels */}
        <text x="260" y="76" fontSize="10" fontFamily="monospace" fontWeight="700" fill={phase === 1 ? "#DC2626" : "#1B3B8C"}>
          {phase === 1 ? `dL/dw1=${gradW1.toFixed(3)}` : `w1=${(phase === 2 ? w1 - lr * gradW1 : w1).toFixed(3)}`}
        </text>
        <text x="492" y="96" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill={phase === 1 ? "#DC2626" : phase === 2 ? "#15803D" : "#1B3B8C"}>
          {phase === 1 ? `dL/dw3=${gradW3.toFixed(3)}` : `w3=${(phase === 2 ? w3 - lr * gradW3 : w3).toFixed(3)}`}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 16.4: Optimizer Race (SGD vs Momentum vs RMSProp vs Adam) & Dropout Lab
// ===========================================================================

export function OptimizerRaceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [dropoutP, setDropoutP] = useState(0.3);
  const { time, reset } = useSimClock(playing, speed, 2.0);

  const traces = useMemo(() => {
    const grad = (x: number, y: number): [number, number] => [0.5 * x, 6.0 * y];
    const run = (kind: "sgd" | "mom" | "rms" | "adam") => {
      let x = -4.2;
      let y = 1.6;
      let vx = 0; let vy = 0; let sx = 0; let sy = 0;
      const pts = [{ x, y }];
      for (let t = 1; t <= 28; t++) {
        const [gx, gy] = grad(x, y);
        if (kind === "sgd") {
          x -= 0.25 * gx; y -= 0.25 * gy;
        } else if (kind === "mom") {
          vx = 0.7 * vx - 0.14 * gx; vy = 0.7 * vy - 0.14 * gy;
          x += vx; y += vy;
        } else if (kind === "rms") {
          sx = 0.9 * sx + 0.1 * gx * gx; sy = 0.9 * sy + 0.1 * gy * gy;
          x -= (0.32 * gx) / (Math.sqrt(sx) + 1e-6);
          y -= (0.32 * gy) / (Math.sqrt(sy) + 1e-6);
        } else {
          vx = 0.8 * vx + 0.2 * gx; vy = 0.8 * vy + 0.2 * gy;
          sx = 0.9 * sx + 0.1 * gx * gx; sy = 0.9 * sy + 0.1 * gy * gy;
          const mhx = vx / (1 - Math.pow(0.8, t)); const mhy = vy / (1 - Math.pow(0.8, t));
          const vhx = sx / (1 - Math.pow(0.9, t)); const vhy = sy / (1 - Math.pow(0.9, t));
          x -= (0.38 * mhx) / (Math.sqrt(vhx) + 1e-6);
          y -= (0.38 * mhy) / (Math.sqrt(vhy) + 1e-6);
        }
        pts.push({ x, y });
      }
      return pts;
    };
    return { sgd: run("sgd"), mom: run("mom"), rms: run("rms"), adam: run("adam") };
  }, []);

  const step = Math.min(28, Math.floor(time));
  const mx = (x: number) => 260 + x * 46;
  const my = (y: number) => 116 - y * 44;
  const toLine = (pts: Array<{ x: number; y: number }>) => pts.slice(0, step + 1).map((p) => `${mx(p.x).toFixed(1)},${my(p.y).toFixed(1)}`).join(" ");
  const activeCount = Math.round(8 * (1 - dropoutP));

  return (
    <AISimulationCard
      code="16.4"
      title="Optimizer Race (SGD, Momentum, RMSProp, Adam) & Dropout"
      subtitle="Compare four optimizers descending a steep canyon ravine alongside live inverted-dropout neuron masking."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "SGD (oscillates)", color: "#DC2626" },
        { label: "Momentum", color: "#B45309" },
        { label: "RMSProp", color: "#1B3B8C" },
        { label: "Adam", color: "#15803D" },
      ]}
      controls={<SimSlider label="Dropout Rate p (masking)" value={dropoutP} min={0} max={0.7} step={0.1} unit="" decimals={1} onChange={setDropoutP} />}
      formulaReadout={`Step ${step}/28  |  Adam dist = ${Math.hypot(traces.adam[step].x, traces.adam[step].y).toFixed(2)}  |  Dropout keep = ${activeCount}/8`}
      metrics={[
        { label: "SGD Dist", value: Math.hypot(traces.sgd[step].x, traces.sgd[step].y).toFixed(2), tone: "red" },
        { label: "Momentum Dist", value: Math.hypot(traces.mom[step].x, traces.mom[step].y).toFixed(2), tone: "amber" },
        { label: "Adam Dist", value: Math.hypot(traces.adam[step].x, traces.adam[step].y).toFixed(2), tone: "green" },
        { label: "Scale Factor", value: `${(1 / Math.max(0.1, 1 - dropoutP)).toFixed(2)}x`, tone: "cobalt" },
      ]}
      explanation={`Plain SGD zig-zags vertically across steep canyon walls. Adaptive optimizers (RMSProp, Adam) normalize gradient magnitudes per axis so vertical bounces shrink and horizontal progress toward (0,0) accelerates smoothly.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {[0.8, 2, 4, 8].map((lvl) => (
          <ellipse key={lvl} cx={mx(0)} cy={my(0)} rx={Math.sqrt(lvl / 0.25) * 46} ry={Math.sqrt(lvl / 3) * 44} fill="none" stroke="#E2E8F0" strokeWidth="1.2" />
        ))}
        <polyline points={toLine(traces.sgd)} fill="none" stroke="#DC2626" strokeWidth="2" />
        <polyline points={toLine(traces.mom)} fill="none" stroke="#B45309" strokeWidth="2.2" />
        <polyline points={toLine(traces.rms)} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />
        <polyline points={toLine(traces.adam)} fill="none" stroke="#15803D" strokeWidth="2.8" />
        <circle cx={mx(0)} cy={my(0)} r="5" fill="#15803D" />

        {/* Dropout mask panel */}
        <rect x="546" y="24" width="186" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="639" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Dropout Layer (p={dropoutP.toFixed(1)})</text>
        {Array.from({ length: 8 }, (_, i) => {
          const alive = i < activeCount;
          const cx = 602 + (i % 2) * 74;
          const cy = 76 + Math.floor(i / 2) * 32;
          return <circle key={i} cx={cx} cy={cy} r="11" fill={alive ? "#1B3B8C" : "#FEF2F2"} stroke={alive ? "#1B3B8C" : "#DC2626"} strokeDasharray={alive ? undefined : "3 2"} strokeWidth="2" />;
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 17.1: 2D Spatial Convolution Sliding-Kernel Lab
// ===========================================================================

const CONV_IMG = [
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0],
];

const CONV_KERNELS: Record<string, { label: string; k: number[][] }> = {
  sobel: { label: "Vertical Edge (Sobel)", k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  blur: { label: "Box Blur (sum)", k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
  sharpen: { label: "Sharpen", k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
};

export function ConvolutionKernelSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [kKey, setKKey] = useState<"sobel" | "blur" | "sharpen">("sobel");
  const [stride, setStride] = useState<1 | 2>(1);
  const [pad, setPad] = useState<0 | 1>(0);
  const { time, reset } = useSimClock(playing, speed, 1.8);

  const kernel = CONV_KERNELS[kKey]?.k ?? CONV_KERNELS.sobel.k;
  const outDim = Math.floor((6 - 3 + 2 * pad) / stride) + 1;

  const padded = useMemo(() => {
    const dim = 6 + 2 * pad;
    return Array.from({ length: dim }, (_, r) =>
      Array.from({ length: dim }, (_, c) => {
        const ir = r - pad;
        const ic = c - pad;
        return ir >= 0 && ir < 6 && ic >= 0 && ic < 6 ? CONV_IMG[ir][ic] : 0;
      })
    );
  }, [pad]);

  const outGrid = useMemo(() => {
    return Array.from({ length: outDim }, (_, r) =>
      Array.from({ length: outDim }, (_, c) => {
        let sum = 0;
        for (let dr = 0; dr < 3; dr++) {
          for (let dc = 0; dc < 3; dc++) sum += padded[r * stride + dr][c * stride + dc] * kernel[dr][dc];
        }
        return sum;
      })
    );
  }, [padded, outDim, stride, kernel]);

  const posIdx = Math.floor(time) % (outDim * outDim);
  const outR = Math.floor(posIdx / outDim);
  const outC = posIdx % outDim;
  const curVal = outGrid[outR]?.[outC] ?? 0;

  const sz = 24;
  return (
    <AISimulationCard
      code="17.1"
      title="2D Spatial Convolution Sliding-Kernel Lab"
      subtitle="Slide a 3x3 kernel across a vertical-edge image with adjustable stride S and padding P, computing exact output dimensions."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          {(["sobel", "blur", "sharpen"] as const).map((k) => (
            <SimModeButton key={k} active={kKey === k} onClick={() => { setKKey(k); reset(); }}>{CONV_KERNELS[k]?.label}</SimModeButton>
          ))}
          <SimModeButton active={stride === 2} onClick={() => { setStride((s) => (s === 1 ? 2 : 1)); reset(); }}>Stride S={stride}</SimModeButton>
          <SimModeButton active={pad === 1} onClick={() => { setPad((p) => (p === 0 ? 1 : 0)); reset(); }}>Pad P={pad}</SimModeButton>
        </div>
      }
      formulaReadout={`O = floor((6 - 3 + 2*${pad})/${stride}) + 1 = ${outDim}  |  Out[${outR},${outC}] = ${curVal}`}
      metrics={[
        { label: "Output Shape", value: `${outDim} x ${outDim}`, tone: "cobalt" },
        { label: "Active Cell", value: `(${outR}, ${outC})`, tone: "amber" },
        { label: "Dot Product", value: `${curVal}`, tone: curVal !== 0 ? "green" : "slate" },
        { label: "Kernel Size", value: "3 x 3", tone: "slate" },
      ]}
      explanation={`The Sobel vertical edge filter produces strong negative spikes right along the 1 -> 0 boundary column while outputting zero across flat regions—capturing spatial edges using only 9 shared weights.`}
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Input Grid */}
        <g transform="translate(56, 20)">
          <text x={((6 + 2 * pad) * sz) / 2} y="-4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Input ({6 + 2 * pad}x{6 + 2 * pad})</text>
          {padded.map((row, r) =>
            row.map((v, c) => {
              const inWin = r >= outR * stride && r < outR * stride + 3 && c >= outC * stride && c < outC * stride + 3;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={c * sz} y={r * sz} width={sz - 1} height={sz - 1} fill={v ? "#DBEAFE" : "#FAF9F6"} stroke={inWin ? "#1B3B8C" : "#CBD5E1"} strokeWidth={inWin ? 2 : 0.8} />
                  <text x={c * sz + sz / 2} y={r * sz + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">{v}</text>
                </g>
              );
            })
          )}
        </g>

        {/* Kernel */}
        <g transform="translate(332, 68)">
          <text x="36" y="-8" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">3x3 Kernel</text>
          {kernel.map((row, r) =>
            row.map((v, c) => (
              <g key={`${r}-${c}`}>
                <rect x={c * sz} y={r * sz} width={sz - 1} height={sz - 1} fill="#FFFBEB" stroke="#B45309" strokeWidth="1.2" />
                <text x={c * sz + sz / 2} y={r * sz + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">{v}</text>
              </g>
            ))
          )}
        </g>

        {/* Output Map */}
        <g transform="translate(500, 34)">
          <text x={(outDim * 28) / 2} y="-10" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Feature Map ({outDim}x{outDim})</text>
          {outGrid.map((row, r) =>
            row.map((v, c) => {
              const isAct = r === outR && c === outC;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={c * 28} y={r * 28} width="26" height="26" rx="3" fill={isAct ? "#15803D" : v !== 0 ? "#F0FDF4" : "#FAF9F6"} stroke={isAct ? "#0F172A" : "#CBD5E1"} strokeWidth={isAct ? 2 : 1} />
                  <text x={c * 28 + 13} y={r * 28 + 17} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={isAct ? "#FFFFFF" : "#0F172A"}>{v}</text>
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
// 17.2: Max/Average Pooling & Receptive Field Visualizer
// ===========================================================================

const RF_INPUT = [
  [2, 5, 1, 0, 3, 4],
  [1, 8, 2, 1, 6, 2],
  [0, 3, 9, 4, 2, 1],
  [4, 2, 1, 7, 5, 0],
  [3, 1, 0, 2, 8, 3],
  [1, 0, 2, 1, 4, 9],
];

export function PoolingReceptiveFieldSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [poolMode, setPoolMode] = useState<"max" | "avg">("max");
  const [sel, setSel] = useState<[number, number]>([0, 0]);
  const { reset } = useSimClock(playing, speed, 1);

  const conv4 = useMemo(() =>
    Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => {
        let mx = -Infinity;
        for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) mx = Math.max(mx, RF_INPUT[r + dr][c + dc]);
        return mx;
      })
    ), []);

  const pool2 = useMemo(() =>
    Array.from({ length: 2 }, (_, r) =>
      Array.from({ length: 2 }, (_, c) => {
        const vals = [conv4[r * 2][c * 2], conv4[r * 2][c * 2 + 1], conv4[r * 2 + 1][c * 2], conv4[r * 2 + 1][c * 2 + 1]];
        return poolMode === "max" ? Math.max(...vals) : vals.reduce((a, b) => a + b, 0) / 4;
      })
    ), [conv4, poolMode]);

  const rfR0 = sel[0] * 2;
  const rfC0 = sel[1] * 2;

  return (
    <AISimulationCard
      code="17.2"
      title="Max/Avg Pooling & Effective Receptive Field"
      subtitle="Click any 2x2 pooled output cell to trace its exact 4x4 effective receptive field across the 3x3 conv and raw input image."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setSel([0, 0]); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={poolMode === "max"} onClick={() => setPoolMode("max")}>Max Pooling</SimModeButton>
          <SimModeButton active={poolMode === "avg"} onClick={() => setPoolMode("avg")}>Average Pooling</SimModeButton>
        </div>
      }
      formulaReadout={`Pooled[${sel[0]},${sel[1]}] = ${pool2[sel[0]][sel[1]].toFixed(1)}  |  Receptive Field = 4 x 4 input pixels`}
      metrics={[
        { label: "Pool Mode", value: poolMode.toUpperCase(), tone: "cobalt" },
        { label: "Selected Unit", value: `(${sel[0]}, ${sel[1]})`, tone: "amber" },
        { label: "Pooled Value", value: pool2[sel[0]][sel[1]].toFixed(1), tone: "green" },
        { label: "RF Coverage", value: "16 / 36 pixels", tone: "slate" },
      ]}
      explanation={`Stacking a 3x3 convolution followed by a 2x2 pooling window expands each output neuron's receptive field from 3x3 up to 4x4 on the input image—letting deep CNN layers recognize whole objects rather than isolated edges.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* 6x6 Input */}
        <g transform="translate(80, 26)">
          <text x="84" y="-8" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Input (6x6)</text>
          {RF_INPUT.map((row, r) =>
            row.map((v, c) => {
              const inRf = r >= rfR0 && r < rfR0 + 4 && c >= rfC0 && c < rfC0 + 4;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={c * 28} y={r * 28} width="26" height="26" fill={inRf ? "#EFF4FC" : "#FAF9F6"} stroke={inRf ? "#1B3B8C" : "#CBD5E1"} strokeWidth={inRf ? 2 : 0.8} />
                  <text x={c * 28 + 13} y={r * 28 + 17} textAnchor="middle" fontSize="10" fontWeight="700" fill={inRf ? "#1B3B8C" : "#475569"}>{v}</text>
                </g>
              );
            })
          )}
        </g>

        {/* 4x4 Conv */}
        <g transform="translate(332, 54)">
          <text x="56" y="-8" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">Conv 3x3 (4x4)</text>
          {conv4.map((row, r) =>
            row.map((v, c) => {
              const inPool = r >= sel[0] * 2 && r < sel[0] * 2 + 2 && c >= sel[1] * 2 && c < sel[1] * 2 + 2;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={c * 28} y={r * 28} width="26" height="26" fill={inPool ? "#FFFBEB" : "#FAF9F6"} stroke={inPool ? "#B45309" : "#CBD5E1"} strokeWidth={inPool ? 2 : 0.8} />
                  <text x={c * 28 + 13} y={r * 28 + 17} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">{v}</text>
                </g>
              );
            })
          )}
        </g>

        {/* 2x2 Pool (clickable) */}
        <g transform="translate(544, 72)">
          <text x="48" y="-12" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Pool 2x2 (click)</text>
          {pool2.map((row, r) =>
            row.map((v, c) => {
              const isSel = r === sel[0] && c === sel[1];
              return (
                <g key={`${r}-${c}`} onClick={() => setSel([r, c])} style={{ cursor: "pointer" }}>
                  <rect x={c * 48} y={r * 48} width="44" height="44" rx="6" fill={isSel ? "#15803D" : "#F0FDF4"} stroke="#15803D" strokeWidth="2.2" />
                  <text x={c * 48 + 22} y={r * 48 + 27} textAnchor="middle" fontSize="12" fontWeight="700" fill={isSel ? "#FFFFFF" : "#15803D"}>{v.toFixed(1)}</text>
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
// 17.3: Residual Skip Connection (F(x) + x) Gradient-Flow Lab
// ===========================================================================

export function ResidualGradientFlowSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [depth, setDepth] = useState(20);
  const { reset } = useSimClock(playing, speed, 1);

  const plainMags = Array.from({ length: depth }, (_, i) => Math.pow(0.76, depth - 1 - i));
  const resnetMags = Array.from({ length: depth }, (_, i) => 0.72 + 0.25 * Math.pow(0.95, depth - 1 - i));
  const bw = Math.max(8, Math.floor(600 / depth));

  return (
    <AISimulationCard
      code="17.3"
      title="Residual Skip Connection Gradient-Flow Lab"
      subtitle="Slide network depth L from 4 to 32 layers to contrast vanishing gradients in Plain CNNs against identity skip highways in ResNets."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setDepth(20); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "ResNet F(x) + x (stable)", color: "#15803D" },
        { label: "Plain Net (vanishing)", color: "#DC2626" },
      ]}
      controls={<SimSlider label="Network Depth L" value={depth} min={4} max={32} step={2} unit="layers" onChange={setDepth} />}
      formulaReadout={`Layer-1 Grad: Plain ~ ${plainMags[0].toExponential(2)}  vs  ResNet ~ ${resnetMags[0].toFixed(3)}`}
      metrics={[
        { label: "Total Depth", value: `${depth} layers`, tone: "cobalt" },
        { label: "Plain Layer-1", value: plainMags[0].toExponential(2), tone: plainMags[0] < 0.05 ? "red" : "amber" },
        { label: "ResNet Layer-1", value: resnetMags[0].toFixed(3), tone: "green" },
        { label: "Skip Benefit", value: `${(resnetMags[0] / Math.max(1e-8, plainMags[0])).toFixed(0)}x`, tone: "green" },
      ]}
      explanation={`Identity skip connections add a '+1' term to the chain-rule derivative: d(F(x)+x)/dx = 1 + F'(x). Even when F'(x) shrinks near zero, gradients flow unimpeded backward to Layer 1 across dozens or hundreds of layers.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="76" y1="186" x2="690" y2="186" stroke="#94A3B8" strokeWidth="1.4" />
        {plainMags.map((pm, i) => {
          const rm = resnetMags[i];
          const x = 80 + i * bw;
          return (
            <g key={i}>
              <rect x={x} y={186 - rm * 136} width={Math.max(4, bw - 3)} height={rm * 136} fill="#15803D" opacity="0.35" />
              <rect x={x} y={186 - pm * 136} width={Math.max(4, bw - 3)} height={Math.max(2, pm * 136)} fill="#DC2626" />
            </g>
          );
        })}
        <text x="80" y="206" fontSize="9.5" fill="#475569">Layer 1 (Input)</text>
        <text x="680" y="206" textAnchor="end" fontSize="9.5" fill="#475569">Layer {depth} (Output)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 17.4: Transfer Learning & Data Augmentation Studio
// ===========================================================================

export function TransferAugmentationSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [fineTune, setFineTune] = useState(true);
  const [augFlip, setAugFlip] = useState(true);
  const [augCrop, setAugCrop] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 2.0);

  const augCount = (augFlip ? 1 : 0) + (augCrop ? 1 : 0);
  const curves = useMemo(() => {
    const tr: number[] = [];
    const val: number[] = [];
    for (let e = 0; e <= 20; e++) {
      const base = fineTune ? 0.62 + 0.35 * (1 - Math.exp(-e / 4.5)) : 0.58 + 0.25 * (1 - Math.exp(-e / 4.0));
      const overfit = fineTune ? Math.max(0, (e - 5) * (0.011 - augCount * 0.0045)) : Math.max(0, (e - 8) * 0.003);
      tr.push(Math.min(0.99, base + overfit * 0.4));
      val.push(Math.max(0.55, Math.min(0.96, base - overfit * 0.85)));
    }
    return { tr, val };
  }, [fineTune, augCount]);

  const ep = Math.min(20, Math.floor(time));
  const mx = (e: number) => 66 + (e / 20) * 630;
  const my = (v: number) => 190 - ((v - 0.5) / 0.5) * 146;
  const gap = (curves.tr[ep] - curves.val[ep]) * 100;

  return (
    <AISimulationCard
      code="17.4"
      title="Transfer Learning & Data Augmentation Studio"
      subtitle="Compare a frozen pretrained backbone against fine-tuning top layers while toggling augmentations to close the validation gap."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Training Accuracy", color: "#1B3B8C" },
        { label: "Validation Accuracy", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={!fineTune} onClick={() => { setFineTune(false); reset(); }}>Frozen Backbone</SimModeButton>
          <SimModeButton active={fineTune} onClick={() => { setFineTune(true); reset(); }}>Fine-Tune Top Layers</SimModeButton>
          <SimModeButton active={augFlip} onClick={() => setAugFlip((v) => !v)}>Horizontal Flip: {augFlip ? "ON" : "OFF"}</SimModeButton>
          <SimModeButton active={augCrop} onClick={() => setAugCrop((v) => !v)}>Random Crop: {augCrop ? "ON" : "OFF"}</SimModeButton>
        </div>
      }
      formulaReadout={`Epoch ${ep}/20  |  Train=${(curves.tr[ep] * 100).toFixed(1)}%  |  Val=${(curves.val[ep] * 100).toFixed(1)}%  |  Gap=${gap.toFixed(1)}%`}
      metrics={[
        { label: "Epoch", value: `${ep} / 20`, tone: "cobalt" },
        { label: "Train Acc", value: `${(curves.tr[ep] * 100).toFixed(1)}%`, tone: "slate" },
        { label: "Val Acc", value: `${(curves.val[ep] * 100).toFixed(1)}%`, tone: "green" },
        { label: "Overfit Gap", value: `${gap.toFixed(1)}%`, tone: gap > 8 ? "red" : "green" },
      ]}
      explanation={`Fine-tuning unlocks higher peak accuracy than a frozen feature extractor, but without data augmentation (flip + crop) the extra trainable capacity memorizes training pixels and widens the train-val generalization gap.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="66" y1="190" x2="696" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="66" y1="44" x2="66" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        <polyline points={curves.tr.slice(0, ep + 1).map((v, i) => `${mx(i)},${my(v)}`).join(" ")} fill="none" stroke="#1B3B8C" strokeWidth="2.4" />
        <polyline points={curves.val.slice(0, ep + 1).map((v, i) => `${mx(i)},${my(v)}`).join(" ")} fill="none" stroke="#15803D" strokeWidth="2.6" />
        <text x="380" y="212" textAnchor="middle" fontSize="10" fill="#475569">Training epoch (0 to 20)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 18.1: Scaled Dot-Product Attention (Q, K, V) Matrix Explorer
// ===========================================================================

const ATT_TOKENS = ["The", "cat", "chased", "mice"];
const ATT_RAW_SCORES = [
  [1.2, 2.8, 0.6, 0.2],
  [0.5, 4.1, 2.2, 0.9],
  [0.4, 3.6, 1.5, 3.9],
  [0.2, 1.4, 3.2, 3.5],
];

export function ScaledDotProductAttentionSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [qIdx, setQIdx] = useState(2);
  const [useScale, setUseScale] = useState(true);
  const { reset } = useSimClock(playing, speed, 1);

  const scaleDiv = useScale ? 1 : 0.22; // unscaled at large d_k=64 multiplies logits ~8x -> softmax saturation
  const logits = ATT_RAW_SCORES[qIdx].map((s) => s / scaleDiv);
  const maxL = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxL));
  const denom = exps.reduce((a, b) => a + b, 0);
  const weights = exps.map((e) => e / denom);

  return (
    <AISimulationCard
      code="18.1"
      title="Scaled Dot-Product Attention (Q, K, V) Explorer"
      subtitle="Select a query token to inspect softmax attention weights and toggle 1/sqrt(d_k) scaling to observe saturation collapse."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setQIdx(2); setUseScale(true); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          {ATT_TOKENS.map((t, i) => (
            <SimModeButton key={t} active={qIdx === i} onClick={() => setQIdx(i)}>Query: &quot;{t}&quot;</SimModeButton>
          ))}
          <SimModeButton active={!useScale} onClick={() => setUseScale((v) => !v)}>
            Scale 1/sqrt(d_k): {useScale ? "ON" : "OFF (Saturated!)"}
          </SimModeButton>
        </div>
      }
      formulaReadout={`Attn(Q,K,V) = softmax(QK^T ${useScale ? "/ sqrt(d_k)" : "(UNSCALED)"}) * V`}
      metrics={[
        { label: "Query Token", value: ATT_TOKENS[qIdx], tone: "cobalt" },
        { label: "Top Weight", value: `${(Math.max(...weights) * 100).toFixed(1)}%`, tone: useScale ? "green" : "red" },
        { label: "Scaling", value: useScale ? "ON" : "OFF", tone: useScale ? "green" : "red" },
        { label: "Entropy", value: useScale ? "Balanced" : "Collapsed", tone: useScale ? "cobalt" : "red" },
      ]}
      explanation={`When embedding dimension d_k is large, unscaled dot products grow huge in magnitude, pushing softmax into near-one-hot saturation where gradients vanish. Dividing by sqrt(d_k) restores smooth, trainable attention weights.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {ATT_TOKENS.map((tok, i) => {
          const w = weights[i];
          const x = 110 + i * 146;
          return (
            <g key={tok}>
              <rect x={x} y="44" width="112" height="44" rx="8" fill={i === qIdx ? "#EFF4FC" : "#FAF9F6"} stroke={i === qIdx ? "#1B3B8C" : "#CBD5E1"} strokeWidth={i === qIdx ? 2.4 : 1.4} />
              <text x={x + 56} y="70" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">{tok}</text>

              <rect x={x} y="114" width="112" height="72" rx="6" fill="#FAF9F6" stroke="#E2E8F0" />
              <rect x={x} y={186 - w * 72} width="112" height={Math.max(4, w * 72)} rx="6" fill={useScale ? "#1B3B8C" : "#DC2626"} />
              <text x={x + 56} y="106" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">{(w * 100).toFixed(1)}%</text>
            </g>
          );
        })}
        <text x="380" y="212" textAnchor="middle" fontSize="10" fill="#475569">
          Softmax attention distribution for query &quot;{ATT_TOKENS[qIdx]}&quot; across all 4 keys.
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 18.2: Multi-Head Attention & Vision Transformer (ViT) Patch Tokenizer
// ===========================================================================

export function MultiHeadVitSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"mha" | "vit">("vit");
  const [patchSize, setPatchSize] = useState<2 | 4>(2);
  const { time, reset } = useSimClock(playing, speed, 1.0);

  const count = patchSize === 2 ? 4 : 16;
  const cols = Math.sqrt(count);
  const activePatch = Math.floor(time) % count;

  return (
    <AISimulationCard
      code="18.2"
      title="Multi-Head Attention & ViT Patch Tokenizer"
      subtitle="Switch between specialized attention heads (syntax, subject-verb, semantics) and Vision Transformer image patch flattening with [CLS]."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={mode === "vit"} onClick={() => setMode("vit")}>ViT Patch Tokenizer</SimModeButton>
          <SimModeButton active={mode === "mha"} onClick={() => setMode("mha")}>Multi-Head Patterns</SimModeButton>
          {mode === "vit" && (
            <>
              <SimModeButton active={patchSize === 2} onClick={() => { setPatchSize(2); reset(); }}>2x2 = 4 Patches</SimModeButton>
              <SimModeButton active={patchSize === 4} onClick={() => { setPatchSize(4); reset(); }}>4x4 = 16 Patches</SimModeButton>
            </>
          )}
        </div>
      }
      formulaReadout={mode === "vit" ? `Seq Len = ${count} patches + 1 [CLS] = ${count + 1} tokens  |  Self-Attn O(N^2)` : "MultiHead(Q,K,V) = Concat(head_1, head_2, head_3) * W_O"}
      metrics={[
        { label: "Mode", value: mode.toUpperCase(), tone: "cobalt" },
        { label: mode === "vit" ? "Token Count" : "Active Heads", value: mode === "vit" ? `${count + 1} tokens` : "3 heads", tone: "green" },
        { label: "Attention Pairs", value: mode === "vit" ? `${(count + 1) * (count + 1)}` : "16 per head", tone: "amber" },
        { label: "Pos Encoding", value: "Added per patch", tone: "slate" },
      ]}
      explanation={`Vision Transformers slice an image into non-overlapping patches, flatten them into linear embeddings, prepend a learnable [CLS] token, and add positional embeddings so global self-attention can correlate distant regions from layer 1.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "vit" ? (
          <g>
            {/* Image Grid */}
            <g transform="translate(96, 36)">
              {Array.from({ length: count }, (_, i) => {
                const r = Math.floor(i / cols);
                const c = i % cols;
                const sz = 148 / cols;
                const act = i === activePatch;
                return (
                  <g key={i}>
                    <rect x={c * sz} y={r * sz} width={sz - 2} height={sz - 2} rx="4" fill={act ? "#EFF4FC" : "#FAF9F6"} stroke={act ? "#1B3B8C" : "#94A3B8"} strokeWidth={act ? 2.4 : 1.2} />
                    <text x={c * sz + sz / 2} y={r * sz + sz / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">P{i + 1}</text>
                  </g>
                );
              })}
            </g>
            {/* Token Sequence */}
            <text x="512" y="54" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">Flattened Sequence + Pos Embed</text>
            <rect x="312" y="88" width="54" height="36" rx="6" fill="#15803D" />
            <text x="339" y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">[CLS]</text>
            {Array.from({ length: Math.min(8, count) }, (_, i) => (
              <g key={i}>
                <rect x={374 + i * 44} y="88" width="38" height="36" rx="6" fill={i === activePatch % 8 ? "#1B3B8C" : "#EFF4FC"} stroke="#1B3B8C" />
                <text x={393 + i * 44} y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={i === activePatch % 8 ? "#FFFFFF" : "#1B3B8C"}>P{i + 1}</text>
                <text x={393 + i * 44} y="142" textAnchor="middle" fontSize="8.5" fill="#475569">+{i + 1}</text>
              </g>
            ))}
          </g>
        ) : (
          <g>
            {[
              { name: "Head 1: Local Syntax", col: "#1B3B8C", desc: "Links adjacent determiner -> noun", x: 140 },
              { name: "Head 2: Verb Subject", col: "#15803D", desc: "Links 'chased' -> 'cat'", x: 380 },
              { name: "Head 3: Direct Object", col: "#B45309", desc: "Links 'chased' -> 'mice'", x: 620 },
            ].map((h) => (
              <g key={h.name}>
                <rect x={h.x - 104} y="34" width="208" height="156" rx="8" fill="#FAF9F6" stroke={h.col} strokeWidth="2" />
                <text x={h.x} y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill={h.col}>{h.name}</text>
                <text x={h.x} y="108" textAnchor="middle" fontSize="10" fill="#475569">{h.desc}</text>
                <rect x={h.x - 66} y="132" width="132" height="24" rx="5" fill={h.col} opacity="0.18" />
                <text x={h.x} y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={h.col}>Distinct subspace W_q, W_k</text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 18.3: LIME & SHAP Feature Attribution Explorer
// ===========================================================================

export function LimeShapExplorerSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [income, setIncome] = useState(0.2);
  const [credit, setCredit] = useState(0.18);
  const [debt, setDebt] = useState(-0.14);
  const [tenure, setTenure] = useState(0.08);
  const [missed, setMissed] = useState(-0.12);
  const { reset } = useSimClock(playing, speed, 1);

  const base = 0.5;
  const items = [
    { name: "Income", phi: income },
    { name: "Credit Score", phi: credit },
    { name: "Debt Ratio", phi: debt },
    { name: "Account Tenure", phi: tenure },
    { name: "Missed Pay", phi: missed },
  ];
  const pred = Math.max(0.01, Math.min(0.99, base + items.reduce((s, x) => s + x.phi, 0)));

  return (
    <AISimulationCard
      code="18.3"
      title="LIME & SHAP Additive Attribution Waterfall"
      subtitle="Adjust five local Shapley contributions phi_i to see how exact additive explanations bridge the base value (0.50) to prediction f(x)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setIncome(0.2); setCredit(0.18); setDebt(-0.14); setTenure(0.08); setMissed(-0.12); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <SimSlider label="Income phi_1" value={income} min={-0.3} max={0.3} step={0.02} unit="" decimals={2} onChange={setIncome} />
          <SimSlider label="Credit phi_2" value={credit} min={-0.3} max={0.3} step={0.02} unit="" decimals={2} onChange={setCredit} />
          <SimSlider label="Debt phi_3" value={debt} min={-0.3} max={0.3} step={0.02} unit="" decimals={2} onChange={setDebt} />
        </div>
      }
      formulaReadout={`f(x) = E[f] + sum phi_i = 0.50 + (${items.reduce((s, x) => s + x.phi, 0).toFixed(2)}) = ${pred.toFixed(2)}`}
      metrics={[
        { label: "Base E[f]", value: "0.50", tone: "slate" },
        { label: "Model Pred", value: pred.toFixed(2), tone: pred >= 0.5 ? "green" : "red" },
        { label: "Decision", value: pred >= 0.5 ? "APPROVE" : "DECLINE", tone: pred >= 0.5 ? "green" : "red" },
        { label: "Top Driver", value: items.reduce((b, x) => (Math.abs(x.phi) > Math.abs(b.phi) ? x : b), items[0]).name, tone: "cobalt" },
      ]}
      explanation={`Shapley values guarantee exact local additivity: summing every feature's signed attribution phi_i from the baseline expectation 0.50 reproduces the model's exact prediction f(x) so stakeholders see why an outcome cleared or failed the threshold.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="380" y1="22" x2="380" y2="196" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
        {items.map((it, i) => {
          const y = 32 + i * 32;
          const w = Math.abs(it.phi) * 720;
          const pos = it.phi >= 0;
          return (
            <g key={it.name}>
              <text x="148" y={y + 15} textAnchor="end" fontSize="11" fontWeight="700" fill="#0F172A">{it.name}</text>
              <rect x={pos ? 380 : 380 - w} y={y} width={Math.max(4, w)} height="22" rx="4" fill={pos ? "#15803D" : "#DC2626"} />
              <text x={pos ? 388 + w : 372 - w} y={y + 15} textAnchor={pos ? "start" : "end"} fontSize="10" fontFamily="monospace" fontWeight="700" fill={pos ? "#15803D" : "#DC2626"}>
                {pos ? "+" : ""}{it.phi.toFixed(2)}
              </text>
            </g>
          );
        })}
        <text x="380" y="214" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B3B8C">
          Final prediction f(x) = {pred.toFixed(2)} (Baseline = 0.50)
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 18.4: Grad-CAM Class Activation Heatmap & Shortcut Auditor
// ===========================================================================

const BIRD_CELLS = new Set(["1,2", "1,3", "2,1", "2,2", "2,3", "2,4", "3,2", "3,3", "4,2"]);
const TAG_CELLS = new Set(["0,5", "1,5", "0,4"]);

export function GradCamAuditSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [shortcut, setShortcut] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const { reset } = useSimClock(playing, speed, 1);

  const sz = 28;
  const weightMap = (r: number, c: number): number => {
    const k = `${r},${c}`;
    if (!shortcut) return BIRD_CELLS.has(k) ? 0.92 : 0.08;
    return TAG_CELLS.has(k) ? 0.98 : BIRD_CELLS.has(k) ? 0.14 : 0.04;
  };

  const birdMass = Array.from({ length: 36 }, (_, i) => {
    const r = Math.floor(i / 6);
    const c = i % 6;
    return BIRD_CELLS.has(`${r},${c}`) ? weightMap(r, c) : 0;
  }).reduce<number>((a, b) => a + b, 0);

  const totalMass = Array.from({ length: 36 }, (_, i) => weightMap(Math.floor(i / 6), i % 6)).reduce<number>((a, b) => a + b, 0);
  const birdFocusPct = (birdMass / totalMass) * 100;

  return (
    <AISimulationCard
      code="18.4"
      title="Grad-CAM Class Activation Heatmap & Shortcut Auditor"
      subtitle="Toggle between a Clean model and a Spurious-Shortcut model to catch visual attribution focused on a corner tag instead of the bird."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setShortcut(false); setShowOverlay(true); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Bird silhouette target", color: "#1B3B8C" },
        { label: "Corner tag shortcut", color: "#B45309" },
        { label: "High Grad-CAM weight", color: "#DC2626" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={!shortcut} onClick={() => setShortcut(false)}>Clean Model (Audited)</SimModeButton>
          <SimModeButton active={shortcut} onClick={() => setShortcut(true)}>Spurious Shortcut Model</SimModeButton>
          <SimModeButton active={showOverlay} onClick={() => setShowOverlay((v) => !v)}>Heatmap Overlay: {showOverlay ? "ON" : "OFF"}</SimModeButton>
        </div>
      }
      formulaReadout={`L_GradCAM = ReLU(sum alpha_k^c * A^k)  |  Object Attention Share = ${birdFocusPct.toFixed(1)}%`}
      metrics={[
        { label: "Model Type", value: shortcut ? "Shortcut (Risk!)" : "Clean Model", tone: shortcut ? "red" : "green" },
        { label: "Bird Focus %", value: `${birdFocusPct.toFixed(1)}%`, tone: birdFocusPct > 60 ? "green" : "red" },
        { label: "Audit Verdict", value: shortcut ? "FAIL: Spurious" : "PASS: Grounded", tone: shortcut ? "red" : "green" },
        { label: "Target Class", value: "Bird (0.96)", tone: "cobalt" },
      ]}
      explanation={`Two models can score 96% accuracy on the same validation image for completely opposite reasons. Grad-CAM reveals that the shortcut model relies heavily on the yellow corner tag rather than the bird—preventing catastrophic failure after deployment when tags disappear.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <g transform="translate(296, 26)">
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => {
              const k = `${r},${c}`;
              const isBird = BIRD_CELLS.has(k);
              const isTag = TAG_CELLS.has(k);
              const heat = weightMap(r, c);
              return (
                <g key={k}>
                  <rect x={c * sz} y={r * sz} width={sz - 1} height={sz - 1} rx="3" fill={isTag ? "#FEF3C7" : isBird ? "#DBEAFE" : "#FAF9F6"} stroke="#CBD5E1" strokeWidth="0.8" />
                  {showOverlay && (
                    <rect x={c * sz} y={r * sz} width={sz - 1} height={sz - 1} rx="3" fill={shortcut ? "#DC2626" : "#15803D"} opacity={heat * 0.72} />
                  )}
                  <text x={c * sz + sz / 2} y={r * sz + 18} textAnchor="middle" fontSize="9" fontWeight="700" fill={showOverlay && heat > 0.5 ? "#FFFFFF" : "#0F172A"}>
                    {isTag ? "T" : isBird ? "B" : ""}
                  </text>
                </g>
              );
            })
          )}
        </g>
        <text x="380" y="212" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={shortcut ? "#DC2626" : "#15803D"}>
          {shortcut ? "WARNING: Model ignores bird (B) and attends to corner tag (T)!" : "VERIFIED: Grad-CAM mass centers cleanly on bird pixels (B)."}
        </text>
      </svg>
    </AISimulationCard>
  );
}
