import type { ReactNode } from "react";
import type { AnimationKey } from "@/lib/animation-map";

export interface IsadAnimationStep {
  headline: string;
  explanation: string;
  delta: string;
  tone?: "cobalt" | "verified" | "amber";
}

export type IsadAnimationKey =
  | "sdlc-feasibility-flow"
  | "cpm-pert-network"
  | "requirements-usecase"
  | "activity-swimlane-flow"
  | "state-class-uml"
  | "sequence-interaction-flow"
  | "arch-dfd-flow"
  | "evm-risk-dashboard";

export const ISAD_STEPS_BY_KEY: Record<IsadAnimationKey, IsadAnimationStep[]> = {
  "sdlc-feasibility-flow": [
    {
      headline: "Planning sets the goal and WBS scope",
      explanation:
        "Every project begins by clarifying the real business problem and decomposing total deliverables into a clean Work Breakdown Structure (WBS) before estimating cost or deadlines.",
      delta: "Stage 1: Planning  |  WBS 100% Rule scopes work packages",
      tone: "cobalt",
    },
    {
      headline: "4-pillar feasibility gate checks viability early",
      explanation:
        "Before approving big budgets, teams check four gates: Technical (can we build it?), Economic (payback/ROI/NPV positive?), Operational (will staff use it?), and Schedule (realistic date?).",
      delta: "Gate Check: Technical | Economic | Operational | Schedule",
      tone: "verified",
    },
    {
      headline: "Analysis defines what the system must do",
      explanation:
        "Analysts gather honest needs from stakeholders and document testable requirements and business processes while changes are still inexpensive.",
      delta: "Stage 2: Analysis  |  Deliverable: Approved SRS & models",
      tone: "cobalt",
    },
    {
      headline: "Design translates needs into buildable blueprints",
      explanation:
        "Architects map structural classes, object lifecycles, interfaces, deployment nodes, and balanced data flows so developers build against one agreed design.",
      delta: "Stage 3: Design  |  UML + DFD + Topology ready",
      tone: "cobalt",
    },
    {
      headline: "Build, Deploy, and Maintain close the lifecycle",
      explanation:
        "Teams code and test against acceptance criteria, launch safely into production, monitor real health metrics, and feed lessons back into future improvements.",
      delta: "Stages 4-6: Build -> Deploy -> Maintain  |  Full SDLC loop",
      tone: "verified",
    },
  ],
  "cpm-pert-network": [
    {
      headline: "Build the AON task network",
      explanation:
        "Each box holds one task and its duration, connected by predecessor arrows. Here A (3d) splits into parallel paths B -> D and C -> E before merging at F (4d).",
      delta: "Paths: A-B-D-F (16d)  |  A-C-E-F (15d)",
      tone: "cobalt",
    },
    {
      headline: "Forward pass computes ES and EF (use MAX at merges)",
      explanation:
        "Moving left to right from day 0, EF = ES + Duration. At merge node F, wait for the latest predecessor: max(EF_D = 12, EF_E = 11) = 12, giving total duration 16 days.",
      delta: "Forward Pass: ES(F) = max(12, 11) = 12  |  Duration = 16d",
      tone: "cobalt",
    },
    {
      headline: "Backward pass computes LF and LS (use MIN at splits)",
      explanation:
        "Moving right to left from day 16, LS = LF - Duration. At split node A, pick the earliest required successor start: min(LS_B = 3, LS_C = 4) = 3.",
      delta: "Backward Pass: LF(A) = min(3, 4) = 3  |  LS(A) = 0",
      tone: "cobalt",
    },
    {
      headline: "Zero-slack tasks form the Critical Path",
      explanation:
        "Slack = LS - ES. Tasks A, B, D, and F have 0 days of slack—any delay pushes the launch date back immediately. Tasks C and E carry 1 day of safe buffer.",
      delta: "Critical Path: A -> B -> D -> F (Slack = 0)  |  C, E Slack = 1d",
      tone: "amber",
    },
    {
      headline: "PERT handles uncertainty using three estimates",
      explanation:
        "When task lengths vary, PERT blends Optimistic (O), Most Likely (M), and Pessimistic (P) times into expected time te = (O + 4M + P) / 6 and sums variance on the critical path only.",
      delta: "PERT: te = (O + 4M + P) / 6  |  Var = ((P - O) / 6)^2",
      tone: "verified",
    },
  ],
  "requirements-usecase": [
    {
      headline: "Capture Functional and Non-Functional requirements",
      explanation:
        "Functional Requirements (FR) list specific actions the system performs. Non-Functional Requirements (NFR) define measurable quality targets like speed, uptime, and security.",
      delta: "FR: Checkout cart  |  NFR: < 1.5s p95 over TLS 1.3",
      tone: "cobalt",
    },
    {
      headline: "Draw the System Boundary and Actors",
      explanation:
        "External people (Customer) sit outside on the left; supporting systems (Payment Gateway) sit outside on the right. Only software goals live inside the boundary box.",
      delta: "Actors outside boundary  |  Goals inside boundary",
      tone: "cobalt",
    },
    {
      headline: "Associate actors with core Use Case goals",
      explanation:
        "Solid lines connect each actor to the verb-noun goal they participate in—like Checkout Cart—giving stakeholders a crisp menu of system value.",
      delta: "Customer -- Checkout Cart -- Payment Gateway",
      tone: "cobalt",
    },
    {
      headline: "Connect mandatory reuse with <<include>>",
      explanation:
        "Because every checkout MUST verify identity, draw a dashed <<include>> arrow pointing outward from the base Use Case (Checkout Cart) to Verify Login.",
      delta: "Checkout Cart --<<include>>--> Verify Login (always runs)",
      tone: "verified",
    },
    {
      headline: "Attach optional steps with <<extend>>",
      explanation:
        "Applying a coupon is optional, so draw a dashed <<extend>> arrow pointing inward from Apply Coupon back toward Checkout Cart—keeping the base flow tidy.",
      delta: "Apply Coupon --<<extend>>--> Checkout Cart (optional)",
      tone: "amber",
    },
  ],
  "activity-swimlane-flow": [
    {
      headline: "Workflow starts in the Customer swimlane",
      explanation:
        "Swimlanes show clearly who owns every step. The solid Initial Node fires Place Order inside the Customer lane and hands control over to Billing.",
      delta: "Initial Node -> Place Order (Customer lane)",
      tone: "cobalt",
    },
    {
      headline: "Decision diamond splits mutually exclusive guards",
      explanation:
        "Inside Billing, Check Payment uses square-bracket guards. Only one branch runs (OR logic): [approved] proceeds forward, while [declined] exits cleanly to Notify Failure.",
      delta: "OR Split: [approved] vs [declined]  |  No overlap",
      tone: "amber",
    },
    {
      headline: "Fork bar launches parallel tasks together",
      explanation:
        "Once payment succeeds, a thick Fork bar splits work into two concurrent branches: Billing emails the PDF invoice while Warehouse packs the physical box at the same time.",
      delta: "AND Fork: Send Invoice || Pack Box run concurrently",
      tone: "cobalt",
    },
    {
      headline: "Join bar waits until both parallel branches finish",
      explanation:
        "The Join bar synchronizes only the parallel branches created by the Fork—preventing shipment until both packing and invoicing complete without causing deadlock.",
      delta: "AND Join: Waits for both Invoice + Box -> Ready",
      tone: "verified",
    },
    {
      headline: "Activity Final node closes the workflow",
      explanation:
        "Warehouse hands the package to the courier and completes the Activity Final bullseye. Every valid path reaches a clean ending with zero dangling arrows.",
      delta: "Ship Order -> Activity Final (All lanes complete)",
      tone: "verified",
    },
  ],
  "state-class-uml": [
    {
      headline: "Order object enters its Initial state",
      explanation:
        "A State Machine tracks one entity's legal statuses. A brand-new Order starts in Pending Payment, reserving stock briefly while waiting for checkout confirmation.",
      delta: "Initial -> Pending Payment (entry / reserveStock)",
      tone: "cobalt",
    },
    {
      headline: "Guard condition controls each state transition",
      explanation:
        "Transitions follow event [guard] / action. Only when pay [cardApproved] evaluates true does the Order advance to Paid—blocking unapproved jumps automatically.",
      delta: "Pending -- pay [cardApproved] --> Paid",
      tone: "verified",
    },
    {
      headline: "Forward lifecycle completes without trap states",
      explanation:
        "Dispatch moves Paid to Shipped, then delivery finishes at Delivered. No non-final state strands an Order permanently without a valid way out.",
      delta: "Paid -> Shipped -> Delivered (Final state reached)",
      tone: "verified",
    },
    {
      headline: "Compare Association and Aggregation (hollow diamond)",
      explanation:
        "On the Class Diagram side, a simple Association links Customer (1) to Order (0..*). Aggregation (hollow diamond) shows a weak grouping like Team and Employee—members survive deletion.",
      delta: "Association (1 to 0..*)  |  Aggregation (hollow diamond)",
      tone: "cobalt",
    },
    {
      headline: "Apply Composition (filled diamond) and Inheritance",
      explanation:
        "Composition (filled diamond) enforces strict ownership: deleting an Order deletes its OrderItems too. Inheritance (hollow triangle) models a true is-a role like ExpressOrder is-a Order.",
      delta: "Composition (filled diamond)  |  Inheritance (hollow triangle)",
      tone: "amber",
    },
  ],
  "sequence-interaction-flow": [
    {
      headline: "Participants line up with vertical lifelines",
      explanation:
        "Time runs top to bottom along dashed lifelines: Actor (Customer) -> UI (OrderUI) -> Service (OrderSvc) -> External (PaymentGW). Narrow activation bars show active work.",
      delta: "Lifelines: Customer | OrderUI | OrderSvc | PaymentGW",
      tone: "cobalt",
    },
    {
      headline: "Synchronous request blocks until reply",
      explanation:
        "Solid lines with filled arrowheads mean the caller pauses for an answer—here OrderUI calls submitOrder() on OrderSvc, which triggers internal total calculation.",
      delta: "Sync Call (filled arrow): submitOrder(cartId)",
      tone: "cobalt",
    },
    {
      headline: "Combined fragment handles loop retries",
      explanation:
        "A loop [1..3 retries] box wraps transient network attempts to PaymentGW, making repeating behavior readable without copying the same arrow three times.",
      delta: "Fragment: loop [1..3] -> charge(amount)",
      tone: "amber",
    },
    {
      headline: "alt fragment splits approved vs. declined paths",
      explanation:
        "Inside the alt frame, mutually exclusive guards separate [approved] receipt confirmation from [else] showing a clean decline notice—matching the class methods.",
      delta: "Fragment: alt [approved] / [else declined]",
      tone: "cobalt",
    },
    {
      headline: "Dashed return arrows complete the interaction",
      explanation:
        "Each synchronous call returns cleanly via dashed open arrows back to the Customer screen, confirming message names match declared Class Diagram operations.",
      delta: "Return (dashed): orderConfirmed -> UI display",
      tone: "verified",
    },
  ],
  "arch-dfd-flow": [
    {
      headline: "Component modules define clean interfaces",
      explanation:
        "Logically, related classes group into Web UI, Order API, and DB Adapter components communicating through provided (lollipop) and required (socket) interfaces.",
      delta: "Logical: WebUI -> OrderAPI (IOrder) -> DBAdapter",
      tone: "cobalt",
    },
    {
      headline: "Deployment maps artifacts onto isolated nodes",
      explanation:
        "Physically, artifacts run inside tiered nodes: Public Edge over HTTPS :443 forwards to private App Nodes, keeping PostgreSQL :5432 isolated from the internet.",
      delta: "Topology: Edge :443 -> App Node -> Private DB :5432",
      tone: "verified",
    },
    {
      headline: "Context DFD shows system boundary flows",
      explanation:
        "Level-0 wraps the entire system into one Process 0.0 bubble. Only external entities and net input/output data flows appear—zero internal data stores.",
      delta: "Level-0: Customer -> Request -> 0.0 -> Receipt -> Customer",
      tone: "cobalt",
    },
    {
      headline: "Level-1 DFD routes strictly through Processes",
      explanation:
        "Inside Level-1, data flows legally: External Entity -> Process 1.0 -> Data Store D1. Direct Entity-to-Store, Store-to-Store, and Entity-to-Entity jumps are forbidden.",
      delta: "Legal Edge: Entity -> Process 1.0 -> Store D1",
      tone: "verified",
    },
    {
      headline: "Balancing confirms parent and child match",
      explanation:
        "Every input and output arrow crossing the boundary on Level-1 matches the Context Diagram identically—guaranteeing zero black holes, miracles, or vanished data.",
      delta: "DFD Balance Verified: Boundary IN/OUT identical",
      tone: "verified",
    },
  ],
  "evm-risk-dashboard": [
    {
      headline: "Lock the Planned Value (PV) baseline curve",
      explanation:
        "Before execution starts, PV traces how much of the $120k budget (BAC) should be completed over time. By Month 5, the plan calls for PV = $60k.",
      delta: "Baseline: BAC = $120k  |  Month 5 PV = $60k",
      tone: "cobalt",
    },
    {
      headline: "Plot Earned Value (EV) against Actual Cost (AC)",
      explanation:
        "Actual spending reached AC = $60k, matching PV on paper—yet verified finished work equals only EV = $48k. Comparing EV (not AC) exposes hidden trouble immediately.",
      delta: "PV = $60k  |  AC = $60k  |  EV = $48k (work gap!)",
      tone: "amber",
    },
    {
      headline: "Read SPI, CPI, and EAC forecast right away",
      explanation:
        "Both SPI = EV/PV and CPI = EV/AC drop to 0.80 (late and over budget). At this efficiency, final cost forecasts to EAC = BAC / CPI = $150k—$30k over baseline.",
      delta: "SPI = 0.80  |  CPI = 0.80  |  EAC = $150k (VAC -$30k)",
      tone: "amber",
    },
    {
      headline: "Rank risks by Probability x Impact (EMV)",
      explanation:
        "A Risk Register pairs likelihood and dollar impact: a 35% chance of an $80k migration failure ($28k EMV) demands higher priority than a frequent $10k annoyance.",
      delta: "Top Risk: P=0.35 x I=$80k = $28k EMV (Priority 1)",
      tone: "amber",
    },
    {
      headline: "Apply Avoid, Mitigate, Transfer, or Accept",
      explanation:
        "Assign a single owner to execute mitigation (dry-run migrations, rollback backups) and keep contingency reserves ready while reporting real status honestly to sponsors.",
      delta: "Strategy: Mitigate -> Residual risk lowered & tracked",
      tone: "verified",
    },
  ],
};

function DiagramNode({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  state = "idle",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  state?: "idle" | "active" | "verified" | "amber";
}) {
  const stroke =
    state === "active"
      ? "#1B3B8C"
      : state === "verified"
        ? "#15803D"
        : state === "amber"
          ? "#B45309"
          : "#CBD5E1";
  const fill =
    state === "active"
      ? "#EFF4FC"
      : state === "verified"
        ? "#F0FDF4"
        : state === "amber"
          ? "#FFFBEB"
          : "#FFFFFF";

  return (
    <g className="transition-all duration-700 ease-in-out">
      {state !== "idle" && (
        <rect
          x={x - 3.5}
          y={y - 3.5}
          width={w + 7}
          height={h + 7}
          rx={11}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.28}
          strokeWidth={2.6}
        />
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={fill}
        stroke={stroke}
        strokeWidth={state === "idle" ? 1.4 : 2}
      />
      <text
        x={x + w / 2}
        y={subtitle ? y + h / 2 - 4 : y + h / 2 + 4}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={600}
        fill="#0F172A"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          fontSize={9.2}
          fill="#475569"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          {subtitle}
        </text>
      )}
    </g>
  );
}

function PillToken({
  x,
  y,
  label,
  tone = "cobalt",
  width = 112,
}: {
  x: number;
  y: number;
  label: string;
  tone?: "cobalt" | "verified" | "amber" | "slate";
  width?: number;
}) {
  const bg =
    tone === "verified"
      ? "#15803D"
      : tone === "amber"
        ? "#B45309"
        : tone === "slate"
          ? "#0F172A"
          : "#1B3B8C";
  return (
    <g
      style={{
        transform: `translate(${x}px, ${y}px)`,
        transition: "transform 700ms ease-in-out",
      }}
    >
      <rect x={0} y={0} width={width} height={22} rx={6} fill={bg} />
      <text
        x={width / 2}
        y={14.5}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        fill="#FFFFFF"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {label}
      </text>
    </g>
  );
}

function renderSdlcFeasibility(step: number) {
  const stages = [
    { label: "Planning", sub: "WBS & Goal" },
    { label: "Analysis", sub: "SRS & Needs" },
    { label: "Design", sub: "UML & DFD" },
    { label: "Build", sub: "Code & Test" },
    { label: "Deploy", sub: "Go Live" },
    { label: "Maintain", sub: "Monitor" },
  ];
  const activeStage =
    step === 0 ? 0 : step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : 5;
  const pillars = ["Technical", "Economic", "Operational", "Schedule"];

  return (
    <g>
      <defs>
        <marker
          id="isad-arrow"
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={6}
          markerHeight={6}
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
        </marker>
      </defs>

      <text x={32} y={32} fontSize={11} fontWeight={700} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        SDLC DELIVERY LIFECYCLE
      </text>

      {stages.map((st, i) => {
        const sx = 32 + i * 126;
        const done =
          (step === 2 && i < 1) ||
          (step === 3 && i < 2) ||
          (step === 4 && i <= 5);
        const state = done
          ? "verified"
          : i === activeStage
            ? "active"
            : i < activeStage
              ? "verified"
              : "idle";
        return (
          <g key={st.label}>
            <DiagramNode
              x={sx}
              y={54}
              w={106}
              h={56}
              title={st.label}
              subtitle={st.sub}
              state={state}
            />
            {i < stages.length - 1 && (
              <line
                x1={sx + 106}
                y1={82}
                x2={sx + 124}
                y2={82}
                stroke={i < activeStage || step === 4 ? "#15803D" : "#94A3B8"}
                strokeWidth={2}
                markerEnd="url(#isad-arrow)"
              />
            )}
          </g>
        );
      })}

      {/* Feedback loop on step 4 */}
      <path
        d="M 716 110 C 716 138, 86 138, 86 112"
        fill="none"
        stroke={step === 4 ? "#15803D" : "#CBD5E1"}
        strokeWidth={1.6}
        strokeDasharray="5 4"
        markerEnd="url(#isad-arrow)"
      />
      <text x={400} y={133} textAnchor="middle" fontSize={9.5} fill="#64748B" fontFamily="Inter, system-ui, sans-serif">
        Continuous feedback &amp; maintenance loop
      </text>

      {/* WBS & 4-Pillar Feasibility Gate */}
      <rect
        x={32}
        y={162}
        width={220}
        height={118}
        rx={10}
        fill="#FAF9F6"
        stroke={step === 0 ? "#1B3B8C" : "#E2E8F0"}
        strokeWidth={step === 0 ? 2 : 1.4}
      />
      <text x={50} y={186} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        WBS (100% RULE)
      </text>
      <text x={50} y={208} fontSize={9.8} fill="#334155" fontFamily="JetBrains Mono, ui-monospace, monospace">
        1.0 System Upgrade
      </text>
      <text x={60} y={228} fontSize={9.5} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        |- 1.1 Discovery &amp; SRS
      </text>
      <text x={60} y={246} fontSize={9.5} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        |- 1.2 Build &amp; API
      </text>
      <text x={60} y={264} fontSize={9.5} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        |- 1.3 QA &amp; Rollout
      </text>

      <rect
        x={276}
        y={162}
        width={492}
        height={118}
        rx={10}
        fill={step >= 1 ? "#F0FDF4" : "#FAF9F6"}
        stroke={step >= 1 ? "#15803D" : "#E2E8F0"}
        strokeWidth={step === 1 ? 2 : 1.4}
      />
      <text x={296} y={186} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        4-PILLAR FEASIBILITY GATE
      </text>
      {pillars.map((p, idx) => {
        const px = 296 + idx * 116;
        const ok = step >= 1;
        return (
          <g key={p}>
            <rect
              x={px}
              y={202}
              width={106}
              height={58}
              rx={8}
              fill="#FFFFFF"
              stroke={ok ? "#15803D" : "#CBD5E1"}
              strokeWidth={1.6}
            />
            <text x={px + 53} y={226} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
              {p}
            </text>
            <text x={px + 53} y={246} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={ok ? "#15803D" : "#64748B"} fontFamily="JetBrains Mono, ui-monospace, monospace">
              {ok ? "PASS" : "CHECK"}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function renderCpmPert(step: number) {
  const showFwd = step >= 1;
  const showBwd = step >= 2;
  const highlightCrit = step >= 3;
  const showPert = step >= 4;

  const nodes = [
    { id: "A", x: 46, y: 108, dur: "3d", es: 0, ef: 3, ls: 0, lf: 3, slack: 0, crit: true },
    { id: "B", x: 224, y: 42, dur: "4d", es: 3, ef: 7, ls: 3, lf: 7, slack: 0, crit: true },
    { id: "C", x: 224, y: 164, dur: "6d", es: 3, ef: 9, ls: 4, lf: 10, slack: 1, crit: false },
    { id: "D", x: 416, y: 42, dur: "5d", es: 7, ef: 12, ls: 7, lf: 12, slack: 0, crit: true },
    { id: "E", x: 416, y: 164, dur: "2d", es: 9, ef: 11, ls: 10, lf: 12, slack: 1, crit: false },
    { id: "F", x: 604, y: 108, dur: "4d", es: 12, ef: 16, ls: 12, lf: 16, slack: 0, crit: true },
  ];

  const critStroke = highlightCrit ? "#B45309" : showFwd ? "#1B3B8C" : "#94A3B8";
  const critW = highlightCrit ? 3.2 : 2;

  return (
    <g>
      {/* Edges */}
      <line x1={164} y1={124} x2={224} y2={76} stroke={critStroke} strokeWidth={critW} />
      <line x1={164} y1={152} x2={224} y2={198} stroke="#94A3B8" strokeWidth={1.8} />
      <line x1={342} y1={76} x2={416} y2={76} stroke={critStroke} strokeWidth={critW} />
      <line x1={342} y1={198} x2={416} y2={198} stroke="#94A3B8" strokeWidth={1.8} />
      <line x1={534} y1={76} x2={604} y2={124} stroke={critStroke} strokeWidth={critW} />
      <line x1={534} y1={198} x2={604} y2={152} stroke="#94A3B8" strokeWidth={1.8} />

      {nodes.map((n) => {
        const stroke = highlightCrit
          ? n.crit
            ? "#B45309"
            : "#CBD5E1"
          : showFwd
            ? "#1B3B8C"
            : "#CBD5E1";
        const fill = highlightCrit && n.crit ? "#FFFBEB" : "#FFFFFF";
        return (
          <g key={n.id} className="transition-all duration-700 ease-in-out">
            <rect x={n.x} y={n.y} width={118} height={68} rx={8} fill={fill} stroke={stroke} strokeWidth={highlightCrit && n.crit ? 2.4 : 1.5} />
            <line x1={n.x} y1={n.y + 24} x2={n.x + 118} y2={n.y + 24} stroke="#E2E8F0" />
            <line x1={n.x} y1={n.y + 46} x2={n.x + 118} y2={n.y + 46} stroke="#E2E8F0" />
            <text x={n.x + 59} y={n.y + 16} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={highlightCrit && n.crit ? "#B45309" : "#0F172A"} fontFamily="JetBrains Mono, ui-monospace, monospace">
              {`Task ${n.id} (${n.dur})`}
            </text>
            <text x={n.x + 59} y={n.y + 39} textAnchor="middle" fontSize={9.2} fill={showFwd ? "#1B3B8C" : "#94A3B8"} fontFamily="JetBrains Mono, ui-monospace, monospace">
              {showFwd ? `ES:${n.es} | EF:${n.ef}` : "ES:- | EF:-"}
            </text>
            <text x={n.x + 59} y={n.y + 61} textAnchor="middle" fontSize={9.2} fill={showBwd ? (n.crit && highlightCrit ? "#B45309" : "#334155") : "#94A3B8"} fontFamily="JetBrains Mono, ui-monospace, monospace">
              {showBwd ? `LS:${n.ls} | LF:${n.lf} | S:${n.slack}` : "LS:- | LF:-"}
            </text>
          </g>
        );
      })}

      {/* Formula / Summary bar */}
      <rect
        x={46}
        y={250}
        width={708}
        height={42}
        rx={8}
        fill={showPert ? "#F0FDF4" : highlightCrit ? "#FFFBEB" : "#EFF4FC"}
        stroke={showPert ? "#BBF7D0" : highlightCrit ? "#FDE68A" : "#DBEAFE"}
      />
      <text x={400} y={275} textAnchor="middle" fontSize={10.8} fontWeight={600} fill={showPert ? "#15803D" : highlightCrit ? "#B45309" : "#1B3B8C"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        {showPert
          ? "PERT: te = (O + 4M + P) / 6   |   SD = (P - O) / 6   |   Var = SD^2 (sum on Critical Path)"
          : highlightCrit
            ? "CRITICAL PATH: A -> B -> D -> F = 16 days (Slack = 0)  |  C & E have 1 day slack"
            : showBwd
              ? "Backward Pass Rule: LF = MIN(successor LS)  |  Slack = LS - ES"
              : showFwd
                ? "Forward Pass Rule: ES = MAX(predecessor EF)  |  Total Duration = 16 days"
                : "Activity-on-Node (AON): 6 tasks with parallel branches B-D and C-E"}
      </text>
    </g>
  );
}

function renderRequirementsUseCase(step: number) {
  const showBoundary = step >= 1;
  const showAssoc = step >= 2;
  const showInclude = step >= 3;
  const showExtend = step >= 4;

  return (
    <g>
      <defs>
        <marker id="uc-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B3B8C" />
        </marker>
        <marker id="uc-arrow-amber" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
        </marker>
      </defs>

      {/* Left FR / NFR column */}
      <DiagramNode
        x={24}
        y={52}
        w={150}
        h={58}
        title="Functional (FR)"
        subtitle="Checkout & Login"
        state={step === 0 ? "active" : "verified"}
      />
      <DiagramNode
        x={24}
        y={128}
        w={150}
        h={58}
        title="Non-Functional"
        subtitle="< 1.5s | TLS 1.3"
        state={step === 0 ? "active" : "verified"}
      />

      <line x1={174} y1={116} x2={222} y2={116} stroke={showBoundary ? "#15803D" : "#CBD5E1"} strokeWidth={2} strokeDasharray="4 3" />

      {/* Customer Stick Figure */}
      <g opacity={showBoundary ? 1 : 0.35} className="transition-all duration-700 ease-in-out">
        <circle cx={246} cy={126} r={10} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2} />
        <line x1={246} y1={136} x2={246} y2={166} stroke="#0F172A" strokeWidth={2} />
        <line x1={230} y1={148} x2={262} y2={148} stroke="#0F172A" strokeWidth={2} />
        <line x1={246} y1={166} x2={233} y2={188} stroke="#0F172A" strokeWidth={2} />
        <line x1={246} y1={166} x2={259} y2={188} stroke="#0F172A" strokeWidth={2} />
        <text x={246} y={206} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          Customer
        </text>
      </g>

      {/* System Boundary */}
      <rect
        x={292}
        y={32}
        width={344}
        height={244}
        rx={10}
        fill="#FFFFFF"
        stroke={showBoundary ? "#1B3B8C" : "#CBD5E1"}
        strokeWidth={showBoundary ? 2 : 1.4}
      />
      <text x={464} y={54} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1B3B8C" fontFamily="Inter, system-ui, sans-serif">
        SYSTEM BOUNDARY: STOREFRONT
      </text>

      {/* Base Use Case */}
      <ellipse cx={412} cy={156} rx={84} ry={30} fill={showAssoc ? "#EFF4FC" : "#FAF9F6"} stroke={showAssoc ? "#1B3B8C" : "#CBD5E1"} strokeWidth={1.8} />
      <text x={412} y={160} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        Checkout Cart
      </text>

      {/* Included Use Case */}
      <g opacity={showInclude ? 1 : 0.35} className="transition-all duration-700 ease-in-out">
        <ellipse cx={544} cy={98} rx={68} ry={24} fill={showInclude ? "#F0FDF4" : "#FAF9F6"} stroke={showInclude ? "#15803D" : "#CBD5E1"} strokeWidth={1.8} />
        <text x={544} y={102} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          Verify Login
        </text>
        <line x1={462} y1={134} x2={498} y2={116} stroke="#1B3B8C" strokeWidth={1.8} strokeDasharray="5 3" markerEnd="url(#uc-arrow)" />
        <text x={454} y={108} fontSize={9.2} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
          &lt;&lt;include&gt;&gt;
        </text>
      </g>

      {/* Extending Use Case */}
      <g opacity={showExtend ? 1 : 0.35} className="transition-all duration-700 ease-in-out">
        <ellipse cx={536} cy={226} rx={74} ry={24} fill={showExtend ? "#FFFBEB" : "#FAF9F6"} stroke={showExtend ? "#B45309" : "#CBD5E1"} strokeWidth={1.8} />
        <text x={536} y={230} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          Apply Coupon
        </text>
        <line x1={496} y1={206} x2={456} y2={182} stroke="#B45309" strokeWidth={1.8} strokeDasharray="5 3" markerEnd="url(#uc-arrow-amber)" />
        <text x={488} y={190} fontSize={9.2} fontWeight={700} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
          &lt;&lt;extend&gt;&gt;
        </text>
      </g>

      {/* Association line */}
      <line x1={264} y1={154} x2={328} y2={156} stroke={showAssoc ? "#0F172A" : "#CBD5E1"} strokeWidth={1.8} />

      {/* Supporting actor right */}
      <g opacity={showBoundary ? 1 : 0.35}>
        <DiagramNode x={662} y={130} w={114} h={52} title="Payment" subtitle="External System" state={showAssoc ? "active" : "idle"} />
        <line x1={496} y1={156} x2={662} y2={156} stroke={showAssoc ? "#0F172A" : "#CBD5E1"} strokeWidth={1.8} />
      </g>

      <PillToken
        x={24}
        y={224}
        width={150}
        label={showExtend ? "EXTEND -> BASE" : showInclude ? "BASE -> INCLUDE" : "TRACEABLE GOALS"}
        tone={showExtend ? "amber" : showInclude ? "verified" : "cobalt"}
      />
    </g>
  );
}

function renderActivitySwimlane(step: number) {
  return (
    <g>
      <defs>
        <marker id="act-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={5.5} markerHeight={5.5} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
        </marker>
      </defs>

      {/* 3 Swimlanes */}
      {[
        { title: "CUSTOMER", y: 20, h: 86, fill: "#FAF9F6" },
        { title: "BILLING", y: 106, h: 98, fill: "#FFFFFF" },
        { title: "WAREHOUSE", y: 204, h: 88, fill: "#FAF9F6" },
      ].map((lane) => (
        <g key={lane.title}>
          <rect x={26} y={lane.y} width={748} height={lane.h} fill={lane.fill} stroke="#CBD5E1" strokeWidth={1.2} />
          <rect x={26} y={lane.y} width={96} height={lane.h} fill="#EFF4FC" stroke="#CBD5E1" strokeWidth={1.2} />
          <text x={74} y={lane.y + lane.h / 2 + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1B3B8C" fontFamily="Inter, system-ui, sans-serif">
            {lane.title}
          </text>
        </g>
      ))}

      {/* Initial Node */}
      <circle cx={154} cy={63} r={10} fill="#0F172A" />
      <line x1={164} y1={63} x2={196} y2={63} stroke="#475569" strokeWidth={1.8} markerEnd="url(#act-arrow)" />

      {/* Customer: Place Order */}
      <DiagramNode x={198} y={42} w={118} h={42} title="Place Order" state={step === 0 ? "active" : "verified"} />
      <line x1={257} y1={84} x2={257} y2={126} stroke="#475569" strokeWidth={1.8} markerEnd="url(#act-arrow)" />

      {/* Billing: Decision Diamond */}
      <polygon
        points="257,128 292,155 257,182 222,155"
        fill={step === 1 ? "#FFFBEB" : "#FFFFFF"}
        stroke={step === 1 ? "#B45309" : "#475569"}
        strokeWidth={step === 1 ? 2.2 : 1.5}
      />
      <text x={257} y={159} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        Paid?
      </text>

      {/* Declined branch */}
      <line x1={257} y1={128} x2={364} y2={63} stroke={step === 1 ? "#B45309" : "#CBD5E1"} strokeWidth={1.6} strokeDasharray="4 3" markerEnd="url(#act-arrow)" />
      <text x={302} y={96} fontSize={8.5} fontWeight={700} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
        [declined]
      </text>
      <DiagramNode x={366} y={42} w={122} h={42} title="Notify Failure" state={step === 1 ? "amber" : "idle"} />

      {/* Approved -> Fork */}
      <line x1={292} y1={155} x2={374} y2={155} stroke={step >= 2 ? "#1B3B8C" : "#94A3B8"} strokeWidth={2} markerEnd="url(#act-arrow)" />
      <text x={332} y={147} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
        [approved]
      </text>

      {/* FORK BAR */}
      <rect x={376} y={128} width={7} height={54} rx={2} fill={step >= 2 ? "#1B3B8C" : "#475569"} />
      <text x={379} y={121} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        FORK
      </text>

      {/* Parallel Branch 1: Billing Invoice */}
      <line x1={383} y1={144} x2={424} y2={144} stroke={step >= 2 ? "#1B3B8C" : "#94A3B8"} strokeWidth={1.8} markerEnd="url(#act-arrow)" />
      <DiagramNode x={426} y={124} w={124} h={40} title="Email Invoice" state={step === 2 ? "active" : step >= 3 ? "verified" : "idle"} />
      <line x1={550} y1={144} x2={590} y2={144} stroke={step >= 3 ? "#15803D" : "#94A3B8"} strokeWidth={1.8} markerEnd="url(#act-arrow)" />

      {/* Parallel Branch 2: Warehouse Pack */}
      <path d="M 383 170 L 402 170 L 402 248 L 424 248" fill="none" stroke={step >= 2 ? "#1B3B8C" : "#94A3B8"} strokeWidth={1.8} markerEnd="url(#act-arrow)" />
      <DiagramNode x={426} y={228} w={124} h={40} title="Pack Order Box" state={step === 2 ? "active" : step >= 3 ? "verified" : "idle"} />
      <path d="M 550 248 L 570 248 L 570 166 L 590 166" fill="none" stroke={step >= 3 ? "#15803D" : "#94A3B8"} strokeWidth={1.8} markerEnd="url(#act-arrow)" />

      {/* JOIN BAR */}
      <rect x={592} y={128} width={7} height={54} rx={2} fill={step >= 3 ? "#15803D" : "#475569"} />
      <text x={595} y={121} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
        JOIN
      </text>

      {/* Ship & Final */}
      <path d="M 599 155 L 618 155 L 618 248 L 628 248" fill="none" stroke={step >= 4 ? "#15803D" : "#94A3B8"} strokeWidth={1.8} markerEnd="url(#act-arrow)" />
      <DiagramNode x={630} y={228} w={88} h={40} title="Ship Box" state={step >= 4 ? "verified" : "idle"} />
      <line x1={718} y1={248} x2={736} y2={248} stroke={step >= 4 ? "#15803D" : "#94A3B8"} strokeWidth={1.8} />

      {/* Activity Final Bullseye */}
      <circle cx={750} cy={248} r={11} fill="#FFFFFF" stroke={step >= 4 ? "#15803D" : "#0F172A"} strokeWidth={2} />
      <circle cx={750} cy={248} r={6} fill={step >= 4 ? "#15803D" : "#0F172A"} />
    </g>
  );
}

function renderStateClassUml(step: number) {
  const states = [
    { name: "Pending", x: 58, s: step === 0 ? "active" : "verified" },
    { name: "Paid", x: 184, s: step === 1 ? "active" : step >= 2 ? "verified" : "idle" },
    { name: "Shipped", x: 310, s: step === 2 ? "verified" : "idle" },
    { name: "Delivered", x: 436, s: step === 2 ? "verified" : "idle" },
  ] as const;

  return (
    <g>
      <defs>
        <marker id="st-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={5.5} markerHeight={5.5} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B3B8C" />
        </marker>
      </defs>

      {/* Top Panel: State Machine */}
      <rect x={24} y={20} width={752} height={116} rx={10} fill="#FAF9F6" stroke={step <= 2 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step <= 2 ? 1.8 : 1.2} />
      <text x={42} y={42} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        STATE MACHINE: ORDER LIFECYCLE
      </text>

      <circle cx={40} cy={86} r={7} fill="#0F172A" />
      <line x1={47} y1={86} x2={58} y2={86} stroke="#1B3B8C" strokeWidth={1.6} />

      {states.map((st, idx) => (
        <g key={st.name}>
          <DiagramNode x={st.x} y={62} w={98} h={46} title={st.name} state={st.s} />
          {idx < states.length - 1 && (
            <line x1={st.x + 98} y1={85} x2={st.x + 124} y2={85} stroke="#1B3B8C" strokeWidth={1.8} markerEnd="url(#st-arrow)" />
          )}
        </g>
      ))}
      <text x={170} y={122} textAnchor="middle" fontSize={8.8} fontWeight={700} fill={step === 1 ? "#15803D" : "#475569"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        pay [cardApproved]
      </text>
      <circle cx={572} cy={85} r={10} fill="#FFFFFF" stroke={step >= 2 ? "#15803D" : "#0F172A"} strokeWidth={1.8} />
      <circle cx={572} cy={85} r={5} fill={step >= 2 ? "#15803D" : "#0F172A"} />
      <line x1={534} y1={85} x2={560} y2={85} stroke="#1B3B8C" strokeWidth={1.6} />

      <PillToken x={600} y={74} width={156} label={step === 1 ? "GUARD CHECKED" : "NO TRAP STATES"} tone={step === 1 ? "verified" : "cobalt"} />

      {/* Bottom Panel: Class Diagram Relationships */}
      <rect x={24} y={152} width={752} height={140} rx={10} fill="#FFFFFF" stroke={step >= 3 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step >= 3 ? 1.8 : 1.2} />
      <text x={42} y={176} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        CLASS DIAGRAM RELATIONSHIPS
      </text>

      {/* 4 Mini relationship cards */}
      {[
        { title: "Association", left: "Customer", right: "Order", note: "1  --------  0..*", kind: "assoc", active: step === 3 },
        { title: "Aggregation", left: "Team", right: "Employee", note: "Hollow diamond", kind: "agg", active: step === 3 },
        { title: "Composition", left: "Order", right: "LineItem", note: "Filled diamond", kind: "comp", active: step === 4 },
        { title: "Inheritance", left: "Express", right: "Order", note: "IS-A triangle", kind: "inh", active: step === 4 },
      ].map((rel, idx) => {
        const cx = 42 + idx * 182;
        const border = rel.active ? (idx >= 2 ? "#B45309" : "#1B3B8C") : "#E2E8F0";
        const bg = rel.active ? (idx >= 2 ? "#FFFBEB" : "#EFF4FC") : "#FAF9F6";
        return (
          <g key={rel.title}>
            <rect x={cx} y={190} width={170} height={86} rx={8} fill={bg} stroke={border} strokeWidth={rel.active ? 2 : 1.2} />
            <text x={cx + 85} y={208} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
              {rel.title}
            </text>
            <rect x={cx + 12} y={220} width={58} height={24} rx={4} fill="#FFFFFF" stroke="#94A3B8" />
            <text x={cx + 41} y={236} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
              {rel.left}
            </text>
            <rect x={cx + 100} y={220} width={58} height={24} rx={4} fill="#FFFFFF" stroke="#94A3B8" />
            <text x={cx + 129} y={236} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
              {rel.right}
            </text>
            <line x1={cx + 70} y1={232} x2={cx + 100} y2={232} stroke="#0F172A" strokeWidth={1.6} />
            {rel.kind === "agg" && (
              <polygon points={`${cx + 70},232 ${cx + 77},227 ${cx + 84},232 ${cx + 77},237`} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
            )}
            {rel.kind === "comp" && (
              <polygon points={`${cx + 70},232 ${cx + 77},227 ${cx + 84},232 ${cx + 77},237`} fill="#0F172A" />
            )}
            {rel.kind === "inh" && (
              <polygon points={`${cx + 100},232 ${cx + 90},227 ${cx + 90},237`} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
            )}
            <text x={cx + 85} y={264} textAnchor="middle" fontSize={8.8} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
              {rel.note}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function renderSequenceInteraction(step: number) {
  const cols = [
    { name: "Customer", x: 110 },
    { name: "OrderUI", x: 300 },
    { name: "OrderSvc", x: 500 },
    { name: "PaymentGW", x: 690 },
  ];

  return (
    <g>
      <defs>
        <marker id="seq-fill" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B3B8C" />
        </marker>
        <marker id="seq-open" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#15803D" strokeWidth={1.6} />
        </marker>
      </defs>

      {/* Lifelines */}
      {cols.map((c) => (
        <g key={c.name}>
          <DiagramNode x={c.x - 56} y={18} w={112} h={38} title={c.name} state={step === 0 ? "active" : "idle"} />
          <line x1={c.x} y1={56} x2={c.x} y2={290} stroke="#CBD5E1" strokeWidth={1.6} strokeDasharray="5 4" />
        </g>
      ))}

      {/* Activation Bars */}
      <rect x={294} y={84} width={12} height={180} rx={2} fill="#EFF4FC" stroke="#1B3B8C" />
      <rect x={494} y={108} width={12} height={138} rx={2} fill="#EFF4FC" stroke="#1B3B8C" />
      <rect x={684} y={146} width={12} height={48} rx={2} fill="#FFFBEB" stroke="#B45309" />

      {/* Sync call 1 */}
      <g opacity={step >= 1 ? 1 : 0.3}>
        <line x1={110} y1={88} x2={292} y2={88} stroke="#1B3B8C" strokeWidth={2} markerEnd="url(#seq-fill)" />
        <text x={200} y={81} textAnchor="middle" fontSize={9.5} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
          clickPay()
        </text>
        <line x1={306} y1={112} x2={492} y2={112} stroke="#1B3B8C" strokeWidth={2} markerEnd="url(#seq-fill)" />
        <text x={400} y={105} textAnchor="middle" fontSize={9.5} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
          submitOrder()
        </text>
      </g>

      {/* loop fragment */}
      <g opacity={step >= 2 ? 1 : 0.25}>
        <rect x={460} y={128} width={274} height={74} rx={6} fill={step === 2 ? "#FFFBEB" : "none"} fillOpacity={0.5} stroke="#B45309" strokeWidth={1.6} />
        <rect x={460} y={128} width={88} height={18} rx={4} fill="#B45309" />
        <text x={504} y={140.5} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          loop [1..3]
        </text>
        <line x1={506} y1={156} x2={682} y2={156} stroke="#1B3B8C" strokeWidth={2} markerEnd="url(#seq-fill)" />
        <text x={594} y={150} textAnchor="middle" fontSize={9.2} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
          charge(amount)
        </text>
        <line x1={682} y1={184} x2={508} y2={184} stroke="#15803D" strokeWidth={1.8} strokeDasharray="5 3" markerEnd="url(#seq-open)" />
        <text x={594} y={178} textAnchor="middle" fontSize={9} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
          result
        </text>
      </g>

      {/* alt fragment */}
      <g opacity={step >= 3 ? 1 : 0.25}>
        <rect x={260} y={210} width={276} height={66} rx={6} fill={step === 3 ? "#EFF4FC" : "none"} fillOpacity={0.45} stroke="#1B3B8C" strokeWidth={1.6} />
        <rect x={260} y={210} width={52} height={17} rx={4} fill="#1B3B8C" />
        <text x={286} y={222} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          alt
        </text>
        <line x1={260} y1={244} x2={536} y2={244} stroke="#1B3B8C" strokeWidth={1} strokeDasharray="4 3" />
        <text x={400} y={236} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
          [approved] &lt;-- confirmed
        </text>
        <text x={400} y={264} textAnchor="middle" fontSize={8.8} fontWeight={600} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
          [else] &lt;-- showDeclined
        </text>
      </g>

      {/* Final return */}
      <g opacity={step >= 4 ? 1 : 0.2}>
        <line x1={294} y1={262} x2={112} y2={262} stroke="#15803D" strokeWidth={2} strokeDasharray="5 3" markerEnd="url(#seq-open)" />
        <text x={200} y={255} textAnchor="middle" fontSize={9.2} fontWeight={600} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
          showReceipt()
        </text>
      </g>
    </g>
  );
}

function renderArchDfd(step: number) {
  return (
    <g>
      <defs>
        <marker id="dfd-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#15803D" />
        </marker>
      </defs>

      {/* Left: Component & Deployment */}
      <rect x={24} y={22} width={356} height={264} rx={10} fill="#FAF9F6" stroke={step <= 1 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step <= 1 ? 1.8 : 1.2} />
      <text x={42} y={46} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        COMPONENT &amp; DEPLOYMENT TIERS
      </text>

      <DiagramNode x={60} y={66} w={284} h={52} title="Public Edge / Web UI" subtitle="HTTPS :443 (TLS 1.3)" state={step === 0 || step === 1 ? "active" : "idle"} />
      <line x1={202} y1={118} x2={202} y2={140} stroke="#1B3B8C" strokeWidth={2} />
      {/* Lollipop / socket */}
      <circle cx={202} cy={128} r={4.5} fill="#FFFFFF" stroke="#1B3B8C" strokeWidth={1.8} />

      <DiagramNode x={60} y={142} w={284} h={52} title="Private App Node (Order API)" subtitle="<<component>> OrderService" state={step === 0 ? "active" : step === 1 ? "verified" : "idle"} />
      <line x1={202} y1={194} x2={202} y2={216} stroke="#15803D" strokeWidth={2} />

      <DiagramNode x={60} y={218} w={284} h={52} title="Isolated DB Node" subtitle="PostgreSQL :5432 (Private)" state={step === 1 ? "verified" : "idle"} />

      {/* Right: DFD Balancing */}
      <rect x={402} y={22} width={374} height={264} rx={10} fill="#FFFFFF" stroke={step >= 2 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step >= 2 ? 1.8 : 1.2} />
      <text x={420} y={46} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        DFD CONTEXT -&gt; LEVEL-1 BALANCING
      </text>

      {/* External Entity */}
      <DiagramNode x={424} y={84} w={104} h={54} title="Member" subtitle="External Entity" state={step >= 2 ? "active" : "idle"} />

      {/* Process Bubble */}
      <rect x={568} y={76} width={108} height={70} rx={30} fill={step >= 3 ? "#F0FDF4" : "#EFF4FC"} stroke={step >= 3 ? "#15803D" : "#1B3B8C"} strokeWidth={2} />
      <text x={622} y={106} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
        1.0
      </text>
      <text x={622} y={123} textAnchor="middle" fontSize={9.8} fontWeight={600} fill="#334155" fontFamily="Inter, system-ui, sans-serif">
        Record Loan
      </text>

      {/* Data Store */}
      <line x1={556} y1={188} x2={690} y2={188} stroke="#0F172A" strokeWidth={1.8} />
      <line x1={556} y1={226} x2={690} y2={226} stroke="#0F172A" strokeWidth={1.8} />
      <text x={622} y={211} textAnchor="middle" fontSize={10} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
        D1 Active Loans
      </text>

      {/* Legal Flows */}
      <line x1={528} y1={102} x2={566} y2={102} stroke="#15803D" strokeWidth={1.8} markerEnd="url(#dfd-arrow)" />
      <line x1={568} y1={122} x2={530} y2={122} stroke="#15803D" strokeWidth={1.8} markerEnd="url(#dfd-arrow)" />
      <line x1={622} y1={146} x2={622} y2={186} stroke="#15803D" strokeWidth={1.8} markerEnd="url(#dfd-arrow)" />

      {/* Balance Status */}
      <PillToken
        x={424}
        y={246}
        width={330}
        label={
          step >= 4
            ? "BALANCED: L0 & L1 FLOWS MATCH 100%"
            : step === 3
              ? "LEGAL: ENTITY -> PROCESS -> STORE"
              : "NO DIRECT ENTITY -> STORE FLOWS"
        }
        tone={step >= 3 ? "verified" : "cobalt"}
      />
    </g>
  );
}

function renderEvmRisk(step: number) {
  return (
    <g>
      {/* Left: EVM Curves */}
      <rect x={24} y={22} width={442} height={264} rx={10} fill="#FFFFFF" stroke={step <= 2 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step <= 2 ? 1.8 : 1.2} />
      <text x={42} y={46} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        EARNED VALUE MANAGEMENT (BAC = $120K)
      </text>

      {/* Chart Axes */}
      <line x1={68} y1={222} x2={440} y2={222} stroke="#64748B" strokeWidth={1.5} />
      <line x1={68} y1={72} x2={68} y2={222} stroke="#64748B" strokeWidth={1.5} />
      <text x={58} y={78} textAnchor="end" fontSize={8.8} fill="#64748B" fontFamily="JetBrains Mono, ui-monospace, monospace">$120k</text>
      <text x={58} y={148} textAnchor="end" fontSize={8.8} fill="#64748B" fontFamily="JetBrains Mono, ui-monospace, monospace">$60k</text>
      <text x={252} y={238} textAnchor="middle" fontSize={8.8} fill="#64748B" fontFamily="Inter, system-ui, sans-serif">
        Month 5 (Midpoint)
      </text>
      <line x1={252} y1={72} x2={252} y2={222} stroke="#CBD5E1" strokeWidth={1.2} strokeDasharray="4 3" />

      {/* PV curve (full baseline) */}
      <polyline points="68,222 252,148 432,76" fill="none" stroke="#1B3B8C" strokeWidth={2.5} />
      <text x={436} y={79} fontSize={9.2} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">PV</text>

      {/* AC curve (stops at midpoint) */}
      <polyline
        points="68,222 252,148"
        fill="none"
        stroke="#0F172A"
        strokeWidth={2.5}
        strokeDasharray="6 3"
        opacity={step >= 1 ? 1 : 0.2}
      />

      {/* EV curve (below PV/AC) */}
      <polyline
        points="68,222 252,172"
        fill="none"
        stroke="#B45309"
        strokeWidth={3}
        opacity={step >= 1 ? 1 : 0.2}
      />
      {step >= 1 && (
        <>
          <circle cx={252} cy={148} r={4.5} fill="#1B3B8C" />
          <circle cx={252} cy={172} r={5} fill="#B45309" />
          <text x={262} y={144} fontSize={8.8} fontWeight={700} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
            PV/AC $60k
          </text>
          <text x={262} y={178} fontSize={8.8} fontWeight={700} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
            EV $48k
          </text>
        </>
      )}

      {/* KPI Badges */}
      <g opacity={step >= 2 ? 1 : 0.35}>
        <PillToken x={42} y={248} width={118} label="SPI = 0.80" tone="amber" />
        <PillToken x={170} y={248} width={118} label="CPI = 0.80" tone="amber" />
        <PillToken x={298} y={248} width={144} label="EAC = $150k" tone="slate" />
      </g>

      {/* Right: Risk Exposure Panel */}
      <rect x={486} y={22} width={290} height={264} rx={10} fill="#FAF9F6" stroke={step >= 3 ? "#1B3B8C" : "#E2E8F0"} strokeWidth={step >= 3 ? 1.8 : 1.2} />
      <text x={504} y={46} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        RISK EXPOSURE (P x I)
      </text>

      {[
        { id: "RSK-03", label: "DB Migration", val: "$28k", w: 224, tone: step >= 4 ? "verified" : "amber" },
        { id: "RSK-02", label: "UI Rework", val: "$10k", w: 96, tone: "cobalt" },
        { id: "RSK-01", label: "SMS Fee Rise", val: "$8k", w: 74, tone: "cobalt" },
      ].map((r, idx) => {
        const ry = 76 + idx * 54;
        const barColor =
          r.tone === "verified" ? "#15803D" : r.tone === "amber" ? "#B45309" : "#1B3B8C";
        return (
          <g key={r.id} opacity={step >= 3 ? 1 : 0.35}>
            <text x={504} y={ry} fontSize={9.6} fontWeight={600} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
              {`${r.id}: ${r.label}`}
            </text>
            <text x={754} y={ry} textAnchor="end" fontSize={9.6} fontWeight={700} fill={barColor} fontFamily="JetBrains Mono, ui-monospace, monospace">
              {r.val}
            </text>
            <rect x={504} y={ry + 8} width={250} height={16} rx={4} fill="#E2E8F0" />
            <rect x={504} y={ry + 8} width={r.w} height={16} rx={4} fill={barColor} />
          </g>
        );
      })}

      <PillToken
        x={504}
        y={248}
        width={250}
        label={step >= 4 ? "MITIGATE: DRY RUN + BACKUP" : "RANK BY EMV = P x IMPACT"}
        tone={step >= 4 ? "verified" : "cobalt"}
      />
    </g>
  );
}

export function renderIsadScene(
  animationKey: AnimationKey,
  stepIndex: number
): ReactNode {
  switch (animationKey) {
    case "sdlc-feasibility-flow":
      return renderSdlcFeasibility(stepIndex);
    case "cpm-pert-network":
      return renderCpmPert(stepIndex);
    case "requirements-usecase":
      return renderRequirementsUseCase(stepIndex);
    case "activity-swimlane-flow":
      return renderActivitySwimlane(stepIndex);
    case "state-class-uml":
      return renderStateClassUml(stepIndex);
    case "sequence-interaction-flow":
      return renderSequenceInteraction(stepIndex);
    case "arch-dfd-flow":
      return renderArchDfd(stepIndex);
    case "evm-risk-dashboard":
    default:
      return renderEvmRisk(stepIndex);
  }
}
