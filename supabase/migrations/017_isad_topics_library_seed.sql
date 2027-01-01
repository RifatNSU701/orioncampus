-- OrionCampus Systems Analysis & Design Topic Library Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Populates 18 plain-English Systems Analysis & Design reference topics linked to flagship course lessons.

begin;

insert into public.topics (
  sector_id,
  slug,
  title,
  summary,
  content_markdown,
  tags,
  read_count,
  related_lesson_id
)
select
  s.id,
  v.slug,
  v.title,
  v.summary,
  v.content_markdown,
  v.tags,
  v.read_count,
  (select l.id from public.lessons l where l.slug = v.lesson_slug limit 1)
from public.sectors s
cross join (
  values
    (
      'sdlc-process-models',
      'Systems Development Life Cycle (SDLC) & Process Models',
      'SDLC organizes software delivery into clear phases—Planning, Analysis, Design, Build, Deploy, and Maintain—using Waterfall, Incremental, Spiral, or Agile lifecycles.',
      $md$## Quick Answer

The **Systems Development Life Cycle (SDLC)** gives teams a repeatable roadmap from initial idea through design, testing, launch, and maintenance. Each stage closes with concrete **deliverables** signed off by accountable **stakeholders** so expensive surprises stay rare.

> **Simple Analogy:** Civil engineers never pour bridge steel on day one. They test soil, draw blueprints, inspect phases, open lanes safely, and run annual maintenance—SDLC adds those same calm safety gates to software.

## Comparing Core Process Models

| Model | Rhythm | Best Fit When... | Main Trade-Off |
| --- | --- | --- | --- |
| **Waterfall** | Linear sequence | Legal or fixed specs rarely change | Late feedback; costly changes |
| **Incremental** | Feature slices | Users need working value early | Needs clean modular design |
| **Spiral** | Risk-driven loops | Large, uncertain, high-budget builds | Needs active risk discipline |
| **Agile** | Short sprints | Needs evolve via steady user feedback | Needs engaged product owner |

```text
Core SDLC Flow:
Planning -> Analysis -> Design -> Build & Test -> Deploy -> Maintain
```

> **Interview Tip:** Never say "Agile means zero documentation." Agile keeps *lightweight, accurate, testable* specs and diagrams while preferring working software and fast feedback over rigid binders.$md$,
      array['sdlc', 'process-models', 'agile', 'fundamentals'],
      362,
      'isad-m03-sdlc-stakeholders-deliverables'
    ),

    (
      'information-systems-types-components',
      'Types & Components of Information Systems (TPS, MIS, DSS, ESS, ERP)',
      'Information systems unite hardware, software, data, procedures, and people across TPS, MIS, DSS, ESS, and ERP layers to run operations and guide decisions.',
      $md$## Quick Answer

An **Information System (IS)** turns raw **data** into useful **information** by uniting five components: **hardware, software, data, procedures, and people**. Organizations layer specialized system types from frontline transaction capture all the way up to company-wide ERP backbones.

> **Simple Analogy:** In an airline, ticket check-in counters are **TPS**, weekly on-time route summaries are **MIS**, weather rerouting simulators are **DSS**, boardroom KPI dashboards are **ESS**, and the shared suite linking bookings, crews, and finance is **ERP**.

## Five System Types at a Glance

| Type | Full Name | Main Audience | Core Job |
| --- | --- | --- | --- |
| **TPS** | Transaction Processing System | Frontline staff | Fast daily records (POS, payroll) |
| **MIS** | Management Information System | Middle managers | Routine summary reports |
| **DSS** | Decision Support System | Analysts | Semi-structured "what-if" modeling |
| **ESS** | Executive Support System | Senior leaders | Strategic trends & KPIs |
| **ERP** | Enterprise Resource Planning | Whole company | Shared cross-department database |

```text
Data vs Information:
Data:        42
Information: Branch North sold 42 desks on Jan 5 (+18% vs last Tuesday)
```

> **Interview Tip:** When asked why new software rollouts still fail technically, point to the two forgotten components: **procedures** and **people training**. Great code alone never fixes a broken workflow.$md$,
      array['information-systems', 'tps', 'erp', 'fundamentals'],
      328,
      'isad-m02-information-systems-types-components'
    ),

    (
      'wbs-project-scoping',
      'Work Breakdown Structure (WBS) & Project Scoping',
      'A Work Breakdown Structure breaks a project hierarchically into small, non-overlapping deliverables following the 100% Rule so time, cost, and risk estimates stay honest.',
      $md$## Quick Answer

A **Work Breakdown Structure (WBS)** decomposes one big project goal into tidy, manageable **work packages**. It obeys the **100% Rule**: everything inside the project scope appears exactly once—nothing omitted and nothing duplicated.

> **Simple Analogy:** Quoting `"Kitchen Remodel: $25,000"` hides risk. Breaking it into cabinets, plumbing, wiring, tiling, and inspection turns one vague guess into tasks you can price, assign, and verify.

## Example WBS Hierarchy

```text
1.0 Online Portal Upgrade
 ├── 1.1 Discovery & Requirements
 │    ├── 1.1.1 Stakeholder Interviews
 │    └── 1.1.2 Approved SRS Document
 ├── 1.2 Architecture & Build
 │    ├── 1.2.1 API & Database Schema
 │    └── 1.2.2 Web Frontend Screens
 └── 1.3 QA & Rollout
      ├── 1.3.1 Acceptance Testing
      └── 1.3.2 Staff Training & Go-Live
```

## Golden Scoping Rules

- **Deliverable-oriented nouns:** describe *what* is produced (not just vague verbs).
- **Clear owner per work package:** one name prevents dropped handoffs.
- **Right sizing:** work packages should be small enough to estimate accurately (typically days to two weeks).

> **Interview Tip:** Always define the **100% Rule** cleanly: child packages together must represent 100% of the parent scope—and anything *outside* the WBS is formally **out of scope** unless approved via change control.$md$,
      array['wbs', 'scoping', 'project-management'],
      294,
      'isad-m04-project-management-wbs-feasibility'
    ),

    (
      'feasibility-analysis-roi-npv-payback',
      'Feasibility Analysis (Technical, Economic ROI/NPV/Payback, Operational & Schedule)',
      'Feasibility checks whether a project can be built, pays back its cost, will be adopted by staff, and fits realistic deadlines before major engineering spend begins.',
      $md$## Quick Answer

**Feasibility Analysis** evaluates a proposal across four core pillars (**Technical, Economic, Operational, and Schedule**—plus Legal/Compliance) so leadership funds smart projects and catches impossible assumptions early.

> **Simple Analogy:** Before opening a café, you check whether plumbing supports espresso machines (**Technical**), profits pay back rent (**Economic**), baristas can run the counter (**Operational**), and permits clear before opening day (**Schedule**).

## Economic Formulas to Know

| Metric | Formula | Quick Rule |
| --- | --- | --- |
| **Simple Payback** | `Upfront Cost / Annual Net Benefit` | Shorter payback = lower risk |
| **ROI (%)** | `((Total Benefits - Total Costs) / Total Costs) x 100%` | Higher positive % is better |
| **NPV** | `Sum(CashFlow_t / (1 + r)^t) - Upfront Cost` | Accept if `NPV > 0` |

```text
Worked Example ($120k upfront, $40k/yr net savings, 5 yrs, 10% discount):
Payback = $120,000 / $40,000 = 3.0 years
ROI     = (($200,000 - $120,000) / $120,000) x 100% = 66.7%
PV Sum  = $151,631.47  ->  NPV = +$31,631.47 (Economically feasible)
```

> **Interview Tip:** Explain why **NPV beats plain ROI**: a dollar five years from now is worth less than a dollar today, and NPV accounts for that time value of money using discount rate `r`.$md$,
      array['feasibility', 'roi', 'npv', 'payback', 'project-management'],
      379,
      'isad-m04-project-management-wbs-feasibility'
    ),

    (
      'critical-path-method-cpm-slack',
      'Critical Path Method (CPM): Forward Pass, Backward Pass & Slack',
      'CPM maps task dependencies in an Activity-on-Node network to compute ES/EF, LS/LF, Total Slack, and the zero-buffer critical path that controls the final launch date.',
      $md$## Quick Answer

The **Critical Path Method (CPM)** finds the **longest chain of dependent tasks** in a project network. Tasks on that chain carry **zero slack**—delaying any one pushes back the entire launch date. Non-critical tasks hold safe buffer time (**float/slack**).

> **Simple Analogy:** When cooking breakfast, toasting bread (3 min) happens alongside frying eggs (6 min). Toasting has 3 minutes of **slack**, while eggs control when everyone eats—making eggs the **critical path**.

## Core CPM Formulas

| Step | Rule | Meaning |
| --- | --- | --- |
| **Forward Pass** | `ES = MAX(pred EF)`, `EF = ES + Dur` | Earliest start & finish |
| **Backward Pass** | `LF = MIN(succ LS)`, `LS = LF - Dur` | Latest harmless start & finish |
| **Total Slack** | `LS - ES` (equals `LF - EF`) | Safe delay buffer |
| **Critical Path** | All connected tasks with `Slack = 0` | Minimum project duration |

```text
Example:
A(3d) -> B(4d) -> D(5d) -> F(4d) = 16 days  [CRITICAL PATH, Slack = 0]
A(3d) -> C(6d) -> E(2d) -> F(4d) = 15 days  [C and E each have 1 day slack]
```

> **Interview Tip:** Remember one line forever: **MAX going forward, MIN going backward**. Also remember a project can have *more than one* critical path if two branches tie for longest.$md$,
      array['cpm', 'scheduling', 'critical-path', 'slack'],
      415,
      'isad-m05-cpm-network-diagrams-slack'
    ),

    (
      'pert-scheduling-variance-vs-cpm',
      'PERT Scheduling: Expected Time, Variance & CPM vs. PERT',
      'PERT handles uncertain task durations with Optimistic, Most Likely, and Pessimistic estimates to compute expected time, variance, project standard deviation, and completion odds.',
      $md$## Quick Answer

When task lengths are uncertain, **PERT** replaces one guess with three estimates—**Optimistic (`O`)**, **Most Likely (`M`)**, and **Pessimistic (`P`)**—to compute weighted expected duration and quantify schedule risk scientifically.

> **Simple Analogy:** An airport drive takes 25 min with empty roads (`O`), 35 min normally (`M`), and 75 min in a storm (`P`). Blending all three gives a realistic buffer instead of risking a missed flight.

## Core PERT Formulas & Comparison

| Metric | Formula |
| --- | --- |
| **Expected Time (`te`)** | `(O + 4M + P) / 6` |
| **Task Std Dev (`SD`)** | `(P - O) / 6` |
| **Task Variance (`Var`)** | `((P - O) / 6)^2` |
| **Project Std Dev (`SD_P`)** | `sqrt(Sum of Critical Path Variances)` |

| Feature | CPM | PERT |
| --- | --- | --- |
| Estimates | 1 deterministic duration | 3 probabilistic estimates (`O, M, P`) |
| Best For | Repeatable known work | New software & uncertain R&D |

```text
Worked Example (Critical Path X, Y, Z):
X(2,5,14): te=6, SD=2, Var=4 | Y(4,7,16): te=8, SD=2, Var=4 | Z(3,6,9): te=6, SD=1, Var=1
Total Expected = 20 wks | Var_P = 4+4+1 = 9 | SD_P = sqrt(9) = 3 wks
```

> **Interview Tip:** Never add standard deviations directly (`2 + 2 + 1 = 5` is WRONG!). Always **sum variances along the critical path only**, then take the square root (`sqrt(9) = 3`).$md$,
      array['pert', 'cpm', 'scheduling', 'variance'],
      368,
      'isad-m06-pert-expected-time-variance'
    ),

    (
      'functional-vs-non-functional-srs',
      'Functional vs. Non-Functional Requirements & SRS Specification',
      'Functional requirements specify what features the system performs, non-functional requirements specify measurable quality targets, and the SRS gathers both clearly for sign-off.',
      $md$## Quick Answer

Every requirement in a **Software Requirements Specification (SRS)** is either **Functional (`FR`)**—describing *what* the software does—or **Non-Functional (`NFR`)**—describing *how well* it performs across speed, security, reliability, usability, and compliance.

> **Simple Analogy:** On a delivery van, "locks cargo doors and logs mileage" are **functional**. "Reaches highway speed safely and runs 200,000 miles reliably" are **non-functional**.

## Sharp vs. Vague Requirements

| Type | Avoid (Fuzzy) | Write Instead (Testable) |
| --- | --- | --- |
| **FR** | Users handle invoices | System emits a numbered PDF invoice once status becomes `Paid` |
| **NFR (Speed)** | Search feels fast | Returns up to 50 rows in `< 1.5s` (p95) on 100k records |
| **NFR (Security)** | Login is safe | Argon2id password hashing + MFA enforced on admin roles |
| **NFR (Uptime)** | Always online | `>= 99.9%` monthly availability excluding planned windows |

```text
Quality Test:
Clear | Unambiguous | Feasible | Measurable | Testable | Traceable (unique ID)
```

> **Interview Tip:** Forgotten **non-functional requirements**—especially security, latency, and peak concurrency—cause the costliest late rewrites because bolting them on afterward requires redesigning core architecture.$md$,
      array['requirements', 'srs', 'functional', 'non-functional'],
      354,
      'isad-m07-functional-vs-non-functional-requirements'
    ),

    (
      'requirements-elicitation-techniques',
      'Requirements Elicitation Techniques (Interviews, Questionnaires, JAD & Observation)',
      'Analysts combine document review, interviews, surveys, JAD workshops, and direct observation to uncover real workflows, unspoken rules, and conflicting stakeholder needs.',
      $md$## Quick Answer

No stakeholder hands over a complete spec upfront. **Requirements Elicitation** blends five proven techniques to capture both what people *remember* to say and what actually happens during busy real-world shifts.

> **Simple Analogy:** A great tailor reads your current jacket notes, asks tailored questions, watches how you stand, and records exact inches before cutting expensive cloth.

## Choosing the Right Technique

| Technique | Best When... | Key Advantage |
| --- | --- | --- |
| **Document Analysis** | Forms, laws, reports already exist | Fast baseline of real fields & rules |
| **Interviews** | Speaking with 1–2 subject experts | Deep nuance & honest follow-ups |
| **Questionnaires** | Gathering input from 50–5,000 users | Fast, affordable broad reach |
| **JAD Workshops** | Multiple departments disagree | Resolves conflicts live in one room |
| **Observation** | Daily work feels automatic/undocumented | Uncovers sticky-note workarounds |

```text
Discovery Flow:
Review Docs -> Interview & Observe -> Survey Broadly -> Resolve Conflicts in JAD -> Sign Off SRS
```

> **Interview Tip:** Highlight **observation** as your secret weapon: people routinely describe how they *wish* they worked during interviews, while shadowing real shifts reveals the exact bottlenecks software must fix.$md$,
      array['elicitation', 'jad', 'requirements', 'srs'],
      286,
      'isad-m08-requirements-elicitation-srs'
    ),

    (
      'uml-use-case-diagrams-include-extend',
      'UML Use Case Diagrams (Actors, Boundaries, Include & Extend)',
      'Use Case Diagrams capture external actors, the system boundary, core user goals, mandatory <<include>> links, and optional <<extend>> flows—paired with written narratives.',
      $md$## Quick Answer

A **Use Case Diagram** acts like a menu showing *who* uses a system (**actors**) and *what* valuable goals sit inside the **system boundary**. Written **Use Case Narratives** then document preconditions, step-by-step main flow, exception branches, and postconditions.

> **Simple Analogy:** Think of a restaurant menu board: diners and delivery drivers stand outside the kitchen boundary, while goals like `Order Meal` and `Pay Bill` sit inside—without listing kitchen whisking recipes.

## Relationship Direction Rules

| Relationship | Meaning | Dashed Arrow Direction |
| --- | --- | --- |
| **`<<include>>`** | Mandatory shared step (**always** runs) | **Base -> Included** (`Checkout -> Login`) |
| **`<<extend>>`** | Optional/conditional step (**sometimes** runs) | **Extension -> Base** (`Apply Coupon -> Checkout`) |
| **Generalization** | Child role inherits parent role | Solid hollow triangle -> **Parent** |

```text
Placement Rule:
Primary Actors (left)  |  [ System Boundary: Use Case Ovals ]  |  Supporting Systems (right)
```

> **Interview Tip:** Always double-check **arrow direction** on `<<include>>` vs. `<<extend>>`—`<<include>>` points *out* to the required helper, whereas `<<extend>>` points *back in* toward the base use case.$md$,
      array['uml', 'use-case', 'modeling'],
      398,
      'isad-m09-use-case-modeling'
    ),

    (
      'uml-activity-diagrams-swimlanes-forks',
      'UML Activity Diagrams (Decisions, Swimlanes, Forks & Joins)',
      'Activity Diagrams visualize step-by-step workflows with team swimlanes, guarded OR decision/merge diamonds, parallel AND fork/join bars, signals, and clean final nodes.',
      $md$## Quick Answer

An **Activity Diagram** maps exact workflow order from the solid **Initial Node** to the **Activity Final** bullseye. **Swimlanes** show who owns each task, **Decision/Merge** diamonds handle `OR` choices, and **Fork/Join** bars run true parallel `AND` tasks safely.

> **Simple Analogy:** On a diner order line, dropping fries and grilling a burger start together (**Fork**), and plating waits until both finish (**Join**)—across separate Customer, Kitchen, and Cashier swimlanes.

## OR vs. AND Constructs

| Pair | Logic | Classic Bug to Avoid |
| --- | --- | --- |
| **Decision / Merge** | **OR** (exactly one branch runs) | Rejoining with a **Join** bar -> **Deadlock!** |
| **Fork / Join** | **AND** (all parallel branches run) | Rejoining with a **Merge** -> Duplicate runs! |
| **Flow Final `(X)`** | Stops **one** thread only | Using Activity Final kills all parallel threads |

```text
Guard Hygiene:
GOOD: [amount <= $200]  vs  [amount > $200]   (mutually exclusive)
BAD:  [amount <= $200]  vs  [amount >= $200]  (overlaps at $200!)
```

> **Interview Tip:** Calling out the **Decision-into-Join deadlock** mistake shows you genuinely understand token flow instead of drawing pretty boxes.$md$,
      array['uml', 'activity-diagram', 'swimlanes', 'workflows'],
      347,
      'isad-m11-advanced-activity-diagrams-forks-joins'
    ),

    (
      'uml-state-machine-diagrams-guards',
      'UML State Machine Diagrams (States, Transitions, Guards & Actions)',
      'State Machine Diagrams govern the allowed statuses of one critical entity—like an Order or Ticket—using events, [guard] checks, actions, and entry/do/exit behaviors.',
      $md$## Quick Answer

A **State Machine Diagram** tracks the lifecycle of **one single object** so impossible status jumps (such as shipping a cancelled order) are prevented by design. Transitions use the clean formula **`event [guard] / action`**.

> **Simple Analogy:** A traffic light follows strict legal transitions (`Green -> Yellow -> Red -> Green`) driven by timer events—it never flashes green and red together.

## Core Notation

| Element | Notation / Meaning |
| --- | --- |
| **Transition** | `pay [cardApproved] / captureCharge()` |
| **`entry /`** | Runs automatically every time object enters state |
| **`do /`** | Ongoing activity while resting in state |
| **`exit /`** | Cleanup action right before leaving state |
| **Trap State** | Non-final state with **no outgoing exit** (defect!) |

```text
Initial -> Pending -- pay [approved] --> Paid -> Shipped -> Delivered (Final)
```

> **Interview Tip:** Distinguish **State Machine** (one object's lifecycle & guard rules) from **Activity Diagram** (multi-team process steps).$md$,
      array['uml', 'state-machine', 'guards', 'modeling'],
      311,
      'isad-m13-state-machine-diagrams'
    ),

    (
      'uml-class-diagrams-multiplicity',
      'UML Class Diagrams (Visibility, Attributes, Methods & Multiplicity)',
      'Class Diagrams blueprint software data and operations with three compartments, + - # visibility rules, typed associations, association classes, and exact multiplicity bounds.',
      $md$## Quick Answer

A **UML Class Diagram** defines your system's static structure: each box holds **Name**, **Attributes** (state), and **Methods** (behavior), connected by **associations** carrying exact **multiplicity** counts at each end.

> **Simple Analogy:** A blank library catalog card template is a **Class**; every physical copy filled from it is an object, and lending rules state how many books one member may borrow.

## Visibility & Multiplicity Cheat Sheet

| Visibility | Meaning | Multiplicity | Meaning |
| --- | --- | --- | --- |
| **`+`** | Public | **`1`** | Exactly one |
| **`-`** | Private | **`0..1`** | Optional single |
| **`#`** | Protected | **`0..*`** | Zero or many |
| — | — | **`1..*`** | At least one |

```text
Customer  1 ------- 0..*  Order
(One Customer places 0..* Orders; each Order belongs to 1 Customer.)
```

Use an **Association Class** (e.g., `Enrollment` holding `enrolledAt` and `progressPct`) whenever data belongs strictly to a many-to-many pair.

> **Interview Tip:** Always read **multiplicity from the opposite end** of the line—mixing up `1` and `0..*` is the most frequent UML slip in interviews.$md$,
      array['uml', 'class-diagram', 'multiplicity', 'oop'],
      374,
      'isad-m14-class-diagrams-core'
    ),

    (
      'aggregation-composition-inheritance-quality',
      'Aggregation vs. Composition, Inheritance & Design Quality',
      'Distinguish shared Aggregation (hollow diamond) from strict Composition (filled diamond), apply Inheritance only for true is-a roles, and keep cohesion high and coupling low.',
      $md$## Quick Answer

Beyond basic associations, advanced UML Class design asks *how tightly two classes own or depend on one another*. Choose **Composition** for strict lifecycle ownership, **Aggregation** for independent shared grouping, **Interfaces** for pluggable contracts, and **High Cohesion / Low Coupling** for clean maintenance.

> **Simple Analogy:** Deleting a **Playlist** keeps your songs (**Aggregation**). Shredding a printed **Book** destroys its chapters (**Composition**). A **Car** *is a* **Vehicle** (**Inheritance**).

## Quick Relationship Matrix

| Relationship | Symbol | Survives Parent Delete? |
| --- | --- | --- |
| **Aggregation** | Solid line + **hollow diamond** | **Yes** (`Team` ◇— `Employee`) |
| **Composition** | Solid line + **filled diamond** | **No** (`Invoice` ◆— `LineItem`) |
| **Inheritance** | Solid + **hollow triangle** | True *is-a* hierarchy |
| **Interface** | Dashed + **hollow triangle** | Plug-and-play contract |
| **Dependency** | Dashed + **open arrow** | Brief *uses-a* link |

```text
Design Goal:
High Cohesion (one focused job per class) + Low Coupling (few fragile links)
```

> **Interview Tip:** When asked why splitting a "god class" matters, tie it directly to **safer changes, easier unit testing, and fewer merge conflicts** across teams.$md$,
      array['uml', 'composition', 'aggregation', 'design-quality'],
      342,
      'isad-m15-advanced-class-diagrams-quality'
    ),

    (
      'uml-sequence-diagrams-fragments',
      'UML Sequence Diagrams (Lifelines, Messages & Alt/Opt/Loop Fragments)',
      'Sequence Diagrams trace exact time-ordered calls across lifelines using activation bars, sync/async/return messages, and alt/opt/loop/par/ref frames checked against Class methods.',
      $md$## Quick Answer

A **Sequence Diagram** reads top to bottom like a script showing how objects collaborate over time for one scenario. **Combined Fragments** (`alt`, `opt`, `loop`, `par`, `ref`) capture decisions, optional steps, retries, parallel calls, and reusable sub-flows cleanly.

> **Simple Analogy:** Like a play script: `Customer` asks `Waiter`, `Waiter` orders from `Kitchen`, and the reply comes back upward in reverse order along vertical timelines.

## Message & Fragment Reference

| Notation | Meaning |
| --- | --- |
| Solid + **filled arrow** | Synchronous call (caller waits) |
| Solid + **open arrow** | Asynchronous fire-and-forget |
| **Dashed arrow** | Return reply |
| **`alt`** / **`opt`** / **`loop`** | `if-else` / optional `if` / repeating retry |
| **`par`** / **`ref`** | Concurrent messages / reuse sub-diagram |

```text
Consistency Rule:
Every call Service.method() on a Sequence lifeline MUST exist as +method() on the Class Diagram.
```

> **Interview Tip:** Explain why sending receipt emails uses an **asynchronous** open arrowhead—so paying customers never wait on a slow SMTP server before seeing confirmation.$md$,
      array['uml', 'sequence-diagram', 'modeling'],
      336,
      'isad-m17-advanced-sequence-diagrams-consistency'
    ),

    (
      'uml-component-deployment-diagrams',
      'UML Component & Deployment Diagrams (Logical vs. Physical Architecture)',
      'Component Diagrams organize software into modular interfaces (lollipops & sockets), while Deployment Diagrams place compiled artifacts onto physical/cloud nodes and network zones.',
      $md$## Quick Answer

**Component Diagrams** describe **logical software modules** and their API contracts. **Deployment Diagrams** describe **physical or cloud runtime nodes** (servers, containers, databases), deployed artifacts, and encrypted network paths connecting them.

> **Simple Analogy:** Component Diagrams are the stereo audio jacks linking amplifier and speakers cleanly; Deployment Diagrams are the home floor plan showing which outlet and room each box actually occupies.

## Side-by-Side Distinction

| Aspect | Component Diagram | Deployment Diagram |
| --- | --- | --- |
| View | Logical software modules | Physical / cloud runtime topology |
| Key Symbols | `<<component>>`, lollipop/socket | 3D Node cube, `<<artifact>>` |
| Main Question | What modules swap cleanly? | Where does code run & over which port? |

```text
3-Tier Runtime Example:
Browser --HTTPS :443--> Load Balancer -> App Nodes (Docker) --TLS :5432--> Private DB
```

> **Interview Tip:** Always link your **Deployment Diagram** straight back to **Non-Functional Requirements**: redundant App Nodes satisfy **Availability**, private DB subnets satisfy **Security**, and horizontal scaling satisfies **Performance**.$md$,
      array['uml', 'component-diagram', 'deployment-diagram', 'architecture'],
      303,
      'isad-m19-deployment-diagrams'
    ),

    (
      'data-flow-diagrams-dfd-balancing',
      'Data Flow Diagrams (Context, Level-1 & Balancing Rules)',
      'DFDs trace how data enters, transforms inside processes, rests in data stores, and exits—enforcing strict syntax rules and exact boundary balancing between Level-0 and Level-1.',
      $md$## Quick Answer

A **Data Flow Diagram (DFD)** maps how information moves through a system. Start with one system bubble on a **Context Diagram (Level-0)**, explode it into numbered sub-processes and data stores on **Level-1**, and keep every boundary input and output strictly **balanced**.

> **Simple Analogy:** Like a building water meter: 50 gallons entering outside (**Context**) must equal the exact total entering inside rooms (**Level-1**) with zero mystery leaks or water appearing out of nowhere.

## Classic DFD Syntax Errors

| Error | What Went Wrong | Valid Fix |
| --- | --- | --- |
| **Black Hole** | Process has input, zero output | Add output flow or merge |
| **Miracle** | Process has output, zero input | Add source input flow |
| **Entity -> Entity** | Outside actors talk directly | Out of scope or route via Process |
| **Store -> Store** | Direct jump between two stores | Place a Process in between |
| **Entity -> Store** | Outsider writes directly to DB | Validate through a Process first |

```text
Golden Rule: Every arrow in a DFD MUST touch a Process at least at one end (and use noun labels!).
```

> **Interview Tip:** Check **Parent-Child Balancing** before submitting any DFD: every arrow touching an External Entity on Level-0 must match identically on Level-1.$md$,
      array['dfd', 'data-flow', 'balancing', 'modeling'],
      389,
      'isad-m20-dfd-context-level1-balancing'
    ),

    (
      'earned-value-management-evm-formulas',
      'Earned Value Management (PV, EV, AC, SV, CV, SPI, CPI & EAC)',
      'EVM unifies scope, schedule, and budget onto one dollar scale so managers diagnose late or over-budget projects accurately and forecast final Estimate at Completion (EAC).',
      $md$## Quick Answer

**Earned Value Management (EVM)** compares **actual finished work (`EV`)** against **planned work (`PV`)** and **real cash spent (`AC`)**. Comparing `AC` to `PV` alone hides unfinished work—`EV` keeps every status report honest.

> **Simple Analogy:** Hiring a painter for 10 rooms at `$10k`: by Day 5 (`PV = $5k`), you paid `$5.5k` (`AC`) yet only 4 rooms are painted (`EV = $4k`). EVM catches both delay and overspending instantly.

## All 7 Essential EVM Formulas

| Metric | Formula | Good | Trouble |
| --- | --- | --- | --- |
| **EV** | `Actual % Complete x BAC` | Matches plan | Lags `PV` / `AC` |
| **SV** | `EV - PV` | `> 0` (ahead) | `< 0` (behind) |
| **CV** | `EV - AC` | `> 0` (under) | `< 0` (over) |
| **SPI** | `EV / PV` | `> 1.0` | `< 1.0` |
| **CPI** | `EV / AC` | `> 1.0` | `< 1.0` |
| **EAC** | `BAC / CPI` | `<= BAC` | `> BAC` |
| **ETC / VAC** | `EAC - AC` / `BAC - EAC` | Surplus (`VAC >= 0`) | Overrun (`VAC < 0`) |

```text
Worked Example (BAC=$120k, PV=$60k, EV=$48k, AC=$60k):
SV = -$12k | CV = -$12k | SPI = 0.80 | CPI = 0.80 | EAC = $150k | ETC = $90k | VAC = -$30k
```

> **Interview Tip:** Easy memory hook: **"`EV` always goes first (or on top)"**. And remember a project can be *ahead of schedule* (`SPI > 1`) while *over budget* (`CPI < 1`) from costly overtime.$md$,
      array['evm', 'project-management', 'forecasting', 'formulas'],
      432,
      'isad-m22-evm-interpretation-forecasting'
    ),

    (
      'is-project-risk-management-ethics',
      'IS Project Risk Management, Mitigation & Analyst Ethics',
      'Identify uncertain future risks early, rank exposure via Probability x Impact (EMV), pick Avoid/Mitigate/Transfer/Accept with named owners, and report bad news honestly.',
      $md$## Quick Answer

A **Risk** is an uncertain future event (whereas an **Issue** is already happening today). Analysts score risks by **Probability x Impact**, track one named owner inside a living **Risk Register**, pick **Avoid, Mitigate, Transfer, or Accept**, and protect users through ethical transparency.

> **Simple Analogy:** In a workshop, removing flammable rags is **Avoid**, installing sprinklers is **Mitigate**, buying fire insurance is **Transfer**, acknowledging minor wear openly is **Accept**, and posting an exit map is your **Contingency Plan**.

## Four Response Strategies

| Strategy | Action | Example |
| --- | --- | --- |
| **Avoid** | Remove risky path entirely | Cut unstable experimental feature |
| **Mitigate** | Reduce likelihood or impact | Dry-run DB migration + rollback backups |
| **Transfer** | Shift financial hit externally | Cyber insurance, vendor SLA penalty |
| **Accept** | Approve consciously in writing | Document low-impact cosmetic risk |

```text
Exposure Formula:
EMV = Probability (0.0-1.0) x Financial Impact ($)
Example: 0.35 x $80,000 = $28,000 expected exposure
```

> **Interview Tip:** State clearly that **transferring risk never erases reputational harm**, and never alter red status flags or hide missing security checks—escalate verified facts in writing to the accountable sponsor.$md$,
      array['risk-management', 'ethics', 'emv', 'governance'],
      319,
      'isad-m24-risk-handling-ethics'
    )
) as v(slug, title, summary, content_markdown, tags, read_count, lesson_slug)
where s.slug = 'systems-analysis-design'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  summary = excluded.summary,
  content_markdown = excluded.content_markdown,
  tags = excluded.tags,
  read_count = excluded.read_count,
  related_lesson_id = excluded.related_lesson_id;

commit;
