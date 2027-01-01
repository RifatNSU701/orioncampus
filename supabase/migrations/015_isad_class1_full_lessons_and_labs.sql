-- OrionCampus Systems Analysis & Design Class 1 (M01-M12) Full Textbook Lessons & 12 Dedicated Labs
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades all 12 Class 1 lessons (Phases 1-4, matching exact slugs from 014) with
-- plain-English textbook Markdown lessons, Simple Analogy and Interview Tip callouts,
-- Rules/Notation/Formulas, worked examples, and seeds 12 dedicated interactive labs.
-- All flag-based labs store strictly SHA-256 hex digests in public.labs.flag_sha256.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade ISAD Class 1 Lessons (M01 - M12)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- M01: Introduction to Systems Analysis & Design
    -- =========================================================================
    (
      1,
      'isad-m01-intro-systems-analysis-design',
      'Introduction to Systems Analysis & Design',
      $md$## Plain-English Overview

**Systems Analysis & Design (SAD)** is the practical discipline of studying how a real business operates, uncovering what is slowing people down or breaking, and designing a reliable information system blueprint before engineers write code. **Analysis** answers *what* the business truly needs and *why*. **Design** answers *how* software, data, screens, and workflows will fit together to deliver it cleanly.

> **Simple Analogy:** Imagine renovating a crowded bakery. Pouring concrete and buying ovens on day one without watching the morning rush guarantees jammed doorways and wasted money. Walking the floor first to count orders, map bottlenecks, and draw a clear floor plan is analysis and design—turning expensive guesswork into calm execution.

## How It Works Step-by-Step

1. **Observe the real problem before pitching technology.** A slow checkout line might be a confusing process rather than a slow server.
2. **Gather honest facts from everyone involved.** Frontline workers, managers, customers, and IT staff each see a different slice of the truth.
3. **Model processes, data, and rules visually.** Clear diagrams eliminate misunderstandings far faster than long email threads.
4. **Design a practical, maintainable solution.** Choose structures that balance budget, speed, security, and future growth.
5. **Validate early and communicate plainly.** Review blueprints with both executives and developers so both groups sign off on the exact same scope.

## Rules, Notation & Formulas

| Dimension | Systems Analysis | Systems Design |
| --- | --- | --- |
| **Core Question** | *What* problem exists and *what* must be built? | *How* will the software and hardware be structured? |
| **Focus** | Business goals, users, rules, constraints | Architecture, UML/DFD models, data schema, UI |
| **Main Output** | Feasibility notes, SRS, Use Case & Activity models | Class, Sequence, Component, Deployment blueprints |
| **Change Cost** | Very low (edit notes and sketches) | Higher once code and databases are created |

**Smart Learning Strategy:** Treat every module in this course as a linked toolkit—business problem -> schedule -> written requirements -> visual process flow -> technical design -> monitoring and risk control.

## Step-by-Step Worked Example

**Scenario:** A regional pharmacy chain receives complaints that online refill orders regularly get filled twice or forgotten. Management asks for "a faster mobile app."

1. **Pause and analyze the symptom.** Watch pharmacists process ten online refills and discover they retype orders manually from an email inbox into inventory software.
2. **Separate problem from solution.** The root cause is manual double-entry with no shared status tracker—not app download speed.
3. **Define the analysis scope.** Map actors (`Customer`, `Pharmacist`, `Inventory System`), record rules (one unique order ID, block duplicate refills), and capture target response times.
4. **Outline the design concept.** Propose one unified order queue linking the web portal straight to the inventory database with clear statuses (`Received -> Verified -> Ready -> Picked Up`).
5. **Result:** Eliminating manual retyping cuts errors sharply before spending a dollar rebuilding the mobile interface.

> **Interview Tip:** If asked why software projects fail most often, point straight to unclear requirements, missing stakeholder alignment, and weak early analysis—rarely programming syntax alone.$md$,
      '["Systems analysis defines what the business needs; systems design defines how the solution will work.","Skipping analysis multiplies rework cost once code, databases, and training are underway.","Always distinguish symptoms (e.g., wanting a new app) from root causes (e.g., manual retyping).","Effective systems analysts translate cleanly between non-technical business stakeholders and engineers.","Every modeling diagram in this course connects into one consistent blueprint."]'
    ),

    -- =========================================================================
    -- M02: Information Systems: Types, Components & Organizational Roles
    -- =========================================================================
    (
      2,
      'isad-m02-information-systems-types-components',
      'Information Systems: Types, Components & Organizational Roles',
      $md$## Plain-English Overview

An **Information System (IS)** is far more than a computer running code. It is an organized set of interacting parts that collects raw **data** (like a single receipt), processes it into meaningful **information** (like daily revenue by branch), and helps people run operations or make smarter decisions. Organizations rely on several distinct IS types—**TPS, MIS, DSS, ESS, and ERP**—layered across daily staff, middle managers, and executives.

> **Simple Analogy:** Think of a commercial airline. Ticket counters checking passengers onto flights are **TPS**. Weekly on-time route reports for station managers are **MIS**. Fuel-and-weather rerouting simulators are **DSS**. Fleet-expansion dashboards for the CEO are **ESS**. And the shared backbone linking bookings, crews, maintenance, and payroll together is **ERP**.

## How It Works Step-by-Step

1. **Capture raw facts accurately at the edge.** Sales, shipments, and logins enter first through operational systems.
2. **Store structured data cleanly once.** Shared master records keep finance, warehouse, and support reading the exact same numbers.
3. **Summarize patterns for management.** Regular reports turn thousands of rows into readable trends and alerts.
4. **Support judgment on uncertain choices.** Interactive models let analysts test "what-if" scenarios before committing money.
5. **Connect all five system components.** Any upgrade must align **hardware**, **software**, **data**, **procedures**, and **people** together.

## Rules, Notation & Formulas

| System Type | Full Name | Main Users | Primary Job | Example |
| --- | --- | --- | --- | --- |
| **TPS** | Transaction Processing System | Frontline staff | Record fast, accurate daily transactions | Retail POS checkout, ATM withdrawal |
| **MIS** | Management Information System | Middle managers | Routine summary reports & exceptions | Monthly branch sales report |
| **DSS** | Decision Support System | Analysts & managers | Semi-structured "what-if" modeling | Dynamic pricing or staffing forecast |
| **ESS** | Executive Support System | Senior leadership | Strategic KPIs & long-term trends | Multi-year margin dashboard |
| **ERP** | Enterprise Resource Planning | Whole company | Integrated database spanning departments | Shared Finance, HR & Inventory suite |

**The Five Components Rule:** `Information System = Hardware + Software + Data + Procedures + People`. Removing procedures or user training breaks even great software.

## Step-by-Step Worked Example

**Scenario:** A growing furniture distributor runs spreadsheets in Sales, a standalone billing app in Finance, and paper clipboards in the Warehouse. Management asks how to classify its future needs.

1. **Identify daily transaction capture:** Scanning packed boxes and recording customer invoices belong to a **TPS**.
2. **Spot weekly reporting needs:** Comparing stockouts and top-selling sofas every Monday morning belongs to an **MIS**.
3. **Plan seasonal capacity:** Testing how a 20% holiday spike affects delivery trucks calls for a **DSS**.
4. **Track executive health:** Viewing quarterly profit across all regions on one clean screen fits an **ESS**.
5. **Solve the silo problem:** Replacing disconnected tools with one shared master database for orders, inventory, and accounting describes an **ERP** rollout.

> **Interview Tip:** Interviewers often ask: "Give a real difference between **data** and **information**." Answer plainly: `42` or `"2027-01-05"` is raw **data**; `"Branch North sold 42 desks on Jan 5, up 18% from last Tuesday"` is **information** because it adds context for a decision.$md$,
      '["An information system unites five components: hardware, software, data, procedures, and people.","Data becomes information when organized with context that supports real action or decisions.","TPS handles daily transactions, MIS builds routine reports, DSS tests what-if choices, and ESS informs executives.","ERP integrates separate departments onto one shared data backbone to eliminate conflicting spreadsheets.","Many failed software rollouts neglect procedures and people training while focusing only on code."]'
    ),

    -- =========================================================================
    -- M03: SDLC Phases, Stakeholders & Deliverables
    -- =========================================================================
    (
      3,
      'isad-m03-sdlc-stakeholders-deliverables',
      'Systems Development Life Cycle (SDLC), Stakeholders & Deliverables',
      $md$## Plain-English Overview

The **Systems Development Life Cycle (SDLC)** gives teams a structured roadmap for taking an idea from initial request through design, building, testing, launch, and ongoing care. Every lifecycle defines clear **stakeholders** (who decides, uses, builds, and operates the system) and tangible **deliverables** (documents, prototypes, tested builds) produced before advancing to the next stage.

> **Simple Analogy:** Building a city bridge never jumps straight to pouring steel. Engineers run soil checks, draw permits, inspect sections, open lanes safely, and schedule yearly maintenance. SDLC phases provide those same calm safety gates for software projects.

## How It Works Step-by-Step

1. **Planning:** Define the business goal, rough scope, sponsor, feasibility, and initial schedule.
2. **Analysis:** Interview stakeholders, capture functional and non-functional needs, and publish clear models and SRS specs.
3. **Design:** Convert requirements into system architecture, UML/DFD diagrams, database schema, security rules, and UI flows.
4. **Implementation & Testing:** Write code, run unit/integration/acceptance tests, train users, and prepare rollout plans.
5. **Deployment & Maintenance:** Move to production, monitor performance, fix bugs, and plan future enhancements responsibly.

## Rules, Notation & Formulas

| SDLC Model | How It Works | Best Fit When... | Main Trade-Off |
| --- | --- | --- | --- |
| **Waterfall** | Linear sequence with formal sign-off gates | Requirements are crystal clear and regulated | Late feedback; changes cost more |
| **Incremental** | Ships working slices feature by feature | Business wants usable value early in stages | Needs clean modular architecture upfront |
| **Spiral** | Repeats risk check + prototype each loop | Large, expensive, high-risk systems | Requires strong risk expertise & discipline |
| **Agile** | Short iterations (sprints) with constant review | Needs evolve rapidly via close user feedback | Needs active product owner availability |

**Key Stakeholders to Map:** Project **Sponsor** (funds & resolves priority), **Product Owner / Business Lead** (defines value), **End Users** (daily workflow experts), **Engineering & QA** (build & verify), and **Operations / Security** (run & protect safely).

## Step-by-Step Worked Example

**Scenario:** A national clinic network plans two software projects in the same year:
- **Project A:** A government-mandated tax-reporting export with fixed, legally published rules and a strict yearly audit deadline.
- **Project B:** A brand-new patient appointment experience where clinics are still experimenting with reminder timing and self-check-in screens.

1. **Evaluate requirement stability:** Project A's rules are locked by law upfront -> **Waterfall** (with formal phase sign-off deliverables) fits cleanly and gives auditors clear paper trails.
2. **Evaluate change frequency:** Project B needs live clinic feedback before finalizing layouts -> **Agile / Incremental** sprints ship a basic booking flow first, learn from real receptionists, and refine weekly.
3. **Check exit deliverables:** Both projects still keep written feasibility notes, tested acceptance criteria, security checks, and runbooks—only the delivery cadence differs.

> **Interview Tip:** Never say "Agile means zero documentation." Explain that Agile values *just-enough, working, current* documentation and frequent feedback over bulky static binders nobody updates.$md$,
      '["SDLC organizes delivery across Planning, Analysis, Design, Implementation/Testing, and Deployment/Maintenance.","Each phase closes with concrete deliverables reviewed by accountable stakeholders.","Waterfall suits stable regulated specs; Incremental ships early slices; Spiral prioritizes high-risk loops; Agile adapts fast to evolving needs.","Clear stakeholder mapping prevents late surprises from forgotten operations, security, or billing teams.","Choosing the right SDLC model depends on requirement stability, risk level, and feedback speed."]'
    ),

    -- =========================================================================
    -- M04: IS Project Management, WBS & Feasibility Analysis
    -- =========================================================================
    (
      4,
      'isad-m04-project-management-wbs-feasibility',
      'IS Project Management, WBS & Feasibility Analysis',
      $md$## Plain-English Overview

Before leadership approves a major software investment, the project team must answer two practical questions: **What exact pieces of work are required?** (mapped using a **Work Breakdown Structure, or WBS**) and **Is this project actually worth building?** (tested through **Feasibility Analysis** across technical, economic, operational, schedule, and legal dimensions).

> **Simple Analogy:** Imagine quoting a kitchen remodel. Writing `"Kitchen: $25,000"` invites chaos. Listing cabinets, plumbing, wiring, tiling, and inspection separately is a **WBS**. Checking whether your house pipes handle it (technical), whether resale value justifies the price (economic), whether your family likes the layout (operational), and whether permits finish by winter (schedule) is **feasibility analysis**.

## How It Works Step-by-Step

1. **Decompose deliverables into a WBS (100% Rule).** Break the project from Level 1 (whole system) into manageable Level 2–3 work packages so nothing is omitted and nothing overlaps.
2. **Test Technical Feasibility.** Confirm the team can actually build, integrate, and scale the proposed stack safely.
3. **Test Economic Feasibility.** Compare upfront and ongoing costs against measurable benefits using **Payback Period**, **ROI**, and **NPV**.
4. **Test Operational & Schedule Feasibility.** Check whether staff will actually adopt the workflow and whether deadlines are realistic without risky shortcuts.
5. **Document Legal/Policy Feasibility.** Confirm privacy, licensing, and regulatory obligations are satisfied.

## Rules, Notation & Formulas

| Economic Metric | Plain Formula | Decision Rule |
| --- | --- | --- |
| **Simple Payback Period** | `Upfront Cost / Annual Net Benefit` | Shorter is lower risk |
| **ROI (Total Period)** | `((Total Benefits - Total Costs) / Total Costs) x 100%` | Higher positive % is better |
| **Present Value (PV)** | `Cash Flow_t / (1 + r)^t` | Discounts future money to today |
| **Net Present Value (NPV)** | `Sum(PV of Benefits) - Upfront Cost` | Accept if `NPV > 0` |

## Step-by-Step Worked Example

**Scenario:** A logistics company evaluates a route-planning upgrade costing **$120,000** upfront (`Year 0`), generating **$40,000/year** in net fuel and overtime savings for **5 years**, with a **10%** discount rate (`r = 0.10`).

1. **Simple Payback Period:**
   `$120,000 / $40,000 = 3.0 years`. The company recovers its upfront spend by the end of Year 3.
2. **5-Year Undiscounted ROI:**
   Total Benefits = `$40,000 x 5 = $200,000`.
   `ROI = (($200,000 - $120,000) / $120,000) x 100% = ($80,000 / $120,000) x 100% = 66.7%`.
3. **Discounted Present Values (at 10%):**
   - Year 1: `40,000 / 1.10^1 = $36,363.64`
   - Year 2: `40,000 / 1.10^2 = $33,057.85`
   - Year 3: `40,000 / 1.10^3 = $30,052.59`
   - Year 4: `40,000 / 1.10^4 = $27,320.54`
   - Year 5: `40,000 / 1.10^5 = $24,836.85`
   - Total PV of Benefits = **`$151,631.47`**
4. **Net Present Value (NPV):**
   `NPV = $151,631.47 - $120,000.00 = +$31,631.47`.
5. **Verdict:** Because `NPV > 0`, payback occurs in 3 years, and ROI is strong, the project is **economically feasible**—assuming technical and operational checks also pass.

> **Interview Tip:** Always explain why **NPV beats simple ROI alone**: money received five years from now is worth less than cash in hand today because of inflation and opportunity cost, and NPV accounts for that time value directly.$md$,
      '["A WBS follows the 100% rule: break deliverables into non-overlapping packages covering all required work.","Feasibility checks Technical, Economic, Operational, Schedule, and Legal readiness before committing big funds.","Payback = Upfront Cost / Annual Net Benefit; ROI compares net gain to total cost as a percentage.","NPV discounts future cash flows to today using rate r; a positive NPV signals positive economic value.","A project with great ROI can still fail if operational adoption or realistic schedule feasibility is weak."]'
    ),

    -- =========================================================================
    -- M05: Critical Path Method (CPM)
    -- =========================================================================
    (
      5,
      'isad-m05-cpm-network-diagrams-slack',
      'Critical Path Method (CPM): Network Diagrams, Forward/Backward Pass & Slack',
      $md$## Plain-English Overview

The **Critical Path Method (CPM)** maps every project task and dependency into a connected **Activity-on-Node (AON)** network diagram so managers know three exact facts: the **shortest possible project duration**, how early or late every task can happen, and which zero-buffer tasks (**the critical path**) will delay the launch date if they slip by even one day.

> **Simple Analogy:** Imagine making breakfast. Toasting bread (3 min) happens while frying eggs (6 min) and brewing coffee (5 min). Toasting can wait a couple minutes without making breakfast late—that spare wait time is **slack**. Frying eggs is the longest chain; if the eggs burn and take 2 extra minutes, everyone eats 2 minutes late. That longest chain is the **critical path**.

## How It Works Step-by-Step

1. **Draw the AON Network Diagram.** Represent each task as a node box with its duration, drawing arrows from predecessor to successor. Connect a single Start and Finish flow cleanly.
2. **Run the Forward Pass (left to right) to find `ES` and `EF`.** Start at `0`. If a task has multiple predecessors, pick the **MAX** predecessor `EF` because all predecessors must finish before it can begin.
3. **Read Total Project Duration.** It equals the largest `EF` reaching the final Finish node.
4. **Run the Backward Pass (right to left) to find `LF` and `LS`.** Set final task `LF = Project Duration`. If a task feeds multiple successors, pick the **MIN** successor `LS` so none of them start late.
5. **Compute Total Slack (Float) and mark the Critical Path.** Every task with `Slack = 0` sits on the **Critical Path**.

## Rules, Notation & Formulas

| Symbol | Formula | Meaning |
| --- | --- | --- |
| **ES** (Early Start) | `0` (start) or `MAX(predecessor EF)` | Earliest moment a task can begin |
| **EF** (Early Finish) | `ES + Duration` | Earliest moment a task can complete |
| **LF** (Late Finish) | `Duration` (end) or `MIN(successor LS)` | Latest finish without delaying project |
| **LS** (Late Start) | `LF - Duration` | Latest start without delaying project |
| **Slack / Float** | `LS - ES` (also equals `LF - EF`) | Safe delay buffer before project slips |
| **Critical Path** | Chain where `Slack = 0` | Longest path determining total duration |

## Step-by-Step Worked Example

**Task Table:**
- `A` (Gather Specs): `3 days`, Pred: `None`
- `B` (Build Backend): `4 days`, Pred: `A`
- `C` (Design UI): `6 days`, Pred: `A`
- `D` (API Tests): `5 days`, Pred: `B`
- `E` (UI Review): `2 days`, Pred: `C`
- `F` (Integration & Launch): `4 days`, Pred: `D, E`

**Solved Forward & Backward Pass Table:**

| Task | Dur | Pred | ES | EF | LS | LF | Slack | Critical? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | 3 | — | 0 | 3 | 0 | 3 | **0** | Yes |
| **B** | 4 | A | 3 | 7 | 3 | 7 | **0** | Yes |
| **C** | 6 | A | 3 | 9 | 4 | 10 | **1** | No |
| **D** | 5 | B | 7 | 12 | 7 | 12 | **0** | Yes |
| **E** | 2 | C | 9 | 11 | 10 | 12 | **1** | No |
| **F** | 4 | D, E | 12 | 16 | 12 | 16 | **0** | Yes |

- Check merge node `F`: `ES(F) = max(EF(D), EF(E)) = max(12, 11) = 12` -> `EF(F) = 16`.
- Check split node `A` backward: `LF(A) = min(LS(B), LS(C)) = min(3, 4) = 3` -> `LS(A) = 0`.
- **Total Project Duration:** **`16 days`**.
- **Critical Path:** **`A -> B -> D -> F`** (`3 + 4 + 5 + 4 = 16`).
- **Path `A -> C -> E -> F`:** `3 + 6 + 2 + 4 = 15 days` -> **`1 day` of slack** shared along tasks `C` and `E`.

> **Interview Tip:** Always remember **MAX going forward, MIN going backward**. Also note a project can have **two or more critical paths** simultaneously if two branches tie for the longest duration.$md$,
      '["CPM uses a deterministic single duration per task inside an Activity-on-Node network.","Forward pass takes MAX predecessor EF to calculate earliest possible start and finish dates.","Backward pass takes MIN successor LS to find latest harmless start and finish dates.","Total Slack = LS - ES (same as LF - EF); any task with zero slack lies on the critical path.","Focus management attention and fast-tracking first on critical-path tasks because non-critical tasks already hold buffer."]'
    ),

    -- =========================================================================
    -- M06: PERT Scheduling
    -- =========================================================================
    (
      6,
      'isad-m06-pert-expected-time-variance',
      'PERT Scheduling: Expected Time, Variance, Uncertainty & CPM vs. PERT',
      $md$## Plain-English Overview

Unlike routine construction where task lengths are predictable, new software projects often face real uncertainty—untested APIs, tricky data migrations, or waiting on vendor reviews. **PERT (Program Evaluation and Review Technique)** handles that uncertainty by replacing one fragile guess with three realistic estimates: **Optimistic (`O`)**, **Most Likely (`M`)**, and **Pessimistic (`P`)**.

> **Simple Analogy:** Think about driving to the airport. With zero traffic it takes 25 minutes (`O`). Most weekdays it takes 35 minutes (`M`). During a sudden storm with an accident it takes 75 minutes (`P`). Planning strictly around 25 or even 35 minutes risks missing your flight; blending all three with heavy weight on `M` produces a far more honest schedule.

## How It Works Step-by-Step

1. **Collect three estimates (`O`, `M`, `P`) per task** from the engineers actually doing the work (avoid wild executive wishes).
2. **Calculate weighted Expected Time (`te`)** giving the Most Likely estimate four times the weight of each extreme.
3. **Measure spread using Standard Deviation (`SD`) and Variance (`Var`).** Wide gaps between `P` and `O` reveal high schedule risk.
4. **Run CPM using `te` values** to identify the Critical Path and expected total project duration (`T_exp`).
5. **Sum Variance ONLY along the Critical Path**, then take the square root to find overall **Project Standard Deviation** and finish-date probability (`Z`-score).

## Rules, Notation & Formulas

| Metric | Formula | Plain Meaning |
| --- | --- | --- |
| **Expected Time (`te`)** | `(O + 4M + P) / 6` | Weighted average task duration |
| **Task Std Dev (`SD`)** | `(P - O) / 6` | How uncertain one task is |
| **Task Variance (`Var`)** | `((P - O) / 6)^2` | Additive measure of spread |
| **Project Variance (`Var_P`)** | `Sum(Var of Critical Path tasks)` | **Never** add non-critical task variances |
| **Project Std Dev (`SD_P`)** | `sqrt(Var_P)` | Uncertainty of final completion date |
| **Z-Score** | `(Target Date - T_exp) / SD_P` | Standard deviations from target (`Z=0` -> 50%, `Z=1` -> ~84%, `Z=2` -> ~97.7%) |

**CPM vs. PERT Quick Comparison:**

| Feature | CPM | PERT |
| --- | --- | --- |
| **Duration Input** | 1 deterministic estimate | 3 probabilistic estimates (`O, M, P`) |
| **Best For** | Repeatable, well-known work | Research, new builds, uncertain tasks |
| **Focus** | Time-cost trade-off & crashing | Probability & schedule risk bounds |

## Step-by-Step Worked Example

**Scenario:** Three sequential critical-path tasks build a payment service (measured in weeks):
- `X` (API Build): `O = 2, M = 5, P = 14`
- `Y` (Data Migration): `O = 4, M = 7, P = 16`
- `Z` (Load Testing): `O = 3, M = 6, P = 9`

| Task | O | M | P | `te = (O+4M+P)/6` | `SD = (P-O)/6` | `Var = SD^2` |
| --- | --- | --- | --- | --- | --- | --- |
| **X** | 2 | 5 | 14 | `(2+20+14)/6 =` **6** | `(14-2)/6 =` **2** | **4** |
| **Y** | 4 | 7 | 16 | `(4+28+16)/6 =` **8** | `(16-4)/6 =` **2** | **4** |
| **Z** | 3 | 6 | 9 | `(3+24+9)/6 =` **6** | `(9-3)/6 =` **1** | **1** |

- **Expected Project Duration (`T_exp`):** `6 + 8 + 6 =` **`20 weeks`**.
- **Total Critical Path Variance (`Var_P`):** `4 + 4 + 1 =` **`9`**.
- **Project Standard Deviation (`SD_P`):** `sqrt(9) =` **`3 weeks`**.
- **Target Date Probability Check:** What is the chance of finishing within **23 weeks**?
  `Z = (23 - 20) / 3 = +1.0` -> roughly **84% confidence** (instead of only 50% at week 20!).

> **Interview Tip:** Watch out for the #1 PERT exam trap: **never add standard deviations directly** (`2 + 2 + 1 = 5` is WRONG!). Always **square to variance first**, sum the critical-path variances (`4 + 4 + 1 = 9`), and then take the square root (`sqrt(9) = 3`).$md$,
      '["PERT uses Optimistic (O), Most Likely (M), and Pessimistic (P) estimates to model uncertain tasks.","Expected Time te = (O + 4M + P) / 6; Variance = ((P - O) / 6)^2.","Never sum standard deviations directly—always add variances on the critical path, then take the square root.","CPM uses single deterministic durations; PERT adds probabilistic confidence ranges via Z-scores.","An expected duration carries only about 50% probability; adding 1 to 2 standard deviations gives realistic buffer."]'
    ),

    -- =========================================================================
    -- M07: Requirements Determination: Functional vs. Non-Functional
    -- =========================================================================
    (
      7,
      'isad-m07-functional-vs-non-functional-requirements',
      'Requirements Determination: Functional vs. Non-Functional Requirements',
      $md$## Plain-English Overview

Clear requirements turn vague business hopes into concrete promises engineers can build and testers can verify. Every requirement falls into one of two families: **Functional Requirements (FR)** describe *what specific actions or features* the system must perform, while **Non-Functional Requirements (NFR)** describe *how well* the system must behave—covering **performance, security, usability, reliability, scalability, and compliance**.

> **Simple Analogy:** Think of buying a delivery van. "Seats two drivers, locks cargo doors, and tracks mileage" are **functional requirements** (what it does). "Reaches 60 mph in under 12 seconds, runs reliably for 200,000 miles, and stays safe in wet braking" are **non-functional requirements** (how well it performs).

## How It Works Step-by-Step

1. **Separate behavior (`FR`) from quality constraints (`NFR`).** Keep both visible inside separate labeled sections of your requirements document.
2. **Eliminate fuzzy adjectives.** Replace words like *fast*, *secure*, *modern*, or *easy* with clear numbers and pass/fail checks.
3. **Check every major NFR category explicitly.** Ask about latency, peak user count, uptime SLA, password/encryption standards, accessibility, and backups.
4. **Confirm feasibility and trade-offs.** Demanding `99.999%` uptime costs far more than `99.9%`—match targets honestly to business risk.
5. **Write test checks immediately.** If QA cannot write a simple test confirming pass or fail, the requirement is not finished yet.

## Rules, Notation & Formulas

| Type | Category | Weak Statement (Avoid) | Strong Testable Requirement |
| --- | --- | --- | --- |
| **FR** | Core Feature | Users can do invoicing | System generates a numbered PDF invoice when an order reaches `Paid` |
| **NFR** | Performance | Search must be fast | Search returns results in `< 1.5s` for 95% of queries up to 100k rows |
| **NFR** | Security | Login must be safe | Passwords stored with Argon2id; admin accounts require MFA |
| **NFR** | Usability | Form should be easy | New staff complete a booking in `< 90s` with zero manual help |
| **NFR** | Reliability | App stays up well | Monthly service availability `>= 99.9%` excluding planned windows |

**Requirement Quality Test (SMART-style):** Clear, Concise, Unambiguous, Feasible, **Testable**, and Traceable.

## Step-by-Step Worked Example

**Scenario:** Classify and sharpen four rough stakeholder notes from an online course portal project:

1. *"Learners should reset forgotten passwords."* -> **FR** -> Rewrite: `"System emails a single-use reset link expiring after 30 minutes when a registered user submits their email."`
2. *"Exam pages must handle finals rush without crashing."* -> **NFR (Performance & Scalability)** -> Rewrite: `"Exam submission API supports 2,000 concurrent requests with < 2s p95 latency and 0% lost submissions."`
3. *"Only instructors edit exam scores."* -> **NFR (Security / Authorization)** -> Rewrite: `"Server rejects any grade-update API call unless the authenticated user holds the Instructor role assigned to that course."`
4. *"Downloadable completion certificates."* -> **FR** -> Rewrite: `"After a learner scores >= 70% on the Course Final Exam, system generates a printable PDF certificate carrying a unique public verification ID."`

> **Interview Tip:** If an interviewer asks which requirement causes the nastiest late-stage rewrites when forgotten, mention **non-functional requirements**—especially security, performance, and concurrency—because bolting them onto a finished app is far harder than designing for them early.$md$,
      '["Functional requirements define what features the system performs; non-functional requirements define how well it performs.","Core NFR pillars include performance, security, usability, reliability, scalability, and compliance.","Replace vague words (fast, easy, secure) with exact measurable pass/fail thresholds.","Every good requirement should be testable so QA can prove completion objectively.","Missing NFRs early leads to costly architectural rewrites right before launch."]'
    ),

    -- =========================================================================
    -- M08: Requirements Elicitation & SRS Specification
    -- =========================================================================
    (
      8,
      'isad-m08-requirements-elicitation-srs',
      'Requirements Elicitation, Analysis & Specification (SRS)',
      $md$## Plain-English Overview

People rarely hand analysts a neat, finished specification on day one. **Requirements Elicitation** uses structured discovery techniques—**interviews, questionnaires, JAD workshops, direct observation, and document analysis**—to pull real facts out of busy teams. Next, **Analysis** removes conflicts and duplicates, and **Specification** writes everything down cleanly inside a **Software Requirements Specification (SRS)** so business and engineering agree on one source of truth.

> **Simple Analogy:** A skilled tailor never cuts expensive suit fabric after a two-sentence phone call. They ask questions, watch how you stand, review your favorite jacket's measurements, and record every exact inch on a pattern card before picking up scissors.

## How It Works Step-by-Step

1. **Review existing documents first** (forms, reports, policy guides) so you never waste stakeholder time asking basic questions.
2. **Select the right mix of elicitation methods** for your audience size, location, and depth required.
3. **Cross-check what people *say* against what they *do*.** Watching real shifts uncovers hidden workarounds immediately.
4. **Analyze and resolve conflicts neutrally.** Turn competing department wishes into clear documented rules signed off by the sponsor.
5. **Author a clean, traceable SRS** assigning unique IDs (`REQ-01`, `REQ-02`) linked directly to priorities and test cases.

## Rules, Notation & Formulas

| Technique | Best When... | Key Strength | Main Limit |
| --- | --- | --- | --- |
| **Interviews** | Exploring nuanced needs with 1–2 experts | Deep context & honest follow-ups | Time-consuming at scale |
| **Questionnaires** | Surveying 50–5,000 distributed users | Fast, cheap broad reach | Shallow answers; low nuance |
| **JAD Workshops** | Aligning multiple departments quickly | Surfaces & resolves conflicts live | Needs neutral skilled facilitator |
| **Observation** | Workflows feel routine or undocumented | Captures real habits & shortcuts | People may alter behavior slightly |
| **Document Analysis** | Policies, invoices, legacy rules exist | Reveals mandatory fields & laws | Legacy docs may be outdated |

**Standard SRS Skeleton:** Purpose & Scope -> Stakeholders & Actors -> Assumptions & Constraints -> Functional Requirements (unique IDs + priority) -> Non-Functional Requirements -> Acceptance Criteria & Traceability Matrix.

## Step-by-Step Worked Example

**Scenario:** A library wants to modernize overdue book handling. During discovery, analysts find a messy rough draft requirement:
- `REQ-04`: *"Send overdue reminders nicely and let librarians waive fees if reasonable."*

1. **Audit for defects:** `"nicely"` and `"if reasonable"` are **ambiguous and untestable**; two librarians and a QA engineer would read them completely differently.
2. **Run targeted follow-up elicitation:** Interview the head librarian and review the current written fee policy (Document Analysis).
3. **Rewrite cleanly into separate, testable SRS statements:**
   - `REQ-04a` (Priority: Must): *"System sends an automated email reminder 1 day and 7 days after a book's due date containing title, due date, and return instructions."*
   - `REQ-04b` (Priority: Should): *"Users with the Head Librarian role may waive overdue fines up to $25 per loan with a mandatory written reason recorded in the audit log."*
4. **Link traceability:** Tag `REQ-04a` -> Use Case `Send Overdue Notice` -> Test Case `TC-04a`.

> **Interview Tip:** Describe **JAD (Joint Application Development)** simply as a focused, facilitated workshop bringing business users and technical leads into one room together so disagreements get resolved in hours instead of weeks of slow email tag.$md$,
      '["Use multiple elicitation methods together—document analysis, interviews, surveys, JAD workshops, and observation.","Observation catches hidden real-world workarounds that people forget to mention in interviews.","JAD workshops align conflicting stakeholders quickly when guided by a neutral facilitator.","An SRS assigns unique IDs, priorities, and clear acceptance criteria so every rule is testable and traceable.","Ambiguous words like nicely, fast, or reasonable must always be rewritten before sign-off."]'
    ),

    -- =========================================================================
    -- M09: Use Case Modeling
    -- =========================================================================
    (
      9,
      'isad-m09-use-case-modeling',
      'Use Case Modeling: Actors, System Boundaries, Include & Extend',
      $md$## Plain-English Overview

A **Use Case Diagram** captures a bird's-eye menu of every meaningful goal outside users (**actors**) achieve with a system inside one clear **system boundary**. Pair the picture with a concise written **Use Case Narrative** (steps, preconditions, exceptions, and postconditions) so readers understand *both* the big picture and exact behavior without drowning in UI sketches or database tables.

> **Simple Analogy:** Think of a restaurant menu board hanging over the counter. Outside customers and delivery drivers sit outside the kitchen wall (**system boundary**). Goals like `"Place Order"` and `"Pay Bill"` sit inside the menu—without cluttering the board with internal recipes like `"whisk eggs for 20 seconds."`

## How It Works Step-by-Step

1. **Draw the rectangular System Boundary** and name the system clearly at the top.
2. **Place Actors outside.** Put **primary actors** (initiators seeking a goal) on the left and **secondary/supporting systems** (like a Payment Gateway) on the right.
3. **Add Verb-Noun Use Cases inside** (e.g., `Submit Claim`, `Track Shipment`). Each oval delivers real value to an actor.
4. **Add `<<include>>`, `<<extend>>`, and Generalization sparingly** only when reuse or optional behavior genuinely clarifies the model.
5. **Write the Use Case Narrative** for each core flow covering happy path plus realistic error paths.

## Rules, Notation & Formulas

| Relationship | Meaning | Arrow Direction Rule |
| --- | --- | --- |
| **Association** | Actor participates in Use Case | Solid line between actor and oval |
| **`<<include>>`** | Mandatory shared step executed **every time** | Dashed arrow: **Base -> Included** |
| **`<<extend>>`** | Optional or conditional behavior **sometimes** added | Dashed arrow: **Extension -> Base** |
| **Generalization** | Specialized actor or use case inherits parent role | Solid line with hollow triangle -> **Parent** |

**Golden Check:** Never chain ovals step-by-step like a flowchart (`Step 1 -> Step 2 -> Step 3`). Use Cases show *goals*; Activity Diagrams show *step order*.

## Step-by-Step Worked Example

**System:** Online Bookstore Checkout.
- **Actors:** `Customer` (primary, left), `Admin` (inherits from `Customer` or separate staff role), `Payment Gateway` (secondary, right).
- **Use Cases:** `Checkout Cart`, `Authenticate User`, `Apply Discount Code`.
  - `Checkout Cart` **`<<include>>`** -> `Authenticate User` (mandatory every checkout).
  - `Apply Discount Code` **`<<extend>>`** -> `Checkout Cart` (optional—runs only if customer enters a valid coupon).

**Sample Written Use Case Narrative (`UC-02: Checkout Cart`):**
- **Primary Actor:** Customer | **Supporting:** Payment Gateway
- **Preconditions:** Customer holds at least 1 in-stock item in cart.
- **Main Success Scenario:**
  1. Customer selects **Checkout**.
  2. System includes `Authenticate User` if not signed in.
  3. System displays itemized subtotal, shipping, and tax.
  4. Customer enters payment details and confirms.
  5. Payment Gateway approves charge; system records order and displays receipt.
- **Alternative / Exception Flow:**
  - *4a. Payment declined:* System shows clear error, preserves cart items, and lets customer retry with another card.
- **Postcondition:** Order saved as `Paid`, inventory decremented, receipt emailed.

> **Interview Tip:** Interviewers almost always test **arrow direction** on `<<include>>` vs. `<<extend>>`. Remember: **`<<include>>` points outward toward the required helper** (`Checkout -> Login`), while **`<<extend>>` points inward back toward the base** (`Apply Coupon -> Checkout`).$md$,
      '["Use Case Diagrams show who interacts with a system (actors) and which valuable goals sit inside the boundary.","Primary actors sit on the left; supporting external systems sit on the right.","<<include>> marks mandatory reused steps (Base -> Included); <<extend>> marks optional steps (Extension -> Base).","Generalization uses a hollow triangle arrow pointing from child role/case to parent.","Written Use Case Narratives turn ovals into testable preconditions, main steps, exceptions, and postconditions."]'
    ),

    -- =========================================================================
    -- M10: Activity Diagrams: Core Notation, Decisions & Swimlanes
    -- =========================================================================
    (
      10,
      'isad-m10-activity-diagrams-core-swimlanes',
      'Activity Diagrams: Core Notation, Decisions & Swimlanes',
      $md$## Plain-English Overview

While a Use Case diagram shows *what* goals exist, a UML **Activity Diagram** zooms in to show the **step-by-step workflow** from start to finish—including branches, loops, and **who owns every action** using **swimlanes**. Teams love Activity Diagrams because executives, frontline staff, and developers can read the exact same picture in seconds.

> **Simple Analogy:** Think of a swimming pool divided into lanes for Customer, Billing Team, and Warehouse. Each box sits inside the lane of whoever owns that step, so anyone can trace how the baton crosses from lane to lane—and spot awkward back-and-forth delays immediately.

## How It Works Step-by-Step

1. **Start with one Initial Node** (solid filled black circle) inside the lane that triggers the workflow.
2. **Draw Actions as rounded rectangles** labeled with crisp verb-noun phrases (`Verify Stock`, `Approve Refund`).
3. **Add Decision Diamonds for conditional OR paths** and label every outgoing arrow with square-bracket **guards** (`[in stock]`, `[out of stock]`).
4. **Bring alternate branches back together cleanly with a Merge Diamond** before shared follow-up steps.
5. **Close every valid path cleanly at an Activity Final Node** (bullseye circle).

## Rules, Notation & Formulas

| Symbol | Visual Shape | Purpose |
| --- | --- | --- |
| **Initial Node** | Solid black circle | Where workflow execution begins |
| **Action** | Rounded rectangle | One concrete step or task |
| **Decision / Merge** | Diamond (`<>`) | Splits OR branches (`[guard]`) / rejoins one arriving branch |
| **Guard Condition** | `[text]` on arrow | True/false condition; must be mutually exclusive |
| **Swimlane** | Vertical/horizontal column | Assigns clear owner (role, team, or service) |
| **Activity Final** | Bullseye (circle with dot) | Ends entire workflow cleanly |

**Decision Quality Rule:** Guards leaving one diamond must **never overlap** (avoid `[amount < 100]` and `[amount <= 100]`) and must cover **every case** (add `[else]` when helpful).

## Step-by-Step Worked Example

**Workflow:** Employee Expense Reimbursement (3 Swimlanes: `Employee`, `Manager`, `Finance`).

1. **`Employee` lane:** Initial Node -> `Submit Expense Receipt` -> passes across boundary to `Manager`.
2. **`Manager` lane:** `Review Policy Compliance` -> Decision Diamond:
   - `[amount <= $200 and valid]` -> bypasses extra sign-off straight to Merge -> `Finance`.
   - `[amount > $200 and valid]` -> `VP Approval Check` -> Decision:
     - `[approved]` -> Merge -> `Finance`.
     - `[rejected]` -> passes back to `Employee`: `Receive Rejection Notice` -> Activity Final.
   - `[missing receipt]` -> returns to `Employee`: `Upload Missing Receipt` -> loops back to `Review Policy Compliance`.
3. **`Finance` lane:** `Process Bank Reimbursement` -> `Send Confirmation Email` -> Activity Final.

> **Interview Tip:** Never mix up **Use Case Diagrams** and **Activity Diagrams**. Say clearly: Use Cases list *system goals* (the menu); Activity Diagrams map *ordered workflow steps and ownership* (the recipe with swimlanes).$md$,
      '["Activity Diagrams model end-to-end step order, branching logic, and team ownership.","Swimlanes make handoffs and bottlenecks immediately visible across departments or services.","Decision diamonds split OR branches using mutually exclusive bracketed guards like [approved] and [rejected].","Merge diamonds rejoin alternate OR branches before shared downstream actions.","Every workflow needs clear start and end nodes with no dangling unended paths."]'
    ),

    -- =========================================================================
    -- M11: Advanced Activity Diagrams: Forks, Joins & Signals
    -- =========================================================================
    (
      11,
      'isad-m11-advanced-activity-diagrams-forks-joins',
      'Advanced Activity Diagrams: Forks, Joins, Signals & Complex Workflows',
      $md$## Plain-English Overview

Real enterprise workflows rarely move in a neat single-file line. Departments work **in parallel**, apps wait on **external webhooks or timers**, orders need **clean cancellation handling**, and data objects travel alongside tasks. Advanced UML Activity Diagrams capture all of that accurately using **Fork/Join bars**, **Send/Accept Signals**, **Interruptible Regions**, and **Object Flows**.

> **Simple Analogy:** Think of ordering a burger combo at a busy diner. Once you pay, one line drops fries in the fryer **at the exact same moment** another grills the patty (**fork**). The tray only slides onto the counter after **both** items finish (**join**). If the kitchen hears a `"Cancel Order"` shout (**accept signal**), the cook stops immediately instead of plating cold food.

## How It Works Step-by-Step

1. **Use a Fork bar to split concurrent parallel tasks** (thick solid bar: 1 arrow in -> 2+ arrows out). All outgoing branches execute independently at the same time.
2. **Use a Join bar to synchronize parallel tasks** (thick solid bar: 2+ arrows in -> 1 arrow out). Progress waits until **every** incoming concurrent branch completes.
3. **Never place a Join bar after a Decision diamond** unless every arriving path truly ran simultaneously—otherwise execution **deadlocks** forever waiting for a branch that never ran!
4. **Model external events with Signal Nodes.** Draw a convex pentagon (arrow-pointed box) to **Send Signal** and a concave notch box to **Accept Event / Timer Signal**.
5. **Handle cancellations and object state cleanly.** Wrap cancelable steps in a dashed **Interruptible Activity Region** and show key passed artifacts (like `Invoice [Paid]`) as rectangular **Object Nodes**.

## Rules, Notation & Formulas

| Construct | Execution Rule | Common Mistake to Avoid |
| --- | --- | --- |
| **Decision / Merge** | **OR** logic (exactly one branch runs) | Joining with a Join bar (causes deadlock!) |
| **Fork / Join** | **AND** logic (all parallel branches run) | Merging with a Merge diamond (causes duplicate downstream steps!) |
| **Send / Accept Signal** | Asynchronous external event or timer | Drawing normal action box when waiting passively |
| **Flow Final (`(X)`)** | Ends *one* parallel thread only | Using Activity Final (kills unrelated parallel threads early!) |

## Step-by-Step Worked Example

**Workflow:** Online Electronics Order Fulfillment with Parallel Work + Timeout Exception.

1. `Receive Paid Order` passes **Object Node** `Order [Paid]` into a **Fork bar**.
2. Three parallel branches run at once:
   - Branch 1 (`Warehouse`): `Pick & Pack Device` -> `Print Label`
   - Branch 2 (`Billing`): `Generate PDF Invoice` -> `Send Signal: Email Invoice`
   - Branch 3 (`Timer Monitor`): `Accept Signal: 48h SLA Timeout` -> if triggered before shipping finishes, sends alert to Support Manager -> Flow Final `(X)` (does not kill shipping!).
3. Branches 1 & 2 converge at a **Join bar** (both must finish before carrier pickup!).
4. After Join: `Hand Off to Courier` -> `Update Status to Shipped` -> Activity Final.
5. **Audit Check:** Because `Branch 1` and `Branch 2` split from a **Fork**, rejoining them at a **Join** is 100% deadlock-free! Putting a Join after an `if/else` Decision diamond would have deadlocked permanently.

> **Interview Tip:** Examiners and senior architects frequently test **Decision+Join deadlock** and **Flow Final `(X)` vs. Activity Final (bullseye)**. Explaining both differences cleanly proves genuine modeling fluency.$md$,
      '["Fork/Join bars model true parallel AND work; Decision/Merge diamonds model single-path OR choices.","Placing a Join bar after a Decision diamond creates logical deadlock waiting for a token that never arrives.","Send/Accept signals capture external webhooks, messages, and SLA timers cleanly.","Use Flow Final (X) to stop one parallel branch without accidentally terminating the whole workflow.","Object Nodes document key data items and state transitions passed between departments."]'
    ),

    -- =========================================================================
    -- M12: Class 1 Synthesis: End-to-End Requirements & Process Case Review
    -- =========================================================================
    (
      12,
      'isad-m12-class-1-synthesis-case-review',
      'Class 1 Synthesis: End-to-End Requirements & Process Case Review',
      $md$## Plain-English Overview

In real jobs, stakeholders never ask you to "draw an isolated Activity Diagram." They hand you a messy business problem and ask for one **unified, trustworthy Class 1 analysis package** where feasibility math, CPM/PERT schedules, testable SRS rules, Use Case diagrams, and Activity workflows all agree 100% with zero contradictions.

> **Simple Analogy:** Imagine an orchestra reading sheet music before opening night. If the violinist holds Tuesday's tempo, the drummer reads last week's page, and the trumpet skips measure 12, the concert falls apart. Synthesis review checks that every document plays the exact same song before developers write line one of code.

## How It Works Step-by-Step

1. **Frame the problem and classify the IS.** Confirm whether the business needs TPS, MIS, DSS, ERP, or a combined workflow—and verify all five IS components.
2. **Validate Feasibility & WBS.** Run simple payback/NPV math and break deliverables cleanly before promising a target date.
3. **Compute Schedule & Uncertainty.** Draw the CPM AON network (`ES/EF/LS/LF`, slack, critical path) and apply PERT if key estimates vary widely.
4. **Trace SRS -> Use Cases -> Activity Diagrams.** Confirm every written requirement maps to a Use Case goal and every workflow step obeys ownership, guards, and concurrency rules.
5. **Run a Cross-Artifact Consistency Check.** Catch orphan requirements, ambiguous adjectives, wrong `<<include>>`/`<<extend>>` arrows, and Join-after-Decision deadlocks right now.

## Rules, Notation & Formulas

| Consistency Check | What Must Agree | Red Flag to Fix |
| --- | --- | --- |
| **WBS -> CPM** | Every schedule task maps to a WBS package | Hidden unscheduled tasks |
| **SRS -> Use Case** | Every core `FR` traces to at least one Use Case | Orphan requirements or unapproved ovals |
| **Use Case -> Activity** | Every actor and optional branch appears cleanly | Missing swimlane owner or unguarded diamond |
| **CPM -> PERT** | Critical path tasks carry variance math | Adding SDs instead of variances |

## Step-by-Step Worked Example

**Mini Capstone Case:** *CityCare Clinic* wants an online lab-results and appointment portal.
- **Economic Check:** Upfront build = `$90,000`; yearly net admin savings = `$30,000/yr` -> **Payback = `3.0 years`**.
- **Schedule (CPM):**
  - `A` (SRS & Discovery, `3d`) -> `B` (Portal API, `7d`) -> `D` (Security & QA, `4d`) -> `E` (Rollout, `4d`) = **`18 days`** (Critical Path: `A -> B -> D -> E`).
  - Parallel `A` (`3d`) -> `C` (Patient Email Copy & UI, `5d`) -> `E` (`4d`) = `12 days` -> `C` holds **`6 days` of slack**!
- **Requirements Check:**
  - `FR-01`: Patient views signed lab PDFs after MFA sign-in.
  - `NFR-01`: Lab PDF downloads complete in `< 2s` (p95) encrypted over TLS 1.3.
- **Use Case Check:** `View Lab Results` **`<<include>>`** -> `Verify MFA Login` (mandatory every visit); `Download Summary CSV` **`<<extend>>`** -> `View Lab Results` (optional).
- **Activity Check (3 lanes: `Patient`, `Portal`, `Lab System`):** Fork sends email alert AND updates dashboard log concurrently, rejoined cleanly with a Join bar.
- **Synthesis Verdict:** Consistent, feasible, traceable, and ready to enter Class 2 UML structural design & EVM tracking!

> **Interview Tip:** Walking calmly through a tiny end-to-end mini-case—stating **problem -> payback -> critical path -> 1 FR + 1 NFR -> Use Case + Activity check**—impresses hiring managers far more than reciting textbook definitions alone.$md$,
      '["Synthesis reviews prove every Class 1 artifact—feasibility, schedule, SRS, Use Cases, and Activity Diagrams—tells one consistent story.","Check traceability both forward (Requirement -> Model) and backward (Model -> Requirement).","Always confirm CPM critical path duration aligns with realistic PERT risk buffers before promising launch dates.","Eliminate ambiguous SRS words, inverted <<extend>> arrows, and Decision-into-Join deadlocks before Class 2 design.","A crisp one-page case summary gives sponsors clear confidence to approve engineering investment."]'
    )
) as v(module_number, slug, title, content_markdown, key_takeaways)
  on v.module_number = m.module_number
where c.slug = 'complete-isad-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  content_markdown = excluded.content_markdown,
  key_takeaways = excluded.key_takeaways,
  order_index = excluded.order_index;

-- ---------------------------------------------------------------------------
-- 2. Seed 12 Dedicated Interactive Labs for ISAD Class 1 (M01 - M12)
-- ---------------------------------------------------------------------------

insert into public.labs (
  module_id,
  slug,
  title,
  lab_type,
  instructions_markdown,
  config,
  flag_sha256
)
select
  m.id,
  v.slug,
  v.title,
  v.lab_type,
  v.instructions_markdown,
  v.config::jsonb,
  v.flag_sha256
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- M01: Foundations Quiz
    (
      1,
      'lab-isad-m01-role-foundations-quiz',
      'Systems Analysis vs. Design Foundations Check',
      'quiz',
      'Practice separating symptoms from root causes and distinguishing analysis from design across five real workplace scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im1q1",
            "topic": "Analysis vs Design",
            "question": "Which question belongs strictly to Systems Analysis rather than Systems Design?",
            "options": [
              "What business rules and user problems must the new portal solve?",
              "Should the API deploy on two container nodes or three?",
              "Which index type speeds up a SQL join query?"
            ],
            "correctIndex": 0,
            "explanation": "Analysis clarifies the what and why before design chooses technical structure."
          },
          {
            "id": "im1q2",
            "topic": "Root Cause",
            "question": "Staff complain that order entry is slow because they retype email orders into Excel by hand. What is the real root cause?",
            "options": [
              "Manual double-entry with no shared intake workflow",
              "The office needs larger 4K monitors immediately",
              "The font color inside the spreadsheet is too dark"
            ],
            "correctIndex": 0,
            "explanation": "Fix the broken manual process first rather than buying unrelated hardware."
          },
          {
            "id": "im1q3",
            "topic": "Change Cost",
            "question": "When is it cheapest to catch and fix a misunderstood business rule?",
            "options": [
              "During early analysis before code and databases exist",
              "After migrating live customer records into production",
              "Six months after customer complaints spike"
            ],
            "correctIndex": 0,
            "explanation": "Editing diagrams and notes early costs a fraction of rewriting live software."
          },
          {
            "id": "im1q4",
            "topic": "Analyst Role",
            "question": "What key bridge role does a systems analyst play on a software team?",
            "options": [
              "Translating plain business needs accurately into clear specs engineers can build",
              "Replacing QA testing with guesswork",
              "Approving company payroll taxes alone"
            ],
            "correctIndex": 0,
            "explanation": "Analysts keep stakeholders and engineering aligned on one shared understanding."
          },
          {
            "id": "im1q5",
            "topic": "Modeling Value",
            "question": "Why do analysts draw visual models alongside short text notes?",
            "options": [
              "Visuals surface missing steps, handoffs, and contradictions far faster than long emails",
              "To make documents harder for managers to read",
              "To avoid talking to end users"
            ],
            "correctIndex": 0,
            "explanation": "Clear diagrams invite immediate feedback from non-technical reviewers."
          }
        ]
      }',
      null
    ),

    -- M02: IS Types & Components Quiz
    (
      2,
      'lab-isad-m02-is-types-components-quiz',
      'Information System Types & Components Drill',
      'quiz',
      'Classify TPS, MIS, DSS, ESS, and ERP systems accurately and verify the five interacting components behind every working system.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im2q1",
            "topic": "TPS",
            "question": "A supermarket checkout scanner recording every sale in real time is what kind of system?",
            "options": [
              "Transaction Processing System (TPS)",
              "Executive Support System (ESS)",
              "Decision Support System (DSS)"
            ],
            "correctIndex": 0,
            "explanation": "TPS systems capture high-volume, day-to-day operational transactions reliably."
          },
          {
            "id": "im2q2",
            "topic": "DSS",
            "question": "A logistics planner runs what-if fuel cost simulations to compare three warehouse locations. Which system fits?",
            "options": [
              "Decision Support System (DSS)",
              "TPS cash register",
              "Basic paper logbook"
            ],
            "correctIndex": 0,
            "explanation": "DSS tools help managers explore semi-structured decisions using interactive scenarios."
          },
          {
            "id": "im2q3",
            "topic": "ERP",
            "question": "Which system replaces disconnected Sales, HR, Inventory, and Finance spreadsheets with one integrated database?",
            "options": [
              "Enterprise Resource Planning (ERP)",
              "Single-user desktop calculator",
              "Static brochure website"
            ],
            "correctIndex": 0,
            "explanation": "ERP shares consistent master records across departments."
          },
          {
            "id": "im2q4",
            "topic": "Data vs Information",
            "question": "Which example represents processed INFORMATION rather than raw data?",
            "options": [
              "Branch East revenue rose 14% this quarter to $180,000",
              "14",
              "180000"
            ],
            "correctIndex": 0,
            "explanation": "Context and comparison turn raw numbers into actionable information."
          },
          {
            "id": "im2q5",
            "topic": "5 Components",
            "question": "A company installs new software and servers yet ignores documented procedures and staff training. Which components are missing?",
            "options": [
              "Procedures and People",
              "Hardware and Cables",
              "Monitors and Keyboards"
            ],
            "correctIndex": 0,
            "explanation": "All five parts—hardware, software, data, procedures, and people—must align."
          }
        ]
      }',
      null
    ),

    -- M03: SDLC & Stakeholders Quiz
    (
      3,
      'lab-isad-m03-sdlc-stakeholders-quiz',
      'SDLC Models & Stakeholder Deliverables Quiz',
      'quiz',
      'Match real project scenarios to Waterfall, Incremental, Spiral, or Agile lifecycles and check key phase deliverables.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im3q1",
            "topic": "Model Selection",
            "question": "Which SDLC model suits a regulated tax export whose exact legal rules are fixed upfront?",
            "options": [
              "Waterfall with formal phase sign-off gates",
              "Ad-hoc coding with zero documented specs",
              "Skipping testing until users complain"
            ],
            "correctIndex": 0,
            "explanation": "Stable, well-understood regulated specs fit structured linear gates cleanly."
          },
          {
            "id": "im3q2",
            "topic": "Agile",
            "question": "When do Agile iterative sprints shine brightest?",
            "options": [
              "When user requirements evolve rapidly and frequent live feedback reduces risk",
              "When no stakeholder is willing to review demos",
              "When zero changes are ever permitted"
            ],
            "correctIndex": 0,
            "explanation": "Short sprints validate real value early while adapting calmly to change."
          },
          {
            "id": "im3q3",
            "topic": "Spiral",
            "question": "What sets the Spiral model apart from plain Waterfall?",
            "options": [
              "Explicit risk assessment and prototyping inside every repeated loop",
              "Eliminating all budget reviews",
              "Forbidding prototypes completely"
            ],
            "correctIndex": 0,
            "explanation": "Spiral reduces major unknowns early by checking risks on every cycle."
          },
          {
            "id": "im3q4",
            "topic": "Stakeholders",
            "question": "Which stakeholder normally approves funding and breaks cross-department priority ties?",
            "options": [
              "Project Sponsor",
              "External visitor reading the FAQ",
              "Temporary office printer vendor"
            ],
            "correctIndex": 0,
            "explanation": "Sponsors hold budget authority and strategic accountability."
          },
          {
            "id": "im3q5",
            "topic": "Deliverables",
            "question": "What is the primary tangible deliverable produced at the end of the Analysis phase?",
            "options": [
              "Validated requirements specification (SRS) and core process/use-case models",
              "Retired server disposal receipt",
              "Marketing billboard banner"
            ],
            "correctIndex": 0,
            "explanation": "Analysis concludes with signed-off requirements and models ready for design."
          }
        ]
      }',
      null
    ),

    -- M04: Feasibility ROI / Payback Console (CLI Terminal + SHA-256 Flag)
    (
      4,
      'lab-isad-m04-feasibility-roi-challenge',
      'WBS & Economic Feasibility Payback Lab',
      'cli_terminal',
      'Inspect the route-planner project WBS costs, annual savings, and feasibility checklist to verify simple payback period in years, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "Project Feasibility Review Console",
        "prompt_prefix": "analyst@feasibility:~$",
        "privileged_prefix": "analyst@feasibility:#",
        "suggested_commands": [
          "help",
          "show wbs-costs",
          "show annual-benefits",
          "show feasibility-checks",
          "clear"
        ],
        "objectives": [
          { "id": "costs", "command_match": "show wbs-costs", "label": "Review WBS total upfront project cost" },
          { "id": "benefits", "command_match": "show annual-benefits", "label": "Inspect yearly recurring net benefit" },
          { "id": "checks", "command_match": "show feasibility-checks", "label": "Confirm technical, operational, and schedule readiness" }
        ],
        "command_responses": {
          "show wbs-costs": "WBS 1.1 Discovery & SRS       : $15,000\nWBS 1.2 Backend & Routing API : $55,000\nWBS 1.3 Driver Mobile UI      : $30,000\nWBS 1.4 QA, Training & Launch : $20,000\n----------------------------------------\nTotal Upfront Cost (Year 0)   : $120,000",
          "show annual-benefits": "Fuel savings per year         : $28,000\nOvertime reduction per year   : $17,000\nAnnual cloud/support cost     : -$5,000\n----------------------------------------\nNet Annual Benefit            : $40,000 / year (5-yr NPV at 10% = +$31,631)",
          "show feasibility-checks": "Technical   : PASS (team knows cloud API stack)\nOperational : PASS (dispatchers requested live tracking)\nSchedule    : PASS (24-week launch buffer available)\nLegal       : PASS (privacy review approved)"
        },
        "flag_instruction": "Feasibility confirmed! Compute simple payback = Total Upfront Cost / Net Annual Benefit, then submit: ORION{PAYBACK_<WHOLE_YEARS>_YEARS}."
      }',
      encode(digest(convert_to('ORION{PAYBACK_3_YEARS}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M05: CPM Critical Path & Slack Lab (CLI Terminal + SHA-256 Flag)
    (
      5,
      'lab-isad-m05-cpm-critical-path-lab',
      'CPM Network, Forward/Backward Pass & Slack Lab',
      'cli_terminal',
      'Run the CPM calculation checks on a 6-task project network to determine total duration and the zero-slack critical path letters, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "CPM Schedule Calculator Shell",
        "prompt_prefix": "analyst@cpm-lab:~$",
        "privileged_prefix": "analyst@cpm-lab:#",
        "suggested_commands": [
          "help",
          "show tasks",
          "show forward-pass",
          "show slack-table",
          "clear"
        ],
        "objectives": [
          { "id": "tasks", "command_match": "show tasks", "label": "Inspect AON task durations and predecessors" },
          { "id": "fwd", "command_match": "show forward-pass", "label": "Verify forward pass ES/EF merge calculation" },
          { "id": "slack", "command_match": "show slack-table", "label": "Identify tasks with zero Total Float (Slack)" }
        ],
        "command_responses": {
          "show tasks": "Task  Dur  Predecessors\nA     3d   -\nB     4d   A\nC     6d   A\nD     5d   B\nE     2d   C\nF     4d   D, E",
          "show forward-pass": "A: ES=0,  EF=3\nB: ES=3,  EF=7\nC: ES=3,  EF=9\nD: ES=7,  EF=12\nE: ES=9,  EF=11\nF: ES=max(12,11)=12, EF=16\nTotal Project Duration = 16 days",
          "show slack-table": "Task  ES  EF  LS  LF  Slack  Critical\nA     0   3   0   3   0      YES\nB     3   7   3   7   0      YES\nC     3   9   4   10  1      NO\nD     7   12  7   12  0      YES\nE     9   11  10  12  1      NO\nF     12  16  12  16  0      YES"
        },
        "flag_instruction": "CPM verified! Combine the total days and critical task letters (no dashes): ORION{CPM_<DAYS>_<LETTERS>}."
      }',
      encode(digest(convert_to('ORION{CPM_16_ABDF}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M06: PERT Expected Time & Variance Lab (CLI Terminal + SHA-256 Flag)
    (
      6,
      'lab-isad-m06-pert-expected-variance-lab',
      'PERT Three-Point Estimate & Variance Lab',
      'cli_terminal',
      'Analyze Optimistic, Most Likely, and Pessimistic estimates across three critical-path tasks to compute expected duration and project standard deviation, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "PERT Uncertainty Analyzer",
        "prompt_prefix": "analyst@pert-lab:~$",
        "privileged_prefix": "analyst@pert-lab:#",
        "suggested_commands": [
          "help",
          "show estimates",
          "show expected-times",
          "show variance-check",
          "clear"
        ],
        "objectives": [
          { "id": "est", "command_match": "show estimates", "label": "Inspect O, M, and P estimates for tasks X, Y, Z" },
          { "id": "te", "command_match": "show expected-times", "label": "Check te = (O + 4M + P) / 6 for every task" },
          { "id": "var", "command_match": "show variance-check", "label": "Sum variances along the critical path and take sqrt" }
        ],
        "command_responses": {
          "show estimates": "Task  O(wk)  M(wk)  P(wk)\nX     2      5      14\nY     4      7      16\nZ     3      6      9",
          "show expected-times": "X: (2 + 20 + 14) / 6 = 6 weeks\nY: (4 + 28 + 16) / 6 = 8 weeks\nZ: (3 + 24 + 9)  / 6 = 6 weeks\nTotal Expected Duration (X->Y->Z) = 20 weeks",
          "show variance-check": "X: SD=(14-2)/6 = 2 -> Var = 4\nY: SD=(16-4)/6 = 2 -> Var = 4\nZ: SD=(9-3)/6  = 1 -> Var = 1\nSum Critical Variance = 4 + 4 + 1 = 9\nProject SD = sqrt(9) = 3 weeks"
        },
        "flag_instruction": "PERT verified! Assemble the flag with total expected weeks and project SD: ORION{PERT_<EXPECTED_WEEKS>_SD<PROJECT_SD>}."
      }',
      encode(digest(convert_to('ORION{PERT_20_SD3}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M07: FR vs NFR Classification Quiz
    (
      7,
      'lab-isad-m07-fr-nfr-classification-quiz',
      'Functional vs. Non-Functional Requirements Drill',
      'quiz',
      'Classify six real requirements accurately and spot vague non-testable wording before specs reach engineering.',
      '{
        "passing_score": 80,
        "questions_count": 6,
        "questions": [
          {
            "id": "im7q1",
            "topic": "Functional",
            "question": "\"Learners can download a PDF invoice after paying an order.\" How is this classified?",
            "options": ["Functional requirement", "Non-functional (reliability)", "Hardware constraint"],
            "correctIndex": 0,
            "explanation": "Generating a PDF invoice describes a concrete action/feature the system performs."
          },
          {
            "id": "im7q2",
            "topic": "Performance NFR",
            "question": "\"95% of search queries return results in under 1.2 seconds.\" Which category is this?",
            "options": ["Non-functional (performance)", "Functional requirement", "Project WBS code"],
            "correctIndex": 0,
            "explanation": "Speed thresholds specify how well the search feature performs."
          },
          {
            "id": "im7q3",
            "topic": "Security NFR",
            "question": "\"All stored passwords use Argon2id hashing and admin logins require MFA.\"",
            "options": ["Non-functional (security)", "Functional user profile icon", "Economic ROI note"],
            "correctIndex": 0,
            "explanation": "Encryption, hashing, and MFA protect system quality and security posture."
          },
          {
            "id": "im7q4",
            "topic": "Usability NFR",
            "question": "\"A first-time user completes ticket booking in under 90 seconds with zero training.\"",
            "options": ["Non-functional (usability)", "Deployment topology diagram", "PERT variance check"],
            "correctIndex": 0,
            "explanation": "Measurable task-completion speed for new users defines usability quality."
          },
          {
            "id": "im7q5",
            "topic": "Reliability NFR",
            "question": "\"Service maintains 99.9% monthly uptime excluding scheduled Sunday maintenance.\"",
            "options": ["Non-functional (reliability / availability)", "Functional email button", "Use Case actor"],
            "correctIndex": 0,
            "explanation": "Uptime SLA percentages capture availability and reliability targets."
          },
          {
            "id": "im7q6",
            "topic": "Testability",
            "question": "Which statement is TOO vague to pass an SRS review?",
            "options": [
              "The app should feel very modern and super fast",
              "Pages render within 2 seconds on a 10 Mbps connection",
              "Export produces a UTF-8 CSV matching table column headers"
            ],
            "correctIndex": 0,
            "explanation": "Modern and super fast cannot be verified objectively with a pass/fail QA test."
          }
        ]
      }',
      null
    ),

    -- M08: Elicitation & SRS Defect Audit (CTF Log Triage)
    (
      8,
      'lab-isad-m08-elicitation-srs-triage',
      'SRS Quality & Untestable Requirement Audit',
      'ctf',
      'Review the SRS draft audit snapshot below to locate the critical untestable requirement defect, confirm the exact defect type and requirement ID, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "SRS Draft Inspection Snapshot",
        "alerts": [
          { "host": "REQ-01", "service": "VALID", "status": "PASS", "metric": "Pass/Fail Clear", "tone": "verified", "note": "Email reset link expires after 30 minutes and works once." },
          { "host": "REQ-02", "service": "VALID", "status": "PASS", "metric": "Pass/Fail Clear", "tone": "verified", "note": "Search returns up to 50 rows in under 1.5s at p95." },
          { "host": "REQ-04", "service": "UNTESTABLE", "status": "CRITICAL", "metric": "Vague Adjectives", "tone": "amber", "note": "Send reminders nicely and waive fees whenever reasonable." },
          { "host": "REQ-05", "service": "VALID", "status": "PASS", "metric": "Pass/Fail Clear", "tone": "verified", "note": "Only Head Librarian role can waive fees up to $25 with logged reason." }
        ],
        "diagnosis": {
          "service_options": ["VALID", "UNTESTABLE", "DUPLICATE", "OBSOLETE"],
          "host_options": ["REQ-01", "REQ-02", "REQ-04", "REQ-05"],
          "expected_service": "UNTESTABLE",
          "expected_host": "REQ-04",
          "success_message": "Defect confirmed! Assemble the uppercase flag removing the dash from the requirement ID: ORION{<ID_NO_DASH>_<DEFECT>}.",
          "failure_message": "Check the CRITICAL row containing vague words like nicely and whenever reasonable."
        },
        "hints": [
          "Look for the requirement row marked CRITICAL.",
          "Words like nicely and reasonable make QA verification impossible.",
          "Format uppercase without hyphen in the ID: ORION{<REQID>_<DEFECT>}."
        ]
      }',
      encode(digest(convert_to('ORION{REQ04_UNTESTABLE}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M09: Use Case Modeling Quiz
    (
      9,
      'lab-isad-m09-use-case-modeling-quiz',
      'Use Case Actors, Include & Extend Quiz',
      'quiz',
      'Check your mastery of system boundaries, primary vs. supporting actors, <<include>> vs. <<extend>> arrows, and Use Case narratives.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im9q1",
            "topic": "Include",
            "question": "Every single Place Order flow MUST verify login first. Which UML link and arrow direction apply?",
            "options": [
              "<<include>> pointing from Place Order to Verify Login",
              "<<extend>> pointing from Place Order to Verify Login",
              "<<include>> pointing from Verify Login to Place Order"
            ],
            "correctIndex": 0,
            "explanation": "Mandatory reused steps use <<include>> pointing from the base oval toward the included helper."
          },
          {
            "id": "im9q2",
            "topic": "Extend",
            "question": "Applying a gift card during Checkout is strictly optional. Which link and arrow direction apply?",
            "options": [
              "<<extend>> pointing from Apply Gift Card to Checkout",
              "<<extend>> pointing from Checkout to Apply Gift Card",
              "<<include>> pointing from Checkout to Apply Gift Card"
            ],
            "correctIndex": 0,
            "explanation": "Optional behavior uses <<extend>> with the dashed arrow pointing from the extension back to the base."
          },
          {
            "id": "im9q3",
            "topic": "System Boundary",
            "question": "Where should a third-party Payment Gateway appear on a Use Case Diagram?",
            "options": [
              "Outside the rectangular system boundary on the right side",
              "Inside the system boundary as a database column",
              "Hidden completely from the diagram"
            ],
            "correctIndex": 0,
            "explanation": "External supporting systems sit outside the system boundary as secondary actors."
          },
          {
            "id": "im9q4",
            "topic": "Generalization",
            "question": "Senior Manager inherits every permission of Staff Member plus Approve Budget. What link shows that?",
            "options": [
              "Generalization arrow (hollow triangle) pointing from Senior Manager to Staff Member",
              "Dashed <<extend>> arrow between two stick figures",
              "Filled composition diamond"
            ],
            "correctIndex": 0,
            "explanation": "Actor generalization points from the specialized child role toward the general parent role."
          },
          {
            "id": "im9q5",
            "topic": "Narrative",
            "question": "What does a Use Case Narrative add that the oval diagram alone cannot show?",
            "options": [
              "Preconditions, numbered main steps, exception paths, and postconditions",
              "Hardware server rack heights",
              "PERT standard deviations"
            ],
            "correctIndex": 0,
            "explanation": "Narratives capture exact actor-system steps and error handling cleanly."
          }
        ]
      }',
      null
    ),

    -- M10: Activity Diagram Core & Swimlanes Quiz
    (
      10,
      'lab-isad-m10-activity-diagram-core-quiz',
      'Activity Diagrams & Swimlanes Drill',
      'quiz',
      'Test your accuracy with initial/final nodes, guarded decision diamonds, merge nodes, and multi-team swimlanes.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im10q1",
            "topic": "Swimlanes",
            "question": "What question do swimlanes (partitions) answer instantly on an Activity Diagram?",
            "options": [
              "Which person, team, or system owns each action and where handoffs happen",
              "Which SQL index is fastest",
              "What the 5-year NPV equals"
            ],
            "correctIndex": 0,
            "explanation": "Swimlanes clarify accountability across departments and reveal excessive handoffs."
          },
          {
            "id": "im10q2",
            "topic": "Guards",
            "question": "Which pair of guards leaving one decision diamond is clean and mutually exclusive?",
            "options": [
              "[amount <= $200] and [amount > $200]",
              "[amount <= $200] and [amount >= $200]",
              "[fast] and [maybe]"
            ],
            "correctIndex": 0,
            "explanation": "Guards must never overlap at a boundary value like $200 and must cover all cases."
          },
          {
            "id": "im10q3",
            "topic": "Merge Node",
            "question": "Which symbol cleanly rejoins two mutually exclusive OR paths coming from a Decision diamond?",
            "options": ["Merge diamond", "Fork bar", "Initial filled circle"],
            "correctIndex": 0,
            "explanation": "Merge diamonds pass whichever single branch arrives without waiting for the other branch."
          },
          {
            "id": "im10q4",
            "topic": "Initial Node",
            "question": "Which UML symbol marks where execution of an Activity Diagram begins?",
            "options": [
              "Solid filled black circle",
              "Bullseye (circle surrounding dot)",
              "Hollow diamond"
            ],
            "correctIndex": 0,
            "explanation": "A solid dot starts the flow; a bullseye marks Activity Final completion."
          },
          {
            "id": "im10q5",
            "topic": "Action Naming",
            "question": "Which label style follows best practice inside an Activity Diagram action box?",
            "options": [
              "Clear verb-noun phrase such as Verify Payment",
              "Single vague noun such as Money",
              "A 60-word pasted email paragraph"
            ],
            "correctIndex": 0,
            "explanation": "Short verb-noun labels keep workflows crisp and scannable."
          }
        ]
      }',
      null
    ),

    -- M11: Advanced Activity Concurrency Audit (CTF Log Triage)
    (
      11,
      'lab-isad-m11-activity-concurrency-audit',
      'Activity Concurrency & Deadlock Audit Challenge',
      'ctf',
      'Inspect the workflow validator output below to spot the exact synchronization node causing a deadlock after an exclusive Decision diamond, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Workflow Model Validator Report",
        "alerts": [
          { "host": "NODE-F1", "service": "HEALTHY", "status": "PASS", "metric": "Fork/Join Match", "tone": "verified", "note": "Splits Pack Box and Generate Invoice concurrently into NODE-J1." },
          { "host": "NODE-J1", "service": "HEALTHY", "status": "PASS", "metric": "AND Sync OK", "tone": "verified", "note": "Waits properly for both concurrent branches from NODE-F1." },
          { "host": "NODE-J2", "service": "DEADLOCK", "status": "CRITICAL", "metric": "Join After Decision", "tone": "amber", "note": "Joins mutually exclusive [approved] and [rejected] OR branches with a Join bar!" },
          { "host": "NODE-FF1", "service": "HEALTHY", "status": "PASS", "metric": "Flow Final OK", "tone": "verified", "note": "Stops 48h SLA timer thread cleanly without ending shipping." }
        ],
        "diagnosis": {
          "service_options": ["HEALTHY", "DEADLOCK", "ORPHAN", "UNLABELED"],
          "host_options": ["NODE-F1", "NODE-J1", "NODE-J2", "NODE-FF1"],
          "expected_service": "DEADLOCK",
          "expected_host": "NODE-J2",
          "success_message": "Deadlock pinpointed! Replace NODE-J2 with a Merge diamond. Remove the hyphen from node ID for the flag: ORION{<NODE_NO_DASH>_<ISSUE>}.",
          "failure_message": "Look for the CRITICAL node combining mutually exclusive OR branches using a Join bar."
        },
        "hints": [
          "Decision diamonds create mutually exclusive OR paths—only ONE arrives.",
          "Inspect NODE-J2 in the validator report.",
          "Submit uppercase with no hyphen in the node ID: ORION{<NODEID>_<ISSUE>}."
        ]
      }',
      encode(digest(convert_to('ORION{NODEJ2_DEADLOCK}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M12: Class 1 End-to-End Synthesis Challenge (CLI Terminal + SHA-256 Flag)
    (
      12,
      'lab-isad-m12-class1-synthesis-challenge',
      'Class 1 Synthesis: CityCare Portal Audit Lab',
      'cli_terminal',
      'Audit the full CityCare Clinic Class 1 analysis packet—checking economic feasibility, CPM schedule length, SRS quality, and Use Case links—then submit the flag.',
      '{
        "device": "linux",
        "console_name": "CityCare Case Synthesis Auditor",
        "prompt_prefix": "analyst@citycare:~$",
        "privileged_prefix": "analyst@citycare:#",
        "suggested_commands": [
          "help",
          "show brief",
          "show schedule-cpm",
          "show srs-check",
          "show uml-check",
          "clear"
        ],
        "objectives": [
          { "id": "brief", "command_match": "show brief", "label": "Confirm CityCare payback period" },
          { "id": "cpm", "command_match": "show schedule-cpm", "label": "Verify total CPM critical path duration" },
          { "id": "srs", "command_match": "show srs-check", "label": "Check SRS FR/NFR traceability" },
          { "id": "uml", "command_match": "show uml-check", "label": "Verify Use Case and Activity concurrency hygiene" }
        ],
        "command_responses": {
          "show brief": "CityCare Lab Results Portal\nUpfront Cost: $90,000 | Net Savings: $30,000/yr | Simple Payback: 3.0 years (PASS)",
          "show schedule-cpm": "Path A(3d) -> B(7d) -> D(4d) -> E(4d) = 18 days [CRITICAL PATH]\nPath A(3d) -> C(5d) -> E(4d) = 12 days [Slack on C = 6 days]",
          "show srs-check": "FR-01: Signed PDF access after MFA (Trace -> UC-01, PASS)\nNFR-01: PDF download < 2s p95 over TLS 1.3 (Testable, PASS)",
          "show uml-check": "Use Case: View Lab Results --<<include>>--> Verify MFA Login (PASS)\nActivity: Email Alert + Audit Log forked cleanly and rejoined at Join J1 (PASS)"
        },
        "flag_instruction": "Synthesis audit passed! Assemble the flag with the critical path duration in days: ORION{CASE1_<DAYS>_DAYS}."
      }',
      encode(digest(convert_to('ORION{CASE1_18_DAYS}', 'UTF8'), 'sha256'), 'hex')
    )
) as v(module_number, slug, title, lab_type, instructions_markdown, config, flag_sha256)
  on v.module_number = m.module_number
where c.slug = 'complete-isad-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  lab_type = excluded.lab_type,
  instructions_markdown = excluded.instructions_markdown,
  config = excluded.config,
  flag_sha256 = excluded.flag_sha256;

commit;
