-- OrionCampus Cybersecurity Class 2 (M17-M32) Full Textbook Lessons & 16 Dedicated Labs
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades all 16 Cybersecurity Class 2 lessons (Phases 5-8, matching exact slugs from 007)
-- with plain-English textbook Markdown lessons, Simple Analogy and Interview Tip callouts,
-- defensive real-world examples (HTTP headers, SPL/KQL, Sigma/YARA concepts, Volatility/KAPE),
-- and seeds 16 dedicated hands-on labs/CTFs (1-to-1).
-- All CTF/CLI flags are stored strictly as SHA-256 hex digests in public.labs.flag_sha256.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade Cybersecurity Class 2 Lessons (M17 - M32)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- M17: Web Security Model: SOP, CORS & CSP
    -- =========================================================================
    (
      17,
      'cyber-m17-web-security-model-sop-cors-csp',
      'Web Security Model: SOP, CORS, Cookies, and CSP',
      $md$## Plain-English Overview

Every modern web application lives inside a browser that simultaneously keeps your bank tab, email tab, and a random news blog open side by side. The browser keeps those sites from interfering with one another using a few foundational guardrails: the **Same-Origin Policy (SOP)**, controlled cross-site sharing (**CORS**), **cookie flags**, and **Content Security Policy (CSP)**. Understanding these boundaries is the starting point for both web auditing and defensive application engineering.

> **Simple Analogy:** Think of every website tab in your browser as a separate apartment behind a locked door. The **Same-Origin Policy** ensures a neighbor cannot wander in and read your mail. **CORS** is a signed guest pass letting one trusted neighbor pick up a specific parcel from your lobby. **CSP** is a house rule listing exactly which delivery companies are allowed to drop packages inside.

## How It Works Step-by-Step

1. **Define an Origin precisely.** Two URLs share the same origin only when **scheme** (`https`), **host** (`app.example.org`), and **port** (`443`) match identically. Changing any single piece creates a different origin.
2. **Apply CORS carefully with explicit allow-lists.** Never reflect arbitrary request `Origin` headers back inside `Access-Control-Allow-Origin` when `Access-Control-Allow-Credentials: true` is enabled—otherwise third-party sites can read signed-in responses.
3. **Harden session cookies by default.** Set `HttpOnly` (hides cookie from browser JavaScript), `Secure` (sends cookie strictly over HTTPS), and `SameSite=Lax` or `Strict` (blocks accidental cross-site cookie attachment).
4. **Enforce Content Security Policy (CSP).** Use CSP headers to restrict trusted script, style, image, and iframe origins so even an unexpected injection bug has sharply reduced blast radius.
5. **Pair headers with Strict Transport Security.** `Strict-Transport-Security` (HSTS) reminds browsers to speak exclusively over HTTPS on repeat visits.

| Header / Attribute | Core Security Role | Safe Baseline Setting |
| --- | --- | --- |
| **Same-Origin Policy** | Isolates tabs by scheme + host + port | Enforced automatically by browsers |
| **CORS** | Grants selective cross-origin reads | Exact trusted origin allow-list only |
| **Cookie Flags** | Shields session tokens | `HttpOnly; Secure; SameSite=Lax` |
| **CSP** | Limits allowed scripts and frames | Explicit origins + `frame-ancestors 'none'` |

## Real-World Commands / Configuration Example

Inspect live HTTP security headers cleanly on any authorized staging endpoint using `curl -I`:

```bash
# Review response headers on an authorized staging app
curl -sI https://staging.example.org/login | grep -iE "content-security|strict-transport|access-control|set-cookie"

# Recommended baseline defensive response headers
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
Set-Cookie: session_id=REDACTED; HttpOnly; Secure; SameSite=Lax
Access-Control-Allow-Origin: https://app.example.org
```

> **Interview Tip:** Interviewers routinely ask: "Are `https://app.example.com` and `https://api.example.com` the **same origin**?" Answer firmly: **no**—different subdomains have different hosts, so browsers treat them as cross-origin and require properly scoped **CORS** headers for JavaScript `fetch` calls to read responses.$md$,
      '["Browser origins are defined by the exact combination of scheme, host, and port.","The Same-Origin Policy isolates unrelated browser tabs by default; CORS selectively permits trusted cross-origin reads.","Never pair reflected wildcard CORS origins with credentialed responses.","Protect session cookies with HttpOnly, Secure, and SameSite flags consistently.","A tight Content Security Policy (including frame-ancestors) limits both script execution and framing risk."]'
    ),

    -- =========================================================================
    -- M18: SQL & NoSQL Injection
    -- =========================================================================
    (
      18,
      'cyber-m18-sql-nosql-injection',
      'SQL & NoSQL Injection: Root Causes and Permanent Fixes',
      $md$## Plain-English Overview

Query injection remains one of the highest-impact web flaws because it strikes directly at the database holding customer records, credentials, and business logic. Whether an app uses relational **SQL** (PostgreSQL, MySQL, SQL Server) or document **NoSQL** (MongoDB), injection happens for the exact same conceptual reason: **untrusted user input gets merged directly into database command structure** instead of being passed strictly as typed data.

> **Simple Analogy:** Imagine a mail clerk following a printed instruction slip: "Find the file belonging to ____." When user data sits safely inside a sealed envelope labeled **Name**, the clerk simply looks up that text. When raw user notes get pasted onto the instruction lines themselves, unexpected keywords rewrite the order completely.

## How It Works Step-by-Step

1. **Recognize the difference between data and query structure.** In SQL, dynamic string building blurs the line between keywords (`SELECT`, `WHERE`) and values (`email`). In NoSQL JSON APIs, accepting raw unvalidated nested objects lets query operators sneak in where plain strings were expected.
2. **Understand how defenders test safely in labs.** Auditors compare normal versus unexpected characters or delayed/boolean responses conceptually inside authorized staging environments—never touching live customer tables.
3. **Fix SQL injection permanently with parameterized queries.** Prepared statements compile the query skeleton first and bind user inputs separately as typed parameters.
4. **Fix NoSQL injection with strict schema validation.** Enforce that login fields (`email`, `password`) are strictly plain strings (`typeof === "string"`), rejecting unexpected objects or operators cleanly with HTTP 400.
5. **Protect dynamic sorting and column choices with allow-lists.** Parameters cover values, not table or column names; map user sort choices explicitly (`newest` -> `created_at DESC`) via a safe allow-list.

| Database Style | Common Root Cause | Permanent Defensive Fix |
| --- | --- | --- |
| **SQL (PostgreSQL / MySQL)** | Concatenating raw strings into queries | Parameterized queries / ORM bindings |
| **NoSQL (Document / JSON)** | Passing unvalidated JSON objects straight into filters | Strict type checks + explicit field schemas |
| **Dynamic Sort / Columns** | Interpolating user-controlled column names | Hard-coded server-side allow-list mapping |
| **DB Account Layer** | App connects with superuser privileges | Least-privilege role scoped to needed tables |

## Real-World Commands / Configuration Example

Side-by-side defensive validation patterns in TypeScript (NoSQL/JSON) and SQL allow-listing:

```typescript
// Enforce strict string types on JSON login bodies before querying a document DB
if (typeof body.email !== "string" || typeof body.password !== "string") {
  return Response.json({ error: "Invalid credentials format." }, { status: 400 });
}

// Map dynamic sort parameters via an explicit allow-list (never raw user strings)
const SORT_ALLOW_LIST: Record<string, string> = {
  newest: "created_at DESC",
  title: "title ASC",
};
const orderClause = SORT_ALLOW_LIST[String(req.sort)] ?? "created_at DESC";
```

> **Interview Tip:** A classic AppSec interview question asks: "Does switching from SQL to a NoSQL database eliminate injection?" Answer clearly: **no**—any query interpreter that blends untrusted input structure with query operators (including JSON APIs feeding MongoDB) can suffer injection unless you enforce **strict input schemas and typed bindings**.$md$,
      '["Both SQL and NoSQL injection occur when untrusted user input alters database command structure.","SQL injection is eliminated permanently by parameterized queries (prepared statements).","NoSQL operator injection is stopped by validating that incoming JSON fields are strictly expected primitive types.","Use hard-coded server-side allow-lists for dynamic table names, column names, and sort directions.","Combine safe queries with least-privilege database roles and continuous automated code review."]'
    ),

    -- =========================================================================
    -- M19: XSS, CSRF, Clickjacking & DOM Flaws
    -- =========================================================================
    (
      19,
      'cyber-m19-xss-csrf-clickjacking-dom-flaws',
      'XSS, CSRF, Clickjacking & DOM Security',
      $md$## Plain-English Overview

Client-side web flaws target the **user's browser** instead of the database directly. **Cross-Site Scripting (XSS)** lets untrusted content run unintended JavaScript inside a victim's browser tab. **Cross-Site Request Forgery (CSRF)** tricks a signed-in browser into sending an unwanted action silently. **Clickjacking** overlays an invisible frame over a decoy button. Mastering safe encoding, modern cookies, and strict browser headers prevents all three classes cleanly.

> **Simple Analogy:** Think of a school bulletin board. **XSS** is someone sneaking an official-looking note onto the board that tells every reader to hand over their locker pass. **CSRF** is handing a pre-signed permission slip to a busy parent who does not notice what they dropped in the mailbox. **Clickjacking** is taping a clear sheet over a real "Delete Account" switch labeled "Claim Free Sticker."

## How It Works Step-by-Step

1. **Separate the three XSS types cleanly.** **Reflected** arrives inside a single request/response, **Stored** saves untrusted text into a database shown to later visitors, and **DOM-based** happens when client JavaScript writes untrusted data into unsafe HTML sinks.
2. **Prevent XSS with context-aware encoding and safe DOM APIs.** Prefer automatic framework escaping (React JSX text nodes) and safe properties (`textContent`) over unsafe raw HTML insertion (`innerHTML` or un-sanitized HTML rendering).
3. **Add Content Security Policy (CSP) as defense in depth.** Even if a bug slips through review, strict CSP limits allowed script sources and blocks unauthorized inline execution.
4. **Stop CSRF using SameSite cookies + anti-CSRF tokens.** Modern `SameSite=Lax` or `Strict` cookies block cross-site POST attachment, and unpredictable server-validated CSRF tokens protect sensitive state-changing forms even on older clients.
5. **Prevent Clickjacking with `frame-ancestors`.** Sending `Content-Security-Policy: frame-ancestors 'none'` stops untrusted sites from embedding sensitive dashboards inside invisible iframes.

| Client-Side Flaw | Core Mechanism | Primary Permanent Defense |
| --- | --- | --- |
| **Reflected / Stored XSS** | Server renders unescaped user text as HTML/script | Context-aware output encoding + strict CSP |
| **DOM-based XSS** | Client JS inserts untrusted text into HTML sinks | Use `textContent` / safe templating, sanitize HTML |
| **CSRF** | Browser auto-attaches cookies to forged requests | `SameSite` cookies + server-validated CSRF tokens |
| **Clickjacking** | Hidden iframe tricks user into clicking real buttons | CSP `frame-ancestors 'none'` (or allow-list) |

## Real-World Commands / Configuration Example

Compare safe browser DOM rendering against risky HTML string writing, plus defensive response headers:

```javascript
// SAFE: treats user input strictly as plain text (never executes markup)
const banner = document.getElementById("greeting");
banner.textContent = `Welcome back, ${userDisplayName}`;

// Defensive header policy blocking framing and untrusted script origins
// Content-Security-Policy: default-src 'self'; script-src 'self'; frame-ancestors 'none'
// Set-Cookie: sid=REDACTED; HttpOnly; Secure; SameSite=Lax
```

> **Interview Tip:** Interviewers love asking: "How do **XSS** and **CSRF** differ?" Give a crisp two-sentence contrast: **XSS** runs unauthorized JavaScript *inside* the trusted site's browser context (and can read data or bypass CSRF tokens). **CSRF** forces a signed-in user's browser to *send* an unwanted state-changing request from another origin using automatically attached cookies.$md$,
      '["XSS runs untrusted script in a victim browser context and comes in reflected, stored, and DOM-based forms.","Use context-aware output encoding and safe DOM APIs like textContent instead of raw HTML sinks.","Defend against CSRF with SameSite cookies combined with unpredictable server-side anti-CSRF tokens.","Stop clickjacking cleanly by sending Content-Security-Policy: frame-ancestors none.","CSP reduces XSS blast radius as defense in depth, complementing proper output encoding rather than replacing it."]'
    ),

    -- =========================================================================
    -- M20: IDOR, SSRF, XXE, File Upload & API/GraphQL
    -- =========================================================================
    (
      20,
      'cyber-m20-idor-ssrf-xxe-file-upload-api-graphql',
      'IDOR, SSRF, XXE, File Upload & API/GraphQL Security',
      $md$## Plain-English Overview

Modern apps talk through hundreds of REST and GraphQL API endpoints—fetching invoices, generating link previews, importing XML documents, and storing profile uploads. When servers forget to check **who owns an object**, **where an outbound URL points**, **what an XML parser expands**, or **what kind of file arrived**, simple features turn into severe data leaks.

> **Simple Analogy:** Handing a coat-check ticket numbered `104` to a clerk should not let you swap the number to `105` and walk out with someone else's jacket (**IDOR**). Asking a hotel concierge to run inside the staff-only vault to fetch a photo for you illustrates **SSRF**. Checking IDs and strict destination rules keeps every door honest.

## How It Works Step-by-Step

1. **Enforce object-level authorization on every request (prevent IDOR / BOLA).** Never trust a numeric ID or UUID supplied by the browser alone; verify `record.owner_id === authenticatedUser.id` (or explicit admin role) inside the database query or policy.
2. **Restrict outbound server requests (prevent SSRF).** When a server fetches user-supplied URLs (webhooks, previews), validate schemes (`https` only), resolve DNS, and block private/loopback/cloud-metadata IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`).
3. **Disable external entities in XML parsers (prevent XXE).** Turn off DTDs and external entity resolution in parser settings, or prefer simpler JSON schemas when XML is unnecessary.
4. **Harden file uploads strictly.** Validate actual file contents/magic bytes (not just filename extensions), enforce size limits, generate random server filenames, strip risky metadata, and serve uploads from a separate sandboxed storage domain without script execution.
5. **Apply API and GraphQL hygiene.** Return only needed fields (avoid over-exposure), enforce pagination, rate limiting, and GraphQL query depth/complexity limits to prevent runaway queries.

| Flaw | Root Cause | Primary Fix |
| --- | --- | --- |
| **IDOR / BOLA** | Missing ownership check on requested record ID | Check `user_id` ownership server-side on every call |
| **SSRF** | Server fetches arbitrary user-supplied URLs | Allow-list hosts + block private/metadata IPs |
| **XXE** | XML parser processes external entities/DTDs | Disable DTDs & external entity expansion |
| **Risky Upload** | Blindly trusting filename or serving from app origin | Content validation, random names, isolated CDN/bucket |
| **GraphQL Abuse** | Unbounded nested queries & missing field auth | Depth/cost limits + per-field authorization |

## Real-World Commands / Configuration Example

A clean server-side ownership check pattern and safe outbound URL validation checklist:

```typescript
// SAFE IDOR/BOLA prevention: scope query directly to authenticated user.id
const { data: invoice } = await supabase
  .from("invoices")
  .select("id, total_cents, status")
  .eq("id", requestedInvoiceId)
  .eq("user_id", authenticatedUser.id)
  .maybeSingle();

if (!invoice) {
  return Response.json({ error: "Invoice not found." }, { status: 404 });
}
```

```text
# Safe Outbound URL Checklist (SSRF Mitigation)
1. Permit HTTPS scheme only (block file://, gopher://, ftp://)
2. Reject loopback (127.x), RFC 1918 private IPs, and metadata (169.254.169.254)
3. Require short timeouts and disable automatic redirect following to private ranges
```

> **Interview Tip:** Interviewers frequently ask: "Do random UUIDs eliminate **IDOR**?" Answer carefully: **no**—UUIDs make guessing harder, but they are *not* access control. Links leak in logs, emails, and referrer headers, so you **must always enforce server-side ownership checks** on every API endpoint.$md$,
      '["IDOR/BOLA happens whenever APIs fail to verify ownership of the requested object server-side; UUIDs alone do not fix it.","Mitigate SSRF with strict HTTPS allow-lists and blocking private, loopback, and cloud metadata IP destinations.","Disable DTDs and external entities inside XML parsers to prevent XXE risks.","Validate uploaded file contents, assign random storage names, enforce size caps, and isolate downloads on separate domains.","Protect REST and GraphQL APIs with explicit field exposure, pagination, rate limits, and query depth caps."]'
    ),

    -- =========================================================================
    -- M21: Bug Bounty Recon with ffuf, Nuclei & JS Deobfuscation
    -- =========================================================================
    (
      21,
      'cyber-m21-bug-bounty-recon-ffuf-nuclei-js',
      'Bug Bounty Scoping, Asset Inventory & Code Review',
      $md$## Plain-English Overview

Whether you participate in an authorized bug bounty program or maintain your own company's attack surface, **reconnaissance** means building an accurate, respectful inventory of exposed assets, public routes, and forgotten endpoints before doing deeper review. Great hunters and defenders value **discipline and signal over noisy scanning**: respecting strict scope, keeping traffic gentle, validating every alert manually, and reading public client-side JavaScript thoughtfully.

> **Simple Analogy:** Think of a building safety inspector checking a campus. Instead of sprinting through every hallway shaking locked doors randomly, they start with the official site map, read the public lobby directory, and quietly note any propped-open side exits that need maintenance.

## How It Works Step-by-Step

1. **Read program scope and safe-harbor rules first.** Confirm exact in-scope domains, wildcard boundaries, forbidden destructive checks, and maximum requests per second before touching a single URL.
2. **Build a structured asset inventory.** Group discovered subdomains, API versions, and staging references inside clean notes—immediately dropping out-of-scope third-party SaaS hosts.
3. **Avoid blind automated noise.** Tools like **ffuf** (directory/route discovery) or **Nuclei** (template checks) generate false positives and heavy load if run blindly; tune gentle rate limits and confirm findings manually.
4. **Review client-side JavaScript bundles read-only.** Formatting minified frontend code often reveals undocumented API paths, deprecated beta flags, or overly verbose comments that defenders should audit and remove.
5. **Write crisp, developer-friendly reports.** Every useful finding states impact plainly, exact authorized steps to reproduce, affected scope, and concrete remediation advice.

| Phase | Defensive / Authorized Goal | Quality Habit |
| --- | --- | --- |
| **Scoping** | Verify legal boundaries | Double-check exclusions and rate caps |
| **Inventory** | Catalog owned hosts & APIs | Track shadow/forgotten staging domains |
| **Triage** | Verify scanner/template alerts | Confirm manually; discard false positives |
| **JS Review** | Audit public frontend bundles | Confirm zero secrets or internal admin routes ship |
| **Reporting** | Help engineers fix cleanly | Plain-English risk + exact recommended fix |

## Real-World Commands / Configuration Example

Check how defenders audit their own public build artifacts locally and document scope boundaries safely:

```bash
# Gentle read-only check of owned asset headers and status codes
curl -sI --max-time 5 https://portal.example.org/robots.txt

# Search a local frontend build folder for accidentally shipped API keys or TODO notes
grep -rnE "(API_SECRET|SERVICE_ROLE|PRIVATE_KEY|TODO: remove auth)" ./dist/ 2>/dev/null
```

```text
# Authorized Testing Discipline Checklist
- Asset explicitly listed in scope?       [YES]
- Rate limit configured gently?         [YES]
- Zero automated destructive actions?   [YES]
- Findings verified manually?           [YES]
```

> **Interview Tip:** If an interviewer asks: "What separates a trusted bug bounty researcher from a noisy scanner?" Answer clearly: **business-context thinking and manual validation**. Automated tools miss multi-step logic flaws and flood triage queues with false alarms; thoughtful researchers respect scope, verify impact gently, and send crisp, reproducible fixes.$md$,
      '["Always confirm exact program scope, excluded hosts, safe-harbor terms, and gentle rate limits before starting review.","Asset inventory hygiene helps defenders retire forgotten staging servers and exposed legacy APIs early.","Never trust automated template scanner output without calm manual verification.","Reviewing public frontend JavaScript bundles ensures secrets, private keys, and internal routes never leak to browsers.","Clear, concise reports with real impact and practical fix steps earn trust with engineering teams."]'
    ),

    -- =========================================================================
    -- M22: Business Logic & Race Conditions
    -- =========================================================================
    (
      22,
      'cyber-m22-business-logic-race-conditions',
      'Business Logic Flaws & Race Conditions',
      $md$## Plain-English Overview

Automated scanners check syntax—missing headers, old software versions, and malformed inputs. They almost never understand **how your business rules are supposed to work**. **Business logic flaws** let someone skip a payment step, reuse a discount, or alter quantities creatively, while **race conditions** abuse tiny timing windows when two requests check the same database balance at the exact same millisecond before either update finishes.

> **Simple Analogy:** Imagine two people holding duplicate cards linked to one gift card balance of \$50. If the cashier checks "is there \$50 on the card?" for *both* registers at the exact same second—before deducting the first purchase—both orders walk out for \$100 total. Proper **atomic locking** forces the second register to wait until the first transaction finishes.

## How It Works Step-by-Step

1. **List core workflow invariants.** Write down rules that must *never* break: "a coupon works once," "order totals match server prices," "step 3 cannot run before step 2 verifies payment."
2. **Never trust client-supplied prices, roles, or states.** Recompute totals, taxes, discounts, and eligibility exclusively on the server using authoritative database rows.
3. **Recognize TOCTOU (Time-of-Check to Time-of-Use) races.** Checking `balance >= amount` in app memory and updating `balance = balance - amount` in a separate query creates a gap where concurrent requests double-spend.
4. **Close races permanently with atomic database operations.** Use conditional SQL updates inside transactions, row-level locks (`SELECT ... FOR UPDATE`), `UNIQUE` constraints, and **idempotency keys** on checkout/payout endpoints.
5. **Test multi-step state machines intentionally.** Verify in QA that users cannot jump directly to confirmation endpoints, submit negative quantities, or trigger repeated password-reset credits.

| Flaw Pattern | Business Rule Broken | Permanent Fix |
| --- | --- | --- |
| **Client-side price trust** | Customer sets item price/discount | Recompute price purely server-side |
| **Workflow step skip** | Confirm step runs before payment clears | Enforce explicit server-side state transitions |
| **Negative quantity / credit** | Subtraction reverses into balance increase | Strict positive range validation + DB `CHECK` constraints |
| **Race condition (TOCTOU)** | One-time promo/balance used multiple times | Atomic SQL update, transaction locks, `UNIQUE` index |

## Real-World Commands / Configuration Example

Close a classic balance-check race condition cleanly inside PostgreSQL using one atomic conditional update:

```sql
-- SAFE atomic debit: check and update happen in ONE locked database statement
UPDATE public.wallets
   SET balance_cents = balance_cents - $1
 WHERE user_id = $2
   AND balance_cents >= $1
RETURNING balance_cents;

-- Enforce single-use promo redemptions permanently at the schema level
CREATE UNIQUE INDEX IF NOT EXISTS uniq_user_promo
  ON public.promo_redemptions (user_id, promo_code);
```

> **Interview Tip:** Interviewers love asking: "Why can't you fix a payment **race condition** with a loading spinner or disabled button in React?" Answer plainly: **client UI controls only affect polite browser clicks**. Concurrent HTTP requests sent simultaneously bypass frontend UI state completely; real prevention belongs inside **database transactions, atomic updates, and unique constraints**.$md$,
      '["Business logic flaws break intended rules of a workflow even when every individual HTTP request looks syntactically valid.","Never trust client-supplied prices, discounts, user roles, or workflow completion flags.","TOCTOU race conditions happen when checking a value and updating it occur as separate unlocked steps.","Fix races permanently using atomic conditional SQL updates, row locks, idempotency keys, and UNIQUE database constraints.","Add positive-value CHECK constraints in the database schema to block negative-quantity logic surprises."]'
    ),

    -- =========================================================================
    -- M23: HTTP Request Smuggling & Web Cache Attacks
    -- =========================================================================
    (
      23,
      'cyber-m23-http-request-smuggling-cache-attacks',
      'HTTP Request Smuggling & Web Cache Security',
      $md$## Plain-English Overview

Modern websites rarely sit directly on the internet. Requests travel through a **front-end CDN or reverse proxy** before reaching the **back-end application server**. Two subtle architectural flaws happen inside that handoff: **HTTP request smuggling** (when the proxy and backend disagree on where one HTTP message ends and the next begins) and **web cache issues** (when shared caches store private pages or polluted responses and serve them to other visitors).

> **Simple Analogy:** Imagine two clerks reading a continuous roll of printed telegram paper. One clerk counts by *number of letters* while the other stops at *blank lines*. Eventually they split messages at completely different spots, turning the tail of one customer's order into the start of the next person's instruction.

## How It Works Step-by-Step

1. **Understand framing ambiguity conceptually.** Legacy HTTP/1.1 allowed message length to be described using either `Content-Length` or `Transfer-Encoding: chunked`. If front-end and back-end servers handle conflicting headers differently, request boundaries desynchronize.
2. **Modernize proxy-to-origin transport.** Prefer **HTTP/2 end-to-end** (which uses unambiguous binary frame lengths rather than text headers) and reject any ambiguous or duplicate framing headers at the edge proxy.
3. **Separate Web Cache Poisoning from Web Cache Deception:**
   - **Cache Poisoning** stores a manipulated shared response under a popular public key so later visitors receive harmful content.
   - **Cache Deception** tricks a CDN into caching a *private* user page (like `/account/profile`) because the URL looked like a static file (`.css` or `.png`).
4. **Mark private responses explicitly.** Always return `Cache-Control: private, no-store` on authenticated or personalized endpoints—never rely solely on file extensions to decide cacheability.
5. **Keep cache keys consistent and minimal.** Ignore unkeyed input headers when generating shared pages so unexpected headers never alter cached output served to other users.

| Issue | What Goes Wrong | Primary Defensive Fix |
| --- | --- | --- |
| **HTTP Request Smuggling** | Front-end and back-end disagree on HTTP/1.1 length | Reject ambiguous headers + use HTTP/2 end-to-end |
| **Web Cache Poisoning** | Unkeyed input alters a shared cached asset | Strict cache keys + ignore unexpected headers |
| **Web Cache Deception** | Private user page gets saved in public CDN cache | Set `Cache-Control: private, no-store` + exact route rules |

## Real-World Commands / Configuration Example

Inspect caching headers safely on an authorized endpoint and review safe nginx/CDN cache-control defaults:

```bash
# Confirm private account pages cannot be stored by shared proxies/CDNs
curl -sI https://app.example.org/dashboard | grep -iE "cache-control|vary|age|x-cache"

# Expected safe policy for any authenticated response
Cache-Control: private, no-store, max-age=0
Vary: Cookie, Authorization
```

```nginx
# Reject conflicting framing at reverse proxy and normalize cleanly
proxy_http_version 1.1;
proxy_set_header Connection "";
# Prefer explicit origin cache rules: never cache /api/* or /dashboard/* by extension
```

> **Interview Tip:** Interviewers frequently test: "What is the clear difference between **web cache poisoning** and **web cache deception**?" Answer succinctly: in **poisoning**, an attacker puts bad content into a shared cache entry served to *other* users; in **deception**, an attacker tricks the cache into saving a victim's *private* authenticated page so it can be viewed later.$md$,
      '["HTTP request smuggling occurs when a front-end proxy and back-end server parse message boundaries differently.","Enforcing unambiguous HTTP/2 end-to-end and rejecting duplicate framing headers eliminates smuggling classes cleanly.","Web cache poisoning alters shared cached content; web cache deception stores private user data inside shared caches.","Always return Cache-Control: private, no-store on authenticated pages rather than relying on URL extensions.","Keep CDN cache rules explicit by route path and ignore unkeyed request headers when rendering shared pages."]'
    ),

    -- =========================================================================
    -- M24: SSTI, Deserialization, Prototype Pollution & White-Box Source Auditing
    -- =========================================================================
    (
      24,
      'cyber-m24-ssti-deserialization-prototype-pollution-whitebox',
      'SSTI, Deserialization, Prototype Pollution & White-Box Auditing',
      $md$## Plain-English Overview

High-severity server bugs often arise when applications turn **untrusted user text into executable templates, live objects, or shared JavaScript prototypes**. **White-box source auditing** gives defenders and reviewers an enormous advantage: instead of guessing blindly from outside the website, you open the repository and trace inputs cleanly from HTTP routes (**sources**) straight to sensitive functions (**sinks**).

> **Simple Analogy:** Black-box testing is trying to diagnose a strange kitchen rattle from outside the closed door. **White-box auditing** turns on the lights, spreads the blueprint on the table, and traces every pipe from the street valve straight to the faucet.

## How It Works Step-by-Step

1. **Prevent Server-Side Template Injection (SSTI).** Never concatenate user input directly inside template source strings. Pass user strings strictly as template *context variables* with auto-escaping turned on.
2. **Avoid unsafe deserialization of untrusted bytes.** Native binary serializers in Java, Python (`pickle`), or PHP can trigger unintended code behavior while unpacking arbitrary objects. Prefer simple, data-only formats like **JSON** validated against strict schemas.
3. **Stop JavaScript Prototype Pollution.** When merging untrusted JSON payloads into objects, reject reserved keys (`__proto__`, `constructor`, `prototype`), use `Object.create(null)` for lookup maps, or validate keys with strict allow-lists.
4. **Run methodical white-box source audits.**
   - Map authentication middleware and route definitions first.
   - Identify every **source** (query params, JSON bodies, headers, uploaded files).
   - Trace each value toward dangerous **sinks** (SQL execution, template rendering, shell calls, file reads, redirects).
5. **Pair manual reviews with automated SAST.** Static analyzers catch obvious risky API calls quickly while human reviewers verify authorization logic and architecture.

| Flaw Class | Risky Pattern | Safe Alternative |
| --- | --- | --- |
| **SSTI** | Rendering raw user text as a template string | Pass user text as escaped data variables only |
| **Unsafe Deserialization** | Unpacking untrusted binary objects (`pickle`/native) | Schema-validated JSON / protobuf data formats |
| **Prototype Pollution** | Deep-merging untrusted JSON blindly | Block `__proto__` / `constructor` / `prototype` keys |
| **Dynamic Eval** | Calling `eval()` or shell wrappers on input | Explicit typed parsers and safe library APIs |

## Real-World Commands / Configuration Example

A safe JSON key-filter helper in JavaScript plus a read-only white-box audit search highlighting risky sinks for manual review:

```bash
# White-box static triage: locate potentially risky sinks inside src/ for manual review
grep -rnE "(eval\(|innerHTML|pickle\.loads|dangerouslySetInnerHTML|execSync)" ./src/
```

```javascript
// Safe key allow-list before copying user-supplied JSON fields
const ALLOWED_KEYS = new Set(["theme", "locale", "pageSize"]);
const cleanPrefs = Object.create(null);

for (const key of Object.keys(userInput)) {
  if (ALLOWED_KEYS.has(key)) {
    cleanPrefs[key] = userInput[key];
  }
}
```

> **Interview Tip:** Interviewers love asking: "Why should developers avoid Python `pickle` on untrusted network data?" Answer plainly: **`pickle` is not a pure data format**—unpickling executes instructions embedded in the byte stream. Always use **JSON** (with schema validation) when exchanging data across untrusted boundaries.$md$,
      '["SSTI occurs when untrusted input is compiled as template code instead of being passed as data variables.","Unsafe deserialization allows crafted object streams to trigger unintended actions; use schema-validated JSON instead.","Prototype pollution corrupts shared JavaScript object prototypes during unsafe recursive merges.","White-box source code auditing traces untrusted sources systematically to sensitive execution sinks.","Combine automated SAST scans with human review of auth checks, templates, merges, and parsers."]'
    ),

    -- =========================================================================
    -- M25: SIEM Engineering with Splunk SPL & Elastic KQL
    -- =========================================================================
    (
      25,
      'cyber-m25-siem-engineering-splunk-spl-elastic-kql',
      'SIEM Engineering with Splunk SPL & Elastic KQL',
      $md$## Plain-English Overview

A busy company produces millions of firewall, laptop, cloud, and login log lines every single day. No human can read ten separate consoles at once. A **SIEM (Security Information and Event Management)** platform collects those streams into one searchable warehouse, normalizes timestamps and field names, and lets SOC engineers write sharp **Splunk SPL** or **Elastic KQL** queries that turn oceans of noise into crisp, actionable alerts.

> **Simple Analogy:** Think of a modern airport control tower. Radar, weather stations, runway sensors, and gate schedules all speak different formats, yet the tower combines them onto one synchronized UTC map so controllers spot a conflict long before planes cross paths.

## How It Works Step-by-Step

1. **Normalize every log source before writing alerts.** Store timestamps in **UTC**, map vendor quirks into shared fields (`src_ip`, `user`, `host`, `action`), and verify clocks stay synced via **NTP**.
2. **Start broad, filter noise, then aggregate.** In Splunk **SPL**, pipe filters into `stats count by ...` to spot bursts immediately. In Elastic **KQL**, combine concise field conditions with `and` / `or` and inspect visualizations by time bucket.
3. **Measure alert fidelity relentlessly.** Track true positives versus false positives for every scheduled rule. A noisy rule ignored by analysts is worse than no rule at all because it hides real warnings.
4. **Separate hot investigation data from cold archive storage.** Keep recent 30–90 days fast and searchable for daily triage while archiving older audit logs cheaply to meet compliance retention.
5. **Version-control detection queries as code.** Store queries, owners, thresholds, and test notes in Git so edits are peer-reviewed cleanly.

| Platform | Query Language | Strength | Typical Starting Pattern |
| --- | --- | --- | --- |
| **Splunk** | **SPL** (piped commands) | Rich aggregation & flexible reporting | `index=auth action=failure \| stats count by user, src_ip` |
| **Elastic / Kibana** | **KQL** (field filters) | Fast search across large JSON indices | `event.category: "authentication" and event.outcome: "failure"` |
| **Both** | Normalized UTC schema | Cross-tool incident correlation | Join endpoint, firewall, and identity events by user/time |

## Real-World Commands / Configuration Example

Compare the exact same defensive failed-login investigation written in **Splunk SPL** and **Elastic KQL**:

```spl
# Splunk SPL: Spot accounts with repeated login failures in 15 minutes
index=auth event_type=login status=failure earliest=-15m
| stats count as failures values(src_ip) as sources by user
| where failures >= 5
| sort - failures
```

```kql
# Elastic KQL: Filter failed sign-ins on external sources for rapid triage
event.category: "authentication" and event.outcome: "failure" and not source.ip: 10.0.0.0/8
```

> **Interview Tip:** Interviewers often ask: "What is the #1 sign of poor **SIEM engineering**?" Answer confidently: **alert fatigue caused by un-tuned rules and missing log normalization**. Good SIEM teams collect *high-signal* logs in unified UTC schemas and regularly retire or narrow noisy alerts so real threats stand out immediately.$md$,
      '["A SIEM unifies firewall, endpoint, identity, and cloud logs onto one searchable timeline synchronized in UTC via NTP.","Schema normalization maps differing vendor names into consistent fields so cross-source correlation works smoothly.","Splunk SPL uses piped search-and-aggregate commands; Elastic KQL uses concise structured field expressions.","Measure alert precision continuously so noisy false positives never bury genuine security incidents.","Tier storage between fast hot search indices for triage and affordable cold archives for long-term retention."]'
    ),

    -- =========================================================================
    -- M26: Sysmon & ETW Endpoint Telemetry
    -- =========================================================================
    (
      26,
      'cyber-m26-sysmon-etw-endpoint-telemetry',
      'Sysmon & ETW Endpoint Telemetry',
      $md$## Plain-English Overview

Default Windows logs tell you a user logged in or a service stopped, but they rarely tell you *which program launched another program*, *what exact command line ran*, or *which process queried a suspicious domain*. **Sysmon** (System Monitor) and **ETW** (Event Tracing for Windows) close that blind spot—giving SOC teams crisp, structured host telemetry while keeping storage balanced.

> **Simple Analogy:** Basic building logs tell you someone drove through the parking gate. **Sysmon** records the make of the car, the driver's badge, which side door they unlocked, and which phone number they dialed immediately after stepping inside.

## How It Works Step-by-Step

1. **Understand what high-value telemetry looks like.** Focus first on **Process Creation** (full command line, file hash, parent process), **Network Connections** (owning process + destination IP/port), and **DNS Queries** (which process resolved a domain).
2. **Adopt a curated, allow-listed Sysmon config.** Recording *every* harmless OS file write floods disk and SIEM budgets. Start from a respected community baseline and tune out verified noisy internal agents carefully.
3. **Appreciate why ETW matters beneath the surface.** **ETW** is Windows' built-in high-speed telemetry pipeline powering modern EDRs, script logging, and runtime visibility across user and kernel subsystems.
4. **Correlate parent-child process trees cleanly.** Reviewing `ParentImage` alongside `Image` quickly highlights unusual execution chains that warrant closer inspection.
5. **Protect telemetry integrity.** Forward Sysmon and ETW events straight to your SIEM using locked-down agents so analysts keep trustworthy timelines even if an endpoint degrades.

| Telemetry Category | Key Context Captured | Why Defenders Rely On It |
| --- | --- | --- |
| **Process Creation** | Executable path, hash, command line, parent | Reveals how programs actually launched |
| **Network Connection** | Owning PID/image + remote IP/port | Links strange traffic directly to an app |
| **DNS Query** | Process image + queried domain name | Spots unexpected domain lookups fast |
| **ETW Runtime Streams** | Script/runtime/OS tracing events | Adds deep behavioral context for EDR/SOC |

## Real-World Commands / Configuration Example

Inspect active Sysmon configuration health and query recent process-creation events safely in PowerShell:

```powershell
# Verify Sysmon service is running and review recent Process Create events
Get-Service Sysmon64 -ErrorAction SilentlyContinue | Select-Object Name, Status

# View the 5 latest Sysmon operational events (read-only)
Get-WinEvent -LogName "Microsoft-Windows-Sysmon/Operational" -MaxEvents 5 |
  Select-Object TimeCreated, Id, Message
```

> **Interview Tip:** Interviewers love asking: "Why is **filtering** Sysmon configurations so important before deploying across 5,000 laptops?" Answer directly: unfiltered telemetry creates huge **CPU, disk, and SIEM ingestion costs** while drowning analysts in routine OS noise. Curated configs preserve high-signal visibility (processes, network, DNS) at a fraction of the volume.$md$,
      '["Sysmon enriches default Windows logging with full command lines, hashes, parent processes, network sockets, and DNS context.","ETW provides Windows built-in, high-performance runtime telemetry used widely by modern EDR platforms.","Always deploy curated, tuned Sysmon configs rather than logging every harmless background OS event.","Reviewing parent-child process relationships turns raw execution lists into clear investigative stories.","Forward endpoint telemetry continuously to centralized storage to protect timeline integrity."]'
    ),

    -- =========================================================================
    -- M27: MITRE ATT&CK, Kill Chain & Diamond Model
    -- =========================================================================
    (
      27,
      'cyber-m27-mitre-attack-kill-chain-diamond-model',
      'MITRE ATT&CK, Cyber Kill Chain & Diamond Model',
      $md$## Plain-English Overview

When a SOC analyst, cloud engineer, and executive discuss an incident, vague phrases like "bad hackers got in" slow everyone down. Three complementary frameworks give teams a shared, calm vocabulary: the **Cyber Kill Chain** (high-level attack stages), **MITRE ATT&CK** (a structured matrix of adversary tactics and behaviors), and the **Diamond Model** (linking adversary, capability, infrastructure, and victim cleanly).

> **Simple Analogy:** Think of emergency responders arriving at a city incident. Rather than shouting "trouble downtown," everyone reads the exact same **grid map** (**MITRE ATT&CK**), tracks the **timeline sequence** (**Kill Chain**), and logs the **four core case facts** on one index card (**Diamond Model**).

## How It Works Step-by-Step

1. **Use the Cyber Kill Chain for high-level stage thinking.** It models intrusions sequentially from early reconnaissance and delivery through execution, persistence, and final objectives—reminding defenders that breaking *any* early link stops the outcome.
2. **Use MITRE ATT&CK for practical detection coverage.** ATT&CK organizes real-world behavior under parent **tactics** (such as Initial Access, Execution, and Defense Evasion). Overlay your current SIEM rules onto the matrix to highlight genuine visibility gaps.
3. **Use the Diamond Model to pivot investigations.** Every intrusion event connects four vertices: **Adversary**, **Capability**, **Infrastructure**, and **Victim**. Discovering one new domain or capability lets analysts search for connected activity calmly.
4. **Pick the right tool for the question.** Use ATT&CK for engineering detection roadmaps, Kill Chain for explaining defense-in-depth to leadership, and Diamond Model for structuring threat-intel case notes.
5. **Avoid checklist theater.** Mapping 100 alerts to framework tags means nothing unless each gap drives a real logging upgrade, hardening change, or tested detection.

| Framework | Core Strength | Best Everyday Use |
| --- | --- | --- |
| **Cyber Kill Chain** | Linear sequence of stages | Executive communication & breaking chains early |
| **MITRE ATT&CK** | Shared tactic/behavior catalog | Measuring SOC detection coverage & blind spots |
| **Diamond Model** | 4-vertex relationship card | Structuring threat intel & pivoting investigations |

## Real-World Commands / Configuration Example

A concise incident summary note linking all three frameworks together without unnecessary jargon:

```yaml
incident_id: INC-2026-042
high_level_tactics:
  - Initial Access
  - Execution
  - Collection
kill_chain_stage_contained: Delivery / Execution (blocked before objective)
diamond_model:
  adversary: Unattributed external sender
  capability: Spoofed invoice phishing email
  infrastructure: 198.51.100.44 (mail relay)
  victim: Finance workstation fleet
action_item: Enforce DMARC reject policy and verify endpoint alert tuning
```

> **Interview Tip:** Interviewers frequently ask: "How do you actually *use* **MITRE ATT&CK** as a SOC analyst?" Answer practically: **we map alerts and log sources against ATT&CK tactics to locate blind spots**, test whether our rules fire reliably for high-priority behaviors, and prioritize new telemetry where coverage is missing.$md$,
      '["The Cyber Kill Chain views intrusions as sequential stages where interrupting any early link stops harm.","MITRE ATT&CK organizes real adversary behaviors by parent tactic so teams measure detection coverage consistently.","The Diamond Model connects Adversary, Capability, Infrastructure, and Victim to organize investigations and pivots.","Use frameworks to drive concrete logging, hardening, and detection improvements rather than decorative labeling.","Shared vocabulary lets SOC engineers, responders, and executives align clearly during high-stress incidents."]'
    ),

    -- =========================================================================
    -- M28: YARA, Sigma Rule Authoring & SOAR
    -- =========================================================================
    (
      28,
      'cyber-m28-yara-sigma-rule-authoring-soar',
      'YARA, Sigma Rule Authoring & SOAR Automation',
      $md$## Plain-English Overview

Detection engineering turns hard-won investigative lessons into reusable early-warning rules. Two open standards dominate the field: **YARA** (identifying recurring patterns inside files or memory) and **Sigma** (writing vendor-neutral YAML detection rules for log events that convert into Splunk, Elastic, and other SIEM queries). Once rules fire reliably, **SOAR** (Security Orchestration, Automation, and Response) automates repetitive enrichment and ticketing so analysts focus on decisions rather than copy-paste lookups.

> **Simple Analogy:** Think of **YARA** as a botanical field guide matching leaf shapes to identify a plant, **Sigma** as a universal recipe card translated cleanly into any kitchen's appliances, and **SOAR** as a kitchen prep helper who washes the vegetables and sets out bowls before the chef walks in.

## How It Works Step-by-Step

1. **Author portable Sigma rules for log events.** Structure every rule with clear `title`, `description`, `logsource`, `detection` conditions, `falsepositives`, and `level` so teammates can review and tune it safely.
2. **Test every rule against benign traffic before paging anyone.** Replaying historical normal logs reveals noisy triggers immediately; narrow conditions cleanly instead of shipping blind alerts.
3. **Write durable YARA rules for files/artifacts.** Favor stable structural traits and unique combinations rather than fragile file hashes that break after a single byte change.
4. **Automate safe enrichment first in SOAR.** Start with read-only playbooks: gather asset owner, check WHOIS/reputation, pull recent user logins, and open one organized ticket—always keeping **human approval** before destructive actions like wiping or isolating critical servers.
5. **Measure rule lifecycle like software.** Store rules in Git, require peer review, tag owners, and retire outdated rules cleanly.

| Tool / Standard | Target Data | Output / Benefit |
| --- | --- | --- |
| **Sigma** | Structured SIEM & OS logs | Vendor-neutral YAML translated to SPL/KQL/etc. |
| **YARA** | Files, binaries, and memory dumps | Pattern-based artifact identification & hunting |
| **SOAR** | Triggered alerts & case tickets | Automated enrichment, context gathering, consistent response |

## Real-World Commands / Configuration Example

A clean, high-level conceptual **Sigma** rule detecting unusual audit-log clearing, plus a minimal illustrative **YARA** metadata template:

```yaml
title: Windows Security Audit Log Cleared
status: experimental
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 1102
  condition: selection
falsepositives:
  - Approved maintenance rotation scripts
level: high
```

```yara
rule Suspicious_Config_Markers_Example {
    meta:
        description = "Illustrative template matching multiple combined metadata markers"
        author = "OrionCampus SOC"
    strings:
        $marker_a = "INTERNAL_AUDIT_TEST_A" ascii
        $marker_b = "INTERNAL_AUDIT_TEST_B" ascii
    condition:
        all of them
}
```

> **Interview Tip:** Interviewers often ask: "When should you use **SOAR** to isolate a host automatically versus waiting for a human?" Answer thoughtfully: automate **enrichment and ticketing** freely because they are safe and reversible; restrict **automatic containment** to high-confidence, low-false-positive alerts with explicit allow-lists protecting domain controllers and safety-critical systems.$md$,
      '["Sigma keeps log detection rules portable in YAML so teams convert once across Splunk, Elastic, and other SIEMs.","YARA identifies recurring patterns across files and memory more durably than single brittle file hashes.","Always backtest new detections against benign historical logs to cut false positives before enabling alerts.","Use SOAR first for safe read-only enrichment and ticket context; keep human review on disruptive containment steps.","Manage detection rules like production software with Git history, owners, peer review, and scheduled tuning."]'
    ),

    -- =========================================================================
    -- M29: NIST SP 800-61 & 800-86 IR Lifecycle
    -- =========================================================================
    (
      29,
      'cyber-m29-nist-ir-lifecycle',
      'NIST SP 800-61 & 800-86 Incident Response Lifecycle',
      $md$## Plain-English Overview

During a genuine security incident, panic is the enemy of good decisions. Pulling the power cord destroys volatile evidence, while rushing servers back online without fixing the root cause invites a second outage tomorrow. The **NIST SP 800-61** Incident Response Lifecycle (paired with **NIST SP 800-86** forensic integration) gives teams a calm, repeatable playbook from day-one preparation through recovery and honest post-incident improvement.

> **Simple Analogy:** Airline pilots practice calm emergency checklists long before an engine light ever blinks. Everyone knows who flies the plane, who talks to air traffic control, and which step comes next—so stress never turns a manageable warning into a disaster.

## How It Works Step-by-Step

1. **Preparation:** Build contact trees, tested backups, centralized logs, playbooks, and legal/executive escalation paths *before* anything goes wrong.
2. **Detection & Analysis:** Triage alerts, confirm true scope, preserve volatile evidence cleanly, and start a timestamped UTC case log with chain-of-custody notes.
3. **Containment:** Stop ongoing spread calmly—short-term isolation (quarantining an endpoint or revoking a compromised token) buys time without wiping evidence prematurely.
4. **Eradication & Recovery:** Remove the root cause (patch, rotate keys, rebuild infected hosts from trusted images), verify health carefully, restore backups, and heighten monitoring.
5. **Post-Incident Activity (Lessons Learned):** Hold a blameless retrospective documenting timeline, what worked, what slowed response, and concrete fixes with owners and due dates.

| Phase | Primary Goal | Key Output / Habit |
| --- | --- | --- |
| **Preparation** | Ready people, tools, and backups | Tested runbooks & contact roster |
| **Detection & Analysis** | Verify scope & preserve evidence | UTC timeline + hash-verified artifacts |
| **Containment** | Stop spread safely | Isolated host / revoked sessions |
| **Eradication & Recovery** | Fix root cause & restore cleanly | Rebuilt hosts + verified patching |
| **Post-Incident** | Improve resilience permanently | Blameless lessons-learned action list |

## Real-World Commands / Configuration Example

Record a clean **chain-of-custody** entry whenever preserving incident evidence so legal and audit reviews stay airtight:

```text
# Chain of Custody Entry Template (UTC)
Case ID:        INC-2026-042
Artifact:       ws04_security_logs.evtx
SHA-256:        a1b2c3... (recorded immediately on collection)
Collected By:   Analyst Maya K.
Collected At:   2026-12-30T14:22:10Z
Storage:        Read-only evidence vault (access logged)
```

> **Interview Tip:** Interviewers love testing order of operations: "You suspect a server is compromised. Should you immediately reformat it?" Answer clearly: **no**—first contain it safely (network isolation / revoke credentials) and **collect volatile evidence and logs** per NIST SP 800-86 so you find *how* it happened and confirm no other hosts were affected before rebuilding.$md$,
      '["NIST SP 800-61 structures response into Preparation, Detection and Analysis, Containment, Eradication and Recovery, and Post-Incident Activity.","NIST SP 800-86 integrates repeatable forensic collection, examination, analysis, and reporting into response.","Always preserve volatile evidence and record SHA-256 hashes plus chain-of-custody notes before wiping or rebooting.","Containment stops spread without rushing blind eradication; rebuild hosts cleanly only after identifying root cause.","Blameless post-incident reviews turn every stressful event into measurable logging, process, and hardening upgrades."]'
    ),

    -- =========================================================================
    -- M30: Windows Disk Forensics: MFT, USN, Amcache & SRUM
    -- =========================================================================
    (
      30,
      'cyber-m30-windows-disk-forensics-mft-usn-amcache-srum',
      'Windows Disk Forensics: MFT, USN, Amcache, ShimCache, SRUM & BAM',
      $md$## Plain-English Overview

Deleting a file or closing a program rarely erases every trace from a Windows disk. Windows maintains rich internal indexes and performance records purely to stay fast and reliable—and those exact artifacts help **DFIR (Digital Forensics and Incident Response)** analysts reconstruct *what files existed*, *what programs ran*, *when changes occurred*, and *how much data left the network*.

> **Simple Analogy:** Imagine someone tidying a kitchen and throwing away a grocery receipt. Even with the receipt gone, the pantry shelf dust, credit card statement, and dishwasher timer still leave reliable clues that you can cross-check together.

## How It Works Step-by-Step

1. **Always work on verified read-only copies.** Hash the original disk image with SHA-256 and analyze duplicates so original evidence never changes.
2. **Track filesystem history with `$MFT` and `$UsnJrnl`.** NTFS stores metadata (name, size, timestamps) for every file in the **Master File Table (`$MFT`)**, while the **USN Journal (`$UsnJrnl`)** keeps a rolling log of creates, renames, and deletions.
3. **Correlate program execution across multiple artifacts.** Never rely on one lone file! Pair **Prefetch**, **ShimCache** (AppCompatCache), **Amcache**, and **BAM** (Background Activity Moderator) to separate "file merely sat on disk" from "program actually executed."
4. **Measure historical network volume via SRUM.** The **System Resource Usage Monitor (`SRUDB.dat`)** logs per-application bytes sent/received and CPU usage for up to ~30–60 days—ideal for checking data staging and exfiltration scale.
5. **Cross-check timestamps carefully for anomalies.** Remember file copy/archive operations legitimately alter creation versus modification times; correlate disk clues with Windows Event Logs and network telemetry.

| Artifact | Primary Question Answered | Key Forensic Limit |
| --- | --- | --- |
| **`$MFT` / `$UsnJrnl`** | What files existed, moved, or disappeared? | Journal rolls over on busy disks |
| **Amcache / ShimCache** | Was a program present or known to Windows? | ShimCache alone does not always prove execution |
| **Prefetch / BAM** | Did a program actually execute and when? | Prefetch disabled on some server SKUs |
| **SRUM (`SRUDB.dat`)** | Which app moved how many network bytes? | Aggregated periodically (hourly snapshots) |

## Real-World Commands / Configuration Example

Example defensive timeline verification note showing how analysts corroborate multiple Windows artifacts before writing a conclusion:

```text
# Corroborated Disk Artifact Timeline (UTC - WS-04)
13:02:11Z  [$MFT]     archive_tool.exe written to C:\Users\Public\
13:02:45Z  [Prefetch] archive_tool.exe execution count incremented to 1
13:03:02Z  [BAM]      Last execution recorded under local session SID
13:05:19Z  [$UsnJrnl] export_q4.zip created then deleted at 13:14:08Z
13:15:00Z  [SRUM]     Outbound network transfer spike: 142 MB recorded
```

> **Interview Tip:** Interviewers love asking: "Does a single **ShimCache** entry prove a program *executed*?" Answer sharply: **no**—ShimCache records compatibility cache metadata and can include files that were only browsed or queued; always corroborate execution using **Prefetch, BAM, Amcache, Sysmon, or Event Logs** together.$md$,
      '["Always analyze SHA-256 verified read-only forensic copies rather than altering original disk evidence.","NTFS $MFT tracks file records and timestamps while $UsnJrnl records rolling create, rename, and delete history.","Correlate execution across Prefetch, BAM, Amcache, and ShimCache because no single artifact proves every detail alone.","SRUM logs historical per-application network bytes sent and received, helping estimate data transfer scale.","Combine disk artifacts with Event Logs and SIEM timelines to confirm accurate UTC sequences."]'
    ),

    -- =========================================================================
    -- M31: Memory Forensics with Volatility
    -- =========================================================================
    (
      31,
      'cyber-m31-memory-forensics-volatility',
      'Memory Forensics with Volatility',
      $md$## Plain-English Overview

A hard drive shows what was saved on disk, but modern incidents frequently operate largely in **RAM (volatile memory)**—leaving minimal disk footprint behind. **Memory forensics** freezes a live snapshot of RAM before a reboot erases it, letting responders use **Volatility** to inspect running process trees, open network sockets, loaded libraries, and anomalous memory regions calmly offline.

> **Simple Analogy:** A disk image is like reading yesterday's printed newspaper. A **RAM snapshot** is pressing pause on a live movie frame—catching every active conversation, open drawer, and phone call happening right at that second.

## How It Works Step-by-Step

1. **Acquire memory before rebooting or terminating suspicious tasks.** Powering off wipes RAM instantly; capture a raw dump (`mem.raw`) onto external or isolated storage and record its SHA-256 hash.
2. **Identify the exact OS profile / symbols first.** Volatility 3 automatically detects Windows/Linux symbol tables so virtual memory addresses decode cleanly.
3. **Inspect process trees before digging deeper.** Run `windows.pslist` and `windows.pstree` looking for misspelled system names, unexpected parent processes, or binaries running out of unusual folders.
4. **Compare process lists against hidden/scanned structures.** Pair `pslist` with `psscan`, `dlllist`, and `netscan` to catch processes that exited recently, unusual DLL loads, or active unexpected network connections.
5. **Pair memory findings back to disk and SIEM clues.** Memory tells you *what was live*; `$MFT`, Sysmon, and firewall logs complete *when it started* and *which other hosts saw it*.

| Volatility 3 Plugin | What It Reveals | Classic Analyst Check |
| --- | --- | --- |
| **`windows.info`** | OS version, architecture, timestamp | Confirm exact memory image metadata |
| **`windows.pstree`** | Parent-child process hierarchy | Spot unexpected child processes |
| **`windows.netscan`** | Active and closed TCP/UDP sockets | Find unusual remote IPs per PID |
| **`windows.cmdline`** | Arguments used to start processes | Spot odd paths or flags |
| **`windows.malfind`** | Unusual executable memory regions | Review injected/suspicious code pages |

## Real-World Commands / Configuration Example

Run a calm, read-only Volatility 3 triage workflow against an offline lab memory snapshot (`ws04_mem.raw`):

```bash
# 1. Confirm OS details and capture timestamp
vol -f ws04_mem.raw windows.info

# 2. Review parent-child process tree and command lines
vol -f ws04_mem.raw windows.pstree
vol -f ws04_mem.raw windows.cmdline

# 3. Map active network connections straight to owning PIDs
vol -f ws04_mem.raw windows.netscan
```

> **Interview Tip:** Interviewers frequently ask: "Why should **RAM capture** come before a full disk image during an active outage?" Answer cleanly: **order of volatility**—disk contents persist safely across power loss, whereas live memory (open sockets, unlinked modules, transient secrets, and memory-only processes) disappears permanently the moment the machine restarts.$md$,
      '["Capture volatile RAM images before rebooting suspect hosts because memory contents vanish on power loss.","Always record a SHA-256 hash of every memory image to preserve forensic integrity.","Volatility 3 decodes process trees (pstree), command lines (cmdline), sockets (netscan), and anomalous memory pages.","Cross-check active memory findings against disk artifacts and SIEM logs to verify full incident timelines.","Look for misspelled system names, odd parent-child pairs, and unexpected listening/outbound PIDs."]'
    ),

    -- =========================================================================
    -- M32: Live Triage with KAPE, Velociraptor & Hayabusa
    -- =========================================================================
    (
      32,
      'cyber-m32-live-triage-kape-velociraptor-hayabusa',
      'Live Triage with KAPE, Velociraptor & Hayabusa',
      $md$## Plain-English Overview

Imaging a single 1 TB laptop disk takes hours—and during an active incident across 500 laptops, waiting for full disk images wastes precious containment time. Modern DFIR teams rely on **targeted live triage**: **KAPE** grabs just the highest-value forensic artifacts in minutes, **Velociraptor** queries endpoints fleet-wide simultaneously, and **Hayabusa** converts raw Windows Event Logs into crisp Sigma-tagged timelines that highlight urgent hosts immediately.

> **Simple Analogy:** When firefighters arrive at a multi-floor library, they do not carry every bookcase out to the parking lot first. They grab the floor map, alarm panel log, and visitor sign-in sheet in two minutes so they know immediately which room needs help first.

## How It Works Step-by-Step

1. **Collect high-signal artifacts fast with KAPE.** Instead of cloning 1 TB of movies and OS installers, KAPE uses **Targets** (what files to copy: `$MFT`, Registry hives, Event Logs, SRUM, Prefetch) and **Modules** (automated parsers turning raw artifacts into CSV timelines).
2. **Hunt across the whole fleet safely with Velociraptor.** Ask targeted read-only questions ("which hosts have this file hash or scheduled task?") across thousands of endpoints in minutes via VQL queries.
3. **Prioritize Windows Event Logs fast with Hayabusa.** Hayabusa scans `.evtx` folders rapidly using community Sigma rules, outputting severity-ranked CSV timelines so critical events jump straight to the top.
4. **Scope full disk imaging strictly to confirmed high-risk hosts.** Reserve slow full forensic imaging for legal holds, complex ransomware forensics, or machines flagged by triage.
5. **Feed triage conclusions straight back into defense.** Block confirmed indicators, patch the entry gap, tune detections, and document lessons learned cleanly.

| Tool | Primary Job | Typical Speed / Scale |
| --- | --- | --- |
| **KAPE** | Targeted artifact collection & parsing | Minutes per Windows host (MBs vs TBs) |
| **Velociraptor** | Fleet-wide live querying & hunting | Hundreds to thousands of endpoints in parallel |
| **Hayabusa** | Fast Sigma-tagged `.evtx` timeline generation | Seconds per host event-log bundle |

## Real-World Commands / Configuration Example

Example defensive triage workflow turning raw `.evtx` exports into a prioritized CSV timeline with **Hayabusa**:

```bash
# Run Hayabusa offline against collected Windows Event Logs (read-only)
hayabusa csv-timeline -d ./collected_evtx/ -o ./triage_timeline.csv --min-level medium

# Example prioritized summary line returned for SOC escalation
# Timestamp            | Level | Host     | EventID | Rule Title
# 2026-12-30T14:18:09Z | CRIT  | WS-09    | 1102    | Security Audit Log Cleared
```

> **Interview Tip:** A favorite senior DFIR question asks: "When would you choose **KAPE triage** over a **full bit-for-bit disk image**?" Answer crisply: choose **KAPE** first during active enterprise incidents when **speed and multi-host scoping** matter most (collecting key artifacts in minutes); reserve **full disk imaging** for confirmed high-impact legal cases, deep unallocated-space carving, or litigation holds.$md$,
      '["Targeted live triage replaces slow multi-terabyte disk cloning during urgent multi-host investigations.","KAPE pairs Targets (selective artifact copy) with Modules (automated parsing) to turn around host data in minutes.","Velociraptor lets responders run safe fleet-wide read-only hunts across thousands of endpoints simultaneously.","Hayabusa scans Windows Event Logs rapidly against Sigma rules to produce severity-ranked timelines.","Reserve full bit-for-bit disk images for legal holds, deep carving, or confirmed critical hosts."]'
    )
) as v(module_number, slug, title, content_markdown, key_takeaways)
  on v.module_number = m.module_number
where c.slug = 'complete-cybersecurity-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  content_markdown = excluded.content_markdown,
  key_takeaways = excluded.key_takeaways,
  order_index = excluded.order_index;

-- ---------------------------------------------------------------------------
-- 2. Seed 16 Dedicated Hands-On Labs/CTFs for Cybersecurity Class 2 (M17-M32)
--    Server-side SHA-256 hashes only; zero plaintext flags inside config JSON.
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
    -- M17: Web Security Model (Quiz)
    (
      17,
      'lab-cyber-m17-sop-cors-csp-quiz',
      'SOP, CORS, Cookies & CSP Security Quiz',
      'quiz',
      'Test your mastery of browser origin boundaries, safe CORS policies, cookie flags, and Content Security Policy defenses across five scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm17q1",
            "topic": "Same-Origin Policy",
            "question": "Which two URLs share the EXACT same browser origin?",
            "options": [
              "https://app.example.org/login and https://app.example.org/billing",
              "https://app.example.org and https://api.example.org",
              "http://app.example.org and https://app.example.org"
            ],
            "correctIndex": 0,
            "explanation": "Origin depends on scheme, host, and port. Path changes stay inside the same origin."
          },
          {
            "id": "cm17q2",
            "topic": "CORS Safety",
            "question": "Why is reflecting any request Origin header alongside Access-Control-Allow-Credentials: true dangerous?",
            "options": [
              "Any third-party site can read signed-in user responses from the victim browser",
              "It slows down CSS font downloads",
              "It disables HTTP GET requests completely"
            ],
            "correctIndex": 0,
            "explanation": "Always check Origin against a strict explicit allow-list before enabling credentialed CORS."
          },
          {
            "id": "cm17q3",
            "topic": "Cookie Security",
            "question": "Which cookie attribute prevents client-side JavaScript from reading a session cookie?",
            "options": ["HttpOnly", "Domain", "Max-Age"],
            "correctIndex": 0,
            "explanation": "HttpOnly hides cookies from document.cookie, reducing session-token theft risk."
          },
          {
            "id": "cm17q4",
            "topic": "Clickjacking",
            "question": "Which CSP directive stops untrusted websites from embedding your dashboard inside an iframe?",
            "options": ["frame-ancestors ''none''", "img-src ''*''", "font-src ''self''"],
            "correctIndex": 0,
            "explanation": "frame-ancestors controls which parent pages may frame the application."
          },
          {
            "id": "cm17q5",
            "topic": "Transport",
            "question": "What does Strict-Transport-Security (HSTS) instruct browsers to do on repeat visits?",
            "options": [
              "Connect strictly over HTTPS instead of falling back to plain HTTP",
              "Disable TLS certificate validation",
              "Allow cookies on unencrypted Wi-Fi"
            ],
            "correctIndex": 0,
            "explanation": "HSTS blocks accidental downgrade to plaintext HTTP on future visits."
          }
        ]
      }',
      null
    ),

    -- M18: SQL & NoSQL Injection Defense (Quiz)
    (
      18,
      'lab-cyber-m18-sqli-nosqli-defense',
      'SQL & NoSQL Injection Defense Quiz',
      'quiz',
      'Confirm how parameterized queries, strict JSON schema checks, and allow-lists close both relational and document query injection risks.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm18q1",
            "topic": "SQL Fix",
            "question": "Which practice eliminates SQL injection permanently inside value filters?",
            "options": [
              "Parameterized queries (prepared statements)",
              "Hiding database error banners only",
              "Blocking spaces only in frontend JavaScript"
            ],
            "correctIndex": 0,
            "explanation": "Prepared statements bind input strictly as data rather than executable SQL syntax."
          },
          {
            "id": "cm18q2",
            "topic": "NoSQL Validation",
            "question": "What prevents unexpected query objects from sneaking into a JSON login API for a document database?",
            "options": [
              "Validating that email and password are strictly plain strings",
              "Converting the database port to 8080",
              "Disabling HTTPS on the login route"
            ],
            "correctIndex": 0,
            "explanation": "Rejecting unexpected nested objects stops operator injection before the query ever executes."
          },
          {
            "id": "cm18q3",
            "topic": "Dynamic Sorting",
            "question": "How should an API handle a user-chosen sort column parameter safely?",
            "options": [
              "Map allowed choices through a hard-coded server-side allow-list",
              "Concatenate the raw query param straight into ORDER BY",
              "Store it in a cookie first"
            ],
            "correctIndex": 0,
            "explanation": "Prepared parameters protect values, while allow-lists safely protect dynamic column names."
          },
          {
            "id": "cm18q4",
            "topic": "Least Privilege",
            "question": "Which database account should a public web app connect with?",
            "options": [
              "A minimal app role granted only required tables and operations",
              "The global superuser admin account",
              "An account shared across every developer laptop"
            ],
            "correctIndex": 0,
            "explanation": "Least privilege minimizes impact if any single endpoint encounters a bug."
          },
          {
            "id": "cm18q5",
            "topic": "Concept Check",
            "question": "Does moving from SQL to NoSQL automatically remove all injection risk?",
            "options": [
              "No — any query engine blending untrusted input with operators needs strict bindings and validation",
              "Yes — JSON databases cannot have bugs",
              "Yes — as long as passwords are lowercase"
            ],
            "correctIndex": 0,
            "explanation": "Injection is a data-vs-code boundary flaw across both SQL and NoSQL engines."
          }
        ]
      }',
      null
    ),

    -- M19: XSS, CSRF, Clickjacking & DOM Flaws (CTF Header Triage)
    (
      19,
      'lab-cyber-m19-xss-csrf-clickjack-audit',
      'Browser Security Headers & CSP Audit Challenge',
      'ctf',
      'Review the HTTP response-header audit snapshot below to spot the single critical endpoint missing CSP frame-ancestors and HttpOnly cookie flags, then submit the triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Web Security Header Compliance Snapshot",
        "alerts": [
          { "host": "10.50.1.12", "service": "CSP", "status": "CRITICAL", "metric": "Missing CSP · frame-ancestors absent · No HttpOnly flag", "tone": "amber", "note": "Checkout endpoint allows framing and script access to session cookies." },
          { "host": "10.50.1.4", "service": "AUTH", "status": "HEALTHY", "metric": "Strict CSP + HttpOnly + SameSite=Lax active", "tone": "verified", "note": "Login portal passes all browser checks." },
          { "host": "10.50.1.7", "service": "DOCS", "status": "HEALTHY", "metric": "Static site · CSP default-src self active", "tone": "verified", "note": "No session cookies issued." },
          { "host": "10.50.1.20", "service": "STATUS", "status": "HEALTHY", "metric": "HSTS + frame-ancestors none active", "tone": "verified", "note": "Read-only public status page." }
        ],
        "diagnosis": {
          "service_options": ["CSP", "AUTH", "DOCS", "STATUS"],
          "host_options": ["10.50.1.12", "10.50.1.4", "10.50.1.7", "10.50.1.20"],
          "expected_service": "CSP",
          "expected_host": "10.50.1.12",
          "success_message": "Endpoint identified! Format the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL endpoint missing both CSP framing protection and HttpOnly cookies."
        },
        "hints": [
          "Focus on the CRITICAL row in the table above.",
          "The failing control label is CSP on internal host 10.50.1.12.",
          "Replace dots with underscores: ORION{SERVICE_10_50_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{CSP_10_50_1_12}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M20: IDOR, SSRF, XXE, File Upload & API/GraphQL (Quiz)
    (
      20,
      'lab-cyber-m20-api-ssrf-idor-quiz',
      'API Security: IDOR, SSRF, XXE & Uploads Quiz',
      'quiz',
      'Troubleshoot five real-world backend API design flaws spanning ownership checks, outbound URL filtering, XML settings, uploads, and GraphQL.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm20q1",
            "topic": "IDOR / BOLA",
            "question": "If an API switches invoice IDs from sequential integers to random UUIDs, is ownership verification still required?",
            "options": [
              "Yes — UUIDs reduce guessing but never replace server-side ownership checks",
              "No — random IDs guarantee authorization automatically",
              "Only for admin users"
            ],
            "correctIndex": 0,
            "explanation": "Always verify authenticated user ownership directly in server queries."
          },
          {
            "id": "cm20q2",
            "topic": "SSRF",
            "question": "Which destination range must server-side URL preview fetchers block unconditionally?",
            "options": [
              "Loopback, RFC 1918 private networks, and cloud metadata IPs like 169.254.169.254",
              "Public static HTTPS CDNs only",
              "Standard web port 443 on allow-listed hosts"
            ],
            "correctIndex": 0,
            "explanation": "Blocking internal/metadata targets prevents servers from reading private internal services."
          },
          {
            "id": "cm20q3",
            "topic": "XXE",
            "question": "How do engineers eliminate XXE flaws inside XML-processing services?",
            "options": [
              "Disable DTDs and external entity resolution (or switch to JSON)",
              "Rename .xml files to .txt",
              "Increase server RAM"
            ],
            "correctIndex": 0,
            "explanation": "Turning off external entity processing closes XXE permanently at the parser layer."
          },
          {
            "id": "cm20q4",
            "topic": "File Uploads",
            "question": "What is the safest way to store and serve user-uploaded profile files?",
            "options": [
              "Validate content type, rename randomly, cap size, and serve from an isolated domain without script execution",
              "Save directly inside the main web root with original filename",
              "Trust only the .png extension string"
            ],
            "correctIndex": 0,
            "explanation": "Isolating uploads prevents uploaded content from inheriting app origin privileges."
          },
          {
            "id": "cm20q5",
            "topic": "GraphQL",
            "question": "Which control stops expensive deeply nested GraphQL queries from exhausting backend CPU?",
            "options": [
              "Query depth/complexity limits paired with pagination and rate limiting",
              "Disabling authentication",
              "Returning every database column by default"
            ],
            "correctIndex": 0,
            "explanation": "Bounding nesting depth keeps API availability predictable under heavy load."
          }
        ]
      }',
      null
    ),

    -- M21: Bug Bounty Recon & Scope (Quiz)
    (
      21,
      'lab-cyber-m21-bugbounty-scope-recon',
      'Bug Bounty Scoping, Recon & Reporting Quiz',
      'quiz',
      'Review five professional practices covering scope boundaries, gentle testing limits, frontend bundle checks, and high-signal reporting.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm21q1",
            "topic": "Scoping",
            "question": "Before running any asset discovery tool on a bug bounty program, what must be verified first?",
            "options": [
              "Exact in-scope domains, exclusions, and allowed rate limits",
              "Maximum thread count supported by your laptop",
              "Whether competitors run the same tool"
            ],
            "correctIndex": 0,
            "explanation": "Respecting scope and safe-harbor rules keeps testing legal and non-disruptive."
          },
          {
            "id": "cm21q2",
            "topic": "Manual Triage",
            "question": "An automated template scanner reports a potential medium issue. What should you do before filing?",
            "options": [
              "Manually validate the finding and confirm real impact without harming data",
              "Submit the raw unverified alert immediately",
              "Run destructive tests against production"
            ],
            "correctIndex": 0,
            "explanation": "Manual verification removes false positives and builds reputation with triage teams."
          },
          {
            "id": "cm21q3",
            "topic": "JS Auditing",
            "question": "Why should defenders scan compiled frontend JavaScript bundles before shipping?",
            "options": [
              "To catch accidentally bundled API secrets, internal URLs, or debug flags",
              "To increase bundle download size",
              "To hide CSS colors"
            ],
            "correctIndex": 0,
            "explanation": "Everything sent to browsers is publicly readable; secret keys belong strictly server-side."
          },
          {
            "id": "cm21q4",
            "topic": "Attack Surface",
            "question": "Why do forgotten staging subdomains create disproportionate risk?",
            "options": [
              "They often run outdated builds with relaxed auth or verbose errors",
              "They have shorter TLS certificate chains",
              "They always use faster fiber links"
            ],
            "correctIndex": 0,
            "explanation": "Maintaining live asset inventories ensures stale staging boxes are patched or retired."
          },
          {
            "id": "cm21q5",
            "topic": "Reporting",
            "question": "What makes a security report fastest for developers to fix?",
            "options": [
              "Clear impact summary, minimal reproducible steps, affected endpoint, and fix guidance",
              "Long dramatic adjectives with no steps",
              "Posting raw screenshots publicly first"
            ],
            "correctIndex": 0,
            "explanation": "Concise, actionable engineering reports speed up both triage and remediation."
          }
        ]
      }',
      null
    ),

    -- M22: Business Logic & Race Conditions (CTF Log Triage)
    (
      22,
      'lab-cyber-m22-logic-race-triage',
      'Business Logic & Race Condition Triage Challenge',
      'ctf',
      'Analyze the checkout concurrency alert table to identify the endpoint suffering unlocked TOCTOU double-redemptions, then submit the triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Checkout & Wallet Concurrency Telemetry",
        "alerts": [
          { "host": "10.50.2.19", "service": "PROMO", "status": "CRITICAL", "metric": "3 concurrent redemptions accepted on 1-use code", "tone": "amber", "note": "Missing UNIQUE constraint and atomic transaction lock." },
          { "host": "10.50.2.4", "service": "PAYOUT", "status": "HEALTHY", "metric": "SELECT FOR UPDATE + idempotency key active", "tone": "verified", "note": "Zero duplicate disbursements." },
          { "host": "10.50.2.8", "service": "CART", "status": "HEALTHY", "metric": "Server-side price recomputation verified", "tone": "verified", "note": "Client totals ignored cleanly." },
          { "host": "10.50.2.11", "service": "REFUND", "status": "HEALTHY", "metric": "Positive CHECK constraint active", "tone": "verified", "note": "State transitions enforced." }
        ],
        "diagnosis": {
          "service_options": ["PROMO", "PAYOUT", "CART", "REFUND"],
          "host_options": ["10.50.2.19", "10.50.2.4", "10.50.2.8", "10.50.2.11"],
          "expected_service": "PROMO",
          "expected_host": "10.50.2.19",
          "success_message": "Race condition endpoint confirmed! Format the flag: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL service allowing duplicate redemptions concurrently."
        },
        "hints": [
          "Check which service accepted 3 concurrent uses of a single-use code.",
          "The affected host is 10.50.2.19.",
          "Format in uppercase replacing dots with underscores: ORION{SERVICE_10_50_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{PROMO_10_50_2_19}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M23: HTTP Request Smuggling & Web Cache Attacks (Quiz)
    (
      23,
      'lab-cyber-m23-http-cache-framing-quiz',
      'HTTP Framing & Web Cache Security Quiz',
      'quiz',
      'Verify your grasp of reverse-proxy HTTP framing consistency, cache poisoning vs cache deception, and safe Cache-Control policies.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm23q1",
            "topic": "Request Smuggling",
            "question": "Which upgrade cleanly eliminates most HTTP/1.1 framing ambiguity between edge proxies and backends?",
            "options": [
              "Using unambiguous HTTP/2 end-to-end and rejecting duplicate length headers",
              "Disabling TLS certificates",
              "Caching all POST bodies publicly"
            ],
            "correctIndex": 0,
            "explanation": "Binary framing in HTTP/2 removes conflicting Content-Length vs Transfer-Encoding parsing."
          },
          {
            "id": "cm23q2",
            "topic": "Cache Deception",
            "question": "How do engineers prevent private profile pages from accidentally being saved in a shared CDN cache?",
            "options": [
              "Set Cache-Control: private, no-store on authenticated routes and cache explicitly by safe path",
              "Add .png to account URLs",
              "Disable user login cookies"
            ],
            "correctIndex": 0,
            "explanation": "Explicit private headers override extension-based caching assumptions reliably."
          },
          {
            "id": "cm23q3",
            "topic": "Cache Poisoning",
            "question": "What distinguishes web cache poisoning from web cache deception?",
            "options": [
              "Poisoning stores manipulated content served to other users; deception stores a victim private page in cache",
              "They only occur on DNS resolvers",
              "Both only affect office printers"
            ],
            "correctIndex": 0,
            "explanation": "Poisoning pushes harmful shared responses out, while deception exposes private user data."
          },
          {
            "id": "cm23q4",
            "topic": "Cache Keys",
            "question": "Why should shared apps ignore arbitrary unkeyed request headers when rendering public cached pages?",
            "options": [
              "So unexpected header values cannot alter content saved for everyone else",
              "To slow down CDN edge servers",
              "To disable Vary headers completely"
            ],
            "correctIndex": 0,
            "explanation": "Unkeyed inputs feeding cached output are the primary cause of cache poisoning."
          },
          {
            "id": "cm23q5",
            "topic": "Headers",
            "question": "Which header combination safely blocks proxy sharing of authenticated API responses?",
            "options": [
              "Cache-Control: private, no-store",
              "Cache-Control: public, max-age=86400",
              "X-Cache: force-public"
            ],
            "correctIndex": 0,
            "explanation": "no-store directs browsers and intermediaries never to persist sensitive responses."
          }
        ]
      }',
      null
    ),

    -- M24: White-Box Source Auditing (CLI Terminal)
    (
      24,
      'lab-cyber-m24-whitebox-audit-cli',
      'White-Box Source Audit & Sink Review Lab',
      'cli_terminal',
      'Run safe read-only static code review checks across a sample app summary to locate the unsafe dynamic sink line requiring refactoring, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "CodeReview Static Audit Shell",
        "prompt_prefix": "auditor@repo:~$",
        "privileged_prefix": "auditor@repo:#",
        "suggested_commands": [
          "help",
          "audit routes",
          "audit sinks",
          "audit deps",
          "clear"
        ],
        "objectives": [
          { "id": "routes", "command_match": "audit routes", "label": "List exposed HTTP routes and auth middleware" },
          { "id": "sinks", "command_match": "audit sinks", "label": "Trace untrusted inputs to flagged code sinks" },
          { "id": "deps", "command_match": "audit deps", "label": "Check serialization and merge helper safeguards" }
        ],
        "command_responses": {
          "audit routes": "POST /api/prefs     [Auth: Required]  Input: JSON theme/locale\nGET  /api/profile   [Auth: Required]  Output: Escaped JSON\nPOST /api/export    [Auth: Required]  Input: template string",
          "audit sinks": "src/prefs.ts:18     SAFE   Allow-listed keys copied to Object.create(null)\nsrc/export.ts:42    ALERT  User input concatenated into server template string\nsrc/db.ts:77        SAFE   Parameterized SQL query verified",
          "audit deps": "Serialization: JSON.parse + schema validator [OK]\nObject merge:  __proto__/constructor blocked  [OK]"
        },
        "flag_instruction": "Source review complete! Assemble the flag using the flagged line number in src/export.ts: ORION{SINK_LINE_<NUMBER>}."
      }',
      encode(digest(convert_to('ORION{SINK_LINE_42}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M25: SIEM Engineering (SPL & KQL) (CLI Terminal)
    (
      25,
      'lab-cyber-m25-siem-spl-kql-cli',
      'SIEM Triage Console: SPL & KQL Correlation Lab',
      'cli_terminal',
      'Run simulated Splunk SPL and Elastic KQL searches against normalized UTC authentication logs to isolate the external source IP triggering repeated failures.',
      '{
        "device": "linux",
        "console_name": "Orion SIEM Search Console",
        "prompt_prefix": "soc@siem:~$",
        "privileged_prefix": "soc@siem:#",
        "suggested_commands": [
          "help",
          "spl auth failures",
          "kql external denies",
          "ntp status",
          "clear"
        ],
        "objectives": [
          { "id": "ntp", "command_match": "ntp status", "label": "Verify UTC clock synchronization across log sources" },
          { "id": "spl", "command_match": "spl auth failures", "label": "Aggregate failed sign-in counts using Splunk SPL summary" },
          { "id": "kql", "command_match": "kql external denies", "label": "Filter external auth failures using Elastic KQL summary" }
        ],
        "command_responses": {
          "ntp status": "Timezone: UTC (synchronized)\nOffset across firewall/IdP/endpoint collectors: < 12ms [OK]",
          "spl auth failures": "src_ip         target_user     failures   window\n10.60.4.18     svc_reports     47         15m  [ALERT: threshold >= 5]\n10.60.1.9      maya.k          1          15m  [Normal typo]",
          "kql external denies": "Matches returned: 47 events linked to source.ip 10.60.4.18 (outcome: failure)"
        },
        "flag_instruction": "Correlation complete! Replace dots with underscores in the offending source IP: ORION{SIEM_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{SIEM_10_60_4_18}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M26: Sysmon & ETW Endpoint Telemetry (Quiz)
    (
      26,
      'lab-cyber-m26-sysmon-etw-quiz',
      'Sysmon & ETW Endpoint Telemetry Quiz',
      'quiz',
      'Test your understanding of high-signal Windows endpoint logging, curated Sysmon configs, ETW streams, and parent-child process review.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm26q1",
            "topic": "Sysmon Value",
            "question": "What critical detail does Sysmon add beyond default Windows logs for process launches?",
            "options": [
              "Full command line arguments, file hashes, and parent process context",
              "User screen brightness levels",
              "Monitor refresh rate"
            ],
            "correctIndex": 0,
            "explanation": "Parent-child lineage plus full command lines let analysts spot unusual activity quickly."
          },
          {
            "id": "cm26q2",
            "topic": "Noise Control",
            "question": "Why must teams deploy a curated, filtered Sysmon config rather than logging every OS event?",
            "options": [
              "To control CPU/storage/SIEM costs and keep analyst alerts high-signal",
              "Because Windows rejects more than 10 logs per day",
              "To disable DNS resolution"
            ],
            "correctIndex": 0,
            "explanation": "Smart filtering cuts routine noise dramatically while keeping key defensive events."
          },
          {
            "id": "cm26q3",
            "topic": "ETW",
            "question": "What is Event Tracing for Windows (ETW)?",
            "options": [
              "Windows built-in high-speed telemetry pipeline powering EDR and runtime visibility",
              "A legacy email encryption protocol",
              "A printer driver installer"
            ],
            "correctIndex": 0,
            "explanation": "ETW surfaces rich runtime details from both user-space and kernel providers efficiently."
          },
          {
            "id": "cm26q4",
            "topic": "DNS Correlation",
            "question": "Which advantage comes from linking DNS queries to process images inside endpoint logs?",
            "options": [
              "Analysts immediately know which exact executable looked up an unexpected domain",
              "It shortens cable lengths",
              "It replaces HTTPS completely"
            ],
            "correctIndex": 0,
            "explanation": "Attributing domain lookups to owning processes accelerates containment tremendously."
          },
          {
            "id": "cm26q5",
            "topic": "Integrity",
            "question": "Why forward Sysmon logs immediately to a central SIEM?",
            "options": [
              "So historical timelines stay intact even if a laptop is altered or offline",
              "To delete local Windows updates",
              "To bypass NTP sync"
            ],
            "correctIndex": 0,
            "explanation": "Off-host centralized logging preserves durable evidence across investigations."
          }
        ]
      }',
      null
    ),

    -- M27: MITRE ATT&CK, Kill Chain & Diamond Model (Quiz)
    (
      27,
      'lab-cyber-m27-attack-diamond-triage',
      'MITRE ATT&CK, Kill Chain & Diamond Model Quiz',
      'quiz',
      'Apply all three high-level security frameworks to organize case notes, spot blind spots, and brief leaders clearly.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm27q1",
            "topic": "MITRE ATT&CK",
            "question": "How do SOC engineering teams get the highest practical value from MITRE ATT&CK?",
            "options": [
              "Overlaying current rules onto tactics to identify real visibility gaps and guide new telemetry",
              "Adding random tags without testing rules",
              "Replacing firewall hardware completely"
            ],
            "correctIndex": 0,
            "explanation": "Coverage mapping turns abstract intel into prioritized detection engineering backlogs."
          },
          {
            "id": "cm27q2",
            "topic": "Kill Chain",
            "question": "What key lesson does the Cyber Kill Chain emphasize for layered defense?",
            "options": [
              "Stopping an intrusion at any early stage prevents later objectives from succeeding",
              "Defenders only need one final backup server",
              "Detection matters only after full recovery"
            ],
            "correctIndex": 0,
            "explanation": "Layered controls give multiple opportunities to halt threats before damage occurs."
          },
          {
            "id": "cm27q3",
            "topic": "Diamond Model",
            "question": "What are the four core vertices of the Diamond Model?",
            "options": [
              "Adversary, Capability, Infrastructure, and Victim",
              "CPU, RAM, Disk, and Monitor",
              "DNS, DHCP, NTP, and SNMP"
            ],
            "correctIndex": 0,
            "explanation": "Connecting these four facts structures pivoting and threat-intel tracking cleanly."
          },
          {
            "id": "cm27q4",
            "topic": "Communication",
            "question": "Which framework is often clearest for summarizing sequence-of-events risk to non-technical executives?",
            "options": [
              "High-level Cyber Kill Chain stages",
              "Raw hex memory offsets",
              "Unfiltered firewall packet dumps"
            ],
            "correctIndex": 0,
            "explanation": "Simple stage language connects security gaps directly to business outcomes."
          },
          {
            "id": "cm27q5",
            "topic": "Discipline",
            "question": "What makes framework mapping truly effective rather than paperwork?",
            "options": [
              "Tying every identified gap to a tested detection, hardening task, or logging upgrade",
              "Printing posters once a year",
              "Turning off SIEM rules after tagging"
            ],
            "correctIndex": 0,
            "explanation": "Actionable engineering outcomes are the real measure of security maturity."
          }
        ]
      }',
      null
    ),

    -- M28: YARA, Sigma & SOAR (CTF Rule Fidelity Triage)
    (
      28,
      'lab-cyber-m28-sigma-yara-soar-triage',
      'Sigma Rule Fidelity & Alert Fatigue Challenge',
      'ctf',
      'Inspect the SOC rule fidelity dashboard below to identify the un-tuned Sigma detection generating extreme false-positive noise, then submit the triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Weekly Detection Rule Fidelity Snapshot",
        "alerts": [
          { "host": "10.60.8.5", "service": "SIGMA", "status": "CRITICAL", "metric": "98% false positives (412 alerts/day)", "tone": "amber", "note": "Un-tuned generic PowerShell rule causing analyst fatigue; narrow scope required." },
          { "host": "10.60.8.2", "service": "YARA", "status": "HEALTHY", "metric": "0 false positives · 2 verified hits", "tone": "verified", "note": "Durable multi-string rule." },
          { "host": "10.60.8.9", "service": "SOAR", "status": "HEALTHY", "metric": "Read-only enrichment avg: 14s", "tone": "verified", "note": "Automated WHOIS + asset owner context." },
          { "host": "10.60.8.15", "service": "AUDIT", "status": "HEALTHY", "metric": "Event 1102 alert verified in drill", "tone": "verified", "note": "High-fidelity log-clearing detection." }
        ],
        "diagnosis": {
          "service_options": ["SIGMA", "YARA", "SOAR", "AUDIT"],
          "host_options": ["10.60.8.5", "10.60.8.2", "10.60.8.9", "10.60.8.15"],
          "expected_service": "SIGMA",
          "expected_host": "10.60.8.5",
          "success_message": "Noisy rule spotted! Format the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL rule showing 98% false positives."
        },
        "hints": [
          "Focus on the CRITICAL row creating 412 noisy alerts per day.",
          "The label is SIGMA on host 10.60.8.5.",
          "Replace dots with underscores: ORION{SERVICE_10_60_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{SIGMA_10_60_8_5}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M29: NIST SP 800-61/86 IR Lifecycle (Quiz)
    (
      29,
      'lab-cyber-m29-nist-ir-lifecycle-quiz',
      'NIST Incident Response Lifecycle Quiz',
      'quiz',
      'Test your calm decision-making across preparation, detection, containment, eradication, recovery, and post-incident learning.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm29q1",
            "topic": "First Action",
            "question": "A responder confirms an internal server is acting suspiciously. What should happen BEFORE wiping or reformatting it?",
            "options": [
              "Contain network access safely and preserve volatile evidence plus logs",
              "Unplug power instantly and erase backups",
              "Ignore it until Friday"
            ],
            "correctIndex": 0,
            "explanation": "Safe containment stops spread while keeping evidence needed to determine root cause."
          },
          {
            "id": "cm29q2",
            "topic": "Chain of Custody",
            "question": "Why record SHA-256 hashes, timestamps, and collector names when saving forensic files?",
            "options": [
              "To prove evidence remained unaltered throughout analysis or legal review",
              "To make files smaller on disk",
              "To bypass SIEM retention"
            ],
            "correctIndex": 0,
            "explanation": "Intact chain of custody underpins trustworthy investigations and audits."
          },
          {
            "id": "cm29q3",
            "topic": "Recovery",
            "question": "What proves a rebuilt server is ready to return to production after eradication?",
            "options": [
              "Root cause patched, secrets rotated, clean image restored, and heightened monitoring enabled",
              "Changing only the desktop wallpaper",
              "Turning off audit logging permanently"
            ],
            "correctIndex": 0,
            "explanation": "Addressing root cause prevents immediate re-infection upon returning online."
          },
          {
            "id": "cm29q4",
            "topic": "Post-Incident",
            "question": "Why should post-incident reviews stay blameless?",
            "options": [
              "Honest timelines expose systemic gaps and ship stronger controls faster",
              "So no lessons are ever written down",
              "To avoid checking backups"
            ],
            "correctIndex": 0,
            "explanation": "Blame hides mistakes; blameless learning builds resilient teams and faster reporting."
          },
          {
            "id": "cm29q5",
            "topic": "Preparation",
            "question": "Which investment pays off biggest BEFORE any incident strikes?",
            "options": [
              "Tested offline backups, centralized UTC logs, and rehearsed runbooks",
              "Buying random blinking LED racks",
              "Sharing one admin password"
            ],
            "correctIndex": 0,
            "explanation": "Preparation turns high-stress crises into structured checklist execution."
          }
        ]
      }',
      null
    ),

    -- M30: Windows Disk Forensics (CLI Terminal)
    (
      30,
      'lab-cyber-m30-windows-disk-dfir-cli',
      'Windows Disk Forensics Timeline Lab',
      'cli_terminal',
      'Inspect summarized read-only $MFT, Prefetch/BAM, and SRUM forensic outputs to isolate the workstation showing abnormal outbound data transfer, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "DFIR Disk Artifact Viewer",
        "prompt_prefix": "dfir@vault:~$",
        "privileged_prefix": "dfir@vault:#",
        "suggested_commands": [
          "help",
          "show mft-summary",
          "show exec-proof",
          "show srum-network",
          "clear"
        ],
        "objectives": [
          { "id": "mft", "command_match": "show mft-summary", "label": "Inspect NTFS $MFT and $UsnJrnl file changes" },
          { "id": "exec", "command_match": "show exec-proof", "label": "Correlate Prefetch and BAM execution records" },
          { "id": "srum", "command_match": "show srum-network", "label": "Check SRUM outbound transfer spike host IP" }
        ],
        "command_responses": {
          "show mft-summary": "10.70.3.22  13:02:11Z  archive_tool.exe created under C:\\Users\\Public\\\n10.70.3.22  13:14:08Z  export_q4.zip deleted ($UsnJrnl logged)",
          "show exec-proof": "10.70.3.22  Prefetch: archive_tool.exe runCount=1 | BAM: confirmed under local session\n[Verified] Corroborated execution across two independent artifacts.",
          "show srum-network": "Host         Process           BytesSent_MB   Verdict\n10.70.3.22   archive_tool.exe  142            ALERT (Abnormal spike)\n10.70.3.10   browser.exe       8              Normal"
        },
        "flag_instruction": "Timeline corroborated! Replace dots with underscores in the SRUM alert host IP: ORION{SRUM_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{SRUM_10_70_3_22}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M31: Memory Forensics with Volatility (CLI Terminal)
    (
      31,
      'lab-cyber-m31-volatility-memory-cli',
      'Volatility 3 Memory Snapshot Triage Lab',
      'cli_terminal',
      'Run summarized Volatility 3 read-only plugins against an offline RAM capture to identify the anomalous PID holding an unexpected outbound socket, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "Volatility 3 Lab Console",
        "prompt_prefix": "dfir@vol3:~$",
        "privileged_prefix": "dfir@vol3:#",
        "suggested_commands": [
          "help",
          "vol windows.info",
          "vol windows.pstree",
          "vol windows.netscan",
          "clear"
        ],
        "objectives": [
          { "id": "info", "command_match": "vol windows.info", "label": "Confirm memory snapshot OS metadata" },
          { "id": "pstree", "command_match": "vol windows.pstree", "label": "Inspect parent-child process tree for anomalies" },
          { "id": "netscan", "command_match": "vol windows.netscan", "label": "Locate the PID holding the unexpected external socket" }
        ],
        "command_responses": {
          "vol windows.info": "OS: Windows 11 x64 | Capture SHA-256: verified | Mode: offline read-only",
          "vol windows.pstree": "PID 1020  explorer.exe\n  -> PID 2240  browser.exe        (Signed - normal)\n  -> PID 4812  svch0st_tmp.exe    (ALERT: misspelled name, temp path)",
          "vol windows.netscan": "PID    Process           RemoteAddress        State\n2240   browser.exe       93.184.216.34:443    ESTABLISHED\n4812   svch0st_tmp.exe   203.0.113.99:8443    ESTABLISHED [SUSPICIOUS]"
        },
        "flag_instruction": "Memory triage complete! Assemble the flag using the suspicious PID number: ORION{PID_<PID>_MEM}."
      }',
      encode(digest(convert_to('ORION{PID_4812_MEM}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M32: Live Triage with KAPE, Velociraptor & Hayabusa (CTF Log Triage)
    (
      32,
      'lab-cyber-m32-kape-velociraptor-triage',
      'KAPE, Velociraptor & Hayabusa Fleet Triage CTF',
      'ctf',
      'Review the fleet-wide Hayabusa + KAPE triage summary table to pinpoint the single host requiring immediate containment, then submit the triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Fleet Live-Triage Summary (Velociraptor + Hayabusa)",
        "alerts": [
          { "host": "10.70.9.14", "service": "KAPE", "status": "CRITICAL", "metric": "Event 1102 log cleared + SRUM spike", "tone": "amber", "note": "Targeted KAPE package collected; urgent isolation recommended." },
          { "host": "10.70.9.2", "service": "EVTX", "status": "HEALTHY", "metric": "Routine patch reboot events only", "tone": "verified", "note": "Cleared by Hayabusa timeline." },
          { "host": "10.70.9.6", "service": "VELO", "status": "HEALTHY", "metric": "0 IOC hash matches across host", "tone": "verified", "note": "Velociraptor hunt clean." },
          { "host": "10.70.9.18", "service": "LOGS", "status": "HEALTHY", "metric": "SIEM heartbeat normal", "tone": "verified", "note": "No critical Sigma matches." }
        ],
        "diagnosis": {
          "service_options": ["KAPE", "EVTX", "VELO", "LOGS"],
          "host_options": ["10.70.9.14", "10.70.9.2", "10.70.9.6", "10.70.9.18"],
          "expected_service": "KAPE",
          "expected_host": "10.70.9.14",
          "success_message": "Containment target confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL host flagged for urgent isolation after Event 1102."
        },
        "hints": [
          "Spot the CRITICAL row showing Event 1102 log cleared.",
          "The label is KAPE on host 10.70.9.14.",
          "Replace dots with underscores: ORION{SERVICE_10_70_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{KAPE_10_70_9_14}', 'UTF8'), 'sha256'), 'hex')
    )
) as v(module_number, slug, title, lab_type, instructions_markdown, config, flag_sha256)
  on v.module_number = m.module_number
where c.slug = 'complete-cybersecurity-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  lab_type = excluded.lab_type,
  instructions_markdown = excluded.instructions_markdown,
  config = excluded.config,
  flag_sha256 = excluded.flag_sha256;

commit;
