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
// 12.1: Joint Probability Grid & Marginalization Explorer
// ===========================================================================

const WEATHER_ROWS = ["Sun", "Cloud", "Rain"] as const;
const TRAFFIC_COLS = ["Light", "Heavy"] as const;

export function JointMarginalSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [rawWeights, setRawWeights] = useState<number[]>([35, 10, 15, 15, 5, 20]);
  const [condCol, setCondCol] = useState<"none" | 0 | 1>("none");
  const { time, reset } = useSimClock(playing, speed, 0.8);

  const total = rawWeights.reduce((s, v) => s + v, 0) || 1;
  const probs = rawWeights.map((w) => w / total); // [r0c0, r0c1, r1c0, r1c1, r2c0, r2c1]
  const rowMarg = [probs[0] + probs[1], probs[2] + probs[3], probs[4] + probs[5]];
  const colMarg = [probs[0] + probs[2] + probs[4], probs[1] + probs[3] + probs[5]];

  const activeCond = playing ? ((Math.floor(time) % 3) === 0 ? "none" : ((Math.floor(time) % 3) - 1) as 0 | 1) : condCol;
  const condDenom = activeCond === "none" ? 1 : colMarg[activeCond] || 1;

  const setCell = (idx: number, val: number) => {
    setRawWeights((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  return (
    <AISimulationCard
      code="12.1"
      title="Joint Probability Grid & Marginalization Explorer"
      subtitle="Adjust raw cell counts (auto-normalized to 1.000) to watch row/column marginals and conditional slices P(Weather | Traffic) update live."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setRawWeights([35, 10, 15, 15, 5, 20]); setCondCol("none"); setPlaying(false); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <SimModeButton active={activeCond === "none"} onClick={() => { setPlaying(false); setCondCol("none"); }}>
              Joint &amp; Marginals
            </SimModeButton>
            <SimModeButton active={activeCond === 0} onClick={() => { setPlaying(false); setCondCol(0); }}>
              Condition: Traffic = Light
            </SimModeButton>
            <SimModeButton active={activeCond === 1} onClick={() => { setPlaying(false); setCondCol(1); }}>
              Condition: Traffic = Heavy
            </SimModeButton>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <SimSlider label="Sun, Light" value={rawWeights[0]} min={1} max={50} step={1} unit="" onChange={(v) => setCell(0, v)} />
            <SimSlider label="Sun, Heavy" value={rawWeights[1]} min={1} max={50} step={1} unit="" onChange={(v) => setCell(1, v)} />
            <SimSlider label="Rain, Heavy" value={rawWeights[5]} min={1} max={50} step={1} unit="" onChange={(v) => setCell(5, v)} />
          </div>
        </div>
      }
      formulaReadout={
        activeCond === "none"
          ? `sum P(W, T) = ${probs.reduce((a, b) => a + b, 0).toFixed(3)}  |  P(Rain) = ${rowMarg[2].toFixed(3)}`
          : `P(Rain | ${TRAFFIC_COLS[activeCond]}) = ${(probs[4 + activeCond] / condDenom).toFixed(3)} = ${probs[4 + activeCond].toFixed(3)} / ${condDenom.toFixed(3)}`
      }
      metrics={[
        { label: "P(Sun)", value: rowMarg[0].toFixed(3), tone: "cobalt" },
        { label: "P(Cloud)", value: rowMarg[1].toFixed(3), tone: "slate" },
        { label: "P(Rain)", value: rowMarg[2].toFixed(3), tone: "amber" },
        { label: "P(Heavy Traffic)", value: colMarg[1].toFixed(3), tone: "green" },
      ]}
      explanation={`Marginalization sums out an unobserved variable across its row or column. Conditioning slices onto a single observed column (Traffic = Light or Heavy) and renormalizes by that column's marginal P(T) so the conditional probabilities sum cleanly back to 1.000.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Headers */}
        <text x="275" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">Light Traffic</text>
        <text x="445" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1B3B8C">Heavy Traffic</text>
        <text x="615" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803D">Row Marginal P(W)</text>

        {WEATHER_ROWS.map((wLabel, r) => (
          <g key={wLabel} transform={`translate(0, ${48 + r * 48})`}>
            <text x="172" y="26" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#0F172A">{wLabel}</text>
            {[0, 1].map((c) => {
              const val = probs[r * 2 + c];
              const sliced = activeCond === c;
              const dimmed = activeCond !== "none" && activeCond !== c;
              return (
                <g key={c}>
                  <rect
                    x={198 + c * 170}
                    y="0"
                    width="154"
                    height="38"
                    rx="6"
                    fill={sliced ? "#EFF4FC" : dimmed ? "#FAF9F6" : "#FFFFFF"}
                    stroke={sliced ? "#1B3B8C" : "#CBD5E1"}
                    strokeWidth={sliced ? 2.4 : 1.2}
                    opacity={dimmed ? 0.4 : 1}
                  />
                  <text
                    x={275 + c * 170}
                    y="23"
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill={sliced ? "#1B3B8C" : "#0F172A"}
                    opacity={dimmed ? 0.45 : 1}
                  >
                    {sliced ? `${(val / condDenom).toFixed(3)} cond` : val.toFixed(3)}
                  </text>
                </g>
              );
            })}
            <rect x="538" y="0" width="154" height="38" rx="6" fill="#F0FDF4" stroke="#BBF7D0" />
            <text x="615" y="23" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#15803D">
              {rowMarg[r].toFixed(3)}
            </text>
          </g>
        ))}

        {/* Col Marginals */}
        <text x="172" y="206" textAnchor="end" fontSize="11" fontWeight="700" fill="#B45309">P(Traffic)</text>
        {[0, 1].map((c) => (
          <g key={c}>
            <rect x={198 + c * 170} y="190" width="154" height="28" rx="6" fill="#FFFBEB" stroke="#FDE68A" />
            <text x={275 + c * 170} y="208" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#B45309">
              {colMarg[c].toFixed(3)}
            </text>
          </g>
        ))}
        <text x="615" y="208" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0F172A">Sum = 1.000</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 12.2: Bayes' Theorem & Base-Rate Paradox Simulator
// ===========================================================================

export function BayesBaseRateSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [priorPct, setPriorPct] = useState(1);
  const [sensPct, setSensPct] = useState(98);
  const [fprPct, setFprPct] = useState(5);
  const { reset } = useSimClock(playing, speed, 1);

  const pH = priorPct / 100;
  const pEH = sensPct / 100;
  const pENotH = fprPct / 100;
  const pE = pEH * pH + pENotH * (1 - pH);
  const post = pE > 0 ? (pEH * pH) / pE : 0;

  // 100-person rounded frequency grid (for visual intuition)
  const tpCount = Math.round(pH * pEH * 100);
  const fnCount = Math.round(pH * (1 - pEH) * 100);
  const fpCount = Math.round((1 - pH) * pENotH * 100);

  return (
    <AISimulationCard
      code="12.2"
      title="Bayes' Theorem & Base-Rate Paradox Simulator"
      subtitle="Slide disease prevalence P(H), sensitivity P(E|H), and false-positive rate P(E|~H) to see why rare conditions yield surprisingly low posteriors."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setPriorPct(1); setSensPct(98); setFprPct(5); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "True Positive (TP)", color: "#15803D" },
        { label: "False Positive (FP)", color: "#DC2626" },
        { label: "False Negative (FN)", color: "#B45309" },
        { label: "True Negative (TN)", color: "#E2E8F0" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SimSlider label="Prior P(H)" value={priorPct} min={0.2} max={30} step={0.2} unit="%" decimals={1} onChange={setPriorPct} />
          <SimSlider label="Sensitivity P(E|H)" value={sensPct} min={50} max={99.8} step={0.2} unit="%" decimals={1} onChange={setSensPct} />
          <SimSlider label="False Positive P(E|~H)" value={fprPct} min={0.5} max={25} step={0.5} unit="%" decimals={1} onChange={setFprPct} />
        </div>
      }
      formulaReadout={`P(H|E) = (${pEH.toFixed(3)} * ${pH.toFixed(3)}) / ${pE.toFixed(4)} = ${(post * 100).toFixed(1)}%`}
      metrics={[
        { label: "Posterior P(H|E)", value: `${(post * 100).toFixed(1)}%`, tone: post >= 0.5 ? "green" : "red" },
        { label: "Evidence P(E)", value: `${(pE * 100).toFixed(2)}%`, tone: "cobalt" },
        { label: "False Alarm Share", value: `${((1 - post) * 100).toFixed(1)}%`, tone: "amber" },
        { label: "Rounded per 100", value: `TP:${tpCount} FP:${fpCount}`, tone: "slate" },
      ]}
      explanation={`Even a 98% accurate test produces far more false alarms than true positives when the base rate is 1%, because 5% of the 99 healthy individuals still outnumber nearly 1 sick individual.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* 10x10 Frequency Grid */}
        <g transform="translate(88, 18)">
          {Array.from({ length: 100 }, (_, i) => {
            const r = Math.floor(i / 10);
            const c = i % 10;
            const fill = i < tpCount ? "#15803D" : i < tpCount + fnCount ? "#B45309" : i < tpCount + fnCount + fpCount ? "#DC2626" : "#E2E8F0";
            return <rect key={i} x={c * 20} y={r * 19} width="16" height="15" rx="3" fill={fill} />;
          })}
          <text x="100" y="202" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">100-Person Natural Frequency View</text>
        </g>

        {/* Exact Posterior Bar Comparison */}
        <rect x="348" y="24" width="360" height="176" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="528" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">Exact Posterior Decomposition</text>

        <text x="372" y="84" fontSize="10.5" fontWeight="700" fill="#15803D">True Positive P(H | E): {(post * 100).toFixed(1)}%</text>
        <rect x="372" y="92" width="312" height="26" rx="5" fill="#E2E8F0" />
        <rect x="372" y="92" width={Math.max(4, post * 312)} height="26" rx="5" fill="#15803D" />

        <text x="372" y="142" fontSize="10.5" fontWeight="700" fill="#DC2626">False Positive P(~H | E): {((1 - post) * 100).toFixed(1)}%</text>
        <rect x="372" y="150" width="312" height="26" rx="5" fill="#E2E8F0" />
        <rect x="372" y="150" width={Math.max(4, (1 - post) * 312)} height="26" rx="5" fill="#DC2626" />
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 12.3: Naive Bayes Spam/Text Classifier with Laplace Smoothing
// ===========================================================================

const NB_VOCAB = [
  { word: "urgent", spam: 4, ham: 1 },
  { word: "prize", spam: 4, ham: 0 },
  { word: "crypto", spam: 3, ham: 0 },
  { word: "meeting", spam: 0, ham: 4 },
  { word: "invoice", spam: 1, ham: 3 },
  { word: "report", spam: 0, ham: 4 },
];
const NB_TOTAL_SPAM = 12;
const NB_TOTAL_HAM = 12;
const NB_V = NB_VOCAB.length;

export function NaiveBayesLaplaceSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [activeWords, setActiveWords] = useState<string[]>(["urgent", "prize", "meeting"]);
  const [k, setK] = useState(1);
  const { reset } = useSimClock(playing, speed, 1);

  const toggleWord = (w: string) => {
    setActiveWords((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));
  };

  const { logSpam, logHam, spamCollapsed, hamCollapsed, contribs } = useMemo(() => {
    let sScore = Math.log(0.5);
    let hScore = Math.log(0.5);
    let sZero = false;
    let hZero = false;
    const items: Array<{ word: string; pS: number; pH: number; ls: number; lh: number }> = [];
    for (const v of NB_VOCAB) {
      if (!activeWords.includes(v.word)) continue;
      const pS = (v.spam + k) / (NB_TOTAL_SPAM + k * NB_V);
      const pH = (v.ham + k) / (NB_TOTAL_HAM + k * NB_V);
      if (pS === 0) sZero = true;
      else sScore += Math.log(pS);
      if (pH === 0) hZero = true;
      else hScore += Math.log(pH);
      items.push({
        word: v.word,
        pS,
        pH,
        ls: pS > 0 ? Math.log(pS) : -Infinity,
        lh: pH > 0 ? Math.log(pH) : -Infinity,
      });
    }
    return { logSpam: sScore, logHam: hScore, spamCollapsed: sZero, hamCollapsed: hZero, contribs: items };
  }, [activeWords, k]);

  const pred =
    spamCollapsed && hamCollapsed
      ? "Indeterminate (0/0)"
      : spamCollapsed
        ? "Ham (Spam Collapsed!)"
        : hamCollapsed
          ? "Spam (Ham Collapsed!)"
          : logSpam >= logHam
            ? "Spam"
            : "Ham";

  return (
    <AISimulationCard
      code="12.3"
      title="Naive Bayes Classifier & Laplace Smoothing"
      subtitle="Toggle message tokens and slide smoothing k to watch log-likelihoods shift and witness zero-frequency collapse when k = 0."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setActiveWords(["urgent", "prize", "meeting"]); setK(1); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {NB_VOCAB.map((v) => (
              <SimModeButton key={v.word} active={activeWords.includes(v.word)} onClick={() => toggleWord(v.word)}>
                {v.word}
              </SimModeButton>
            ))}
          </div>
          <div className="w-full sm:w-56">
            <SimSlider label="Laplace Smoothing k" value={k} min={0} max={5} step={0.5} unit="" decimals={1} onChange={setK} />
          </div>
        </div>
      }
      formulaReadout={`P(w|c) = (count + ${k.toFixed(1)}) / (N + ${k.toFixed(1)}*${NB_V})  |  Prediction: ${pred}`}
      metrics={[
        { label: "Prediction", value: pred, tone: spamCollapsed || hamCollapsed ? "red" : "green" },
        { label: "log P(Spam, x)", value: spamCollapsed ? "-inf (ZERO!)" : logSpam.toFixed(2), tone: spamCollapsed ? "red" : "amber" },
        { label: "log P(Ham, x)", value: hamCollapsed ? "-inf (ZERO!)" : logHam.toFixed(2), tone: hamCollapsed ? "red" : "cobalt" },
        { label: "Smoothing k", value: k.toFixed(1), tone: k === 0 ? "red" : "green" },
      ]}
      explanation={`Without Laplace smoothing (k = 0), a single unseen word multiplies the entire class probability by zero (log 0 = -inf), overriding every other token. Adding k > 0 reserves smooth probability mass for unseen words.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <text x="38" y="28" fontSize="11.5" fontWeight="700" fill="#0F172A">Per-Word Likelihoods (k = {k.toFixed(1)})</text>
        {contribs.length === 0 ? (
          <text x="380" y="120" textAnchor="middle" fontSize="12" fill="#64748B">Select one or more words above to evaluate.</text>
        ) : (
          contribs.map((c, i) => {
            const y = 48 + i * 28;
            return (
              <g key={c.word}>
                <text x="108" y={y + 14} textAnchor="end" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0F172A">{c.word}</text>
                <rect x="126" y={y} width="240" height="18" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
                <rect x="126" y={y} width={Math.max(2, c.pS * 600)} height="18" rx="4" fill={c.pS === 0 ? "#DC2626" : "#B45309"} />
                <text x="374" y={y + 13} fontSize="9.5" fontFamily="monospace" fill={c.pS === 0 ? "#DC2626" : "#B45309"}>
                  S:{c.pS === 0 ? "0 (-inf)" : c.ls.toFixed(2)}
                </text>

                <rect x="448" y={y} width="240" height="18" rx="4" fill="#FAF9F6" stroke="#E2E8F0" />
                <rect x="448" y={y} width={Math.max(2, c.pH * 600)} height="18" rx="4" fill={c.pH === 0 ? "#DC2626" : "#1B3B8C"} />
                <text x="696" y={y + 13} fontSize="9.5" fontFamily="monospace" fill={c.pH === 0 ? "#DC2626" : "#1B3B8C"}>
                  H:{c.pH === 0 ? "0 (-inf)" : c.lh.toFixed(2)}
                </text>
              </g>
            );
          })
        )}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 12.4: Decision Tree & Maximum Expected Utility (MEU) Calculator
// ===========================================================================

export function DecisionTreeMeuSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [pStrong, setPStrong] = useState(0.5);
  const [gainK, setGainK] = useState(120);
  const [lossK, setLossK] = useState(-80);
  const { reset } = useSimClock(playing, speed, 1);

  const euBuild = pStrong * gainK + (1 - pStrong) * lossK;
  const euSkip = 0;
  const meu = Math.max(euBuild, euSkip);
  const bestAct = euBuild >= euSkip ? "Launch Product" : "Skip Launch";
  const euPerfect = pStrong * Math.max(gainK, 0) + (1 - pStrong) * Math.max(lossK, 0);
  const vpi = euPerfect - meu;

  return (
    <AISimulationCard
      code="12.4"
      title="Decision Tree & Maximum Expected Utility (MEU)"
      subtitle="Tune market probability and outcome payoffs to compute Expected Utility, optimal action, and Value of Perfect Information (VPI)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setPStrong(0.5); setGainK(120); setLossK(-80); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SimSlider label="P(Strong Market)" value={pStrong} min={0.1} max={0.9} step={0.05} unit="" decimals={2} onChange={setPStrong} />
          <SimSlider label="Payoff if Strong" value={gainK} min={40} max={200} step={10} unit="k" onChange={setGainK} />
          <SimSlider label="Loss if Weak" value={lossK} min={-140} max={-20} step={10} unit="k" onChange={setLossK} />
        </div>
      }
      formulaReadout={`MEU = max(${euBuild.toFixed(1)}k, 0k) = ${meu.toFixed(1)}k  |  VPI = ${euPerfect.toFixed(1)}k - ${meu.toFixed(1)}k = ${vpi.toFixed(1)}k`}
      metrics={[
        { label: "EU(Launch)", value: `${euBuild.toFixed(1)}k`, tone: euBuild >= 0 ? "green" : "red" },
        { label: "Best Action", value: bestAct, tone: "cobalt" },
        { label: "EU(Perfect Info)", value: `${euPerfect.toFixed(1)}k`, tone: "slate" },
        { label: "VPI (Max Survey)", value: `${vpi.toFixed(1)}k`, tone: "amber" },
      ]}
      explanation={`Maximum Expected Utility chooses whichever action maximizes probability-weighted payoff. Value of Perfect Information (VPI) gives the exact ceiling you should pay for an accurate market forecast before deciding.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Decision -> Chance / Skip */}
        <line x1="128" y1="112" x2="296" y2="74" stroke={euBuild >= 0 ? "#15803D" : "#CBD5E1"} strokeWidth={euBuild >= 0 ? 3.5 : 1.8} />
        <line x1="128" y1="112" x2="296" y2="176" stroke={euBuild < 0 ? "#15803D" : "#CBD5E1"} strokeWidth={euBuild < 0 ? 3.5 : 1.8} />
        {/* Chance -> Outcomes */}
        <line x1="336" y1="74" x2="536" y2="42" stroke="#1B3B8C" strokeWidth="2" />
        <line x1="336" y1="74" x2="536" y2="112" stroke="#DC2626" strokeWidth="2" />

        {/* Decision Square */}
        <rect x="78" y="88" width="52" height="48" rx="4" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="2.4" />
        <text x="104" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B3B8C">Decide</text>

        {/* Chance Circle */}
        <circle cx="316" cy="74" r="24" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.2" />
        <text x="316" y="78" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">{euBuild.toFixed(0)}k</text>
        <text x="206" y="82" fontSize="10" fontWeight="700" fill="#0F172A">Launch</text>

        <rect x="296" y="156" width="124" height="40" rx="6" fill={euBuild < 0 ? "#F0FDF4" : "#FAF9F6"} stroke={euBuild < 0 ? "#15803D" : "#CBD5E1"} strokeWidth="2" />
        <text x="358" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Skip: 0k</text>

        {/* Outcome Triangles */}
        <rect x="536" y="22" width="184" height="40" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.8" />
        <text x="628" y="46" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">Strong (p={pStrong.toFixed(2)}): +{gainK}k</text>
        <rect x="536" y="92" width="184" height="40" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="628" y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">Weak (p={(1 - pStrong).toFixed(2)}): {lossK}k</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 13.1: Burglary-Earthquake-Alarm Bayesian Network Explorer (Exact Inference)
// ===========================================================================

type ObsState = null | boolean;

function exactBurglaryPosteriors(ev: { B: ObsState; E: ObsState; A: ObsState; J: ObsState; M: ObsState }) {
  const num = { B: 0, E: 0, A: 0, J: 0, M: 0 };
  let norm = 0;

  for (const b of [false, true]) {
    if (ev.B !== null && ev.B !== b) continue;
    const pB = b ? 0.001 : 0.999;
    for (const e of [false, true]) {
      if (ev.E !== null && ev.E !== e) continue;
      const pE = e ? 0.002 : 0.998;
      const pAt = b && e ? 0.95 : b ? 0.94 : e ? 0.29 : 0.001;
      for (const a of [false, true]) {
        if (ev.A !== null && ev.A !== a) continue;
        const pA = a ? pAt : 1 - pAt;
        const pJt = a ? 0.9 : 0.05;
        const pMt = a ? 0.7 : 0.01;
        for (const j of [false, true]) {
          if (ev.J !== null && ev.J !== j) continue;
          const pJ = j ? pJt : 1 - pJt;
          for (const m of [false, true]) {
            if (ev.M !== null && ev.M !== m) continue;
            const pM = m ? pMt : 1 - pMt;
            const w = pB * pE * pA * pJ * pM;
            norm += w;
            if (b) num.B += w;
            if (e) num.E += w;
            if (a) num.A += w;
            if (j) num.J += w;
            if (m) num.M += w;
          }
        }
      }
    }
  }
  const d = norm || 1;
  return { B: num.B / d, E: num.E / d, A: num.A / d, J: num.J / d, M: num.M / d };
}

export function BurglaryBayesNetSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [ev, setEv] = useState<{ B: ObsState; E: ObsState; A: ObsState; J: ObsState; M: ObsState }>({
    B: null,
    E: null,
    A: null,
    J: true,
    M: true,
  });
  const { reset } = useSimClock(playing, speed, 1);

  const post = useMemo(() => exactBurglaryPosteriors(ev), [ev]);
  const cycleNode = (key: "B" | "E" | "A" | "J" | "M") => {
    setEv((prev) => ({
      ...prev,
      [key]: prev[key] === null ? true : prev[key] === true ? false : null,
    }));
  };

  const nodes: Array<{ key: "B" | "E" | "A" | "J" | "M"; label: string; x: number; y: number }> = [
    { key: "B", label: "Burglary", x: 240, y: 48 },
    { key: "E", label: "Earthquake", x: 520, y: 48 },
    { key: "A", label: "Alarm", x: 380, y: 120 },
    { key: "J", label: "JohnCalls", x: 240, y: 192 },
    { key: "M", label: "MaryCalls", x: 520, y: 192 },
  ];

  return (
    <AISimulationCard
      code="13.1"
      title="Burglary-Earthquake-Alarm Bayesian Network"
      subtitle="Click any node to cycle Unobserved -> True -> False and run exact inference over all 32 joint worlds (try observing Earthquake=T)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setEv({ B: null, E: null, A: null, J: true, M: true }); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-1.5">
          <SimModeButton active={ev.J === true && ev.M === true && ev.E === null} onClick={() => setEv({ B: null, E: null, A: null, J: true, M: true })}>
            Both Call (J=T, M=T)
          </SimModeButton>
          <SimModeButton active={ev.E === true} onClick={() => setEv({ B: null, E: true, A: null, J: true, M: true })}>
            Explain Away (+E=T)
          </SimModeButton>
          <SimModeButton active={Object.values(ev).every((v) => v === null)} onClick={() => setEv({ B: null, E: null, A: null, J: null, M: null })}>
            Clear All Evidence
          </SimModeButton>
        </div>
      }
      formulaReadout={`P(B=T | evidence) = ${(post.B * 100).toFixed(2)}%  |  P(E=T | evidence) = ${(post.E * 100).toFixed(2)}%`}
      metrics={[
        { label: "P(Burglary)", value: `${(post.B * 100).toFixed(2)}%`, tone: post.B > 0.2 ? "red" : "cobalt" },
        { label: "P(Earthquake)", value: `${(post.E * 100).toFixed(2)}%`, tone: "amber" },
        { label: "P(Alarm)", value: `${(post.A * 100).toFixed(1)}%`, tone: "green" },
        { label: "P(JohnCalls)", value: `${(post.J * 100).toFixed(1)}%`, tone: "slate" },
      ]}
      explanation={`Observing JohnCalls and MaryCalls pushes P(Burglary) up to ~28.4%. Adding Earthquake=True explains away the Alarm, collapsing P(Burglary) back below 1% even though Burglary and Earthquake are marginally independent.`}
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p131-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#64748B" />
          </marker>
        </defs>
        {[
          [240, 48, 360, 108],
          [520, 48, 400, 108],
          [360, 132, 260, 178],
          [400, 132, 500, 178],
        ].map(([x1, y1, x2, y2], idx) => (
          <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748B" strokeWidth="2" markerEnd="url(#ai-p131-arr)" />
        ))}
        {nodes.map((n) => {
          const state = ev[n.key];
          const fill = state === true ? "#EFF4FC" : state === false ? "#FEF2F2" : "#FAF9F6";
          const stroke = state === true ? "#1B3B8C" : state === false ? "#DC2626" : "#94A3B8";
          return (
            <g key={n.key} onClick={() => cycleNode(n.key)} style={{ cursor: "pointer" }}>
              <rect x={n.x - 74} y={n.y - 24} width="148" height="48" rx="8" fill={fill} stroke={stroke} strokeWidth={state !== null ? 2.6 : 1.5} />
              <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
                {n.label} {state === true ? "[T]" : state === false ? "[F]" : ""}
              </text>
              <text x={n.x} y={n.y + 15} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#1B3B8C">
                P={((post[n.key] ?? 0) * 100).toFixed(2)}%
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 13.2: d-Separation & Explaining-Away Path Analyzer
// ===========================================================================

export function DSeparationSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [motif, setMotif] = useState<"chain" | "fork" | "collider">("collider");
  const [obsB, setObsB] = useState(false);
  const [obsD, setObsD] = useState(false);
  const { reset } = useSimClock(playing, speed, 1);

  const activeTrail = motif === "collider" ? obsB || obsD : !obsB;

  return (
    <AISimulationCard
      code="13.2"
      title="d-Separation & Explaining-Away Path Analyzer"
      subtitle="Switch between Causal Chain, Common-Cause Fork, and Collider V-Structure, then shade B (or descendant D) to test independence."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setObsB(false); setObsD(false); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Active trail (Dependent)", color: "#DC2626", dashed: true },
        { label: "Blocked trail (d-separated)", color: "#15803D" },
        { label: "Observed node", color: "#1B3B8C" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={motif === "chain"} onClick={() => setMotif("chain")}>Chain (A-&gt;B-&gt;C)</SimModeButton>
          <SimModeButton active={motif === "fork"} onClick={() => setMotif("fork")}>Fork (A&lt;-B-&gt;C)</SimModeButton>
          <SimModeButton active={motif === "collider"} onClick={() => setMotif("collider")}>Collider (A-&gt;B&lt;-C)</SimModeButton>
          <SimModeButton active={obsB} onClick={() => setObsB((v) => !v)}>Observe B: {obsB ? "YES" : "NO"}</SimModeButton>
          {motif === "collider" && (
            <SimModeButton active={obsD} onClick={() => setObsD((v) => !v)}>Observe Desc D: {obsD ? "YES" : "NO"}</SimModeButton>
          )}
        </div>
      }
      formulaReadout={`A _||_ C | {${[obsB ? "B" : "", motif === "collider" && obsD ? "D" : ""].filter(Boolean).join(",")}}  :  ${activeTrail ? "FALSE (Active Trail)" : "TRUE (Blocked)"}`}
      metrics={[
        { label: "Motif", value: motif.toUpperCase(), tone: "cobalt" },
        { label: "Trail Status", value: activeTrail ? "ACTIVE" : "BLOCKED", tone: activeTrail ? "red" : "green" },
        { label: "A ind C ?", value: activeTrail ? "NO (Dependent)" : "YES (d-sep)", tone: activeTrail ? "red" : "green" },
        { label: "Evidence", value: obsB || obsD ? "Shaded" : "None", tone: "slate" },
      ]}
      explanation={
        motif === "collider"
          ? `A Collider (A -> B <- C) blocks dependence by default! Observing B or ANY descendant D activates the trail via explaining away, linking previously independent causes A and C.`
          : `Chains and Forks pass influence between A and C unless the middle node B is observed, which blocks the trail and renders A and C conditionally independent.`
      }
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <defs>
          <marker id="ai-p132-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#475569" />
          </marker>
        </defs>
        {/* Trail Highlight Arc */}
        <path
          d="M 180 78 Q 380 18 580 78"
          fill="none"
          stroke={activeTrail ? "#DC2626" : "#15803D"}
          strokeWidth="3"
          strokeDasharray={activeTrail ? "7 4" : undefined}
        />
        <text x="380" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill={activeTrail ? "#DC2626" : "#15803D"}>
          {activeTrail ? "ACTIVE TRAIL: Information flows A <-> C" : "BLOCKED: A and C conditionally independent"}
        </text>

        {/* Arrows */}
        {motif === "chain" && (
          <>
            <line x1="210" y1="96" x2="348" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
            <line x1="412" y1="96" x2="548" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
          </>
        )}
        {motif === "fork" && (
          <>
            <line x1="350" y1="96" x2="212" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
            <line x1="410" y1="96" x2="548" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
          </>
        )}
        {motif === "collider" && (
          <>
            <line x1="210" y1="96" x2="348" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
            <line x1="550" y1="96" x2="412" y2="96" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
            <line x1="380" y1="126" x2="380" y2="154" stroke="#475569" strokeWidth="2.4" markerEnd="url(#ai-p132-arr)" />
          </>
        )}

        {[
          { lbl: "A", x: 180, y: 96, obs: false },
          { lbl: "B", x: 380, y: 96, obs: obsB },
          { lbl: "C", x: 580, y: 96, obs: false },
        ].map((n) => (
          <g key={n.lbl} onClick={n.lbl === "B" ? () => setObsB((v) => !v) : undefined} style={{ cursor: n.lbl === "B" ? "pointer" : "default" }}>
            <circle cx={n.x} cy={n.y} r="28" fill={n.obs ? "#1B3B8C" : "#FAF9F6"} stroke={n.obs ? "#1B3B8C" : "#64748B"} strokeWidth="2.4" />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={n.obs ? "#FFFFFF" : "#0F172A"}>{n.lbl}</text>
          </g>
        ))}

        {motif === "collider" && (
          <g onClick={() => setObsD((v) => !v)} style={{ cursor: "pointer" }}>
            <circle cx="380" cy="182" r="24" fill={obsD ? "#1B3B8C" : "#FAF9F6"} stroke={obsD ? "#1B3B8C" : "#64748B"} strokeWidth="2.2" />
            <text x="380" y="187" textAnchor="middle" fontSize="13" fontWeight="700" fill={obsD ? "#FFFFFF" : "#0F172A"}>D</text>
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 13.3: Variable Elimination Factor Stepper
// ===========================================================================

const VE_GOOD = [
  { label: "Init Factors", vars: "f(X1), f(X1,X2), f(X2,X3), f(X3,X4), f(X2,X5)", size: 4, note: "Query: P(X4) over 5 binary variables" },
  { label: "Elim X1", vars: "sum_X1 f(X1)*f(X1,X2) -> m1(X2)", size: 4, note: "Intermediate factor size = 2^2 = 4" },
  { label: "Elim X5", vars: "sum_X5 f(X2,X5) -> m2(X2)", size: 4, note: "Intermediate factor size = 2^2 = 4" },
  { label: "Elim X2", vars: "sum_X2 m1(X2)*m2(X2)*f(X2,X3) -> m3(X3)", size: 4, note: "Max factor stays 2^2 = 4!" },
  { label: "Elim X3", vars: "sum_X3 m3(X3)*f(X3,X4) -> P(X4)", size: 2, note: "Normalized answer in 18 ops!" },
];

const VE_BAD = [
  { label: "Init Factors", vars: "f(X1), f(X1,X2), f(X2,X3), f(X3,X4), f(X2,X5)", size: 4, note: "Query: P(X4) — eliminating hub X2 FIRST" },
  { label: "Elim X2 (HUB!)", vars: "sum_X2 f(X1,X2)*f(X2,X3)*f(X2,X5) -> m1(X1,X3,X5)", size: 16, note: "BLOWUP! 4-var factor = 2^4 = 16 rows!" },
  { label: "Elim X1", vars: "sum_X1 f(X1)*m1(X1,X3,X5) -> m2(X3,X5)", size: 8, note: "Factor size 2^3 = 8 rows" },
  { label: "Elim X5", vars: "sum_X5 m2(X3,X5) -> m3(X3)", size: 4, note: "Factor size 2^2 = 4 rows" },
  { label: "Elim X3", vars: "sum_X3 m3(X3)*f(X3,X4) -> P(X4)", size: 2, note: "Finished — 4x larger peak table!" },
];

export function VariableEliminationSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [order, setOrder] = useState<"good" | "bad">("good");
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const steps = order === "good" ? VE_GOOD : VE_BAD;
  const idx = Math.floor(time) % steps.length;
  const cur = steps[idx] ?? steps[0];
  const peakSize = Math.max(...steps.map((s) => s.size));

  return (
    <AISimulationCard
      code="13.3"
      title="Variable Elimination Factor Stepper"
      subtitle="Compare smart leaf-first ordering against eliminating high-degree hub X2 first to see peak intermediate factor blowup."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={order === "good"} onClick={() => { setOrder("good"); reset(); }}>
            Order 1: X1, X5, X2, X3 (Optimal)
          </SimModeButton>
          <SimModeButton active={order === "bad"} onClick={() => { setOrder("bad"); reset(); }}>
            Order 2: X2, X1, X5, X3 (Hub First)
          </SimModeButton>
        </div>
      }
      formulaReadout={`Peak Factor Size = ${peakSize} rows  |  Active: ${cur.vars}`}
      metrics={[
        { label: "Step", value: `${idx + 1} / 5 (${cur.label})`, tone: "cobalt" },
        { label: "Current Factor", value: `${cur.size} rows`, tone: cur.size > 4 ? "red" : "green" },
        { label: "Peak Table Size", value: `${peakSize} rows`, tone: peakSize > 4 ? "red" : "green" },
        { label: "Complexity", value: peakSize > 4 ? "O(d^4) spike" : "O(d^2) tight", tone: peakSize > 4 ? "amber" : "green" },
      ]}
      explanation={`Variable Elimination sums out hidden variables one by one. Because factor multiplication couples all neighbors of the eliminated variable, eliminating hub X2 early spawns a massive 4-variable factor (2^4 = 16), whereas eliminating outer variables first keeps factors tiny (2^2 = 4).`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Factor Size Bar Chart */}
        {steps.map((st, i) => {
          const x = 64 + i * 132;
          const h = (st.size / 16) * 124;
          const isCur = i === idx;
          return (
            <g key={st.label}>
              <rect
                x={x}
                y={156 - h}
                width="84"
                height={h}
                rx="6"
                fill={st.size > 4 ? "#DC2626" : isCur ? "#1B3B8C" : "#DBEAFE"}
                stroke={isCur ? "#0F172A" : "none"}
                strokeWidth={isCur ? 2 : 0}
              />
              <text x={x + 42} y={148 - h} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                {st.size}
              </text>
              <text x={x + 42} y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill={isCur ? "#1B3B8C" : "#475569"}>
                {st.label}
              </text>
            </g>
          );
        })}
        <text x="380" y="206" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={cur.size > 4 ? "#DC2626" : "#0F172A"}>
          {cur.note}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 13.4: Rejection vs. Likelihood Weighting vs. Gibbs Sampling Convergence Lab
// ===========================================================================

const EXACT_POSTERIOR = 0.74; // P(Cloudy=T | WetGrass=T) on Cloudy->Rain->WetGrass

export function SamplingConvergenceSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [seed, setSeed] = useState(1);
  const { time, reset } = useSimClock(playing, speed, 8.0);

  const series = useMemo(() => {
    const rng = createSeededRng(13400 + seed * 77);
    const rejPts: number[] = [];
    const lwPts: number[] = [];
    const gibbsPts: number[] = [];

    let rejAcc = 0;
    let rejHit = 0;
    let lwNum = 0;
    let lwDen = 0;
    let gC = 0;
    let gR = 0;
    let gHit = 0;

    for (let i = 1; i <= 160; i++) {
      // Rejection: sample C, R, W
      const c = rng() < 0.5 ? 1 : 0;
      const r = rng() < (c ? 0.8 : 0.2) ? 1 : 0;
      const w = rng() < (r ? 0.9 : 0.1) ? 1 : 0;
      if (w === 1) {
        rejAcc += 1;
        if (c === 1) rejHit += 1;
      }
      rejPts.push(rejAcc > 0 ? rejHit / rejAcc : 0.5);

      // Likelihood Weighting: clamp W=1
      const c2 = rng() < 0.5 ? 1 : 0;
      const r2 = rng() < (c2 ? 0.8 : 0.2) ? 1 : 0;
      const wt = r2 ? 0.9 : 0.1;
      lwDen += wt;
      if (c2 === 1) lwNum += wt;
      lwPts.push(lwNum / lwDen);

      // Gibbs: alternate C|R and R|C,W=1
      const pCGivenR = gR ? (0.5 * 0.8) / (0.5 * 0.8 + 0.5 * 0.2) : (0.5 * 0.2) / (0.5 * 0.2 + 0.5 * 0.8);
      gC = rng() < pCGivenR ? 1 : 0;
      const pRGivenCW = gC ? (0.8 * 0.9) / (0.8 * 0.9 + 0.2 * 0.1) : (0.2 * 0.9) / (0.2 * 0.9 + 0.8 * 0.1);
      gR = rng() < pRGivenCW ? 1 : 0;
      if (gC === 1) gHit += 1;
      gibbsPts.push(gHit / i);
    }

    return { rejPts, lwPts, gibbsPts, acceptRate: (rejAcc / 160) * 100 };
  }, [seed]);

  const n = Math.max(1, Math.min(160, Math.floor(time)));
  const mx = (i: number) => 56 + (i / 159) * 660;
  const my = (v: number) => 192 - v * 150;
  const toPath = (arr: number[]) =>
    arr
      .slice(0, n)
      .map((v, i) => `${i === 0 ? "M" : "L"} ${mx(i).toFixed(1)} ${my(v).toFixed(1)}`)
      .join(" ");

  return (
    <AISimulationCard
      code="13.4"
      title="Rejection vs. Likelihood Weighting vs. Gibbs Sampling"
      subtitle="Watch three Monte Carlo samplers converge toward exact P(Cloudy | WetGrass=T) = 0.740 across 160 draws."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Exact Truth (0.740)", color: "#15803D", dashed: true },
        { label: "Rejection", color: "#DC2626" },
        { label: "Likelihood Weighting", color: "#1B3B8C" },
        { label: "Gibbs MCMC", color: "#B45309" },
      ]}
      controls={
        <SimModeButton active={false} onClick={() => { setSeed((s) => s + 1); reset(); }}>
          Re-sample Seed (#{seed})
        </SimModeButton>
      }
      formulaReadout={`Exact = 0.740  |  N = ${n}  |  Rej=${series.rejPts[n - 1].toFixed(3)}, LW=${series.lwPts[n - 1].toFixed(3)}, Gibbs=${series.gibbsPts[n - 1].toFixed(3)}`}
      metrics={[
        { label: "Rejection Est", value: series.rejPts[n - 1].toFixed(3), tone: "red" },
        { label: "LW Est (100% eff)", value: series.lwPts[n - 1].toFixed(3), tone: "cobalt" },
        { label: "Gibbs Est", value: series.gibbsPts[n - 1].toFixed(3), tone: "amber" },
        { label: "Rej Accept Rate", value: `${series.acceptRate.toFixed(1)}%`, tone: "slate" },
      ]}
      explanation={`Rejection sampling throws away roughly half of all samples when W=False. Likelihood Weighting and Gibbs Sampling clamp evidence W=True so every draw contributes signal, driving faster variance reduction toward the exact posterior 0.740.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="56" y1="192" x2="716" y2="192" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="56" y1="42" x2="56" y2="192" stroke="#94A3B8" strokeWidth="1.4" />
        {/* Ground Truth Line */}
        <line x1="56" y1={my(EXACT_POSTERIOR)} x2="716" y2={my(EXACT_POSTERIOR)} stroke="#15803D" strokeWidth="2.2" strokeDasharray="6 4" />
        <text x="712" y={my(EXACT_POSTERIOR) - 6} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#15803D">Exact 0.740</text>
        <path d={toPath(series.rejPts)} fill="none" stroke="#DC2626" strokeWidth="1.8" opacity="0.85" />
        <path d={toPath(series.lwPts)} fill="none" stroke="#1B3B8C" strokeWidth="2.2" />
        <path d={toPath(series.gibbsPts)} fill="none" stroke="#B45309" strokeWidth="2" />
        <text x="386" y="214" textAnchor="middle" fontSize="10" fill="#475569">Iterations drawn (1 to 160)</text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 14.1: Markov Chain State Transition & Stationary Distribution Simulator
// ===========================================================================

export function MarkovChainStationarySim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [rainPersist, setRainPersist] = useState(0.6);
  const { time, reset } = useSimClock(playing, speed, 1.35);

  const { history, piStar } = useMemo(() => {
    const T = [
      [0.7, 0.2, 0.1],
      [0.3, 0.4, 0.3],
      [0.2, 1 - 0.2 - rainPersist, rainPersist],
    ];
    let pi = [1, 0, 0];
    const hist: number[][] = [pi];
    for (let t = 1; t <= 18; t++) {
      const nxt = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) nxt[j] += pi[i] * T[i][j];
      }
      pi = nxt;
      hist.push(pi);
    }
    let st = [1 / 3, 1 / 3, 1 / 3];
    for (let k = 0; k < 60; k++) {
      const nxt = [0, 0, 0];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) nxt[j] += st[i] * T[i][j];
      st = nxt;
    }
    return { history: hist, piStar: st };
  }, [rainPersist]);

  const step = Math.min(18, Math.floor(time));
  const cur = history[step] ?? history[0];
  const labels = ["Sunny", "Cloudy", "Rainy"];
  const colors = ["#B45309", "#475569", "#1B3B8C"];

  return (
    <AISimulationCard
      code="14.1"
      title="Markov Chain & Stationary Distribution Simulator"
      subtitle="Slide P(Rain -> Rain) persistence and watch occupancy vector pi_t = pi_0 * T^t converge smoothly to stationary equilibrium pi*."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <SimSlider
          label="Rain Persistence P(Rain -> Rain)"
          value={rainPersist}
          min={0.1}
          max={0.75}
          step={0.05}
          unit=""
          decimals={2}
          onChange={(v) => { setRainPersist(v); reset(); }}
        />
      }
      formulaReadout={`pi_{t+1} = pi_t * T  |  pi* = [${piStar.map((x) => x.toFixed(2)).join(", ")}]`}
      metrics={[
        { label: "Time Step", value: `t = ${step}`, tone: "cobalt" },
        { label: "pi_t(Sunny)", value: `${(cur[0] * 100).toFixed(1)}%`, tone: "amber" },
        { label: "pi_t(Cloudy)", value: `${(cur[1] * 100).toFixed(1)}%`, tone: "slate" },
        { label: "pi_t(Rainy)", value: `${(cur[2] * 100).toFixed(1)}%`, tone: "cobalt" },
      ]}
      explanation={`An irreducible, aperiodic finite Markov chain forgets its starting state pi_0 = [1, 0, 0] and settles onto the unique stationary distribution pi* satisfying pi* = pi* T.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {labels.map((lbl, i) => {
          const cx = 180 + i * 200;
          const rad = 22 + cur[i] * 42;
          return (
            <g key={lbl}>
              <circle cx={cx} cy="92" r={rad} fill={colors[i]} opacity="0.2" stroke={colors[i]} strokeWidth="2.4" />
              <text x={cx} y="88" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">{lbl}</text>
              <text x={cx} y="105" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill={colors[i]}>
                {(cur[i] * 100).toFixed(1)}%
              </text>
              <text x={cx} y="168" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#15803D">
                pi* = {(piStar[i] * 100).toFixed(1)}%
              </text>
            </g>
          );
        })}
        <text x="380" y="206" textAnchor="middle" fontSize="10" fill="#475569">
          Starting from 100% Sunny at t=0, mass redistributes across states until pi_t matches pi*.
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 14.2: Hidden Markov Model (HMM) Forward Filtering & Smoothing
// ===========================================================================

function computeHmm(obs: boolean[]) {
  const n = obs.length;
  const fwd: number[] = [];
  let prev = 0.5;
  for (let t = 0; t < n; t++) {
    const pred = t === 0 ? prev : 0.7 * prev + 0.3 * (1 - prev);
    const eT = obs[t] ? 0.9 : 0.1;
    const eF = obs[t] ? 0.2 : 0.8;
    const uT = pred * eT;
    const uF = (1 - pred) * eF;
    prev = uT / (uT + uF);
    fwd.push(prev);
  }
  const bwd: Array<[number, number]> = Array.from({ length: n }, () => [1, 1]);
  for (let t = n - 2; t >= 0; t--) {
    const eT = obs[t + 1] ? 0.9 : 0.1;
    const eF = obs[t + 1] ? 0.2 : 0.8;
    const nT = 0.7 * eT * bwd[t + 1][0] + 0.3 * eF * bwd[t + 1][1];
    const nF = 0.3 * eT * bwd[t + 1][0] + 0.7 * eF * bwd[t + 1][1];
    const sm = nT + nF || 1;
    bwd[t] = [nT / sm, nF / sm];
  }
  const smooth = fwd.map((f, t) => {
    const uT = f * bwd[t][0];
    const uF = (1 - f) * bwd[t][1];
    return uT / (uT + uF);
  });
  return { fwd, smooth };
}

export function HmmFilterSmoothSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [obs, setObs] = useState<boolean[]>([true, true, false, true, true]);
  const { reset } = useSimClock(playing, speed, 1);

  const { fwd, smooth } = useMemo(() => computeHmm(obs), [obs]);
  const toggleObs = (i: number) => setObs((p) => p.map((v, j) => (j === i ? !v : v)));

  return (
    <AISimulationCard
      code="14.2"
      title="HMM Forward Filtering & Forward-Backward Smoothing"
      subtitle="Click any day's Umbrella observation (U / ~U) to compare online Filtering P(R_t|e_1:t) with hindsight Smoothing P(R_t|e_1:5)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setObs([true, true, false, true, true]); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Filtered P(Rain_t | e_1:t)", color: "#1B3B8C" },
        { label: "Smoothed P(Rain_t | e_1:5)", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {obs.map((u, i) => (
            <SimModeButton key={i} active={u} onClick={() => toggleObs(i)}>
              Day {i + 1}: {u ? "Umbrella" : "No Umb"}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Day 3 Filtered = ${(fwd[2] * 100).toFixed(1)}%  vs  Smoothed = ${(smooth[2] * 100).toFixed(1)}%`}
      metrics={[
        { label: "Day 1 Filt / Smooth", value: `${(fwd[0] * 100).toFixed(0)}% / ${(smooth[0] * 100).toFixed(0)}%`, tone: "cobalt" },
        { label: "Day 3 Filt / Smooth", value: `${(fwd[2] * 100).toFixed(0)}% / ${(smooth[2] * 100).toFixed(0)}%`, tone: "green" },
        { label: "Day 5 (Same!)", value: `${(fwd[4] * 100).toFixed(1)}%`, tone: "slate" },
        { label: "Evidence String", value: obs.map((x) => (x ? "U" : "~U")).join(" "), tone: "amber" },
      ]}
      explanation={`Filtering uses only past and current observations, so toggling Day 4 or 5 leaves earlier filtered bars unchanged. Smoothing runs a backward pass so later Umbrella sightings pull earlier hidden rain probabilities upward.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="60" y1="184" x2="700" y2="184" stroke="#94A3B8" strokeWidth="1.4" />
        {obs.map((u, i) => {
          const x = 100 + i * 124;
          const fh = fwd[i] * 126;
          const sh = smooth[i] * 126;
          return (
            <g key={i} onClick={() => toggleObs(i)} style={{ cursor: "pointer" }}>
              <rect x={x - 24} y={184 - fh} width="24" height={fh} rx="4" fill="#1B3B8C" />
              <rect x={x + 4} y={184 - sh} width="24" height={sh} rx="4" fill="#15803D" />
              <text x={x - 12} y={178 - fh} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1B3B8C">{(fwd[i] * 100).toFixed(0)}%</text>
              <text x={x + 16} y={178 - sh} textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803D">{(smooth[i] * 100).toFixed(0)}%</text>
              <text x={x + 2} y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Day {i + 1} ({u ? "U" : "~U"})</text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 14.3: Viterbi Trellis & Optimal Path Backtracker
// ===========================================================================

export function ViterbiTrellisSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [obs, setObs] = useState<boolean[]>([true, true, false, true, true]);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const { dp, bp, bestPath } = useMemo(() => {
    const n = obs.length;
    const dpTable: Array<[number, number]> = []; // [P(Sun), P(Rain)]
    const back: Array<[number, number]> = [];
    for (let t = 0; t < n; t++) {
      const eR = obs[t] ? 0.9 : 0.1;
      const eS = obs[t] ? 0.2 : 0.8;
      if (t === 0) {
        dpTable.push([0.5 * eS, 0.5 * eR]);
        back.push([0, 0]);
      } else {
        const pS0 = dpTable[t - 1][0] * 0.7;
        const pS1 = dpTable[t - 1][1] * 0.3;
        const pR0 = dpTable[t - 1][0] * 0.3;
        const pR1 = dpTable[t - 1][1] * 0.7;
        dpTable.push([Math.max(pS0, pS1) * eS, Math.max(pR0, pR1) * eR]);
        back.push([pS0 >= pS1 ? 0 : 1, pR0 >= pR1 ? 0 : 1]);
      }
    }
    const path: number[] = Array(n).fill(0);
    path[n - 1] = dpTable[n - 1][1] >= dpTable[n - 1][0] ? 1 : 0;
    for (let t = n - 2; t >= 0; t--) path[t] = back[t + 1][path[t + 1]];
    return { dp: dpTable, bp: back, bestPath: path };
  }, [obs]);

  const activeT = Math.min(4, Math.floor(time) % 5);
  const toggleObs = (i: number) => setObs((p) => p.map((v, j) => (j === i ? !v : v)));

  return (
    <AISimulationCard
      code="14.3"
      title="Viterbi Trellis & Optimal Path Backtracker"
      subtitle="Trace max-product scores across the HMM trellis and backtrack surviving pointers to recover the single most likely state sequence."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Surviving DP backpointer", color: "#1B3B8C" },
        { label: "Optimal Viterbi sequence", color: "#15803D" },
      ]}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {obs.map((u, i) => (
            <SimModeButton key={i} active={u} onClick={() => toggleObs(i)}>
              t={i + 1}: {u ? "U" : "~U"}
            </SimModeButton>
          ))}
        </div>
      }
      formulaReadout={`Viterbi Path: ${bestPath.map((s) => (s ? "R" : "S")).join(" -> ")}  |  Joint Prob = ${Math.max(dp[4][0], dp[4][1]).toFixed(4)}`}
      metrics={[
        { label: "Active Step", value: `t = ${activeT + 1} / 5`, tone: "cobalt" },
        { label: "Optimal Path", value: bestPath.map((s) => (s ? "R" : "S")).join("-"), tone: "green" },
        { label: "Max Score", value: Math.max(dp[4][0], dp[4][1]).toFixed(4), tone: "slate" },
        { label: "DP Complexity", value: "O(T * |S|^2)", tone: "amber" },
      ]}
      explanation={`Instead of summing over all possible paths like Filtering, Viterbi replaces the sum with max and stores the winning predecessor at each node. Backtracking from the final highest-scoring state recovers the globally optimal sequence without exponential search.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Surviving Backpointer Edges */}
        {[1, 2, 3, 4].map((t) => {
          if (t > activeT) return null;
          return [0, 1].map((s) => {
            const prevS = bp[t][s];
            const onBest = activeT === 4 && bestPath[t] === s && bestPath[t - 1] === prevS;
            return (
              <line
                key={`${t}-${s}`}
                x1={110 + (t - 1) * 135}
                y1={prevS === 1 ? 66 : 154}
                x2={110 + t * 135}
                y2={s === 1 ? 66 : 154}
                stroke={onBest ? "#15803D" : "#1B3B8C"}
                strokeWidth={onBest ? 4 : 1.8}
                opacity={onBest ? 1 : 0.5}
              />
            );
          });
        })}

        {/* Trellis Nodes */}
        {[0, 1, 2, 3, 4].map((t) =>
          [1, 0].map((s) => {
            const x = 110 + t * 135;
            const y = s === 1 ? 66 : 154;
            const onBest = activeT === 4 && bestPath[t] === s;
            return (
              <g key={`${t}-${s}`}>
                <rect
                  x={x - 42}
                  y={y - 22}
                  width="84"
                  height="44"
                  rx="8"
                  fill={onBest ? "#F0FDF4" : t <= activeT ? "#EFF4FC" : "#FAF9F6"}
                  stroke={onBest ? "#15803D" : t <= activeT ? "#1B3B8C" : "#CBD5E1"}
                  strokeWidth={onBest ? 2.6 : 1.5}
                />
                <text x={x} y={y - 3} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">{s ? "Rain" : "Sun"}</text>
                <text x={x} y={y + 13} textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">
                  {t <= activeT ? dp[t][s].toFixed(4) : "..."}
                </text>
              </g>
            );
          })
        )}
        <text x="380" y="206" textAnchor="middle" fontSize="10" fill="#475569">
          Observations: {obs.map((x, i) => `t${i + 1}=${x ? "U" : "~U"}`).join("  ")}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 14.4: 1D Kalman Filter Predict-Update Tracker
// ===========================================================================

export function KalmanFilter1dSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [Q, setQ] = useState(0.25);
  const [R, setR] = useState(4.0);
  const { time, reset } = useSimClock(playing, speed, 2.2);

  const trace = useMemo(() => {
    const rng = createSeededRng(14401);
    const steps: Array<{ t: number; truth: number; z: number; est: number; sig: number; K: number }> = [];
    let truth = 0;
    let est = 0;
    let P = 2.0;

    for (let t = 0; t < 24; t++) {
      // Box-Muller noise scaled deterministically
      const u1 = Math.max(1e-6, rng());
      const u2 = rng();
      const gauss = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const z = truth + gauss * Math.sqrt(R);

      // Predict
      const xPred = est + 1.0;
      const pPred = P + Q;
      // Update
      const K = pPred / (pPred + R);
      est = xPred + K * (z - xPred);
      P = (1 - K) * pPred;
      steps.push({ t, truth, z, est, sig: Math.sqrt(P), K });
      truth += 1.0;
    }
    return steps;
  }, [Q, R]);

  const n = Math.max(2, Math.min(24, Math.floor(time) + 1));
  const slice = trace.slice(0, n);
  const cur = slice[slice.length - 1];
  const sensorRmse = Math.sqrt(slice.reduce((s, p) => s + (p.z - p.truth) ** 2, 0) / slice.length);
  const kfRmse = Math.sqrt(slice.reduce((s, p) => s + (p.est - p.truth) ** 2, 0) / slice.length);

  const mx = (t: number) => 56 + (t / 23) * 660;
  const my = (v: number) => 190 - ((v + 4) / 32) * 150;
  const bandTop = slice.map((p) => `${mx(p.t)},${my(p.est + 2 * p.sig)}`);
  const bandBot = slice.slice().reverse().map((p) => `${mx(p.t)},${my(p.est - 2 * p.sig)}`);

  return (
    <AISimulationCard
      code="14.4"
      title="1D Kalman Filter Predict-Update Tracker"
      subtitle="Adjust Process Noise Q and Measurement Noise R to watch Kalman Gain K_t balance model predictions against noisy sensor readings."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "True Position", color: "#15803D" },
        { label: "Noisy Sensor z_t", color: "#DC2626" },
        { label: "Kalman Mean +- 2sigma", color: "#1B3B8C" },
      ]}
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SimSlider label="Process Noise Q (Motion Uncertainty)" value={Q} min={0.05} max={2.5} step={0.05} unit="" decimals={2} onChange={(v) => { setQ(v); reset(); }} />
          <SimSlider label="Measurement Noise R (Sensor Variance)" value={R} min={0.5} max={12} step={0.5} unit="" decimals={1} onChange={(v) => { setR(v); reset(); }} />
        </div>
      }
      formulaReadout={`K_t = P_pred / (P_pred + R) = ${cur.K.toFixed(3)}  |  RMSE: Sensor=${sensorRmse.toFixed(2)} vs Kalman=${kfRmse.toFixed(2)}`}
      metrics={[
        { label: "Kalman Gain K_t", value: cur.K.toFixed(3), tone: "cobalt" },
        { label: "Sensor RMSE", value: sensorRmse.toFixed(2), tone: "red" },
        { label: "Kalman RMSE", value: kfRmse.toFixed(2), tone: kfRmse <= sensorRmse ? "green" : "amber" },
        { label: "Uncertainty (2s)", value: `+-${(2 * cur.sig).toFixed(2)}`, tone: "slate" },
      ]}
      explanation={`Kalman Gain K_t automatically weighs trust: when Sensor Variance R is huge, K_t shrinks toward 0 so the filter trusts its smooth motion prediction. When Process Noise Q is high, K_t rises toward 1 so the filter snaps tightly onto fresh measurements.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="56" y1="190" x2="716" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="56" y1="40" x2="56" y2="190" stroke="#94A3B8" strokeWidth="1.4" />
        {/* +- 2 sigma band */}
        <polygon points={[...bandTop, ...bandBot].join(" ")} fill="#DBEAFE" opacity="0.6" />
        {/* Truth */}
        <polyline points={slice.map((p) => `${mx(p.t)},${my(p.truth)}`).join(" ")} fill="none" stroke="#15803D" strokeWidth="2.2" strokeDasharray="5 3" />
        {/* Kalman Mean */}
        <polyline points={slice.map((p) => `${mx(p.t)},${my(p.est)}`).join(" ")} fill="none" stroke="#1B3B8C" strokeWidth="2.6" />
        {/* Noisy readings */}
        {slice.map((p) => (
          <circle key={p.t} cx={mx(p.t)} cy={my(p.z)} r="3.6" fill="#DC2626" opacity="0.85" />
        ))}
        <text x="386" y="212" textAnchor="middle" fontSize="10" fill="#475569">Time step t (0 to 23)</text>
      </svg>
    </AISimulationCard>
  );
}
