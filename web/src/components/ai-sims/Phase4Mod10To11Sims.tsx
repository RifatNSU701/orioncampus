"use client";

import { useMemo, useState } from "react";
import {
  AISimulationCard,
  type AISpeed,
  SimModeButton,
  useSimClock,
} from "@/components/ai-sims/AISimulationCard";

// ===========================================================================
// 10.1: Truth-Table Model Checker & Entailment Explorer
// ===========================================================================

export function TruthTableEntailmentSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [includeQR, setIncludeQR] = useState(true);
  const [queryAtom, setQueryAtom] = useState<"R" | "Q">("R");
  const { time, reset } = useSimClock(playing, speed, 0.9);

  // KB = { P, P => Q } plus optional { Q => R }
  const rows = useMemo(() => {
    const out: Array<{ p: boolean; q: boolean; r: boolean; kb: boolean; alpha: boolean; counter: boolean }> = [];
    for (let mask = 0; mask < 8; mask++) {
      const p = Boolean(mask & 4);
      const q = Boolean(mask & 2);
      const r = Boolean(mask & 1);
      const pq = !p || q;
      const qr = !q || r;
      const kb = p && pq && (includeQR ? qr : true);
      const alpha = queryAtom === "R" ? r : q;
      out.push({ p, q, r, kb, alpha, counter: kb && !alpha });
    }
    return out;
  }, [includeQR, queryAtom]);

  const entails = rows.every((row) => !row.counter);
  const kbModels = rows.filter((r) => r.kb).length;
  const highlightIdx = Math.floor(time) % 8;

  return (
    <AISimulationCard
      code="10.1"
      title="Truth-Table Model Checker & Entailment Explorer"
      subtitle="Toggle rule (Q -> R) and target query alpha to verify whether every model satisfying KB also satisfies alpha (KB |= alpha)."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Model of KB & alpha", color: "#15803D" },
        { label: "Counterexample (KB=T, alpha=F)", color: "#DC2626" },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={includeQR} onClick={() => setIncludeQR((v) => !v)}>
            Rule (Q -&gt; R): {includeQR ? "INCLUDED" : "REMOVED"}
          </SimModeButton>
          <SimModeButton active={queryAtom === "R"} onClick={() => setQueryAtom("R")}>Query alpha = R</SimModeButton>
          <SimModeButton active={queryAtom === "Q"} onClick={() => setQueryAtom("Q")}>Query alpha = Q</SimModeButton>
        </div>
      }
      formulaReadout={`KB = { P, P -> Q${includeQR ? ", Q -> R" : ""} }  ${entails ? "|=" : "|/="}  ${queryAtom}`}
      metrics={[
        { label: "Total Worlds", value: "2^3 = 8 rows", tone: "slate" },
        { label: "Models of KB", value: `${kbModels}`, tone: "cobalt" },
        { label: "Counterexamples", value: `${rows.filter((r) => r.counter).length}`, tone: entails ? "green" : "red" },
        { label: "KB |= alpha ?", value: entails ? "ENTAILED" : "NOT ENTAILED", tone: entails ? "green" : "red" },
      ]}
      explanation={`Semantic entailment KB |= alpha means there is zero world where KB is true and alpha is false. Removing (Q -> R) leaves world (P=T, Q=T, R=F) as a red counterexample, breaking entailment of R while Q remains entailed.`}
    >
      <svg viewBox="0 0 760 248" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Header */}
        <rect x="80" y="14" width="600" height="24" rx="4" fill="#FAF9F6" stroke="#CBD5E1" />
        {["P", "Q", "R", "KB", "alpha", "Status"].map((h, i) => (
          <text key={h} x={128 + i * 96} y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
            {h}
          </text>
        ))}

        {rows.map((r, i) => {
          const y = 44 + i * 24;
          const isPulse = playing && i === highlightIdx;
          const fill = r.counter ? "#FEF2F2" : r.kb ? "#F0FDF4" : isPulse ? "#EFF4FC" : "#FFFFFF";
          const stroke = r.counter ? "#DC2626" : r.kb ? "#15803D" : "#E2E8F0";
          return (
            <g key={i}>
              <rect x="80" y={y} width="600" height="21" rx="3" fill={fill} stroke={stroke} strokeWidth={r.kb || r.counter ? 1.5 : 0.8} />
              {[r.p ? "T" : "F", r.q ? "T" : "F", r.r ? "T" : "F", r.kb ? "T" : "F", r.alpha ? "T" : "F"].map((val, j) => (
                <text key={j} x={128 + j * 96} y={y + 14.5} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight={j >= 3 ? "700" : "500"} fill="#0F172A">
                  {val}
                </text>
              ))}
              <text x="608" y={y + 14.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={r.counter ? "#DC2626" : r.kb ? "#15803D" : "#64748B"}>
                {r.counter ? "COUNTEREX" : r.kb ? "MODEL OK" : "ignore"}
              </text>
            </g>
          );
        })}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 10.2: Definite-Clause Electrical Circuit Knowledge Base
// ===========================================================================

export function CircuitKbClausesSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [s1, setS1] = useState(true);
  const [s2, setS2] = useState(true);
  const [fuseOk, setFuseOk] = useState(true);
  const [cbOk, setCbOk] = useState(true);
  const { time, reset } = useSimClock(playing, speed, 1);

  const liveW1 = fuseOk && cbOk;
  const liveW2 = liveW1 && s1;
  const lampLit = liveW2 && s2;
  const pulse = Math.sin(time * 3) * 2;

  return (
    <AISimulationCard
      code="10.2"
      title="Definite-Clause Electrical Circuit Knowledge Base"
      subtitle="Toggle breaker, fuse, and wall switches to fire Horn definite clauses h <- b1 & ... & bk and inspect derived live atoms."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setS1(true); setS2(true); setFuseOk(true); setCbOk(true); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={cbOk} onClick={() => setCbOk((v) => !v)}>Breaker ok(cb1): {cbOk ? "ON" : "TRIP"}</SimModeButton>
          <SimModeButton active={fuseOk} onClick={() => setFuseOk((v) => !v)}>Fuse ok(f1): {fuseOk ? "OK" : "BLOWN"}</SimModeButton>
          <SimModeButton active={s1} onClick={() => setS1((v) => !v)}>Switch s1: {s1 ? "CLOSED" : "OPEN"}</SimModeButton>
          <SimModeButton active={s2} onClick={() => setS2((v) => !v)}>Switch s2: {s2 ? "CLOSED" : "OPEN"}</SimModeButton>
        </div>
      }
      formulaReadout={`lit(L1) <- live(w2) & closed(s2)  |  Status: ${lampLit ? "TRUE (Lamp ON)" : "FALSE (Dark)"}`}
      metrics={[
        { label: "live(w1)", value: liveW1 ? "TRUE" : "FALSE", tone: liveW1 ? "green" : "red" },
        { label: "live(w2)", value: liveW2 ? "TRUE" : "FALSE", tone: liveW2 ? "green" : "red" },
        { label: "lit(L1)", value: lampLit ? "TRUE (LIT)" : "FALSE (OFF)", tone: lampLit ? "green" : "amber" },
        { label: "Derived Facts", value: `${[liveW1, liveW2, lampLit].filter(Boolean).length} / 3`, tone: "cobalt" },
      ]}
      explanation={`Definite clauses encode physical causality cleanly: each rule has a single positive head atom derived from conjunctions in the body. Breaking any upstream premise immediately halts downstream entailment without altering the rule base itself.`}
    >
      <svg viewBox="0 0 760 232" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Circuit Wire Path */}
        <line x1="60" y1="90" x2="170" y2="90" stroke={cbOk ? "#15803D" : "#DC2626"} strokeWidth="4" />
        <line x1="170" y1="90" x2="290" y2="90" stroke={liveW1 ? "#15803D" : "#94A3B8"} strokeWidth="4" />
        <line x1="290" y1="90" x2="410" y2="90" stroke={liveW2 ? "#15803D" : "#94A3B8"} strokeWidth="4" />
        <line x1="410" y1="90" x2="530" y2="90" stroke={lampLit ? "#15803D" : "#94A3B8"} strokeWidth="4" />

        {/* Component Pills */}
        {[
          { x: 115, label: "cb1", ok: cbOk, click: () => setCbOk((v) => !v) },
          { x: 230, label: "f1", ok: fuseOk, click: () => setFuseOk((v) => !v) },
          { x: 350, label: "s1", ok: s1, click: () => setS1((v) => !v) },
          { x: 470, label: "s2", ok: s2, click: () => setS2((v) => !v) },
        ].map((c) => (
          <g key={c.label} onClick={c.click} style={{ cursor: "pointer" }}>
            <rect x={c.x - 32} y="68" width="64" height="44" rx="8" fill={c.ok ? "#F0FDF4" : "#FEF2F2"} stroke={c.ok ? "#15803D" : "#DC2626"} strokeWidth="2.2" />
            <text x={c.x} y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{c.label}</text>
            <text x={c.x} y="102" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={c.ok ? "#15803D" : "#DC2626"}>
              {c.ok ? "ON" : "OPEN"}
            </text>
          </g>
        ))}

        {/* Lamp */}
        <circle cx="595" cy="90" r={lampLit ? 28 + (playing ? pulse * 0.6 : 0) : 26} fill={lampLit ? "#FFFBEB" : "#FAF9F6"} stroke={lampLit ? "#B45309" : "#94A3B8"} strokeWidth="3" />
        <text x="595" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill={lampLit ? "#B45309" : "#475569"}>
          {lampLit ? "LIT" : "OFF"}
        </text>

        {/* Active Rule List */}
        <rect x="60" y="142" width="640" height="72" rx="8" fill="#FAF9F6" stroke="#E2E8F0" />
        <text x="78" y="164" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill={liveW1 ? "#15803D" : "#64748B"}>
          R1: live(w1) &lt;- ok(cb1) &amp; ok(f1)    [{liveW1 ? "FIRED" : "blocked"}]
        </text>
        <text x="78" y="184" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill={liveW2 ? "#15803D" : "#64748B"}>
          R2: live(w2) &lt;- live(w1) &amp; closed(s1) [{liveW2 ? "FIRED" : "blocked"}]
        </text>
        <text x="78" y="204" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill={lampLit ? "#15803D" : "#64748B"}>
          R3: lit(L1)  &lt;- live(w2) &amp; closed(s2) [{lampLit ? "FIRED" : "blocked"}]
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 10.3: Forward Chaining vs. Backward Chaining Proof Tracer
// ===========================================================================

const FWD_STEPS = [
  { c: ["a", "b", "e"], rule: "Base facts loaded" },
  { c: ["a", "b", "e", "x"], rule: "Fire x <- e (irrelevant!)" },
  { c: ["a", "b", "e", "x", "c"], rule: "Fire c <- a & b" },
  { c: ["a", "b", "e", "x", "c", "d"], rule: "Fire d <- c" },
  { c: ["a", "b", "e", "x", "c", "d", "g"], rule: "Fire g <- d  (GOAL!)" },
];

const BWD_STEPS = [
  { stack: ["g"], rule: "Query goal: prove g" },
  { stack: ["d"], rule: "Expand g <- d" },
  { stack: ["c"], rule: "Expand d <- c" },
  { stack: ["a", "b"], rule: "Expand c <- a & b" },
  { stack: [], rule: "a, b are known facts -> PROVED!" },
];

export function ForwardBackwardChainSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const { time, reset } = useSimClock(playing, speed, 0.9);

  const step = Math.floor(time) % 5;
  const f = FWD_STEPS[step] ?? FWD_STEPS[0];
  const b = BWD_STEPS[step] ?? BWD_STEPS[0];

  return (
    <AISimulationCard
      code="10.3"
      title="Forward Chaining vs. Backward Chaining Tracer"
      subtitle="Compare bottom-up consequence set C growth (including irrelevant fact x) against top-down goal-directed SLD resolution on the same KB."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex items-center justify-between text-xs text-[#475569]">
          <span>KB Facts: <code className="font-mono font-semibold text-[#0F172A]">a, b, e</code> | Rules: <code className="font-mono text-[#0F172A]">c&lt;-a&amp;b, d&lt;-c, g&lt;-d, x&lt;-e</code></span>
          <span className="font-mono font-semibold text-[#1B3B8C]">Step {step + 1} / 5</span>
        </div>
      }
      formulaReadout={`Forward |C| = ${f.c.length} (derives x)  |  Backward Stack = [${b.stack.join(", ")}]`}
      metrics={[
        { label: "Forward Derived", value: `${f.c.length} atoms`, tone: "amber" },
        { label: "Irrelevant Work", value: f.c.includes("x") ? "Derived 'x'" : "None yet", tone: f.c.includes("x") ? "red" : "green" },
        { label: "Backward Stack", value: b.stack.length ? `[${b.stack.join(",")}]` : "Empty (OK)", tone: "cobalt" },
        { label: "Query g Status", value: step === 4 ? "PROVED" : "Tracing", tone: step === 4 ? "green" : "slate" },
      ]}
      explanation={`Forward chaining is data-driven: it computes all derivable facts (including irrelevant x <- e). Backward chaining is goal-driven: starting from query g, it expands only clauses that support g and skips unrelated facts completely.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Forward Box */}
        <rect x="28" y="20" width="336" height="186" rx="10" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.8" />
        <text x="196" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">Forward Chaining (Bottom-Up)</text>
        <text x="196" y="66" textAnchor="middle" fontSize="10" fill="#475569">{f.rule}</text>
        <g transform="translate(46, 86)">
          {f.c.map((atom, i) => (
            <g key={atom} transform={`translate(${(i % 4) * 74}, ${Math.floor(i / 4) * 44})`}>
              <rect
                x="0"
                y="0"
                width="62"
                height="32"
                rx="6"
                fill={atom === "x" ? "#FEF2F2" : atom === "g" ? "#F0FDF4" : "#FFFFFF"}
                stroke={atom === "x" ? "#DC2626" : atom === "g" ? "#15803D" : "#B45309"}
                strokeWidth="1.8"
              />
              <text x="31" y="20" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                {atom}
              </text>
            </g>
          ))}
        </g>

        {/* Backward Box */}
        <rect x="396" y="20" width="336" height="186" rx="10" fill="#EFF4FC" stroke="#DBEAFE" strokeWidth="1.8" />
        <text x="564" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B3B8C">Backward Chaining (Top-Down)</text>
        <text x="564" y="66" textAnchor="middle" fontSize="10" fill="#475569">{b.rule}</text>
        <g transform="translate(490, 92)">
          {b.stack.length === 0 ? (
            <rect x="0" y="18" width="148" height="44" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.4" />
          ) : (
            b.stack.map((gAtom, i) => (
              <g key={`${gAtom}-${i}`} transform={`translate(${i * 76}, 18)`}>
                <rect x="0" y="0" width="64" height="36" rx="6" fill="#FFFFFF" stroke="#1B3B8C" strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="700" fill="#1B3B8C">
                  ?{gAtom}
                </text>
              </g>
            ))
          )}
          {b.stack.length === 0 && (
            <text x="74" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803D">PROVED g!</text>
          )}
        </g>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 10.4: Resolution Refutation & DPLL SAT Solver
// ===========================================================================

export function ResolutionDpllSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [mode, setMode] = useState<"resolution" | "dpll">("resolution");
  const { time, reset } = useSimClock(playing, speed, 0.85);

  const step = Math.floor(time) % 4;
  const dpllSteps = [
    { label: "Unit Clause (~B)", assign: "B = False", clauses: "(~A v B)  (A v C)  (~C)" },
    { label: "Unit Propagate ~A", assign: "B = F, A = F", clauses: "(C)  (~C)" },
    { label: "Unit Clause C", assign: "B = F, A = F, C = T", clauses: "EMPTY CLAUSE [] !" },
    { label: "UNSAT Confirmed", assign: "Backtrack -> None", clauses: "KB & ~alpha UNSAT" },
  ];
  const d = dpllSteps[step] ?? dpllSteps[0];

  return (
    <AISimulationCard
      code="10.4"
      title="Resolution Refutation & DPLL SAT Solver"
      subtitle="Trace binary clause cancellation deriving the empty clause [] or watch DPLL unit propagation detect UNSAT instantly."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={mode === "resolution"} onClick={() => { setMode("resolution"); reset(); }}>
            Resolution Tree -&gt; []
          </SimModeButton>
          <SimModeButton active={mode === "dpll"} onClick={() => { setMode("dpll"); reset(); }}>
            DPLL Unit Propagation
          </SimModeButton>
        </div>
      }
      formulaReadout={mode === "resolution" ? "CNF: (~A v B) & (A v C) & (~B) & (~C)  |-  [] (contradiction)" : `DPLL Step ${step + 1}: ${d.label}  |  ${d.clauses}`}
      metrics={[
        { label: "Engine", value: mode === "resolution" ? "Resolution" : "DPLL SAT", tone: "cobalt" },
        { label: "Step", value: `${step + 1} / 4`, tone: "slate" },
        { label: "Empty Clause", value: step >= 2 ? "DERIVED []" : "Pending", tone: step >= 2 ? "green" : "amber" },
        { label: "Entailment", value: step >= 3 ? "PROVED" : "Running", tone: step >= 3 ? "green" : "cobalt" },
      ]}
      explanation={`Proof by refutation negates the query (~alpha), converts KB & ~alpha to CNF clauses, and repeatedly resolves complementary literals (like B and ~B). Reaching the empty clause [] proves contradiction—meaning KB |= alpha holds with zero counterexamples.`}
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {mode === "resolution" ? (
          <g>
            {/* Top clauses */}
            {[
              { x: 110, txt: "(~A v B)" },
              { x: 270, txt: "(~B)" },
              { x: 460, txt: "(A v C)" },
              { x: 640, txt: "(~C)" },
            ].map((c) => (
              <g key={c.txt}>
                <rect x={c.x - 56} y="24" width="112" height="34" rx="6" fill="#EFF4FC" stroke="#1B3B8C" strokeWidth="1.8" />
                <text x={c.x} y="45" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">{c.txt}</text>
              </g>
            ))}

            {/* Level 1 */}
            {step >= 1 && (
              <g>
                <line x1="110" y1="58" x2="190" y2="104" stroke="#1B3B8C" strokeWidth="2" />
                <line x1="270" y1="58" x2="190" y2="104" stroke="#DC2626" strokeWidth="2" />
                <rect x="142" y="104" width="96" height="34" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
                <text x="190" y="125" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#0F172A">(~A)</text>
              </g>
            )}
            {step >= 2 && (
              <g>
                <line x1="460" y1="58" x2="550" y2="104" stroke="#1B3B8C" strokeWidth="2" />
                <line x1="640" y1="58" x2="550" y2="104" stroke="#DC2626" strokeWidth="2" />
                <rect x="502" y="104" width="96" height="34" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
                <text x="550" y="125" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#0F172A">(A)</text>
              </g>
            )}

            {/* Empty Clause */}
            {step >= 3 && (
              <g>
                <line x1="190" y1="138" x2="370" y2="174" stroke="#15803D" strokeWidth="2.6" />
                <line x1="550" y1="138" x2="370" y2="174" stroke="#15803D" strokeWidth="2.6" />
                <rect x="296" y="172" width="148" height="40" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.6" />
                <text x="370" y="196" textAnchor="middle" fontSize="12.5" fontFamily="monospace" fontWeight="700" fill="#15803D">[] Empty Clause</text>
              </g>
            )}
          </g>
        ) : (
          <g>
            <rect x="80" y="34" width="600" height="162" rx="10" fill="#FAF9F6" stroke="#CBD5E1" />
            <text x="380" y="68" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B3B8C">{d.label}</text>
            <text x="380" y="108" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#0F172A">Assignment: {d.assign}</text>
            <rect x="130" y="130" width="500" height="40" rx="8" fill={step >= 2 ? "#FEF2F2" : "#EFF4FC"} stroke={step >= 2 ? "#DC2626" : "#1B3B8C"} strokeWidth="2" />
            <text x="380" y="155" textAnchor="middle" fontSize="12.5" fontFamily="monospace" fontWeight="700" fill={step >= 2 ? "#DC2626" : "#0F172A"}>
              {d.clauses}
            </text>
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 11.1: Ask-the-User Interactive Query & how/why Explainer
// ===========================================================================

const ASK_ATOMS = [
  { key: "power_led_off", prompt: "Is the router power LED off?", why: "Needed for rule: no_internet <- router_down <- power_led_off" },
  { key: "dns_timeout", prompt: "Do DNS lookups time out?", why: "Needed for rule: no_internet <- dns_fail <- dns_timeout" },
];

export function AskTheUserExplainerSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [showWhy, setShowWhy] = useState<string | null>(null);
  const { reset } = useSimClock(playing, speed, 1);

  const pending = ASK_ATOMS.find((a) => answers[a.key] === undefined) ?? null;
  const proved = answers.power_led_off === true || answers.dns_timeout === true;
  const failed = !pending && !proved;

  return (
    <AISimulationCard
      code="11.1"
      title="Ask-the-User Interactive Query & how/why Explainer"
      subtitle="Answer askable prompts with Yes, No, or Why? to inspect the prover's live rule-chain justification and resulting 'how' proof tree."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setAnswers({}); setShowWhy(null); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          {pending && !proved ? (
            <>
              <span className="text-xs font-semibold text-[#0F172A]">{pending.prompt}</span>
              <SimModeButton active={false} onClick={() => { setAnswers((a) => ({ ...a, [pending.key]: true })); setShowWhy(null); }}>
                Yes (True)
              </SimModeButton>
              <SimModeButton active={false} onClick={() => { setAnswers((a) => ({ ...a, [pending.key]: false })); setShowWhy(null); }}>
                No (False)
              </SimModeButton>
              <SimModeButton active={showWhy === pending.key} onClick={() => setShowWhy(pending.why)}>
                Why?
              </SimModeButton>
            </>
          ) : (
            <SimModeButton active={false} onClick={() => { setAnswers({}); setShowWhy(null); }}>
              Restart Diagnostic Query
            </SimModeButton>
          )}
        </div>
      }
      formulaReadout={`Goal: prove no_internet  |  Status: ${proved ? "PROVED (how tree ready)" : failed ? "REFUTED" : "Awaiting User Input"}`}
      metrics={[
        { label: "Active Goal", value: "no_internet", tone: "cobalt" },
        { label: "Answered", value: `${Object.keys(answers).length} / 2`, tone: "slate" },
        { label: "Outcome", value: proved ? "PROVED" : failed ? "FALSE" : "Asking", tone: proved ? "green" : failed ? "red" : "amber" },
        { label: "Explanation", value: showWhy ? "WHY Active" : proved ? "HOW Ready" : "Idle", tone: "cobalt" },
      ]}
      explanation={`Interactive expert systems ask only for missing askable facts on the active proof path. Asking 'Why?' displays the parent rule chain needing that atom, while 'How?' displays the completed deduction tree that justified the conclusion.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="380" y1="54" x2="210" y2="124" stroke={answers.power_led_off ? "#15803D" : "#CBD5E1"} strokeWidth="2.4" />
        <line x1="380" y1="54" x2="550" y2="124" stroke={answers.dns_timeout ? "#15803D" : "#CBD5E1"} strokeWidth="2.4" />

        <rect x="296" y="20" width="168" height="36" rx="8" fill={proved ? "#F0FDF4" : "#EFF4FC"} stroke={proved ? "#15803D" : "#1B3B8C"} strokeWidth="2.4" />
        <text x="380" y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">no_internet</text>

        <rect x="122" y="124" width="176" height="44" rx="8" fill={answers.power_led_off === true ? "#F0FDF4" : answers.power_led_off === false ? "#FEF2F2" : "#FFFBEB"} stroke={answers.power_led_off === true ? "#15803D" : answers.power_led_off === false ? "#DC2626" : "#B45309"} strokeWidth="2" />
        <text x="210" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">power_led_off</text>
        <text x="210" y="159" textAnchor="middle" fontSize="9.5" fill="#475569">
          {answers.power_led_off === undefined ? "Askable" : answers.power_led_off ? "User: YES" : "User: NO"}
        </text>

        <rect x="462" y="124" width="176" height="44" rx="8" fill={answers.dns_timeout === true ? "#F0FDF4" : answers.dns_timeout === false ? "#FEF2F2" : "#FAF9F6"} stroke={answers.dns_timeout === true ? "#15803D" : answers.dns_timeout === false ? "#DC2626" : "#94A3B8"} strokeWidth="2" />
        <text x="550" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">dns_timeout</text>
        <text x="550" y="159" textAnchor="middle" fontSize="9.5" fill="#475569">
          {answers.dns_timeout === undefined ? "Askable" : answers.dns_timeout ? "User: YES" : "User: NO"}
        </text>

        <rect x="64" y="182" width="632" height="28" rx="6" fill="#EFF4FC" stroke="#DBEAFE" />
        <text x="380" y="200" textAnchor="middle" fontSize="10" fontWeight="600" fill="#1B3B8C">
          {showWhy ?? (proved ? "HOW Proof: no_internet holds directly from the green verified branch above." : failed ? "No rule succeeded; add a missing fault clause or verify cabling." : "Click Yes, No, or Why? above to advance the proof.")}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 11.2: Knowledge-Level Debugger (False Positive & False Negative Isolator)
// ===========================================================================

export function KnowledgeDebuggerSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [bugNode, setBugNode] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({ safe_to_move: false });
  const { reset } = useSimClock(playing, speed, 1);

  // False positive: KB proves safe_to_move, oracle says FALSE.
  // Checking child lidar_clear: if FALSE -> bug is in lidar_clear rule; if TRUE -> bug is in safe_to_move rule itself!
  const markLidar = (isTrue: boolean) => {
    setChecked((p) => ({ ...p, lidar_clear: isTrue }));
    setBugNode(isTrue ? "safe_to_move <- lidar_clear (missing battery_ok!)" : "lidar_clear <- sensor_ping (faulty threshold!)");
  };

  return (
    <AISimulationCard
      code="11.2"
      title="Knowledge-Level Debugger (False Positive Isolator)"
      subtitle="Mark intermediate proof atoms True or False according to the real world to pinpoint the exact buggy clause in O(log n) oracle queries."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setChecked({ safe_to_move: false }); setBugNode(null); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#0F172A]">Oracle check for intermediate atom lidar_clear:</span>
          <SimModeButton active={checked.lidar_clear === true} onClick={() => markLidar(true)}>
            Mark lidar_clear = TRUE
          </SimModeButton>
          <SimModeButton active={checked.lidar_clear === false} onClick={() => markLidar(false)}>
            Mark lidar_clear = FALSE
          </SimModeButton>
        </div>
      }
      formulaReadout={`False Positive: KB |= safe_to_move, World != safe_to_move  |  Isolated: ${bugNode ?? "Pending check"}`}
      metrics={[
        { label: "Bug Class", value: "False Positive", tone: "red" },
        { label: "Oracle Queries", value: `${Object.keys(checked).length}`, tone: "cobalt" },
        { label: "Root Atom", value: "safe_to_move (F)", tone: "red" },
        { label: "Diagnosis", value: bugNode ? "Clause Found" : "Inspect Child", tone: bugNode ? "green" : "amber" },
      ]}
      explanation={`When a KB falsely proves a conclusion that is false in reality, walk down its proof tree: the first rule whose HEAD is false in the real world while ALL its BODY atoms are true in the real world is guaranteed to be an incorrect clause.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        <line x1="380" y1="68" x2="380" y2="124" stroke="#CBD5E1" strokeWidth="2.6" />
        <rect x="240" y="24" width="280" height="44" rx="8" fill={checked.lidar_clear === true ? "#FEF2F2" : "#FFFBEB"} stroke={checked.lidar_clear === true ? "#DC2626" : "#B45309"} strokeWidth="2.4" />
        <text x="380" y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">safe_to_move (Oracle: FALSE)</text>
        <text x="380" y="59" textAnchor="middle" fontSize="9.5" fill="#475569">Rule: safe_to_move &lt;- lidar_clear</text>

        <rect x="240" y="124" width="280" height="44" rx="8" fill={checked.lidar_clear === false ? "#FEF2F2" : checked.lidar_clear === true ? "#F0FDF4" : "#EFF4FC"} stroke={checked.lidar_clear === false ? "#DC2626" : checked.lidar_clear === true ? "#15803D" : "#1B3B8C"} strokeWidth="2.4" />
        <text x="380" y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
          lidar_clear (Oracle: {checked.lidar_clear === undefined ? "?" : checked.lidar_clear ? "TRUE" : "FALSE"})
        </text>
        <text x="380" y="159" textAnchor="middle" fontSize="9.5" fill="#475569">Rule: lidar_clear &lt;- sensor_ping</text>

        <text x="380" y="200" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={bugNode ? "#DC2626" : "#475569"}>
          {bugNode ? `Faulty clause isolated: ${bugNode}` : "Click TRUE or FALSE above to isolate the exact buggy rule."}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 11.3: Integrity Constraints, Assumables & Minimal Conflict Set Finder
// ===========================================================================

export function AssumablesConflictSim() {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [obsFlowLow, setObsFlowLow] = useState(true);
  const [obsTempHigh, setObsTempHigh] = useState(true);
  const { reset } = useSimClock(playing, speed, 1);

  const conflicts: string[][] = [];
  if (obsFlowLow) conflicts.push(["s1", "v1"]);
  if (obsTempHigh) conflicts.push(["v1", "p1"]);

  return (
    <AISimulationCard
      code="11.3"
      title="Integrity Constraints, Assumables & Conflict Sets"
      subtitle="Toggle observed sensor alarms to trigger integrity constraints (false <- ...) and extract minimal conflict sets of ok(c) assumptions."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => { setObsFlowLow(true); setObsTempHigh(true); reset(); }}
      speed={speed}
      onSpeedChange={setSpeed}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={obsFlowLow} onClick={() => setObsFlowLow((v) => !v)}>
            Obs: low_flow ({obsFlowLow ? "ALARM" : "OK"})
          </SimModeButton>
          <SimModeButton active={obsTempHigh} onClick={() => setObsTempHigh((v) => !v)}>
            Obs: high_temp ({obsTempHigh ? "ALARM" : "OK"})
          </SimModeButton>
        </div>
      }
      formulaReadout={`Minimal Conflicts = ${conflicts.length ? conflicts.map((c) => `{${c.join(",")}}`).join(", ") : "none (consistent)"}`}
      metrics={[
        { label: "Active Alarms", value: `${conflicts.length}`, tone: conflicts.length > 0 ? "red" : "green" },
        { label: "Consistency", value: conflicts.length === 0 ? "OK" : "CONTRADICTION", tone: conflicts.length === 0 ? "green" : "red" },
        { label: "Assumables", value: "ok(s1), ok(v1), ok(p1)", tone: "cobalt" },
        { label: "Conflict C1 / C2", value: `${conflicts.length} minimal`, tone: "amber" },
      ]}
      explanation={`Instead of hard-coding fault trees for every symptom, model-based diagnosis assumes all components work normally (ok(c)). When observed telemetry contradicts those assumptions via integrity constraint 'false <- ...', the minimal inconsistent subsets form Conflict Sets.`}
    >
      <svg viewBox="0 0 760 226" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Components */}
        {[
          { id: "s1", name: "Sensor s1", x: 150, hit: obsFlowLow },
          { id: "v1", name: "Valve v1", x: 380, hit: obsFlowLow || obsTempHigh },
          { id: "p1", name: "Pump p1", x: 610, hit: obsTempHigh },
        ].map((c) => (
          <g key={c.id}>
            <rect x={c.x - 66} y="32" width="132" height="58" rx="8" fill={c.hit ? "#FEF2F2" : "#F0FDF4"} stroke={c.hit ? "#DC2626" : "#15803D"} strokeWidth="2.4" />
            <text x={c.x} y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">{c.name}</text>
            <text x={c.x} y="75" textAnchor="middle" fontSize="10" fontFamily="monospace" fill={c.hit ? "#DC2626" : "#15803D"}>
              ok({c.id}) {c.hit ? "suspect" : "clear"}
            </text>
          </g>
        ))}

        {/* Conflict Brackets */}
        {obsFlowLow && (
          <g>
            <path d="M 150 98 L 150 124 L 380 124 L 380 98" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            <rect x="192" y="132" width="146" height="28" rx="6" fill="#FEF2F2" stroke="#DC2626" />
            <text x="265" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">C1: &#123;s1, v1&#125; -&gt; false</text>
          </g>
        )}
        {obsTempHigh && (
          <g>
            <path d="M 380 98 L 380 124 L 610 124 L 610 98" fill="none" stroke="#B45309" strokeWidth="2.2" />
            <rect x="422" y="132" width="146" height="28" rx="6" fill="#FFFBEB" stroke="#B45309" />
            <text x="495" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">C2: &#123;v1, p1&#125; -&gt; false</text>
          </g>
        )}

        <text x="380" y="198" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
          {obsFlowLow && obsTempHigh
            ? "Single component v1 appears in BOTH conflict sets (strongest fault candidate)."
            : conflicts.length === 1
              ? "Either component in the active conflict set can explain the single alarm."
              : "All ok(c) assumptions remain mutually consistent with telemetry."}
        </text>
      </svg>
    </AISimulationCard>
  );
}

// ===========================================================================
// 11.4: Consistency-Based Diagnosis & Minimal Hitting Set Tree
// ===========================================================================

export function ReiterDiagnosisSim() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<AISpeed>(1);
  const [thirdConflict, setThirdConflict] = useState(false);
  const { time, reset } = useSimClock(playing, speed, 0.85);

  // Conflicts: C1={s1,v1}, C2={v1,p1}, optional C3={s1,p1}
  const step = Math.floor(time) % 3;
  const minDiagnoses = thirdConflict ? ["{s1, v1}", "{v1, p1}", "{s1, p1}"] : ["{v1}", "{s1, p1}"];

  return (
    <AISimulationCard
      code="11.4"
      title="Consistency-Based Diagnosis & Reiter HS-Tree"
      subtitle="Expand minimal conflict sets into minimal hitting sets to enumerate parsimonious single-fault and dual-fault system diagnoses."
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={reset}
      speed={speed}
      onSpeedChange={setSpeed}
      legend={[
        { label: "Conflict node", color: "#DC2626" },
        { label: "Minimal diagnosis (VALID)", color: "#15803D" },
        { label: "Superset pruned", color: "#B45309", dashed: true },
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <SimModeButton active={!thirdConflict} onClick={() => { setThirdConflict(false); reset(); }}>
            2 Conflicts: &#123;s1,v1&#125;, &#123;v1,p1&#125;
          </SimModeButton>
          <SimModeButton active={thirdConflict} onClick={() => { setThirdConflict(true); reset(); }}>
            3 Conflicts: +&#123;s1,p1&#125;
          </SimModeButton>
        </div>
      }
      formulaReadout={`Minimal Hitting Sets = ${minDiagnoses.join(", ")}  |  No single fault when 3 pairwise conflicts exist`}
      metrics={[
        { label: "Conflicts", value: thirdConflict ? "3 sets" : "2 sets", tone: "red" },
        { label: "Tree Depth", value: `Level ${step + 1} / 3`, tone: "cobalt" },
        { label: "Single Faults", value: thirdConflict ? "0" : "1 ({v1})", tone: thirdConflict ? "amber" : "green" },
        { label: "Min Diagnoses", value: `${minDiagnoses.length}`, tone: "green" },
      ]}
      explanation={`Reiter's Hitting Set Tree branches on each component inside an unresolved conflict set. Every leaf path that hits ALL conflicts becomes a candidate diagnosis, while supersets of an already minimal diagnosis are pruned immediately for parsimony.`}
    >
      <svg viewBox="0 0 760 236" className="block h-auto w-full bg-[#FFFFFF]">
        {/* Root C1 */}
        <rect x="312" y="18" width="136" height="36" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.2" />
        <text x="380" y="40" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#DC2626">C1: &#123;s1, v1&#125;</text>

        {/* Level 2 */}
        {step >= 1 && (
          <g>
            <line x1="348" y1="54" x2="210" y2="100" stroke="#475569" strokeWidth="2" />
            <text x="266" y="76" fontSize="10" fontWeight="700" fill="#0F172A">fault(s1)</text>
            <line x1="412" y1="54" x2="550" y2="100" stroke="#475569" strokeWidth="2" />
            <text x="488" y="76" fontSize="10" fontWeight="700" fill="#0F172A">fault(v1)</text>

            <rect x="142" y="100" width="136" height="36" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
            <text x="210" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626">C2: &#123;v1, p1&#125;</text>

            {thirdConflict ? (
              <g>
                <rect x="482" y="100" width="136" height="36" rx="8" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
                <text x="550" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626">C3: &#123;s1, p1&#125;</text>
              </g>
            ) : (
              <g>
                <rect x="482" y="100" width="136" height="36" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.4" />
                <text x="550" y="122" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803D">VALID: &#123;v1&#125;</text>
              </g>
            )}
          </g>
        )}

        {/* Level 3 */}
        {step >= 2 && (
          <g>
            <line x1="176" y1="136" x2="122" y2="180" stroke={thirdConflict ? "#15803D" : "#B45309"} strokeWidth="2" strokeDasharray={thirdConflict ? undefined : "5 3"} />
            <line x1="244" y1="136" x2="298" y2="180" stroke="#15803D" strokeWidth="2" />
            <rect x="64" y="180" width="118" height="34" rx="6" fill={thirdConflict ? "#F0FDF4" : "#FFFBEB"} stroke={thirdConflict ? "#15803D" : "#B45309"} strokeWidth="2" />
            <text x="123" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill={thirdConflict ? "#15803D" : "#B45309"}>
              {thirdConflict ? "MIN {s1,v1}" : "PRUNE {s1,v1}"}
            </text>
            <rect x="236" y="180" width="124" height="34" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.2" />
            <text x="298" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">MIN &#123;s1, p1&#125;</text>

            {thirdConflict && (
              <g>
                <line x1="516" y1="136" x2="462" y2="180" stroke="#B45309" strokeWidth="2" strokeDasharray="5 3" />
                <line x1="584" y1="136" x2="638" y2="180" stroke="#15803D" strokeWidth="2" />
                <rect x="404" y="180" width="118" height="34" rx="6" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
                <text x="463" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">DUP &#123;v1, s1&#125;</text>
                <rect x="576" y="180" width="124" height="34" rx="6" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.2" />
                <text x="638" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">MIN &#123;v1, p1&#125;</text>
              </g>
            )}
          </g>
        )}
      </svg>
    </AISimulationCard>
  );
}
