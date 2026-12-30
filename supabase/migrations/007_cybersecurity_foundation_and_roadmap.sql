-- OrionCampus Cybersecurity Foundation & 4-Year Roadmap Migration
-- Idempotent migration: safe to re-run (uses IF NOT EXISTS and ON CONFLICT ... DO UPDATE).
-- Adds year_number to public.modules, activates the Cybersecurity sector, and seeds:
--   1 flagship course ("Complete Cybersecurity Mastery: Zero to Advanced")
--   4 years, 16 phases, 64 modules (M01 to M64), and 64 structured starter lessons.
-- All existing Networking modules, lessons, labs, exams, and certificates remain untouched.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Schema Extension: year_number on public.modules (Networking defaults to 1)
-- ---------------------------------------------------------------------------

alter table public.modules
  add column if not exists year_number int not null default 1;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'modules_year_number_check'
      and conrelid = 'public.modules'::regclass
  ) then
    alter table public.modules
      add constraint modules_year_number_check
      check (year_number between 1 and 4);
  end if;
end;
$$;

create index if not exists idx_modules_course_year
  on public.modules (course_id, year_number, module_number);

-- ---------------------------------------------------------------------------
-- 2. Activate Cybersecurity Sector & Seed Flagship Course
-- ---------------------------------------------------------------------------

insert into public.sectors (slug, title, subtitle, status, display_order)
values (
  'cybersecurity',
  'Cybersecurity',
  'Defend systems, hunt web bugs, run SOC investigations, test enterprise networks, secure the cloud, and research emerging AI and hardware threats.',
  'active',
  2
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

insert into public.courses (sector_id, slug, title, description, level_range, is_published)
select
  s.id,
  'complete-cybersecurity-mastery',
  'Complete Cybersecurity Mastery: Zero to Advanced',
  'A structured 4-year, 16-phase, 64-module roadmap taking you from complete beginner to Jr. Security Analyst, Bug Bounty Hunter & SOC Analyst, Penetration Tester & Cloud Engineer, and Principal Security Researcher & Architect.',
  'Zero to Advanced',
  true
from public.sectors s
where s.slug = 'cybersecurity'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  description = excluded.description,
  level_range = excluded.level_range,
  is_published = excluded.is_published;

-- ---------------------------------------------------------------------------
-- 3. Seed All 4 Years, 16 Phases, and 64 Modules (M01 to M64)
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
    -- YEAR 1: Jr. Security Analyst (Phases 1-4, Modules 01-16)
    -- =======================================================================
    -- Phase 1: Security Foundations
    (1, 'Phase 1: Security Foundations', 1, 'CIA/AAA & Threat Modeling', 'Learn Confidentiality, Integrity, Availability, Authentication, Authorization, Accounting, and how defenders map realistic threats before building controls.', 45),
    (1, 'Phase 1: Security Foundations', 2, 'Adversary Cost/Reward & CVE Lifecycle', 'Understand why attackers choose targets based on effort and payoff, and follow a security bug from discovery through CVE assignment and patch rollout.', 40),
    (1, 'Phase 1: Security Foundations', 3, 'Ethics & Legal Rules of Engagement', 'Build strict professional habits around written permission, testing boundaries, responsible disclosure, and legal laws that protect ethical defenders.', 40),
    (1, 'Phase 1: Security Foundations', 4, 'Social Engineering & Phishing Defense', 'Recognize pretexting, urgency traps, phishing headers, and business email compromise, and deploy practical human and technical defenses.', 45),

    -- Phase 2: OS, Linux & Scripting
    (1, 'Phase 2: OS, Linux & Scripting', 5, 'Linux Hardening & Permissions', 'Lock down Linux users, groups, file permissions, sudo rules, SSH settings, and running services for everyday defensive security.', 55),
    (1, 'Phase 2: OS, Linux & Scripting', 6, 'Windows Registry, Sysinternals & Event Logs', 'Explore Windows internals, autostart Registry keys, Sysinternals troubleshooting utilities, and Security Event Logs used by analysts.', 55),
    (1, 'Phase 2: OS, Linux & Scripting', 7, 'Bash, PowerShell & Python Security Automation', 'Write small, readable scripts to parse logs, check exposed ports, verify file hashes, and save hours of repetitive analyst work.', 60),
    (1, 'Phase 2: OS, Linux & Scripting', 8, 'SQL & Database Vulnerabilities', 'Understand how relational databases store tables and execute queries, and how unsafe string building leads to data exposure and privilege risks.', 50),

    -- Phase 3: Network Defense & Traffic
    (1, 'Phase 3: Network Defense & Traffic', 9, 'Packet Header & Protocol Analysis', 'Read IPv4, TCP, UDP, DNS, and HTTP headers field by field to spot anomalies hidden inside normal-looking network traffic.', 50),
    (1, 'Phase 3: Network Defense & Traffic', 10, 'Wireshark & tcpdump Forensics', 'Capture live network traffic, apply sharp display filters, reconstruct streams, and pull clear evidence from packet capture files.', 55),
    (1, 'Phase 3: Network Defense & Traffic', 11, 'Firewalls, ACLs, Suricata & Zeek IDS', 'Compare stateful firewalls, packet-filtering ACLs, signature-based Suricata alerts, and metadata-rich Zeek logs in layered defense.', 55),
    (1, 'Phase 3: Network Defense & Traffic', 12, 'MITM, DDoS, BGP, DNSSEC & Tor Defense', 'See how interception, flooding, route hijacking, and DNS tampering happen at scale, and how modern protocols and filters defend against them.', 55),

    -- Phase 4: Applied Cryptography & IAM
    (1, 'Phase 4: Applied Cryptography & IAM', 13, 'Hashing, AEAD, RSA & ECC Essentials', 'Separate one-way hashing from symmetric authenticated encryption and public-key math so you pick the right tool without guessing.', 55),
    (1, 'Phase 4: Applied Cryptography & IAM', 14, 'TLS 1.3, PKI, ACME & WebAuthn', 'Follow how certificates verify identity on the web, how ACME automates renewals, and how hardware-backed WebAuthn stops phishing.', 55),
    (1, 'Phase 4: Applied Cryptography & IAM', 15, 'Password Storage, OAuth, SSO & Zero Trust', 'Learn modern salted password hashing, OAuth 2.0 and OIDC sign-in flows, Single Sign-On design, and practical Zero Trust access rules.', 55),
    (1, 'Phase 4: Applied Cryptography & IAM', 16, 'Post-Quantum Cryptography & ML-KEM', 'Understand why quantum computers threaten RSA and ECC, how hybrid key exchange works, and how NIST ML-KEM prepares systems today.', 50),

    -- =======================================================================
    -- YEAR 2: Bug Bounty Hunter & SOC Analyst (Phases 5-8, Modules 17-32)
    -- =======================================================================
    -- Phase 5: Web Security & OWASP
    (2, 'Phase 5: Web Security & OWASP', 17, 'Web Security Model: SOP, CORS & CSP', 'Master browser trust boundaries including the Same-Origin Policy, safe cross-origin sharing rules, cookies, and Content Security Policy.', 55),
    (2, 'Phase 5: Web Security & OWASP', 18, 'SQL & NoSQL Injection', 'Test and fix query injection flaws across relational SQL and document databases using parameterized queries and strict input validation.', 60),
    (2, 'Phase 5: Web Security & OWASP', 19, 'XSS, CSRF, Clickjacking & DOM Flaws', 'Trace how untrusted input runs inside victim browsers, how cross-site requests abuse active sessions, and how context-aware encoding stops them.', 60),
    (2, 'Phase 5: Web Security & OWASP', 20, 'IDOR, SSRF, XXE, File Upload & API/GraphQL', 'Identify broken object authorization, server-side request forgery, XML parser bugs, risky uploads, and common REST and GraphQL flaws.', 65),

    -- Phase 6: Bug Bounty & White-Box Web
    (2, 'Phase 6: Bug Bounty & White-Box Web', 21, 'Bug Bounty Recon with ffuf, Nuclei & JS Deobfuscation', 'Build ethical scoping and asset discovery workflows using content fuzzing, template scanning, and careful JavaScript bundle review.', 60),
    (2, 'Phase 6: Bug Bounty & White-Box Web', 22, 'Business Logic & Race Conditions', 'Think beyond syntax bugs to catch multi-step workflow bypasses, coupon abuse, price tampering, and concurrent timing races.', 55),
    (2, 'Phase 6: Bug Bounty & White-Box Web', 23, 'HTTP Request Smuggling & Web Cache Attacks', 'Understand how front-end proxies and back-end servers disagree on request framing, plus cache poisoning and cache deception fixes.', 60),
    (2, 'Phase 6: Bug Bounty & White-Box Web', 24, 'SSTI, Deserialization, Prototype Pollution & White-Box Source Auditing', 'Spot high-impact server-side template and object flaws and audit real application source code systematically from routes to sinks.', 65),

    -- Phase 7: SOC Operations & SIEM
    (2, 'Phase 7: SOC Operations & SIEM', 25, 'SIEM Engineering with Splunk SPL & Elastic KQL', 'Collect, normalize, and query security events across Splunk and Elastic to turn raw logs into crisp, low-noise investigative searches.', 60),
    (2, 'Phase 7: SOC Operations & SIEM', 26, 'Sysmon & ETW Endpoint Telemetry', 'Configure high-signal endpoint visibility for process creation, network connections, script blocks, and Windows Event Tracing streams.', 55),
    (2, 'Phase 7: SOC Operations & SIEM', 27, 'MITRE ATT&CK, Kill Chain & Diamond Model', 'Map attacker behavior to structured frameworks so SOC teams measure coverage gaps, communicate clearly, and prioritize real risk.', 50),
    (2, 'Phase 7: SOC Operations & SIEM', 28, 'YARA, Sigma Rule Authoring & SOAR', 'Write portable Sigma detections and YARA malware signatures, tune false positives, and automate repeatable triage playbooks safely.', 60),

    -- Phase 8: Incident Response & DFIR
    (2, 'Phase 8: Incident Response & DFIR', 29, 'NIST SP 800-61 & 800-86 IR Lifecycle', 'Guide an incident calmly from preparation and detection through containment, eradication, recovery, and honest lessons learned.', 50),
    (2, 'Phase 8: Incident Response & DFIR', 30, 'Windows Disk Forensics: MFT, USN, Amcache & SRUM', 'Reconstruct user activity, executed programs, deleted files, and network usage across core Windows NTFS and registry artifacts.', 65),
    (2, 'Phase 8: Incident Response & DFIR', 31, 'Memory Forensics with Volatility', 'Inspect RAM dumps to uncover hidden processes, injected code, active sockets, and credentials that never touch the disk.', 60),
    (2, 'Phase 8: Incident Response & DFIR', 32, 'Live Triage with KAPE, Velociraptor & Hayabusa', 'Collect targeted forensic artifacts across fleets rapidly, generate readable timelines, and pinpoint attacker dwell time.', 60),

    -- =======================================================================
    -- YEAR 3: Penetration Tester, Red Team & Cloud Engineer (Phases 9-12, M33-48)
    -- =======================================================================
    -- Phase 9: Network & Enterprise Pentesting
    (3, 'Phase 9: Network & Enterprise Pentesting', 33, 'Engagement Scoping, RoE & Recon with Nmap/Masscan', 'Plan safe authorized tests, document Rules of Engagement, and map reachable hosts and exposed services cleanly without disrupting uptime.', 55),
    (3, 'Phase 9: Network & Enterprise Pentesting', 34, 'Vulnerability Validation & Fixing Public Exploits', 'Verify scanner findings manually to rule out false positives and safely inspect, understand, and adapt proof-of-concept code in labs.', 60),
    (3, 'Phase 9: Network & Enterprise Pentesting', 35, 'Password Attacks, Hashcat & Metasploit', 'Assess weak authentication hygiene using controlled auditing, GPU hash cracking concepts, and structured exploitation verification.', 60),
    (3, 'Phase 9: Network & Enterprise Pentesting', 36, 'Linux/Windows Privilege Escalation & Multi-Hop Pivoting', 'Audit misconfigured services, permissions, and tokens for local privilege paths, then trace segmented subnet pivoting safely in labs.', 65),

    -- Phase 10: Active Directory & Identity Attacks
    (3, 'Phase 10: Active Directory & Identity Attacks', 37, 'AD Enumeration with LDAP, PowerView & BloodHound', 'Map domain users, groups, GPOs, and trust paths to reveal hidden privilege routes inside enterprise Active Directory environments.', 60),
    (3, 'Phase 10: Active Directory & Identity Attacks', 38, 'Kerberoasting, AS-REP & NTLM Relay', 'Understand how Kerberos tickets and legacy NTLM handshakes work, why weak service passwords fail, and how defenders stop relaying.', 65),
    (3, 'Phase 10: Active Directory & Identity Attacks', 39, 'DACL/ACE & Delegation Abuse', 'Read Active Directory permission entries accurately to detect dangerous write rights and risky unconstrained or constrained delegation.', 60),
    (3, 'Phase 10: Active Directory & Identity Attacks', 40, 'ADCS Templates, Cross-Forest Trusts & MSSQL/Exchange/SCCM', 'Review certificate service templates, multi-forest trust boundaries, and high-value enterprise platforms commonly targeted in labs.', 65),

    -- Phase 11: Red Teaming, Evasion & C2
    (3, 'Phase 11: Red Teaming, Evasion & C2', 41, 'Client-Side Execution & HTML Smuggling', 'Study how modern phishing payloads bypass mail gateways in controlled exercises and how browser and email controls reduce exposure.', 55),
    (3, 'Phase 11: Red Teaming, Evasion & C2', 42, 'Process Injection & Process Hollowing', 'Understand OS memory allocation, thread execution, and why defenders monitor unusual cross-process behavior in telemetry.', 65),
    (3, 'Phase 11: Red Teaming, Evasion & C2', 43, 'AV/EDR & AppLocker/WDAC Evasion', 'Explore how endpoint defenses inspect behavior and how strict application allow-listing hardens real enterprise workstations.', 60),
    (3, 'Phase 11: Red Teaming, Evasion & C2', 44, 'Sliver C2 Operations & Artifact Cleanup', 'Design realistic purple-team command-and-control emulations with strict operational hygiene, logging, and complete post-test cleanup.', 60),

    -- Phase 12: Cloud, Kubernetes & DevSecOps
    (3, 'Phase 12: Cloud, Kubernetes & DevSecOps', 45, 'AWS, Azure, GCP IAM & M365 Attacks', 'Trace over-privileged cloud roles, instance metadata risks, token theft, and Microsoft 365 identity misconfigurations across tenants.', 60),
    (3, 'Phase 12: Cloud, Kubernetes & DevSecOps', 46, 'Cloud Defense & Google Cloud SCC', 'Enforce least privilege, organization guardrails, audit logging, and centralized posture monitoring using cloud-native defense tooling.', 55),
    (3, 'Phase 12: Cloud, Kubernetes & DevSecOps', 47, 'Container & Kubernetes Escapes', 'Inspect Linux namespaces, cgroups, RBAC roles, and privileged pods to understand container isolation boundaries and cluster hardening.', 65),
    (3, 'Phase 12: Cloud, Kubernetes & DevSecOps', 48, 'IaC, CI/CD & Software Supply Chain Security', 'Secure Terraform templates, build pipelines, signed artifacts, SBOMs, and third-party dependencies before code reaches production.', 60),

    -- =======================================================================
    -- YEAR 4: Principal Security Researcher & Architect (Phases 13-16, M49-64)
    -- =======================================================================
    -- Phase 13: Binary Exploitation & Reverse Engineering
    (4, 'Phase 13: Binary Exploitation & Reverse Engineering', 49, 'x86/x64 Assembly & GDB, WinDbg & IDA Pro', 'Read registers, stack frames, calling conventions, and disassembled machine code confidently using modern static and live debuggers.', 65),
    (4, 'Phase 13: Binary Exploitation & Reverse Engineering', 50, 'Stack/Heap Overflows & SEH Egghunters', 'Understand how memory corruption overwrites control data on stacks and heaps and how safe memory languages and bounds checks prevent it.', 70),
    (4, 'Phase 13: Binary Exploitation & Reverse Engineering', 51, 'Format Strings, ROP Chains & DEP/ASLR/CFI Bypass', 'Study modern exploit mitigations and how return-oriented programming and control-flow integrity shape real vulnerability research.', 70),
    (4, 'Phase 13: Binary Exploitation & Reverse Engineering', 52, 'Static & Dynamic Malware Unpacking & Analysis', 'Analyze packed binaries safely in isolated sandboxes to recover indicators, command behavior, and reliable detection logic.', 65),

    -- Phase 14: Hardware, Mobile & IoT/OT Security
    (4, 'Phase 14: Hardware, Mobile & IoT/OT Security', 53, 'CPU Timing/Cache Side Channels, Spectre & Rowhammer', 'Learn how speculative execution, shared caches, and DRAM charge leakage expose secrets below the operating system layer.', 65),
    (4, 'Phase 14: Hardware, Mobile & IoT/OT Security', 54, 'Trusted Execution Environments & Hardware Security', 'Examine TPMs, Secure Enclaves, hardware roots of trust, secure boot chains, and firmware signing protections.', 60),
    (4, 'Phase 14: Hardware, Mobile & IoT/OT Security', 55, 'Android & iOS Mobile App Security', 'Audit mobile manifests, keystore usage, TLS pinning, IPC endpoints, and runtime instrumentation risks on both mobile platforms.', 60),
    (4, 'Phase 14: Hardware, Mobile & IoT/OT Security', 56, 'Wireless, BLE, 5G & IoT/ICS-OT Security', 'Assess radio protocols, firmware updates, serial interfaces, and safety-critical industrial network segmentation requirements.', 65),

    -- Phase 15: AI, LLM & Formal Security
    (4, 'Phase 15: AI, LLM & Formal Security', 57, 'Prompt Injection & CaMeL Agent Defenses', 'Separate trusted instructions from untrusted data inside LLM apps and apply capability-based isolation designs such as CaMeL.', 60),
    (4, 'Phase 15: AI, LLM & Formal Security', 58, 'MCP Server & Agentic Browser Vulnerabilities', 'Model tool-poisoning, excessive agency, credential leakage, and cross-origin risks across Model Context Protocol servers and AI browsers.', 60),
    (4, 'Phase 15: AI, LLM & Formal Security', 59, 'Adversarial ML, Data Poisoning & Privacy Engineering', 'Understand model evasion, poisoned training sets, extraction risks, differential privacy, and safe model governance.', 60),
    (4, 'Phase 15: AI, LLM & Formal Security', 60, 'Fuzzing, Symbolic Execution & Formal Verification', 'Discover deep edge-case bugs automatically using coverage-guided fuzzers, constraint solvers, and mathematical correctness proofs.', 65),

    -- Phase 16: Enterprise Architecture, GRC & Master Capstone
    (4, 'Phase 16: Enterprise Architecture, GRC & Master Capstone', 61, 'CISSP 8-Domain Enterprise Security Architecture', 'Connect technical controls with business strategy across all eight CISSP architecture, risk, asset, and operations domains.', 65),
    (4, 'Phase 16: Enterprise Architecture, GRC & Master Capstone', 62, 'SASE, SD-WAN & Supply Chain Risk Management', 'Design resilient distributed connectivity using zero-trust edge access, branch orchestration, and repeatable vendor risk reviews.', 60),
    (4, 'Phase 16: Enterprise Architecture, GRC & Master Capstone', 63, 'ISO 27001, NIST CSF, GDPR & AI Governance', 'Translate regulatory and audit frameworks into practical engineering policies, evidence pipelines, and clear executive reporting.', 60),
    (4, 'Phase 16: Enterprise Architecture, GRC & Master Capstone', 64, 'Full-Scope Purple Team Master Capstone', 'Plan, execute, detect, remediate, and brief leadership on an end-to-end enterprise assessment uniting all four years of mastery.', 90)
) as v(year_number, phase_title, module_number, title, summary, estimated_minutes)
where c.slug = 'complete-cybersecurity-mastery'
on conflict (course_id, module_number) do update set
  year_number = excluded.year_number,
  phase_title = excluded.phase_title,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 4. Seed 64 Structured Starter Lessons (Plain-English Editorial Template)
-- ---------------------------------------------------------------------------

with lesson_seed (module_number, slug, analogy, role_milestone, focus_points) as (
  values
    (1, 'cyber-m01-cia-aaa-threat-modeling', 'A bank vault relies on locked steel doors (Confidentiality), tamper-proof ledgers (Integrity), open teller hours (Availability), and ID badges plus camera logs (AAA).', 'Year 1 — Jr. Security Analyst', '["Identify C-I-A impact when a service leaks, alters, or stops data.","Map Authentication, Authorization, and Accounting to real login systems.","Run a simple STRIDE-style whiteboard threat review before shipping changes.","Rank risks by business impact instead of chasing every minor alert."]'),
    (2, 'cyber-m02-adversary-cost-reward-cve-lifecycle', 'Car thieves usually skip well-lit garages with alarms and move down the block to an unlocked door. Raising attacker cost lowers your risk dramatically.', 'Year 1 — Jr. Security Analyst', '["Evaluate attacker effort versus payoff to focus limited defender time.","Read CVE identifiers, CVSS severity notes, and vendor advisories clearly.","Track the timeline from bug discovery to coordinated disclosure and patching.","Explain why patching speed matters more than perfection."]'),
    (3, 'cyber-m03-ethics-legal-rules-of-engagement', 'A locksmith is trusted with lockpicks because the homeowner signed permission and clearly named which door to open.', 'Year 1 — Jr. Security Analyst', '["Confirm written authorization and exact scope before any security check.","Distinguish authorized defensive testing from illegal intrusion.","Document findings clearly without accessing unnecessary private data.","Follow safe coordinated disclosure when reporting real bugs."]'),
    (4, 'cyber-m04-social-engineering-phishing-defense', 'A polished delivery uniform gets someone past a lobby faster than a crowbar ever could.', 'Year 1 — Jr. Security Analyst', '["Spot urgency cues, lookalike sender domains, and mismatched link targets.","Read email headers including SPF, DKIM, and DMARC checks.","Design calm reporting habits so employees report mistakes quickly.","Pair user awareness with MFA and mail filtering for layered safety."]'),
    (5, 'cyber-m05-linux-hardening-permissions', 'Assigning every office worker a master key guarantees one lost badge opens every room. Least-privilege Linux permissions give each account only the doors it needs.', 'Year 1 — Jr. Security Analyst', '["Read and configure POSIX owner, group, and mode bits accurately.","Audit sudoers rules, setuid binaries, and writable system paths.","Harden OpenSSH with key authentication and disabled root login.","Disable unnecessary network services and inspect systemd units."]'),
    (6, 'cyber-m06-windows-registry-sysinternals-event-logs', 'The Windows Registry works like a building control binder noting every program allowed to start when the lights switch on.', 'Year 1 — Jr. Security Analyst', '["Inspect common Run keys and scheduled tasks where persistence hides.","Use Sysinternals Process Explorer, Autoruns, and Procmon safely.","Locate key Windows Security Event IDs for logons and privilege changes.","Separate routine background noise from suspicious execution chains."]'),
    (7, 'cyber-m07-bash-powershell-python-security-automation', 'Checking five hundred receipts by hand invites mistakes; writing a short checklist script checks every line consistently in two seconds.', 'Year 1 — Jr. Security Analyst', '["Chain Bash pipelines to summarize log anomalies quickly.","Query Windows services, processes, and events using PowerShell.","Parse JSON alerts and verify SHA-256 hashes cleanly with Python.","Build small, documented scripts that fail safely with clear logs."]'),
    (8, 'cyber-m08-sql-database-vulnerabilities', 'Handing a blank form straight to a filing clerk who reads your notes as orders lets a clever visitor ask for the entire cabinet.', 'Year 1 — Jr. Security Analyst', '["Explain how relational queries separate code from user-supplied data.","Spot risky string concatenation inside login and search queries.","Apply least-privilege database roles and encrypted backups.","Recognize common schema misconfigurations and exposed database ports."]'),
    (9, 'cyber-m09-packet-header-protocol-analysis', 'Every shipping envelope carries a return address, destination, and handling sticker; reading packet headers reveals the story before opening the box.', 'Year 1 — Jr. Security Analyst', '["Inspect IPv4, TCP flags, UDP lengths, DNS queries, and HTTP headers.","Follow normal three-way handshakes versus abnormal reset or scan bursts.","Spot cleartext credentials and unusual outbound beacon intervals.","Connect header fields directly to firewall and detection decisions."]'),
    (10, 'cyber-m10-wireshark-tcpdump-forensics', 'tcpdump acts like a dashboard camera saving every mile, while Wireshark gives you the slow-motion replay desk to inspect every turn.', 'Year 1 — Jr. Security Analyst', '["Capture scoped PCAP files on Linux using tcpdump flags cleanly.","Filter large captures swiftly using Wireshark display filters.","Reconstruct TCP and HTTP streams to confirm transferred data.","Summarize packet findings clearly in an incident ticket."]'),
    (11, 'cyber-m11-firewalls-acls-suricata-zeek-ids', 'A firewall is the lobby guard checking passes, Suricata raises an alarm on known troublemakers, and Zeek writes down every visitor entering and leaving.', 'Year 1 — Jr. Security Analyst', '["Compare stateless ACLs, stateful firewalls, and application inspection.","Explain when Suricata signature alerts excel over raw packet review.","Use Zeek conn, dns, and http logs for fast historical hunting.","Place sensors and rules without creating blind spots or outages."]'),
    (12, 'cyber-m12-mitm-ddos-bgp-dnssec-tor-defense', 'Forged road signs can steer city traffic down a side street; BGP checks, DNSSEC signatures, and scrubbing defenses keep traffic on verified highways.', 'Year 1 — Jr. Security Analyst', '["Explain ARP/DNS spoofing and volumetric versus application DDoS.","Understand how RPKI and BGP hygiene prevent accidental route hijacks.","See how DNSSEC adds cryptographic proof to domain lookups.","Recognize legitimate privacy tools versus anomalous relay traffic."]'),
    (13, 'cyber-m13-hashing-aead-rsa-ecc-essentials', 'Hashing seals a fingerprint, AEAD locks and tamper-tags a parcel, and RSA/ECC lets two strangers exchange a locker key over an open hallway.', 'Year 1 — Jr. Security Analyst', '["Choose SHA-256 or stronger hashes instead of broken MD5 or SHA-1.","Prefer AEAD modes like AES-GCM or ChaCha20-Poly1305 for encryption.","Explain why asymmetric crypto exchanges keys while symmetric encrypts bulk data.","Avoid rolling custom cryptographic algorithms in production code."]'),
    (14, 'cyber-m14-tls13-pki-acme-webauthn', 'A passport office verifies identity before printing your booklet; a Certificate Authority does the same job for websites inside PKI.', 'Year 1 — Jr. Security Analyst', '["Trace the TLS 1.3 handshake and certificate chain validation.","Automate short-lived HTTPS certificates safely using ACME.","Explain how WebAuthn/FIDO2 ties logins to origin-bound hardware keys.","Diagnose expired, untrusted, or misconfigured certificate errors."]'),
    (15, 'cyber-m15-password-storage-oauth-sso-zero-trust', 'Checking a visitor badge only once at the front gate fails if someone wanders inside; Zero Trust verifies identity and permissions on every sensitive door.', 'Year 1 — Jr. Security Analyst', '["Store passwords using Argon2id, scrypt, or bcrypt with unique salts.","Follow OAuth 2.0 authorization code flow with PKCE and OIDC tokens.","Balance Single Sign-On convenience with MFA and short session lifetimes.","Apply continuous device and identity checks across Zero Trust boundaries."]'),
    (16, 'cyber-m16-post-quantum-cryptography-ml-kem', 'Replacing a wooden bridge before heavier trucks arrive avoids a sudden collapse; post-quantum upgrades prepare encrypted data for future computers today.', 'Year 1 — Jr. Security Analyst', '["Explain harvest-now-decrypt-later risk in plain language.","Recognize how NIST ML-KEM replaces classical key exchange math.","Plan hybrid classical plus post-quantum rollouts with crypto agility.","Inventory where long-lived RSA and ECC keys live across systems."]'),
    (17, 'cyber-m17-web-security-model-sop-cors-csp', 'Think of each browser tab as a separate apartment; the Same-Origin Policy keeps neighbors from reading each other''s mail without an explicit CORS pass.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Define origin using scheme, host, and port consistently.","Audit overly broad CORS headers paired with credentialed requests.","Write practical Content Security Policy headers to limit script risk.","Verify HttpOnly, Secure, and SameSite cookie attributes."]'),
    (18, 'cyber-m18-sql-nosql-injection', 'Keeping a recipe card separate from the handwritten grocery quantity ensures no shopper mistakes a note for a new cooking step.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Distinguish classic, blind, and time-based SQL injection behaviors.","Spot operator injection risks inside JSON and NoSQL query APIs.","Eliminate injection flaws permanently with parameterized queries.","Apply strict allow-list validation for dynamic column or sort inputs."]'),
    (19, 'cyber-m19-xss-csrf-clickjacking-dom-flaws', 'Posting an unverified sticker on a shared bulletin board lets whoever reads it follow a fake instruction unless you sanitize it first.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Compare reflected, stored, and DOM-based cross-site scripting.","Explain how CSRF abuses automatic browser cookies and how tokens stop it.","Defend against UI redressing using frame-ancestors CSP directives.","Use context-aware output encoding and safe DOM APIs consistently."]'),
    (20, 'cyber-m20-idor-ssrf-xxe-file-upload-api-graphql', 'Changing an apartment number on your mail slip should never let you open a stranger''s locker without checking who actually owns it.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Enforce object-level ownership checks to prevent IDOR and BOLA.","Block internal metadata and private IP targets to mitigate SSRF.","Disable external XML entities and validate uploaded file contents.","Audit REST and GraphQL endpoints for depth abuse and excess fields."]'),
    (21, 'cyber-m21-bug-bounty-recon-ffuf-nuclei-js', 'Mapping every side door and reading the public building brochure before stepping inside saves hours of unfocused guessing.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Respect program scope, rate limits, and non-destructive testing rules.","Organize subdomain, endpoint, and parameter discovery cleanly.","Review Nuclei findings manually instead of trusting raw alerts.","Read minified client JavaScript carefully for forgotten routes."]'),
    (22, 'cyber-m22-business-logic-race-conditions', 'Two people withdrawing from the same balance at the exact same millisecond test whether the bank checks the lock properly.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Trace multi-step checkout, approval, and reset flows for skipped steps.","Identify time-of-check to time-of-use race conditions.","Verify server-side price, role, and state enforcement on every call.","Use atomic database transactions and idempotency keys as fixes."]'),
    (23, 'cyber-m23-http-request-smuggling-cache-attacks', 'If two translators count sentences differently, the end of one message turns into the start of a surprise command.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Compare Content-Length and Transfer-Encoding parsing differences.","Understand how front-end proxies and back-end servers desynchronize.","Distinguish web cache poisoning from web cache deception.","Standardize HTTP parsing and strict cache key design."]'),
    (24, 'cyber-m24-ssti-deserialization-prototype-pollution-whitebox', 'Reading the blueprint straight beside the running machine lets white-box auditors trace untrusted input directly to dangerous functions.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Spot server-side template injection and unsafe object deserialization.","Understand JavaScript prototype pollution and safe object merges.","Trace sources to sinks methodically during source code reviews.","Replace dangerous dynamic evaluators with strict typed parsers."]'),
    (25, 'cyber-m25-siem-engineering-splunk-spl-elastic-kql', 'A SIEM works like an airport control tower combining radar, radio, and gate schedules onto one screen so nothing hides between silos.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Normalize timestamps, hostnames, and identities across log sources.","Write clear Splunk SPL and Elastic KQL correlation searches.","Measure alert fidelity to reduce analyst fatigue and missed threats.","Design retention and tiering rules aligned with investigation needs."]'),
    (26, 'cyber-m26-sysmon-etw-endpoint-telemetry', 'Basic firewall logs tell you someone drove down the street; Sysmon and ETW record which key opened the door and which engine started.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Deploy focused Sysmon configurations covering process and DNS events.","Understand how ETW provides high-context Windows runtime visibility.","Detect suspicious parent-child process trees and script activity.","Balance telemetry richness against storage and endpoint CPU cost."]'),
    (27, 'cyber-m27-mitre-attack-kill-chain-diamond-model', 'A shared map lets pilots, ground crew, and rescuers describe the exact same landmark in one sentence.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Map alerts accurately to MITRE ATT&CK tactics and techniques.","Compare Cyber Kill Chain stages with Diamond Model pivots.","Identify blind spots by overlaying current rules against threat profiles.","Turn threat intelligence into concrete detection backlogs."]'),
    (28, 'cyber-m28-yara-sigma-rule-authoring-soar', 'A well-written Sigma rule works like a universal recipe that converts neatly into whatever kitchen SIEM your team runs.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Write clean, documented YARA rules matching durable file traits.","Author vendor-neutral Sigma detections and test against benign logs.","Tune noisy thresholds while protecting true-positive coverage.","Automate enrichment and ticket creation safely with SOAR playbooks."]'),
    (29, 'cyber-m29-nist-ir-lifecycle', 'Fire drills feel routine until smoke appears; a calm checklist keeps responders from deleting evidence or rushing unsafe recoveries.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Execute preparation, detection, containment, eradication, and recovery.","Preserve volatile evidence and clean chain-of-custody notes.","Coordinate legal, executive, and engineering updates clearly.","Run blameless post-incident reviews that ship measurable fixes."]'),
    (30, 'cyber-m30-windows-disk-forensics-mft-usn-amcache-srum', 'Even after a diary page is torn out, the binding creases, index entries, and desk calendar leave clear clues about what happened.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Interpret NTFS $MFT records and $UsnJrnl change timelines.","Correlate execution evidence across Prefetch, Shimcache, and Amcache.","Analyze SRUM database entries for app resource and network use.","Cross-check multiple artifacts before reaching forensic conclusions."]'),
    (31, 'cyber-m31-memory-forensics-volatility', 'A disk photograph shows what lived in the house last week; a RAM snapshot freezes every conversation happening right this second.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Acquire memory images safely without tainting the live host.","List processes, parent trees, and loaded DLLs using Volatility.","Detect unlinked modules, injected memory regions, and open sockets.","Pair memory discoveries with disk artifacts for a full timeline."]'),
    (32, 'cyber-m32-live-triage-kape-velociraptor-hayabusa', 'Instead of shipping every filing cabinet across town, smart triage copies only the folders needed to answer the urgent question first.', 'Year 2 — Bug Bounty Hunter & SOC Analyst', '["Collect targeted forensic packages rapidly using KAPE.","Run fleet-wide defensive hunts safely with Velociraptor.","Parse Windows Event Logs into Sigma-tagged timelines with Hayabusa.","Prioritize affected hosts fast during active enterprise incidents."]'),
    (33, 'cyber-m33-engagement-scoping-roe-nmap-masscan', 'Surveyors stake the property boundaries before digging so nobody hits a water main or steps onto a neighbor''s yard.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Write crisp Rules of Engagement with emergency contacts and exclusions.","Select safe Nmap and Masscan timing flags for fragile networks.","Map active hosts, open ports, and service banners accurately.","Organize clean reconnaissance notes for repeatable reporting."]'),
    (34, 'cyber-m34-vulnerability-validation-fixing-public-exploits', 'A smoke detector warning calls for a calm inspection; testers verify real risk manually before writing a dramatic alarm.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Separate scanner guesswork from verified exploitable risk.","Read public proof-of-concept code line by line inside isolated labs.","Spot broken dependencies or hard-coded targets before lab testing.","Translate verified flaws into practical developer fix steps."]'),
    (35, 'cyber-m35-password-attacks-hashcat-metasploit', 'Testing the strength of a warehouse padlock in daylight exposes weak keys long before a storm arrives.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Assess password policy weakness safely using offline lab hashes.","Understand Hashcat rules, masks, and GPU cost trade-offs.","Use Metasploit inside scoped labs with full command awareness.","Recommend passphrases, MFA, and lockout controls as lasting fixes."]'),
    (36, 'cyber-m36-privesc-multi-hop-pivoting', 'Once inside a building''s mailroom, poorly guarded utility keys reveal whether internal zones are truly separated.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Audit Linux sudo, cron, capabilities, and kernel hygiene safely.","Review Windows service paths, token privileges, and unquoted entries.","Understand segmented subnet routing and authorized lab pivoting.","Harden internal segmentation so one compromised host stays contained."]'),
    (37, 'cyber-m37-ad-enumeration-ldap-powerview-bloodhound', 'BloodHound draws the city subway map of permissions so you spot the three-stop shortcut to an admin desk immediately.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Query Active Directory objects, groups, and GPOs cleanly via LDAP.","Read PowerView style enumeration outputs for risky memberships.","Trace shortest privilege paths in BloodHound graphs.","Prioritize tiering and cleanup fixes that break entire attack chains."]'),
    (38, 'cyber-m38-kerberoasting-asrep-ntlm-relay', 'A movie ticket handed out too casually can be tested offline until someone guesses the secret password printing it.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Explain Kerberos TGT, TGS, SPN, and pre-authentication flows clearly.","Spot weak service accounts exposed to Kerberoasting and AS-REP risks.","Understand why NTLM signing and EPA block relay chains.","Promote gMSA accounts, strong passwords, and Kerberos-first design."]'),
    (39, 'cyber-m39-dacl-ace-delegation-abuse', 'Giving a junior clerk permission to edit the supervisor badge list grants them the keys to the building indirectly.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Read AD DACL and ACE rights including GenericAll and WriteDacl.","Compare unconstrained, constrained, and resource-based delegation.","Audit sensitive accounts for Protected Users group membership.","Detect unexpected directory permission changes inside the SIEM."]'),
    (40, 'cyber-m40-adcs-trusts-mssql-exchange-sccm', 'Side utility bridges between campuses often carry fewer guards than the main gate, making connected enterprise systems prime review targets.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Review ADCS certificate templates for overly permissive enrollment.","Audit cross-forest trusts and SID filtering boundaries.","Check MSSQL links, Exchange permissions, and SCCM hygiene.","Coordinate identity and platform owners on tiered admin hardening."]'),
    (41, 'cyber-m41-client-side-execution-html-smuggling', 'Packing flat furniture parts inside plain cardboard lets a shipment pass visual checks and assemble only after reaching the living room.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Explain how browser scripts reconstruct files locally in exercises.","Recognize HTML smuggling indicators inside web proxy and mail logs.","Harden endpoints with Mark-of-the-Web checks and attachment rules.","Test detection coverage safely during authorized purple-team runs."]'),
    (42, 'cyber-m42-process-injection-process-hollowing', 'Borrowing a coworker''s uniform to blend into a meeting mimics how untrusted code hides inside legitimate running processes.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Explain virtual memory allocation, permissions, and thread creation.","Distinguish classic process injection from process hollowing.","Monitor suspicious cross-process handles in Sysmon and EDR logs.","Apply modern OS exploit protection policies across endpoints."]'),
    (43, 'cyber-m43-av-edr-applocker-wdac-evasion', 'Understanding how smoke sensors detect heat helps safety engineers tune sensors so real fires cannot slip through unnoticed.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Compare signature scanning, heuristics, and behavioral EDR telemetry.","Design durable AppLocker and WDAC allow-listing policies.","Evaluate evasion findings strictly to close real detection blind spots.","Validate endpoint rule updates against normal developer workflows."]'),
    (44, 'cyber-m44-sliver-c2-operations-artifact-cleanup', 'Professional actors strike the stage completely after rehearsal so no stray props confuse the next crew.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Plan scoped C2 emulation exercises with blue-team coordination.","Compare encrypted beacon profiles and telemetry signatures.","Maintain detailed timestamps of every artifact created in a test.","Execute full cleanup and verify normal host health afterward."]'),
    (45, 'cyber-m45-cloud-iam-m365-attacks', 'Cloud IAM acts like the wiring panel for an entire skyscraper; one loose role switch can light up every floor at once.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Audit overly broad AWS, Azure, and GCP IAM role bindings.","Protect instance metadata endpoints and short-lived workload tokens.","Detect risky OAuth app consent grants inside Microsoft 365.","Enforce phishing-resistant MFA and conditional access policies."]'),
    (46, 'cyber-m46-cloud-defense-google-cloud-scc', 'A city inspection dashboard flags unlocked rooftops and missing sprinklers automatically before a small hazard grows.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Apply organization policies, guardrails, and least-privilege roles.","Centralize posture findings and threat alerts in Google Cloud SCC.","Stream cloud audit logs into durable, tamper-resistant storage.","Build automated remediation tickets for critical exposures."]'),
    (47, 'cyber-m47-container-kubernetes-escapes', 'Sharing a kitchen wall with neighbors works fine until someone knocks through a plumbing pipe meant to stay sealed.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Explain Linux namespaces, cgroups, and container runtime isolation.","Audit privileged pods, host mounts, and overly broad RBAC bindings.","Apply pod security standards, network policies, and minimal images.","Scan running clusters continuously for runtime drift."]'),
    (48, 'cyber-m48-iac-cicd-supply-chain-security', 'Inspecting flour before it enters a bakery saves far more lives than checking crumbs on the dining table.', 'Year 3 — Penetration Tester, Red Team & Cloud Engineer', '["Lint Terraform and IaC templates for public buckets and wide rules.","Harden CI/CD secrets, branch protections, and ephemeral runners.","Generate SBOMs and verify signed build provenance artifacts.","Respond quickly when an upstream open-source dependency flags risk."]'),
    (49, 'cyber-m49-x86-x64-assembly-gdb-windbg-ida', 'Reading assembly is like reading sheet music straight from the orchestra score instead of listening only to a rough recording.', 'Year 4 — Principal Security Researcher & Architect', '["Follow CPU registers, stack pointers, and calling conventions.","Navigate functions and control flow graphs inside IDA Pro.","Step through live instructions and memory inside GDB and WinDbg.","Translate disassembled loops back into plain-English intent."]'),
    (50, 'cyber-m50-stack-heap-overflows-seh-egghunters', 'Pouring two liters of soup into a one-liter pot spills right over onto the cookbook sitting beside it.', 'Year 4 — Principal Security Researcher & Architect', '["Trace stack buffer overflows and heap metadata corruption safely.","Understand structured exception handler overwriting concepts in labs.","Explain why bounds checking and memory-safe languages prevent these bugs.","Use stack canaries and hardened allocators as layered defenses."]'),
    (51, 'cyber-m51-format-strings-rop-dep-aslr-cfi-bypass', 'When the main front lock gets upgraded, researchers examine how tiny spare hinges behave so architects can reinforce the whole frame.', 'Year 4 — Principal Security Researcher & Architect', '["Identify format string bugs and strict formatting API fixes.","Explain how DEP, ASLR, and CFI raise exploit difficulty sharply.","Understand code-reuse concepts like ROP chains at a defensive level.","Evaluate hardware-assisted control flow protections on modern CPUs."]'),
    (52, 'cyber-m52-static-dynamic-malware-unpacking-analysis', 'Opening a nested shipping crate inside a sealed glass room lets you inspect every spring safely without risking the workshop.', 'Year 4 — Principal Security Researcher & Architect', '["Perform safe static triage using hashes, strings, and PE headers.","Isolate dynamic behavior inside snapshotted offline lab VMs.","Recognize common packers, obfuscation layers, and unpacking stubs.","Extract high-confidence indicators and YARA signatures accurately."]'),
    (53, 'cyber-m53-cpu-side-channels-spectre-rowhammer', 'Even without reading a secret letter, timing how quickly a vault clerk closes the drawer can hint at which shelf they touched.', 'Year 4 — Principal Security Researcher & Architect', '["Explain cache timing and speculative execution side channels clearly.","Understand how Rowhammer flips adjacent DRAM memory bits.","Review OS, browser, and microcode mitigations with performance trade-offs.","Evaluate multi-tenant cloud risks from shared CPU hardware."]'),
    (54, 'cyber-m54-tee-hardware-security', 'A sealed safe bolted inside a concrete floor stays locked even if the building manager swaps out the drywall.', 'Year 4 — Principal Security Researcher & Architect', '["Compare TPMs, Secure Enclaves, and Confidential Computing TEEs.","Trace measured secure boot from immutable ROM to OS kernel.","Assess firmware signing, rollback protection, and debug port locks.","Plan hardware root-of-trust upgrades for critical devices."]'),
    (55, 'cyber-m55-android-ios-mobile-app-security', 'A pocket smartphone holds banking keys, location, and messages; securing the app means guarding local files and network traffic together.', 'Year 4 — Principal Security Researcher & Architect', '["Inspect Android permissions, intents, and exported components.","Review iOS Keychain, Data Protection classes, and entitlements.","Verify TLS certificate handling and safe token storage.","Spot sensitive secrets accidentally baked into mobile binaries."]'),
    (56, 'cyber-m56-wireless-ble-5g-iot-ics-ot-security', 'Factory valves and medical pumps cannot simply reboot mid-shift; securing OT and wireless devices demands safety first.', 'Year 4 — Principal Security Researcher & Architect', '["Assess BLE, Wi-Fi, and 5G authentication and rogue-node risks.","Audit IoT firmware update verification and hardware debug pins.","Separate IT office networks strictly from safety-critical ICS/OT zones.","Monitor industrial protocols passively without disrupting uptime."]'),
    (57, 'cyber-m57-prompt-injection-camel-agent-defenses', 'If a personal assistant treats a sticky note found inside a flyer as an order from you, they will accidentally reveal private files.', 'Year 4 — Principal Security Researcher & Architect', '["Distinguish direct and indirect prompt injection across AI apps.","Separate trusted instructions from untrusted retrieved content.","Apply capability-based design principles inspired by CaMeL.","Require explicit human confirmation before sensitive tool actions."]'),
    (58, 'cyber-m58-mcp-server-agentic-browser-vulnerabilities', 'Plugging five smart helpers into your kitchen works safely only if each helper can reach the exact drawer needed for its recipe.', 'Year 4 — Principal Security Researcher & Architect', '["Audit MCP server permissions, tool descriptions, and secret scoping.","Identify cross-origin and confused-deputy risks in agentic browsers.","Sandbox tool execution with clear allow-lists and egress limits.","Log every autonomous tool call with tamper-evident traceability."]'),
    (59, 'cyber-m59-adversarial-ml-data-poisoning-privacy', 'Slipping ten mislabeled flashcards into a study deck quietly teaches the student to trust the wrong answer on exam day.', 'Year 4 — Principal Security Researcher & Architect', '["Spot training data poisoning, evasion, and model extraction threats.","Protect user privacy using minimization and differential privacy ideas.","Validate third-party model weights and dataset provenance.","Monitor deployed models for drift and abnormal query spikes."]'),
    (60, 'cyber-m60-fuzzing-symbolic-execution-formal-verification', 'Instead of testing three polite knocks on a door, a fuzzer tries ten thousand odd angles automatically until a latch slips.', 'Year 4 — Principal Security Researcher & Architect', '["Run coverage-guided fuzzers to uncover memory and parser bugs.","Combine symbolic execution to reach deep conditional branches.","Understand when formal proofs guarantee safety in critical code.","Integrate continuous fuzzing into automated CI pipelines."]'),
    (61, 'cyber-m61-cissp-8-domain-enterprise-architecture', 'A city architect designs roads, water mains, fire codes, and zoning rules together instead of dropping random buildings on open land.', 'Year 4 — Principal Security Researcher & Architect', '["Connect all eight CISSP domains to realistic business decisions.","Balance availability, usability, cost, and strict security guardrails.","Design defense-in-depth blueprints with measurable resilience.","Communicate architectural trade-offs plainly to non-technical leaders."]'),
    (62, 'cyber-m62-sase-sd-wan-supply-chain-risk', 'One unified security checkpoint at every neighborhood hub replaces hauling every commuter back through downtown headquarters.', 'Year 4 — Principal Security Researcher & Architect', '["Compare legacy hub-and-spoke VPNs with modern SASE and SD-WAN.","Map zero-trust access edges close to remote workers and branch sites.","Build repeatable vendor and third-party risk review scorecards.","Prepare fallback plans when a major SaaS or cloud supplier fails."]'),
    (63, 'cyber-m63-iso27001-nist-csf-gdpr-ai-governance', 'Good governance turns scattered sticky notes into clear commitments that stand calmly under customer and regulator audits.', 'Year 4 — Principal Security Researcher & Architect', '["Align control inventories cleanly with ISO 27001 and NIST CSF.","Operationalize GDPR privacy-by-design and breach notification rules.","Track AI risk registers, model cards, and acceptable-use policies.","Automate compliance evidence collection directly from engineering tools."]'),
    (64, 'cyber-m64-purple-team-master-capstone', 'A full orchestra dress rehearsal tests every instrument together so surprises surface in practice rather than on opening night.', 'Year 4 — Principal Security Researcher & Architect', '["Scope an end-to-end purple-team exercise spanning identity, web, and cloud.","Measure detection speed, containment gaps, and recovery accuracy.","Deliver prioritized fixes paired with verified engineering retests.","Present a concise executive briefing linking risk reduction to goals."]')
)
insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select
  m.id,
  ls.slug,
  m.title,
  format(
    E'## Plain-English Overview\n\n%s\n\nThis module is part of **%s** (**%s**), designed to build clear intuition before moving into deep hands-on labs and real-world scenarios.\n\n> **Simple Analogy:** %s\n\n## What You Will Master in This Module\n\n- Understand the core concepts behind **%s** without unnecessary jargon.\n- See how attackers, auditors, and defenders view this topic differently.\n- Connect theory directly to everyday enterprise tools, logs, and controls.\n- Build habits ready for practical lab exercises and technical interviews.\n\n## Curriculum Roadmap Status\n\nThis structured starter guide establishes the learning goals and plain-English mental model for **Module %s** of **Complete Cybersecurity Mastery: Zero to Advanced**. Full textbook deep-dives, realistic command walkthroughs, interactive labs, and CTF challenges for Year %s are being expanded on top of this exact module slot.\n\n> **Interview Tip:** When asked about **%s**, start with a crisp one-sentence definition, describe one realistic risk if it is ignored, and finish with the concrete control or habit that keeps systems safe.',
    m.summary,
    m.phase_title,
    ls.role_milestone,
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
where c.slug = 'complete-cybersecurity-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  content_markdown = excluded.content_markdown,
  key_takeaways = excluded.key_takeaways,
  order_index = excluded.order_index;

commit;
