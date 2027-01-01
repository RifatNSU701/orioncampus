-- OrionCampus Systems Analysis & Design Roadmap & Exams Migration
-- Idempotent migration: safe to re-run (uses ON CONFLICT ... DO UPDATE).
-- Seeds:
--   Sector: "Systems Analysis & Design" (slug: systems-analysis-design, active)
--   Flagship Course: "Complete Information System Analysis & Design: Zero to Advanced" (slug: complete-isad-mastery)
--   2 Classes (year_number 1 and 2), 8 Phases, 25 Modules (M01 to M25), 25 structured starter lessons
--   3 locked exams in public.exams (Class 1 Final, Class 2 Final, Course Final)

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Ensure year_number column exists (defensive for clean installs)
-- ---------------------------------------------------------------------------

alter table public.modules
  add column if not exists year_number int not null default 1;

-- ---------------------------------------------------------------------------
-- 2. Activate Systems Analysis & Design Sector & Seed Flagship Course
-- ---------------------------------------------------------------------------

insert into public.sectors (slug, title, subtitle, status, display_order)
values (
  'systems-analysis-design',
  'Systems Analysis & Design',
  'Plan, analyze, model, and manage reliable information systems from stakeholder discovery and CPM/PERT scheduling through UML design, DFD balancing, EVM tracking, and risk governance.',
  'active',
  3
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

insert into public.courses (sector_id, slug, title, description, level_range, is_published)
select
  s.id,
  'complete-isad-mastery',
  'Complete Information System Analysis & Design: Zero to Advanced',
  'A structured 2-Class, 8-Phase, 25-Module roadmap teaching how analysts turn messy business needs into clear, buildable software blueprints—covering SDLC, feasibility, CPM and PERT scheduling, requirements engineering, UML modeling, Data Flow Diagrams, Earned Value Management, and project risk.',
  'Zero to Advanced',
  true
from public.sectors s
where s.slug = 'systems-analysis-design'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  description = excluded.description,
  level_range = excluded.level_range,
  is_published = excluded.is_published;

-- ---------------------------------------------------------------------------
-- 3. Seed All 2 Classes, 8 Phases, and 25 Modules (M01 to M25)
-- ---------------------------------------------------------------------------

insert into public.modules (
  course_id,
  year_number,
  phase_title,
  module_number,
  title,
  summary,
  estimated_minutes
)
select
  c.id,
  v.year_number,
  v.phase_title,
  v.module_number,
  v.title,
  v.summary,
  v.estimated_minutes
from public.courses c
cross join (
  values
    -- =======================================================================
    -- CLASS 1: Foundations, Scheduling, Requirements & Process Modeling (M01-M12)
    -- =======================================================================
    -- Phase 1: Foundations & SDLC
    (1, 'Phase 1: Foundations & SDLC', 1, 'Introduction to Systems Analysis & Design', 'Understand what systems analysts actually do, why projects fail when analysis is skipped, and how clear design saves cost and rework.', 40),
    (1, 'Phase 1: Foundations & SDLC', 2, 'Information Systems: Types, Components & Organizational Roles', 'Explore how people, processes, data, hardware, and software cooperate across TPS, MIS, DSS, and executive decision systems.', 45),
    (1, 'Phase 1: Foundations & SDLC', 3, 'Systems Development Life Cycle (SDLC), Stakeholders & Deliverables', 'Compare predictive Waterfall, iterative, and Agile lifecycles, identify key stakeholders, and track tangible deliverables at every phase.', 45),

    -- Phase 2: Project Management, CPM & PERT
    (1, 'Phase 2: Project Management, CPM & PERT', 4, 'IS Project Management, Work Breakdown Structure (WBS) & Feasibility Analysis', 'Break complex projects into manageable WBS tasks and evaluate technical, economic, operational, schedule, and legal feasibility.', 50),
    (1, 'Phase 2: Project Management, CPM & PERT', 5, 'Critical Path Method (CPM): Network Diagrams, Forward/Backward Pass & Slack', 'Draw dependency networks, calculate early and late start/finish dates, compute float, and pinpoint the tasks with zero room to slip.', 60),
    (1, 'Phase 2: Project Management, CPM & PERT', 6, 'PERT Scheduling: Expected Time, Variance, Uncertainty & CPM vs. PERT', 'Handle uncertain durations using three-point estimates (O, M, P), expected time, variance, standard deviation, and probability checks.', 55),

    -- Phase 3: Requirements Engineering
    (1, 'Phase 3: Requirements Engineering', 7, 'Requirements Determination: Functional vs. Non-Functional Requirements', 'Separate what a system must do from how well it must perform—covering speed, security, reliability, usability, and compliance constraints.', 45),
    (1, 'Phase 3: Requirements Engineering', 8, 'Requirements Elicitation, Analysis & Specification (SRS)', 'Gather honest needs through interviews, surveys, workshops, and observation, then write testable, unambiguous Software Requirements Specifications.', 50),

    -- Phase 4: Business Process Modeling & Class 1 Synthesis
    (1, 'Phase 4: Business Process Modeling & Class 1 Synthesis', 9, 'Use Case Modeling: Actors, System Boundaries, Include & Extend', 'Capture user goals visually with crisp system boundaries, primary and secondary actors, mandatory include links, and optional extend paths.', 50),
    (1, 'Phase 4: Business Process Modeling & Class 1 Synthesis', 10, 'Activity Diagrams: Core Notation, Decisions & Swimlanes', 'Map step-by-step business workflows with start/end nodes, actions, guarded decision diamonds, and swimlanes that assign team ownership.', 50),
    (1, 'Phase 4: Business Process Modeling & Class 1 Synthesis', 11, 'Advanced Activity Diagrams: Forks, Joins, Signals & Complex Workflows', 'Model parallel tasks, synchronization bars, send/receive event signals, exception flows, and cross-department handoffs cleanly.', 55),
    (1, 'Phase 4: Business Process Modeling & Class 1 Synthesis', 12, 'Class 1 Synthesis: End-to-End Requirements & Process Case Review', 'Unite stakeholder discovery, WBS, CPM/PERT scheduling, SRS writing, Use Cases, and Activity Diagrams on one complete business scenario.', 60),

    -- =======================================================================
    -- CLASS 2: UML Design, Architecture, Data Flow, EVM & Risk (M13-M25)
    -- =======================================================================
    -- Phase 5: Behavioral & Structural UML Design
    (2, 'Phase 5: Behavioral & Structural UML Design', 13, 'State Machine Diagrams: States, Transitions, Guards & Lifecycle Modeling', 'Track how one critical entity—such as an order, ticket, or payment—moves safely between allowed states via events, guards, and actions.', 50),
    (2, 'Phase 5: Behavioral & Structural UML Design', 14, 'Class Diagrams: Attributes, Methods & Core Relationships', 'Design system data structures and behavior with visibility symbols, attributes, operations, associations, and exact multiplicity rules.', 55),
    (2, 'Phase 5: Behavioral & Structural UML Design', 15, 'Advanced Class Diagrams: Aggregation, Composition, Inheritance & Design Quality', 'Distinguish weak shared ownership from strict lifecycle ownership, apply clean inheritance, and avoid tangled coupling across classes.', 60),

    -- Phase 6: Interaction Modeling
    (2, 'Phase 6: Interaction Modeling', 16, 'Sequence Diagrams: Lifelines, Messages & Object Interactions', 'Trace exact time-ordered conversations among actors, screens, services, and databases using lifelines, activation bars, and reply messages.', 50),
    (2, 'Phase 6: Interaction Modeling', 17, 'Advanced Sequence Diagrams: Alt/Opt/Loop Fragments & Cross-Diagram Consistency', 'Model conditional branches, optional steps, and repeating loops, and verify every message matches a real method on your Class Diagram.', 55),

    -- Phase 7: System Architecture & Data Flow Modeling
    (2, 'Phase 7: System Architecture & Data Flow Modeling', 18, 'Component Diagrams: Logical Architecture & Modular Interfaces', 'Organize software into replaceable modules connected through clear provided and required interfaces so teams can build and test in parallel.', 50),
    (2, 'Phase 7: System Architecture & Data Flow Modeling', 19, 'Deployment Diagrams: Physical Nodes, Artifacts & Runtime Topology', 'Show exactly where compiled services, web servers, databases, and queues run across cloud or on-premise nodes and network protocols.', 50),
    (2, 'Phase 7: System Architecture & Data Flow Modeling', 20, 'Data Flow Diagrams (DFD): Context Diagrams, Level-1 Modeling & Balancing Rules', 'Trace how data enters, transforms, stores, and exits a system while following strict DFD syntax and parent-child balancing checks.', 60),

    -- Phase 8: Project Monitoring, Risk, Ethics & Capstone
    (2, 'Phase 8: Project Monitoring, Risk, Ethics & Capstone', 21, 'Project Monitoring & Earned Value Management (EVM) Fundamentals', 'Connect scope, schedule, and budget into one objective baseline using Planned Value (PV), Earned Value (EV), and Actual Cost (AC).', 55),
    (2, 'Phase 8: Project Monitoring, Risk, Ethics & Capstone', 22, 'EVM Interpretation: Schedule Variance, Cost Performance & Forecasting', 'Interpret SV, CV, SPI, CPI, and Estimate at Completion (EAC) quickly to diagnose late or over-budget projects before money runs out.', 60),
    (2, 'Phase 8: Project Monitoring, Risk, Ethics & Capstone', 23, 'Risk in Information Systems Projects: Types, Sources & Impact Analysis', 'Identify technical, schedule, budget, scope, vendor, and adoption risks early and rank them honestly using probability and impact scoring.', 50),
    (2, 'Phase 8: Project Monitoring, Risk, Ethics & Capstone', 24, 'Risk Handling, Mitigation Strategies, Analyst Responsibility & Ethics', 'Choose avoid, mitigate, transfer, or accept responses, maintain risk registers, and practice honest reporting, privacy care, and professional ethics.', 50),
    (2, 'Phase 8: Project Monitoring, Risk, Ethics & Capstone', 25, 'End-to-End Systems Analysis & Design Master Capstone', 'Deliver one cohesive system blueprint combining feasibility, schedule, SRS, UML suite, balanced DFDs, EVM health checks, and risk governance.', 75)
) as v(year_number, phase_title, module_number, title, summary, estimated_minutes)
where c.slug = 'complete-isad-mastery'
on conflict (course_id, module_number) do update set
  year_number = excluded.year_number,
  phase_title = excluded.phase_title,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 4. Seed 25 Structured Starter Lessons (Plain-English Editorial Template)
-- ---------------------------------------------------------------------------

with lesson_seed (module_number, slug, analogy, class_milestone, focus_points) as (
  values
    (1, 'isad-m01-intro-systems-analysis-design', 'Building software without analysis is like pouring concrete for a house before checking how many rooms the family needs or where the plumbing connects.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Explain the difference between systems analysis (what is needed) and systems design (how it will work).","Identify common causes of failed software projects such as vague scope and missing stakeholder sign-off.","List the core problem-solving skills modern analysts bring to engineering teams.","Connect early modeling clarity directly to lower rework cost later in delivery."]'),
    (2, 'isad-m02-information-systems-types-components', 'A busy hospital relies on check-in counters (TPS), weekly bed summaries (MIS), staffing simulations (DSS), and board-level capacity dashboards (ESS) sharing clean data.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Name the five components of an information system: hardware, software, data, procedures, and people.","Compare TPS, MIS, DSS, and Executive Support Systems by audience and decision type.","Explain how data transforms into useful information inside organizations.","Spot when a workflow problem is really a people or process issue rather than a software bug."]'),
    (3, 'isad-m03-sdlc-stakeholders-deliverables', 'A bridge engineer finishes soil tests and blueprints before ordering steel; SDLC phases give software teams clear review gates before spending big budgets.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Walk through planning, analysis, design, implementation, and maintenance in order.","Compare Waterfall, iterative, and Agile delivery by risk, clarity, and feedback speed.","Map primary stakeholders, sponsors, end users, and operations teams cleanly.","Identify the exact deliverable produced at the exit of each SDLC phase."]'),
    (4, 'isad-m04-project-management-wbs-feasibility', 'You would never quote a kitchen remodel as one mystery line item; a WBS breaks the job into cabinets, wiring, tiling, and inspection so nothing hides.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Decompose a software deliverable into a clean, mutually exclusive Work Breakdown Structure.","Evaluate technical, economic, operational, schedule, and legal feasibility.","Calculate simple payback period and cost-benefit comparisons for proposals.","Flag hidden assumptions that could stall a project before coding starts."]'),
    (5, 'isad-m05-cpm-network-diagrams-slack', 'Cooking dinner works the same way: boiling water and roasting vegetables run side by side, while the longest uninterrupted chain decides when dinner hits the table.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Build Activity-on-Node (AON) precedence diagrams without dangling links.","Run the forward pass accurately to find ES, EF, and total project duration.","Run the backward pass accurately to find LS, LF, and Total Float (Slack).","Identify the critical path as the sequence of tasks with zero slack."]'),
    (6, 'isad-m06-pert-expected-time-variance', 'A familiar commute takes 30 minutes most days, 25 on a clear holiday, and 60 in heavy rain; PERT blends all three instead of guessing one fragile number.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Compute PERT expected duration using (O + 4M + P) / 6.","Compute task variance ((P - O) / 6)^2 and sum variances along the critical path only.","Take the square root of total critical-path variance to get project standard deviation.","Explain when to pick deterministic CPM versus probabilistic PERT."]'),
    (7, 'isad-m07-functional-vs-non-functional-requirements', 'For a passenger car, "seats four adults and brakes on wet roads" describes what it does (functional); "reaches highway speed in 9 seconds safely" describes how well (non-functional).', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Classify requirements cleanly into functional behaviors and non-functional quality attributes.","Rewrite vague words like fast or user-friendly into measurable targets.","Cover performance, availability, security, usability, scalability, and compliance.","Explain why missed non-functional rules cause costly late-stage redesigns."]'),
    (8, 'isad-m08-requirements-elicitation-srs', 'A tailor measures twice and writes down exact inches before cutting expensive cloth; elicitation and SRS documents stop expensive misunderstandings before coding.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Compare interviews, questionnaires, workshops, document review, and observation.","Spot conflicting stakeholder wishes and resolve them neutrally with evidence.","Structure a clean, testable Software Requirements Specification (SRS).","Check every requirement for clarity, completeness, priority, and traceability."]'),
    (9, 'isad-m09-use-case-modeling', 'A restaurant menu shows every goal a diner can achieve (Order Meal, Pay Bill) inside the dining boundary, separate from kitchen-internal recipes.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Place primary actors on the left, supporting systems on the right, and goals inside the boundary.","Use <<include>> strictly for shared mandatory sub-steps.","Use <<extend>> strictly for optional or conditional behavior with clear direction arrows.","Avoid turning use case diagrams into messy step-by-step flowcharts."]'),
    (10, 'isad-m10-activity-diagrams-core-swimlanes', 'Swimlanes work like a relay race lane map—everyone immediately sees who holds the baton at each handoff between Customer, Billing, and Shipping.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Draw initial, action, decision, merge, and final nodes accurately.","Label every outgoing decision guard mutually exclusively in brackets.","Assign clear accountability to departments or services using swimlanes.","Keep happy-path flows readable before adding edge cases."]'),
    (11, 'isad-m11-advanced-activity-diagrams-forks-joins', 'When a café takes an espresso order, grinding beans and warming the cup start together (fork), and serving waits until both finish (join).', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Distinguish decision/merge (OR branches) from fork/join (parallel AND paths).","Model external triggers cleanly using send and accept signal symbols.","Show timeout, cancellation, and exception flows without cluttering the diagram.","Decompose huge workflows into reusable sub-activity call actions."]'),
    (12, 'isad-m12-class-1-synthesis-case-review', 'Before building a storefront, an architect cross-checks the budget, floor plan, permits, and schedule on one table to confirm every sheet tells the same story.', 'Class 1 — Foundations, Scheduling, Requirements & Process Modeling', '["Trace a business goal seamlessly from stakeholder need to SRS, Use Case, and Activity Diagram.","Verify scheduling dates using WBS, CPM slack, and PERT risk buffers.","Spot contradictions between written requirements and visual workflow models.","Present a crisp Class 1 review packet ready for architecture design."]'),
    (13, 'isad-m13-state-machine-diagrams', 'A traffic light cannot jump directly from Green to nothing without a rule; a State Machine documents every legal status and the exact event that triggers each move.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Model lifecycle states, transitions, trigger events, guard conditions, and actions.","Check for dead-end states that accidentally trap records forever.","Use entry, do, and exit behaviors cleanly inside stateful objects.","Know when a State Machine beats an Activity Diagram (one object lifecycle vs. multi-actor process)."]'),
    (14, 'isad-m14-class-diagrams-core', 'A library catalog card blueprint specifies what every book records (title, ISBN) and what actions apply (borrow, return), while relationships count how many copies match.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Format classes with name, typed attributes, methods, and visibility (+, -, #).","Draw associations with exact multiplicity bounds such as 1, 0..1, 1..*, and 0..*.","Identify association classes when a link itself carries data like enrollment date or grade.","Derive clean candidate classes straight from SRS nouns and verbs."]'),
    (15, 'isad-m15-advanced-class-diagrams-quality', 'A playlist references songs that keep existing if the playlist is deleted (aggregation), while deleting a house blueprint removes its floor rooms together (composition).', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Distinguish association, aggregation (hollow diamond), and composition (filled diamond).","Apply inheritance (generalization) strictly when an is-a relationship holds true.","Improve design quality with high cohesion, low coupling, and clean interfaces.","Avoid god classes that take on unrelated responsibilities."]'),
    (16, 'isad-m16-sequence-diagrams-core', 'A movie script reads top to bottom line by line showing who speaks first, who answers, and when each character waits—just like a Sequence Diagram.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Order lifelines cleanly from actor to boundary, controller, service, and store.","Distinguish synchronous calls, asynchronous messages, and dashed return arrows.","Use activation bars to visualize processing duration accurately.","Trace a single use case scenario step by step from request to response."]'),
    (17, 'isad-m17-advanced-sequence-diagrams-consistency', 'Checking a sequence script against the cast list guarantees nobody asks an actor to perform a line that does not exist in their role.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Model conditional logic with alt, optional behavior with opt, and repetition with loop frames.","Nest combined fragments sparingly so diagrams stay easy to read.","Verify every message name aligns with a real operation on your Class Diagram.","Confirm state transitions match the lifecycle modeled in your State Machine."]'),
    (18, 'isad-m18-component-diagrams', 'Stereo speakers plug into an amplifier through standardized audio jacks; Component Diagrams let teams swap one software module cleanly without rewiring the rest.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Group related classes into cohesive components with clear boundaries.","Draw provided (lollipop) and required (socket) interfaces accurately.","Visualize dependency direction to prevent fragile circular links.","Map high-level software layers such as UI, API, Domain, and Persistence."]'),
    (19, 'isad-m19-deployment-diagrams', 'A floor plan showing which desk holds each computer and which wall outlets link them mirrors a Deployment Diagram mapping code artifacts to live runtime servers.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Model physical or cloud nodes, execution environments, and deployed artifacts.","Label communication paths with real protocols such as HTTPS, gRPC, or PostgreSQL.","Separate public web zones from isolated private database subnets.","Tie runtime topology decisions back to availability and security requirements."]'),
    (20, 'isad-m20-dfd-context-level1-balancing', 'Think of a DFD like water pipes on a blueprint: water entering a building at the main meter (Context Diagram) must equal the exact total entering the rooms inside (Level-1).', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Draw clean Context (Level-0) and exploded Level-1 Data Flow Diagrams.","Obey core rules: no direct Entity-to-Entity, Store-to-Store, or Entity-to-Store flows.","Verify every process has at least one input and one output (prevent black holes and miracles).","Balance all boundary inputs and outputs strictly between parent and child diagrams."]'),
    (21, 'isad-m21-evm-fundamentals', 'Checking only your bank receipt tells you what you spent, not how much of the house is actually built; EVM compares actual spend straight against completed work.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Define Budget at Completion (BAC), Planned Value (PV), Earned Value (EV), and Actual Cost (AC).","Calculate EV accurately as percent of work actually completed multiplied by BAC.","Explain why percent of budget spent is never equal to percent of work done.","Set objective task milestones so earned value stays honest."]'),
    (22, 'isad-m22-evm-interpretation-forecasting', 'A car dashboard reading both speed and fuel range tells you whether you will arrive late or run dry; SPI tracks schedule speed while CPI tracks budget efficiency.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Compute SV = EV - PV, CV = EV - AC, SPI = EV / PV, and CPI = EV / AC cleanly.","Interpret negative variances and indices below 1.0 immediately as late or over budget.","Forecast final project cost using EAC = BAC / CPI and Estimate to Complete (ETC).","Recommend realistic recovery steps instead of hiding bad numbers."]'),
    (23, 'isad-m23-is-project-risk-analysis', 'Sailors check wind forecasts and reef maps before leaving harbor—ranking each hazard by how likely it is and how hard it would hit the hull.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Classify technical, schedule, cost, operational, vendor, and security risks.","Distinguish an uncertain future risk from an already active issue.","Score risks consistently using probability times impact exposure.","Spot early warning triggers before a small snag turns into a crisis."]'),
    (24, 'isad-m24-risk-handling-ethics', 'Smart builders install smoke alarms (mitigate), buy insurance (transfer), skip unsafe wiring (avoid), and sign off openly on minor wear (accept)—never hiding defects.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Select avoid, mitigate, transfer, or accept strategies with clear named owners.","Maintain a living Risk Register reviewing exposure and residual risk regularly.","Explain an analyst''s duty around privacy, honest status reporting, and conflict of interest.","Communicate bad schedule or risk news early with concrete options."]'),
    (25, 'isad-m25-isad-master-capstone', 'A finished architect''s dossier holds permits, schedules, floor plans, wiring sheets, budget forecasts, and safety checklists that all agree down to the last millimeter.', 'Class 2 — UML Design, Architecture, Data Flow, EVM & Risk', '["Assemble one cohesive end-to-end blueprint across feasibility, CPM/PERT, and SRS.","Cross-verify consistency across Use Case, Activity, State, Class, Sequence, Component, Deployment, and DFD models.","Audit project health mid-flight using real EVM formulas and recovery recommendations.","Deliver a professional risk register and executive-ready design briefing."]')
)
insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select
  m.id,
  ls.slug,
  m.title,
  format(
    E'## Plain-English Overview\n\n%s\n\nThis module belongs to **%s** (**%s**), written in everyday English so you build practical intuition before working through detailed problems, diagrams, and case labs.\n\n> **Simple Analogy:** %s\n\n## What You Will Master in This Module\n\n- Understand **%s** clearly without intimidating jargon.\n- Apply structured analysis and modeling habits used by real product, business, and systems analysts.\n- Spot common beginner mistakes and verify cross-diagram consistency early.\n- Prepare for hands-on modeling labs, calculation drills, and technical interviews.\n\n## Curriculum Roadmap Status\n\nThis structured starter lesson defines the learning goals and mental model for **Module %s** of **Complete Information System Analysis & Design: Zero to Advanced**. Full textbook lessons, worked CPM/PERT/EVM walkthroughs, UML/DFD examples, and interactive practice labs for Class %s expand directly on this module slot.\n\n> **Interview Tip:** When explaining **%s**, give a one-sentence plain definition, show one real business mistake that happens when it is skipped, and walk through one concrete artifact or formula you use to get it right.',
    m.summary,
    m.phase_title,
    ls.class_milestone,
    ls.analogy,
    m.title,
    lpad(m.module_number::text, 2, '0'),
    m.year_number::text,
    m.title
  ),
  ls.focus_points::jsonb,
  1
from public.modules m
join public.courses c on c.id = m.course_id
join lesson_seed ls on ls.module_number = m.module_number
where c.slug = 'complete-isad-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  content_markdown = excluded.content_markdown,
  key_takeaways = excluded.key_takeaways,
  order_index = excluded.order_index;

-- ---------------------------------------------------------------------------
-- 5. Seed 3 Locked Exams Under the Universal 80% Mastery Engine
-- ---------------------------------------------------------------------------

insert into public.exams (
  course_id,
  slug,
  title,
  exam_type,
  class_number,
  sequence_order,
  min_module_completion_pct,
  pass_score_pct,
  question_count,
  time_limit_minutes,
  unlocks_certificate
)
select
  c.id,
  v.slug,
  v.title,
  v.exam_type,
  v.class_number,
  v.sequence_order,
  v.min_module_completion_pct,
  v.pass_score_pct,
  v.question_count,
  v.time_limit_minutes,
  v.unlocks_certificate
from public.courses c
cross join (
  values
    ('isad-class-1-final', 'Class 1 Final Exam: Analysis, Scheduling & Process Modeling', 'class_final', 1, 1, 80, 70, 20, 30, false),
    ('isad-class-2-final', 'Class 2 Final Exam: UML Architecture, DFD, EVM & Risk', 'class_final', 2, 2, 80, 70, 20, 30, false),
    ('isad-course-final', 'Systems Analysis & Design Course Final Exam', 'course_final', null, 3, 80, 70, 30, 45, true)
) as v(
  slug,
  title,
  exam_type,
  class_number,
  sequence_order,
  min_module_completion_pct,
  pass_score_pct,
  question_count,
  time_limit_minutes,
  unlocks_certificate
)
where c.slug = 'complete-isad-mastery'
on conflict (slug) do update set
  course_id = excluded.course_id,
  title = excluded.title,
  exam_type = excluded.exam_type,
  class_number = excluded.class_number,
  sequence_order = excluded.sequence_order,
  min_module_completion_pct = excluded.min_module_completion_pct,
  pass_score_pct = excluded.pass_score_pct,
  question_count = excluded.question_count,
  time_limit_minutes = excluded.time_limit_minutes,
  unlocks_certificate = excluded.unlocks_certificate;

commit;
