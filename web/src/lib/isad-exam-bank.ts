import "server-only";
import type { ExamQuestion } from "@/lib/exam-bank";

// ===========================================================================
// Class 1 Final Exam: Analysis, Scheduling & Process Modeling (20 Questions)
// ===========================================================================

export const ISAD_CLASS_1_EXAM_BANK: ExamQuestion[] = [
  // Phase 1: Foundations & SDLC (4)
  {
    id: "isad-c1-01",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "What is the clearest difference between systems analysis and systems design?",
    options: [
      "Analysis defines what the business needs; design defines how the system will fulfill those needs",
      "Analysis writes production code; design handles customer phone support",
      "Analysis picks cloud servers; design interviews stakeholders for the first time",
      "Analysis only tracks budgets; design replaces testing",
    ],
    correctIndex: 0,
    explanation:
      "Systems analysis clarifies business problems, rules, and requirements (the what). Systems design translates those needs into architecture, models, and technical blueprints (the how).",
  },
  {
    id: "isad-c1-02",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "A retail chain uses software that records every point-of-sale checkout receipt instantly as customers pay. Which category of information system is this?",
    options: [
      "Transaction Processing System (TPS)",
      "Decision Support System (DSS)",
      "Executive Support System (ESS)",
      "Knowledge Archive System",
    ],
    correctIndex: 0,
    explanation:
      "A TPS captures day-to-day operational transactions reliably and in real time—such as sales checkouts, payroll runs, or bank deposits.",
  },
  {
    id: "isad-c1-03",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "Which five components work together inside every complete information system?",
    options: [
      "Hardware, software, data, procedures, and people",
      "Routers, cables, monitors, keyboards, and printers",
      "Budgets, slides, memos, deadlines, and bonuses",
      "Code, compilers, browsers, icons, and fonts",
    ],
    correctIndex: 0,
    explanation:
      "Technology alone cannot solve a workflow issue. Every information system combines hardware, software, data, documented procedures, and the people who use them.",
  },
  {
    id: "isad-c1-04",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "A team is building a brand-new customer portal where requirements are still evolving every two weeks. Which SDLC approach usually fits best?",
    options: [
      "Iterative / Agile delivery with short feedback cycles",
      "Rigid Waterfall freezing every detail on day one",
      "Skipping design and deploying straight from notes",
      "Waiting until launch day to talk with real users",
    ],
    correctIndex: 0,
    explanation:
      "Iterative and Agile lifecycles welcome changing needs through short review cycles and frequent stakeholder feedback, lowering the risk of building the wrong tool.",
  },

  // Phase 2: Project Management, CPM & PERT (6)
  {
    id: "isad-c1-05",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "Why do project managers build a Work Breakdown Structure (WBS) before estimating schedules and budgets?",
    options: [
      "To divide large deliverables into clear, manageable work packages so no task is missed",
      "To replace all design diagrams with one paragraph",
      "To decide employee vacation calendars automatically",
      "To remove the need for stakeholder approval",
    ],
    correctIndex: 0,
    explanation:
      "A WBS breaks total scope hierarchically into concrete, assignable deliverables, making time, cost, and risk estimates far more accurate.",
  },
  {
    id: "isad-c1-06",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "A new inventory system costs $60,000 to build and delivers $20,000 per year in net operating savings. What is its simple payback period?",
    options: ["2 years", "3 years", "4 years", "6 years"],
    correctIndex: 1,
    explanation:
      "Simple payback period divides total upfront cost by annual net benefit: $60,000 / $20,000 = 3 years.",
  },
  {
    id: "isad-c1-07",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "A project has two parallel paths from start to finish: A (4d) -> B (6d) -> D (5d) and A (4d) -> C (3d) -> D (5d). What are the project duration and the total slack on task C?",
    options: [
      "12 days total; task C has 0 days of slack",
      "15 days total; task C has 3 days of slack",
      "18 days total; task C has 6 days of slack",
      "15 days total; task C has 0 days of slack",
    ],
    correctIndex: 1,
    explanation:
      "Path A-B-D takes 4+6+5 = 15 days (the critical path). Path A-C-D takes 4+3+5 = 12 days, giving task C 15 - 12 = 3 days of total slack.",
  },
  {
    id: "isad-c1-08",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "During a CPM forward pass, task E takes 5 days and cannot start until both task B (EF = 10) and task C (EF = 14) finish. What are ES and EF for task E?",
    options: [
      "ES = 10, EF = 15",
      "ES = 14, EF = 19",
      "ES = 12, EF = 17",
      "ES = 24, EF = 29",
    ],
    correctIndex: 1,
    explanation:
      "When a task merges multiple predecessors, the forward pass uses the maximum predecessor EF: ES(E) = max(10, 14) = 14, so EF(E) = 14 + 5 = 19.",
  },
  {
    id: "isad-c1-09",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "Using PERT, a task has Optimistic = 4 weeks, Most Likely = 6 weeks, and Pessimistic = 14 weeks. What is its expected time (TE)?",
    options: ["6 weeks", "7 weeks", "8 weeks", "9 weeks"],
    correctIndex: 1,
    explanation:
      "PERT expected time is (O + 4M + P) / 6 = (4 + 24 + 14) / 6 = 42 / 6 = 7 weeks.",
  },
  {
    id: "isad-c1-10",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "For a PERT task with Optimistic = 2 days, Most Likely = 5 days, and Pessimistic = 14 days, what are its standard deviation and variance?",
    options: [
      "Standard deviation = 2 days; variance = 4",
      "Standard deviation = 3 days; variance = 9",
      "Standard deviation = 4 days; variance = 16",
      "Standard deviation = 1 day; variance = 1",
    ],
    correctIndex: 0,
    explanation:
      "PERT standard deviation is (P - O) / 6 = (14 - 2) / 6 = 2 days. Variance is the square of standard deviation: 2^2 = 4.",
  },

  // Phase 3: Requirements Engineering (4)
  {
    id: "isad-c1-11",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "\"The checkout page must respond in under 1.5 seconds for 95% of requests during peak traffic.\" What type of requirement is this?",
    options: [
      "Functional requirement",
      "Non-functional requirement (performance)",
      "Implementation code snippet",
      "Hardware purchase invoice",
    ],
    correctIndex: 1,
    explanation:
      "Functional requirements describe what the system does (actions/features). Speed, reliability, security, and scalability targets are non-functional quality requirements.",
  },
  {
    id: "isad-c1-12",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "Which rewritten requirement is genuinely testable inside a Software Requirements Specification (SRS)?",
    options: [
      "The dashboard should feel super fast and modern",
      "The dashboard should be very secure against hackers",
      "Search results must render within 2 seconds for up to 50,000 records",
      "Users should really love using the report screen",
    ],
    correctIndex: 2,
    explanation:
      "Good SRS statements avoid vague adjectives like fast or modern and specify clear, measurable numbers that QA can verify objectively.",
  },
  {
    id: "isad-c1-13",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "When stakeholders describe how they *wish* a job worked rather than how it actually works on a busy shift, which elicitation technique uncovers the real workflow best?",
    options: [
      "Direct job shadowing / observation",
      "Sending a single multiple-choice survey",
      "Skipping discovery to save a week",
      "Reading old marketing brochures only",
    ],
    correctIndex: 0,
    explanation:
      "Observing people doing their real daily tasks reveals unspoken workarounds, paper notes, and bottlenecks that interviews or surveys often miss.",
  },
  {
    id: "isad-c1-14",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "What is the main purpose of tracing requirements from stakeholder goals through design and test cases?",
    options: [
      "To verify every requirement is designed, built, and tested—with no orphan features or forgotten rules",
      "To lengthen documents so projects look bigger",
      "To replace version control in Git",
      "To prevent developers from asking clarifying questions",
    ],
    correctIndex: 0,
    explanation:
      "Requirements traceability links business needs straight to design artifacts and tests so changes show their impact immediately and nothing slips through.",
  },

  // Phase 4: Business Process Modeling & Class 1 Synthesis (6)
  {
    id: "isad-c1-15",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "In a UML Use Case diagram, every single \"Place Order\" flow MUST run \"Verify Login\" as a required shared step. Which relationship arrow connects them?",
    options: [
      "<<include>> from Place Order to Verify Login",
      "<<extend>> from Place Order to Verify Login",
      "Composition diamond from Verify Login to Actor",
      "Deployment link between two servers",
    ],
    correctIndex: 0,
    explanation:
      "<<include>> represents mandatory reused behavior, and the dashed arrow points from the base use case (Place Order) toward the included use case (Verify Login).",
  },
  {
    id: "isad-c1-16",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "On a Use Case diagram, \"Apply Promo Code\" is optional and happens only sometimes during \"Checkout\". Which relationship applies, and which way does the arrow point?",
    options: [
      "<<extend>> pointing from Apply Promo Code to Checkout",
      "<<include>> pointing from Apply Promo Code to Checkout",
      "<<extend>> pointing from Checkout to Apply Promo Code",
      "Inheritance pointing from Checkout to the actor",
    ],
    correctIndex: 0,
    explanation:
      "Optional conditional steps use <<extend>>, with the dashed arrow pointing from the extending use case (Apply Promo Code) back to the base use case (Checkout).",
  },
  {
    id: "isad-c1-17",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "What is the main benefit of adding swimlanes (partitions) to a UML Activity Diagram?",
    options: [
      "They show clearly which person, team, or system owns every action in the workflow",
      "They calculate PERT variance automatically",
      "They list database column data types",
      "They replace the need for start and end nodes",
    ],
    correctIndex: 0,
    explanation:
      "Swimlanes divide activities across roles or departments so handoffs, wait points, and unclear ownership jump off the page instantly.",
  },
  {
    id: "isad-c1-18",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "What rule should outgoing arrows from a decision diamond on an Activity Diagram always obey?",
    options: [
      "Guards should be mutually exclusive and cover all possible outcomes cleanly",
      "Arrows should carry no labels so readers guess the branch",
      "Every outgoing arrow must execute simultaneously in parallel",
      "A decision diamond may only point backward",
    ],
    correctIndex: 0,
    explanation:
      "Decision diamonds represent OR branches; clear bracketed guard conditions (like [approved] and [rejected]) prevent ambiguous or deadlocked paths.",
  },
  {
    id: "isad-c1-19",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "When two tasks—\"Prepare Invoice\" and \"Pack Box\"—run in parallel at the same time and shipping waits until both finish, which Activity Diagram pair do you draw?",
    options: [
      "Decision node and Merge node",
      "Fork bar and Join bar",
      "Actor stick figure and System boundary",
      "Aggregation diamond and Class box",
    ],
    correctIndex: 1,
    explanation:
      "A fork bar splits execution into concurrent parallel paths (AND), and a join bar synchronizes those parallel tokens before continuing.",
  },
  {
    id: "isad-c1-20",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "During a Class 1 synthesis review, an analyst finds a step in an Activity Diagram that no stakeholder requirement or Use Case mentions. What is the safest action?",
    options: [
      "Verify with stakeholders whether it is a missing requirement or out-of-scope gold plating before design begins",
      "Quietly double the project budget without saying anything",
      "Delete all Use Case diagrams permanently",
      "Ignore the mismatch until after launch",
    ],
    correctIndex: 0,
    explanation:
      "Cross-checking requirements, Use Cases, and Activity Diagrams catches missing rules and unapproved scope creep while changes are still cheap.",
  },
];

// ===========================================================================
// Class 2 Final Exam: UML Architecture, DFD, EVM & Risk (20 Questions)
// ===========================================================================

export const ISAD_CLASS_2_EXAM_BANK: ExamQuestion[] = [
  // Phase 5: Behavioral & Structural UML Design (5)
  {
    id: "isad-c2-01",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "When should an analyst choose a State Machine Diagram instead of an Activity Diagram?",
    options: [
      "When tracking how one specific object (such as an Order or Ticket) transitions between statuses over its lifecycle",
      "When summarizing twenty departments sharing parallel paperwork",
      "When mapping physical cloud servers and load balancers",
      "When calculating project payback periods",
    ],
    correctIndex: 0,
    explanation:
      "State Machine Diagrams focus on one object's allowed statuses, trigger events, and guard rules—making illegal transitions like Paid -> Unverified impossible.",
  },
  {
    id: "isad-c2-02",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "In a State Machine transition labeled `cancelOrder [not shipped] / refundCustomer()`, what is `[not shipped]`?",
    options: [
      "A guard condition that must be true for the transition to fire",
      "The final database table name",
      "A network port number",
      "A deployment node label",
    ],
    correctIndex: 0,
    explanation:
      "Transition syntax follows `event [guard] / action`. The guard condition in brackets blocks the transition whenever the condition evaluates to false.",
  },
  {
    id: "isad-c2-03",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "In a UML Class Diagram, if one `Customer` can place zero or many `Orders`, and each `Order` belongs to exactly one `Customer`, what multiplicities appear at each end?",
    options: [
      "1 on the Customer side, 0..* on the Order side",
      "0..* on the Customer side, 1 on the Order side",
      "1..1 on both sides always",
      "0..1 on the Customer side, 1..* on the Order side",
    ],
    correctIndex: 0,
    explanation:
      "Read multiplicity from the opposite class: one Order links to exactly `1` Customer; one Customer links to `0..*` Orders.",
  },
  {
    id: "isad-c2-04",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "Which UML relationship models strict whole-part ownership where deleting the `Invoice` also permanently deletes its `InvoiceLineItem` rows?",
    options: [
      "Composition (filled diamond at the Invoice end)",
      "Aggregation (hollow diamond at the Invoice end)",
      "Dependency dashed arrow",
      "Simple bidirectional association",
    ],
    correctIndex: 0,
    explanation:
      "Composition (filled diamond) denotes exclusive lifecycle ownership: the part cannot meaningfully exist without its owning whole.",
  },
  {
    id: "isad-c2-05",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "Which pair describes healthy object-oriented design quality across classes in a Class Diagram?",
    options: [
      "High cohesion and low coupling",
      "Low cohesion and tight coupling",
      "One giant god class holding every feature",
      "Duplicating identical methods across ten classes",
    ],
    correctIndex: 0,
    explanation:
      "High cohesion keeps each class focused on one clear responsibility; low coupling keeps changes inside one class from breaking unrelated classes.",
  },

  // Phase 6: Interaction Modeling (3)
  {
    id: "isad-c2-06",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "In a UML Sequence Diagram, how do you read time order across the diagram?",
    options: [
      "Top to bottom along vertical lifelines",
      "Bottom to top in reverse order",
      "Strictly left to right ignoring height",
      "Alphabetically by class name",
    ],
    correctIndex: 0,
    explanation:
      "Lifelines sit horizontally across the top, while messages descend vertically in chronological order from first call to final reply.",
  },
  {
    id: "isad-c2-07",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "Which combined fragment in an advanced Sequence Diagram models an if / else choice between valid payment and declined payment?",
    options: ["alt", "loop", "opt", "ref"],
    correctIndex: 0,
    explanation:
      "`alt` represents mutually exclusive alternatives (if/else). `opt` represents a single optional block (if without else), and `loop` repeats steps.",
  },
  {
    id: "isad-c2-08",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "How do you verify cross-diagram consistency between a Sequence Diagram and a Class Diagram?",
    options: [
      "Every message sent to an object lifeline should correspond to a real operation (method) on that target class",
      "Both diagrams must contain the exact same number of boxes",
      "Class names must be hidden on Sequence Diagrams",
      "Sequence Diagrams replace all Class Diagrams automatically",
    ],
    correctIndex: 0,
    explanation:
      "When a Sequence Diagram calls `chargeCard()` on `PaymentService`, the `PaymentService` class must actually declare a compatible `chargeCard()` method.",
  },

  // Phase 7: System Architecture & Data Flow Modeling (4)
  {
    id: "isad-c2-09",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "On a UML Component Diagram, what do a lollipop (full circle) and socket (half circle) represent?",
    options: [
      "A provided interface offered by a component and a required interface consumed by another",
      "Start and end nodes for a business workflow",
      "Encrypted and unencrypted network cables",
      "Critical and non-critical CPM tasks",
    ],
    correctIndex: 0,
    explanation:
      "Lollipop/socket notation makes modular contracts explicit so components can be developed, mocked, and swapped cleanly.",
  },
  {
    id: "isad-c2-10",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "Which UML diagram maps compiled software artifacts onto real physical servers, containers, or cloud nodes connected by HTTPS/TCP links?",
    options: [
      "Deployment Diagram",
      "Use Case Diagram",
      "Context Data Flow Diagram",
      "State Machine Diagram",
    ],
    correctIndex: 0,
    explanation:
      "Deployment Diagrams depict the runtime physical/cloud topology—showing which nodes host web tiers, APIs, caches, and databases.",
  },
  {
    id: "isad-c2-11",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "Which data flow is ILLEGAL in a properly constructed Data Flow Diagram (DFD)?",
    options: [
      "External Entity sending data directly to a Data Store without passing through a Process",
      "External Entity sending data to a Process",
      "Process reading data from a Data Store",
      "Process sending output to an External Entity",
    ],
    correctIndex: 0,
    explanation:
      "DFD rules forbid direct Entity-to-Entity, Store-to-Store, and Entity-to-Store flows. A Process must always transform, validate, or route the data.",
  },
  {
    id: "isad-c2-12",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "What does DFD balancing require between a Context Diagram (Level-0) and its child Level-1 diagram?",
    options: [
      "The exact same net inputs and outputs crossing the system boundary must appear on both diagrams",
      "Level-1 diagrams must use fewer processes than Level-0",
      "Data stores may only appear on the Context Diagram",
      "External entities must be renamed differently on Level-1",
    ],
    correctIndex: 0,
    explanation:
      "Balancing guarantees nothing appears out of thin air or vanishes when zooming inside a parent process: boundary inputs and outputs stay identical.",
  },

  // Phase 8: Project Monitoring, Risk, Ethics & Capstone (8)
  {
    id: "isad-c2-13",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A project has a total budget (BAC) of $200,000. Halfway through the schedule (PV = $100,000), 40% of actual work is complete and $95,000 has been spent (AC). What is Earned Value (EV)?",
    options: ["$80,000", "$95,000", "$100,000", "$120,000"],
    correctIndex: 0,
    explanation:
      "EV measures completed work in budget terms: EV = % Complete x BAC = 0.40 x $200,000 = $80,000. Spending $95,000 does not earn $95,000 of value.",
  },
  {
    id: "isad-c2-14",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "At week 6, a project reports PV = $50,000, EV = $40,000, and AC = $50,000. What is its true status?",
    options: [
      "Behind schedule (SV = -$10,000, SPI = 0.80) and over budget (CV = -$10,000, CPI = 0.80)",
      "Ahead of schedule and under budget",
      "On schedule and on budget because PV equals AC",
      "Finished with $10,000 surplus",
    ],
    correctIndex: 0,
    explanation:
      "SV = EV - PV = -$10,000 (SPI = 40/50 = 0.80, late). CV = EV - AC = -$10,000 (CPI = 40/50 = 0.80, spending more than work earned).",
  },
  {
    id: "isad-c2-15",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A team reports BAC = $120,000, EV = $60,000, and AC = $48,000. Assuming current cost efficiency continues, what is the Estimate at Completion (EAC = BAC / CPI)?",
    options: ["$96,000", "$120,000", "$150,000", "$108,000"],
    correctIndex: 0,
    explanation:
      "CPI = EV / AC = $60,000 / $48,000 = 1.25. EAC = BAC / CPI = $120,000 / 1.25 = $96,000 (projected under budget).",
  },
  {
    id: "isad-c2-16",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "What is a Cost Performance Index (CPI) of 0.80 telling executives in plain English?",
    options: [
      "The project is earning only $0.80 of completed work for every $1.00 spent",
      "The project is 80% complete ahead of deadline",
      "The project saved 20% of its total budget",
      "Schedule risk has dropped to zero",
    ],
    correctIndex: 0,
    explanation:
      "Any CPI below 1.0 signals overspending relative to actual work finished; CPI = 0.80 means $0.80 of planned value delivered per dollar spent.",
  },
  {
    id: "isad-c2-17",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A key cloud migration risk has a 30% chance of occurring and would cost $50,000 in rework if it happens. What is its expected monetary risk exposure?",
    options: ["$15,000", "$30,000", "$50,000", "$80,000"],
    correctIndex: 0,
    explanation:
      "Expected Monetary Value (EMV) = Probability x Impact = 0.30 x $50,000 = $15,000.",
  },
  {
    id: "isad-c2-18",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "Buying cybersecurity breach insurance or signing a vendor SLA penalty clause represents which risk-handling strategy?",
    options: ["Transfer", "Avoid", "Ignore", "Amplify"],
    correctIndex: 0,
    explanation:
      "Risk transfer shifts financial consequence (though not always reputation impact) to a third party such as an insurer or contracted supplier.",
  },
  {
    id: "isad-c2-19",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "Which habit best reflects a systems analyst's professional responsibility when EVM metrics suddenly show a project slipping four weeks behind?",
    options: [
      "Report the verified data honestly and early alongside practical scope, resource, or schedule recovery options",
      "Hide the slippage until launch week hoping developers catch up silently",
      "Inflate percent-complete estimates manually to keep dashboards green",
      "Delete historical PV baselines so variance disappears",
    ],
    correctIndex: 0,
    explanation:
      "Honest, timely reporting lets sponsors make informed trade-offs while recovery options still exist—manipulating status metrics breaks ethics and trust.",
  },
  {
    id: "isad-c2-20",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "Why must analysts treat user privacy and data minimization as design requirements rather than afterthoughts?",
    options: [
      "Collecting only necessary personal fields and securing them by design reduces legal exposure and breach harm sharply",
      "Removing unused fields slows down databases",
      "Privacy laws only apply to social media startups",
      "Collecting extra sensitive data improves UI colors",
    ],
    correctIndex: 0,
    explanation:
      "Data you never collect cannot be leaked or misused. Designing least-privilege access and minimal retention early is both safer and cheaper.",
  },
];

// ===========================================================================
// Course Final Exam: Comprehensive Synthesis Across All 8 Phases (30 Questions)
// ===========================================================================

export const ISAD_COURSE_FINAL_EXAM_BANK: ExamQuestion[] = [
  // Phase 1: Foundations & SDLC (3)
  {
    id: "isad-f-01",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "Why is fixing a misunderstood requirement during the analysis phase vastly cheaper than fixing it after production launch?",
    options: [
      "Rework only edits text and diagrams early, instead of rewriting code, databases, tests, and user training later",
      "Production servers reject bug fixes after launch",
      "Stakeholders stop caring about software bugs once launched",
      "Analysis documents cost nothing to rewrite even after deployment",
    ],
    correctIndex: 0,
    explanation:
      "Cost of change multiplies at every SDLC stage because early errors ripple through design, database schema, code, QA, and live data migrations.",
  },
  {
    id: "isad-f-02",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "A hospital director runs \"what-if\" bed-capacity simulations before flu season. Which information system type supports that semi-structured analysis?",
    options: [
      "Decision Support System (DSS)",
      "Transaction Processing System (TPS)",
      "Payroll Punch Clock",
      "Barcode Receipt Printer",
    ],
    correctIndex: 0,
    explanation:
      "DSS tools combine models, historical data, and interactive scenarios to help managers evaluate semi-structured business decisions.",
  },
  {
    id: "isad-f-03",
    phase: "Phase 1: Foundations & SDLC",
    prompt:
      "Which statement accurately pairs a stakeholder role with its main responsibility during an SDLC project?",
    options: [
      "Project Sponsor approves funding, resolves cross-team priority conflicts, and champions business value",
      "End User writes kernel drivers for production servers",
      "Security Auditor skips reviewing access logs until after a breach",
      "Developer signs off alone on company legal contracts",
    ],
    correctIndex: 0,
    explanation:
      "Clear stakeholder ownership prevents stalled decisions—sponsors own budget and strategic priority while users validate daily workflows.",
  },

  // Phase 2: Project Management, CPM & PERT (5)
  {
    id: "isad-f-04",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "Which feasibility dimension asks: \"Do staff have the skills and willingness to adopt this new workflow once it goes live?\"",
    options: [
      "Operational feasibility",
      "Technical feasibility",
      "Hardware wattage feasibility",
      "Legal trademark feasibility",
    ],
    correctIndex: 0,
    explanation:
      "Operational feasibility tests whether the organization's people, policies, and daily habits can actually run and benefit from the proposed system.",
  },
  {
    id: "isad-f-05",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "A network has tasks P (5d) -> R (8d), Q (6d) -> S (4d) -> R (8d), and standalone T (9d). What are the Critical Path, total duration, and slack of P?",
    options: [
      "Critical path Q -> S -> R (18 days); P has 5 days of slack",
      "Critical path P -> R (13 days); P has 0 days of slack",
      "Critical path T (9 days); P has 9 days of slack",
      "Critical path Q -> S -> R (18 days); T has 0 days of slack",
    ],
    correctIndex: 0,
    explanation:
      "Path Q-S-R = 6+4+8 = 18 days (longest, critical). Path P-R = 5+8 = 13 days, so P has 18 - 13 = 5 days of slack. Task T has 18 - 9 = 9 days of slack.",
  },
  {
    id: "isad-f-06",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "What happens to a project's finish date if a task WITH 4 days of Total Float slips by 2 days?",
    options: [
      "The final project finish date does not slip—2 days of float still remain",
      "The final project finish date automatically slips by 6 days",
      "Every other path instantly doubles in length",
      "All preceding tasks must be restarted from scratch",
    ],
    correctIndex: 0,
    explanation:
      "Float/slack measures harmless delay headroom. Slipping within available float eats buffer without delaying the final delivery date.",
  },
  {
    id: "isad-f-07",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "In PERT, a task has O = 6 days, M = 9 days, and P = 18 days. What are its expected time (TE) and standard deviation?",
    options: [
      "TE = 10 days; SD = 2 days",
      "TE = 11 days; SD = 3 days",
      "TE = 9 days; SD = 4 days",
      "TE = 12 days; SD = 2 days",
    ],
    correctIndex: 0,
    explanation:
      "TE = (6 + 4*9 + 18) / 6 = 60 / 6 = 10 days. SD = (18 - 6) / 6 = 2 days.",
  },
  {
    id: "isad-f-08",
    phase: "Phase 2: Project Management, CPM & PERT",
    prompt:
      "A PERT project's critical path contains two independent tasks with variances of 4 and 5 (plus a non-critical task with variance 16). What is the project standard deviation?",
    options: ["3 weeks", "5 weeks", "9 weeks", "25 weeks"],
    correctIndex: 0,
    explanation:
      "Sum variances ONLY along the critical path: 4 + 5 = 9. Take the square root for project standard deviation: sqrt(9) = 3 weeks.",
  },

  // Phase 3: Requirements Engineering (3)
  {
    id: "isad-f-09",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "\"System must encrypt all stored passwords with Argon2id and maintain 99.9% monthly uptime.\" Which requirements category do these belong to?",
    options: [
      "Non-functional requirements (security and availability)",
      "Functional requirements (user UI clicks)",
      "Marketing slogans",
      "Gantt chart dependencies",
    ],
    correctIndex: 0,
    explanation:
      "Security controls and uptime SLAs define quality constraints—classic non-functional requirements.",
  },
  {
    id: "isad-f-10",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "Sales wants instant checkout with zero extra checks, while Compliance requires multi-step identity verification for high-value orders. How should an analyst resolve this conflict?",
    options: [
      "Facilitate a neutral workshop to quantify risk vs. conversion and agree on a tiered rule (such as extra checks only above a clear dollar threshold)",
      "Quietly ignore Compliance so the build finishes sooner",
      "Write both contradictory statements directly into the SRS unchanged",
      "Let whichever team emails louder decide without documentation",
    ],
    correctIndex: 0,
    explanation:
      "Analysts turn competing stakeholder constraints into explicit, documented business rules that everyone understands and signs off.",
  },
  {
    id: "isad-f-11",
    phase: "Phase 3: Requirements Engineering",
    prompt:
      "Which quality makes an SRS requirement \"unambiguous\"?",
    options: [
      "Every reader—sponsor, developer, and tester—interprets the requirement in the exact same single way",
      "It uses poetic language with many possible meanings",
      "It leaves key numbers blank as TBD until launch day",
      "It combines six unrelated features inside one paragraph",
    ],
    correctIndex: 0,
    explanation:
      "Unambiguous requirements have one crystal-clear meaning so design and acceptance testing align cleanly.",
  },

  // Phase 4: Business Process Modeling & Class 1 Synthesis (4)
  {
    id: "isad-f-12",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "On a UML Use Case diagram, what belongs strictly outside the rectangular system boundary?",
    options: [
      "Primary human actors and external systems that interact with our software",
      "Internal user login workflows",
      "Core report generation use cases",
      "Payment approval use cases built inside our app",
    ],
    correctIndex: 0,
    explanation:
      "The system boundary clearly distinguishes what the software builds (use cases inside) from external people or systems interacting with it (actors outside).",
  },
  {
    id: "isad-f-13",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "When should an analyst model a link between two use cases with <<include>> rather than <<extend>>?",
    options: [
      "When the base use case ALWAYS executes the shared sub-step every single time",
      "When the extra step happens only if a rare error occurs",
      "When two actors share the same job title",
      "When connecting an external database to a router",
    ],
    correctIndex: 0,
    explanation:
      "<<include>> factors out mandatory reused behavior; <<extend>> attaches optional or conditional behavior cleanly without cluttering the core flow.",
  },
  {
    id: "isad-f-14",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "In a UML Activity Diagram, what mistake happens if two mutually exclusive paths from a Decision diamond are mistakenly rejoined with a Join bar instead of a Merge diamond?",
    options: [
      "Execution deadlocks forever waiting for a second parallel token that will never arrive",
      "The workflow speeds up twice as fast automatically",
      "Both paths become optional comments",
      "No problem—Join and Merge behave identically",
    ],
    correctIndex: 0,
    explanation:
      "A Join waits for ALL incoming concurrent tokens (AND), whereas a Merge forwards whichever single branch arrives (OR). Mixing them creates logical deadlock.",
  },
  {
    id: "isad-f-15",
    phase: "Phase 4: Business Process Modeling & Class 1 Synthesis",
    prompt:
      "Which signal symbol inside an Activity Diagram lets a workflow pause until an external bank webhook confirms payment cleared?",
    options: [
      "Accept event signal (concave notch box)",
      "Filled composition diamond",
      "Class attribute compartment",
      "Actor stick figure",
    ],
    correctIndex: 0,
    explanation:
      "Send/accept signal nodes represent asynchronous messages crossing outside the workflow, such as waiting on a webhook or timer trigger.",
  },

  // Phase 5: Behavioral & Structural UML Design (4)
  {
    id: "isad-f-16",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "What is a \"trap state\" (unintended dead end) in a State Machine Diagram?",
    options: [
      "A non-final state with incoming transitions but zero valid outgoing transitions to leave it",
      "A final bullseye end state reached after order closure",
      "A starting solid black circle",
      "A guarded loop returning to the same status",
    ],
    correctIndex: 0,
    explanation:
      "Reviewing State Machines catches states that accidentally strand records (like an order stuck in Pending Review with no Approve or Reject path).",
  },
  {
    id: "isad-f-17",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "In a university library model, a `Playlist` or `ReadingList` holds `Book` references, yet deleting the `ReadingList` leaves every `Book` safely in the catalog. Which relationship fits best?",
    options: [
      "Aggregation (hollow diamond at the container end)",
      "Composition (filled diamond at the container end)",
      "Inheritance (`Book` is a kind of `ReadingList`)",
      "Deployment artifact",
    ],
    correctIndex: 0,
    explanation:
      "Aggregation represents a weak has-a grouping where parts live independently after the container disappears.",
  },
  {
    id: "isad-f-18",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "When a many-to-many link itself holds data—such as `grade` and `completedDate` between `Learner` and `Workshop`—what should you add to a Class Diagram?",
    options: [
      "An association class (or explicit join entity) holding those link-specific attributes",
      "Duplicate grade fields copied randomly into every Workshop",
      "A Decision diamond drawn inside the class",
      "A new Deployment node",
    ],
    correctIndex: 0,
    explanation:
      "Attributes describing the relationship itself (rather than either class alone) belong cleanly in an association class.",
  },
  {
    id: "isad-f-19",
    phase: "Phase 5: Behavioral & Structural UML Design",
    prompt:
      "In UML Class visibility notation, what do `+`, `-`, and `#` mean before an attribute or method?",
    options: [
      "`+` public, `-` private, `#` protected",
      "`+` integer, `-` string, `#` boolean",
      "`+` created, `-` deleted, `#` archived",
      "`+` server, `-` client, `#` database",
    ],
    correctIndex: 0,
    explanation:
      "Standard UML visibility keeps encapsulation clear: public (`+`), private (`-`), and protected (`#` for subclasses).",
  },

  // Phase 6: Interaction Modeling (3)
  {
    id: "isad-f-20",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "In a Sequence Diagram, how is a synchronous call visually distinguished from an asynchronous fire-and-forget message?",
    options: [
      "Synchronous uses a solid line with a filled arrowhead (caller waits); asynchronous uses an open arrowhead",
      "Synchronous uses a circle; asynchronous uses a triangle",
      "Synchronous is drawn upside down",
      "There is no visual difference in UML",
    ],
    correctIndex: 0,
    explanation:
      "Filled arrowheads indicate the caller pauses for a reply; open arrowheads indicate the sender proceeds immediately (like emitting a queue event).",
  },
  {
    id: "isad-f-21",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "Which Sequence Diagram combined fragment best represents \"Retry payment API up to 3 times while network timeout persists\"?",
    options: ["loop", "alt", "opt", "break"],
    correctIndex: 0,
    explanation:
      "The `loop` fragment wraps repeated interactions together with a clear iteration guard such as `[1..3, timedOut]`.",
  },
  {
    id: "isad-f-22",
    phase: "Phase 6: Interaction Modeling",
    prompt:
      "Why do analysts cross-check Use Cases, Sequence Diagrams, Class Diagrams, and State Machines together before handing off specs?",
    options: [
      "To verify every actor goal, message call, class method, and object status change agrees without contradictions",
      "To ensure every diagram has identical colors",
      "To remove all methods from Class Diagrams",
      "To prove a project needs zero testing",
    ],
    correctIndex: 0,
    explanation:
      "Cross-diagram consistency turns separate sketches into one reliable engineering blueprint with zero broken contracts between teams.",
  },

  // Phase 7: System Architecture & Data Flow Modeling (3)
  {
    id: "isad-f-23",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "What makes a Component Diagram valuable for large teams working in parallel?",
    options: [
      "Stable interfaces separate independent modules so teams can build, test, and replace internals without breaking neighbors",
      "It forces all developers to edit one single file",
      "It tracks hourly contractor invoices",
      "It replaces requirements elicitation entirely",
    ],
    correctIndex: 0,
    explanation:
      "Explicit component boundaries and interface contracts reduce coordination friction and allow parallel development safely.",
  },
  {
    id: "isad-f-24",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "What are the two classic DFD process errors known as a \"black hole\" and a \"miracle\"?",
    options: [
      "Black hole: process has inputs but zero outputs; Miracle: process creates outputs with zero inputs",
      "Black hole: missing server IP; Miracle: extra swimlane",
      "Black hole: fast query; Miracle: expired SSL certificate",
      "Both refer strictly to negative EVM variances",
    ],
    correctIndex: 0,
    explanation:
      "Every valid DFD process must both receive data (input) and produce meaningful data (output)—catching missing flows immediately.",
  },
  {
    id: "isad-f-25",
    phase: "Phase 7: System Architecture & Data Flow Modeling",
    prompt:
      "A Context Diagram shows one incoming arrow `Order Request` from `Customer` and one outgoing arrow `Receipt` to `Customer`. What must its Level-1 DFD show crossing the system boundary?",
    options: [
      "Both `Order Request` arriving from `Customer` and `Receipt` leaving to `Customer`",
      "Only internal data stores with zero external entities",
      "Three brand-new unmentioned external outputs",
      "No arrows to `Customer` at all",
    ],
    correctIndex: 0,
    explanation:
      "Parent-child DFD balancing demands exact conservation of boundary flows between the Context Diagram and its Level-1 expansion.",
  },

  // Phase 8: Project Monitoring, Risk, Ethics & Capstone (5)
  {
    id: "isad-f-26",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A project has BAC = $80,000, PV = $40,000, EV = $32,000, and AC = $40,000. What are SPI, CPI, and projected EAC (= BAC / CPI)?",
    options: [
      "SPI = 0.80, CPI = 0.80, EAC = $100,000",
      "SPI = 1.00, CPI = 1.00, EAC = $80,000",
      "SPI = 1.25, CPI = 1.25, EAC = $64,000",
      "SPI = 0.80, CPI = 1.00, EAC = $80,000",
    ],
    correctIndex: 0,
    explanation:
      "SPI = EV / PV = 32/40 = 0.80; CPI = EV / AC = 32/40 = 0.80; EAC = $80,000 / 0.80 = $100,000 ($20,000 projected overrun).",
  },
  {
    id: "isad-f-27",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A project reports BAC = $150,000, PV = $75,000, EV = $90,000, and AC = $100,000. Which plain-English summary is accurate?",
    options: [
      "Ahead of schedule (SV = +$15,000, SPI = 1.20) yet over budget (CV = -$10,000, CPI = 0.90)",
      "Behind schedule and under budget",
      "Both ahead of schedule and under budget",
      "Completely stalled with zero earned value",
    ],
    correctIndex: 0,
    explanation:
      "EV beats PV by $15,000 (ahead of schedule, likely from overtime or extra staff), yet EV falls $10,000 below AC (over budget).",
  },
  {
    id: "isad-f-28",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "Why is the difference between a \"risk\" and an \"issue\" important inside a project Risk Register?",
    options: [
      "A risk is an uncertain future event we can plan to reduce or prevent; an issue is already happening right now and needs immediate action",
      "Risks only affect budgets; issues only affect colors",
      "Issues never need named owners",
      "Both words mean the exact same thing in project governance",
    ],
    correctIndex: 0,
    explanation:
      "Separating future risks (with triggers and mitigation plans) from active issues keeps escalation lists honest and focused.",
  },
  {
    id: "isad-f-29",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "A vendor insists on skipping security testing to hit an aggressive deadline. What is the ethical, risk-smart analyst response?",
    options: [
      "Document the residual risk clearly in writing, show potential business impact, and escalate to the sponsor for an informed decision instead of signing off silently",
      "Forge a passing security test summary to keep peace",
      "Disable error logging so issues stay invisible",
      "Ignore the deadline and stop answering emails",
    ],
    correctIndex: 0,
    explanation:
      "Analysts protect users and organizations through transparent evidence, documented trade-offs, and accountable sponsor approval.",
  },
  {
    id: "isad-f-30",
    phase: "Phase 8: Project Monitoring, Risk, Ethics & Capstone",
    prompt:
      "Which package represents a genuinely complete end-to-end Systems Analysis & Design capstone blueprint?",
    options: [
      "Feasibility & WBS, CPM/PERT schedule, testable SRS, consistent UML models (Use Case, Activity, State, Class, Sequence, Component, Deployment), balanced DFDs, EVM health review, and Risk Register",
      "One slide containing a logo and a rough guess budget",
      "Uncommented source code with zero requirements or diagrams",
      "A single Use Case circle with no actors or schedule",
    ],
    correctIndex: 0,
    explanation:
      "True mastery integrates business value, scheduling math, requirements precision, consistent structural/behavioral modeling, balanced data flows, EVM tracking, and honest risk governance.",
  },
];
