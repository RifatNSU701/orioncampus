import "server-only";
import type { ExamQuestion } from "@/lib/exam-bank";

// ---------------------------------------------------------------------------
// Class 1 Final Exam: Jr. Security Analyst (20 Questions, Phases 1-4)
// ---------------------------------------------------------------------------

export const CYBER_CLASS_1_EXAM_BANK: ExamQuestion[] = [
  {
    id: "cc1-q01",
    phase: "Phase 1: Security Foundations",
    prompt:
      "A hospital database is altered silently so patient dosages change without authorization. Which CIA triad principle was directly violated?",
    options: ["Integrity", "Availability", "Confidentiality", "Accounting"],
    correctIndex: 0,
    explanation:
      "Integrity guarantees that records stay accurate and untampered with. Unauthorized edits directly break integrity even if no data leaked publicly.",
  },
  {
    id: "cc1-q02",
    phase: "Phase 1: Security Foundations",
    prompt:
      "Inside the AAA model, which step checks whether an already signed-in employee is allowed to delete a billing report?",
    options: ["Authentication", "Authorization", "Accounting", "Auditing"],
    correctIndex: 1,
    explanation:
      "Authentication confirms who you are, Authorization decides what actions you may perform, and Accounting records what you did.",
  },
  {
    id: "cc1-q03",
    phase: "Phase 1: Security Foundations",
    prompt:
      "Why do security teams track CVE identifiers and vendor advisories closely?",
    options: [
      "To identify known vulnerabilities consistently and prioritize patches",
      "To encrypt internal Wi-Fi passwords automatically",
      "To replace written Rules of Engagement during tests",
      "To disable firewall logging on critical servers",
    ],
    correctIndex: 0,
    explanation:
      "A CVE gives every publicly known vulnerability a standard tracking number so defenders can match alerts, severity, and patches reliably.",
  },
  {
    id: "cc1-q04",
    phase: "Phase 1: Security Foundations",
    prompt:
      "Before scanning a client's web application as an ethical tester, what MUST be completed first?",
    options: [
      "Written authorization and clearly defined Rules of Engagement",
      "Posting the scan plan on a public forum",
      "Installing unauthorized persistence on a backup server",
      "Disabling the client's SIEM alerts",
    ],
    correctIndex: 0,
    explanation:
      "Written permission and explicit Rules of Engagement legally and ethically define which hosts, hours, and techniques are allowed.",
  },
  {
    id: "cc1-q05",
    phase: "Phase 1: Security Foundations",
    prompt:
      "An email appears to come from your CEO demanding an urgent wire transfer and fails SPF, DKIM, and DMARC checks. What is the safest immediate action?",
    options: [
      "Complete the transfer quickly to avoid delay",
      "Report the message via the phishing workflow and verify out of band",
      "Forward the email to all company staff with attachments intact",
      "Reply to the sender asking for their password",
    ],
    correctIndex: 1,
    explanation:
      "Failing email authentication combined with urgency is a classic phishing or BEC indicator. Report it and confirm through a trusted separate channel.",
  },
  {
    id: "cc1-q06",
    phase: "Phase 2: OS, Linux & Scripting",
    prompt:
      "Which Linux permission setting lets only the file owner read and write a private SSH key file safely?",
    options: ["chmod 777", "chmod 600", "chmod 644", "chmod 755"],
    correctIndex: 1,
    explanation:
      "Mode 600 grants read and write only to the owner and zero access to group or others. SSH clients reject overly open private keys.",
  },
  {
    id: "cc1-q07",
    phase: "Phase 2: OS, Linux & Scripting",
    prompt:
      "What is the safest way to harden remote OpenSSH administration on a production Linux server?",
    options: [
      "Enable root password logins over port 23",
      "Use SSH key authentication and disable direct root login",
      "Allow anonymous SSH logins from any IP address",
      "Share one password across all administrators",
    ],
    correctIndex: 1,
    explanation:
      "Key-based logins with root login disabled sharply reduce brute-force risk and improve individual accountability via sudo logs.",
  },
  {
    id: "cc1-q08",
    phase: "Phase 2: OS, Linux & Scripting",
    prompt:
      "Which free Microsoft Sysinternals tool shows every program, service, and Registry Run key configured to start automatically on Windows?",
    options: ["Autoruns", "DiskPart", "Notepad", "Defrag"],
    correctIndex: 0,
    explanation:
      "Autoruns maps startup locations across the Registry, startup folders, services, and scheduled tasks so analysts spot persistence quickly.",
  },
  {
    id: "cc1-q09",
    phase: "Phase 2: OS, Linux & Scripting",
    prompt:
      "An analyst wants to check whether 50 downloaded scripts match approved file integrity baselines without editing any file. Which approach is best?",
    options: [
      "Compute and compare SHA-256 hashes with a short Python or PowerShell script",
      "Compare only file creation timestamps manually",
      "Rename all files to .txt and open them in a browser",
      "Delete half the scripts to save time",
    ],
    correctIndex: 0,
    explanation:
      "SHA-256 produces a strong cryptographic fingerprint so even a single changed byte produces a completely different hash value.",
  },
  {
    id: "cc1-q10",
    phase: "Phase 2: OS, Linux & Scripting",
    prompt:
      "What is the single most effective coding fix to prevent SQL injection in database queries?",
    options: [
      "Building SQL strings with user input concatenated directly",
      "Using parameterized queries (prepared statements)",
      "Hiding the database server hostname in HTML comments",
      "Blocking uppercase letters on the client browser only",
    ],
    correctIndex: 1,
    explanation:
      "Parameterized queries separate SQL code from user-supplied data so input can never alter the logic of the query.",
  },
  {
    id: "cc1-q11",
    phase: "Phase 3: Network Defense & Traffic",
    prompt:
      "In a normal TCP connection handshake between a browser and a web server, which flag sequence occurs first?",
    options: [
      "FIN -> FIN-ACK -> ACK",
      "SYN -> SYN-ACK -> ACK",
      "RST -> SYN -> PSH",
      "ACK -> URG -> FIN",
    ],
    correctIndex: 1,
    explanation:
      "TCP establishes a reliable session with the three-way handshake: SYN from client, SYN-ACK from server, and ACK back from client.",
  },
  {
    id: "cc1-q12",
    phase: "Phase 3: Network Defense & Traffic",
    prompt:
      "Which Wireshark display filter isolates DNS lookup packets cleanly inside a large capture file?",
    options: ["ip.addr == dns", "dns", "http.only", "tcp.dns.all"],
    correctIndex: 1,
    explanation:
      "Typing dns displays all packets decoded as Domain Name System traffic, helping analysts spot unusual domain queries quickly.",
  },
  {
    id: "cc1-q13",
    phase: "Phase 3: Network Defense & Traffic",
    prompt:
      "How does Zeek complement Suricata in a layered network defense setup?",
    options: [
      "Zeek disables encryption across the LAN",
      "Zeek records rich structured protocol logs while Suricata raises signature-based alerts",
      "Zeek replaces physical Ethernet cables",
      "Suricata only stores raw password hashes",
    ],
    correctIndex: 1,
    explanation:
      "Suricata alerts on known bad signatures, while Zeek generates concise conn, dns, and http logs that make historical threat hunting fast.",
  },
  {
    id: "cc1-q14",
    phase: "Phase 3: Network Defense & Traffic",
    prompt:
      "Which protocol adds cryptographic signatures to DNS answers so resolvers can detect forged responses?",
    options: ["DHCP", "DNSSEC", "SNMPv1", "Telnet"],
    correctIndex: 1,
    explanation:
      "DNSSEC signs DNS records so validating resolvers verify answers truly originated from the domain owner and were not tampered with in transit.",
  },
  {
    id: "cc1-q15",
    phase: "Phase 3: Network Defense & Traffic",
    prompt:
      "Why do major internet operators adopt RPKI validation alongside BGP routing?",
    options: [
      "To verify which autonomous system is authorized to announce an IP prefix",
      "To replace HTTPS certificates on consumer phones",
      "To increase wireless Wi-Fi range inside offices",
      "To compress email attachments automatically",
    ],
    correctIndex: 0,
    explanation:
      "RPKI cryptographically binds IP prefixes to their rightful autonomous system, sharply reducing accidental or malicious BGP route hijacks.",
  },
  {
    id: "cc1-q16",
    phase: "Phase 4: Applied Cryptography & IAM",
    prompt:
      "Which modern symmetric encryption choice protects both confidentiality AND detects tampering in one step?",
    options: ["AEAD such as AES-GCM or ChaCha20-Poly1305", "ROT13", "Base64", "MD5"],
    correctIndex: 0,
    explanation:
      "Authenticated Encryption with Associated Data (AEAD) encrypts data and attaches an integrity tag so modified ciphertext is rejected immediately.",
  },
  {
    id: "cc1-q17",
    phase: "Phase 4: Applied Cryptography & IAM",
    prompt:
      "Why do TLS connections use asymmetric cryptography (RSA/ECC) during the handshake and symmetric encryption afterward?",
    options: [
      "Asymmetric math is great for safe key exchange; symmetric ciphers are much faster for bulk data",
      "Symmetric encryption cannot hide HTTP traffic",
      "Asymmetric keys do not require certificates",
      "TLS 1.3 only supports cleartext traffic",
    ],
    correctIndex: 0,
    explanation:
      "Combining public-key agreement for establishing session secrets with fast AEAD symmetric encryption delivers both security and high speed.",
  },
  {
    id: "cc1-q18",
    phase: "Phase 4: Applied Cryptography & IAM",
    prompt:
      "Why is WebAuthn (FIDO2 passkeys or hardware security keys) strongly resistant to phishing attacks?",
    options: [
      "It emails a reusable four-digit PIN to the user",
      "The cryptographic signature is bound to the exact legitimate website origin",
      "It stores passwords in plain text inside browser cookies",
      "It disables TLS certificate checks on login pages",
    ],
    correctIndex: 1,
    explanation:
      "Because WebAuthn verifies the exact site origin before signing, a lookalike phishing domain cannot reuse the credential response.",
  },
  {
    id: "cc1-q19",
    phase: "Phase 4: Applied Cryptography & IAM",
    prompt:
      "Which password storage algorithm is specifically designed to be slow and memory-hard against cracking attempts?",
    options: ["Unsalted SHA-1", "Argon2id", "MD5", "Base64 encoding"],
    correctIndex: 1,
    explanation:
      "Argon2id combines unique per-user salts with tunable memory and CPU cost, slowing down offline password guessing dramatically.",
  },
  {
    id: "cc1-q20",
    phase: "Phase 4: Applied Cryptography & IAM",
    prompt:
      "What risk drives organizations to start adopting hybrid post-quantum key exchange such as NIST ML-KEM today?",
    options: [
      "Harvest-now, decrypt-later collection of long-lived encrypted traffic",
      "Running out of private IPv4 addresses on home Wi-Fi",
      "Shortening Cat6 cable maximum length",
      "Replacing JSON syntax inside APIs",
    ],
    correctIndex: 0,
    explanation:
      "Adversaries could store sensitive encrypted traffic now and decrypt it later if future quantum computers break classical RSA or ECC key exchanges.",
  },
];

// ---------------------------------------------------------------------------
// Class 2 Final Exam: Bug Bounty Hunter & SOC Analyst (20 Questions, Phases 5-8)
// ---------------------------------------------------------------------------

export const CYBER_CLASS_2_EXAM_BANK: ExamQuestion[] = [
  {
    id: "cc2-q01",
    phase: "Phase 5: Web Security & OWASP",
    prompt:
      "Two web pages share the Same Origin in a browser ONLY when which three parts match identically?",
    options: [
      "Scheme, host (domain), and port",
      "Path, query string, and cookie name",
      "IP address, browser theme, and user agent",
      "DNS TTL, HTTP version, and referrer",
    ],
    correctIndex: 0,
    explanation:
      "The Same-Origin Policy compares scheme (http/https), host, and port to isolate scripts running in different sites.",
  },
  {
    id: "cc2-q02",
    phase: "Phase 5: Web Security & OWASP",
    prompt:
      "Which HTTP cookie attribute stops client-side JavaScript from reading a session token via document.cookie?",
    options: ["HttpOnly", "Max-Age", "Priority", "Path=/"],
    correctIndex: 0,
    explanation:
      "HttpOnly ensures session cookies travel only with HTTP requests and cannot be read directly by malicious injected scripts.",
  },
  {
    id: "cc2-q03",
    phase: "Phase 5: Web Security & OWASP",
    prompt:
      "Changing `/api/invoices/1042` to `/api/invoices/1043` lets a signed-in user download another customer's receipt. Which vulnerability is this?",
    options: ["IDOR / Broken Object Level Authorization", "Clickjacking", "DNS Spoofing", "Buffer Overread"],
    correctIndex: 0,
    explanation:
      "Without server-side ownership checks on every requested record ID, users can access objects belonging to other accounts.",
  },
  {
    id: "cc2-q04",
    phase: "Phase 5: Web Security & OWASP",
    prompt:
      "An application fetches user-supplied preview URLs on the server and allows requests to `169.254.169.254`. What risk does that create?",
    options: ["Server-Side Request Forgery (SSRF) exposing internal or cloud metadata", "Cross-Site Scripting in CSS", "ARP cache exhaustion", "Stale browser cache"],
    correctIndex: 0,
    explanation:
      "SSRF tricks the server into making requests to internal services or cloud metadata endpoints that outsiders cannot reach directly.",
  },
  {
    id: "cc2-q05",
    phase: "Phase 5: Web Security & OWASP",
    prompt:
      "Which defense prevents an attacker from tricking a logged-in user into clicking a disguised transparent button inside another site's iframe?",
    options: ["CSP frame-ancestors directive", "Disabling HTTPS", "Increasing session length", "Storing JWTs in URLs"],
    correctIndex: 0,
    explanation:
      "Setting frame-ancestors 'none' (or strict allow-lists) stops untrusted websites from embedding sensitive pages inside frames.",
  },
  {
    id: "cc2-q06",
    phase: "Phase 6: Bug Bounty & White-Box Web",
    prompt:
      "When running reconnaissance tools like ffuf or Nuclei under a bug bounty program, what comes before sending traffic?",
    options: [
      "Confirming exact program scope, excluded hosts, and rate limits",
      "Running maximum threads against every third-party CDN",
      "Downloading private production databases for proof",
      "Sharing zero-day exploits publicly before triage",
    ],
    correctIndex: 0,
    explanation:
      "Respecting authorized scope and rate limits keeps testing legal, safe, and free of accidental service disruptions.",
  },
  {
    id: "cc2-q07",
    phase: "Phase 6: Bug Bounty & White-Box Web",
    prompt:
      "A single-use promo code succeeds three times when three identical HTTP requests arrive at the exact same millisecond. Which flaw occurred?",
    options: ["Race condition (TOCTOU)", "Reflected XSS", "Weak TLS cipher", "XXE injection"],
    correctIndex: 0,
    explanation:
      "Without atomic locking or database constraints, concurrent checks all see the coupon as unused before the first update commits.",
  },
  {
    id: "cc2-q08",
    phase: "Phase 6: Bug Bounty & White-Box Web",
    prompt:
      "What causes classic HTTP Request Smuggling between a front-end proxy and a back-end web server?",
    options: [
      "Disagreement on how Content-Length and Transfer-Encoding frame request boundaries",
      "Using PNG images instead of SVG icons",
      "Enabling HTTP compression on CSS files",
      "Setting a short DNS cache timeout",
    ],
    correctIndex: 0,
    explanation:
      "If the proxy and backend parse message lengths differently, leftover bytes from one request are treated as the start of another user's request.",
  },
  {
    id: "cc2-q09",
    phase: "Phase 6: Bug Bounty & White-Box Web",
    prompt:
      "In a JavaScript application, recursively merging untrusted JSON containing `__proto__` keys into objects risks which vulnerability?",
    options: ["Prototype Pollution", "Clickjacking", "ARP Spoofing", "VLAN Hopping"],
    correctIndex: 0,
    explanation:
      "Prototype pollution mutates base object properties globally, which can alter downstream logic or security checks unpredictably.",
  },
  {
    id: "cc2-q10",
    phase: "Phase 6: Bug Bounty & White-Box Web",
    prompt:
      "Why do white-box source code auditors trace from sources to sinks?",
    options: [
      "To verify how untrusted user inputs flow into sensitive operations like queries or templates",
      "To count total lines of comments in a repository",
      "To remove unit tests before deployment",
      "To bypass version control history",
    ],
    correctIndex: 0,
    explanation:
      "Following inputs (sources) to dangerous execution points (sinks) reveals missing validation or encoding accurately with low false positives.",
  },
  {
    id: "cc2-q11",
    phase: "Phase 7: SOC Operations & SIEM",
    prompt:
      "What is the primary goal of normalizing timestamps and field names during SIEM ingestion?",
    options: [
      "So events from firewalls, endpoints, and cloud logs correlate accurately on one timeline",
      "To delete older security logs immediately",
      "To avoid configuring access controls on the SIEM",
      "To turn encrypted traffic into plain text",
    ],
    correctIndex: 0,
    explanation:
      "Normalized UTC timestamps and consistent field schemas let analysts pivot smoothly across diverse tools during an investigation.",
  },
  {
    id: "cc2-q12",
    phase: "Phase 7: SOC Operations & SIEM",
    prompt:
      "Which Windows telemetry source gives SOC analysts rich process creation command lines, hashes, parent processes, and DNS queries?",
    options: ["Sysmon", "Windows Calculator", "Disk Cleanup", "Paint"],
    correctIndex: 0,
    explanation:
      "Sysmon logs detailed host events such as process creation with full command lines and parent PIDs, far beyond default logs.",
  },
  {
    id: "cc2-q13",
    phase: "Phase 7: SOC Operations & SIEM",
    prompt:
      "How does the MITRE ATT&CK matrix help a SOC engineering team practically?",
    options: [
      "It maps real attacker behaviors so teams measure detection coverage and spot blind spots",
      "It automatically patches Linux servers overnight",
      "It replaces incident response communication plans",
      "It hides alerts from Tier 1 analysts",
    ],
    correctIndex: 0,
    explanation:
      "ATT&CK gives defenders a common language for tactics and techniques, highlighting which stages lack reliable monitoring.",
  },
  {
    id: "cc2-q14",
    phase: "Phase 7: SOC Operations & SIEM",
    prompt:
      "What is the biggest advantage of authoring detection logic in Sigma format?",
    options: [
      "Rules stay vendor-neutral and convert into Splunk SPL, Elastic KQL, and other SIEM queries",
      "Sigma encrypts hard drives automatically",
      "Sigma eliminates the need for any testing",
      "Sigma replaces YARA completely for binary scanning",
    ],
    correctIndex: 0,
    explanation:
      "Sigma is a shared YAML detection format for log events, preventing vendor lock-in while making peer review simple.",
  },
  {
    id: "cc2-q15",
    phase: "Phase 7: SOC Operations & SIEM",
    prompt:
      "Which pairing uses YARA vs SOAR correctly inside a modern SOC?",
    options: [
      "YARA matches suspicious file patterns; SOAR automates repeatable triage and enrichment steps",
      "YARA assigns IP addresses; SOAR replaces Ethernet cables",
      "SOAR writes raw C drivers; YARA creates TLS certificates",
      "Both tools are used exclusively for Wi-Fi channel planning",
    ],
    correctIndex: 0,
    explanation:
      "YARA identifies malware traits in files or memory, while SOAR orchestrates ticket creation, lookups, and approved containment steps.",
  },
  {
    id: "cc2-q16",
    phase: "Phase 8: Incident Response & DFIR",
    prompt:
      "In the NIST SP 800-61 incident response lifecycle, what follows Detection and Analysis?",
    options: [
      "Containment, Eradication, and Recovery",
      "Deleting all backups immediately",
      "Turning off endpoint logging permanently",
      "Skipping directly to marketing announcements",
    ],
    correctIndex: 0,
    explanation:
      "After verifying an incident, responders stop the spread (containment), remove attacker access (eradication), and restore cleanly (recovery).",
  },
  {
    id: "cc2-q17",
    phase: "Phase 8: Incident Response & DFIR",
    prompt:
      "Why do Windows forensic analysts inspect NTFS `$MFT` and `$UsnJrnl` together?",
    options: [
      "They reconstruct file metadata, creation times, renames, and recent disk changes",
      "They store active browser cookies exclusively",
      "They control GPU display resolution",
      "They disable Windows Defender signatures",
    ],
    correctIndex: 0,
    explanation:
      "The Master File Table ($MFT) tracks file records while the USN Journal records sequential filesystem changes, revealing staging and deletion activity.",
  },
  {
    id: "cc2-q18",
    phase: "Phase 8: Incident Response & DFIR",
    prompt:
      "Which Windows artifact specifically tracks historical application CPU, disk, and network bytes sent per process?",
    options: ["SRUM", "hosts file", "Recycle Bin icon cache", "desktop.ini"],
    correctIndex: 0,
    explanation:
      "The System Resource Usage Monitor (SRUM) records per-app network and resource usage, making it valuable for estimating data exfiltration.",
  },
  {
    id: "cc2-q19",
    phase: "Phase 8: Incident Response & DFIR",
    prompt:
      "Why is capturing a RAM image for Volatility analysis critical before rebooting a compromised host?",
    options: [
      "Volatile evidence like fileless malware, active sockets, and injected threads disappears on reboot",
      "Rebooting compresses the hard drive permanently",
      "Disk images contain more active process memory than RAM",
      "Volatility only reads PDF manuals",
    ],
    correctIndex: 0,
    explanation:
      "Memory-only payloads and live network states vanish the instant power is lost, so collecting RAM first preserves high-value evidence.",
  },
  {
    id: "cc2-q20",
    phase: "Phase 8: Incident Response & DFIR",
    prompt:
      "What makes KAPE, Velociraptor, and Hayabusa popular for enterprise live triage?",
    options: [
      "They quickly collect targeted artifacts across hosts and turn Windows logs into Sigma-tagged timelines",
      "They replace corporate email servers",
      "They disable NTFS journaling to save storage",
      "They only work on disconnected home printers",
    ],
    correctIndex: 0,
    explanation:
      "Instead of copying multi-terabyte disks during an urgent incident, targeted triage pulls key forensic artifacts rapidly at scale.",
  },
];

// ---------------------------------------------------------------------------
// Class 3 Final Exam: Penetration Tester, Red Team & Cloud Engineer (20 Qs)
// ---------------------------------------------------------------------------

export const CYBER_CLASS_3_EXAM_BANK: ExamQuestion[] = [
  {
    id: "cc3-q01",
    phase: "Phase 9: Network & Enterprise Pentesting",
    prompt:
      "Why do penetration testers define emergency stop contacts and out-of-scope IP lists in the Rules of Engagement?",
    options: [
      "To protect fragile production systems and halt testing quickly if an issue arises",
      "To slow down authorized reporting",
      "To avoid writing an executive summary",
      "To bypass asset ownership entirely",
    ],
    correctIndex: 0,
    explanation:
      "Clear RoE boundaries and escalation contacts ensure assessments deliver value safely without surprising operations teams.",
  },
  {
    id: "cc3-q02",
    phase: "Phase 9: Network & Enterprise Pentesting",
    prompt:
      "Why must testers manually validate vulnerability scanner alerts instead of copying raw scanner PDFs straight into final reports?",
    options: [
      "Scanners produce false positives and cannot always prove business impact or exploitability",
      "Manual checks turn off encryption on the client LAN",
      "Scanner PDFs never include IP addresses",
      "Validators only check font spacing",
    ],
    correctIndex: 0,
    explanation:
      "Manual validation removes noise, confirms real exposure safely, and gives engineers trustworthy remediation steps.",
  },
  {
    id: "cc3-q03",
    phase: "Phase 9: Network & Enterprise Pentesting",
    prompt:
      "A Linux host grants a standard user `NOPASSWD` sudo rights to run an interpreter or editor without restrictions. What risk does that create?",
    options: [
      "Immediate local privilege escalation to root",
      "Slower DNS lookups on eth0",
      "Expired TLS certificates on the web browser",
      "Loss of NTP clock sync only",
    ],
    correctIndex: 0,
    explanation:
      "Unrestricted sudo access to tools capable of spawning shells lets a low-privileged user run commands as root.",
  },
  {
    id: "cc3-q04",
    phase: "Phase 9: Network & Enterprise Pentesting",
    prompt:
      "During an authorized internal test, what does multi-hop pivoting verify for the client?",
    options: [
      "Whether internal network segmentation stops a compromised workstation from reaching restricted zones",
      "Whether office Wi-Fi reaches the parking lot",
      "Whether employees use strong desktop wallpapers",
      "Whether backup tapes are labeled neatly",
    ],
    correctIndex: 0,
    explanation:
      "Authorized pivoting checks real lateral blast radius across segmented VLANs and firewalls.",
  },
  {
    id: "cc3-q05",
    phase: "Phase 9: Network & Enterprise Pentesting",
    prompt:
      "What lasting defensive advice should accompany offline password cracking findings?",
    options: [
      "Long unique passphrases, MFA, and account hygiene rather than tiny complexity tweaks",
      "Changing passwords every 24 hours to 6 characters",
      "Reusing one shared admin password cleanly",
      "Disabling password hashing on domain controllers",
    ],
    correctIndex: 0,
    explanation:
      "Length, uniqueness, and phishing-resistant MFA resist offline cracking far better than short complex strings.",
  },
  {
    id: "cc3-q06",
    phase: "Phase 10: Active Directory & Identity Attacks",
    prompt:
      "What makes BloodHound uniquely valuable during an Active Directory security review?",
    options: [
      "It graphs indirect user, group, ACL, and delegation paths leading to privileged roles",
      "It patches Windows servers automatically",
      "It replaces DNS inside the forest",
      "It creates guest Wi-Fi portals",
    ],
    correctIndex: 0,
    explanation:
      "Graph analysis reveals multi-step permission chains that manual flat spreadsheets almost always miss.",
  },
  {
    id: "cc3-q07",
    phase: "Phase 10: Active Directory & Identity Attacks",
    prompt:
      "Which Active Directory configuration most effectively eliminates Kerberoasting risk on service accounts?",
    options: [
      "Using Group Managed Service Accounts (gMSA) with long automatically rotated secrets",
      "Setting short memorable passwords on SPN accounts",
      "Granting every service account Domain Admin",
      "Turning off Kerberos completely",
    ],
    correctIndex: 0,
    explanation:
      "gMSAs use long, random, auto-rotated passwords, making offline TGS ticket cracking impractical.",
  },
  {
    id: "cc3-q08",
    phase: "Phase 10: Active Directory & Identity Attacks",
    prompt:
      "Why do defenders enforce SMB signing and Extended Protection for Authentication (EPA)?",
    options: [
      "To block NTLM relay attacks that forward captured authentication to another service",
      "To speed up wireless roaming in hallways",
      "To disable Active Directory replication",
      "To let guest laptops join the domain automatically",
    ],
    correctIndex: 0,
    explanation:
      "Signing and channel binding stop an attacker from replaying another host's NTLM handshake to a different target server.",
  },
  {
    id: "cc3-q09",
    phase: "Phase 10: Active Directory & Identity Attacks",
    prompt:
      "Why is `GenericAll` or `WriteDacl` on a privileged group dangerous inside Active Directory?",
    options: [
      "It allows the holder to modify memberships or permissions and gain higher privileges indirectly",
      "It changes only the screen background image",
      "It blocks password expiration notices",
      "It compresses LDAP traffic over UDP",
    ],
    correctIndex: 0,
    explanation:
      "Overly broad DACL/ACE rights turn ordinary accounts into hidden privilege escalation paths.",
  },
  {
    id: "cc3-q10",
    phase: "Phase 10: Active Directory & Identity Attacks",
    prompt:
      "What should security teams audit first on Active Directory Certificate Services (ADCS) templates?",
    options: [
      "Low-privileged enrollment paired with caller-supplied subject names and client auth EKUs",
      "Whether certificate paper margins match A4",
      "The color of the CA server rack",
      "Disabling clock synchronization on DCs",
    ],
    correctIndex: 0,
    explanation:
      "Permissive ADCS templates allowing arbitrary SANs let low-privileged users request certificates impersonating domain administrators.",
  },
  {
    id: "cc3-q11",
    phase: "Phase 11: Red Teaming, Evasion & C2",
    prompt:
      "How does HTML smuggling slip a payload past traditional email attachment scanners?",
    options: [
      "Client-side JavaScript inside an HTML page builds the file locally inside the browser",
      "It sends paper letters by postal mail",
      "It switches Ethernet cables from Cat6 to fiber",
      "It upgrades the sender's DNSSEC record",
    ],
    correctIndex: 0,
    explanation:
      "Because no binary crosses the gateway directly, inspection rules and endpoint Mark-of-the-Web checks are vital defenses.",
  },
  {
    id: "cc3-q12",
    phase: "Phase 11: Red Teaming, Evasion & C2",
    prompt:
      "Why do EDR sensors closely watch cross-process memory allocation combined with remote thread creation?",
    options: [
      "Those API sequences match common process injection and process hollowing behavior",
      "They indicate normal printer queue checks",
      "They confirm healthy NTP updates",
      "They only happen inside BIOS menus",
    ],
    correctIndex: 0,
    explanation:
      "Injected code borrows a trusted running process to blend in, so behavioral EDR monitors abnormal cross-process handle patterns.",
  },
  {
    id: "cc3-q13",
    phase: "Phase 11: Red Teaming, Evasion & C2",
    prompt:
      "What is the core defensive purpose of Windows Defender Application Control (WDAC) or AppLocker?",
    options: [
      "Enforcing explicit allow-lists so only trusted signed apps and scripts can execute",
      "Replacing physical locks on server racks",
      "Automatically encrypting external USB drives only",
      "Turning off endpoint audit logs",
    ],
    correctIndex: 0,
    explanation:
      "Allow-listing stops unknown payloads from running even if a user accidentally opens a malicious file.",
  },
  {
    id: "cc3-q14",
    phase: "Phase 11: Red Teaming, Evasion & C2",
    prompt:
      "What defines professional hygiene at the end of a scoped Sliver C2 purple-team emulation?",
    options: [
      "Logging every timestamp, removing all test artifacts cleanly, and confirming system health",
      "Leaving active beacons running indefinitely",
      "Skipping debrief sessions with blue-team analysts",
      "Deleting normal production logs to hide test traces",
    ],
    correctIndex: 0,
    explanation:
      "Complete cleanup and shared timelines ensure the exercise improves real detection without leaving residual risk behind.",
  },
  {
    id: "cc3-q15",
    phase: "Phase 11: Red Teaming, Evasion & C2",
    prompt:
      "Why do mature teams run purple-team exercises rather than isolated red-team stunts?",
    options: [
      "Red and blue engineers collaborate directly to measure and close real detection gaps fast",
      "Purple teams skip Rules of Engagement",
      "Purple teams disable SIEM rules during testing",
      "They replace software patching completely",
    ],
    correctIndex: 0,
    explanation:
      "Direct feedback loops turn each simulated technique into verified alerts, playbook updates, and stronger controls.",
  },
  {
    id: "cc3-q16",
    phase: "Phase 12: Cloud, Kubernetes & DevSecOps",
    prompt:
      "What is a common cloud privilege risk when an overly broad IAM role runs on a public virtual machine?",
    options: [
      "An SSRF or compromise can steal short-lived metadata tokens with wide account permissions",
      "The VM automatically loses its IP address",
      "Cloud DNS switches to IPv4 only",
      "Static websites stop serving images",
    ],
    correctIndex: 0,
    explanation:
      "Enforcing IMDSv2-style session tokens and strict least-privilege workload roles sharply contains blast radius.",
  },
  {
    id: "cc3-q17",
    phase: "Phase 12: Cloud, Kubernetes & DevSecOps",
    prompt:
      "How does Google Cloud Security Command Center (SCC) strengthen cloud defense?",
    options: [
      "By centralizing misconfiguration findings, posture drift, and threat detections across projects",
      "By replacing HTTPS across all domains",
      "By disabling organization policy guardrails",
      "By storing admin passwords inside Git repos",
    ],
    correctIndex: 0,
    explanation:
      "Central visibility flags exposed buckets, wide firewall rules, and anomalous identities before attackers exploit them.",
  },
  {
    id: "cc3-q18",
    phase: "Phase 12: Cloud, Kubernetes & DevSecOps",
    prompt:
      "Which Kubernetes misconfiguration most severely increases container escape risk?",
    options: [
      "Running pods as privileged with host filesystem mounts and root UID",
      "Setting CPU memory limits on containers",
      "Using minimal distroless base images",
      "Applying strict namespace NetworkPolicies",
    ],
    correctIndex: 0,
    explanation:
      "Privileged pods mounting host paths erase Linux namespace isolation, exposing the underlying cluster node.",
  },
  {
    id: "cc3-q19",
    phase: "Phase 12: Cloud, Kubernetes & DevSecOps",
    prompt:
      "What is the main value of generating SBOMs and signing CI/CD build artifacts?",
    options: [
      "Rapidly spotting vulnerable dependencies and proving artifacts came from trusted pipelines",
      "Removing the need for code reviews",
      "Disabling branch protection rules",
      "Increasing Docker image size intentionally",
    ],
    correctIndex: 0,
    explanation:
      "Software Bills of Materials and signed provenance defend against tampered build steps and upstream dependency risks.",
  },
  {
    id: "cc3-q20",
    phase: "Phase 12: Cloud, Kubernetes & DevSecOps",
    prompt:
      "Why should Terraform and IaC templates be scanned inside pull requests before merging?",
    options: [
      "Catching public buckets, wide CIDRs, and weak IAM early avoids deploying exposures to production",
      "It speeds up DNS propagation globally",
      "It lets developers commit secrets directly",
      "It eliminates the need for cloud audit logs",
    ],
    correctIndex: 0,
    explanation:
      "Shifting security checks left catches infrastructure mistakes while fixes take seconds in a pull request.",
  },
];

// ---------------------------------------------------------------------------
// Class 4 Final Exam: Principal Security Researcher & Architect (20 Qs)
// ---------------------------------------------------------------------------

export const CYBER_CLASS_4_EXAM_BANK: ExamQuestion[] = [
  {
    id: "cc4-q01",
    phase: "Phase 13: Binary Exploitation & Reverse Engineering",
    prompt:
      "On x86-64 architectures, which register tracks the top of the current function call stack?",
    options: ["RSP", "RIP", "RAX", "RDX"],
    correctIndex: 0,
    explanation:
      "RSP is the 64-bit Stack Pointer. RIP holds the next instruction address, and RAX typically stores return values.",
  },
  {
    id: "cc4-q02",
    phase: "Phase 13: Binary Exploitation & Reverse Engineering",
    prompt:
      "Which engineering choice eliminates entire classes of classic stack and heap buffer overflow bugs at the source level?",
    options: [
      "Memory-safe languages such as Rust, Go, or managed runtimes plus strict bounds checks",
      "Hiding compiler version numbers",
      "Turning off stack canaries",
      "Running legacy binaries as root",
    ],
    correctIndex: 0,
    explanation:
      "Automatic bounds checking and ownership models stop out-of-bounds writes before they corrupt adjacent control data.",
  },
  {
    id: "cc4-q03",
    phase: "Phase 13: Binary Exploitation & Reverse Engineering",
    prompt:
      "How do DEP (NX), ASLR, and CFI work together as layered binary defenses?",
    options: [
      "DEP blocks executing data pages, ASLR randomizes addresses, and CFI restricts valid control-flow targets",
      "They compress executable icons on desktop shortcuts",
      "They replace TLS certificates on web servers",
      "They allow user strings to be passed directly to printf",
    ],
    correctIndex: 0,
    explanation:
      "Each mitigation blocks a distinct exploitation shortcut, making reliable memory corruption far more difficult.",
  },
  {
    id: "cc4-q04",
    phase: "Phase 13: Binary Exploitation & Reverse Engineering",
    prompt:
      "What is the safest environment setup before dynamically unpacking an unknown suspicious binary?",
    options: [
      "An isolated, snapshotted offline lab VM with zero shared folders to your host",
      "Your personal laptop signed into corporate SSO",
      "A production database server with live backups",
      "A public shared cloud bucket",
    ],
    correctIndex: 0,
    explanation:
      "Strict isolation prevents malware from reaching real networks, credentials, or host files during analysis.",
  },
  {
    id: "cc4-q05",
    phase: "Phase 13: Binary Exploitation & Reverse Engineering",
    prompt:
      "Why do analysts perform static triage (hashes, strings, PE sections, imports) before launching a debugger?",
    options: [
      "To spot packing, clues, and key functions quickly before spending hours stepping instructions",
      "To run the file silently on every employee PC",
      "To verify screen brightness settings",
      "To avoid saving analysis notes",
    ],
    correctIndex: 0,
    explanation:
      "Fast static inspection guides where to set breakpoints and highlights obvious packing or anti-analysis checks.",
  },
  {
    id: "cc4-q06",
    phase: "Phase 14: Hardware, Mobile & IoT/OT Security",
    prompt:
      "What distinguishes CPU side-channel flaws like Spectre from classic software buffer overflows?",
    options: [
      "They leak secrets through microarchitectural timing and speculative cache traces below the OS",
      "They happen only inside SQL databases",
      "They require weak Wi-Fi passwords",
      "They only affect printed documents",
    ],
    correctIndex: 0,
    explanation:
      "Speculative execution side channels leave measurable timing footprints in shared caches even when software checks appear right.",
  },
  {
    id: "cc4-q07",
    phase: "Phase 14: Hardware, Mobile & IoT/OT Security",
    prompt:
      "What security guarantee does a hardware Trusted Execution Environment (TEE) or TPM root of trust provide?",
    options: [
      "Measured boot and isolated key protection even when the main OS comes under attack",
      "Faster HDMI video cables",
      "Automatic replacement of user MFA",
      "Disabling firmware signature checks",
    ],
    correctIndex: 0,
    explanation:
      "Hardware roots of trust anchor firmware verification and store sensitive keys inside tamper-resistant boundaries.",
  },
  {
    id: "cc4-q08",
    phase: "Phase 14: Hardware, Mobile & IoT/OT Security",
    prompt:
      "Where should sensitive authentication tokens be stored on Android and iOS mobile apps?",
    options: [
      "Android Keystore / EncryptedSharedPreferences and iOS Keychain",
      "Plain-text log files inside public storage",
      "Hard-coded constants inside app source code",
      "Public HTTP query parameters",
    ],
    correctIndex: 0,
    explanation:
      "Platform keystores protect secrets with OS and hardware-backed encryption rather than exposing raw files.",
  },
  {
    id: "cc4-q09",
    phase: "Phase 14: Hardware, Mobile & IoT/OT Security",
    prompt:
      "Why must security assessments of ICS/OT industrial environments prioritize passive monitoring over aggressive active scanning?",
    options: [
      "Legacy safety-critical controllers can crash or disrupt physical operations when hit with unexpected packets",
      "OT networks have unlimited internet bandwidth",
      "Active scanning consumes too much monitor contrast",
      "OT devices do not use network cables",
    ],
    correctIndex: 0,
    explanation:
      "In factories, grids, and hospitals, availability and physical safety come first; passive sensors keep visibility risk-free.",
  },
  {
    id: "cc4-q10",
    phase: "Phase 14: Hardware, Mobile & IoT/OT Security",
    prompt:
      "Which control best protects connected IoT devices from malicious firmware updates?",
    options: [
      "Cryptographically signed firmware verified by the bootloader with rollback protection",
      "Serving updates over anonymous HTTP",
      "Leaving JTAG/UART debug ports open permanently",
      "Sharing one static admin PIN across every unit",
    ],
    correctIndex: 0,
    explanation:
      "Signed updates ensure devices run only authentic vendor software and cannot be downgraded to known-vulnerable builds.",
  },
  {
    id: "cc4-q11",
    phase: "Phase 15: AI, LLM & Formal Security",
    prompt:
      "What is the core principle behind capability-based agent defenses such as CaMeL against prompt injection?",
    options: [
      "Separating trusted control flow from untrusted data and restricting tool actions with explicit capabilities",
      "Asking the model politely to ignore hackers in one line",
      "Giving autonomous agents full admin SSH keys by default",
      "Disabling all audit logs on agent runs",
    ],
    correctIndex: 0,
    explanation:
      "Enforcing policy outside the language model ensures untrusted text read from emails or pages cannot hijack privileged tool calls.",
  },
  {
    id: "cc4-q12",
    phase: "Phase 15: AI, LLM & Formal Security",
    prompt:
      "When deploying Model Context Protocol (MCP) servers for AI workflows, which control lowers confused-deputy risk most?",
    options: [
      "Least-privilege tool scopes, strict allow-lists, and human confirmation for sensitive side effects",
      "Passing broad root credentials to every connected server",
      "Trusting remote tool descriptions blindly without review",
      "Allowing unrestricted outbound requests from all tools",
    ],
    correctIndex: 0,
    explanation:
      "Narrow permissions and clear approval gates prevent a compromised or misled tool call from modifying or exfiltrating unrelated data.",
  },
  {
    id: "cc4-q13",
    phase: "Phase 15: AI, LLM & Formal Security",
    prompt:
      "How does training data poisoning threaten a deployed machine learning system?",
    options: [
      "Tampered samples quietly bias model decisions or embed hidden trigger behaviors",
      "It slows down office Wi-Fi switches",
      "It expires TLS certificates overnight",
      "It deletes local browser bookmarks",
    ],
    correctIndex: 0,
    explanation:
      "Dataset provenance checks, anomaly review, and isolated evaluation sets guard against corrupted training inputs.",
  },
  {
    id: "cc4-q14",
    phase: "Phase 15: AI, LLM & Formal Security",
    prompt:
      "Why do security researchers combine coverage-guided fuzzing with symbolic execution?",
    options: [
      "Fuzzers rapidly explore inputs while symbolic solvers navigate deep branch checks automatically",
      "They replace database backups completely",
      "They design corporate logos automatically",
      "They lower TLS cipher strength",
    ],
    correctIndex: 0,
    explanation:
      "Hybrid testing uncovers subtle parser and edge-case bugs that ordinary manual code reading misses.",
  },
  {
    id: "cc4-q15",
    phase: "Phase 15: AI, LLM & Formal Security",
    prompt:
      "When is formal verification worth the higher engineering effort?",
    options: [
      "For small, critical components like crypto libraries, bootloaders, or safety kernels where bugs are catastrophic",
      "For rapidly changing marketing banner colors",
      "To skip all network segmentation",
      "As a substitute for user awareness training",
    ],
    correctIndex: 0,
    explanation:
      "Mathematical proofs provide strong assurance for high-stakes foundations where testing alone cannot cover every state.",
  },
  {
    id: "cc4-q16",
    phase: "Phase 16: Enterprise Architecture, GRC & Master Capstone",
    prompt:
      "What sets a principal security architect apart when applying the 8 CISSP domains?",
    options: [
      "Linking technical controls cleanly to business risk, resilience, budget, and usability",
      "Buying every new tool regardless of integration cost",
      "Blocking all product launches permanently",
      "Keeping risk findings secret from executives",
    ],
    correctIndex: 0,
    explanation:
      "Effective architecture aligns defense-in-depth decisions directly with real organizational goals and constraints.",
  },
  {
    id: "cc4-q17",
    phase: "Phase 16: Enterprise Architecture, GRC & Master Capstone",
    prompt:
      "How does SASE modernize distributed enterprise networking compared to legacy hub-and-spoke VPNs?",
    options: [
      "It moves Zero Trust identity and security enforcement closer to remote users and cloud edges",
      "It funnels all global cloud traffic through one aging branch router",
      "It eliminates encryption between branch offices",
      "It removes identity verification completely",
    ],
    correctIndex: 0,
    explanation:
      "Combining SD-WAN routing with cloud-delivered security controls improves both speed and consistent policy enforcement.",
  },
  {
    id: "cc4-q18",
    phase: "Phase 16: Enterprise Architecture, GRC & Master Capstone",
    prompt:
      "Which combination best operationalizes ISO 27001, NIST CSF, GDPR, and AI governance without crushing engineering speed?",
    options: [
      "Automated evidence pipelines mapped directly to engineering controls and clear risk registers",
      "Static annual spreadsheets disconnected from production",
      "Ignoring third-party vendor assessments",
      "Writing policies no engineer can read",
    ],
    correctIndex: 0,
    explanation:
      "Continuous automated evidence keeps audits honest, reduces manual toil, and flags control drift early.",
  },
  {
    id: "cc4-q19",
    phase: "Phase 16: Enterprise Architecture, GRC & Master Capstone",
    prompt:
      "What matters most in an executive briefing after a full-scope purple-team capstone exercise?",
    options: [
      "Connecting prioritized fixes, detection speed, and verified retest results to real risk reduction",
      "Listing raw hex dumps with zero explanation",
      "Blaming one junior engineer publicly",
      "Omitting remediation timelines",
    ],
    correctIndex: 0,
    explanation:
      "Leaders fund concrete outcomes; plain-English impact paired with measured improvement drives lasting security budgets.",
  },
  {
    id: "cc4-q20",
    phase: "Phase 16: Enterprise Architecture, GRC & Master Capstone",
    prompt:
      "Why do mature enterprises perform structured vendor and supply chain risk reviews before onboarding SaaS tools?",
    options: [
      "A single breached supplier or excessive OAuth integration can compromise customer data directly",
      "To increase contract length artificially",
      "To avoid enabling SSO and MFA",
      "To skip internal backup testing",
    ],
    correctIndex: 0,
    explanation:
      "Third-party risk management maps shared data boundaries, incident duties, and exit plans before granting access.",
  },
];

// ---------------------------------------------------------------------------
// Cybersecurity Course Final Exam (30 Questions spanning Classes 1-4)
// ---------------------------------------------------------------------------

export const CYBER_COURSE_FINAL_EXAM_BANK: ExamQuestion[] = [
  // Class 1 (8)
  {
    id: "ccf-q01",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "An attacker encrypts company backups and demands payment to restore access. Which CIA principle is hit hardest first?",
    options: ["Availability", "Authentication", "Non-repudiation", "Formatting"],
    correctIndex: 0,
    explanation:
      "Ransomware directly disrupts availability by preventing legitimate staff and systems from accessing needed data.",
  },
  {
    id: "ccf-q02",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "Which habit ensures an ethical security test never crosses into unauthorized intrusion?",
    options: [
      "Signed written permission and clear Rules of Engagement defining exact scope",
      "Scanning quietly only during lunch breaks",
      "Using VPN servers in another country",
      "Skipping reporting when no flag is found",
    ],
    correctIndex: 0,
    explanation:
      "Explicit written authorization and scope boundaries are the legal and ethical foundation of all security testing.",
  },
  {
    id: "ccf-q03",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "On Linux, which principle should guide sudo permissions granted to a log-reading service account?",
    options: [
      "Least privilege: only the exact read commands needed",
      "Full NOPASSWD ALL access",
      "Running the script as UID 0 via world-writable cron",
      "Setting chmod 777 on /etc/sudoers",
    ],
    correctIndex: 0,
    explanation:
      "Granting only minimal required access keeps a compromised script from escalating into total host takeover.",
  },
  {
    id: "ccf-q04",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "Which two tools pair best when capturing raw packets on a headless Linux server and analyzing them later visually?",
    options: [
      "tcpdump for capture and Wireshark for deep inspection",
      "Notepad for capture and Paint for inspection",
      "ping for capture and DNS for inspection",
      "Cron for capture and Telnet for inspection",
    ],
    correctIndex: 0,
    explanation:
      "Lightweight tcpdump records scoped PCAP files reliably; Wireshark decodes protocols and streams interactively.",
  },
  {
    id: "ccf-q05",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "Which network security component writes rich protocol metadata logs (conn, dns, http) ideal for threat hunting?",
    options: ["Zeek", "ARP", "NTP", "SMTP"],
    correctIndex: 0,
    explanation:
      "Zeek summarizes traffic into structured logs so analysts can hunt patterns across days without parsing raw PCAPs.",
  },
  {
    id: "ccf-q06",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "Why do modern sites prefer Argon2id over plain SHA-256 for storing user passwords?",
    options: [
      "Argon2id is salted and memory-hard, making fast GPU guessing dramatically harder",
      "SHA-256 cannot accept letters",
      "Argon2id stores passwords in reversible plain text",
      "SHA-256 requires a paid TLS certificate",
    ],
    correctIndex: 0,
    explanation:
      "Fast general hashes like SHA-256 allow billions of guesses per second on GPUs; Argon2id intentionally raises memory and time cost.",
  },
  {
    id: "ccf-q07",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "What protects WebAuthn users from giving away their login on a convincing lookalike phishing website?",
    options: [
      "Origin-bound public-key signing verified by the browser",
      "Longer SMS expiration timeouts",
      "Typing passwords twice on login",
      "Reusing corporate VPN tokens",
    ],
    correctIndex: 0,
    explanation:
      "WebAuthn checks the real domain origin cryptographically before answering a challenge, defeating fake login pages.",
  },
  {
    id: "ccf-q08",
    phase: "Class 1: Security Foundations & Defense",
    prompt:
      "Which post-quantum standard protects key establishment against future quantum decryption attacks?",
    options: ["NIST ML-KEM", "MD5", "DES", "RC4"],
    correctIndex: 0,
    explanation:
      "ML-KEM replaces vulnerable classical key agreement with lattice-based math designed to resist quantum algorithms.",
  },

  // Class 2 (8)
  {
    id: "ccf-q09",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "Which HTTP header defense limits where scripts may load from to reduce XSS blast radius?",
    options: ["Content-Security-Policy (CSP)", "X-Powered-By", "Server", "Accept-Language"],
    correctIndex: 0,
    explanation:
      "A strict CSP restricts allowed script origins and blocks unsafe inline execution as defense in depth.",
  },
  {
    id: "ccf-q10",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "What prevents SQL and NoSQL injection vulnerabilities reliably at their root?",
    options: [
      "Parameterized queries / safe typed query builders with strict allow-lists",
      "Hiding error messages only",
      "Checking input length strictly in browser JavaScript",
      "Changing the database port number",
    ],
    correctIndex: 0,
    explanation:
      "Separating query structure from data ensures untrusted strings are never interpreted as database commands.",
  },
  {
    id: "ccf-q11",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "How do applications defend against Cross-Site Request Forgery (CSRF) alongside SameSite cookies?",
    options: [
      "Unpredictable per-session anti-CSRF tokens validated on the server",
      "Switching every form to HTTP GET",
      "Turning off TLS on POST endpoints",
      "Allowing wildcard CORS with credentials",
    ],
    correctIndex: 0,
    explanation:
      "Requiring a secret token that third-party origins cannot read ensures state-changing requests truly came from the app.",
  },
  {
    id: "ccf-q12",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "Which database practice permanently closes classic TOCTOU coupon and wallet race conditions?",
    options: [
      "Atomic transactions with row locking or unique idempotency constraints",
      "Adding a small delay inside front-end JavaScript",
      "Sending promotional emails after midnight",
      "Caching balances in localStorage",
    ],
    correctIndex: 0,
    explanation:
      "Server-side atomic operations ensure concurrent requests serialize cleanly instead of double-spending balances.",
  },
  {
    id: "ccf-q13",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "Why do SOC engineers pair Splunk SPL / Elastic KQL searches with Sysmon telemetry?",
    options: [
      "To spot suspicious process chains, script executions, and outbound beacons quickly across hosts",
      "To replace physical access badges",
      "To compress JPEG attachments",
      "To turn off Windows firewall profiles",
    ],
    correctIndex: 0,
    explanation:
      "High-signal endpoint events make SIEM correlations crisp and actionable rather than drowning analysts in noise.",
  },
  {
    id: "ccf-q14",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "Why is Sigma widely adopted across detection engineering teams?",
    options: [
      "One portable rule definition converts cleanly across multiple SIEM platforms",
      "It automatically buys cyber insurance",
      "It hides alerts from incident managers",
      "It encrypts RAM images on Linux",
    ],
    correctIndex: 0,
    explanation:
      "Shared YAML Sigma rules speed up collaboration, testing, and migration between SIEM vendors.",
  },
  {
    id: "ccf-q15",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "During incident response, why collect volatile memory images before powering off a suspect server?",
    options: [
      "Live injected code, sockets, and encryption keys in RAM vanish permanently on reboot",
      "Disks erase themselves when a server stays powered on",
      "RAM images are easier to email than text logs",
      "Powering off automatically removes attackers from every cloud account",
    ],
    correctIndex: 0,
    explanation:
      "Order of volatility demands capturing fleeting RAM evidence first before altering system state.",
  },
  {
    id: "ccf-q16",
    phase: "Class 2: Web, Bug Bounty, SOC & DFIR",
    prompt:
      "Which tool trio speeds up targeted disk/artifact collection, fleet hunting, and Sigma-tagged Windows event timelines?",
    options: [
      "KAPE, Velociraptor, and Hayabusa",
      "Word, Excel, and PowerPoint",
      "Telnet, FTP, and SNMPv1",
      "DHCP, NTP, and BGP",
    ],
    correctIndex: 0,
    explanation:
      "These focused DFIR utilities turn urgent multi-host investigations into fast, structured, evidence-backed timelines.",
  },

  // Class 3 (7)
  {
    id: "ccf-q17",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "In Active Directory assessments, which tool maps complex group, ACL, and delegation paths visually?",
    options: ["BloodHound", "Traceroute", "WireGuard", "Terraform"],
    correctIndex: 0,
    explanation:
      "BloodHound exposes indirect multi-hop paths from standard accounts to high-value directory targets.",
  },
  {
    id: "ccf-q18",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "Which combination best shuts down Kerberoasting and NTLM relay risks together?",
    options: [
      "gMSA service accounts with strong secrets plus SMB signing and EPA",
      "Short predictable service passwords and SMBv1",
      "Granting Domain Admin to every app pool",
      "Turning off Windows Defender across DCs",
    ],
    correctIndex: 0,
    explanation:
      "Auto-rotated gMSA keys defeat offline cracking while signing and EPA prevent relay forwarding.",
  },
  {
    id: "ccf-q19",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "What does enforcing AppLocker or WDAC allow-listing stop reliably on employee laptops?",
    options: [
      "Unauthorized untrusted binaries and scripts from executing",
      "All power outages during storms",
      "Legitimate OS updates signed by the vendor",
      "Slow Wi-Fi speeds inside concrete rooms",
    ],
    correctIndex: 0,
    explanation:
      "Explicit allow-lists prevent unknown malware from running even when initial access reaches the endpoint.",
  },
  {
    id: "ccf-q20",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "Why do cloud engineers prioritize IAM least privilege and IMDS session protections together?",
    options: [
      "To limit what a compromised workload or SSRF bug can reach across cloud APIs",
      "To make S3 buckets publicly browsable by default",
      "To remove audit logging fees completely",
      "To disable multi-factor authentication for admins",
    ],
    correctIndex: 0,
    explanation:
      "Restricting workload permissions and metadata access contains single-server compromises inside cloud accounts.",
  },
  {
    id: "ccf-q21",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "Which Kubernetes practice best prevents one compromised pod from taking over the host node?",
    options: [
      "Disabling privileged mode, blocking host mounts, running non-root, and enforcing RBAC",
      "Granting cluster-admin to every service account",
      "Mounting `/` from the host inside every container",
      "Exposing the Kubernetes API anonymously",
    ],
    correctIndex: 0,
    explanation:
      "Strong pod security defaults and narrow RBAC protect Linux namespace isolation boundaries.",
  },
  {
    id: "ccf-q22",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "How do signed build provenance and SBOMs protect modern software delivery?",
    options: [
      "They verify artifact integrity and speed up response to vulnerable upstream packages",
      "They replace source code backups",
      "They remove the need for HTTPS",
      "They expose CI secrets inside pull requests",
    ],
    correctIndex: 0,
    explanation:
      "Supply chain visibility confirms both what code shipped inside a build and that the pipeline stayed untampered.",
  },
  {
    id: "ccf-q23",
    phase: "Class 3: Pentesting, AD, Red Team & Cloud",
    prompt:
      "What separates a high-trust red/purple-team engagement from reckless hacking?",
    options: [
      "Strict scope, safety coordination, transparent logging, and complete cleanup afterward",
      "Zero communication with defensive staff",
      "Leaving persistence behind for next year",
      "Testing unrelated client suppliers unasked",
    ],
    correctIndex: 0,
    explanation:
      "Disciplined operations prove resilience safely and ensure organizations finish stronger with zero leftover exposure.",
  },

  // Class 4 (7)
  {
    id: "ccf-q24",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "Why do modern systems combine DEP, ASLR, CFI, and memory-safe languages together?",
    options: [
      "Layered defenses remove whole bug classes and raise exploitation costs sharply for legacy code",
      "To turn off compiler warnings permanently",
      "To let stack overflows execute cleanly",
      "To avoid updating operating systems",
    ],
    correctIndex: 0,
    explanation:
      "Memory safety prevents new vulnerabilities while runtime mitigations harden existing native code.",
  },
  {
    id: "ccf-q25",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "What makes Spectre-class microarchitectural bugs uniquely challenging for defenders?",
    options: [
      "They leak data via CPU speculative timing traces below traditional software checks",
      "They only trigger inside HTML anchor tags",
      "They can be fixed solely with longer Wi-Fi passwords",
      "They never affect shared cloud CPUs",
    ],
    correctIndex: 0,
    explanation:
      "Mitigating hardware side channels demands coordinated CPU microcode, OS isolation, and compiler changes.",
  },
  {
    id: "ccf-q26",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "In ICS/OT and IoT security, why do signed firmware updates and strict IT/OT segmentation both matter?",
    options: [
      "Signed updates stop tampered code while segmentation keeps office breaches away from safety-critical devices",
      "Segmentation slows down email spam filters",
      "Signed firmware removes the need for backups",
      "OT controllers never run software",
    ],
    correctIndex: 0,
    explanation:
      "Combining trusted software updates with isolated networks protects both physical safety and uptime.",
  },
  {
    id: "ccf-q27",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "Why is capability-based isolation (like CaMeL) far stronger than prompt wording alone against indirect prompt injection?",
    options: [
      "Enforced policies outside the model block untrusted data from triggering unauthorized tool calls",
      "Models always obey polite warnings reliably",
      "External web pages cannot contain hidden instructions",
      "Disabling encryption stops prompt injection",
    ],
    correctIndex: 0,
    explanation:
      "Hard security boundaries cannot be bypassed simply by persuasive text inside retrieved documents.",
  },
  {
    id: "ccf-q28",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "What must architects enforce around MCP servers used by autonomous AI agents?",
    options: [
      "Scoped least-privilege credentials, egress controls, logging, and confirmation on high-risk actions",
      "Shared admin API keys across all MCP tools",
      "Anonymous public access to internal MCP endpoints",
      "Zero logging to keep transcripts small",
    ],
    correctIndex: 0,
    explanation:
      "Treating AI tools like privileged microservices ensures one bad prompt or buggy server stays contained.",
  },
  {
    id: "ccf-q29",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "Which automated research pair discovers hard-to-reach parser and memory bugs continuously?",
    options: [
      "Coverage-guided fuzzing paired with symbolic execution",
      "Manual email forwarding paired with screenshots",
      "Randomly restarting DNS servers",
      "Changing CSS font sizes",
    ],
    correctIndex: 0,
    explanation:
      "Automated fuzzing and constraint solving exercise unexpected edge cases far faster than manual testing alone.",
  },
  {
    id: "ccf-q30",
    phase: "Class 4: Research, Hardware, AI & Architecture",
    prompt:
      "What defines world-class enterprise security leadership uniting CISSP architecture, SASE, and ISO/NIST/AI governance?",
    options: [
      "Turning clear risk insight and automated control evidence into resilient systems and executive trust",
      "Buying maximum tools without measuring outcomes",
      "Writing lengthy policies disconnected from engineering",
      "Skipping vendor risk reviews for fast sign-ups",
    ],
    correctIndex: 0,
    explanation:
      "Sustainable security balances measurable risk reduction, automated compliance evidence, and smooth business enablement.",
  },
];
