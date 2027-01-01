import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Idempotent 20-Set Weighted Assessment Seeder for OrionCampus.
 * Usage:
 *   node scripts/seed-assessments.mjs
 *   node scripts/seed-assessments.mjs --dry-run
 */

const SETS_PER_ASSESSMENT = 20;
const DRY_RUN = process.argv.includes("--dry-run");

const NETWORKING_SLUG = "complete-networking-mastery";
const CYBERSECURITY_SLUG = "complete-cybersecurity-mastery";
const ISAD_SLUG = "complete-isad-mastery";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

/** Deterministic seeded PRNG (Mulberry32) so re-running produces idempotent distinct sets 1..20. */
function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedText) {
  let a = hashSeed(seedText) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(items, rng) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function uniqueFourOptions(correct, distractors, rng) {
  const cleanCorrect = String(correct).trim();
  const seen = new Set([cleanCorrect.toLowerCase()]);
  const picked = [];
  for (const d of shuffleWithRng(distractors, rng)) {
    const clean = String(d).trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      picked.push(clean);
    }
    if (picked.length === 3) break;
  }
  const fallbackDistractors = [
    "Disable all validation checks and leave defaults open",
    "Route traffic directly without logging or verification",
    "Apply an undocumented manual override with no rollback plan",
    "Ignore layer boundaries and merge all environments into one",
  ];
  for (const fb of fallbackDistractors) {
    if (picked.length === 3) break;
    if (!seen.has(fb.toLowerCase())) {
      seen.add(fb.toLowerCase());
      picked.push(fb);
    }
  }
  const all = shuffleWithRng([cleanCorrect, ...picked], rng);
  return {
    options: all,
    correct_index: all.indexOf(cleanCorrect),
  };
}

// ---------------------------------------------------------------------------
// Curated Domain MCQ Banks (30+ high-signal items per discipline)
// ---------------------------------------------------------------------------

const DOMAIN_MCQS = {
  networking: [
    ["Which OSI layer uses MAC addresses to deliver frames inside a single local LAN segment?", "Data Link Layer (Layer 2)", ["Network Layer (Layer 3)", "Transport Layer (Layer 4)", "Session Layer (Layer 5)", "Application Layer (Layer 7)"], "Switches inspect Layer 2 Ethernet MAC headers to forward frames on the same local subnet."],
    ["Which protocol resolves an IPv4 address into a local Ethernet MAC address on a LAN?", "ARP", ["DNS", "DHCP", "ICMP", "SNMP"], "ARP sends a broadcast asking which local host owns a given IPv4 address and caches the MAC reply."],
    ["Which transport protocol uses sequence numbers, acknowledgments, and retransmissions for reliable delivery?", "TCP", ["UDP", "ICMP", "IGMP", "ARP"], "TCP guarantees ordered, reliable delivery through three-way handshakes and acknowledgments."],
    ["How many usable host IPv4 addresses exist inside a /26 subnet?", "62 usable hosts", ["64 usable hosts", "30 usable hosts", "126 usable hosts", "14 usable hosts"], "A /26 has 6 host bits (2^6 = 64 addresses), minus network and broadcast addresses = 62 usable."],
    ["What is the subnet mask corresponding to CIDR prefix /27?", "255.255.255.224", ["255.255.255.192", "255.255.255.240", "255.255.255.128", "255.255.255.248"], "Three borrowed bits in the last octet equal 128 + 64 + 32 = 224."],
    ["Which IEEE standard defines 802.1Q VLAN frame tagging across switch trunk links?", "IEEE 802.1Q", ["IEEE 802.3af", "IEEE 802.11ax", "IEEE 802.1X", "IEEE 802.5"], "802.1Q inserts a 4-byte VLAN tag into Ethernet frames carried across trunk ports."],
    ["What is the primary purpose of Spanning Tree Protocol (STP) on redundant Layer 2 links?", "Prevent Layer 2 switching loops and broadcast storms", ["Encrypt management sessions over SSH", "Translate private IPv4 addresses to public IPs", "Assign dynamic host IP addresses", "Prioritize voice packets over bulk transfers"], "STP blocks redundant paths logically so frames cannot circulate infinitely around a switch loop."],
    ["In STP root bridge elections, which switch wins the role?", "The switch with the lowest Bridge ID (priority + MAC)", ["The switch with the highest uptime", "The switch with the largest MAC address", "The switch with the fewest ports", "The switch assigned the highest priority number"], "STP always elects the lowest Bridge ID as the root bridge."],
    ["Which dynamic routing protocol uses Dijkstra's Shortest Path First algorithm and link cost?", "OSPF", ["RIPv2", "Static Routing", "ARP", "HSRP"], "OSPF builds a link-state database and calculates shortest loop-free paths using cost."],
    ["What is the default Cisco Administrative Distance of OSPF compared to static routes?", "OSPF is 110; static routes are 1", ["OSPF is 1; static routes are 110", "Both share Administrative Distance 90", "OSPF is 120; static routes are 170", "OSPF is 20; static routes are 200"], "Lower Administrative Distance is preferred, so static routes (1) override OSPF (110)."],
    ["What is the correct four-step order of the DHCP DORA process?", "Discover, Offer, Request, Acknowledge", ["Direct, Open, Reply, Assign", "Discover, Request, Offer, Acknowledge", "Dial, Option, Reserve, Activate", "Detect, Obtain, Renew, Abort"], "Clients broadcast Discover, servers send Offer, clients broadcast Request, and the chosen server replies Acknowledge."],
    ["What is the primary job of PAT (Port Address Translation / NAT overload)?", "Map many private hosts onto one public IP using unique port numbers", ["Assign MAC addresses to virtual machines", "Encrypt DNS lookups over UDP", "Replace Layer 2 switches with hubs", "Block ICMP echo replies permanently"], "PAT tracks source TCP/UDP port numbers so thousands of internal sessions share one public IP."],
    ["Where should an Extended ACL normally be placed to save network bandwidth?", "As close to the source as possible", ["Only on the destination switch access port", "Only on the ISP DNS resolver", "On the wireless printer VLAN", "At the center of the OSPF backbone only"], "Extended ACLs match source and destination plus ports, dropping unwanted traffic before it consumes backbone links."],
    ["Why does SSH replace Telnet for router and switch administration?", "SSH encrypts credentials and session traffic", ["SSH skips authentication checks", "SSH runs only over Layer 2", "Telnet requires TLS certificates", "SSH uses unencrypted UDP packets"], "Telnet transmits usernames, passwords, and commands in clear text, while SSH encrypts the full session."],
    ["Which protocol collects time-series interface metrics and alerts for network monitoring?", "SNMP", ["FTP", "POP3", "TFTP", "BGP"], "SNMP polls device MIB counters and delivers trap notifications to NMS dashboards."],
    ["In MikroTik RouterOS, which feature splits total bandwidth evenly across active users automatically?", "PCQ (Per Connection Queue)", ["Simple Static ARP", "Telnet Proxy", "DNS Cache Flush", "MAC Filter Logging"], "PCQ creates dynamic sub-queues per source or destination address to enforce fair bandwidth sharing."],
    ["Which protocol authenticates ISP broadband subscribers using username/password over Ethernet?", "PPPoE", ["RIPv2", "ICMPv6", "VTP", "LLDP"], "PPPoE encapsulates PPP sessions across Ethernet links to manage ISP subscriber login and IP allocation."],
    ["Which cloud construct provides isolated virtual networking inside AWS?", "Amazon VPC", ["AWS S3 Glacier", "Route 53 Registrar", "IAM Password Policy", "AWS Artifact"], "A Virtual Private Cloud (VPC) isolates subnets, route tables, and security groups in the cloud."],
    ["What differentiates a stateful firewall from a basic stateless packet filter?", "It tracks active connection states and permits valid return traffic automatically", ["It ignores IP headers completely", "It only operates on optical fiber", "It disables TCP handshakes", "It replaces DNS servers"], "Stateful firewalls maintain a session table so reply packets belonging to authorized flows pass cleanly."],
    ["What is the first step in a disciplined NOC Layer 1 to Layer 3 troubleshooting flow?", "Verify physical link status, cables, and interface errors", ["Reload the core BGP router immediately", "Delete all firewall policies", "Factory reset the DNS server", "Disable Spanning Tree globally"], "Structured bottom-up troubleshooting catches unplugged cables and bad optics before complex Layer 3 changes."],
    ["Which HSRP option allows a recovered primary router with higher priority to reclaim Active duty?", "preempt", ["passive-interface", "no shutdown", "portfast", "bpduguard"], "Without preempt, a higher-priority router waits in Standby after recovering until the Active router fails."],
    ["What is the standard TCP port used for HTTPS web traffic?", "443", ["80", "22", "53", "25"], "HTTPS encrypts HTTP inside TLS over TCP port 443 by default."],
    ["Which link aggregation protocol negotiates bundled switch ports dynamically across vendors?", "LACP (IEEE 802.3ad / 802.1AX)", ["DHCPv6", "OSPFv3", "STP", "SYSLOG"], "LACP is the open standard protocol for aggregating multiple physical Ethernet links into one logical channel."],
    ["What is the purpose of a Default Route (0.0.0.0/0)?", "Forward packets destined for unknown networks toward the next-hop gateway", ["Block all broadcast traffic permanently", "Reserve private RFC 1918 addresses", "Tag frames for VLAN 10", "Synchronize system clocks"], "A default route serves as the gateway of last resort when no more-specific route matches."],
    ["Why does DNS typically rely on UDP port 53 for standard queries?", "Low overhead allows fast single-packet lookup transactions", ["UDP encrypts DNS zones automatically", "TCP cannot carry IPv4 addresses", "DNS ignores response packets", "Switches block TCP port 53"], "Standard DNS queries fit inside small UDP datagrams without TCP handshake overhead, falling back to TCP for large responses or zone transfers."],
    ["In Python Netmiko automation, how should device SSH credentials be supplied in production?", "Via environment variables or a dedicated secrets vault", ["Hard-coded in public source files", "Embedded inside commit messages", "Stored in plaintext HTTP headers", "Written inside DNS TXT records"], "Externalizing credentials prevents accidental secret leaks in source control repositories."],
    ["What does MTU (Maximum Transmission Unit) govern on an Ethernet interface?", "Largest Layer 3 packet size forwarded without fragmentation", ["Maximum number of VLANs per chassis", "Total RAM installed on the router", "Maximum SSH login attempts", "DNS cache lifetime in seconds"], "Standard Ethernet MTU is 1500 bytes; oversizing causes fragmentation or dropped packets when DF is set."],
    ["Which CIDR rule must be followed first when performing VLSM subnet allocation?", "Allocate the largest required subnet blocks first", ["Assign smallest /30 links before large LANs", "Pick random private octets", "Overlap unused ranges temporarily", "Ignore broadcast addresses"], "Ordering requirements from largest to smallest prevents address fragmentation and overlapping subnets."],
    ["Which service keeps router and switch timestamps synchronized for reliable log correlation?", "NTP", ["SMTP", "RDP", "FTP", "BGP"], "Accurate UTC timestamps across devices are essential for correlating incidents and troubleshooting timelines."],
    ["What distinguishes an IDS from an IPS?", "IDS passively alerts on mirrored traffic, while IPS sits inline to block threats", ["IDS encrypts emails while IPS routes BGP", "IDS only checks Wi-Fi while IPS only checks fiber", "IDS modifies packet payloads actively", "IPS requires no signatures or rules"], "An IPS can drop malicious packets directly in-path, whereas an IDS alerts out-of-band without dropping traffic."],
  ],
  cybersecurity: [
    ["Which pillar of the CIA triad guarantees that information is not altered without authorization?", "Integrity", ["Confidentiality", "Availability", "Attribution", "Elasticity"], "Integrity ensures data remains accurate, trustworthy, and free from unauthorized modification."],
    ["Which principle limits every user and service account to only the minimum permissions required for its task?", "Least Privilege", ["Security by Obscurity", "Defense by Default Open", "Open Relay", "Implicit Trust"], "Least privilege reduces blast radius if an account or process is compromised."],
    ["Why should passwords be stored with Argon2id or bcrypt instead of plain SHA-256?", "Slow memory-hard salted hashing resists offline brute-force and rainbow table attacks", ["Plain SHA-256 allows reversible decryption", "Argon2id sends passwords in clear text", "bcrypt omits per-user salts", "SHA-256 cannot hash strings longer than 8 characters"], "Adaptive salted password hashes intentionally slow down attackers cracking leaked databases."],
    ["Which cryptographic mechanism provides both confidentiality and tamper-detection authenticity in one operation?", "AEAD (for example, AES-256-GCM or ChaCha20-Poly1305)", ["Base64 encoding", "Plain ECB mode", "ROT13 cipher", "Unkeyed MD5 checksum"], "Authenticated Encryption with Associated Data detects any modification to ciphertext before decrypting."],
    ["What is the primary goal of TLS 1.3 compared to legacy TLS versions?", "Remove weak ciphers and complete encrypted handshakes faster with forward secrecy", ["Eliminate certificates on public sites", "Transmit session keys in clear text", "Disable encryption on login forms", "Use MD5 for all signatures"], "TLS 1.3 mandates ephemeral Diffie-Hellman/ECDHE key exchange and removes obsolete algorithms."],
    ["Which NIST post-quantum standard addresses key encapsulation against future quantum computers?", "ML-KEM (FIPS 203)", ["DES-CBC", "RC4", "MD5-HMAC", "Telnet v2"], "ML-KEM replaces classical RSA/ECDH key exchange in hybrid TLS handshakes to resist harvest-now-decrypt-later risks."],
    ["What is the most reliable primary defense against SQL Injection in application code?", "Parameterized queries (prepared statements)", ["Client-side JavaScript length checks", "Hiding table names inside comments", "Base64-encoding the entire form", "Renaming the login URL"], "Prepared statements strictly separate executable SQL structure from untrusted user input data."],
    ["Which browser security header restricts which scripts, styles, and origins may execute on a page?", "Content-Security-Policy (CSP)", ["X-Powered-By", "Cache-Control", "Access-Control-Max-Age", "User-Agent"], "A strong CSP reduces Cross-Site Scripting (XSS) impact by allowlisting approved script sources."],
    ["Which vulnerability occurs when a server fetches an internal URL supplied directly by an untrusted user?", "Server-Side Request Forgery (SSRF)", ["Clickjacking", "DNS Zone Caching", "ARP Spoofing", "Buffer Alignment"], "SSRF abuses server network reachability to hit metadata endpoints or internal APIs unless egress allowlists are enforced."],
    ["Which authorization flaw lets a user access another customer's record simply by changing an ID parameter?", "IDOR / Broken Object Level Authorization", ["Cross-Site Timing", "Padding Oracle", "Race-Free Deadlock", "Weak TLS Compression"], "Every object endpoint must verify server-side ownership or role permissions for the authenticated caller."],
    ["In Splunk and Elastic SOC workflows, what is the primary purpose of Sigma rules?", "Vendor-neutral detection rules that translate cleanly into SIEM queries", ["Compressing raw disk images", "Compiling C++ kernel drivers", "Generating TLS private keys", "Automating DNS zone transfers"], "Sigma lets security teams share portable detection logic across Splunk, Elastic, and Sentinel."],
    ["Which Windows telemetry source logs process creation with command lines, hashes, and parent processes?", "Sysmon (for example, Event ID 1)", ["Print Spooler Status", "DHCP Lease Renewal", "Battery Health Monitor", "Screensaver Policy"], "Sysmon Event ID 1 provides high-fidelity process lineage critical for SOC detection and hunting."],
    ["In the MITRE ATT&CK framework, what does a Tactic represent?", "The adversary's tactical objective (why an action is taken)", ["The exact malware file hash", "The server IP subnet mask", "The SOC analyst shift schedule", "The TLS cipher suite ID"], "Tactics (such as Credential Access or Persistence) group specific adversary Techniques by objective."],
    ["Which artifact on Windows tracks executed programs for disk forensics timelines?", "Amcache / ShimCache / Prefetch", ["Browser favicon cache only", "Monitor EDID profile", "TCP window scaling flag", "Wallpaper JPEG header"], "Windows execution artifacts help investigators confirm when and from where suspicious binaries ran."],
    ["Which tool is widely used for volatile RAM memory forensics analysis?", "Volatility", ["Nmap", "ffuf", "Certbot", "Netcat"], "Volatility extracts processes, network sockets, injected code, and handles from memory dumps."],
    ["Which Kerberos attack requests TGS tickets for service accounts with SPNs to crack offline?", "Kerberoasting", ["DNS Sinkholing", "ARP Gratuitous Reply", "ICMP Redirect", "XSS DOM Sinking"], "Any domain user can request a service ticket encrypted with the service account hash unless strong keys or gMSAs are used."],
    ["What is the best defensive control to break lateral movement paths in Active Directory?", "Tiered administration, least-privilege DACLs, and strong gMSA passwords", ["Adding all helpdesk users to Domain Admins", "Enabling SMBv1 globally", "Disabling Kerberos auditing", "Sharing one local admin password on every host"], "Strict tiering prevents compromised workstation credentials from reaching Tier 0 identity controllers."],
    ["Which software supply chain artifact inventories all direct and transitive dependencies in a build?", "SBOM (Software Bill of Materials)", ["Robots.txt", "ICMP Traceroute Log", "BIOS Beep Table", "WHOIS Privacy Notice"], "An SBOM enables rapid vulnerability response whenever a widely shared library flaw is disclosed."],
    ["What does DEP / NX memory protection prevent on modern operating systems?", "Executing instructions directly inside writable stack or heap data pages", ["Reading files from HTTPS servers", "Encrypting disk partitions", "Running scheduled cron jobs", "Logging kernel crashes"], "Non-executable memory stops classic direct shellcode injection into stack buffers."],
    ["What protection defeats hard-coded return addresses by randomizing memory base locations per run?", "ASLR (Address Space Layout Randomization)", ["NAT Overload", "ARP Inspection", "CSP Frame Ancestors", "DNSSEC"], "ASLR forces exploit authors to obtain an information leak before predicting module addresses."],
    ["Which defense helps stop prompt injection in tool-using AI/LLM agents?", "Separating untrusted data from privileged control instructions with tool policy gates", ["Asking the model politely to ignore hackers", "Removing all audit logs from tool calls", "Giving every prompt unrestricted shell access", "Hiding the system prompt inside client HTML"], "Strict data-control separation and explicit authorization gates prevent untrusted content from steering privileged tools."],
    ["What is the key role of WebAuthn / Passkeys in modern authentication?", "Phishing-resistant public-key authentication bound tightly to the exact origin", ["Storing reusable six-digit PINs in plain text", "Replacing TLS with HTTP", "Allowing blank passwords on mobile", "Sharing static recovery keys across teams"], "Passkeys verify the browser origin cryptographically so fake phishing domains cannot replay credentials."],
    ["In Suricata and Zeek network monitoring, how do the two tools complement each other?", "Suricata provides signature-based IDS/IPS alerts while Zeek generates structured protocol logs", ["Both replace DNS resolvers", "Zeek blocks physical Ethernet ports", "Suricata replaces SQL databases", "Both only inspect USB keyboards"], "Pairing alert signatures with rich Zeek connection metadata accelerates incident investigation."],
    ["What is the purpose of Rules of Engagement (RoE) before starting a penetration test?", "Formally define authorized scope, timing, emergency contacts, and prohibited actions", ["Publish all target passwords publicly", "Disable logging across client firewalls", "Replace backups with production writes", "Authorize unlimited social engineering worldwide"], "Written RoE ensure ethical, legal, and safe testing aligned with stakeholder authorization."],
    ["Which Kubernetes hardening step limits container escape and lateral blast radius?", "Run containers as non-root with dropped capabilities and strict NetworkPolicies", ["Mount host /var/run/docker.sock into every pod", "Enable privileged mode on all workloads", "Share cluster-admin tokens in ConfigMaps", "Disable admission controllers"], "Least-privilege pod security contexts and network segmentation isolate compromised containers."],
    ["In NIST SP 800-61 incident response, what comes immediately after Detection and Analysis?", "Containment, Eradication, and Recovery", ["Budget Forecasting", "Marketing Press Release", "Hardware Disposal Only", "Annual Password Reset"], "Containing the threat quickly prevents further damage before full eradication and verified recovery."],
    ["Which attack abuses HTTP header parsing differences between a front-end proxy and back-end server?", "HTTP Request Smuggling", ["Port Scanning", "MAC Flooding", "VLAN Hopping", "Clickjacking"], "Desynchronized Content-Length / Transfer-Encoding handling lets attackers hide a second request inside one TCP stream."],
    ["Why does a stack canary defend against classic stack buffer overflows?", "The runtime checks whether a secret guard value before the return address was corrupted", ["It encrypts CPU registers permanently", "It moves functions into cloud storage", "It disables TCP sockets", "It replaces BIOS firmware"], "If an overflow overwrites the canary, the program aborts safely before jumping to a tampered return address."],
    ["Which file-transfer/analysis risk does hardware side-channel mitigation address (e.g., Spectre)?", "Speculative execution leaking secrets through CPU cache timing differences", ["Ethernet cable bending radius", "Email attachment file extensions", "SQL syntax typos", "Password dictionary length"], "Side-channel attacks infer secret bits indirectly via shared microarchitectural timing behavior."],
    ["What does ISO 27001 / NIST CSF governance primarily provide to an enterprise?", "Structured risk management, repeatable controls, accountability, and continuous improvement", ["A guarantee of zero future vulnerabilities", "Elimination of all security engineers", "Automatic replacement of firewalls", "Exemption from privacy laws"], "Governance frameworks align technical security controls with measurable business risk and compliance."],
  ],
  isad: [
    ["Which information system type captures high-volume day-to-day business events like sales receipts and payroll entries?", "TPS (Transaction Processing System)", ["ESS (Executive Support System)", "DSS (Decision Support System)", "Expert CAD Tool", "Compiler Pipeline"], "TPS reliably records operational transactions that feed upstream MIS and DSS reporting."],
    ["Which SDLC model delivers working increments iteratively while embracing changing stakeholder feedback?", "Agile / Incremental Development", ["Strict Big-Bang Waterfall", "Ad-Hoc Unplanned Coding", "Hardware Fabrication Only", "Static Documentation Archive"], "Iterative delivery lowers risk by validating real working software with stakeholders early."],
    ["What is the primary purpose of a Work Breakdown Structure (WBS) in project planning?", "Decompose project scope hierarchically into manageable, estimable work packages", ["Replace the database schema", "Eliminate risk registers permanently", "Write UML sequence messages", "Monitor server CPU usage"], "A clear WBS clarifies deliverables, ownership, schedule estimates, and cost tracking."],
    ["Which feasibility dimension asks whether staff and workflows can realistically adopt the new system?", "Operational Feasibility", ["Technical Feasibility", "Network Bandwidth Only", "Hardware Warranty", "Compiler Compatibility"], "Operational feasibility assesses organizational readiness, user acceptance, and day-to-day fit."],
    ["In Critical Path Method (CPM), what is the Total Slack (Float) of every activity on the Critical Path?", "0", ["Equal to the project duration", "Always negative two days", "Equal to optimistic time O", "Always 50 percent"], "Critical path tasks have zero slack; any delay directly postpones overall project completion."],
    ["In a CPM Forward Pass, how is Earliest Finish (EF) calculated?", "EF = ES + Duration", ["EF = LF - Duration", "EF = LS - ES", "EF = (O + 4M + P) / 6", "EF = EV - PV"], "Forward pass moves start-to-finish computing earliest possible start and finish times."],
    ["Which PERT formula computes Expected Time (te) from Optimistic (O), Most Likely (M), and Pessimistic (P) estimates?", "te = (O + 4M + P) / 6", ["te = (O + M + P) / 3", "te = (P - O) / 6", "te = (P - O)^2 / 36", "te = O + M + P"], "PERT gives four times weight to the most likely estimate in a beta-distribution average."],
    ["How does a Non-Functional Requirement differ from a Functional Requirement?", "It defines quality constraints (performance, security, reliability) rather than specific user actions", ["It is optional and never tested", "It lists database primary keys only", "It replaces stakeholder interviews", "It excludes latency targets"], "Functional describes what the system does; non-functional specifies how well it must perform."],
    ["Which requirements elicitation technique brings stakeholders together in a facilitated workshop to resolve conflicts fast?", "JAD (Joint Application Development)", ["Passive Port Scanning", "Log Rotation", "Solo Brainstorming", "Cold Email Blast"], "Facilitated JAD sessions accelerate alignment across business owners, users, and analysts."],
    ["In UML Use Case Diagrams, when should the <<include>> relationship be used?", "When a base use case always invokes a mandatory shared sub-behavior", ["When a sub-behavior runs only under an optional condition", "When linking two external actors together", "When modeling database tables", "When marking project milestones"], "<<include>> denotes mandatory reuse; <<extend>> represents optional or conditional behavior."],
    ["What is the primary benefit of swimlanes in a UML Activity Diagram?", "Show clearly which role, department, or system owns each action", ["Calculate network subnet masks", "Estimate Earned Value variances", "Specify private class attributes", "Replace SQL foreign keys"], "Swimlanes partition workflow steps horizontally or vertically by responsibility."],
    ["Which Activity Diagram element splits one flow into concurrent parallel paths and later synchronizes them?", "Fork and Join bars", ["Decision and Merge diamonds", "Actor stick figures", "Aggregation diamonds", "Deployment cubes"], "Fork launches parallel execution branches; Join waits until all incoming branches finish."],
    ["In UML State Machine Diagrams, what must evaluate to true for a guarded transition to fire?", "The bracketed [guard] condition", ["The class constructor visibility", "The external entity code", "The component socket ID", "The WBS task number"], "A transition fires when its trigger event occurs and its [guard] boolean condition is true."],
    ["How does Composition differ from Aggregation in UML Class Diagrams?", "Composition (filled diamond) implies strong ownership where parts cannot outlive the whole", ["Aggregation (hollow diamond) deletes parts automatically", "Composition forbids multiplicity values", "Aggregation replaces inheritance", "They have identical lifecycle semantics"], "Filled diamond Composition binds part lifetimes strictly to their owning container class."],
    ["What design quality rule encourages focused classes with minimal unnecessary dependencies?", "High cohesion and low coupling", ["Low cohesion and tight global coupling", "Duplicating business logic across layers", "Replacing interfaces with public globals", "Putting all methods in one giant class"], "High cohesion keeps each module focused; low coupling makes changes safer and easier to test."],
    ["In UML Sequence Diagrams, which combined fragment represents conditional if/else branches?", "alt", ["loop", "opt", "par", "ref"], "The alt fragment models mutually exclusive branches; opt models a single optional block."],
    ["What is the difference between a UML Component Diagram and a Deployment Diagram?", "Component models logical software modules/interfaces; Deployment models physical/cloud runtime nodes", ["Component measures ROI while Deployment measures PERT", "Deployment hides all servers and artifacts", "Component shows only user stick figures", "They are interchangeable names for DFDs"], "Logical architecture (Component) maps onto physical execution infrastructure (Deployment)."],
    ["Which rule violation in a Data Flow Diagram (DFD) is known as a 'Black Hole'?", "A process that receives input data flows but produces no outputs", ["A process that creates output without input", "An external entity sending data to a process", "A Level-1 diagram balancing its Context diagram", "A labeled data flow entering a data store"], "A Black Hole consumes inputs without outputting anything; a Miracle outputs without inputs."],
    ["Which connection is strictly illegal in standard DFD syntax?", "Direct flow between two External Entities or directly between two Data Stores", ["External Entity to Process", "Process to Data Store", "Data Store to Process", "Process to External Entity"], "Every legal flow between entities or data stores must pass through a transforming Process."],
    ["In Earned Value Management (EVM), what does CPI = EV / AC below 1.0 indicate?", "The project is over budget (spending more than value earned)", ["The project is under budget", "The project has zero critical path slack", "The requirements document is frozen", "The project is ahead of schedule"], "CPI > 1.0 is favorable (under budget); CPI < 1.0 signals cost overrun."],
    ["In Earned Value Management (EVM), what does SPI = EV / PV greater than 1.0 indicate?", "The project is ahead of schedule", ["The project is behind schedule", "The project is over budget automatically", "The risk register is empty", "All risks were transferred"], "SPI compares Earned Value against Planned Value; above 1.0 means more work completed than planned."],
    ["Which EVM formula estimates total final cost at completion assuming current cost efficiency continues?", "EAC = BAC / CPI", ["EAC = EV - PV", "EAC = BAC * SPI", "EAC = AC - EV", "EAC = (P - O) / 6"], "Dividing Budget at Completion (BAC) by CPI projects final cost at the observed efficiency rate."],
    ["In quantitative Risk Analysis, how is basic Risk Exposure calculated?", "Probability x Impact", ["Budget + Duration", "EV - AC", "ES + Duration", "CPI / SPI"], "Multiplying likelihood by consequence prioritizes risks objectively for mitigation planning."],
    ["Purchasing cyber insurance or outsourcing a specialized penalty risk is an example of which risk strategy?", "Transfer", ["Avoid", "Accept", "Ignore", "Escalate Only"], "Risk transfer shifts financial impact to a third party via contracts, SLAs, or insurance."],
    ["Why must Level-1 DFD boundary inputs and outputs match the Context Diagram?", "To preserve DFD balancing and consistency across decomposition levels", ["To hide data stores from analysts", "To eliminate actor stick figures", "To increase Critical Path slack", "To replace project ROI math"], "Balancing guarantees no external data flow mysteriously appears or disappears when zooming in."],
    ["Which UML visibility symbol denotes a private attribute or method accessible only inside its class?", "- (minus)", ["+ (plus)", "# (hash)", "~ (tilde)", "* (asterisk)"], "Standard UML notation uses + for public, - for private, and # for protected."],
    ["Which economic metric measures the time needed for cumulative project benefits to recover initial investment?", "Payback Period", ["Total Float", "Critical Ratio", "Standard Deviation", "Coupling Factor"], "Shorter payback periods reduce exposure to long-term uncertainty and capital lock-up."],
    ["What does a System Requirements Specification (SRS) document establish?", "A testable, unambiguous contract of functional and non-functional requirements", ["Final compiled binary code", "Employee vacation schedules", "Server rack cable labels", "Personal developer journals"], "An SRS anchors design, implementation, acceptance testing, and change control."],
    ["Which risk strategy chooses to change scope or technology so the risk cannot occur at all?", "Avoid", ["Accept", "Transfer", "Defer", "Monitor Only"], "Avoidance eliminates the risk source rather than simply softening its impact."],
    ["Why does a Systems Analyst document ethics and privacy constraints during requirements gathering?", "To safeguard stakeholder data, legal compliance, and public trust before implementation", ["To skip usability testing later", "To inflate project EAC estimates", "To bypass SRS reviews", "To avoid UML state machines"], "Ethical analysis prevents harmful, non-compliant, or insecure system designs from reaching production."],
  ],
};

// ---------------------------------------------------------------------------
// Final Exam Parameterized Problem-Solving & Scenario Generators
// ---------------------------------------------------------------------------

function buildFinalProblemSolving(courseSlug, setNumber) {
  const s = setNumber;
  if (courseSlug === NETWORKING_SLUG) {
    const prefix = [24, 25, 26, 27, 28, 29, 30][s % 7];
    const hostBits = 32 - prefix;
    const total = 2 ** hostBits;
    const usable = total - 2;

    const rttMs = 20 + s * 2;
    const windowKb = 64 + (s % 5) * 16;
    const throughputMbps = Number(
      (((windowKb * 8 * 1000) / rttMs) / 1000).toFixed(2)
    );

    const bw1 = 100;
    const bw2 = 10 * (1 + (s % 4));
    const link1Cost = Math.max(1, Math.round(100 / bw1));
    const link2Cost = Math.max(1, Math.round(100 / bw2));
    const backupHops = 2 + (s % 3);
    const primaryCost = link1Cost + link2Cost + s;
    const backupCost = backupHops * (link2Cost + 2);
    const winningCost = Math.min(primaryCost, backupCost);

    return [
      {
        id: `fin-ps-1`,
        type: "problem_solving",
        marks: 3,
        prompt: `An enterprise subnet is assigned the CIDR prefix /${prefix}. Calculate the exact number of usable IPv4 host addresses available for endpoint devices.`,
        input_hint: "Enter the usable host count and briefly note how you subtracted network and broadcast addresses.",
        expected_numeric: usable,
        numeric_tolerance: 0,
        expected_keywords: ["network", "broadcast"],
        explanation: `/${prefix} leaves ${hostBits} host bits (2^${hostBits} = ${total} total addresses). Subtracting network and broadcast leaves ${usable} usable hosts.`,
      },
      {
        id: `fin-ps-2`,
        type: "problem_solving",
        marks: 3,
        prompt: `A TCP connection operates with a ${windowKb} KB receive window (decimal kilobits: ${windowKb * 8} kbit) and a round-trip time (RTT) of ${rttMs} ms. Estimate the maximum theoretical throughput in Mbps (rounded to 2 decimals).`,
        input_hint: "Formula: (Window in bits / RTT in seconds) / 1,000,000. Include units or calculation steps.",
        expected_numeric: throughputMbps,
        numeric_tolerance: 0.15,
        expected_keywords: ["window", "rtt"],
        explanation: `(${windowKb * 8} kbit / ${rttMs} ms) = ${throughputMbps} Mbps.`,
      },
      {
        id: `fin-ps-3`,
        type: "problem_solving",
        marks: 4,
        prompt: `In an OSPF network (reference bandwidth 100 Mbps), Path A has total cost ${primaryCost} (link costs ${link1Cost} + ${link2Cost} + ${s}) and Path B has ${backupHops} hops each costing ${link2Cost + 2} (total ${backupCost}). State the winning lowest path cost and explain which path OSPF installs.`,
        input_hint: "Provide the lowest numeric path cost and state Path A or Path B with reasoning.",
        expected_numeric: winningCost,
        numeric_tolerance: 0,
        rubric: [
          { label: "Identifies winning path label", keywords: [primaryCost <= backupCost ? "path a" : "path b"], marks: 1 },
          { label: "References lowest OSPF cost metric", keywords: ["lowest", "cost", "metric"], marks: 1 },
        ],
        explanation: `OSPF selects the path with the lowest cumulative cost: ${winningCost} (${primaryCost <= backupCost ? "Path A" : "Path B"}).`,
      },
    ];
  }

  if (courseSlug === CYBERSECURITY_SLUG) {
    const assetValue = 40000 + s * 5000;
    const ef = Number((0.2 + (s % 4) * 0.1).toFixed(2));
    const aro = Number((0.25 + (s % 3) * 0.25).toFixed(2));
    const ale = Math.round(assetValue * ef * aro);

    const len = 10 + (s % 7);
    const charset = s % 2 === 0 ? 64 : 94;
    const entropy = Number((len * Math.log2(charset)).toFixed(2));

    const totalAlerts = 120 + s * 15;
    const truePos = 12 + (s % 6) * 3;
    const falsePosRate = Number((((totalAlerts - truePos) / totalAlerts) * 100).toFixed(2));

    return [
      {
        id: `fin-ps-1`,
        type: "problem_solving",
        marks: 3,
        prompt: `A critical web service has an Asset Value (AV) of $${assetValue.toLocaleString("en-US")}, an Exposure Factor (EF) of ${ef}, and an Annualized Rate of Occurrence (ARO) of ${aro}. Calculate the Annualized Loss Expectancy (ALE) in dollars.`,
        input_hint: "Formula: ALE = AV x EF x ARO. Show SLE and ALE.",
        expected_numeric: ale,
        numeric_tolerance: 1,
        expected_keywords: ["sle", "ale"],
        explanation: `SLE = $${assetValue} * ${ef} = $${Math.round(assetValue * ef)}. ALE = SLE * ${aro} = $${ale}.`,
      },
      {
        id: `fin-ps-2`,
        type: "problem_solving",
        marks: 3,
        prompt: `A system enforces randomly generated passwords of length ${len} drawn from a character set of ${charset} symbols. Compute the entropy in bits (rounded to 2 decimals).`,
        input_hint: "Formula: H = L * log2(N).",
        expected_numeric: entropy,
        numeric_tolerance: 0.25,
        expected_keywords: ["log", "entropy"],
        explanation: `H = ${len} * log2(${charset}) = ${entropy} bits.`,
      },
      {
        id: `fin-ps-3`,
        type: "problem_solving",
        marks: 4,
        prompt: `Over 24 hours, a SIEM rule generated ${totalAlerts} alerts, of which ${truePos} were confirmed true positives and the rest were false positives. Calculate the false positive percentage (rounded to 2 decimals) and state one tuning action.`,
        input_hint: "Include the percentage and a concise SIEM tuning step (e.g., exclusion, threshold, enrichment).",
        expected_numeric: falsePosRate,
        numeric_tolerance: 0.15,
        rubric: [
          { label: "Identifies false positive reduction action", keywords: ["tune", "exclusion", "threshold", "baseline", "enrich", "suppress"], marks: 1.6 },
        ],
        explanation: `False positives = ${totalAlerts - truePos}. Rate = (${totalAlerts - truePos} / ${totalAlerts}) * 100 = ${falsePosRate}%.`,
      },
    ];
  }

  // ISAD
  const investment = 50000 + s * 5000;
  const annualBenefit = 20000 + (s % 5) * 2500;
  const payback = Number((investment / annualBenefit).toFixed(2));

  const o = 4 + (s % 3);
  const m = o + 3 + (s % 2);
  const p = m + 5 + (s % 4);
  const te = Number(((o + 4 * m + p) / 6).toFixed(2));

  const bac = 100000 + s * 10000;
  const ev = Math.round(bac * (0.4 + (s % 3) * 0.1));
  const ac = Math.round(ev * (1.1 + (s % 3) * 0.05));
  const cpi = ev / ac;
  const eac = Math.round(bac / cpi);

  return [
    {
      id: `fin-ps-1`,
      type: "problem_solving",
      marks: 3,
      prompt: `A proposed information system requires an initial investment of $${investment.toLocaleString("en-US")} and yields steady annual net benefits of $${annualBenefit.toLocaleString("en-US")}. Calculate the Payback Period in years (rounded to 2 decimals).`,
      input_hint: "Formula: Payback = Initial Investment / Annual Net Benefit.",
      expected_numeric: payback,
      numeric_tolerance: 0.05,
      expected_keywords: ["payback", "investment"],
      explanation: `Payback = $${investment} / $${annualBenefit} = ${payback} years.`,
    },
    {
      id: `fin-ps-2`,
      type: "problem_solving",
      marks: 3,
      prompt: `An analysis task has PERT estimates of Optimistic O = ${o} days, Most Likely M = ${m} days, and Pessimistic P = ${p} days. Calculate the Expected Time te in days (rounded to 2 decimals).`,
      input_hint: "Formula: te = (O + 4M + P) / 6.",
      expected_numeric: te,
      numeric_tolerance: 0.05,
      expected_keywords: ["pert", "expected"],
      explanation: `te = (${o} + 4*${m} + ${p}) / 6 = ${te} days.`,
    },
    {
      id: `fin-ps-3`,
      type: "problem_solving",
      marks: 4,
      prompt: `A project has BAC = $${bac.toLocaleString("en-US")}, EV = $${ev.toLocaleString("en-US")}, and AC = $${ac.toLocaleString("en-US")}. Compute the Estimate at Completion (EAC = BAC / CPI) rounded to the nearest dollar and state whether the project is over or under budget.`,
      input_hint: "First find CPI = EV / AC, then compute EAC = BAC / CPI.",
      expected_numeric: eac,
      numeric_tolerance: 50,
      rubric: [
        { label: "Identifies over budget status", keywords: ["over budget", "over-budget", "unfavorable", "exceed"], marks: 1.6 },
      ],
      explanation: `CPI = ${ev}/${ac} = ${cpi.toFixed(3)} (< 1.0, over budget). EAC = $${eac.toLocaleString("en-US")}.`,
    },
  ];
}

function buildFinalScenarios(courseSlug, setNumber) {
  const variant = setNumber % 3;
  if (courseSlug === NETWORKING_SLUG) {
    const scenarios = [
      {
        ctx: "A branch office reports intermittent internet drops after connecting a second redundant Ethernet uplink between two access switches. CPU utilization spikes and broadcast frames flood the LAN.",
        prompt: "Diagnose the root cause and outline your step-by-step remediation and long-term prevention plan.",
        rubric: [
          { label: "Identifies Layer 2 loop / broadcast storm", keywords: ["loop", "broadcast storm", "spanning tree", "stp"], marks: 2 },
          { label: "Recommends verifying STP root bridge & BPDU Guard", keywords: ["root bridge", "bpdu", "priority", "block"], marks: 1.5 },
          { label: "Includes link redundancy hygiene (LACP / EtherChannel)", keywords: ["lacp", "etherchannel", "portfast", "trunk"], marks: 1.5 },
        ],
        explanation: "A redundant L2 link without proper STP creates a broadcast storm. Isolate the loop, configure deterministic STP root bridge priority with BPDU Guard on edge ports, or bundle uplinks cleanly with LACP.",
      },
      {
        ctx: "Remote staff can ping internal server 10.20.4.15 successfully, yet HTTPS connections on port 443 time out while internal LAN staff reach the site normally.",
        prompt: "Explain how you would isolate the failing layer and resolve the remote access issue safely.",
        rubric: [
          { label: "Separates ICMP reachability from TCP 443 policy", keywords: ["icmp", "443", "tcp", "acl", "firewall"], marks: 2 },
          { label: "Checks firewall/ACL rule order & stateful return path", keywords: ["rule", "order", "stateful", "permit", "deny", "nat"], marks: 1.5 },
          { label: "Proposes packet capture or targeted log verification", keywords: ["logs", "capture", "wireshark", "tcpdump", "curl", "telnet", "show"], marks: 1.5 },
        ],
        explanation: "ICMP working confirms basic L3 routing; timeouts on TCP 443 indicate ACL/firewall filtering, NAT mismatch, or a stopped web listener. Inspect firewall hit counters, test TCP 443, and verify least-privilege permit rules.",
      },
      {
        ctx: "A small ISP migrating 200 PPPoE subscribers onto MikroTik reports severe lag during evening peak hours whenever a few users saturate large downloads.",
        prompt: "Design a scalable bandwidth fairness and traffic prioritization plan using RouterOS features.",
        rubric: [
          { label: "Recommends PCQ over hundreds of static queues", keywords: ["pcq", "fair", "queue"], marks: 2 },
          { label: "Prioritizes latency-sensitive traffic (DNS/VoIP)", keywords: ["qos", "mangle", "dns", "voip", "priority", "queue tree"], marks: 1.5 },
          { label: "Includes monitoring / verification metrics", keywords: ["cpu", "latency", "monitor", "snmp", "torch", "graph"], marks: 1.5 },
        ],
        explanation: "Replace heavy individual queues with PCQ for fair per-user sharing, mark latency-sensitive traffic via Mangle for Queue Tree priority, and validate RouterOS CPU and latency telemetry.",
      },
    ];
    const s1 = scenarios[variant];
    const s2 = scenarios[(variant + 1) % scenarios.length];
    return [s1, s2].map((sc, i) => ({
      id: `fin-sc-${i + 1}`,
      type: "scenario",
      marks: 5,
      scenario_context: sc.ctx,
      prompt: sc.prompt,
      min_words: 20,
      rubric: sc.rubric,
      explanation: sc.explanation,
    }));
  }

  if (courseSlug === CYBERSECURITY_SLUG) {
    const scenarios = [
      {
        ctx: "A SOC analyst observes a Windows workstation spawning encoded PowerShell from a PDF reader, followed by outbound HTTPS beacons to a newly registered domain every 60 seconds.",
        prompt: "Walk through your NIST SP 800-61 triage, containment, forensic preservation, and eradication steps.",
        rubric: [
          { label: "Isolates endpoint and preserves volatile evidence", keywords: ["isolate", "contain", "memory", "volatility", "triage", "pcap"], marks: 2 },
          { label: "Analyzes logs / parent-child lineage (Sysmon/SIEM)", keywords: ["sysmon", "event", "powershell", "siem", "splunk", "elastic", "kql", "spl"], marks: 1.5 },
          { label: "Addresses persistence, credential rotation, and recovery", keywords: ["persistence", "password", "rotate", "eradicate", "recover", "ioc", "sigma", "yara"], marks: 1.5 },
        ],
        explanation: "Isolate the host, collect RAM and Sysmon process lineage, hunt for the C2 domain across SIEM logs, remove persistence, rotate exposed credentials, and add Sigma/YARA detections.",
      },
      {
        ctx: "An e-commerce API accepts a user-supplied webhook URL to preview product images and also exposes /api/orders/{id} without verifying ownership.",
        prompt: "Identify the two vulnerabilities present, assess their risks, and specify concrete code and architecture fixes.",
        rubric: [
          { label: "Identifies SSRF on webhook fetcher", keywords: ["ssrf", "allowlist", "egress", "metadata", "internal"], marks: 2 },
          { label: "Identifies IDOR / Broken Object Level Authorization", keywords: ["idor", "authorization", "ownership", "bola", "access control"], marks: 1.5 },
          { label: "Adds verification/logging/defense-in-depth controls", keywords: ["validate", "audit", "log", "test", "jwt", "role", "rate limit"], marks: 1.5 },
        ],
        explanation: "Fix SSRF with strict domain/IP allowlists and blocked link-local metadata ranges. Fix IDOR by enforcing server-side ownership checks against the authenticated user on every object request.",
      },
      {
        ctx: "An enterprise Active Directory assessment shows helpdesk staff hold GenericWrite rights over a service account with a registered SPN and a weak password.",
        prompt: "Explain the attack chain enabled by this misconfiguration and prescribe prioritized remediation steps.",
        rubric: [
          { label: "Describes Kerberoasting / credential compromise path", keywords: ["kerberoast", "spn", "tgs", "ticket", "crack", "dacl", "ace"], marks: 2 },
          { label: "Recommends least-privilege ACL & tiered admin", keywords: ["least privilege", "tier", "dacl", "revoke", "genericwrite", "bloodhound"], marks: 1.5 },
          { label: "Recommends gMSA / strong password & auditing", keywords: ["gmsa", "password", "audit", "monitor", "event", "rotate"], marks: 1.5 },
        ],
        explanation: "GenericWrite lets attackers target or abuse the SPN account for offline Kerberoasting or targeted takeover. Remove unnecessary DACL rights, migrate service accounts to gMSAs, and enforce Tier 0/1/2 segmentation.",
      },
    ];
    const s1 = scenarios[variant];
    const s2 = scenarios[(variant + 1) % scenarios.length];
    return [s1, s2].map((sc, i) => ({
      id: `fin-sc-${i + 1}`,
      type: "scenario",
      marks: 5,
      scenario_context: sc.ctx,
      prompt: sc.prompt,
      min_words: 20,
      rubric: sc.rubric,
      explanation: sc.explanation,
    }));
  }

  // ISAD
  const scenarios = [
    {
      ctx: "A clinic plans to replace paper intake sheets with an online patient portal. Doctors want fast mobile approvals, receptionists need queue visibility, and management mandates strict privacy and 99.9% uptime.",
      prompt: "Classify the functional vs. non-functional requirements, select two elicitation techniques, and describe one key UML diagram to clarify the workflow.",
      rubric: [
        { label: "Distinguishes functional vs non-functional cleanly", keywords: ["functional", "non-functional", "uptime", "privacy", "security"], marks: 2 },
        { label: "Chooses appropriate elicitation methods", keywords: ["interview", "jad", "observation", "questionnaire", "document"], marks: 1.5 },
        { label: "Selects and justifies appropriate UML diagram", keywords: ["use case", "activity", "swimlane", "sequence", "state", "class"], marks: 1.5 },
      ],
      explanation: "Approvals and queues are functional requirements; privacy and 99.9% uptime are non-functional. Pair JAD workshops with direct observation, and model roles with a swimlane Activity Diagram or Use Case Diagram.",
    },
    {
      ctx: "During a Level-1 DFD review for an inventory platform, a reviewer spots a process 'Archive Orders' with inputs but no outputs, and a direct arrow connecting 'Supplier' to 'Warehouse DB'.",
      prompt: "Identify both DFD rule violations, explain why they weaken system design, and describe how to correct them while preserving balancing.",
      rubric: [
        { label: "Identifies Black Hole violation", keywords: ["black hole", "output", "input", "process"], marks: 2 },
        { label: "Identifies illegal Entity-to-DataStore flow", keywords: ["external entity", "data store", "process", "direct", "illegal"], marks: 1.5 },
        { label: "Explains Context / Level-1 balancing fix", keywords: ["balance", "balancing", "context", "level-1", "level 1"], marks: 1.5 },
      ],
      explanation: "'Archive Orders' without outputs is a Black Hole. 'Supplier' cannot write straight to 'Warehouse DB'—route the flow through a validating Process and confirm Level-1 boundary flows balance with the Context Diagram.",
    },
    {
      ctx: "A payroll modernization project hits SPI = 0.82 and CPI = 0.88 mid-build while key vendor integration engineers risk departing next month.",
      prompt: "Interpret the EVM indicators, outline corrective schedule/cost actions, and assign appropriate risk handling strategies.",
      rubric: [
        { label: "Correctly interprets behind schedule & over budget", keywords: ["behind schedule", "over budget", "cpi", "spi"], marks: 2 },
        { label: "Applies formal risk strategy (mitigate/transfer/avoid/accept)", keywords: ["mitigate", "transfer", "avoid", "accept", "contingency"], marks: 1.5 },
        { label: "Addresses stakeholder communication / analyst ethics", keywords: ["stakeholder", "eac", "forecast", "transparent", "ethic", "document"], marks: 1.5 },
      ],
      explanation: "SPI < 1 signals schedule delay and CPI < 1 signals cost overrun. Forecast EAC, report transparently to sponsors, mitigate vendor attrition via cross-training/documentation, and re-baseline non-critical scope.",
    },
  ];
  const s1 = scenarios[variant];
  const s2 = scenarios[(variant + 1) % scenarios.length];
  return [s1, s2].map((sc, i) => ({
    id: `fin-sc-${i + 1}`,
    type: "scenario",
    marks: 5,
    scenario_context: sc.ctx,
    prompt: sc.prompt,
    min_words: 20,
    rubric: sc.rubric,
    explanation: sc.explanation,
  }));
}

// ---------------------------------------------------------------------------
// Module & Lab Contextual Question Builders
// ---------------------------------------------------------------------------

function extractModuleTerms(lessonMarkdown, keyTakeaways, moduleTitle) {
  const headings = [];
  for (const m of (lessonMarkdown || "").matchAll(/^##+\s+([^\n#]+)/gm)) {
    const clean = m[1].replace(/[*`]/g, "").trim();
    if (clean.length >= 4 && clean.length <= 70) headings.push(clean);
  }
  const bolds = [];
  for (const m of (lessonMarkdown || "").matchAll(/\*\*([A-Za-z0-9][^*\n]{2,42})\*\*/g)) {
    const clean = m[1].replace(/:/g, "").trim();
    if (
      !/^(simple analogy|interview tip|example|note|step \d+)$/i.test(clean) &&
      !bolds.includes(clean)
    ) {
      bolds.push(clean);
    }
  }
  const takeaways = Array.isArray(keyTakeaways)
    ? keyTakeaways.filter((t) => typeof t === "string" && t.length >= 12)
    : [];

  return {
    moduleTitle,
    headings: headings.slice(0, 6),
    bolds: bolds.slice(0, 8),
    takeaways: takeaways.slice(0, 5),
  };
}

function getCourseDomainKey(courseSlug) {
  if (courseSlug === CYBERSECURITY_SLUG) return "cybersecurity";
  if (courseSlug === ISAD_SLUG) return "isad";
  return "networking";
}

function buildModuleExamSet(courseSlug, mod, lessonMeta, setNumber) {
  const domainKey = getCourseDomainKey(courseSlug);
  const pool = DOMAIN_MCQS[domainKey];
  const rng = makeRng(`${courseSlug}:mod:${mod.module_number}:set:${setNumber}`);
  const extracted = extractModuleTerms(
    lessonMeta?.content_markdown ?? "",
    lessonMeta?.key_takeaways ?? [],
    mod.title
  );

  const questions = [];
  const usedPrompts = new Set();

  // 1. Add up to 4 module-specific takeaway/heading/term MCQs for authentic grounding.
  if (extracted.takeaways.length > 0) {
    const t = extracted.takeaways[setNumber % extracted.takeaways.length];
    const distractors = [
      `Skip ${mod.title.split(":")[0]} checks completely in production systems`,
      `Replace documented standards from ${mod.title.split(":")[0]} with unverified guesses`,
      `Disable monitoring and ignore verification after completing ${mod.title.split(":")[0]}`,
    ];
    const built = uniqueFourOptions(t, distractors, rng);
    questions.push({
      id: `m${mod.module_number}-s${setNumber}-q1`,
      type: "mcq",
      marks: 1,
      prompt: `Which statement best reflects a core takeaway from Module ${mod.module_number} (${mod.title})?`,
      options: built.options,
      correct_index: built.correct_index,
      explanation: t,
    });
    usedPrompts.add(questions[0].prompt);
  }

  if (extracted.bolds.length > 0) {
    const term = extracted.bolds[setNumber % extracted.bolds.length];
    const otherTerms = extracted.bolds.filter((b) => b !== term);
    const distractors = [
      ...otherTerms.slice(0, 2).map((b) => `Replacing ${b} without validation`),
      "An unrelated decorative formatting setting",
      "A deprecated hardware power connector",
      "An optional visual wallpaper configuration",
    ];
    const built = uniqueFourOptions(
      `Applying ${term} correctly within ${mod.title.split(":")[0]}`,
      distractors,
      rng
    );
    questions.push({
      id: `m${mod.module_number}-s${setNumber}-q2`,
      type: "mcq",
      marks: 1,
      prompt: `In the context of ${mod.title}, why is the concept "${term}" emphasized in this module?`,
      options: built.options,
      correct_index: built.correct_index,
      explanation: `"${term}" is a key concept highlighted in Module ${mod.module_number}: ${mod.title}.`,
    });
    usedPrompts.add(questions[questions.length - 1].prompt);
  }

  // 2. Fill remaining up to 25 MCQs from the shuffled domain pool rotated distinctly per set.
  const rotatedPool = shuffleWithRng(pool, rng);
  let idx = 0;
  while (questions.length < 25 && idx < rotatedPool.length) {
    const [rawPrompt, correct, distractors, explanation] = rotatedPool[idx];
    idx += 1;
    // Slight contextual anchor for set uniqueness while preserving crisp clarity.
    const prompt = rawPrompt;
    if (usedPrompts.has(prompt)) continue;
    usedPrompts.add(prompt);
    const built = uniqueFourOptions(correct, distractors, rng);
    questions.push({
      id: `m${mod.module_number}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt,
      options: built.options,
      correct_index: built.correct_index,
      explanation,
    });
  }

  return questions;
}

function buildLabAssessmentSet(courseSlug, lab, modTitle, setNumber) {
  const domainKey = getCourseDomainKey(courseSlug);
  const pool = DOMAIN_MCQS[domainKey];
  const rng = makeRng(`${courseSlug}:lab:${lab.slug}:set:${setNumber}`);
  const questions = [];
  const usedPrompts = new Set();

  // Pull any structured quiz questions embedded in lab.config.questions when present.
  const configQuestions =
    lab.config &&
    typeof lab.config === "object" &&
    Array.isArray(lab.config.questions)
      ? lab.config.questions
      : [];

  for (const rawQ of shuffleWithRng(configQuestions, rng)) {
    if (questions.length >= 5) break;
    if (
      rawQ &&
      typeof rawQ === "object" &&
      typeof rawQ.question === "string" &&
      Array.isArray(rawQ.options) &&
      rawQ.options.length === 4 &&
      typeof rawQ.correctIndex === "number" &&
      rawQ.correctIndex >= 0 &&
      rawQ.correctIndex < 4
    ) {
      const correct = String(rawQ.options[rawQ.correctIndex]);
      const distractors = rawQ.options
        .filter((_, i) => i !== rawQ.correctIndex)
        .map(String);
      const built = uniqueFourOptions(correct, distractors, rng);
      questions.push({
        id: `lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
        type: "mcq",
        marks: 1,
        prompt: rawQ.question.trim(),
        options: built.options,
        correct_index: built.correct_index,
        explanation:
          typeof rawQ.explanation === "string"
            ? rawQ.explanation
            : `Verified objective from lab "${lab.title}".`,
      });
      usedPrompts.add(rawQ.question.trim());
    }
  }

  // Add 1 lab-type diagnostic question anchored to this specific lab title.
  const typeVerbMap = {
    subnetting: "validate CIDR prefixes, host bounds, and non-overlapping blocks",
    packet_flow: "trace headers, encapsulation, and hop-by-hop delivery accurately",
    cli_terminal: "inspect live command outputs and verify configuration syntax safely",
    ctf: "examine logs, artifacts, or rules methodically to isolate the root finding",
    quiz: "apply the underlying principles to realistic operational scenarios",
  };
  const objective =
    typeVerbMap[lab.lab_type] ?? "complete the exercise objectively and verify results";
  const appliedBuilt = uniqueFourOptions(
    `Follow structured verification steps to ${objective}`,
    [
      "Bypass diagnostics and record an unverified guess immediately",
      "Disable all error messages before examining outputs",
      "Skip comparing results against the stated lab requirements",
    ],
    rng
  );
  const appliedPrompt = `When working through the applied lab "${lab.title}" (${modTitle}), what practice best demonstrates mastery?`;
  if (!usedPrompts.has(appliedPrompt)) {
    questions.push({
      id: `lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt: appliedPrompt,
      options: appliedBuilt.options,
      correct_index: appliedBuilt.correct_index,
      explanation: `Successful completion of ${lab.title} requires structured verification.`,
    });
    usedPrompts.add(appliedPrompt);
  }

  // Fill remaining up to 15 MCQs from shuffled domain pool.
  const rotatedPool = shuffleWithRng(pool, rng);
  let idx = 0;
  while (questions.length < 15 && idx < rotatedPool.length) {
    const [rawPrompt, correct, distractors, explanation] = rotatedPool[idx];
    idx += 1;
    if (usedPrompts.has(rawPrompt)) continue;
    usedPrompts.add(rawPrompt);
    const built = uniqueFourOptions(correct, distractors, rng);
    questions.push({
      id: `lab-${lab.slug}-s${setNumber}-q${questions.length + 1}`,
      type: "mcq",
      marks: 1,
      prompt: rawPrompt,
      options: built.options,
      correct_index: built.correct_index,
      explanation,
    });
  }

  return questions;
}

function buildCourseFinalSet(courseSlug, setNumber) {
  const domainKey = getCourseDomainKey(courseSlug);
  const pool = DOMAIN_MCQS[domainKey];
  const rng = makeRng(`${courseSlug}:final:set:${setNumber}`);

  const mcqs = shuffleWithRng(pool, rng)
    .slice(0, 15)
    .map(([prompt, correct, distractors, explanation], i) => {
      const built = uniqueFourOptions(correct, distractors, rng);
      return {
        id: `fin-mcq-${i + 1}`,
        type: "mcq",
        marks: 1,
        prompt,
        options: built.options,
        correct_index: built.correct_index,
        explanation,
      };
    });

  const problemSolving = buildFinalProblemSolving(courseSlug, setNumber);
  const scenarios = buildFinalScenarios(courseSlug, setNumber);

  return [...mcqs, ...problemSolving, ...scenarios];
}

function validateGeneratedSet(questions, expectedMarks, label) {
  const total = questions.reduce((sum, q) => sum + q.marks, 0);
  if (total !== expectedMarks) {
    throw new Error(`${label}: expected ${expectedMarks} marks, got ${total}`);
  }
  for (const q of questions) {
    if (q.type === "mcq") {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        throw new Error(`${label} (${q.id}): MCQ must have 4 options`);
      }
      if (new Set(q.options.map((o) => o.toLowerCase())).size !== 4) {
        throw new Error(`${label} (${q.id}): duplicate MCQ options detected`);
      }
      if (
        typeof q.correct_index !== "number" ||
        q.correct_index < 0 ||
        q.correct_index > 3
      ) {
        throw new Error(`${label} (${q.id}): invalid correct_index`);
      }
    }
  }
}

async function main() {
  loadEnvLocal();

  if (DRY_RUN) {
    console.log("Running offline dry-run validation (3 courses, 20 sets each)...");
    const mockCourses = [
      { slug: NETWORKING_SLUG, mods: 23, labs: 23 },
      { slug: CYBERSECURITY_SLUG, mods: 64, labs: 64 },
      { slug: ISAD_SLUG, mods: 25, labs: 25 },
    ];
    let defCount = 0;
    let setCount = 0;
    for (const c of mockCourses) {
      for (let m = 1; m <= c.mods; m += 1) {
        defCount += 1;
        for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
          const qs = buildModuleExamSet(
            c.slug,
            { module_number: m, title: `Module ${m}` },
            { content_markdown: "## Core Concept\n**Protocol Rule**", key_takeaways: ["Apply disciplined verification across every step."] },
            s
          );
          validateGeneratedSet(qs, 25, `${c.slug} M${m} set ${s}`);
          setCount += 1;
        }
      }
      for (let l = 1; l <= c.labs; l += 1) {
        defCount += 1;
        for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
          const qs = buildLabAssessmentSet(
            c.slug,
            { slug: `lab-${l}`, title: `Lab ${l}`, lab_type: "quiz", config: {} },
            `Module ${l}`,
            s
          );
          validateGeneratedSet(qs, 15, `${c.slug} L${l} set ${s}`);
          setCount += 1;
        }
      }
      defCount += 1;
      for (let s = 1; s <= SETS_PER_ASSESSMENT; s += 1) {
        const qs = buildCourseFinalSet(c.slug, s);
        validateGeneratedSet(qs, 35, `${c.slug} FINAL set ${s}`);
        setCount += 1;
      }
    }
    console.log(`Dry-run PASSED: ${defCount} definitions, ${setCount} sets (min=20, max=20).`);
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in web/.env.local (or environment)."
    );
    console.error(
      "Create web/.env.local with those values and ensure migration 020_weighted_assessment_system.sql is applied, then re-run."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log("Loading live courses, modules, lessons, labs, and exams...");
  const [coursesRes, modulesRes, lessonsRes, labsRes, examsRes] =
    await Promise.all([
      supabase
        .from("courses")
        .select("id, slug, title")
        .eq("is_published", true)
        .in("slug", [NETWORKING_SLUG, CYBERSECURITY_SLUG, ISAD_SLUG]),
      supabase
        .from("modules")
        .select("id, course_id, module_number, title, summary")
        .order("module_number", { ascending: true }),
      supabase
        .from("lessons")
        .select("module_id, title, content_markdown, key_takeaways"),
      supabase
        .from("labs")
        .select("id, module_id, slug, title, lab_type, instructions_markdown, config"),
      supabase
        .from("exams")
        .select("id, course_id, slug, title, exam_type"),
    ]);

  if (coursesRes.error) throw coursesRes.error;
  if (modulesRes.error) throw modulesRes.error;
  if (lessonsRes.error) throw lessonsRes.error;
  if (labsRes.error) throw labsRes.error;
  if (examsRes.error) throw examsRes.error;

  const courses = coursesRes.data ?? [];
  const modules = modulesRes.data ?? [];
  const labs = labsRes.data ?? [];
  const exams = examsRes.data ?? [];

  const lessonByModule = new Map();
  for (const lesson of lessonsRes.data ?? []) {
    if (!lessonByModule.has(lesson.module_id)) {
      lessonByModule.set(lesson.module_id, lesson);
    }
  }
  const moduleById = new Map(modules.map((m) => [m.id, m]));

  // Build all assessment_definitions payloads
  const definitionsToUpsert = [];
  const metaBySlug = new Map();

  for (const course of courses) {
    const courseModules = modules.filter((m) => m.course_id === course.id);
    for (const mod of courseModules) {
      const slug = `${course.slug}-m${String(mod.module_number).padStart(2, "0")}-exam`;
      definitionsToUpsert.push({
        course_id: course.id,
        module_id: mod.id,
        lab_id: null,
        exam_id: null,
        slug,
        title: `Module ${String(mod.module_number).padStart(2, "0")} Exam: ${mod.title}`,
        assessment_type: "module_exam",
        max_marks: 25,
        passing_percentage: 60,
        duration_minutes: 12,
        max_base_attempts: 3,
      });
      metaBySlug.set(slug, { kind: "module_exam", course, mod });
    }

    const courseModuleIds = new Set(courseModules.map((m) => m.id));
    const courseLabs = labs.filter((l) => courseModuleIds.has(l.module_id));
    for (const lab of courseLabs) {
      const slug = `${course.slug}-lab-${lab.slug}-assessment`;
      definitionsToUpsert.push({
        course_id: course.id,
        module_id: lab.module_id,
        lab_id: lab.id,
        exam_id: null,
        slug,
        title: `Lab Assessment: ${lab.title}`,
        assessment_type: "lab_assessment",
        max_marks: 15,
        passing_percentage: 60,
        duration_minutes: 15,
        max_base_attempts: 3,
      });
      metaBySlug.set(slug, { kind: "lab_assessment", course, lab });
    }

    const finalExam = exams.find(
      (e) => e.course_id === course.id && e.exam_type === "course_final"
    );
    const finalSlug = `${course.slug}-final-assessment`;
    definitionsToUpsert.push({
      course_id: course.id,
      module_id: null,
      lab_id: null,
      exam_id: finalExam?.id ?? null,
      slug: finalSlug,
      title: `${course.title} — Course Final Exam`,
      assessment_type: "course_final",
      max_marks: 35,
      passing_percentage: 60,
      duration_minutes: 45,
      max_base_attempts: 3,
    });
    metaBySlug.set(finalSlug, { kind: "course_final", course });
  }

  console.log(`Upserting ${definitionsToUpsert.length} assessment definitions...`);
  const { data: savedDefs, error: defsErr } = await supabase
    .from("assessment_definitions")
    .upsert(definitionsToUpsert, { onConflict: "slug" })
    .select("id, slug, max_marks");
  if (defsErr) throw defsErr;

  console.log(`Generating and batch-upserting ${savedDefs.length * SETS_PER_ASSESSMENT} question sets...`);
  const setBatch = [];
  let totalSetsUpserted = 0;

  async function flushBatch() {
    if (setBatch.length === 0) return;
    const chunk = setBatch.splice(0, setBatch.length);
    const { error } = await supabase
      .from("assessment_sets")
      .upsert(chunk, { onConflict: "assessment_id,set_number" });
    if (error) throw error;
    totalSetsUpserted += chunk.length;
  }

  for (const def of savedDefs) {
    const meta = metaBySlug.get(def.slug);
    if (!meta) continue;
    for (let setNumber = 1; setNumber <= SETS_PER_ASSESSMENT; setNumber += 1) {
      let questions;
      if (meta.kind === "module_exam") {
        const lessonMeta = lessonByModule.get(meta.mod.id) ?? null;
        questions = buildModuleExamSet(meta.course.slug, meta.mod, lessonMeta, setNumber);
      } else if (meta.kind === "lab_assessment") {
        const modTitle = moduleById.get(meta.lab.module_id)?.title ?? "Course Module";
        questions = buildLabAssessmentSet(meta.course.slug, meta.lab, modTitle, setNumber);
      } else {
        questions = buildCourseFinalSet(meta.course.slug, setNumber);
      }
      validateGeneratedSet(questions, def.max_marks, `${def.slug} set ${setNumber}`);
      setBatch.push({
        assessment_id: def.id,
        set_number: setNumber,
        questions,
      });
      if (setBatch.length >= 40) {
        await flushBatch();
      }
    }
  }
  await flushBatch();

  // Verify exact counts per definition
  const verifyCounts = new Map();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("assessment_sets")
      .select("assessment_id")
      .range(from, from + 999);
    if (error) throw error;
    for (const row of data ?? []) {
      verifyCounts.set(row.assessment_id, (verifyCounts.get(row.assessment_id) ?? 0) + 1);
    }
    if (!data || data.length < 1000) break;
  }

  const counts = savedDefs.map((d) => verifyCounts.get(d.id) ?? 0);
  const minSets = Math.min(...counts);
  const maxSets = Math.max(...counts);

  console.log("=== Seed Verification Summary ===");
  console.log(`Total assessment_definitions: ${savedDefs.length}`);
  console.log(`Total assessment_sets upserted: ${totalSetsUpserted}`);
  console.log(`Sets per definition -> min: ${minSets}, max: ${maxSets}`);
  if (minSets !== SETS_PER_ASSESSMENT || maxSets !== SETS_PER_ASSESSMENT) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
