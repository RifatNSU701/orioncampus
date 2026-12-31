import type { InterviewQuestion } from "./interview-bank";

export const CYBER_INTERVIEW_BANK: InterviewQuestion[] = [
  // =========================================================================
  // Role 1: SOC Analyst & Incident Responder (Tier 1-2) (10)
  // =========================================================================
  {
    id: "soc-01",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Foundational",
    question:
      "What is the difference between Windows Event IDs 4624, 4625, and 4688, and which Logon Types matter most during triage?",
    modelAnswer:
      "Event ID 4624 records a successful sign-in, 4625 records a failed sign-in, and 4688 records a new process launching. When I check 4624 or 4625, I look straight at the Logon Type: Type 2 is a local console login, Type 3 is network access like SMB, and Type 10 is Remote Desktop (RDP). Pairing failures with a sudden success plus unusual child processes helps catch brute-force compromises fast.",
    keyTalkingPoints: [
      "4624 = success, 4625 = failure, 4688 = process creation",
      "Logon Type 2 (interactive), Type 3 (network/SMB), Type 10 (RDP)",
      "Enable command-line logging on 4688 to spot encoded scripts",
    ],
    deepDive:
      "PowerShell triage check:\nGet-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20\nLook for spikes from one source IP targeting many usernames (password spraying).",
    followUpTrap:
      "Follow-up: Why do attackers prefer password spraying over guessing one user's password repeatedly? Answer: Spraying tries one common password across hundreds of accounts to stay under account-lockout thresholds.",
    relatedLessonSlug: "cyber-m06-windows-registry-sysinternals-event-logs",
  },
  {
    id: "soc-02",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Intermediate",
    question:
      "Why do SOC teams deploy Sysmon in addition to default Windows Event Logs?",
    modelAnswer:
      "Default Windows logs show basic logins and service starts, yet miss rich context like file hashes, parent-child process trees, DNS queries, and registry edits tied to a specific executable. Sysmon fills those visibility gaps with lightweight structured events—like Event ID 1 for process creation with SHA-256 hashes and Event ID 3 for outbound network connections.",
    keyTalkingPoints: [
      "Adds parent process, full command line, and SHA-256 hash (ID 1)",
      "Maps outbound connections back to the exact executable (ID 3)",
      "Tracks DNS lookups (ID 22) and Registry persistence (IDs 12-14)",
    ],
    deepDive:
      "High-signal example: winword.exe (parent) spawning powershell.exe or cmd.exe (child) in Sysmon Event ID 1 is a classic initial-access indicator.",
    followUpTrap:
      "Follow-up: What happens if you run Sysmon with no tuned config? Answer: It generates massive log noise on busy servers, raising SIEM ingestion cost and hiding real alerts.",
    relatedLessonSlug: "cyber-m26-sysmon-etw-endpoint-telemetry",
  },
  {
    id: "soc-03",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Foundational",
    question:
      "How do you decide whether a SIEM alert is a true positive, a false positive, or benign true positive during Tier 1 triage?",
    modelAnswer:
      "First I check the raw underlying telemetry—not just the alert title—covering user role, asset criticality, source IP reputation, parent process, and timing. A true positive shows confirmed malicious activity needing escalation, a false positive means the rule misfired on nothing real, and a benign true positive means the rule worked accurately on an authorized admin tool or pen test.",
    keyTalkingPoints: [
      "Validate raw logs, parent processes, and user context before closing",
      "Check if an approved change ticket or IT scan explains the spike",
      "Feed tuned exclusions back to detection engineers to cut fatigue",
    ],
    deepDive:
      "Always document your verdict with exact timestamps, hostnames, hashes, and the query used so Tier 2 analysts never repeat your work.",
    followUpTrap:
      "Follow-up: Should a Tier 1 analyst unilaterally delete a noisy detection rule? Answer: No—propose a narrow exclusion with evidence for peer review and change approval.",
    relatedLessonSlug: "cyber-m25-siem-engineering-splunk-spl-elastic-kql",
  },
  {
    id: "soc-04",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Foundational",
    question:
      "Explain the difference between the Cyber Kill Chain, the Diamond Model, and MITRE ATT&CK.",
    modelAnswer:
      "The Cyber Kill Chain outlines the linear stages of an attack from reconnaissance to objective, helping teams spot where to break the chain. The Diamond Model connects four clues of one event—adversary, capability, infrastructure, and victim—to pivot during investigations. MITRE ATT&CK is the detailed catalog of real attacker tactics and techniques used to score and build specific detection rules.",
    keyTalkingPoints: [
      "Kill Chain: broad linear phases for high-level blocking",
      "Diamond Model: pivots between infrastructure, tools, and targets",
      "MITRE ATT&CK: granular behavior matrix for SOC detection mapping",
    ],
    deepDive:
      "Example mapping: spearphishing email (T1566) -> PowerShell execution (T1059.001) -> scheduled task persistence (T1053.005).",
    followUpTrap:
      "Follow-up: What is one limit of the classic Kill Chain? Answer: It mainly models initial external intrusions and covers post-compromise lateral movement inside a network less richly than ATT&CK.",
    relatedLessonSlug: "cyber-m27-mitre-attack-kill-chain-diamond-model",
  },
  {
    id: "soc-05",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Intermediate",
    question:
      "When would you write a Sigma rule versus a YARA rule, and how do both beat plain IP/hash IOCs?",
    modelAnswer:
      "I use Sigma for log-based behavior detections that convert across SIEM platforms like Splunk and Elastic, and YARA for identifying malware files or suspicious byte/string patterns on disk or in memory. Unlike fragile IP addresses or single file hashes that attackers rotate in seconds, Sigma and YARA match underlying behaviors and code traits that stay useful far longer.",
    keyTalkingPoints: [
      "Sigma = portable YAML rules for SIEM logs and process events",
      "YARA = pattern rules for scanning files and live memory",
      "Behaviors sit higher on the Pyramid of Pain than hashes or IPs",
    ],
    deepDive:
      "Remember the Pyramid of Pain: hash values are trivial for attackers to change; tools and TTPs (captured via Sigma/YARA) are expensive to rebuild.",
    followUpTrap:
      "Follow-up: Why do defenders still track SHA-256 hashes if they are easy to change? Answer: They give fast, near-zero false-positive matches during an active campaign sweep.",
    relatedLessonSlug: "cyber-m28-yara-sigma-rule-authoring-soar",
  },
  {
    id: "soc-06",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Scenario",
    question:
      "An alert flags unusual outbound traffic from a finance laptop at 3 AM. How do you use Wireshark or tcpdump to spot C2 beaconing or DNS tunneling?",
    modelAnswer:
      "I filter the packet capture to that laptop's IP and inspect connection intervals, payload sizes, and destination domains. Regular, metronome-like HTTPS callbacks—say every 60 seconds with small repeating sizes—point to C2 beaconing. For DNS tunneling, I look for abnormally long random-looking subdomains, high TXT/NULL query volume, and many unique requests to one newly registered domain.",
    keyTalkingPoints: [
      "Check steady periodic callback timing (with small jitter) for beacons",
      "Spot long Base64/hex subdomains and excessive TXT records for DNS tunneling",
      "Compare TLS SNI/JA3 metadata alongside Zeek conn.log duration",
    ],
    deepDive:
      "Wireshark display filters:\ndns.flags.response == 0 && ip.src == 10.10.20.42\ntls.handshake.extensions_server_name",
    followUpTrap:
      "Follow-up: Can a legitimate app also send periodic beacons? Answer: Yes—updaters, NTP, and chat keepalives check in regularly, so compare destination reputation, user-agent, and owning process.",
    relatedLessonSlug: "cyber-m10-wireshark-tcpdump-forensics",
  },
  {
    id: "soc-07",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Scenario",
    question:
      "You confirm ransomware staging on an employee laptop. Should you pull the power cord immediately or network-isolate it first?",
    modelAnswer:
      "Unless active file encryption is actively destroying irreplaceable data right in front of you and isolation fails, I network-isolate the laptop first using EDR or by disabling its switch port rather than yanking power. Isolation stops lateral spread and C2 control while keeping volatile RAM alive so responders can capture injected code, keys, and running network connections.",
    keyTalkingPoints: [
      "Network-isolate via EDR or switch port to cut C2 and SMB spread",
      "Preserve volatile RAM first per the Order of Volatility",
      "Follow NIST SP 800-61: contain -> eradicate -> recover -> lessons learned",
    ],
    deepDive:
      "Order of volatility: CPU/RAM -> active sockets/processes -> disk/event logs -> backups/archives.",
    followUpTrap:
      "Follow-up: After isolating the endpoint, what is the next immediate step? Answer: Check scope across the estate—shared hashes, same user credentials, and adjacent hosts talking over SMB/RDP.",
    relatedLessonSlug: "cyber-m29-nist-ir-lifecycle",
  },
  {
    id: "soc-08",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Intermediate",
    question:
      "Which Windows disk artifacts help prove a program actually ran even after the attacker deleted the executable file?",
    modelAnswer:
      "Even when an attacker deletes a binary, Windows leaves execution footprints across several artifacts. Prefetch records launch counts and timestamps, Amcache stores SHA-1 hashes and paths of executed programs, ShimCache (AppCompatCache) shows binary metadata, SRUM logs network bytes per executable, and the NTFS $MFT and $UsnJrnl prove when the file existed and was deleted.",
    keyTalkingPoints: [
      "Prefetch & Amcache confirm execution times and file hashes",
      "SRUM reveals outbound bytes sent even by short-lived tools",
      "$MFT and $UsnJrnl reconstruct file creation, rename, and deletion",
    ],
    deepDive:
      "Cross-reference at least two independent artifacts before concluding execution—for instance, Prefetch timestamp + Sysmon/4688 or Amcache hash.",
    followUpTrap:
      "Follow-up: What is timestomping and how do you catch it? Answer: Attackers alter $STANDARD_INFORMATION timestamps; compare them against $FILE_NAME attributes inside $MFT, which user-mode tools cannot easily fake.",
    relatedLessonSlug: "cyber-m30-windows-disk-forensics-mft-usn-amcache-srum",
  },
  {
    id: "soc-09",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Intermediate",
    question:
      "How does Volatility help detect fileless malware or process injection inside a memory dump?",
    modelAnswer:
      "Fileless malware never drops a clean EXE on disk, so disk antivirus can miss it entirely. With Volatility, I list running processes and inspect parent-child relationships (`pslist`/`pstree`), compare against unlinked hidden processes (`psscan`), check active sockets (`netscan`), and run `malfind` to flag unexpected read-write-execute (RWX) memory pages containing PE headers or shellcode.",
    keyTalkingPoints: [
      "Flag unusual parent-child pairs and unexpected system process paths",
      "Use malfind to hunt unbacked RWX memory regions and MZ headers",
      "Correlate live sockets (netscan) directly with owning PIDs",
    ],
    deepDive:
      "Example workflow:\nvol -f mem.raw windows.pstree\nvol -f mem.raw windows.malfind\nvol -f mem.raw windows.netscan",
    followUpTrap:
      "Follow-up: Do legitimate apps ever create RWX memory pages? Answer: Yes—browsers and .NET/Java JIT engines do, so always inspect the owning process name and memory contents.",
    relatedLessonSlug: "cyber-m31-memory-forensics-volatility",
  },
  {
    id: "soc-10",
    sector: "cybersecurity",
    role: "soc-analyst",
    difficulty: "Intermediate",
    question:
      "A company has 800 endpoints and suspects an attacker moved across multiple hosts. How do you collect triage data fast without imaging every full disk?",
    modelAnswer:
      "Imaging 800 full hard drives takes days and clogs storage. Instead, I use targeted live triage: KAPE collects only high-value artifacts (Event Logs, $MFT, Prefetch, Registry hives, Amcache) in minutes per host, Velociraptor hunts indicators live across the whole fleet with VQL queries, and Hayabusa scans collected Windows Event Logs with Sigma rules to produce a ranked incident timeline quickly.",
    keyTalkingPoints: [
      "KAPE grabs high-value forensic artifacts instead of terabyte disk images",
      "Velociraptor enables rapid fleet-wide hunting across endpoints",
      "Hayabusa surfaces suspicious Windows Event Log alerts fast",
    ],
    deepDive:
      "Once triage pinpoints the 2-3 truly compromised hosts, escalate to full RAM captures and forensic disk images on only those machines.",
    followUpTrap:
      "Follow-up: Why is NTP time sync vital before stitching timelines from multiple endpoints? Answer: Clock skew scrambles event order, making lateral movement look backwards.",
    relatedLessonSlug: "cyber-m32-live-triage-kape-velociraptor-hayabusa",
  },

  // =========================================================================
  // Role 2: Application Security & Bug Bounty Engineer (10)
  // =========================================================================
  {
    id: "appsec-01",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Foundational",
    question:
      "How do Same-Origin Policy (SOP), CORS, and Content Security Policy (CSP) work together in a modern browser?",
    modelAnswer:
      "SOP is the default fence stopping scripts on one origin (scheme, host, and port) from reading private responses on another. CORS lets a server explicitly tell the browser which trusted outside origins are allowed to read an API response. CSP limits where the page itself may load or run scripts, images, and frames, adding strong protection against XSS and clickjacking.",
    keyTalkingPoints: [
      "Origin = scheme + host + port (all three must match)",
      "CORS relaxes SOP; it is enforced by browsers, never replaces server auth",
      "CSP restricts allowed script/resource sources and frame ancestors",
    ],
    deepDive:
      "Never configure `Access-Control-Allow-Origin` by blindly echoing the request Origin header together with `Access-Control-Allow-Credentials: true`.",
    followUpTrap:
      "Follow-up: Does a strict CORS policy block an attacker running curl or Python scripts directly against your API? Answer: No—CORS only governs browser reads; authentication and authorization must run server-side.",
    relatedLessonSlug: "cyber-m17-web-security-model-sop-cors-csp",
  },
  {
    id: "appsec-02",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Foundational",
    question:
      "What is the root cause of SQL injection, and how do you handle dynamic column names or sort orders safely?",
    modelAnswer:
      "SQL injection occurs whenever untrusted input is concatenated straight into query syntax, allowing the database to execute user text as commands. Prepared statements with parameterized values eliminate SQLi for data fields. Because SQL identifiers like table names, column names, or `ASC`/`DESC` cannot use value placeholders, I validate them strictly against a hardcoded allowlist in code.",
    keyTalkingPoints: [
      "Parameterized queries separate SQL structure from untrusted data",
      "Allowlist dynamic column names, table names, and sort directions",
      "Run database connections with least privilege and hide raw stack traces",
    ],
    deepDive:
      "Safe example:\nconst ALLOWED_SORT = { date: 'created_at', title: 'title' };\nconst col = ALLOWED_SORT[userSort] ?? 'created_at';",
    followUpTrap:
      "Follow-up: Is switching to MongoDB (NoSQL) immune to injection? Answer: No—passing unvalidated JSON objects directly into query filters enables NoSQL operator injection like `{$ne: null}`.",
    relatedLessonSlug: "cyber-m18-sql-nosql-injection",
  },
  {
    id: "appsec-03",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Foundational",
    question:
      "Compare Stored, Reflected, and DOM-based XSS, and explain why HttpOnly cookies alone do not solve XSS.",
    modelAnswer:
      "Stored XSS saves malicious script inside a database so every viewer executes it, Reflected XSS bounces the payload straight back from a URL or form, and DOM-based XSS happens purely inside client-side JavaScript reading unsafe sources into sinks like `innerHTML`. `HttpOnly` prevents JavaScript from reading `document.cookie`, yet an attacker's script can still call authenticated APIs directly inside the victim's open session.",
    keyTalkingPoints: [
      "Stored persists on server; Reflected echoes in response; DOM stays client-side",
      "Fix with context-aware output encoding, safe DOM APIs (textContent), and CSP",
      "HttpOnly stops cookie theft, not silent in-browser actions",
    ],
    deepDive:
      "When rich HTML must be rendered, sanitize strictly using an audited allowlist library like DOMPurify and enforce a nonce-based CSP.",
    followUpTrap:
      "Follow-up: Why do security teams prefer nonces in CSP over `'unsafe-inline'`? Answer: `'unsafe-inline'` lets injected inline `<script>` tags run, defeating much of CSP's XSS protection.",
    relatedLessonSlug: "cyber-m19-xss-csrf-clickjacking-dom-flaws",
  },
  {
    id: "appsec-04",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Foundational",
    question:
      "How does a CSRF attack work, and what combination of defenses stops it reliably?",
    modelAnswer:
      "CSRF tricks a signed-in user's browser into sending an unintended state-changing request from an attacker's tab, relying on the browser attaching session cookies automatically. I stop it with unpredictable anti-CSRF tokens verified server-side on every state-changing request, paired with `SameSite=Lax` or `Strict` cookies and Origin/Referer header validation.",
    keyTalkingPoints: [
      "Abuses automatic browser cookie attachment on cross-site requests",
      "Primary defense: unique, server-validated anti-CSRF token",
      "Defense-in-depth: SameSite cookies + Origin verification + re-auth for critical edits",
    ],
    deepDive:
      "Never perform state-changing actions like deleting accounts or updating emails over HTTP `GET` requests.",
    followUpTrap:
      "Follow-up: Why does JSON-only API design sometimes still face CSRF? Answer: If a server skips strict `Content-Type: application/json` enforcement or accepts `text/plain`, a simple HTML form can still post forged JSON-like payloads.",
    relatedLessonSlug: "cyber-m19-xss-csrf-clickjacking-dom-flaws",
  },
  {
    id: "appsec-05",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Intermediate",
    question:
      "Explain IDOR/BOLA in plain English and why switching integer IDs to UUIDs is not a real fix.",
    modelAnswer:
      "IDOR, or Broken Object Level Authorization, happens when an endpoint verifies you are logged in yet forgets to check whether you actually own the requested record—like changing `/invoices/1042` to `/invoices/1043`. UUIDs make guessing harder, yet they leak in logs, URLs, emails, and shared links. The real fix is enforcing server-side ownership checks on every single query and GraphQL resolver.",
    keyTalkingPoints: [
      "Authentication confirms who you are; authorization confirms what you own",
      "Always bind queries to the authenticated user or tenant ID",
      "UUIDs add obscurity, never replacement for access control",
    ],
    deepDive:
      "Enforce ownership in the query itself:\nSELECT * FROM invoices WHERE id = $1 AND tenant_id = $2;",
    followUpTrap:
      "Follow-up: Does this also apply to `PATCH` and `DELETE` endpoints? Answer: Yes—missing checks on write endpoints or nested IDs inside JSON bodies are often even higher severity.",
    relatedLessonSlug: "cyber-m20-idor-ssrf-xxe-file-upload-api-graphql",
  },
  {
    id: "appsec-06",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Intermediate",
    question:
      "How do attackers exploit SSRF in cloud environments, and how do you defend a feature that genuinely must fetch user-provided URLs?",
    modelAnswer:
      "In SSRF, an attacker feeds a URL such as the cloud metadata IP `169.254.169.254` to a server-side fetcher (like a webhook or PDF exporter) to steal temporary IAM credentials or scan internal services. To defend it, I enforce an explicit domain allowlist when possible, resolve DNS and block all private/loopback/link-local IPs right before connecting, restrict redirects, isolate egress through a proxy, and mandate cloud IMDSv2.",
    keyTalkingPoints: [
      "Classic impact: reading internal admin panels or 169.254.169.254 metadata",
      "Block private/link-local IP ranges after DNS resolution (prevents DNS rebinding)",
      "Disable blind HTTP redirects and enforce IMDSv2 token headers in AWS",
    ],
    deepDive:
      "Always validate the resolved IP at connection time rather than checking the URL string once—otherwise DNS rebinding switches a public IP to 127.0.0.1 mid-flight.",
    followUpTrap:
      "Follow-up: Why do naive string checks against `127.0.0.1` fail? Answer: Attackers bypass them using decimal IPs (`2130706433`), IPv6 (`[::1]`), hex notation, or HTTP 302 redirects.",
    relatedLessonSlug: "cyber-m20-idor-ssrf-xxe-file-upload-api-graphql",
  },
  {
    id: "appsec-07",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Scenario",
    question:
      "How would you test for and fix a race condition on a one-time coupon or wallet withdrawal endpoint?",
    modelAnswer:
      "To test safely in an authorized environment, I send a tight burst of parallel identical requests (for instance using single-packet HTTP/2 attacks) against the coupon or transfer endpoint to check if more than one succeeds before the state updates. To fix it, I use atomic conditional SQL updates, row-level locks (`SELECT ... FOR UPDATE`), unique constraints, database `CHECK (balance >= 0)` rules, and idempotency keys.",
    keyTalkingPoints: [
      "TOCTOU: gap between checking state and updating state lets requests double-spend",
      "Atomic SQL update (`WHERE balance >= $amount`) closes the race window",
      "Unique DB constraints enforce one-time coupon redemption reliably",
    ],
    deepDive:
      "Never do `read balance -> check in app code -> write new balance` without wrapping it inside a locked database transaction.",
    followUpTrap:
      "Follow-up: Why does adding a 50ms sleep or frontend disabled button not fix a race condition? Answer: Attackers bypass the UI and hit the API concurrently with raw HTTP requests.",
    relatedLessonSlug: "cyber-m22-business-logic-race-conditions",
  },
  {
    id: "appsec-08",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Scenario",
    question:
      "What is the difference between Web Cache Poisoning and Web Cache Deception, and what causes HTTP Request Smuggling?",
    modelAnswer:
      "Web Cache Poisoning injects a malicious unkeyed header (like `X-Forwarded-Host`) so the CDN caches a harmful response and serves it to everyone else. Web Cache Deception tricks a signed-in user into visiting a URL like `/account/profile.css` so the CDN mistakes private account data for a public static asset and caches it. HTTP Request Smuggling happens when a front-end proxy and back-end server disagree on where one HTTP request ends—typically mixing `Content-Length` and `Transfer-Encoding` headers.",
    keyTalkingPoints: [
      "Poisoning = attacker contaminates shared cached response for others",
      "Deception = victim's private page gets stored inside public cache",
      "Request Smuggling = front-end/back-end framing disagreement (CL.TE / TE.CL)",
    ],
    deepDive:
      "Fix cache bugs with `Cache-Control: private, no-store` on authenticated responses and exact path matching; fix smuggling by normalizing HTTP parsing and speaking HTTP/2 end to end cleanly.",
    followUpTrap:
      "Follow-up: Which header should take precedence per HTTP spec if both Content-Length and Transfer-Encoding appear? Answer: Reject ambiguous duplicate/conflicting framing requests with HTTP 400 outright.",
    relatedLessonSlug: "cyber-m23-http-request-smuggling-cache-attacks",
  },
  {
    id: "appsec-09",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Intermediate",
    question:
      "During a white-box code review, what dangerous sinks do you search for first to catch SSTI, unsafe deserialization, or prototype pollution?",
    modelAnswer:
      "For SSTI, I grep for user input concatenated into template strings passed directly to `render_template_string` or equivalent engines instead of passing data as template variables. For deserialization, I flag unsafe native loaders like Python `pickle`, PHP `unserialize`, or Java `ObjectInputStream` on untrusted bytes. For JavaScript prototype pollution, I audit recursive object merge/clone helpers that fail to block `__proto__`, `constructor`, and `prototype` keys.",
    keyTalkingPoints: [
      "SSTI: never build template source code from user input",
      "Deserialization: use strict data formats like JSON + schema validation",
      "Prototype pollution: guard deep-merge keys against __proto__/constructor",
    ],
    deepDive:
      "White-box auditing starts with entrypoints (routes, headers, jobs) and traces untrusted data straight to dangerous sinks—checking whether sanitization actually runs on every path.",
    followUpTrap:
      "Follow-up: Why is checking `pickle.loads` even behind an HMAC signature safer than raw input, yet still risky if the secret leaks? Answer: Signed bytes block unauthenticated tampering, while switching to JSON removes arbitrary code execution completely.",
    relatedLessonSlug: "cyber-m24-ssti-deserialization-prototype-pollution-whitebox",
  },
  {
    id: "appsec-10",
    sector: "cybersecurity",
    role: "appsec-bug-bounty",
    difficulty: "Foundational",
    question:
      "What separates a high-signal bug bounty report that gets triaged quickly from one that gets closed as informative?",
    modelAnswer:
      "A great report proves real, in-scope security impact cleanly using minimal steps an engineer can reproduce in under two minutes. I include the exact affected endpoint, prerequisites, raw HTTP requests or clean PoC script, realistic business impact (backed by honest CVSS v4.0 metrics), and concrete remediation advice—stopping immediately once impact is confirmed without touching real customer data.",
    keyTalkingPoints: [
      "Verify written scope and avoid destructive tests or bulk data access",
      "Provide exact curl/HTTP reproduction steps with minimal noise",
      "Pair honest CVSS v4.0 impact with a practical root-cause fix",
    ],
    deepDive:
      "Example title: 'Stored IDOR on /api/v2/invoices/{id} allows any authenticated tenant to read other tenants' PDF billing statements'.",
    followUpTrap:
      "Follow-up: Should you submit theoretical missing security headers as Critical bugs? Answer: No—without a working exploit showing real impact, most programs mark standalone header warnings informative or out of scope.",
    relatedLessonSlug: "cyber-m21-bug-bounty-recon-ffuf-nuclei-js",
  },

  // =========================================================================
  // Role 3: Penetration Tester & Red Team Specialist (10)
  // =========================================================================
  {
    id: "pentest-01",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Foundational",
    question:
      "Before sending a single Nmap packet on an engagement, what must be confirmed inside the Rules of Engagement (RoE)?",
    modelAnswer:
      "I confirm exact in-scope IPs, domains, and cloud accounts—plus explicit out-of-scope systems like fragile ICS or payment processors—along with approved testing windows, allowed techniques (such as whether DoS or phishing is forbidden), emergency stop contacts, and signed written authorization. Testing without clear written RoE creates legal and operational risk.",
    keyTalkingPoints: [
      "Signed authorization + exact in-scope/out-of-scope asset list",
      "Testing windows, rate limits, and banned tactics (e.g. no DoS)",
      "Emergency escalation contact and safe data-handling rules",
    ],
    deepDive:
      "Once authorized, pair fast discovery (`masscan` carefully rate-limited) with targeted `nmap -sC -sV` verification so you do not knock over fragile devices.",
    followUpTrap:
      "Follow-up: What do you do if you discover a critical vulnerability on an out-of-scope third-party server linked to the client? Answer: Stop testing that host immediately and notify the client contact.",
    relatedLessonSlug: "cyber-m33-engagement-scoping-roe-nmap-masscan",
  },
  {
    id: "pentest-02",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Intermediate",
    question:
      "Automated vulnerability scanners report ten Critical CVEs. How do you validate them safely instead of blindly firing public exploits?",
    modelAnswer:
      "Scanners often flag software versions without checking backported vendor patches or compensating controls. I inspect service banners, configs, and authentication requirements manually, read every line of any public PoC exploit before running it in an authorized scope so I understand what it modifies or drops, and prove exploitability with harmless checks—like reading a benign banner or confirming command execution safely with `whoami`.",
    keyTalkingPoints: [
      "Rule out distro backported patches (e.g. Debian/RHEL security backports)",
      "Audit every public exploit script before execution (never run blind)",
      "Prove impact safely without crashing services or leaving mess behind",
    ],
    deepDive:
      "Always record exact timestamps, source IP, and cleanup actions when validating high-impact bugs so defenders can correlate tests accurately.",
    followUpTrap:
      "Follow-up: Why do public exploits sometimes fail in real enterprise labs? Answer: Hardcoded target IPs, mismatched Python/library versions, bad offsets, or missing TLS/proxy handling.",
    relatedLessonSlug: "cyber-m34-vulnerability-validation-fixing-public-exploits",
  },
  {
    id: "pentest-03",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Intermediate",
    question:
      "You land a low-privilege shell on a Linux or Windows host. What are the first local privilege escalation checks you run?",
    modelAnswer:
      "On Linux, I inspect `sudo -l`, SUID/SGID binaries, writable cron jobs or systemd services, Linux capabilities, local listening ports, and secrets in config/env files. On Windows, I check `whoami /priv` (especially `SeImpersonatePrivilege`), unquoted or writable service paths, scheduled tasks, stored credentials, registry AlwaysInstallElevated settings, and patch level.",
    keyTalkingPoints: [
      "Linux: sudo rights, SUID, cron/timers, capabilities, config secrets",
      "Windows: token privileges (SeImpersonate), service ACLs, unquoted paths",
      "Check localhost-only services that may hold admin consoles",
    ],
    deepDive:
      "Notice how most real-world privilege escalations come from sloppy permissions and reused credentials—not exotic kernel zero-days.",
    followUpTrap:
      "Follow-up: Why should teams avoid giving `sudo` rights to editors like `vim` or `less`? Answer: Built-in shell escapes allow users to spawn a root shell straight out of the editor.",
    relatedLessonSlug: "cyber-m36-privesc-multi-hop-pivoting",
  },
  {
    id: "pentest-04",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Scenario",
    question:
      "After compromising a dual-homed DMZ server, how do you pivot safely into an internal subnet during a pentest, and how do defenders stop pivoting?",
    modelAnswer:
      "With written authorization covering the internal segment, I route tools cleanly through an encrypted tunnel like SSH dynamic SOCKS forwarding or a scoped agent tunnel (such as Ligolo-ng or Chisel) without altering routing tables recklessly or bridging unauthorized interfaces. Defenders stop pivoting through strict DMZ-to-LAN firewall allowlists, zero lateral SMB/RDP/WinRM across workstations, and tiered admin accounts.",
    keyTalkingPoints: [
      "Use scoped encrypted tunnels (SOCKS / SSH -D) matching engagement scope",
      "Avoid modifying victim firewalls or leaving open relays behind",
      "Defense: micro-segmentation, jump hosts, and blocking east-west traffic",
    ],
    deepDive:
      "Remember that every extra pivot hop slows scans down—use targeted single-port checks rather than noisy full-subnet sweeps.",
    followUpTrap:
      "Follow-up: Why does putting a web server directly on the same flat VLAN as domain controllers make pivoting trivial? Answer: Compromising the app gives instant Layer 2/3 reach to identity infrastructure.",
    relatedLessonSlug: "cyber-m36-privesc-multi-hop-pivoting",
  },
  {
    id: "pentest-05",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Intermediate",
    question:
      "How does BloodHound change Active Directory assessment and defense compared to reading raw LDAP dumps?",
    modelAnswer:
      "Active Directory permissions interact across nested groups, sessions, local admin rights, and GPOs—making multi-step attack paths invisible in flat spreadsheets. BloodHound models those relationships as a graph so both testers and defenders immediately see shortest paths from a low-privilege account to Domain Admin or Tier 0 assets, letting blue teams cut one high-leverage link instead of chasing symptoms.",
    keyTalkingPoints: [
      "Graphs reveal indirect nested group, session, and ACL chains",
      "Shows shortest attack path to Tier 0 (Domain Admins, ADCS, DCs)",
      "Blue teams run BloodHound continuously to eliminate toxic edges",
    ],
    deepDive:
      "Focus remediation on removing broad `GenericAll`, `WriteDACL`, and `ForceChangePassword` edges pointing toward privileged groups or Tier 0 servers.",
    followUpTrap:
      "Follow-up: Does BloodHound automatically exploit Active Directory? Answer: No—it only maps collected identity metadata into a graph to analyze potential privilege paths.",
    relatedLessonSlug: "cyber-m37-ad-enumeration-ldap-powerview-bloodhound",
  },
  {
    id: "pentest-06",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Intermediate",
    question:
      "Compare Kerberoasting, AS-REP Roasting, and NTLM Relay in plain English, plus the top fix for each.",
    modelAnswer:
      "Kerberoasting requests a valid service ticket (TGS) for an account with an SPN and cracks its weak password offline—fixed using gMSAs or 25+ character random passwords. AS-REP Roasting targets accounts with Kerberos pre-authentication disabled to grab crackable material without any password first—fixed by enabling pre-auth everywhere. NTLM Relay forwards live intercepted NTLM authentication straight to another server—fixed by enforcing SMB/LDAP signing and channel binding.",
    keyTalkingPoints: [
      "Kerberoasting: crack TGS offline -> fix with gMSA / long random secrets",
      "AS-REP Roasting: no pre-auth required -> fix by requiring pre-auth",
      "NTLM Relay: forwards auth live -> fix with SMB/LDAP signing & disabling legacy NTLM",
    ],
    deepDive:
      "Because Kerberoasting and AS-REP crack offline, account-lockout policies do not stop them—password entropy and gMSA rotation are the true controls.",
    followUpTrap:
      "Follow-up: Which Kerberos encryption type should enterprises phase out immediately? Answer: Legacy RC4 (etype 23) in favor of AES-256.",
    relatedLessonSlug: "cyber-m38-kerberoasting-asrep-ntlm-relay",
  },
  {
    id: "pentest-07",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Scenario",
    question:
      "What makes Kerberos Unconstrained Delegation and dangerous DACL rights like `WriteDACL` so critical in AD?",
    modelAnswer:
      "A non-DC server configured with Unconstrained Delegation caches the full TGT of anyone authenticating to it—meaning if a Tier 0 admin signs in or gets coerced, the attacker captures their reusable ticket. Similarly, `WriteDACL` or `GenericAll` lets a low-privilege user silently grant themselves `DCSync` or reset passwords on high-value accounts. Defenders fix this with Protected Users, tiered logins, Constrained/RBCD restrictions, and strict ACL auditing.",
    keyTalkingPoints: [
      "Unconstrained Delegation caches incoming user TGTs on the host",
      "WriteDACL / GenericAll allow rewriting permissions on privileged objects",
      "Protected Users group blocks delegation and weak legacy protocols",
    ],
    deepDive:
      "Only Domain Controllers legitimately require Unconstrained Delegation; audit every other computer object regularly.",
    followUpTrap:
      "Follow-up: What specific AD rights enable DCSync? Answer: `DS-Replication-Get-Changes` and `DS-Replication-Get-Changes-All` on the domain root.",
    relatedLessonSlug: "cyber-m39-dacl-ace-delegation-abuse",
  },
  {
    id: "pentest-08",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Intermediate",
    question:
      "Why do misconfigured Active Directory Certificate Services (ADCS) templates (like ESC1) lead straight to Domain Admin?",
    modelAnswer:
      "Certificate templates in ADCS act as identity blueprints. If a template lets low-privilege users enroll, enables client authentication, skips manager approval, and allows the requester to specify an arbitrary Subject Alternative Name (SAN), a user can request a certificate claiming to be a Domain Admin—and authenticate cleanly via Kerberos PKINIT even after passwords change.",
    keyTalkingPoints: [
      "ESC1 combines low-priv enrollment + client auth + requester-supplied SAN + no approval",
      "Issued certificates persist access even if the victim resets their password",
      "Fix by disabling arbitrary SANs, enforcing approval, and locking down CA permissions",
    ],
    deepDive:
      "Also disable legacy HTTP web-enrollment endpoints without EPA/HTTPS to block NTLM relay attacks against ADCS (ESC8).",
    followUpTrap:
      "Follow-up: Why should teams audit ADCS under Tier 0 governance? Answer: Whoever controls certificate issuance effectively controls every identity in the forest.",
    relatedLessonSlug: "cyber-m40-adcs-trusts-mssql-exchange-sccm",
  },
  {
    id: "pentest-09",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Scenario",
    question:
      "In modern enterprise environments protected by EDR and AppLocker/WDAC, what separates a mature red team test from noisy automated tooling?",
    modelAnswer:
      "Mature red teaming emulates realistic adversary objectives quietly to test whether the blue team's detections, alerts, and response playbooks actually work—not just whether a signature is blocked. Rather than dropping known malware payloads blindly, teams review defensive telemetry hypotheses, work closely with white-cell contacts, test living-off-the-land abuse paths, and document exactly which gaps allowed actions to go undetected.",
    keyTalkingPoints: [
      "Focus on testing detection and response maturity, not breaking tools for ego",
      "Coordinate with white-cell / purple team goals and safe rules of engagement",
      "Translate every gap into concrete EDR, WDAC, or SIEM rule improvements",
    ],
    deepDive:
      "WDAC (Windows Defender Application Control) beats basic path blocklists because it verifies signed binaries and blocks untrusted scripts system-wide.",
    followUpTrap:
      "Follow-up: What is a purple team exercise? Answer: Red and blue teams work side by side in real time—running an authorized technique, checking telemetry immediately, and tuning detections together.",
    relatedLessonSlug: "cyber-m43-av-edr-applocker-wdac-evasion",
  },
  {
    id: "pentest-10",
    sector: "cybersecurity",
    role: "pentester-red-team",
    difficulty: "Foundational",
    question:
      "What cleanup and reporting duties finish a professional red team or C2 engagement?",
    modelAnswer:
      "At wrap-up, I remove every dropped test file, scheduled task, registry entry, test account, and temporary firewall change using a running modification log kept throughout the engagement—then verify C2 listeners are torn down safely. For the report, I write an executive business-risk summary for leadership alongside a detailed technical timeline showing exact MITRE ATT&CK steps, artifacts left for blue-team validation, and prioritized fixes.",
    keyTalkingPoints: [
      "Maintain an exact artifact & config-change ledger from day one",
      "Delete all test accounts, payloads, and persistence before closing",
      "Deliver both an executive risk story and reproducible blue-team fixes",
    ],
    deepDive:
      "A forgotten test user or unencrypted loot file on an operator laptop is a serious security incident itself—encrypt and purge client data per contract.",
    followUpTrap:
      "Follow-up: Who reads the executive summary versus the technical findings? Answer: Executives prioritize business impact and budget urgency; engineers use the technical timeline and remediation checklist to close flaws.",
    relatedLessonSlug: "cyber-m44-sliver-c2-operations-artifact-cleanup",
  },

  // =========================================================================
  // Role 4: Cloud & Enterprise Security Architect (10)
  // =========================================================================
  {
    id: "arch-01",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Foundational",
    question:
      "How does the Cloud Shared Responsibility Model shape your IAM and architecture priorities across AWS, Azure, and GCP?",
    modelAnswer:
      "The cloud provider secures the physical data centers, hardware, network fabric, and hypervisor—security *of* the cloud. My team still owns identity and IAM permissions, network firewalling, data encryption settings, OS/container patching (depending on IaaS vs. PaaS), and application code—security *in* the cloud. Because one wildcard IAM role can touch thousands of resources instantly, identity hardening sits at the top of my priority list.",
    keyTalkingPoints: [
      "Provider owns physical/hypervisor; customer owns IAM, data, config, code",
      "Use short-lived federated workload identities instead of static access keys",
      "Enforce phishing-resistant MFA across every privileged cloud login",
    ],
    deepDive:
      "Shift toward managed services and PaaS where practical to reduce manual OS patching burden while keeping strict IAM boundaries.",
    followUpTrap:
      "Follow-up: Who is responsible if an engineer leaves an S3 bucket or GCS bucket publicly readable? Answer: Always the customer—the cloud platform only exposes the configuration control.",
    relatedLessonSlug: "cyber-m45-cloud-iam-m365-attacks",
  },
  {
    id: "arch-02",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Intermediate",
    question:
      "How do you design preventive guardrails and detective visibility across dozens of cloud accounts or projects?",
    modelAnswer:
      "I separate workloads into isolated accounts/projects (dev, staging, prod, security logs) under a central organization. Preventive guardrails like AWS SCPs, Azure Policies, or GCP Organization Policies block risky defaults everywhere—such as disabling public storage buckets or unapproved regions. On top of that, CSPM tools like Google Cloud Security Command Center aggregate findings and alert on IAM drift, exposed keys, and runtime anomalies centrally.",
    keyTalkingPoints: [
      "Multi-account / multi-project blast-radius isolation",
      "Preventive org-level policies (SCP / Org Policy) override single-team mistakes",
      "Central immutable audit logs + CSPM (e.g. Google Cloud SCC) for detection",
    ],
    deepDive:
      "Route all CloudTrail/Cloud Audit Logs into a dedicated security-owned account where even production admins cannot delete history.",
    followUpTrap:
      "Follow-up: Do AWS SCPs grant permissions to users? Answer: No—SCPs only set the maximum permission ceiling; IAM policies must still explicitly allow an action.",
    relatedLessonSlug: "cyber-m46-cloud-defense-google-cloud-scc",
  },
  {
    id: "arch-03",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Intermediate",
    question:
      "What are the highest-leverage controls to prevent container escapes and lateral movement inside Kubernetes?",
    modelAnswer:
      "Containers share the host Linux kernel, so I harden both pod permissions and cluster boundaries. Every pod runs as non-root with `allowPrivilegeEscalation: false`, a read-only root filesystem, dropped Linux capabilities, and no privileged flags or hostPath mounts of sensitive paths like `/var/run/docker.sock`. At the cluster layer, I enable default-deny `NetworkPolicy` rules, tight RBAC, admission controllers, and sandboxed runtimes like gVisor for untrusted workloads.",
    keyTalkingPoints: [
      "Drop ALL Linux capabilities, forbid privileged containers and Docker socket mounts",
      "Apply default-deny Kubernetes NetworkPolicies between namespaces",
      "Isolate untrusted code with microVMs/sandboxes (gVisor or Kata)",
    ],
    deepDive:
      "Minimize base images using distroless or minimal Alpine builds so attackers find zero extra compilers, shells, or unnecessary CVEs inside a compromised container.",
    followUpTrap:
      "Follow-up: Does running a container automatically stop kernel-level privilege exploits? Answer: No—containers rely on Linux namespaces and cgroups sharing one host kernel unless extra sandboxing is enabled.",
    relatedLessonSlug: "cyber-m47-container-kubernetes-escapes",
  },
  {
    id: "arch-04",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Intermediate",
    question:
      "How do you secure a CI/CD software supply chain from source commit to production deployment?",
    modelAnswer:
      "I treat build pipelines as production infrastructure: enforce branch protection with signed commits and peer reviews, pin third-party actions and dependency hashes, run SAST/SCA/secret scans automatically, build inside ephemeral isolated runners, generate a signed SBOM per artifact with provenance attestation, and verify those signatures at admission time before Kubernetes deploys anything.",
    keyTalkingPoints: [
      "Protected branches + short-lived OIDC tokens instead of stored CI secrets",
      "Pinned dependencies + SBOM generation + VEX exploitability tracking",
      "Artifact signing & admission verification (BeyondProd style)",
    ],
    deepDive:
      "Think BeyondProd: production services should trust cryptographically verified build provenance, never simply assume a file copied into a registry is safe.",
    followUpTrap:
      "Follow-up: What problem does VEX solve alongside an SBOM? Answer: An SBOM lists every library present; VEX tells teams whether a CVE in one library is actually reachable and exploitable in their build.",
    relatedLessonSlug: "cyber-m48-iac-cicd-supply-chain-security",
  },
  {
    id: "arch-05",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Foundational",
    question:
      "How would you explain Zero Trust Architecture and OAuth/OIDC safely to an engineering leader?",
    modelAnswer:
      "Zero Trust replaces the old castle-and-moat idea—never assume traffic is safe simply because it came from the office Wi-Fi or VPN. Every request must verify user identity (via OIDC/SSO with phishing-resistant MFA), device posture, and least-privilege access continuously. For delegated API access, I pair OAuth 2.0 with PKCE, short-lived access tokens, server-pinned JWT algorithms, and strict scopes.",
    keyTalkingPoints: [
      "Verify explicitly, enforce least privilege, assume breach",
      "OIDC handles identity (authentication); OAuth 2.0 handles API scopes (authorization)",
      "Always enforce PKCE, short token TTLs, and pinned signing algorithms on JWTs",
    ],
    deepDive:
      "Migration tip: start Zero Trust with identity + MFA + micro-segmented high-value admin apps rather than trying to replace the entire network overnight.",
    followUpTrap:
      "Follow-up: Why should standard JWTs never contain passwords or sensitive personal secrets? Answer: Standard JWS JWTs are only Base64URL-encoded and signed for integrity—anyone who sees the token can decode and read the claims.",
    relatedLessonSlug: "cyber-m15-password-storage-oauth-sso-zero-trust",
  },
  {
    id: "arch-06",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Intermediate",
    question:
      "How should an enterprise prepare for Post-Quantum Cryptography (ML-KEM and ML-DSA) without breaking existing apps?",
    modelAnswer:
      "Start with a cryptographic inventory to see where RSA, ECC, and long-lived encrypted data live—prioritizing sensitive data exposed to 'harvest now, decrypt later' risk. Design systems for crypto-agility so algorithms are configurable rather than hardcoded, then roll out hybrid TLS 1.3 key exchange (`X25519 + ML-KEM-768`) first while planning phased certificate and code-signing migrations toward ML-DSA.",
    keyTalkingPoints: [
      "Prioritize inventory + long-confidentiality data at harvest-now, decrypt-later risk",
      "Hybrid mode (X25519 + ML-KEM-768) keeps classical and quantum protection",
      "Symmetric AES-256 and SHA-256 remain strong; focus migration on RSA/ECC",
    ],
    deepDive:
      "NIST finalized FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA), giving teams standardized algorithms instead of custom research drafts.",
    followUpTrap:
      "Follow-up: Why use hybrid key exchange instead of dropping X25519 immediately? Answer: Hybrid guarantees traffic stays safe even if either the newer post-quantum math or classical math faces an unexpected flaw.",
    relatedLessonSlug: "cyber-m16-post-quantum-cryptography-ml-kem",
  },
  {
    id: "arch-07",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Intermediate",
    question:
      "How do you prioritize memory safety across a large enterprise fleet that runs both modern cloud apps and legacy C/C++ software?",
    modelAnswer:
      "For new internet-facing services, parsers, and security-critical components, I mandate memory-safe languages like Rust, Go, Java, or C# to eliminate whole classes of buffer overflows at the source. For existing C/C++ binaries that cannot be rewritten immediately, I enforce full compiler and OS hardening—Stack Canaries, DEP/NX, full RELRO, ASLR, CFI where supported—plus continuous fuzzing and strict sandboxing.",
    keyTalkingPoints: [
      "Eliminate entire bug classes in new parsers with memory-safe languages",
      "Layer Stack Canaries, DEP/NX, ASLR, and CFI on legacy native binaries",
      "Pair continuous fuzzing with process isolation to shrink blast radius",
    ],
    deepDive:
      "Focus investment on internet-facing untrusted input parsers (image decoders, PDF readers, protocol handlers) first—they carry the highest exploit exposure.",
    followUpTrap:
      "Follow-up: Does enabling DEP/NX alone stop attackers who exploit a memory corruption bug? Answer: No—attackers chain existing code snippets using ROP unless ASLR, CFI, and memory safety block control-flow hijacking.",
    relatedLessonSlug: "cyber-m51-format-strings-rop-dep-aslr-cfi-bypass",
  },
  {
    id: "arch-08",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Scenario",
    question:
      "When would you recommend Confidential Computing / Trusted Execution Environments (TEEs), and what extra guarantee does remote attestation add?",
    modelAnswer:
      "I recommend TEEs (like Intel TDX, AMD SEV-SNP, or ARM confidential realms) when processing highly regulated data, encryption keys, or proprietary AI models on shared cloud infrastructure where you want hardware protection even against a compromised host OS or hypervisor. Remote attestation lets a client verify cryptographically that the exact expected, untampered software image is running inside genuine TEE hardware before releasing secrets.",
    keyTalkingPoints: [
      "Protects data in use via hardware memory encryption against untrusted hosts",
      "Remote attestation proves both genuine hardware and exact code measurement",
      "Still pair TEEs with secure app code, patch cadence, and side-channel hygiene",
    ],
    deepDive:
      "Classic encryption protects data at rest (disk) and in transit (TLS); confidential computing extends protection to data *in use* inside RAM.",
    followUpTrap:
      "Follow-up: Does a TEE fix SQL injection or broken authorization inside the app running inside it? Answer: No—it isolates the runtime from the host, while app bugs inside the enclave still execute faithfully.",
    relatedLessonSlug: "cyber-m54-tee-hardware-security",
  },
  {
    id: "arch-09",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Scenario",
    question:
      "A product team wants to connect an LLM agent to internal email, Jira, and SQL via MCP servers. What architecture keeps prompt injection from causing a breach?",
    modelAnswer:
      "I never rely on system-prompt wording as a security boundary. Instead, I enforce controls *outside* the model: separate untrusted text parsing from privileged tool execution (dual-LLM / CaMeL style), scope every MCP tool to minimal read-only permissions by default, require explicit human approval for side-effect actions like sending emails or modifying records, pin and audit approved MCP servers, restrict network egress, and log every tool call immutably.",
    keyTalkingPoints: [
      "Treat all external docs, web pages, and emails as untrusted data",
      "Enforce deterministic policy gates and least-privilege MCP schemas outside the LLM",
      "Require human confirmation for irreversible writes, deletes, or external sends",
    ],
    deepDive:
      "Apply the 'Rule of Two': avoid giving a single unmonitored agent session all three at once—untrusted external input, access to private data, and freedom to send data externally.",
    followUpTrap:
      "Follow-up: Why can an agent still leak secrets even with read-only tools? Answer: If it can render external markdown images, craft outbound URLs, or post summaries to shared channels, indirect prompt injection can exfiltrate what it reads.",
    relatedLessonSlug: "cyber-m58-mcp-server-agentic-browser-vulnerabilities",
  },
  {
    id: "arch-10",
    sector: "cybersecurity",
    role: "cloud-security-architect",
    difficulty: "Foundational",
    question:
      "How do you prioritize security roadmap spending for a board using NIST CSF 2.0, ISO 27001, and business risk?",
    modelAnswer:
      "Boards do not fund CVEs in isolation—they fund risk reduction tied to business goals. I map current gaps across NIST CSF 2.0's six functions (Govern, Identify, Protect, Detect, Respond, Recover) while tracking certifiable controls under ISO 27001 and AI lifecycle governance. Each proposal states likelihood, business impact, cost, residual risk, and clear metrics like phishing-resistant MFA coverage, backup restore time, and mean time to contain.",
    keyTalkingPoints: [
      "Translate technical gaps into Likelihood x Business Impact",
      "Use NIST CSF 2.0 'Govern' to tie executive ownership to measurable outcomes",
      "Track four risk treatments: Mitigate, Transfer, Avoid, or formally Accept",
    ],
    deepDive:
      "Backups are only real once restore drills prove you meet RTO (how fast systems come back) and RPO (how much recent data you can afford to lose).",
    followUpTrap:
      "Follow-up: Should an engineer informally accept a high business risk? Answer: Never—formal risk acceptance requires written sign-off from the accountable business owner with an expiration review date.",
    relatedLessonSlug: "cyber-m63-iso27001-nist-csf-gdpr-ai-governance",
  },
];
