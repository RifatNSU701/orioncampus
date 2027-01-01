-- OrionCampus Systems Analysis & Design Class 2 (M13-M25) Full Textbook Lessons & 13 Dedicated Labs
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades all 13 Class 2 lessons (Phases 5-8, matching exact slugs from 014) with
-- plain-English textbook Markdown lessons, Simple Analogy and Interview Tip callouts,
-- Rules/Notation/Formulas, worked examples, and seeds 13 dedicated interactive labs.
-- All flag-based labs store strictly SHA-256 hex digests in public.labs.flag_sha256.
-- Uses exact join (values ...) as v(...) on v.module_number = m.module_number syntax verified in 010/015.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade ISAD Class 2 Lessons (M13 - M25)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- M13: State Machine Diagrams
    -- =========================================================================
    (
      13,
      'isad-m13-state-machine-diagrams',
      'State Machine Diagrams: States, Transitions, Guards & Lifecycle Modeling',
      $md$## Plain-English Overview

A **State Machine Diagram** tracks the complete life story of **one single object**—such as an Order, Support Ticket, Loan Application, or Payment—showing every legal **state** it can rest in, which **trigger event** moves it forward, which **[guard]** condition must be true, and which **action** runs along the way. Unlike Activity Diagrams (which map multi-team workflows), State Machines prevent impossible status jumps like shipping a cancelled order.

> **Simple Analogy:** Think of a city traffic light. It cannot jump straight from green to broken or show red and green together. A strict rulebook says `Green -> Yellow -> Red -> Green`, driven by timer events—keeping intersections safe without human guesswork.

## How It Works Step-by-Step

1. **Pick one stateful entity** whose lifecycle matters (never try to draw ten unrelated objects on one diagram).
2. **List all valid states** as rounded rectangles (`Pending`, `Paid`, `Shipped`, `Delivered`, `Cancelled`).
3. **Draw directed transitions** labeled `event [guard] / action`.
4. **Add internal behaviors where useful:** `entry /` runs when entering a state, `do /` runs while staying in it, and `exit /` runs before leaving.
5. **Audit for dead-end trap states and unreachable states.** Every non-final state should have a clean way out, and every state should be reachable from the Initial node.

## Rules, Notation & Formulas

| Element | Notation | Meaning |
| --- | --- | --- |
| **Initial State** | Solid filled circle | Birth of the object lifecycle |
| **State Box** | Rounded rectangle | Condition lasting over time (`Paid`) |
| **Transition Label** | `event [guard] / action` | Trigger, optional condition, side effect |
| **Internal Activity** | `entry /`, `do /`, `exit /` | Behaviors tied directly to a state |
| **Final State** | Bullseye circle | Object lifecycle ends cleanly |

**Golden Check:** Always verify mutually exclusive guards when two outgoing arrows share the same trigger event (e.g., `review [score >= 70]` vs. `review [score < 70]`).

## Step-by-Step Worked Example

**Entity:** Online Store `Order` Lifecycle.

1. Initial Node -> **`Pending Payment`**
   - `entry / reserveInventory(15m)`
   - `pay [cardApproved] / captureCharge()` -> **`Paid`**
   - `timeout [15m elapsed] / releaseInventory()` -> **`Cancelled`** (Final)
   - `cancel [userRequest] / releaseInventory()` -> **`Cancelled`** (Final)
2. **`Paid`**
   - `entry / emailReceipt()`
   - `packAndDispatch / createTrackingID()` -> **`Shipped`**
   - `cancel [not packed] / issueFullRefund()` -> **`Cancelled`** (Final)
3. **`Shipped`**
   - `deliver / recordDeliveryTimestamp()` -> **`Delivered`** (Final)
4. **Audit Verification:** Notice a customer *cannot* trigger `cancel` once `Shipped` (must start a separate Return process), and **zero trap states** exist—every branch reaches `Delivered` or `Cancelled`.

> **Interview Tip:** If asked when to pick a **State Machine** over an **Activity Diagram**, answer plainly: use an **Activity Diagram** to trace steps across people/departments; use a **State Machine** to guard one important object's allowed statuses and illegal-transition rules.$md$,
      '["A State Machine models the complete lifecycle of one single object from creation to final state.","Transition syntax follows event [guard] / action, ensuring conditions are explicit.","Internal entry/, do/, and exit/ behaviors keep repeated transition actions tidy.","Checking for unreachable states and non-final trap states prevents stuck business records.","Guards sharing the same trigger event must never overlap ambiguously."]'
    ),

    -- =========================================================================
    -- M14: Class Diagrams: Core Notation & Multiplicity
    -- =========================================================================
    (
      14,
      'isad-m14-class-diagrams-core',
      'Class Diagrams: Attributes, Methods & Core Relationships',
      $md$## Plain-English Overview

A **UML Class Diagram** is the static blueprint of your software's data and behavior. Each box represents a **Class** (a template like `Customer` or `Invoice`) divided into three compartments: **Name**, **Attributes** (what it remembers), and **Methods** (what it can do). Connecting lines show **associations** plus exact **multiplicity** numbers declaring how many objects can link together.

> **Simple Analogy:** Think of a blank library catalog card template. Every physical book shares that same blueprint (**Class**): fields like `title` and `isbn` (**attributes**), actions like `borrow()` and `markReturned()` (**methods**), and rules stating how many books one member may check out at once (**multiplicity**).

## How It Works Step-by-Step

1. **Extract candidate nouns from the SRS** (`Customer`, `Order`, `Product`, `Payment`) and discard vague noise or single-value fields like `emailAddress` (those become attributes).
2. **Place typed attributes and methods inside each box** with clean **visibility symbols** (`+`, `-`, `#`).
3. **Connect classes that genuinely collaborate** using solid **association** lines labeled with clear verbs (`places`, `contains`, `issues`).
4. **Add Multiplicity at both ends** reading strictly *from one object on the opposite side*.
5. **Create an Association Class** whenever a many-to-many link holds its own data (such as `quantity` between `Order` and `Product`).

## Rules, Notation & Formulas

| Symbol | Meaning | Example |
| --- | --- | --- |
| **`+`** | Public (accessible everywhere) | `+placeOrder(): Boolean` |
| **`-`** | Private (hidden inside class) | `-balance: Decimal` |
| **`#`** | Protected (class + subclasses) | `#auditLog(): void` |
| **`1`** | Exactly one | One `Order` belongs to `1` `Customer` |
| **`0..1`** | Optional single (zero or one) | An `Order` has `0..1` `PromoCode` |
| **`0..*`** | Zero or many | A `Customer` places `0..*` `Orders` |
| **`1..*`** | At least one (one or many) | An `Order` contains `1..*` `LineItems` |

## Step-by-Step Worked Example

**Domain:** Online Course Enrollment System.

1. **`Learner`**
   - `-learnerId: UUID`, `-fullName: String`, `-email: String`
   - `+enroll(course: Course): Enrollment`, `+viewProgress(): Percent`
2. **`Course`**
   - `-courseId: UUID`, `-title: String`, `-passScorePct: Int`
   - `+getModules(): List<Module>`
3. **`Enrollment` (Association Class linking `Learner` and `Course`)**
   - `-enrolledAt: DateTime`, `-progressPct: Int`, `-completedAt: DateTime?`
   - `+markComplete(): void`
4. **Multiplicity Checks:**
   - Read `Learner` -> `Course`: One `Learner` enrolls in **`0..*`** `Courses`.
   - Read `Course` -> `Learner`: One `Course` has **`0..*`** `Learners`.
   - Read `Enrollment` data: `completedAt` belongs to the **pair** `(Learner, Course)`, not either class alone—so placing it on `Enrollment` eliminates duplication cleanly!

> **Interview Tip:** Always read **multiplicity from the opposite end**: if `"one Customer can place zero or many Orders"`, put **`0..*`** next to **`Order`** and **`1`** next to **`Customer`**. Mixing those two ends up is the #1 UML beginner slip.$md$,
      '["Class Diagrams show Name, typed Attributes, and Methods across three compartments.","Use + (public), - (private), and # (protected) to communicate clean encapsulation.","Read multiplicity from the far end of the line: 1, 0..1, 0..*, or 1..*.","Association classes cleanly store data belonging to a many-to-many link (like Enrollment date or LineItem quantity).","Candidate classes emerge naturally from key domain nouns in your SRS."]'
    ),

    -- =========================================================================
    -- M15: Advanced Class Diagrams & Design Quality
    -- =========================================================================
    (
      15,
      'isad-m15-advanced-class-diagrams-quality',
      'Advanced Class Diagrams: Aggregation, Composition, Inheritance & Design Quality',
      $md$## Plain-English Overview

Once basic boxes and associations click, advanced Class Diagrams sharpen **how tightly classes depend on each other**. Distinguishing **Aggregation** from **Composition**, using **Inheritance** only for true "is-a" roles, programming to **Interfaces**, and aiming for **High Cohesion / Low Coupling** separate fragile spaghetti code from maintainable enterprise software.

> **Simple Analogy:** A music **Playlist** uses **Aggregation**: deleting the playlist leaves the songs safely in your library. A printed **Book** and its **Chapters** use **Composition**: shredding the book destroys its chapters with it. A **Car** *is a* **Vehicle** (**Inheritance**), while any printer obeying a **Printable** plug works through an **Interface**.

## How It Works Step-by-Step

1. **Test whole-part lifecycle before picking a diamond.** Ask: *"If I delete the parent right now, must the child disappear too?"* **Yes** -> Composition (filled). **No** -> Aggregation (hollow).
2. **Apply Inheritance (Generalization) carefully.** Verify `"Child IS-A Parent"` holds cleanly everywhere (no awkward fake subclasses).
3. **Use Interface Realization** (`<<interface>>` + dashed triangle arrow) so unrelated classes share clean contracts without rigid inheritance trees.
4. **Mark lightweight method-parameter links as Dependency** (dashed open arrow).
5. **Audit design quality:** keep **Cohesion high** (one clear job per class) and **Coupling low** (minimal fragile links across modules).

## Rules, Notation & Formulas

| Relationship | UML Symbol | Lifetime / Meaning |
| --- | --- | --- |
| **Aggregation** | Solid line + **hollow diamond** at whole | Weak *has-a*; child survives parent delete |
| **Composition** | Solid line + **filled diamond** at whole | Strong *owns-a*; child dies with parent |
| **Inheritance** | Solid line + **hollow triangle** -> Parent | Strict *is-a* specialization |
| **Interface Realization** | Dashed line + **hollow triangle** -> Interface | Class fulfills a contract |
| **Dependency** | Dashed line + **open arrow** | Temporary *uses-a* link |

**Design Quality Check:** High **Cohesion** (focused class) + Low **Coupling** (few dependencies) = easier testing, safer edits, and faster onboarding.

## Step-by-Step Worked Example

**Problem:** Model an Invoicing & Notification module with clean relationships.

1. **`Invoice` ◆— `1..*` `InvoiceLineItem`:** Filled diamond (**Composition**). Deleting an unpaid draft invoice deletes its line items automatically; a line item makes zero sense alone.
2. **`Team` ◇— `0..*` `Employee`:** Hollow diamond (**Aggregation**). Dissolving a temporary project team never fires the employees—they still exist in HR.
3. **`CardPayment` & `BankTransfer` ┄▷ `<<interface>> PaymentProcessor`:** **Interface Realization**. `CheckoutService` depends **only** on `PaymentProcessor` (dashed **Dependency**), so adding a new wallet provider later requires zero edits to checkout logic!
4. **Refactored God Class Warning:** Instead of stuffing PDF rendering, tax math, and SMTP emailing into `Invoice`, split into `TaxCalculator` and `EmailNotifier`—boosting cohesion immediately.

> **Interview Tip:** If asked *"Composition vs. Aggregation in one sentence?"*, say: **Composition (filled diamond)** means the part cannot exist independently if the whole is destroyed (`Invoice` -> `LineItem`), while **Aggregation (hollow diamond)** means the part lives independently (`Team` -> `Employee`).$md$,
      '["Aggregation (hollow diamond) models shared grouping where parts survive parent deletion.","Composition (filled diamond) models exclusive lifecycle ownership where parts die with the parent.","Use Inheritance only for genuine is-a relationships; prefer Interfaces for pluggable behavior.","High cohesion keeps each class focused on one job; low coupling prevents ripple bugs.","Splitting bloated god classes into small collaborating services improves testability sharply."]'
    ),

    -- =========================================================================
    -- M16: Sequence Diagrams: Core Notation & Flows
    -- =========================================================================
    (
      16,
      'isad-m16-sequence-diagrams-core',
      'Sequence Diagrams: Lifelines, Messages & Object Interactions',
      $md$## Plain-English Overview

A **Sequence Diagram** reads like a screenplay showing **who talks to whom, in what exact time order**, to complete one specific Use Case scenario. Participants sit side-by-side across the top with vertical dashed **lifelines**, and messages step downward chronologically from first user click to final response.

> **Simple Analogy:** Think of a restaurant script written top to bottom: `Diner -> Waiter: orderPasta()`, `Waiter -> Kitchen: cookPasta()`, `Kitchen --> Waiter: plateReady`, `Waiter --> Diner: serveMeal`. Anyone sees immediately who waits for whom and how long each step runs.

## How It Works Step-by-Step

1. **Line up participants left to right** in natural flow order: `Actor -> UI Boundary -> Controller/Service -> Repository/External Gateway`.
2. **Hang a vertical dashed Lifeline** beneath each box to represent time flowing strictly **top to bottom**.
3. **Draw horizontal arrows for messages:** solid + filled head (**synchronous**, caller waits), solid + open head (**asynchronous**, caller proceeds), dashed + open head (**return reply**).
4. **Add thin rectangular Activation Bars** on lifelines while an object is actively working.
5. **Show Self-Messages** (looping back to the same lifeline) for internal checks like `validateEmail()`, and mark `<<create>>` / `X` destruction only when lifecycle creation/removal matters.

## Rules, Notation & Formulas

| Notation | Visual | Behavior |
| --- | --- | --- |
| **Lifeline** | Vertical dashed line under box | Timeline of one participating object |
| **Activation Bar** | Narrow rectangle on lifeline | Time span while object executes work |
| **Synchronous Call** | Solid line + **filled** arrow | Caller blocks and waits for reply |
| **Asynchronous Call** | Solid line + **open** arrow | Fire-and-forget (e.g., queue email event) |
| **Return Message** | Dashed line + open arrow | Sends result back to caller |
| **Self-Message** | Arrow looping to own bar | Internal helper check on same object |

## Step-by-Step Worked Example

**Scenario:** Happy-Path `Checkout Cart` Sequence (`Customer -> CheckoutUI -> OrderService -> PaymentGateway -> EmailQueue`).

1. `Customer` -> `CheckoutUI`: `clickPay(cardToken)` (synchronous)
2. `CheckoutUI` -> `OrderService`: `submitOrder(cartId, cardToken)` (synchronous)
3. `OrderService` -> `OrderService`: `calculateTotal()` (self-message)
4. `OrderService` -> `PaymentGateway`: `chargeCard(amount, cardToken)` (synchronous)
5. `PaymentGateway` --> `OrderService`: `receiptId` (return)
6. `OrderService` -> `EmailQueue`: `enqueueReceipt(email, receiptId)` (asynchronous — caller does **not** wait for mail server!)
7. `OrderService` --> `CheckoutUI`: `orderConfirmed(orderId)` (return)
8. `CheckoutUI` --> `Customer`: `displayConfirmation()` (return)

> **Interview Tip:** Always note why **`enqueueReceipt`** uses an **asynchronous** open arrowhead: making a paying customer stare at a spinner waiting for an external SMTP server hurts speed and reliability when a background queue handles it cleanly.$md$,
      '["Sequence Diagrams read top to bottom along vertical lifelines showing exact chronological message order.","Synchronous calls (filled arrow) wait for a response; asynchronous calls (open arrow) fire and move on.","Return arrows are dashed; self-messages loop back to the same lifeline for internal logic.","Activation bars indicate how long each object stays busy handling a call.","Align participants left to right from Actor -> UI -> Service -> Data/External Gateway for effortless reading."]'
    ),

    -- =========================================================================
    -- M17: Advanced Sequence Diagrams & Cross-Diagram Consistency
    -- =========================================================================
    (
      17,
      'isad-m17-advanced-sequence-diagrams-consistency',
      'Advanced Sequence Diagrams: Alt/Opt/Loop Fragments & Cross-Diagram Consistency',
      $md$## Plain-English Overview

Real interactions rarely follow one smooth happy path—cards get declined, optional coupons appear, API calls retry on timeouts, and emails fire alongside inventory updates. **Combined Fragments** (`alt`, `opt`, `loop`, `par`, `ref`) let Sequence Diagrams express branching, repetition, concurrency, and reuse clearly—while **cross-diagram consistency checks** guarantee every diagram matches your Class and Use Case models word for word.

> **Simple Analogy:** Reading a Sequence Diagram without cross-checking your Class Diagram is like handing an actor a script calling `"flyHelicopter()"` when their character sheet has zero pilot license. Consistency audits catch missing methods before developers trip over them.

## How It Works Step-by-Step

1. **Wrap conditional logic inside `alt` frames** separated by a horizontal dashed line (`[paymentApproved]` vs. `[else / declined]`).
2. **Use `opt` for single optional blocks** (if without else, e.g., `[hasPromoCode]`).
3. **Use `loop` for repeated calls** with explicit bounds (`loop [1..3 retries while timeout]`).
4. **Use `par` for concurrent tracks** and **`ref`** to point cleanly to a reusable sub-diagram (like `ref AuthenticateUser`) instead of cluttering one giant page.
5. **Run the 4-Point Cross-Diagram Consistency Check** across Use Cases, Classes, Sequences, and State Machines before signing off on design.

## Rules, Notation & Formulas

| Fragment | Plain Meaning | Example Guard |
| --- | --- | --- |
| **`alt`** | `if / else` mutually exclusive paths | `[balance >= total]` / `[else]` |
| **`opt`** | `if` only (optional single step) | `[couponApplied]` |
| **`loop`** | Repeat while condition holds | `[1..3, timeout]` |
| **`par`** | Concurrent independent messages | Send email & update analytics |
| **`ref`** | Reference reusable Sequence Diagram | `ref Verify MFA` |

**Cross-Diagram Audit Rule:** Every call `obj.method()` sent to a lifeline **must exist** as a compatible public operation (`+method()`) on that target class in your Class Diagram, and every participant must map back to a valid Use Case step.

## Step-by-Step Worked Example

**Cross-Diagram Audit Check (`Checkout` Feature):**

- `SEQ-M1`: `CheckoutUI -> CartService: applyCoupon(code)` -> inside `opt [couponCode != null]` -> Verified: `+applyCoupon()` exists on `CartService`. (**PASS**)
- `SEQ-M2`: `OrderService -> PaymentGateway: charge(amount)` -> inside `loop [1..3]` -> Verified: `+charge()` exists on `PaymentGateway`. (**PASS**)
- `SEQ-M3`: `OrderService -> PaymentService: refundDuplicate(txId)` -> Checked Class Diagram: `PaymentService` defines `+charge()` and `+voidCharge()`, **NO `+refundDuplicate()` method exists!** (**FAIL — Missing Method**)
- **Fix:** Either rename the sequence message to match `+voidCharge()` or add `+refundDuplicate(txId): RefundResult` cleanly to `PaymentService` before development begins.

> **Interview Tip:** Naming the exact difference between **`alt`** (`if/else`), **`opt`** (optional single `if`), and **`loop`** (repetition)—plus explaining **Sequence-to-Class method matching**—instantly signals mature systems design skill.$md$,
      '["Use alt for if/else paths, opt for single optional steps, loop for retries/iteration, par for concurrency, and ref for reuse.","Keep fragment nesting shallow (1-2 levels max) by extracting complex flows with ref.","Every message arrow hitting a class lifeline must match a declared method on that Class Diagram.","Every status transition triggered inside a Sequence Diagram must obey the object State Machine.","Cross-diagram consistency turns separate sketches into one reliable engineering contract."]'
    ),

    -- =========================================================================
    -- M18: Component Diagrams
    -- =========================================================================
    (
      18,
      'isad-m18-component-diagrams',
      'Component Diagrams: Logical Architecture & Modular Interfaces',
      $md$## Plain-English Overview

A large application can contain hundreds of classes—far too noisy to show on one wall. A **Component Diagram** zooms out one level to organize related classes into clean, replaceable logical building blocks (`Auth Component`, `Billing Component`, `Notification Component`) linked strictly through clear **provided** and **required interfaces**.

> **Simple Analogy:** Think of a home stereo stack. The amplifier, CD deck, and speakers plug together using standard round audio jacks. You can upgrade the speakers tomorrow without opening the amplifier circuit board—because both sides respect the exact same interface contract.

## How It Works Step-by-Step

1. **Cluster cohesive classes into high-level components** (`<<component>> OrderModule`, `PaymentAdapter`).
2. **Define small, stable interfaces** hiding private internal helper classes.
3. **Draw Provided Interfaces (lollipop / full circle)** showing what services a component offers to neighbors.
4. **Draw Required Interfaces (socket / half circle)** showing what external contract a component depends on.
5. **Check dependency arrows for cycles.** Clean layered architectures flow cleanly downward (`Web UI -> API -> Domain -> Persistence`), never tangled loops.

## Rules, Notation & Formulas

| Symbol | Visual | Meaning |
| --- | --- | --- |
| **Component** | Rectangle with `<<component>>` stereotype | Replaceable logical software unit |
| **Provided Interface** | Line + **lollipop** (full circle) | API/contract this component **offers** |
| **Required Interface** | Line + **socket** (half circle) | API/contract this component **needs** |
| **Dependency** | Dashed open arrow | Component depends on target interface |
| **Assembly Connector** | Lollipop plugged into socket | Wires consumer directly to provider |

## Step-by-Step Worked Example

**System:** E-Commerce Modular Platform (`StorefrontUI`, `OrderService`, `BillingAdapter`, `Notifier`).

1. **`BillingAdapter`** exposes Provided Interface **`IPayment`** (lollipop).
2. **`OrderService`** declares Required Interface **`IPayment`** (socket) and plugs directly into `BillingAdapter`'s lollipop!
3. **`OrderService`** exposes Provided Interface **`IOrderAPI`** consumed by **`StorefrontUI`**.
4. **`OrderService`** declares Required Interface **`INotify`** wired to **`Notifier`**.
5. **Architecture Benefit:** Switching payment providers from Vendor A to Vendor B only swaps `BillingAdapter` internally—`OrderService` and `StorefrontUI` stay 100% untouched because `IPayment` never changed!

> **Interview Tip:** Clarify the difference between **Component Diagrams** and **Deployment Diagrams** in one line: **Component Diagrams** show *logical software modules and interfaces*; **Deployment Diagrams** show *which physical/cloud machines actually run those modules*.$md$,
      '["Component Diagrams zoom out from individual classes into cohesive, replaceable logical modules.","Lollipops mark provided interfaces (offered); sockets mark required interfaces (needed).","Programming against interfaces decouples teams so internals can swap safely without ripple changes.","Avoid circular dependencies between components to keep builds, tests, and releases clean.","Each logical component later maps onto one or more runtime nodes on a Deployment Diagram."]'
    ),

    -- =========================================================================
    -- M19: Deployment Diagrams
    -- =========================================================================
    (
      19,
      'isad-m19-deployment-diagrams',
      'Deployment Diagrams: Physical Nodes, Artifacts & Runtime Topology',
      $md$## Plain-English Overview

A **Deployment Diagram** answers the practical operations question: **"Where does our finished code actually run in the real world?"** It draws physical or cloud **nodes** (load balancers, VM servers, Kubernetes pods, managed databases), **execution environments** (Docker, Node.js, PostgreSQL), deployed **artifacts** (`web-app.tar`, `api.jar`), and exact **network communication paths** between them.

> **Simple Analogy:** A house blueprint shows kitchen and bedroom layout (**Component Diagram**). A utilities & wiring map shows which room holds the breaker box, where the water heater sits in the garage, and which pipe connects them safely (**Deployment Diagram**).

## How It Works Step-by-Step

1. **Draw 3D box Nodes** representing physical hardware (`<<device>>`) or virtual/cloud servers (`<<executionEnvironment>>`).
2. **Nest concrete Artifacts inside their host node** (`<<artifact>> portal-api.container`).
3. **Draw solid Communication Paths** labeled with real protocols and ports (`HTTPS / TLS 1.3 :443`, `PostgreSQL :5432`).
4. **Group nodes into security zones** (Public Edge / DMZ vs. Private App Subnet vs. Isolated Database Subnet).
5. **Trace Non-Functional Requirements onto topology.** Redundant app nodes meet `99.9%` availability; private DB subnets meet security NFRs.

## Rules, Notation & Formulas

| Element | Visual / Stereotype | Example |
| --- | --- | --- |
| **Node** | 3D cube (`<<device>>` / cloud host) | `Load Balancer`, `AWS App Node` |
| **Execution Environment** | Nested 3D box (`<<executionEnvironment>>`) | `Docker Engine`, `JVM`, `Linux` |
| **Artifact** | Rectangle (`<<artifact>>`) | `billing-service.jar`, `spa-bundle` |
| **Communication Path** | Solid line + protocol label | `<<HTTPS :443>>`, `<<SQL :5432>>` |

## Step-by-Step Worked Example

**Topology:** Three-Tier Web Application Deployed on Cloud Infrastructure.

1. **User Device (`Browser Client`):** Connects over **`HTTPS :443 (TLS 1.3)`** -> **Edge Load Balancer** (Public Zone).
2. **Private App Subnet (2 Redundant Nodes):**
   - `App Node 1` & `App Node 2` (`<<executionEnvironment>> Container Runtime`) hosting `<<artifact>> web-api-v2`.
   - Load balancer distributes traffic across both nodes for high availability.
3. **Isolated Private Data Subnet (No Public IP):**
   - `Primary DB Node` + `Standby Replica` running `PostgreSQL 17` over **`TCP :5432 (TLS)`**, reachable **only** from `App Node 1/2`.
4. **External SaaS Node:** `Email Provider API` reached outbound via **`HTTPS :443`** through NAT Gateway.
5. **NFR Verification:** Public users can *never* connect directly to port `5432`; losing one App Node keeps the site live.

> **Interview Tip:** Always connect your Deployment Diagram directly back to **NFRs**—explain how redundancy fulfills **Availability**, private subnets fulfill **Security**, and horizontal node scaling fulfills **Performance**. $md$,
      '["Deployment Diagrams map compiled software artifacts onto physical hardware, VMs, containers, and cloud nodes.","Nest execution environments (like Docker or PostgreSQL) cleanly inside their host nodes.","Label every network link with its real protocol and port (e.g., HTTPS :443, PostgreSQL :5432).","Separate public edge zones from private application and isolated database subnets.","Tie topology choices directly to availability, latency, and security NFRs."]'
    ),

    -- =========================================================================
    -- M20: Data Flow Diagrams (DFD) & Balancing Rules
    -- =========================================================================
    (
      20,
      'isad-m20-dfd-context-level1-balancing',
      'Data Flow Diagrams (DFD): Context Diagrams, Level-1 Modeling & Balancing Rules',
      $md$## Plain-English Overview

A **Data Flow Diagram (DFD)** shows *how information enters a system, transforms inside processes, rests inside data stores, and exits to outside parties*. Analysts start with a zoomed-out **Context Diagram (Level-0)** showing the whole system as one single process bubble, then explode it into a **Level-1 DFD** revealing major sub-processes and data stores—keeping every boundary arrow strictly **balanced**.

> **Simple Analogy:** Think of a building's plumbing map. The main water meter outside records 50 gallons entering and 50 gallons leaving (**Context Diagram**). Zooming inside to see kitchen, shower, and heater pipes (**Level-1 DFD**) must still total exactly 50 gallons in and 50 gallons out—water never appears out of thin air or vanishes inside a wall!

## How It Works Step-by-Step

1. **Draw the Context Diagram first:** exactly **1 Process** (`0.0 System Name`), surrounded by **External Entities** (`Customer`, `Bank`), connected by labeled **Data Flows** (nouns!). No Data Stores appear here.
2. **Explode into Level-1 DFD:** break `0.0` into `3–7` numbered sub-processes (`1.0`, `2.0`, `3.0`) plus internal **Data Stores** (`D1 Orders`, `D2 Inventory`).
3. **Check every arrow against illegal-flow rules.** Data can never jump directly from Entity to Entity, Store to Store, or Entity to Store—it must always pass through a **Process**.
4. **Verify every Process has >= 1 input and >= 1 output** (no black holes, no miracles).
5. **Balance Level-1 against Context:** confirm every single input/output arrow touching an External Entity matches identically on both diagrams.

## Rules, Notation & Formulas

| DFD Error Name | What Went Wrong | Valid Fix |
| --- | --- | --- |
| **Black Hole** | Process receives input, produces **zero** output | Add missing output flow or merge process |
| **Miracle** | Process produces output with **zero** input | Add source input data flow |
| **Entity -> Entity** | External actor talks directly to another actor | Out of system scope (or route through a Process) |
| **Store -> Store** | Data moves silently between two stores | Insert a Process (`Sync Records`) between them |
| **Entity -> Store** | Outsider writes directly into internal database | Route through a validating Process first |
| **Unbalanced Flow** | Level-1 adds/drops a boundary arrow missing on Level-0 | Match boundary inputs & outputs identically |

## Step-by-Step Worked Example

**System:** Library Book Loan System.
- **Context Diagram (`0.0 Library Loan System`):**
  - `Member` -> `Loan Request` -> `0.0`
  - `0.0` -> `Loan Receipt` -> `Member`
  - `0.0` -> `Overdue Notice` -> `Member`
- **Balanced Level-1 DFD:**
  - `1.0 Validate Loan`: takes `Loan Request` (from `Member`), reads `D1 Member Accounts` & `D2 Book Catalog`, outputs `Approved Loan` -> `2.0`.
  - `2.0 Record Checkout`: updates `D2 Book Catalog`, writes `D3 Active Loans`, outputs `Loan Receipt` -> `Member`.
  - `3.0 Send Overdue Notices`: reads `D3 Active Loans` & `D1 Member Accounts`, outputs `Overdue Notice` -> `Member`.
- **Balance & Rule Check:** Boundary flows match Context **100%** (`Loan Request` in; `Loan Receipt` + `Overdue Notice` out). Every store is touched strictly via a Process. Zero black holes or miracles!

> **Interview Tip:** Examiners love catching **`Entity -> Store`**, **`Store -> Store`**, **black holes**, **miracles**, and **unbalanced flows**. Remember: **every flow in a DFD must touch a Process at least at one end** (with noun labels describing *data*, never action verbs!).$md$,
      '["A Context Diagram (Level-0) shows the entire system as one single process 0.0 with zero internal Data Stores.","Level-1 DFD explodes 0.0 into numbered sub-processes and internal Data Stores.","Illegal flows: never draw Entity-to-Entity, Store-to-Store, or Entity-to-Store directly—always route through a Process.","Avoid black holes (inputs only) and miracles (outputs only); every process transforms inputs into outputs.","Balancing requires exact agreement of boundary inputs and outputs between Context and Level-1 DFDs."]'
    ),

    -- =========================================================================
    -- M21: Project Monitoring & EVM Fundamentals
    -- =========================================================================
    (
      21,
      'isad-m21-evm-fundamentals',
      'Project Monitoring & Earned Value Management (EVM) Fundamentals',
      $md$## Plain-English Overview

Asking "how much money have we spent so far?" tells managers almost nothing—spending half the budget means disaster if only 20% of the software actually works! **Earned Value Management (EVM)** connects **Scope**, **Schedule**, and **Budget** onto one objective dollar scale using four foundation numbers: **BAC**, **PV**, **EV**, and **AC**.

> **Simple Analogy:** Imagine hiring a painter to paint 10 identical rooms for `$10,000` (`$1,000` per room) over 10 days. By Day 5, you *planned* 5 rooms done (`PV = $5,000`). You actually paid `$5,500` in paint and labor (`AC = $5,500`), yet only **4 rooms** are finished (`EV = $4,000`). EVM catches the truth immediately: behind schedule **and** overspending!

## How It Works Step-by-Step

1. **Lock the approved baseline Budget at Completion (`BAC`)**—total planned budget for all WBS work before coding starts.
2. **Track Planned Value (`PV`)** at today's reporting date: how much work *should* be done according to the baseline schedule.
3. **Measure Actual Cost (`AC`)** from real invoices, payroll, and cloud bills spent so far.
4. **Calculate Earned Value (`EV`)** strictly from **objective completed work** (`% Work Completed x BAC`), never from hours worked or money spent!
5. **Feed `PV`, `EV`, and `AC` into variance and forecast formulas** (covered in M22).

## Rules, Notation & Formulas

| Term | Abbreviation | Formula / Meaning |
| --- | --- | --- |
| **Budget at Completion** | **BAC** | Total approved baseline budget for the entire project |
| **Planned Value** | **PV** | `Planned % Complete x BAC` (budgeted value of scheduled work) |
| **Earned Value** | **EV** | `Actual % Complete x BAC` (budgeted value of finished work) |
| **Actual Cost** | **AC** | Real total money actually spent up to today |

**Honesty Rule:** Never record partial credit wishfully (e.g., "90% done forever"). Use crisp milestone rules like **0/100** (for short tasks) or **50/50** / verified deliverables.

## Step-by-Step Worked Example

**Scenario:** A clinic scheduling system has a total approved budget (`BAC`) of **`$200,000`** over 10 months. At the end of Month 5:
- Schedule planned **50%** of work to be finished by Month 5.
- Actual verified deliverables finished total **40%**.
- Accounting reports **`$95,000`** actually spent so far.

1. **`BAC`** = **`$200,000`**
2. **`PV`** = `50% x $200,000` = **`$100,000`** (what we *planned* to accomplish)
3. **`EV`** = `40% x $200,000` = **`$80,000`** (what we *actually earned* in real work)
4. **`AC`** = **`$95,000`** (what left the bank account)
5. **Plain-English Diagnosis:** We planned `$100k` of work, spent `$95k` (looks "under budget" to naive eyes!), yet delivered only **`$80k`** of actual work—so we are **both behind schedule and over budget**!

> **Interview Tip:** Highlight that classic trap: **comparing `AC` directly against `PV` hides disaster!** A project spending `$95k` against a `$100k` plan looks fine until **`EV = $80k`** exposes the missing work.$md$,
      '["EVM unifies scope, schedule, and cost onto one objective baseline scale.","BAC is total approved budget; PV is planned value by today; AC is real cash spent.","EV = Actual % Complete x BAC—it measures verified work finished, never money burned.","Comparing AC to PV without EV creates a dangerous false sense of staying on budget.","Use strict milestone completion rules so % Complete stays honest."]'
    ),

    -- =========================================================================
    -- M22: EVM Interpretation & Forecasting
    -- =========================================================================
    (
      22,
      'isad-m22-evm-interpretation-forecasting',
      'EVM Interpretation: Schedule Variance, Cost Performance & Forecasting',
      $md$## Plain-English Overview

Once you have `BAC`, `PV`, `EV`, and `AC`, six simple formulas diagnose project health in seconds and **forecast where the budget will actually land** if nothing changes. Managers use **SV/SPI** for schedule speed, **CV/CPI** for spending efficiency, and **EAC/ETC/VAC** to warn sponsors early while recovery is still possible.

> **Simple Analogy:** Think of driving across the country. `SPI` is your speedometer telling you whether you will arrive late or early; `CPI` is your fuel-efficiency gauge telling you whether you are burning gas too fast. `EAC` is your car computer saying *"at this burn rate, the trip will cost `$150,000` instead of `$120,000`."*

## How It Works Step-by-Step

1. **Always start formulas with `EV` first** (`EV - PV`, `EV - AC`, `EV / PV`, `EV / AC`) so signs and ratios stay effortless to memorize!
2. **Read Variances (`SV`, `CV`):** Positive (`> 0`) = **good**; Zero (`= 0`) = on plan; Negative (`< 0`) = **trouble**.
3. **Read Indices (`SPI`, `CPI`):** Greater than `1.0` = **good**; Equal to `1.0` = on plan; Less than `1.0` = **trouble**.
4. **Forecast final total cost (`EAC = BAC / CPI`)** assuming current cost efficiency continues.
5. **Compute remaining cash needed (`ETC = EAC - AC`)** and projected surplus/shortfall (`VAC = BAC - EAC`).

## Rules, Notation & Formulas

| Metric | Formula | Good Result | Trouble Result |
| --- | --- | --- | --- |
| **Schedule Variance (`SV`)** | `EV - PV` | `> 0` (ahead) | `< 0` (behind) |
| **Cost Variance (`CV`)** | `EV - AC` | `> 0` (under budget) | `< 0` (over budget) |
| **Schedule Performance (`SPI`)** | `EV / PV` | `> 1.0` | `< 1.0` |
| **Cost Performance (`CPI`)** | `EV / AC` | `> 1.0` | `< 1.0` |
| **Estimate at Completion (`EAC`)** | `BAC / CPI` | `<= BAC` | `> BAC` |
| **Estimate to Complete (`ETC`)** | `EAC - AC` | Remaining spend needed | Signals cash crunch |
| **Variance at Completion (`VAC`)** | `BAC - EAC` | `>= 0` (surplus) | `< 0` (projected overrun) |

## Step-by-Step Worked Example

**Scenario:** At the midpoint review of a warehouse portal project:
- **`BAC = $120,000`**, **`PV = $60,000`**, **`EV = $48,000`**, **`AC = $60,000`**.

1. **`SV`:** `$48,000 - $60,000 =` **`-$12,000`** (behind schedule)
2. **`CV`:** `$48,000 - $60,000 =` **`-$12,000`** (over budget)
3. **`SPI`:** `$48,000 / $60,000 =` **`0.80`** (earning only 80% of planned schedule speed)
4. **`CPI`:** `$48,000 / $60,000 =` **`0.80`** (earning only **`$0.80`** of value per `$1.00` spent!)
5. **`EAC`:** `$120,000 / 0.80 =` **`$150,000`** (projected final cost!)
6. **`ETC`:** `$150,000 - $60,000 =` **`$90,000`** (still needed to finish!)
7. **`VAC`:** `$120,000 - $150,000 =` **`-$30,000`** (projected `$30k` budget overrun!)
8. **Action:** Escalate early to the sponsor with options: trim low-priority scope, fix productivity bottlenecks, or approve `$30k` reserve funding.

> **Interview Tip:** Memorize one easy anchor: **"`EV` always goes first (or on top)"**. And remember a **project can be ahead of schedule (`SPI > 1`) while simultaneously over budget (`CPI < 1`)** if a team rushed work using expensive overtime! $md$,
      '["All four core EVM diagnostics start with EV: SV=EV-PV, CV=EV-AC, SPI=EV/PV, CPI=EV/AC.","Negative variances or indices below 1.0 always signal schedule delay or cost overrun.","CPI = 0.80 means the project delivers only $0.80 of completed work for every $1.00 spent.","Forecasting: EAC = BAC / CPI, ETC = EAC - AC, and VAC = BAC - EAC.","A project can be ahead of schedule yet over budget when teams spend overtime to rush milestones."]'
    ),

    -- =========================================================================
    -- M23: Risk in Information Systems Projects
    -- =========================================================================
    (
      23,
      'isad-m23-is-project-risk-analysis',
      'Risk in Information Systems Projects: Types, Sources & Impact Analysis',
      $md$## Plain-English Overview

A **Risk** is any **uncertain future event** that could hurt a project's schedule, budget, quality, or safety if it occurs. (Once a risk actually happens, it becomes an **Issue** requiring immediate action.) Smart teams surface **technical, schedule, cost, operational, vendor, and security risks** early—then score them objectively using **Probability x Impact** so finite attention targets the biggest real exposures first.

> **Simple Analogy:** Sailors check weather forecasts and reef charts *before* leaving harbor. A looming storm has a chance of hitting (`Probability`) and a clear damage estimate if it catches the boat (`Impact`). You prepare extra lifejackets and safe harbors for the biggest storms, not every passing cloud.

## How It Works Step-by-Step

1. **Brainstorm risks honestly across all sources** (unknown tech stacks, tight deadlines, vendor delays, missing staff, cyber flaws, data migration errors).
2. **Write crisp risk statements** using **Cause -> Risk Event -> Impact**: *"Because the legacy CSV format lacks validation, bad records may delay migration by 3 weeks."*
3. **Score Probability (likelihood) and Impact (damage)** qualitatively (`1–5`) or quantitatively (`% x $`).
4. **Calculate Risk Exposure / EMV** to rank priorities cleanly on a **Probability x Impact Matrix**.
5. **Define Early Warning Triggers** so teams notice warning signs weeks before crisis hits.

## Rules, Notation & Formulas

| Formula / Matrix | Definition |
| --- | --- |
| **Qualitative Score** | `Probability (1-5) x Impact (1-5)` -> `1–25` (Low `1–6`, Med `8–12`, High `15–25`) |
| **Expected Monetary Value (`EMV`)** | `Probability (0.0 - 1.0) x Financial Impact ($)` |
| **Risk vs. Issue** | Risk = future uncertain event; Issue = already occurring today |

**Common IS Risk Categories:** Technical (new tech/integration), Schedule (optimistic dates), Cost (scope creep/licensing), Operational (user resistance), Vendor/External (API shutdowns), Security/Privacy (exposed data).

## Step-by-Step Worked Example

**Scenario:** Three project risks evaluated for an online billing rollout:

| Risk ID | Description | Category | Probability | Financial Impact | `EMV = P x I` | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| **RSK-01** | Third-party SMS fee increase | Cost | `0.20` (20%) | `$40,000` | **`$8,000`** | 3 (Low) |
| **RSK-02** | Minor UI copy rework | Operational | `0.50` (50%) | `$20,000` | **`$10,000`** | 2 (Medium) |
| **RSK-03** | Legacy database migration failure | Technical | `0.35` (35%) | `$80,000` | **`$28,000`** | **1 (Critical)** |

- **Total Portfolio Risk Exposure:** `$8,000 + $10,000 + $28,000 =` **`$46,000`**.
- **Insight:** Notice `RSK-02` has the *highest likelihood* (50%), yet **`RSK-03`** carries nearly **3x higher expected cost** (`$28,000`)—so analysts fund migration dry-runs and rollback backups *first*!

> **Interview Tip:** Always separate **probability** from **exposure**—a 35% chance of losing `$80,000` (`$28,000` EMV) demands far stronger preparation than a 50% chance of losing `$20,000` (`$10,000` EMV).$md$,
      '["A risk is an uncertain future event; an active problem happening right now is an issue.","Frame risks clearly as Cause -> Event -> Impact across technical, schedule, cost, operational, vendor, and security sources.","Calculate qualitative scores (1-5 x 1-5) or quantitative EMV (Probability x Dollar Impact).","Total portfolio exposure helps leadership justify realistic contingency reserve budgets.","High-impact moderate-probability risks often outrank frequent minor annoyances."]'
    ),

    -- =========================================================================
    -- M24: Risk Handling, Mitigation & Professional Ethics
    -- =========================================================================
    (
      24,
      'isad-m24-risk-handling-ethics',
      'Risk Handling, Mitigation Strategies, Analyst Responsibility & Ethics',
      $md$## Plain-English Overview

Ranking risks on a spreadsheet achieves nothing unless you **act** on them. Mature teams match every major risk to one of four explicit handling strategies—**Avoid**, **Mitigate**, **Transfer**, or **Accept**—pair high-impact risks with concrete **Contingency Plans** (Plan B), track everything inside a living **Risk Register**, and uphold strict **professional ethics** even under uncomfortable deadline pressure.

> **Simple Analogy:** Think of fire safety inside a workshop. Removing flammable rags altogether is **Avoid**. Installing smoke alarms and sprinklers is **Mitigate**. Buying fire insurance is **Transfer**. Accepting minor sawdust wear with open eyes is **Accept**. Having an evacuation map posted on the wall is your **Contingency Plan**.

## How It Works Step-by-Step

1. **Choose the right response per risk** based on cost of control versus exposure (`EMV`).
2. **Assign one single named Risk Owner** (never "the whole team"—shared ownership means nobody acts!).
3. **Measure Residual Risk**—the smaller risk remaining *after* your mitigation takes effect.
4. **Write Contingency Plans** for high-impact residual risks triggered automatically if early warnings fire.
5. **Communicate honestly and protect user privacy.** Report real red/amber status early, avoid conflicts of interest, collect only necessary user data, and document sponsor decisions in writing.

## Rules, Notation & Formulas

| Strategy | Action | Everyday IS Example |
| --- | --- | --- |
| **Avoid** | Eliminate the risky path entirely | Cancel an unstable beta feature before launch |
| **Mitigate** | Lower probability or impact | Run migration dry-runs, add MFA, load-test early |
| **Transfer** | Shift financial consequence externally | Cyber insurance, vendor SLA penalty clause |
| **Accept** | Acknowledge consciously with reserve | Accept minor UI cosmetic glitch (signed off) |

**Living Risk Register Fields:** `ID | Risk Description | Owner | P x I Score | Strategy | Mitigation Action | Contingency (Plan B) | Trigger | Residual Risk | Status`.

## Step-by-Step Worked Example

**Ethical & Risk Scenario:** Two weeks before launch, a security scan flags missing authorization checks on an invoice-download API (`RSK-08`, Critical). A sales director asks the analyst to *"ignore the finding until next quarter so launch bonuses stay on track."*

1. **Quantify & classify:** `RSK-08` is a severe **security & legal risk**—exposed customer invoices carry breach fines, lawsuits, and severe loss of trust.
2. **Propose practical handling:** **Mitigate** immediately (estimated 2 days to add server-side ownership checks and automated tests) rather than risking launch-day exposure.
3. **Escalate ethically:** Put the exact evidence, 2-day delay option, and breach impact clearly **in writing** to the accountable Project Sponsor.
4. **Refuse unethical shortcuts:** Never alter test reports, hide red dashboard flags, or quietly sign off on unverified controls.
5. **Outcome:** Transparent evidence gives leadership the power to delay launch cleanly by 48 hours and protect customers.

> **Interview Tip:** Note two subtle truths interviewers love: **Risk Transfer never erases reputational harm** (insurance pays cash, not customer trust), and **Accept must be an active, documented decision by the risk owner**—never lazy silence.$md$,
      '["Match every ranked risk to Avoid, Mitigate, Transfer, or Accept with one named owner.","Mitigation reduces probability/impact proactively; contingency plans execute reactively if a trigger fires.","Risk transfer shifts financial loss (insurance, SLAs) but cannot erase customer trust damage.","Track residual risk left over after mitigation inside a living Risk Register.","Professional ethics require honest status reporting, user privacy protection, and written escalation when pressured to cut safety corners."]'
    ),

    -- =========================================================================
    -- M25: End-to-End Systems Analysis & Design Master Capstone
    -- =========================================================================
    (
      25,
      'isad-m25-isad-master-capstone',
      'End-to-End Systems Analysis & Design Master Capstone',
      $md$## Plain-English Overview

This final capstone unites **every single skill from Classes 1 and 2** into one cohesive, executive-ready information system blueprint. Rather than isolated diagrams, real senior analysts prove **end-to-end coherence**—showing that feasibility, scheduling, requirements, behavioral/structural UML models, balanced DFDs, EVM health tracking, and risk governance all reinforce one exact truth.

> **Simple Analogy:** Think of presenting a complete architect's dossier for a new hospital wing: permit notes, construction timeline, floor plans, electrical schematics, plumbing meter balance, live cost-to-completion report, and safety evacuation checklist—every single sheet agreeing down to the last millimeter.

## How It Works Step-by-Step

1. **Frame Business Case & Schedule (Class 1):** Classify IS type, verify Feasibility (Payback/ROI/NPV), decompose WBS, calculate CPM critical path & PERT buffer.
2. **Lock Requirements & Process Flows (Class 1):** Elicit testable `FR`/`NFR` statements in an SRS, draw Use Cases (`<<include>>`/`<<extend>>`) and swimlane Activity Diagrams (Fork/Join safe).
3. **Design UML Architecture (Class 2):** Model key lifecycles (State Machine), data & quality (Class Diagram: Composition/Aggregation/Interfaces), interactions (Sequence `alt`/`opt`/`loop`), modules (Component), and runtime zones (Deployment).
4. **Verify Data Flow Balance (Class 2):** Produce Level-0 Context + balanced Level-1 DFDs with zero illegal flows, black holes, or miracles.
5. **Monitor Health & Govern Risk (Class 2):** Evaluate midpoint EVM (`SV/CV/SPI/CPI/EAC/ETC/VAC`) and maintain an honest Risk Register with Mitigation + Ethics notes.

## Rules, Notation & Formulas

| Capstone Check | Must Agree With... | Verified Artifact |
| --- | --- | --- |
| **SRS -> Use Case -> Sequence** | Actor goals & method names match 100% | Traceability Matrix |
| **Sequence -> Class** | Every called message exists as `+method()` | Cross-Diagram Audit |
| **State -> Business Rules** | Illegal jumps blocked cleanly | Order/Claim Lifecycle |
| **Component -> Deployment** | Every logical module lands on a node | 3-Tier Cloud Topology |
| **Context -> Level-1 DFD** | Boundary flows match identically | Balancing Check |
| **EVM -> Sponsor Status** | Honest `SPI/CPI/EAC` forecast + Plan B | Midpoint Review |

## Step-by-Step Worked Example

**Master Capstone Case:** *HarborMed Appointment & Billing Platform* (Hybrid Clinic IS combining TPS + MIS).

1. **Feasibility & Schedule:** Upfront `BAC = $160,000`; annual savings = `$55,000/yr` (Payback ~`2.9 yrs`). CPM critical path = `24 days`; PERT project `SD = 2.5 days`.
2. **SRS Highlights:**
   - `FR-01`: Patients book clinic slots and receive instant confirmation IDs.
   - `NFR-01`: Booking API responds `< 1.5s` p95 with TLS 1.3 and role-based access.
3. **Process & UML Suite:**
   - **Use Case:** `Book Appointment` `<<include>>` -> `Verify Patient Login`; `Apply Insurance` `<<extend>>` -> `Book Appointment`.
   - **Activity:** Fork notifies SMS/email and writes Audit Log concurrently -> Join bar.
   - **State Machine (`Appointment`):** `Requested -> Confirmed -> Completed` (or `Cancelled` only `[> 24h before slot]`).
   - **Class:** `Appointment ◆— 1..* BillingItem` (Composition); `Patient 1 — 0..* Appointment`.
   - **Sequence:** `opt [hasInsurance]` calls `+verifyCoverage()` (verified present on `InsuranceAdapter`).
   - **Component -> Deployment:** `BookingAPI` (`IPayment` socket) deployed on 2 private App Nodes; PostgreSQL isolated in private DB subnet (`:5432`).
4. **DFD Balancing:** Level-0 (`Booking Request` in; `Confirmation` & `Invoice` out) matches Level-1 boundary flows identically. Zero illegal flows.
5. **Midpoint EVM Health Check (`BAC = $160,000`, `PV = $80,000`, `EV = $80,000`, `AC = $64,000`):**
   - `SV = $80k - $80k = $0` (**`SPI = 1.00`** — exactly on schedule!)
   - `CV = $80k - $64k = +$16,000` (**`CPI = 1.25`** — strongly under budget!)
   - **`EAC`** = `$160,000 / 1.25 =` **`$128,000`**
   - **`ETC`** = `$128,000 - $64,000 =` **`$64,000`** | **`VAC`** = `+$32,000` projected surplus!
6. **Risk Governance:** Top risk `RSK-04` (Insurance API outage, `P=0.25 x I=$40,000 = $10,000 EMV`) -> **Mitigate** via retry queue + fallback manual check, owned by Integration Lead.

> **Interview Tip:** When asked to walk through a system you designed from scratch, follow this exact **5-step executive arc**: *Problem & ROI -> Core FR/NFR -> Key UML/DFD Blueprint -> Mid-Project EVM Health -> Top Risk & Mitigation.* Clarity beats jargon every single time.$md$,
      '["A capstone blueprint proves full coherence across feasibility, schedule, SRS, UML, DFDs, EVM, and risk.","Cross-check Use Case -> Sequence -> Class -> State consistency to eliminate broken contracts before build.","Verify Component modules map cleanly onto secure, redundant Deployment nodes.","Balance every DFD boundary flow and run honest EV-based forecasting (SPI, CPI, EAC, ETC, VAC).","Present systems analysis work in plain business language showing cost, risk, and clear trade-offs."]'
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
-- 2. Seed 13 Dedicated Interactive Labs for ISAD Class 2 (M13 - M25)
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
    -- M13: State Machine Quiz
    (
      13,
      'lab-isad-m13-state-machine-guard-quiz',
      'State Machine Transitions & Guard Logic Quiz',
      'quiz',
      'Verify your mastery of trigger events, [guard] conditions, entry/exit/do activities, and dead-end trap state prevention across five scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im13q1",
            "topic": "Transition Syntax",
            "question": "In the label cancelOrder [not shipped] / issueRefund(), what role does [not shipped] play?",
            "options": [
              "A guard condition that must evaluate to true before the transition fires",
              "The final database table name",
              "An internal component port"
            ],
            "correctIndex": 0,
            "explanation": "Brackets always denote guard conditions controlling whether a transition is allowed."
          },
          {
            "id": "im13q2",
            "topic": "Scope",
            "question": "How many objects should a single State Machine Diagram normally track?",
            "options": [
              "One specific stateful entity across its lifecycle (such as an Order or Ticket)",
              "Twenty unrelated classes tangled together",
              "Only physical servers in a rack"
            ],
            "correctIndex": 0,
            "explanation": "Focusing on one object keeps status transitions crystal clear and auditable."
          },
          {
            "id": "im13q3",
            "topic": "Trap State",
            "question": "What defect exists if a non-final Pending Review state has incoming arrows but zero outgoing arrows?",
            "options": [
              "A trap state (unintended dead end stranding records forever)",
              "Perfect composition ownership",
              "Valid DFD balancing"
            ],
            "correctIndex": 0,
            "explanation": "Every non-final state must provide a valid path out to completion or cancellation."
          },
          {
            "id": "im13q4",
            "topic": "Internal Activity",
            "question": "Which label runs automatically every time an object enters a state regardless of which arrow arrived?",
            "options": ["entry /", "exit /", "fork /"],
            "correctIndex": 0,
            "explanation": "entry/ avoids duplicating the same setup action on five separate incoming transitions."
          },
          {
            "id": "im13q5",
            "topic": "Final State",
            "question": "Which symbol marks the end of an object lifecycle on a State Machine Diagram?",
            "options": ["Bullseye circle", "Hollow diamond", "Solid black dot"],
            "correctIndex": 0,
            "explanation": "The solid dot marks Initial; the bullseye marks Final."
          }
        ]
      }',
      null
    ),

    -- M14: Class Diagrams & Multiplicity Quiz
    (
      14,
      'lab-isad-m14-class-multiplicity-quiz',
      'Class Diagrams, Visibility & Multiplicity Drill',
      'quiz',
      'Practice UML visibility symbols (+, -, #), reading multiplicity ends accurately, and placing association classes cleanly.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im14q1",
            "topic": "Multiplicity",
            "question": "One Customer places zero or many Orders, and every Order belongs to exactly one Customer. Which numbers go at each end?",
            "options": [
              "1 at Customer, 0..* at Order",
              "0..* at Customer, 1 at Order",
              "1..* at both ends"
            ],
            "correctIndex": 0,
            "explanation": "Always place the count matching the object at that far end of the association line."
          },
          {
            "id": "im14q2",
            "topic": "Visibility",
            "question": "What does -balance: Decimal indicate inside a BankAccount class?",
            "options": [
              "A private attribute hidden from direct outside edits",
              "A public method callable by guests",
              "An external deployment server"
            ],
            "correctIndex": 0,
            "explanation": "Minus (-) marks private visibility, plus (+) public, and hash (#) protected."
          },
          {
            "id": "im14q3",
            "topic": "Association Class",
            "question": "Where should completedAt and score live in a many-to-many link between Learner and Workshop?",
            "options": [
              "Inside an Association Class (such as Enrollment)",
              "Duplicated inside a single global config string",
              "Inside a Deployment node label"
            ],
            "correctIndex": 0,
            "explanation": "Data describing the pairing itself belongs neatly inside an association class."
          },
          {
            "id": "im14q4",
            "topic": "Required Minimum",
            "question": "Every Invoice must contain at least one LineItem. Which multiplicity sits at the LineItem end?",
            "options": ["1..*", "0..1", "0..*"],
            "correctIndex": 0,
            "explanation": "1..* enforces one or more required items—preventing empty invoices."
          },
          {
            "id": "im14q5",
            "topic": "Optional Link",
            "question": "An Order may optionally attach at most one PromoCode. Which multiplicity sits at the PromoCode end?",
            "options": ["0..1", "1..*", "1"],
            "correctIndex": 0,
            "explanation": "0..1 represents an optional single reference."
          }
        ]
      }',
      null
    ),

    -- M15: Advanced Class Diagrams Quiz
    (
      15,
      'lab-isad-m15-advanced-class-design-quiz',
      'Aggregation, Composition & Design Quality Quiz',
      'quiz',
      'Distinguish weak aggregation from strict composition, validate inheritance/interfaces, and spot high-cohesion, low-coupling improvements.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im15q1",
            "topic": "Composition",
            "question": "Deleting an Invoice permanently deletes all its InvoiceLineItems. Which UML symbol sits on Invoice?",
            "options": [
              "Filled diamond (Composition)",
              "Hollow diamond (Aggregation)",
              "Dashed open arrow (Dependency)"
            ],
            "correctIndex": 0,
            "explanation": "Strict lifecycle ownership where parts die with the whole is Composition."
          },
          {
            "id": "im15q2",
            "topic": "Aggregation",
            "question": "Disbanding a ProjectTeam leaves every Employee active in HR. Which relationship fits?",
            "options": [
              "Aggregation (hollow diamond on ProjectTeam)",
              "Composition (filled diamond on ProjectTeam)",
              "Inheritance (Employee is-a ProjectTeam)"
            ],
            "correctIndex": 0,
            "explanation": "Parts that exist independently after parent removal use Aggregation."
          },
          {
            "id": "im15q3",
            "topic": "Inheritance",
            "question": "When is Inheritance (Generalization) the right UML choice?",
            "options": [
              "Only when a genuine is-a relationship holds (e.g., SavingsAccount is-a BankAccount)",
              "Whenever two classes simply share one integer field",
              "To model server network cables"
            ],
            "correctIndex": 0,
            "explanation": "Misusing inheritance creates fragile hierarchies; favor composition or interfaces otherwise."
          },
          {
            "id": "im15q4",
            "topic": "Interfaces",
            "question": "Why should CheckoutService depend on <<interface>> PaymentProcessor instead of one hardcoded bank class?",
            "options": [
              "Low coupling lets teams swap or add new payment providers without rewriting checkout logic",
              "Interfaces double database RAM automatically",
              "Interfaces remove the need for unit tests"
            ],
            "correctIndex": 0,
            "explanation": "Stable contracts isolate unrelated changes cleanly."
          },
          {
            "id": "im15q5",
            "topic": "Cohesion",
            "question": "An Invoice class handles tax math, PDF rendering, SMTP emailing, and SMS alerts. How do you improve design quality?",
            "options": [
              "Split focused helper classes (TaxCalculator, EmailNotifier) to raise cohesion and lower coupling",
              "Add five more unrelated jobs into Invoice",
              "Rename all methods to single letters"
            ],
            "correctIndex": 0,
            "explanation": "High cohesion means one clear responsibility per class."
          }
        ]
      }',
      null
    ),

    -- M16: Sequence Diagrams Core Quiz
    (
      16,
      'lab-isad-m16-sequence-core-quiz',
      'Sequence Diagrams & Message Timing Quiz',
      'quiz',
      'Check your command of lifelines, activation bars, synchronous vs. asynchronous arrows, self-messages, and return flows.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im16q1",
            "topic": "Reading Order",
            "question": "In what direction does time progress on a UML Sequence Diagram?",
            "options": [
              "Strictly top to bottom along the vertical lifelines",
              "Bottom to top",
              "Randomly by color"
            ],
            "correctIndex": 0,
            "explanation": "Messages higher up occur earlier than messages lower down."
          },
          {
            "id": "im16q2",
            "topic": "Async vs Sync",
            "question": "Which arrow shows a fire-and-forget asynchronous event (like enqueueing a receipt email)?",
            "options": [
              "Solid line with an open arrowhead",
              "Solid line with a filled triangle arrowhead",
              "Filled composition diamond"
            ],
            "correctIndex": 0,
            "explanation": "Open arrowheads do not block the caller waiting for a response."
          },
          {
            "id": "im16q3",
            "topic": "Return",
            "question": "How is a return reply message typically drawn on a Sequence Diagram?",
            "options": ["Dashed line with an open arrowhead", "Thick solid Fork bar", "Double box"],
            "correctIndex": 0,
            "explanation": "Dashed arrows clearly distinguish responses returning to the original caller."
          },
          {
            "id": "im16q4",
            "topic": "Activation Bar",
            "question": "What does the narrow vertical rectangle placed on a lifeline represent?",
            "options": [
              "The activation span while the object is actively executing work",
              "A database table column limit",
              "A physical firewall rule"
            ],
            "correctIndex": 0,
            "explanation": "Activation bars visualize active execution and wait overlap neatly."
          },
          {
            "id": "im16q5",
            "topic": "Self Message",
            "question": "When an OrderService calls calculateTotal() on itself, how is that drawn?",
            "options": [
              "A self-message arrow looping back onto OrderService''s own lifeline",
              "An arrow pointing off the edge of the page",
              "A new separate Deployment node"
            ],
            "correctIndex": 0,
            "explanation": "Self-messages represent internal helper methods without leaving the object."
          }
        ]
      }',
      null
    ),

    -- M17: Advanced Sequence Consistency Audit (CTF Log Triage)
    (
      17,
      'lab-isad-m17-sequence-fragment-audit',
      'Cross-Diagram Sequence & Class Consistency Audit',
      'ctf',
      'Inspect the automated UML consistency check between your Checkout Sequence Diagram and Class Diagram to locate the missing method mismatch, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Sequence-to-Class Consistency Report",
        "alerts": [
          { "host": "SEQ-M1", "service": "VALID", "status": "PASS", "metric": "opt [coupon != null]", "tone": "verified", "note": "CartService.+applyCoupon() verified present on Class Diagram." },
          { "host": "SEQ-M2", "service": "VALID", "status": "PASS", "metric": "loop [1..3 retries]", "tone": "verified", "note": "PaymentGateway.+charge() verified present on Class Diagram." },
          { "host": "SEQ-M3", "service": "MISSING", "status": "CRITICAL", "metric": "No Class Method", "tone": "amber", "note": "Calls PaymentService.refundDuplicate(), yet PaymentService only declares charge() and voidCharge()." },
          { "host": "SEQ-M4", "service": "VALID", "status": "PASS", "metric": "alt [else]", "tone": "verified", "note": "CheckoutUI.+showDeclineBanner() verified present on Class Diagram." }
        ],
        "diagnosis": {
          "service_options": ["VALID", "MISSING", "DUPLICATE", "ASYNC"],
          "host_options": ["SEQ-M1", "SEQ-M2", "SEQ-M3", "SEQ-M4"],
          "expected_service": "MISSING",
          "expected_host": "SEQ-M3",
          "success_message": "Mismatch confirmed! Update PaymentService or rename the message. Assemble the uppercase flag removing the hyphen from the call ID: ORION{<ID_NO_DASH>_<STATUS>}.",
          "failure_message": "Inspect the CRITICAL row where the called method does not exist on the target class."
        },
        "hints": [
          "Check which row shows status CRITICAL.",
          "Look at SEQ-M3 calling a method missing from PaymentService.",
          "Remove the hyphen in SEQ-M3: ORION{<CALLID>_<STATUS>}."
        ]
      }',
      encode(digest(convert_to('ORION{SEQM3_MISSING}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M18: Component Diagrams Quiz
    (
      18,
      'lab-isad-m18-component-interfaces-quiz',
      'Component Diagrams & Modular Interfaces Quiz',
      'quiz',
      'Test your understanding of <<component>> boundaries, provided lollipop vs. required socket interfaces, and clean modular decoupling.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im18q1",
            "topic": "Provided Interface",
            "question": "On a Component Diagram, what does a lollipop (full circle) attached to BillingAdapter represent?",
            "options": [
              "A provided interface offered to other components",
              "A physical Ethernet port",
              "An end-of-workflow marker"
            ],
            "correctIndex": 0,
            "explanation": "Lollipops advertise contracts a component implements and provides."
          },
          {
            "id": "im18q2",
            "topic": "Required Interface",
            "question": "What does a socket (half circle) attached to OrderService mean?",
            "options": [
              "An external interface contract that OrderService needs in order to work",
              "A private attribute inside Order",
              "An illegal DFD flow"
            ],
            "correctIndex": 0,
            "explanation": "Sockets plug into matching lollipops to wire consumers cleanly to providers."
          },
          {
            "id": "im18q3",
            "topic": "Decoupling",
            "question": "Why is swapping PaymentVendorA for PaymentVendorB easy when both implement IPayment?",
            "options": [
              "Consumers depend only on the stable IPayment contract, not vendor internals",
              "Component Diagrams remove network latency",
              "Vendor B never needs testing"
            ],
            "correctIndex": 0,
            "explanation": "Clean interface contracts prevent ripple edits across unrelated modules."
          },
          {
            "id": "im18q4",
            "topic": "Abstraction Level",
            "question": "How does a Component Diagram differ from a detailed Class Diagram?",
            "options": [
              "It groups related classes into higher-level replaceable modules and contracts",
              "It lists every local loop variable",
              "It computes EVM Cost Variance"
            ],
            "correctIndex": 0,
            "explanation": "Component Diagrams simplify big-picture software architecture."
          },
          {
            "id": "im18q5",
            "topic": "Circular Links",
            "question": "Why do architects avoid circular dependencies (A needs B, B needs A)?",
            "options": [
              "Circular links make modules hard to test, release, or reuse independently",
              "Circular arrows look too curved",
              "UML forbids arrows pointing left"
            ],
            "correctIndex": 0,
            "explanation": "One-way layered dependencies keep maintenance calm and predictable."
          }
        ]
      }',
      null
    ),

    -- M19: Deployment Diagrams Quiz
    (
      19,
      'lab-isad-m19-deployment-topology-quiz',
      'Deployment Nodes, Artifacts & Topology Quiz',
      'quiz',
      'Validate how compiled artifacts map onto physical or cloud nodes, execution environments, protocols, and isolated security zones.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im19q1",
            "topic": "Artifact vs Node",
            "question": "Which item is an <<artifact>> rather than a physical/virtual Node?",
            "options": ["portal-api-v2.jar", "AWS App Server VM", "Primary Database Host"],
            "correctIndex": 0,
            "explanation": "Artifacts are concrete deployable files/images placed inside host nodes."
          },
          {
            "id": "im19q2",
            "topic": "Protocol Label",
            "question": "Why should links between nodes carry labels such as <<HTTPS :443>> or <<PostgreSQL :5432>>?",
            "options": [
              "To make firewall rules, encryption choices, and port dependencies unambiguous",
              "To hide which servers communicate",
              "To replace Use Case narratives"
            ],
            "correctIndex": 0,
            "explanation": "Explicit protocol labels link architecture straight to network and security checks."
          },
          {
            "id": "im19q3",
            "topic": "Security Zone",
            "question": "Where should the Primary Database Node sit in a secure three-tier Deployment Diagram?",
            "options": [
              "Inside an isolated private data subnet unreachable directly from the internet",
              "Exposed publicly on port 5432 to any IP",
              "Inside the browser client device"
            ],
            "correctIndex": 0,
            "explanation": "Only authorized app tier nodes should reach the database subnet."
          },
          {
            "id": "im19q4",
            "topic": "Availability NFR",
            "question": "How does deploying two App Nodes behind a Load Balancer support a 99.9% uptime NFR?",
            "options": [
              "If one App Node fails or restarts, the Load Balancer shifts users cleanly to the healthy node",
              "It skips security patching",
              "It doubles single-point-of-failure risk"
            ],
            "correctIndex": 0,
            "explanation": "Redundant stateless nodes remove single points of failure."
          },
          {
            "id": "im19q5",
            "topic": "Component vs Deploy",
            "question": "Which diagram shows *where* software runs on hardware rather than *how* classes group logically?",
            "options": ["Deployment Diagram", "Component Diagram", "State Machine Diagram"],
            "correctIndex": 0,
            "explanation": "Deployment handles runtime physical/cloud topology; Component handles logical modules."
          }
        ]
      }',
      null
    ),

    -- M20: DFD Illegal Flow & Balancing Audit (CTF Log Triage)
    (
      20,
      'lab-isad-m20-dfd-syntax-balancing-audit',
      'DFD Illegal-Flow & Balancing Audit Challenge',
      'ctf',
      'Audit the Library Loan Level-1 DFD validation report to spot the illegal data flow bypassing every process, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Level-1 DFD Syntax & Balancing Report",
        "alerts": [
          { "host": "FLOW-02", "service": "VALID", "status": "PASS", "metric": "Entity -> Process", "tone": "verified", "note": "Member sends Loan Request to 1.0 Validate Loan." },
          { "host": "FLOW-04", "service": "VALID", "status": "PASS", "metric": "Process -> Store", "tone": "verified", "note": "2.0 Record Checkout writes active loan to D3 Active Loans." },
          { "host": "FLOW-07", "service": "ILLEGAL", "status": "CRITICAL", "metric": "Entity -> Store", "tone": "amber", "note": "Member writes directly into D3 Active Loans without passing through any Process!" },
          { "host": "FLOW-09", "service": "VALID", "status": "PASS", "metric": "Balanced Output", "tone": "verified", "note": "3.0 Send Overdue Notices sends Overdue Notice to Member (matches Context)." }
        ],
        "diagnosis": {
          "service_options": ["VALID", "ILLEGAL", "BALANCED", "UNUSED"],
          "host_options": ["FLOW-02", "FLOW-04", "FLOW-07", "FLOW-09"],
          "expected_service": "ILLEGAL",
          "expected_host": "FLOW-07",
          "success_message": "Illegal flow caught! Every DFD arrow must touch a Process. Assemble the uppercase flag removing the hyphen: ORION{<FLOW_NO_DASH>_<STATUS>}.",
          "failure_message": "Look for the CRITICAL arrow jumping straight from an External Entity into a Data Store."
        },
        "hints": [
          "DFDs forbid direct Entity-to-Entity, Store-to-Store, and Entity-to-Store flows.",
          "Inspect FLOW-07 in the report.",
          "Submit uppercase without the hyphen: ORION{<FLOWID>_<STATUS>}."
        ]
      }',
      encode(digest(convert_to('ORION{FLOW07_ILLEGAL}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M21: EVM Fundamentals (CLI Terminal + SHA-256 Flag)
    (
      21,
      'lab-isad-m21-evm-fundamentals-cli',
      'EVM Baseline & Earned Value Calculation Lab',
      'cli_terminal',
      'Inspect the clinic scheduling project budget, baseline schedule, and Month 5 completion report to compute Earned Value (EV) in dollars, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "EVM Baseline Review Console",
        "prompt_prefix": "analyst@evm-base:~$",
        "privileged_prefix": "analyst@evm-base:#",
        "suggested_commands": [
          "help",
          "show budget",
          "show schedule-plan",
          "show progress-report",
          "clear"
        ],
        "objectives": [
          { "id": "bac", "command_match": "show budget", "label": "Read approved Budget at Completion (BAC)" },
          { "id": "pv", "command_match": "show schedule-plan", "label": "Check planned % complete and Planned Value (PV)" },
          { "id": "ev", "command_match": "show progress-report", "label": "Compare actual verified work % against Actual Cost (AC)" }
        ],
        "command_responses": {
          "show budget": "Approved Project Baseline (BAC): $200,000\nDuration: 10 months",
          "show schedule-plan": "Month 5 Target Completion: 50%\nPlanned Value (PV = 0.50 x $200,000): $100,000",
          "show progress-report": "Verified Deliverables Finished: 40%\nActual Cost Spent (AC): $95,000\nFormula reminder: EV = Actual % Complete x BAC"
        },
        "flag_instruction": "Compute Earned Value (EV) as whole dollars with no commas or $ sign: ORION{EV_<AMOUNT>}."
      }',
      encode(digest(convert_to('ORION{EV_80000}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M22: EVM Forecasting & Variance (CLI Terminal + SHA-256 Flag)
    (
      22,
      'lab-isad-m22-evm-forecasting-cli',
      'EVM Variance, Indices & EAC Forecasting Lab',
      'cli_terminal',
      'Audit the warehouse portal midpoint metrics to compute SPI, CPI, and Estimate at Completion (EAC = BAC / CPI), then submit the flag.',
      '{
        "device": "linux",
        "console_name": "EVM Forecasting Analyzer",
        "prompt_prefix": "analyst@evm-fcst:~$",
        "privileged_prefix": "analyst@evm-fcst:#",
        "suggested_commands": [
          "help",
          "show baseline",
          "show variances",
          "show forecast",
          "clear"
        ],
        "objectives": [
          { "id": "base", "command_match": "show baseline", "label": "Inspect BAC, PV, EV, and AC figures" },
          { "id": "var", "command_match": "show variances", "label": "Verify SV, CV, SPI, and CPI status" },
          { "id": "eac", "command_match": "show forecast", "label": "Calculate EAC = BAC / CPI and projected overrun" }
        ],
        "command_responses": {
          "show baseline": "BAC = $120,000\nPV  = $60,000\nEV  = $48,000\nAC  = $60,000",
          "show variances": "SV  = EV - PV = -$12,000 (Behind Schedule)\nCV  = EV - AC = -$12,000 (Over Budget)\nSPI = EV / PV = 0.80\nCPI = EV / AC = 0.80",
          "show forecast": "Formula: EAC = BAC / CPI -> $120,000 / 0.80\nETC = EAC - AC | VAC = BAC - EAC"
        },
        "flag_instruction": "Forecast verified! Compute EAC = $120,000 / 0.80 with no commas or $ sign: ORION{EAC_<AMOUNT>}."
      }',
      encode(digest(convert_to('ORION{EAC_150000}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M23: Risk Exposure EMV Lab (CLI Terminal + SHA-256 Flag)
    (
      23,
      'lab-isad-m23-risk-exposure-cli',
      'Project Risk Register & EMV Exposure Lab',
      'cli_terminal',
      'Evaluate probability and dollar impact across three project risks to identify the top risk ID and its Expected Monetary Value (EMV), then submit the flag.',
      '{
        "device": "linux",
        "console_name": "Risk Exposure Console",
        "prompt_prefix": "analyst@risk-lab:~$",
        "privileged_prefix": "analyst@risk-lab:#",
        "suggested_commands": [
          "help",
          "show risks",
          "show probability-impact",
          "show ranking",
          "clear"
        ],
        "objectives": [
          { "id": "risks", "command_match": "show risks", "label": "List all three identified rollout risks" },
          { "id": "pi", "command_match": "show probability-impact", "label": "Inspect likelihood and dollar impact values" },
          { "id": "rank", "command_match": "show ranking", "label": "Compute EMV = Probability x Impact for each risk" }
        ],
        "command_responses": {
          "show risks": "RSK-01: Third-party SMS fee rise (Cost)\nRSK-02: Minor UI copy rework (Operational)\nRSK-03: Legacy DB migration failure (Technical)",
          "show probability-impact": "RSK-01: P = 0.20, Impact = $40,000\nRSK-02: P = 0.50, Impact = $20,000\nRSK-03: P = 0.35, Impact = $80,000",
          "show ranking": "EMV(RSK-01) = $8,000\nEMV(RSK-02) = $10,000\nEMV(RSK-03) = 0.35 x $80,000 = $28,000 [PRIORITY 1]\nTotal Portfolio Exposure = $46,000"
        },
        "flag_instruction": "Top exposure confirmed! Combine the Priority 1 risk ID (no hyphen) and EMV amount: ORION{<RSKID>_<EMV>}."
      }',
      encode(digest(convert_to('ORION{RSK03_28000}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M24: Risk Handling & Ethics Quiz
    (
      24,
      'lab-isad-m24-risk-handling-ethics-quiz',
      'Risk Strategies & Professional Ethics Quiz',
      'quiz',
      'Match real project scenarios to Avoid, Mitigate, Transfer, or Accept responses and practice ethical decision-making under deadline pressure.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "im24q1",
            "topic": "Transfer",
            "question": "Buying cyber-breach insurance to shift financial loss to an insurer represents which risk strategy?",
            "options": ["Transfer", "Avoid", "Ignore"],
            "correctIndex": 0,
            "explanation": "Transfer moves financial impact to a third party (though reputation still needs care)."
          },
          {
            "id": "im24q2",
            "topic": "Avoid",
            "question": "Cancelling a high-risk experimental feature entirely so its failure cannot occur is which strategy?",
            "options": ["Avoid", "Accept", "Transfer"],
            "correctIndex": 0,
            "explanation": "Avoid removes the risky activity completely from scope."
          },
          {
            "id": "im24q3",
            "topic": "Mitigate",
            "question": "Running two full data-migration dry runs in staging to cut cutover failure odds is which strategy?",
            "options": ["Mitigate", "Transfer", "Accept"],
            "correctIndex": 0,
            "explanation": "Mitigation proactively lowers likelihood or impact before launch."
          },
          {
            "id": "im24q4",
            "topic": "Residual Risk",
            "question": "What is residual risk inside a living Risk Register?",
            "options": [
              "The smaller risk still remaining after mitigation controls are put in place",
              "Any bug fixed completely two years ago",
              "The total employee headcount"
            ],
            "correctIndex": 0,
            "explanation": "Tracking residual risk ensures leadership approves remaining exposure knowingly."
          },
          {
            "id": "im24q5",
            "topic": "Ethics",
            "question": "A manager asks you to hide a critical security gap from the launch readiness report. What is the right analyst action?",
            "options": [
              "Document verified risk evidence clearly in writing and escalate to the accountable sponsor",
              "Delete the finding silently to keep dashboards green",
              "Turn off audit logs after launch"
            ],
            "correctIndex": 0,
            "explanation": "Honest evidence-based reporting protects users and preserves executive accountability."
          }
        ]
      }',
      null
    ),

    -- M25: End-to-End Master Capstone Audit (CLI Terminal + SHA-256 Flag)
    (
      25,
      'lab-isad-m25-master-capstone-audit',
      'HarborMed End-to-End Master Capstone Audit',
      'cli_terminal',
      'Audit the complete HarborMed Platform blueprint across UML, DFD balancing, midpoint EVM forecasting, and risk reserves to determine projected EAC, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "HarborMed Capstone Auditor",
        "prompt_prefix": "analyst@harbormed:~$",
        "privileged_prefix": "analyst@harbormed:#",
        "suggested_commands": [
          "help",
          "show scope-uml",
          "show dfd-balance",
          "show evm-health",
          "show risk-plan",
          "clear"
        ],
        "objectives": [
          { "id": "uml", "command_match": "show scope-uml", "label": "Confirm UML suite consistency checks" },
          { "id": "dfd", "command_match": "show dfd-balance", "label": "Confirm Context to Level-1 DFD balancing" },
          { "id": "evm", "command_match": "show evm-health", "label": "Check HarborMed CPI and compute EAC = BAC / CPI" },
          { "id": "risk", "command_match": "show risk-plan", "label": "Confirm top risk mitigation plan and owner" }
        ],
        "command_responses": {
          "show scope-uml": "Use Case: Book Appointment <<include>> Verify Login | <<extend>> Apply Insurance (PASS)\nState/Class/Sequence: Appointment ◆— BillingItem | verifyCoverage() matched (PASS)\nComponent/Deploy: Private DB :5432 isolated behind 2 redundant App Nodes (PASS)",
          "show dfd-balance": "Context (0.0): Booking Request IN | Confirmation + Invoice OUT\nLevel-1 (1.0-3.0): Boundary flows identical | Zero black holes/miracles/illegal edges (PASS)",
          "show evm-health": "BAC = $160,000 | PV = $80,000 | EV = $80,000 | AC = $64,000\nSPI = 1.00 (On Schedule) | CPI = 80,000 / 64,000 = 1.25 (Under Budget)\nCompute EAC = BAC / CPI",
          "show risk-plan": "RSK-04 (Insurance API outage): P=0.25 x I=$40,000 = $10,000 EMV -> Mitigate (retry queue + manual fallback), Owner: Integration Lead"
        },
        "flag_instruction": "Capstone audit passed! Submit the projected EAC ($160,000 / 1.25) with no commas or $ sign: ORION{CAPSTONE_<EAC_AMOUNT>}."
      }',
      encode(digest(convert_to('ORION{CAPSTONE_128000}', 'UTF8'), 'sha256'), 'hex')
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
