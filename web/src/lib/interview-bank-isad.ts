import type { InterviewQuestion } from "./interview-bank";

export const ISAD_INTERVIEW_BANK: InterviewQuestion[] = [
  // =========================================================================
  // Role 1: Systems Analyst & Business Analyst (10)
  // =========================================================================
  {
    id: "sa-01",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Foundational",
    question:
      "How do you separate a stakeholder's requested solution (symptom) from the real root cause before recommending software?",
    modelAnswer:
      "I ask why the request matters and shadow the real daily workflow before proposing any tool. Often when managers ask for a faster app, the real issue is manual double-entry, missing status trackers, or unclear handoffs. Fixing the underlying process during analysis saves huge rework compared to automating a broken habit.",
    keyTalkingPoints: [
      "Separate Systems Analysis (what & why) from Systems Design (how)",
      "Trace actual handoffs rather than trusting wish-list emails",
      "Frame root cause clearly with measurable business impact",
    ],
    deepDive:
      "Example: Pharmacy refill delays looked like slow mobile software until observation revealed staff were retyping emailed orders into inventory by hand.",
    followUpTrap:
      "Follow-up: Why is fixing a misunderstood rule cheapest in analysis? Answer: Editing text and diagrams costs hours, whereas rewriting live databases, APIs, and staff training costs weeks.",
    relatedLessonSlug: "isad-m01-intro-systems-analysis-design",
  },
  {
    id: "sa-02",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Foundational",
    question:
      "Explain the difference between TPS, MIS, DSS, ESS, and ERP in plain English with everyday examples.",
    modelAnswer:
      "TPS captures high-volume daily transactions like retail checkouts. MIS turns those records into routine summary reports for middle managers. DSS supports semi-structured what-if modeling like staffing or route forecasts. ESS gives executives high-level trend dashboards. ERP integrates departments like Finance, HR, and Inventory onto one shared master database.",
    keyTalkingPoints: [
      "TPS -> daily ops, MIS -> routine reports, DSS -> what-if decisions, ESS -> strategy",
      "ERP removes conflicting departmental spreadsheets",
      "Always pair software with hardware, data, procedures, and people",
    ],
    deepDive:
      "Remember the classic distinction: `42` is raw data; `Branch North sold 42 units (+18% vs last week)` is actionable information.",
    followUpTrap:
      "Follow-up: Which two IS components get ignored most often during rollouts? Answer: Documented procedures and people training.",
    relatedLessonSlug: "isad-m02-information-systems-types-components",
  },
  {
    id: "sa-03",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Foundational",
    question:
      "How do you choose between Waterfall, Incremental, Spiral, and Agile for a new business project?",
    modelAnswer:
      "I pick Waterfall when requirements are legally fixed and stable upfront. Incremental works when leadership wants core working slices delivered early. Spiral fits large, expensive, high-risk builds needing repeated risk checks and prototypes. Agile excels when user needs are evolving quickly and close feedback loops reduce uncertainty.",
    keyTalkingPoints: [
      "Match SDLC to requirement stability, risk, and feedback availability",
      "Every model still tracks concrete phase deliverables and stakeholders",
      "Agile keeps lean, accurate specs rather than zero documentation",
    ],
    deepDive:
      "Ask three questions at kickoff: How stable are the rules? How big is the technical risk? How often can real users review working demos?",
    followUpTrap:
      "Follow-up: Does Agile remove the need for feasibility checks? Answer: No—sponsors still need clear cost, scope, and value boundaries before committing teams.",
    relatedLessonSlug: "isad-m03-sdlc-stakeholders-deliverables",
  },
  {
    id: "sa-04",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Intermediate",
    question:
      "How do you evaluate whether a proposed system upgrade is truly feasible before writing specs?",
    modelAnswer:
      "I test four core pillars plus legal compliance: Technical (can our team and stack build and scale it?), Economic (do payback period, ROI, and NPV justify the spend?), Operational (will frontline staff actually adopt the workflow?), and Schedule (are target deadlines realistic without cutting quality?). A project failing even one pillar needs adjustment before kickoff.",
    keyTalkingPoints: [
      "Cover Technical, Economic, Operational, Schedule, and Legal checks",
      "Payback = Cost / Annual Net Benefit; accept when NPV > 0",
      "Weak operational adoption sinks even positive-ROI software",
    ],
    deepDive:
      "Example: $120k upfront saving $40k/yr gives 3.0-year payback, 66.7% 5-year undiscounted ROI, and +$31.6k NPV at 10% discount rate.",
    followUpTrap:
      "Follow-up: Why do finance leads prefer NPV over plain ROI? Answer: NPV discounts future cash flows to account for the time value of money.",
    relatedLessonSlug: "isad-m04-project-management-wbs-feasibility",
  },
  {
    id: "sa-05",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Foundational",
    question:
      "How do you tell Functional Requirements apart from Non-Functional Requirements, and how do you fix vague wording?",
    modelAnswer:
      "Functional requirements describe what the system does—specific features like generating a PDF invoice. Non-functional requirements describe how well it performs—speed, uptime, security, usability, and compliance targets. Whenever I see fuzzy words like fast, modern, or easy, I rewrite them into measurable pass/fail numbers QA can verify objectively.",
    keyTalkingPoints: [
      "FR = actions/features; NFR = quality attributes & constraints",
      "Replace adjectives (fast, safe) with concrete numbers (p95 < 1.5s, MFA)",
      "Unaddressed NFRs trigger the costliest late architectural rewrites",
    ],
    deepDive:
      "Weak: 'Search should feel snappy.'\nStrong: 'Search returns up to 50 rows in under 1.5s (p95) across 100,000 records.'",
    followUpTrap:
      "Follow-up: Can a password-reset feature carry both an FR and an NFR? Answer: Yes—sending the reset link is FR; expiring it in 30 minutes and hashing passwords with Argon2id are security NFRs.",
    relatedLessonSlug: "isad-m07-functional-vs-non-functional-requirements",
  },
  {
    id: "sa-06",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Intermediate",
    question:
      "Which requirements elicitation techniques do you combine, and how do you handle two departments that disagree?",
    modelAnswer:
      "I review existing forms and policies first, interview key experts for depth, survey large user groups cheaply, shadow real shifts via observation to catch hidden workarounds, and run facilitated JAD workshops to align conflicting departments live in one room. Every agreed rule enters the SRS with a unique ID and sponsor sign-off.",
    keyTalkingPoints: [
      "Start with document analysis so interviews stay sharp and focused",
      "Observation reveals real habits people forget to mention verbally",
      "JAD workshops turn competing wishes into documented compromises",
    ],
    deepDive:
      "Traceability tip: link every SRS ID (REQ-04a) forward to a Use Case goal and a QA acceptance test case.",
    followUpTrap:
      "Follow-up: What is the danger of relying on surveys alone? Answer: Surveys gather wide reach quickly yet miss nuanced exceptions and workflow workarounds.",
    relatedLessonSlug: "isad-m08-requirements-elicitation-srs",
  },
  {
    id: "sa-07",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Intermediate",
    question:
      "In a UML Use Case diagram, explain the difference between <<include>> and <<extend>> and which way each arrow points.",
    modelAnswer:
      "Use <<include>> for mandatory shared behavior that runs every single time—the dashed arrow points outward from the base Use Case to the included helper (Checkout -> Verify Login). Use <<extend>> for optional or conditional behavior—the dashed arrow points inward from the extension back to the base (Apply Coupon -> Checkout).",
    keyTalkingPoints: [
      "<<include>> = mandatory reuse; arrow Base -> Included",
      "<<extend>> = optional condition; arrow Extension -> Base",
      "Actors sit outside the rectangular system boundary (primary left, supporting right)",
    ],
    deepDive:
      "Pair key Use Case ovals with concise written narratives listing preconditions, main steps, alternate/error flows, and postconditions.",
    followUpTrap:
      "Follow-up: Should you connect Use Case ovals sequentially like Step 1 -> Step 2 -> Step 3? Answer: No—Use Cases capture user goals; Activity Diagrams show step order.",
    relatedLessonSlug: "isad-m09-use-case-modeling",
  },
  {
    id: "sa-08",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Foundational",
    question:
      "Why are swimlanes and mutually exclusive guards so important inside a UML Activity Diagram?",
    modelAnswer:
      "Swimlanes divide the workflow across roles, departments, or systems so ownership and awkward handoff delays jump right off the page. Mutually exclusive bracketed guards on decision diamonds—like [amount <= $200] versus [amount > $200]—guarantee every case follows exactly one clear path without overlaps or guesswork.",
    keyTalkingPoints: [
      "Swimlanes clarify who owns every action and expose bottlenecks",
      "Decision guards must never overlap and should cover every case",
      "Merge diamonds rejoin alternate OR paths cleanly",
    ],
    deepDive:
      "Always pair one Initial Node (solid circle) with clean verb-noun action boxes ending in an Activity Final bullseye.",
    followUpTrap:
      "Follow-up: What happens if a guard leaves out the exact boundary case ($200)? Answer: The model becomes ambiguous and reviewers cannot tell which branch executes.",
    relatedLessonSlug: "isad-m10-activity-diagrams-core-swimlanes",
  },
  {
    id: "sa-09",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Scenario",
    question:
      "What goes wrong if an analyst puts a Join bar after a Decision diamond on an Activity Diagram?",
    modelAnswer:
      "That creates a logical deadlock. A Decision diamond splits an OR choice so only one branch executes, while a Join bar waits for every incoming concurrent branch (AND logic) before proceeding. Because the second branch never runs, execution freezes forever. Use a Merge diamond for OR branches and reserve Join bars strictly for Fork pairs.",
    keyTalkingPoints: [
      "Decision/Merge = OR logic; Fork/Join = parallel AND logic",
      "Use Flow Final (X) to stop one parallel thread without ending the whole workflow",
      "Send/Accept signals model external webhooks or SLA timers cleanly",
    ],
    deepDive:
      "Clean rule: match every Fork with a Join, and every Decision with a Merge.",
    followUpTrap:
      "Follow-up: When does Flow Final (X) beat Activity Final (bullseye)? Answer: When ending a timeout/reminder thread while parallel shipping continues.",
    relatedLessonSlug: "isad-m11-advanced-activity-diagrams-forks-joins",
  },
  {
    id: "sa-10",
    sector: "systems-analysis-design",
    role: "systems-analyst",
    difficulty: "Intermediate",
    question:
      "Walk through the key syntax rules and balancing check for Context (Level-0) and Level-1 Data Flow Diagrams (DFDs).",
    modelAnswer:
      "A Context Diagram models the entire system as one single process 0.0 with zero internal Data Stores. Level-1 explodes 0.0 into numbered sub-processes and Data Stores. Every arrow must touch a Process at least at one end—forbidding direct Entity-to-Entity, Store-to-Store, and Entity-to-Store jumps—and boundary inputs/outputs must match identically between Level-0 and Level-1.",
    keyTalkingPoints: [
      "No black holes (input only) and no miracles (output only)",
      "No direct Entity->Entity, Store->Store, or Entity->Store arrows",
      "Balancing keeps boundary flows identical between parent and child DFDs",
    ],
    deepDive:
      "Label DFD arrows strictly with noun data names (Loan Request, Receipt)—never action verbs.",
    followUpTrap:
      "Follow-up: Why can an External Entity not write straight to a Data Store on a DFD? Answer: A real Process must validate, transform, and authorize incoming data first.",
    relatedLessonSlug: "isad-m20-dfd-context-level1-balancing",
  },

  // =========================================================================
  // Role 2: Software & UML Solutions Architect (10)
  // =========================================================================
  {
    id: "arch-uml-01",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Foundational",
    question:
      "When do you reach for a State Machine Diagram instead of an Activity Diagram?",
    modelAnswer:
      "I choose an Activity Diagram when mapping step-by-step workflows across people and systems. I choose a State Machine Diagram when protecting the lifecycle of one specific critical object—like an Order, Claim, or Payment—making illegal status jumps like shipping a cancelled order impossible.",
    keyTalkingPoints: [
      "One entity per State Machine diagram keeps rules crystal clear",
      "Transition formula: event [guard] / action",
      "Internal entry/, do/, and exit/ behaviors remove duplicate arrow labels",
    ],
    deepDive:
      "Example guard: `cancel [not shipped] / issueFullRefund()` prevents refunding an order that already left the dock without starting a return flow.",
    followUpTrap:
      "Follow-up: What is a trap state? Answer: A non-final state with incoming transitions but zero outgoing exits, stranding records permanently.",
    relatedLessonSlug: "isad-m13-state-machine-diagrams",
  },
  {
    id: "arch-uml-02",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Intermediate",
    question:
      "How do entry/, do/, and exit/ behaviors simplify complex State Machine transitions?",
    modelAnswer:
      "Whenever three or four separate arrows enter the same state and all need the same setup step—like logging a timestamp or emailing a receipt—attaching `entry / emailReceipt()` directly inside the state runs it cleanly once without cluttering every arrow. `do /` handles ongoing work while in the state, and `exit /` runs cleanup before leaving.",
    keyTalkingPoints: [
      "Eliminates repetitive transition labels on high-fan-in states",
      "Guarantees consistent setup and cleanup regardless of arrival path",
      "Keeps diagrams readable for developers writing state reducers",
    ],
    deepDive:
      "Ensure guards on competing outgoing transitions with the same trigger never overlap ambiguously.",
    followUpTrap:
      "Follow-up: Does `entry /` run if a self-transition exits and re-enters the state? Answer: Yes—external self-transitions run `exit /` then `entry /` again.",
    relatedLessonSlug: "isad-m13-state-machine-diagrams",
  },
  {
    id: "arch-uml-03",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Foundational",
    question:
      "How do you read UML Class Diagram visibility markers and multiplicity bounds accurately?",
    modelAnswer:
      "Visibility uses `+` for public, `-` for private, and `#` for protected members. Multiplicity sits at the far opposite end describing how many linked instances connect to one object on the near side: if one Customer places zero or many Orders, put `1` next to Customer and `0..*` next to Order.",
    keyTalkingPoints: [
      "+ public, - private, # protected encapsulation",
      "1 (exact), 0..1 (optional single), 0..* (zero or more), 1..* (at least one)",
      "Use an Association Class when a many-to-many link carries its own fields",
    ],
    deepDive:
      "Example: `Learner` 0..* -- 0..* `Course` attaches `Enrollment` holding `enrolledAt`, `progressPct`, and `completedAt`.",
    followUpTrap:
      "Follow-up: Why avoid storing `enrollmentDate` directly inside `Course`? Answer: One course serves many learners who each enrolled on different dates.",
    relatedLessonSlug: "isad-m14-class-diagrams-core",
  },
  {
    id: "arch-uml-04",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Intermediate",
    question:
      "Explain Aggregation versus Composition in one crisp example and name the exact UML diamond for each.",
    modelAnswer:
      "Both model whole-part links, differing in lifetime ownership. Aggregation uses a hollow diamond—parts survive if the whole is deleted, like employees remaining active if a temporary project team dissolves. Composition uses a filled diamond—parts die with the whole, like InvoiceLineItems vanishing when an unpaid draft Invoice is deleted.",
    keyTalkingPoints: [
      "Hollow diamond = Aggregation (independent lifetime)",
      "Filled diamond = Composition (exclusive lifecycle ownership)",
      "Test question: 'If I delete the parent right now, must the child disappear?'",
    ],
    deepDive:
      "Note: A composed part belongs to at most one owning parent at a time.",
    followUpTrap:
      "Follow-up: Which end of the line gets the diamond? Answer: Always the *whole* (container) end—Invoice or Team—never the part.",
    relatedLessonSlug: "isad-m15-advanced-class-diagrams-quality",
  },
  {
    id: "arch-uml-05",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Scenario",
    question:
      "You inherit a bloated Invoice class doing tax math, PDF rendering, SMTP emailing, and SMS alerts. How do you improve its design quality?",
    modelAnswer:
      "That class suffers from low cohesion and tight coupling—one edit risks breaking four unrelated jobs. I split focused responsibilities into separate collaborators like `TaxCalculator`, `InvoicePdfBuilder`, and `NotificationAdapter` behind a clean `Notifier` interface. Raising cohesion and lowering coupling makes testing, swapping vendors, and parallel development dramatically safer.",
    keyTalkingPoints: [
      "High cohesion = one clear job per class or module",
      "Low coupling = minimal fragile dependencies between modules",
      "Prefer interfaces over rigid inheritance for pluggable services",
    ],
    deepDive:
      "Checklist: use Inheritance only when 'Child IS-A Parent' holds universally without awkward empty methods.",
    followUpTrap:
      "Follow-up: Does splitting classes always hurt performance? Answer: Negligibly in business apps, while cutting defect rates and maintenance cost sharply.",
    relatedLessonSlug: "isad-m15-advanced-class-diagrams-quality",
  },
  {
    id: "arch-uml-06",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Foundational",
    question:
      "When modeling a checkout Sequence Diagram, why should charging a card be synchronous while sending a receipt email is asynchronous?",
    modelAnswer:
      "Checkout cannot confirm the order until payment actually succeeds, so charging the card uses a synchronous solid line with a filled arrowhead—the caller waits for the result. Sending the confirmation email can run in the background through a queue using an asynchronous open arrowhead so customers get instant feedback even if SMTP lags.",
    keyTalkingPoints: [
      "Lifelines flow top to bottom chronologically; activation bars show active work",
      "Sync = filled arrow (wait); Async = open arrow (fire-and-forget); Return = dashed",
      "Self-messages show internal validation/math without leaving the lifeline",
    ],
    deepDive:
      "Standard layout order left to right: Actor -> UI Boundary -> Service -> Repository / External Gateway.",
    followUpTrap:
      "Follow-up: What happens if a Sequence Diagram shows zero dashed return arrows when callers need data back? Answer: Readers cannot confirm where results or errors return.",
    relatedLessonSlug: "isad-m16-sequence-diagrams-core",
  },
  {
    id: "arch-uml-07",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Intermediate",
    question:
      "How do alt, opt, loop, par, and ref fragments work—and how do you verify Sequence-to-Class consistency?",
    modelAnswer:
      "`alt` models if/else branches, `opt` handles single optional blocks, `loop` wraps retries or repetition, `par` marks concurrent messages, and `ref` points to a reusable sub-diagram to avoid clutter. For consistency, every single call arrow landing on a lifeline must match a declared public method on that target class in the Class Diagram.",
    keyTalkingPoints: [
      "Keep fragment nesting shallow by factoring reusable flows with ref",
      "Every Sequence message must match a real +method() on the target class",
      "Triggered status edits must respect the object's State Machine",
    ],
    deepDive:
      "Classic defect caught in audits: Sequence calls `PaymentService.refundDuplicate()`, yet the Class Diagram only defines `charge()` and `voidCharge()`.",
    followUpTrap:
      "Follow-up: What is the difference between `alt` and `opt`? Answer: `alt` evaluates two or more mutually exclusive branches; `opt` has a single guarded block with no else branch.",
    relatedLessonSlug: "isad-m17-advanced-sequence-diagrams-consistency",
  },
  {
    id: "arch-uml-08",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Intermediate",
    question:
      "How do provided (lollipop) and required (socket) interfaces on a Component Diagram decouple large software teams?",
    modelAnswer:
      "A lollipop declares the exact API contract a component offers, while a socket declares the contract a consumer needs. By wiring `OrderService`'s socket to an `IPayment` lollipop rather than vendor-specific internals, one team can rewrite or swap payment vendors behind the contract while checkout code and tests remain untouched.",
    keyTalkingPoints: [
      "Groups classes into higher-level replaceable logical modules",
      "Eliminates circular dependencies (A <-> B) between teams",
      "Enables mocking providers for fast parallel development and testing",
    ],
    deepDive:
      "Think audio jacks: swapping speakers requires zero rewiring inside the amplifier.",
    followUpTrap:
      "Follow-up: What signals a messy Component Diagram? Answer: Circular arrows spanning modules or bypassing interfaces to poke straight into another module's internal database table.",
    relatedLessonSlug: "isad-m18-component-diagrams",
  },
  {
    id: "arch-uml-09",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Intermediate",
    question:
      "How does a Deployment Diagram tie architecture straight back to security, availability, and performance NFRs?",
    modelAnswer:
      "Deployment Diagrams place concrete artifacts onto real cloud or server nodes linked by labeled protocols and ports. Placing two stateless App Nodes behind a Load Balancer proves the 99.9% availability NFR; isolating PostgreSQL `:5432` inside a private subnet with zero public IP proves the security NFR; and horizontal scaling capacity supports peak latency targets.",
    keyTalkingPoints: [
      "Shows physical/cloud nodes, execution environments, and <<artifact>> units",
      "Explicit protocol/port labels drive firewall and TLS rules",
      "Logical components (M18) map straight onto runtime nodes (M19)",
    ],
    deepDive:
      "Topology summary: Browser --HTTPS :443--> Load Balancer -> App Nodes (Docker) --TLS :5432--> Private DB.",
    followUpTrap:
      "Follow-up: Component vs Deployment in one line? Answer: Component shows logical software modules; Deployment shows where those compiled artifacts run physically.",
    relatedLessonSlug: "isad-m19-deployment-diagrams",
  },
  {
    id: "arch-uml-10",
    sector: "systems-analysis-design",
    role: "uml-solutions-architect",
    difficulty: "Scenario",
    question:
      "Before approving a capstone architecture dossier for engineering build, what final cross-diagram checks do you run?",
    modelAnswer:
      "I run a top-to-bottom traceability audit: every SRS requirement links to a Use Case goal; every Activity Diagram swimlane and Fork/Join is deadlock-free; every Sequence call matches a public Class method; every State Machine has zero trap states; Components map cleanly onto secure Deployment nodes; and Context/Level-1 DFDs balance identically.",
    keyTalkingPoints: [
      "Connects business rules cleanly from SRS through live runtime nodes",
      "Catches mismatched method names, missing guards, and illegal DFD jumps",
      "Pairs architecture review with midpoint EVM and top Risk Register items",
    ],
    deepDive:
      "A single 20-minute cross-artifact check prevents weeks of integration bugs during sprint handoffs.",
    followUpTrap:
      "Follow-up: Should you draw every single UML diagram type for a tiny 2-day script? Answer: No—match diagram depth to system complexity, risk, and team coordination needs.",
    relatedLessonSlug: "isad-m25-isad-master-capstone",
  },

  // =========================================================================
  // Role 3: IT Project & Risk Manager (10)
  // =========================================================================
  {
    id: "pm-01",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Foundational",
    question:
      "What is the 100% Rule for a Work Breakdown Structure (WBS), and why do vague task lines blow up budgets?",
    modelAnswer:
      "The 100% Rule states that child work packages under any WBS parent must capture 100% of the approved scope—nothing missed and nothing duplicated. Breaking deliverables into small, owned packages exposes hidden QA, migration, and training work early so estimates stay honest instead of discovering surprise costs halfway through coding.",
    keyTalkingPoints: [
      "Deliverable-oriented hierarchy, mutually exclusive packages",
      "Anything outside the WBS goes through formal change control",
      "Forms the clean backbone linking CPM schedules and EVM baselines",
    ],
    deepDive:
      "Keep lowest-level work packages sized around days to two weeks so progress tracking stays crisp.",
    followUpTrap:
      "Follow-up: Should a WBS be organized as a vague list of meetings? Answer: No—focus on concrete deliverables like Approved SRS, Tested API, and Training Guide.",
    relatedLessonSlug: "isad-m04-project-management-wbs-feasibility",
  },
  {
    id: "pm-02",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Intermediate",
    question:
      "Walk through how you compute ES/EF, LS/LF, Total Slack, and the Critical Path on a CPM network.",
    modelAnswer:
      "I run a forward pass left to right from day 0 using `EF = ES + Duration`, taking the MAX predecessor EF at every merge node to find total project duration. Then I run a backward pass right to left using `LS = LF - Duration`, taking the MIN successor LS at every split node. Total Slack is `LS - ES`, and the chain of tasks with zero slack is the Critical Path.",
    keyTalkingPoints: [
      "Forward pass = MAX predecessor EF; Backward pass = MIN successor LS",
      "Total Slack = LS - ES (same as LF - EF)",
      "Critical path tasks control the launch date with zero buffer",
    ],
    deepDive:
      "Example: Path A(3)-B(4)-D(5)-F(4) = 16d (critical); parallel A(3)-C(6)-E(2)-F(4) = 15d -> tasks C and E hold 1 day slack.",
    followUpTrap:
      "Follow-up: Can a project have two critical paths at the exact same time? Answer: Yes—any tie for the longest chain produces multiple zero-slack critical paths.",
    relatedLessonSlug: "isad-m05-cpm-network-diagrams-slack",
  },
  {
    id: "pm-03",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Scenario",
    question:
      "A developer tells you a task slipped by 2 days. When does that slip actually delay your project's final launch date?",
    modelAnswer:
      "It depends strictly on that task's Total Slack. If the task is on the critical path (slack = 0), every slipped day pushes launch back by 1 day unless we recover time downstream. If the task holds 4 days of slack, a 2-day slip absorbs buffer harmlessly leaving 2 days left—with zero impact on launch.",
    keyTalkingPoints: [
      "Always check slack before escalating emergency overtime",
      "Non-critical slips can eventually consume all float and become critical",
      "Watch parallel near-critical paths closely after schedule compression",
    ],
    deepDive:
      "Two classic recovery levers on critical paths: fast-tracking (overlapping steps with extra risk) and crashing (adding budget/resources to critical tasks only).",
    followUpTrap:
      "Follow-up: Does adding programmers to a non-critical task with 5 days of slack speed up launch? Answer: No—only shortening critical-path tasks moves the finish date earlier.",
    relatedLessonSlug: "isad-m05-cpm-network-diagrams-slack",
  },
  {
    id: "pm-04",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Intermediate",
    question:
      "How does PERT handle uncertain software durations, and what are the exact formulas for expected time and variance?",
    modelAnswer:
      "PERT collects three estimates per task—Optimistic (`O`), Most Likely (`M`), and Pessimistic (`P`). Expected time weights the realistic estimate heavily: `te = (O + 4M + P) / 6`. Uncertainty is measured by standard deviation `SD = (P - O) / 6` and variance `Var = SD^2`. Overall project standard deviation sums variances along the critical path ONLY, then takes the square root.",
    keyTalkingPoints: [
      "te = (O + 4M + P) / 6; SD = (P - O) / 6; Var = ((P - O) / 6)^2",
      "Never add standard deviations directly—always add variances first",
      "Sum variances on the critical path only, ignoring non-critical slack branches",
    ],
    deepDive:
      "Example: critical tasks with variances 4, 4, and 1 -> total variance 9 -> Project SD = sqrt(9) = 3 weeks.",
    followUpTrap:
      "Follow-up: What confidence level comes with quoting just the exact expected PERT date? Answer: Roughly 50%—adding 1 SD lifts confidence to about 84%, and 2 SD to roughly 97.7%.",
    relatedLessonSlug: "isad-m06-pert-expected-time-variance",
  },
  {
    id: "pm-05",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Foundational",
    question:
      "When would you pick deterministic CPM versus probabilistic PERT when planning a roadmap?",
    modelAnswer:
      "I use CPM for repeatable, well-understood delivery where teams already know task durations accurately—especially for time-cost trade-offs like crashing. I use PERT when uncertainty is high, such as new architecture integrations, legacy data migrations, or vendor approvals, so leadership sees honest confidence ranges rather than a single brittle date.",
    keyTalkingPoints: [
      "CPM = 1 duration estimate, repeatable execution, crashing focus",
      "PERT = 3 estimates (O, M, P), high uncertainty, probability focus",
      "In practice, teams run CPM networks powered by PERT expected times",
    ],
    deepDive:
      "Ask engineers doing the work for O/M/P directly—executive wish dates bias estimates downward.",
    followUpTrap:
      "Follow-up: Why does summing non-critical task variances distort schedule risk? Answer: Non-critical tasks already carry float and do not directly dictate the finish date distribution unless their variance dwarfs slack.",
    relatedLessonSlug: "isad-m06-pert-expected-time-variance",
  },
  {
    id: "pm-06",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Intermediate",
    question:
      "Why is comparing Actual Cost (AC) against Planned Value (PV) dangerous without calculating Earned Value (EV)?",
    modelAnswer:
      "If you planned to spend $100k by Month 5 and actually spent $95k, comparing AC to PV makes you look $5k under budget. Yet if verified finished work is only 40% of a $200k project (`EV = $80k`), you actually paid $95k for $80k of value—meaning you are both behind schedule and over budget. EV ties spending honestly to real finished scope.",
    keyTalkingPoints: [
      "BAC = approved total budget; PV = planned work; AC = real cash spent",
      "EV = Actual % Complete x BAC (verified deliverables, never hours burned)",
      "Use crisp milestones (0/100 or 50/50) to keep % Complete honest",
    ],
    deepDive:
      "Painter analogy: 10 rooms for $10k; Day 5 planned 5 ($5k PV), spent $5.5k (AC), finished only 4 rooms ($4k EV).",
    followUpTrap:
      "Follow-up: Does spending 50% of the budget mean the project is 50% complete? Answer: Never—cost spent measures burn, not delivered software value.",
    relatedLessonSlug: "isad-m21-evm-fundamentals",
  },
  {
    id: "pm-07",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Scenario",
    question:
      "A $120k project reports PV = $60k, EV = $48k, and AC = $60k. Diagnose its health and forecast final cost (EAC).",
    modelAnswer:
      "`SV = EV - PV = -$12k` and `SPI = 48/60 = 0.80`, so it is behind schedule. `CV = EV - AC = -$12k` and `CPI = 48/60 = 0.80`, meaning we earn only $0.80 of work per $1.00 spent. Assuming current efficiency persists, `EAC = BAC / CPI = $120k / 0.80 = $150k`—requiring `$90k` more (`ETC`) and projecting a `$30k` overrun (`VAC = -$30k`).",
    keyTalkingPoints: [
      "Anchor rule: EV always goes first (or on top) in SV, CV, SPI, CPI",
      "Variances < 0 or indices < 1.0 always signal trouble",
      "EAC = BAC / CPI | ETC = EAC - AC | VAC = BAC - EAC",
    ],
    deepDive:
      "Escalate early with options: descope low-value features, remove blockers boosting CPI, or request formal $30k reserve approval.",
    followUpTrap:
      "Follow-up: Can a project show SPI = 1.20 (ahead) and CPI = 0.90 (over budget) simultaneously? Answer: Yes—typically when a team rushes milestones using expensive overtime or extra contractors.",
    relatedLessonSlug: "isad-m22-evm-interpretation-forecasting",
  },
  {
    id: "pm-08",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Intermediate",
    question:
      "How do you rank project risks objectively using EMV, and how is a risk different from an issue?",
    modelAnswer:
      "A risk is an uncertain future event we can prepare for ahead of time; an issue is already happening today and needs immediate remediation. I quantify Expected Monetary Value as `Probability x Financial Impact` so finite attention goes to highest exposure—not just highest probability—recording each item with an early warning trigger inside a living Risk Register.",
    keyTalkingPoints: [
      "Risk = Cause -> Uncertain Event -> Business Impact",
      "EMV = Probability (0-1) x Dollar Impact",
      "35% chance of $80k loss ($28k EMV) outranks 50% chance of $20k ($10k EMV)",
    ],
    deepDive:
      "Sum EMV across major risks to help leadership size realistic contingency reserves transparently.",
    followUpTrap:
      "Follow-up: Why avoid naming 'the whole team' as a risk owner? Answer: Shared vague ownership guarantees nobody tracks triggers or executes Plan B when needed.",
    relatedLessonSlug: "isad-m23-is-project-risk-analysis",
  },
  {
    id: "pm-09",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Foundational",
    question:
      "Compare Avoid, Mitigate, Transfer, and Accept strategies—and explain what residual risk and contingency plans cover.",
    modelAnswer:
      "Avoid eliminates the risky path completely (dropping an unstable feature). Mitigate reduces likelihood or impact proactively (running migration dry-runs). Transfer shifts financial hit to a third party (cyber insurance or vendor SLA penalties). Accept acknowledges low remaining risk openly in writing. Residual risk is what stays after controls, and Contingency Plans execute if a trigger fires.",
    keyTalkingPoints: [
      "Avoid = eliminate, Mitigate = shrink, Transfer = insure/contract, Accept = sign off",
      "Transfer shifts money, never customer trust or brand harm",
      "Acceptance must be an explicit signed decision by the accountable owner",
    ],
    deepDive:
      "Keep Risk Registers alive at weekly status meetings—reviewing newly triggered warnings and retiring closed risks.",
    followUpTrap:
      "Follow-up: What is the difference between a mitigation plan and a contingency plan? Answer: Mitigation acts *before* trouble to lower odds; contingency is Plan B ready *after* a risk occurs.",
    relatedLessonSlug: "isad-m24-risk-handling-ethics",
  },
  {
    id: "pm-10",
    sector: "systems-analysis-design",
    role: "it-project-risk-manager",
    difficulty: "Scenario",
    question:
      "A senior stakeholder pressures you to hide a slipping schedule and an unresolved security bug so the launch looks green on Friday. How do you respond?",
    modelAnswer:
      "I refuse to falsify status metrics or suppress verified findings. Instead, I put clear factual evidence in writing—showing the real EVM forecast or breach exposure, realistic delay/fix cost, and options—and escalate calmly to the accountable sponsor. Professional ethics protect users, preserve executive trust, and ensure risk decisions happen in daylight with signed ownership.",
    keyTalkingPoints: [
      "Never manipulate % complete, drop PV baselines, or hide critical scans",
      "Pair every hard truth with concrete costed recovery options",
      "Protect user privacy and document sponsor risk-acceptance decisions in writing",
    ],
    deepDive:
      "Example framing: 'Delaying 48 hours closes a critical invoice-exposure bug and avoids regulatory fines far exceeding two days of launch revenue.'",
    followUpTrap:
      "Follow-up: Who bears accountability if leadership explicitly approves launching despite documented residual risk? Answer: Documented written approval places that business decision squarely with the accountable sponsor.",
    relatedLessonSlug: "isad-m24-risk-handling-ethics",
  },
];
