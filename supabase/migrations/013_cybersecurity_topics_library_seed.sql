-- OrionCampus Cybersecurity Topic Library Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Populates 24 plain-English Cybersecurity reference topics linked to the flagship course lessons.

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
      'cia-triad-defense-in-depth',
      'CIA Triad & Defense-in-Depth',
      'Confidentiality, Integrity, and Availability define what security protects, while defense-in-depth stacks multiple independent safeguards so one mistake never exposes everything.',
      $md$## Quick Answer

Every security control exists to protect at least one pillar of the **CIA Triad**: **Confidentiality** (only authorized people can read data), **Integrity** (data stays accurate and untampered), and **Availability** (systems stay reachable when needed). **Defense-in-Depth** layers controls across networks, hosts, apps, and logs so an attacker who bypasses one lock still faces several more.

> **Simple Analogy:** A bank does not rely on a single padlock on the front door. It pairs street cameras, ID checks, locked teller drawers, a steel vault, and silent alarms. If one layer fails, the others still protect the money.

## The CIA Triad in Plain English

| Pillar | What It Protects | Everyday Example |
| --- | --- | --- |
| Confidentiality | Secrets stay private | Encrypting laptops and HTTPS traffic |
| Integrity | Data cannot be silently altered | SHA-256 checksums, signed updates |
| Availability | Services keep running | Redundant servers, backups, DDoS filtering |

Alongside CIA, **AAA** adds accountability: **Authentication** (who are you?), **Authorization** (what may you touch?), and **Accounting** (what did you do and when?).

```text
Layer 1: Perimeter Firewall & WAF
Layer 2: Strong MFA & Least-Privilege IAM
Layer 3: Hardened OS Permissions & Patching
Layer 4: Parameterized Queries & Encryption at Rest
Layer 5: Immutable Audit Logs & Alerts
```

> **Interview Tip:** When asked how to secure a new app, never stop at one tool like a firewall. Walk through CIA + Defense-in-Depth from the network edge down to the database and audit logs.$md$,
      array['fundamentals', 'cia-triad', 'defense-in-depth'],
      446,
      'cyber-m01-cia-aaa-threat-modeling'
    ),

    (
      'threat-modeling-mitre-attack',
      'Threat Modeling & MITRE ATT&CK',
      'Threat modeling finds weak spots before attackers do, and MITRE ATT&CK maps real adversary tactics from initial access through impact so teams close detection gaps.',
      $md$## Quick Answer

**Threat Modeling** asks four simple questions during design: what are we building, what can go wrong, what will we do about it, and did we do a good enough job? **MITRE ATT&CK** is a shared catalog of real attacker behaviors grouped into **tactics** (their goal) and **techniques** (how they do it).

> **Simple Analogy:** Threat modeling is walking around a new house with a locksmith before moving in to spot weak windows. MITRE ATT&CK is a police handbook listing every break-in method burglars actually use so your alarms cover real tricks.

## STRIDE Categories at a Glance

| Letter | Threat | Plain-English Meaning |
| --- | --- | --- |
| S | Spoofing | Pretending to be someone else |
| T | Tampering | Modifying data in transit or on disk |
| R | Repudiation | Denying an action because logs are missing |
| I | Information Disclosure | Leaking secrets to unauthorized users |
| D | Denial of Service | Overwhelming or crashing availability |
| E | Elevation of Privilege | Gaining admin rights you should not have |

```text
Attack Path Example Mapped to ATT&CK:
Initial Access (T1566 Phishing)
  -> Execution (T1059.001 PowerShell)
  -> Persistence (T1547 Registry Run Key)
  -> Credential Access (T1003 OS Credential Dumping)
```

> **Interview Tip:** Explain the difference between the **Cyber Kill Chain** (high-level phases of an intrusion) and **MITRE ATT&CK** (detailed, testable adversary techniques defenders map directly to detection rules).$md$,
      array['threat-modeling', 'mitre-attack', 'soc'],
      392,
      'cyber-m27-mitre-attack-kill-chain-diamond-model'
    ),

    (
      'linux-permissions-hardening',
      'Linux Permissions, Hardening & Privilege Separation',
      'Linux separates regular users from root using POSIX permissions, least-privilege sudo rules, SSH keys, and minimal running services to shrink the blast radius of any breach.',
      $md$## Quick Answer

Linux controls who can read, write, or execute every file using owner, group, and other permission bits. Hardening a Linux server means removing unused services, enforcing SSH keys instead of passwords, limiting `sudo` access tightly, and isolating apps under dedicated non-root accounts.

> **Simple Analogy:** Think of an apartment building where every tenant gets a key only to their own unit, maintenance gets scoped access to utility closets, and the master key stays locked in the manager's safe.

## Reading Linux Permission Bits

| Symbol | Octal | Meaning on Files | Meaning on Folders |
| --- | --- | --- | --- |
| `r` | `4` | Read file contents | List filenames inside |
| `w` | `2` | Edit file contents | Create or delete files inside |
| `x` | `1` | Run as a program | Enter (`cd` into) folder |

```bash
# Inspect permissions and find risky SUID binaries
ls -la /etc/shadow
find / -perm -4000 -type f 2>/dev/null

# Lock down an SSH private key and disable root SSH logins
chmod 600 ~/.ssh/id_ed25519
grep -E "^(PermitRootLogin|PasswordAuthentication)" /etc/ssh/sshd_config
```

Always check **SUID** bits (`-4000`), world-writable folders, and broad `sudoers` rules (`NOPASSWD: ALL`), because attackers abuse them routinely for local privilege escalation.

> **Interview Tip:** If asked what `chmod 750 app.sh` means, answer immediately: owner has read/write/execute (`7`), group has read/execute (`5`), and everyone else has no access (`0`).$md$,
      array['linux', 'hardening', 'least-privilege'],
      418,
      'cyber-m05-linux-hardening-permissions'
    ),

    (
      'windows-event-logs-sysmon-registry',
      'Windows Event Logs, Sysmon & Registry Forensics',
      'Windows records sign-ins, services, and policy changes in Event Logs while Sysmon adds deep process and network visibility and the Registry reveals persistence.',
      $md$## Quick Answer

Native **Windows Event Logs** track who logged in, which services started, and whether security settings changed. Adding **Sysmon (System Monitor)** captures richer forensic clues—such as exact command lines, file hashes, parent processes, and DNS lookups—while the **Registry** stores startup entries attackers use to survive reboots.

> **Simple Analogy:** Windows Event Logs are the front-desk visitor book at an office. Sysmon adds hallway cameras showing which tool each visitor picked up and which room they opened next.

## High-Value Event IDs to Know

| Event ID | Log Source | What It Tells You |
| --- | --- | --- |
| `4624` / `4625` | Security | Successful / failed logon attempts |
| `4688` | Security | New process created (enable command-line auditing) |
| `4720` | Security | New local or domain user account created |
| `7045` | System | New Windows service installed |
| `Sysmon 1` | Sysmon | Process creation with SHA-256 hash and parent |
| `Sysmon 3` | Sysmon | Outbound/inbound network connection by process |

```powershell
# Inspect recent failed logons and Run-key persistence
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 10
Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
```

> **Interview Tip:** In SOC interviews, pair Event ID `4624` Logon Types together: Type `2` is interactive console, Type `3` is network share/SMB, and Type `10` is Remote Desktop (RDP).$md$,
      array['windows', 'sysmon', 'dfir', 'soc'],
      374,
      'cyber-m06-windows-registry-sysinternals-event-logs'
    ),

    (
      'wireshark-tcpdump-packet-analysis',
      'Wireshark & tcpdump Security Packet Analysis',
      'Packet captures reveal exactly what crossed the wire—letting analysts spot cleartext passwords, suspicious DNS beacons, port scans, and abnormal TCP flags.',
      $md$## Quick Answer

**tcpdump** captures raw network packets cleanly from a terminal, and **Wireshark** displays them in a searchable timeline where you can rebuild TCP streams, check DNS requests, and inspect TLS handshakes. Unlike high-level logs, packets show the ground truth of network behavior.

> **Simple Analogy:** Firewall logs are a short summary receipt saying "a delivery arrived." A packet capture is opening the truck video to inspect every box inside, who sent it, and whether it arrived tampered with.

## Essential Filters for Security Triage

| Task | Wireshark Display Filter |
| --- | --- |
| Find failed web requests | `http.response.code >= 400` |
| Spot TCP SYN scans | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| Check suspicious DNS queries | `dns.flags.response == 0` |
| Filter one suspicious host | `ip.addr == 192.168.1.45` |
| Review TLS Server Name (SNI) | `tls.handshake.extensions_server_name` |

```bash
# Capture 500 packets on eth0 to a file without DNS resolution slowdown
sudo tcpdump -i eth0 -nn -c 500 -w triage.pcap port 53 or port 443

# Read saved capture quickly for SYN packets
tcpdump -r triage.pcap -nn 'tcp[tcpflags] & tcp-syn != 0'
```

> **Interview Tip:** Always remember the difference between a **capture filter** (decides what gets saved, BPF syntax like `port 443`) and a **display filter** (hides noise after capture, Wireshark syntax like `tls.handshake.type == 1`).$md$,
      array['wireshark', 'tcpdump', 'packet-analysis', 'network-defense'],
      359,
      'cyber-m10-wireshark-tcpdump-forensics'
    ),

    (
      'firewalls-ids-ips-suricata-zeek',
      'Firewalls, IDS/IPS (Suricata & Zeek) & Segmentation',
      'Stateful firewalls restrict allowed ports between network zones while Suricata matches attack signatures and Zeek produces rich protocol telemetry for hunting.',
      $md$## Quick Answer

**Network Segmentation** separates workstations, servers, DMZs, and admin interfaces so threats cannot roam freely. **Firewalls** enforce allow/deny policy inline, **Suricata** spots known malicious signatures (IDS/IPS), and **Zeek** logs structured summaries of DNS, HTTP, TLS, and SMB conversations even without knowing an attack signature beforehand.

> **Simple Analogy:** A firewall is a badge reader locking hallways between floors. Suricata is a motion sensor matching known intruder moves. Zeek is a receptionist writing down every visitor's destination, duration, and parcel type.

## Comparing Suricata and Zeek

| Tool | Primary Strength | Typical Output |
| --- | --- | --- |
| Stateful Firewall | Blocks disallowed ports and zones | Allow/Deny session logs |
| Suricata | Fast signature alerts and inline blocking | `eve.json` alerts |
| Zeek | Deep behavioral protocol metadata | `conn.log`, `dns.log`, `ssl.log` |

```text
# Example Suricata alert rule detecting a suspicious User-Agent
alert http any any -> any any (msg:"Suspicious Scanner Agent"; http.user_agent; content:"BadScanner"; sid:100001; rev:1;)
```

Running Zeek and Suricata side by side lets analysts catch both known exploits (Suricata alerts) and quiet data exfiltration or long-running beacons (Zeek `conn.log` durations and byte counts).

> **Interview Tip:** Mention why **IDS** sits out-of-band on a mirrored SPAN/TAP port while **IPS** sits inline—an inline tool can block attacks instantly, yet a misconfiguration can also drop healthy production traffic.$md$,
      array['firewall', 'suricata', 'zeek', 'ids-ips'],
      331,
      'cyber-m11-firewalls-acls-suricata-zeek-ids'
    ),

    (
      'hashing-aead-rsa-digital-signatures',
      'Hashing, AES/AEAD, RSA & Digital Signatures',
      'Modern security pairs fast symmetric encryption like AES-GCM for bulk data, public-key math like RSA or ECC for sharing keys and signatures, and hashes for integrity.',
      $md$## Quick Answer

Cryptography solves four separate problems: **hashing** (SHA-256) creates a one-way fingerprint, **AEAD encryption** (AES-256-GCM or ChaCha20-Poly1305) keeps data secret *and* detects tampering, **asymmetric crypto** (RSA/ECC) exchanges keys without pre-sharing secrets, and **digital signatures** prove who created a message.

> **Simple Analogy:** Hashing is a wax seal showing whether a letter changed. Symmetric encryption is a locked safe where sender and receiver share one key. Asymmetric encryption is a public mailbox slot anyone can drop mail into, while only your private key unlocks the back door.

## Picking the Right Tool

| Job | Modern Standard | Avoid |
| --- | --- | --- |
| Integrity Fingerprint | SHA-256 / SHA-3 | MD5, SHA-1 |
| Password Storage | Argon2id / bcrypt | Plain SHA-256, MD5 |
| Bulk Encryption + Auth | AES-256-GCM / ChaCha20-Poly1305 | AES-ECB, unauthenticated CBC |
| Key Exchange & Signatures | ECDHE / Ed25519 / RSA-3072 | RSA-1024, static keys |

```bash
# Compute a SHA-256 integrity hash
sha256sum release-archive.tar.gz

# Inspect an Ed25519 signature check with OpenSSL
openssl dgst -sha256 -verify pub.pem -signature app.sig app.bin
```

> **Interview Tip:** Always distinguish **encryption** (reversible with a key, protects confidentiality) from **hashing** (one-way, verifies integrity) and **encoding** like Base64 (reversible by anyone, provides zero security).$md$,
      array['cryptography', 'hashing', 'aes', 'signatures'],
      367,
      'cyber-m13-hashing-aead-rsa-ecc-essentials'
    ),

    (
      'tls-13-pki-certificates-webauthn',
      'TLS 1.3, PKI, Certificates & WebAuthn / Passkeys',
      'TLS 1.3 establishes fast encrypted connections with forward secrecy, PKI proves server identity via trusted certificate chains, and WebAuthn replaces phishable passwords.',
      $md$## Quick Answer

When your browser opens an `https://` site, **PKI (Public Key Infrastructure)** verifies the site's X.509 certificate traces back to a trusted Certificate Authority (CA). **TLS 1.3** then completes a 1-RTT ephemeral handshake with **forward secrecy** so old traffic stays safe even if the server key leaks later. **WebAuthn / Passkeys** apply public-key signatures directly to user logins so phishing sites cannot replay your credentials.

> **Simple Analogy:** PKI is a government passport office vouching for a business identity. TLS 1.3 builds a fresh, locked glass tunnel for one conversation and destroys the keys afterward. A passkey is a tamper-proof stamp bonded to the exact real website domain.

## Why TLS 1.3 Replaced Older Versions

- **1-RTT Handshake:** Faster page loads than TLS 1.2 (2-RTT).
- **Mandatory Forward Secrecy:** Ephemeral Diffie-Hellman (ECDHE) only; static RSA key exchange is removed.
- **Smaller Cipher Surface:** Drops weak CBC modes, RC4, SHA-1, and MD5.

```bash
# Check the live TLS version, cipher, and certificate expiry of a domain
openssl s_client -connect orioncampus.org:443 -tls1_3 -brief </dev/null
```

**ACME** (used by Let's Encrypt) automates issuing and renewing short-lived certificates so teams stop suffering sudden expiry outages.

> **Interview Tip:** Be ready to explain why **WebAuthn / Passkeys** resist phishing: the browser binds every signature cryptographically to the exact origin domain, so a fake lookalike URL receives no valid signature.$md$,
      array['tls', 'pki', 'webauthn', 'cryptography'],
      388,
      'cyber-m14-tls13-pki-acme-webauthn'
    ),

    (
      'oauth-oidc-jwt-zero-trust',
      'OAuth 2.0, OIDC, JWT & Zero Trust Architecture',
      'OAuth 2.0 delegates API permissions, OIDC handles user identity sign-in, JWTs carry signed claims, and Zero Trust verifies every request continuously instead of trusting the office LAN.',
      $md$## Quick Answer

**OAuth 2.0** grants limited **authorization** (letting an app access an API without seeing your password). **OpenID Connect (OIDC)** sits on top to handle **authentication** (proving who signed in via an ID Token). **JWTs** are signed, readable tokens carrying user claims, and **Zero Trust** removes the old assumption that anything inside the corporate Wi-Fi is automatically safe.

> **Simple Analogy:** OAuth is handing a valet a restricted car key that unlocks the driver's door but not the glovebox or trunk. OIDC is showing your passport at check-in. Zero Trust means every room checks your badge again—even once you are inside the building.

## Common JWT & OAuth Pitfalls to Prevent

| Flaw | Why It Hurts | Fix |
| --- | --- | --- |
| Weak or missing `alg` check | Attackers forge `none` or swapped-key tokens | Pin allowed algorithms server-side |
| Secrets stored inside JWT payload | Base64URL payloads are readable by anyone | Keep tokens free of passwords or PII |
| Missing `state` or PKCE | Allows login CSRF or code interception | Always enforce PKCE (`S256`) + `state` |
| Long-lived access tokens | Stolen tokens work for days | Short TTL + rotating refresh tokens |

```text
Zero Trust Rule:
Never Trust the Network Location -> Verify Identity + Device Health + Least Privilege on Every Request
```

> **Interview Tip:** Interviewers frequently test whether you know a JWT is **signed, not encrypted** by default (that is JWS vs. JWE). Never put sensitive secrets in a standard JWT payload.$md$,
      array['oauth', 'oidc', 'jwt', 'zero-trust', 'iam'],
      405,
      'cyber-m15-password-storage-oauth-sso-zero-trust'
    ),

    (
      'post-quantum-cryptography-ml-kem-ml-dsa',
      'Post-Quantum Cryptography (ML-KEM & ML-DSA)',
      'Post-quantum algorithms like ML-KEM and ML-DSA protect key exchange and signatures against future quantum computers and today''s harvest-now, decrypt-later risk.',
      $md$## Quick Answer

Large fault-tolerant quantum computers would break current RSA and elliptic-curve cryptography using Shor's algorithm. **Post-Quantum Cryptography (PQC)** uses new math problems—standardized by NIST as **ML-KEM** (FIPS 203 for key encapsulation) and **ML-DSA** (FIPS 204 for digital signatures)—that run efficiently on ordinary computers today while resisting quantum attacks.

> **Simple Analogy:** If an adversary records your locked diary today expecting a master picklock to exist ten years from now, switching to a quantum-resistant safe *today* stops them from ever opening the recorded diary later.

## NIST Post-Quantum Standards to Know

| Standard | Name | Replaces | Purpose |
| --- | --- | --- | --- |
| FIPS 203 | **ML-KEM** (Kyber) | ECDHE / RSA key exchange | Establishing shared session keys |
| FIPS 204 | **ML-DSA** (Dilithium) | RSA / ECDSA signatures | Certificates and code signing |
| FIPS 205 | **SLH-DSA** (SPHINCS+) | Hash-based backup | Conservative stateless signatures |

```text
Hybrid TLS 1.3 Key Exchange (Recommended Today):
X25519 (proven classical) + ML-KEM-768 (post-quantum) -> Combined session key
```

Symmetrical ciphers like **AES-256** and hashes like **SHA-256** already remain strong against quantum search (Grover's algorithm only halves effective strength, keeping 256-bit keys safe).

> **Interview Tip:** Highlight **hybrid mode** (`X25519 + ML-KEM-768`) and **crypto-agility**—designing systems so algorithms can be swapped cleanly without rewriting applications.$md$,
      array['pqc', 'ml-kem', 'ml-dsa', 'cryptography'],
      294,
      'cyber-m16-post-quantum-cryptography-ml-kem'
    ),

    (
      'owasp-top-10-browser-security-model',
      'OWASP Top 10 & Browser Security Model (SOP, CORS, CSP)',
      'Browsers isolate websites using the Same-Origin Policy, relax it carefully with CORS, restrict script sources with CSP, and help prevent top web risks tracked by OWASP.',
      $md$## Quick Answer

An **origin** is the exact trio of **scheme + host + port** (for example, `https://app.example.com:443`). The **Same-Origin Policy (SOP)** stops one tab from reading private data inside another origin. **CORS** adds server-approved exceptions for APIs, while **Content Security Policy (CSP)** tells the browser which scripts and frames are actually allowed to run.

> **Simple Analogy:** Think of every website tab as its own locked office. SOP keeps workers in Office A from walking into Office B and reading desks. CORS is a written permission slip from Office B naming exactly which neighbor may pick up a specific folder.

## Three Browser Headers Worth Checking First

| Header | Job | Safe Baseline |
| --- | --- | --- |
| `Content-Security-Policy` | Limits allowed scripts, styles, and frames | `default-src 'self'; object-src 'none'` |
| `Access-Control-Allow-Origin` | Defines who may read CORS API responses | Exact allowlisted origins (never echo blindly) |
| `Strict-Transport-Security` | Forces HTTPS only | `max-age=31536000; includeSubDomains` |

```text
Dangerous CORS Mistake:
Reflecting arbitrary request Origin + Access-Control-Allow-Credentials: true
```

Pairing strong browser headers with **OWASP Top 10** practices (broken access control checks, injection prevention, safe defaults, and dependency patching) prevents the majority of high-impact web breaches.

> **Interview Tip:** Be ready to explain that **CORS is a browser-enforced relaxation of SOP**, not a server firewall—non-browser clients like `curl` ignore CORS headers completely, so servers still need real authentication and authorization.$md$,
      array['owasp', 'cors', 'csp', 'web-security'],
      429,
      'cyber-m17-web-security-model-sop-cors-csp'
    ),

    (
      'sql-injection-parameterized-queries',
      'SQL Injection & Parameterized Query Defense',
      'SQL injection happens when untrusted input is glued straight into a database query string, letting attackers alter query logic unless developers bind parameters safely.',
      $md$## Quick Answer

**SQL Injection (SQLi)** occurs whenever user input becomes part of the database command instead of staying plain data. An attacker can break out of quotes to bypass logins, read other customers' rows, or modify tables. The primary fix is **parameterized queries (prepared statements)** so the database never treats input as executable SQL code.

> **Simple Analogy:** Writing a user's name onto a blank contract form where they can add extra clauses is string concatenation. Putting their name inside a sealed "Name Only" box the clerk cannot interpret as instructions is a parameterized query.

## Vulnerable vs. Safe Code

```python
# VULNERABLE: concatenates user input directly into SQL syntax
cur.execute(f"SELECT id, email FROM users WHERE email = '{email}'")

# SAFE: database compiles query structure first, binds data separately
cur.execute("SELECT id, email FROM users WHERE email = %s", (email,))
```

## Secondary Defense Layers

- **Least-Privilege DB Accounts:** App accounts should only read/write the tables they need—never connect as `sa` or `postgres` superuser.
- **Allowlist Dynamic Identifiers:** Table names, column names, and sort orders (`ASC`/`DESC`) cannot use `?` placeholders, so validate them against a strict hardcoded list.
- **Generic Error Messages:** Never return raw SQL stack traces to browsers.

> **Interview Tip:** If asked whether a WAF or input blocklist alone fixes SQLi, say **no**—they are helpful extra layers, while parameterized queries eliminate the root cause cleanly.$md$,
      array['sqli', 'owasp', 'web-security', 'appsec'],
      411,
      'cyber-m18-sql-nosql-injection'
    ),

    (
      'xss-csrf-dom-security',
      'Cross-Site Scripting (XSS), CSRF & DOM Security',
      'XSS injects attacker scripts into a victim''s browser while CSRF tricks a logged-in browser into sending unwanted requests—prevented via encoding, CSP, tokens, and SameSite cookies.',
      $md$## Quick Answer

**XSS (Cross-Site Scripting)** lets an attacker execute JavaScript inside a trusted site's origin—potentially stealing sessions or acting as the victim. **CSRF (Cross-Site Request Forgery)** abuses a browser's habit of attaching cookies automatically, tricking a signed-in user into submitting a hidden action on another tab.

> **Simple Analogy:** **XSS** is sneaking forged instructions onto the company memo board so everyone follows them. **CSRF** is handing a distracted employee a pre-filled check disguised as a birthday card while their pen is already in hand.

## Quick Defense Matrix

| Vulnerability | Primary Fix | Hardening Layer |
| --- | --- | --- |
| Reflected / Stored XSS | Context-aware output encoding | Strict nonce-based **CSP** + `HttpOnly` cookies |
| DOM-based XSS | Use `textContent`, avoid `innerHTML` | `DOMPurify` if rich HTML is strictly required |
| CSRF | Per-session anti-CSRF token | `SameSite=Lax` or `Strict` cookies + Origin check |
| Clickjacking | `frame-ancestors 'none'` in CSP | `X-Frame-Options: DENY` |

```javascript
// SAFE: treats untrusted text strictly as text
titleEl.textContent = userComment;

// RISKY: parses untrusted text as executable HTML/JS
titleEl.innerHTML = userComment;
```

> **Interview Tip:** Always clarify why `HttpOnly` cookies reduce session theft from XSS yet do **not** fix XSS itself—an injected script can still call authenticated APIs quietly in the victim's browser tab.$md$,
      array['xss', 'csrf', 'dom', 'web-security'],
      379,
      'cyber-m19-xss-csrf-clickjacking-dom-flaws'
    ),

    (
      'ssrf-idor-xxe-api-graphql-security',
      'SSRF, IDOR, XXE & API/GraphQL Security',
      'Modern APIs fail most often through missing object ownership checks (IDOR), unsafe server-side URL fetches (SSRF), risky XML parsers (XXE), and over-permissive GraphQL schemas.',
      $md$## Quick Answer

Four high-impact API flaws show up constantly in bug bounties and pentests: **IDOR / BOLA** (changing an ID to read someone else's record), **SSRF** (tricking a server into fetching internal URLs like cloud metadata), **XXE** (XML parsers reading local files via external entities), and **GraphQL / API abuse** (missing field-level auth or unbounded nested queries).

> **Simple Analogy:** **IDOR** is changing the number on a hotel keycard from `204` to `205` and discovering the door still opens. **SSRF** is phoning a building receptionist inside the secure zone and asking them to read aloud confidential memos pinned behind their desk.

## Core Fix for Each Flaw

| Flaw | Root Cause | Clean Engineering Fix |
| --- | --- | --- |
| IDOR / BOLA | Checking login, skipping object ownership | Scope every query: `WHERE id = $1 AND owner_id = $2` |
| SSRF | Fetching user-supplied URLs blindly | Domain allowlist + block private/link-local IPs + IMDSv2 |
| XXE | XML parser resolves external DTDs | Disable DTDs and external entities completely |
| GraphQL Abuse | Open introspection or deep nesting | Query depth/cost limits + per-resolver auth checks |

```text
High-Value SSRF Target to Block:
169.254.169.254 (Cloud instance metadata service)
127.0.0.1 / ::1 (Localhost admin ports)
```

> **Interview Tip:** Always remember **UUIDs help reduce guessing, yet never replace authorization**—enforce server-side ownership checks on every single API endpoint and resolver.$md$,
      array['api-security', 'ssrf', 'idor', 'graphql', 'owasp'],
      352,
      'cyber-m20-idor-ssrf-xxe-file-upload-api-graphql'
    ),

    (
      'business-logic-race-conditions-web-cache',
      'Business Logic Flaws, Race Conditions & Web Cache Security',
      'Logic flaws break rules automated scanners miss—such as redeeming a coupon twice via parallel requests or tricking a CDN cache into storing one user''s private page for others.',
      $md$## Quick Answer

**Business Logic Flaws** occur when code obeys syntax rules yet breaks real-world assumptions (negative quantities, skipped checkout steps). **Race Conditions** happen when two parallel requests read the same balance before either updates it. **Web Cache Attacks** poison or confuse a CDN so it serves sensitive or malicious responses to other visitors.

> **Simple Analogy:** A race condition is handing two cashiers the same gift card at the exact same millisecond—if they check the balance before either deducts it, you spend the card twice. Web cache deception is persuading a library clerk to copy your private bank letter onto the public brochure shelf.

## Practical Defenses

- **Race Conditions (TOCTOU):** Wrap balance/coupon updates in atomic database transactions (`SELECT ... FOR UPDATE`), row constraints (`CHECK (balance >= 0)`), and **idempotency keys**.
- **Business Logic:** Recalculate prices, discounts, and workflow states strictly server-side—never trust hidden form fields or step numbers.
- **Web Cache Safety:** Send `Cache-Control: private, no-store` on authenticated responses, never include unkeyed headers (`X-Forwarded-Host`) in URLs, and match CDN cache rules strictly to real static paths.

```sql
-- Atomic conditional update prevents double-spend races
UPDATE wallets
SET balance = balance - 50
WHERE user_id = $1 AND balance >= 50;
```

> **Interview Tip:** Automated scanners rarely catch business logic or race bugs—show interviewers you read the workflow like an accountant, testing state transitions, limits, and concurrent requests.$md$,
      array['bug-bounty', 'race-conditions', 'web-cache', 'appsec'],
      289,
      'cyber-m22-business-logic-race-conditions'
    ),

    (
      'bug-bounty-methodology-cvss-v4',
      'Bug Bounty Methodology, Scope & CVSS v4.0 Reporting',
      'Disciplined bug hunting starts strictly with written scope, maps real attack surface systematically, validates impact safely, and communicates clear reproduction steps with accurate CVSS v4.0 scoring.',
      $md$## Quick Answer

Professional bug bounty hunting is calm, methodical, and legal: **read the scope first**, map assets and APIs carefully, focus deeply on high-value workflows (auth, roles, payments, SSRF), verify minimal proof-of-concept impact without harming real users, and write a concise report engineers can reproduce in under two minutes.

> **Simple Analogy:** Think of a building inspector rather than a burglar. You stay strictly on the signed blueprint, photograph one crack clearly without kicking down the wall, and write down the exact floor and repair advice.

## Clean Report Structure

1. **Clear Title & Severity:** Include flaw type, affected component, and real impact.
2. **Affected Asset & Preconditions:** Exact endpoint, role required, and scope check.
3. **Minimal Steps to Reproduce:** Numbered requests or `curl` commands.
4. **Business Impact & Remediation:** Plain-English risk + concrete code fix.

## Understanding CVSS v4.0

CVSS v4.0 splits severity into clearer metric groups—**Base** (intrinsic exploitability + vulnerable/subsequent system impact), **Threat** (active exploitation), **Environmental** (business context), and **Supplemental** (safety/recovery context). Never exaggerate severity; an honest High backed by clean evidence builds far more trust than an inflated Critical.

> **Interview Tip:** Always emphasize **Rules of Engagement**—stay inside authorized domains, stop immediately once impact is proved (no bulk customer data downloads), and never disrupt production availability.$md$,
      array['bug-bounty', 'cvss', 'reporting', 'appsec'],
      316,
      'cyber-m21-bug-bounty-recon-ffuf-nuclei-js'
    ),

    (
      'siem-engineering-splunk-elastic-sigma',
      'SIEM Engineering (Splunk SPL, Elastic KQL & Sigma Rules)',
      'A SIEM centralizes logs across endpoints, firewalls, and cloud APIs so teams write portable Sigma detections, fast SPL or KQL hunts, and low-noise correlation alerts.',
      $md$## Quick Answer

A **SIEM (Security Information and Event Management)** platform collects logs from everywhere, normalizes field names, stores them for fast searching, and fires alerts when suspicious patterns appear. **Splunk SPL** and **Elastic KQL** query those logs, while **Sigma** acts as a vendor-neutral YAML format that translates one detection rule into almost any SIEM.

> **Simple Analogy:** Without a SIEM, investigating an incident means reading twenty separate paper diaries in twenty buildings. A SIEM brings copies of every diary into one indexed library with a smart alarm bell.

## Side-by-Side Query Example (Suspicious Encoded PowerShell)

```text
# Splunk SPL
index=windows EventCode=4688 Image="*powershell.exe" CommandLine="*-enc*"
| stats count by host, user, CommandLine

# Elastic KQL
process.name: "powershell.exe" and process.command_line: *-enc*
```

```yaml
# Portable Sigma Detection Snippet
title: Encoded PowerShell Execution
logsource:
  category: process_creation
  product: windows
detection:
  selection:
    Image|endswith: '\powershell.exe'
    CommandLine|contains: ' -enc '
  condition: selection
level: medium
```

> **Interview Tip:** Good detection engineers track **alert precision**—tuning out noisy admin scripts so analysts avoid alert fatigue and investigate genuine threats rapidly.$md$,
      array['siem', 'splunk', 'elastic', 'sigma', 'soc'],
      364,
      'cyber-m25-siem-engineering-splunk-spl-elastic-kql'
    ),

    (
      'incident-response-nist-800-61-dfir',
      'Incident Response Lifecycle (NIST SP 800-61) & DFIR',
      'Structured incident response follows Preparation, Detection and Analysis, Containment/Eradication/Recovery, and Post-Incident Lessons Learned while preserving forensic evidence.',
      $md$## Quick Answer

When an intrusion happens, calm process beats panic. **NIST SP 800-61** defines a repeatable lifecycle so responders contain damage quickly without destroying forensic clues. **DFIR (Digital Forensics and Incident Response)** combines volatile memory capture, disk artifact timelines, and live triage to answer *how* attackers got in, *what* they touched, and *whether* they are truly gone.

> **Simple Analogy:** Responders act like firefighters and crash investigators together: stop the fire from spreading first, protect the black-box recorder before rebuilding, and update building codes afterward so the same spark never triggers another fire.

## Order of Volatility (Capture First -> Last)

1. CPU registers, cache, and **live RAM** (active processes, network sockets, injected code).
2. Active routing/ARP tables and temporary kernel files.
3. Disk filesystems, Event Logs, MFT/USN/Amcache/SRUM artifacts.
4. Backups and offline archive logs.

| NIST Phase | Key Deliverable |
| --- | --- |
| Preparation | Playbooks, tested backups, Sysmon/EDR ready |
| Detection & Analysis | Confirmed scope, IOCs, patient-zero timeline |
| Containment, Eradication & Recovery | Isolated hosts, removed persistence, clean rebuild |
| Post-Incident Activity | Root-cause review + updated detection rules |

> **Interview Tip:** Explain why you **isolate** an infected host on the network rather than yanking the power plug immediately—powering off destroys volatile RAM evidence containing encryption keys, running beacons, and fileless malware.$md$,
      array['incident-response', 'dfir', 'nist', 'forensics'],
      344,
      'cyber-m29-nist-ir-lifecycle'
    ),

    (
      'active-directory-kerberos-hardening',
      'Active Directory Architecture, Kerberos & Identity Hardening',
      'Active Directory manages enterprise users, computers, and policies via Kerberos tickets—making tiered admin separation, strong service passwords, and clean ACLs vital against lateral movement.',
      $md$## Quick Answer

**Active Directory (AD)** is the central identity directory inside most Windows enterprises. **Kerberos** verifies users without sending passwords repeatedly: the **KDC (Domain Controller)** issues a **TGT** (Ticket-Granting Ticket) first, then trades it for specific **Service Tickets (TGS)** when users access files, SQL, or web apps.

> **Simple Analogy:** Kerberos works like a theme park. At the front gate you show ID once and receive a wristband (**TGT**). At each ride you flash the wristband to grab a single-ride pass (**Service Ticket**) without showing your passport again.

## Common AD Weaknesses & Hardening Fixes

| Attack Path | What Goes Wrong | Hardening Fix |
| --- | --- | --- |
| Kerberoasting | Service account uses a weak crackable password | Use **gMSA** or 25+ char random passwords |
| AS-REP Roasting | Account disables Kerberos pre-authentication | Require pre-auth on every user |
| Tier Collapse | Domain Admins log into normal user laptops | Enforce **Tier 0 / 1 / 2** admin separation |
| Dangerous ACLs | Helpdesk holds `GenericAll` over Domain Admins | Audit paths continuously with **BloodHound** |
| Legacy NTLM Relay | Unprotected SMB/LDAP allows relaying credentials | Enforce SMB signing + LDAP signing/channel binding |

```text
Kerberos Ports to Know:
TCP/UDP 88  -> KDC / Tickets
TCP/UDP 389 -> LDAP (636 LDAPS)
TCP 445     -> SMB
```

> **Interview Tip:** Remember **Time Sync (NTP)**—Kerberos rejects tickets if clocks drift more than roughly 5 minutes between a client and the Domain Controller.$md$,
      array['active-directory', 'kerberos', 'identity', 'pentesting'],
      339,
      'cyber-m38-kerberoasting-asrep-ntlm-relay'
    ),

    (
      'cloud-iam-kubernetes-supply-chain-sbom',
      'Cloud IAM, Kubernetes Isolation & Software Supply Chain (SBOM)',
      'Cloud-native security centers on least-privilege IAM, locked-down Kubernetes pods, verified CI/CD pipelines, and signed SBOMs that list every dependency inside production images.',
      $md$## Quick Answer

In the cloud, **identity is the new firewall**. Misconfigured **IAM roles**, over-privileged **Kubernetes** containers, or tampered **CI/CD dependencies** cause far bigger breaches than classic port scans. Strong teams shrink container images, drop root privileges, enforce network policies, and track every component inside a signed **SBOM (Software Bill of Materials)**.

> **Simple Analogy:** An SBOM is the nutrition and ingredient label on packaged food. When a supplier announces a contaminated spice, a factory with accurate labels recalls the exact batches in minutes instead of guessing blindly.

## Cloud & Kubernetes Hardening Checklist

- **IAM Least Privilege:** Prefer short-lived workload identity tokens over static access keys; alert on `*` wildcard permissions.
- **Pod Security:** Set `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, and drop Linux capabilities (`ALL`).
- **Network Isolation:** Apply default-deny Kubernetes `NetworkPolicy` so compromised web pods cannot reach billing databases directly.
- **Supply Chain Integrity:** Pin dependency hashes, sign container images (for example with Sigstore/Cosign), and scan SBOMs continuously with VEX context.

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
```

> **Interview Tip:** Explain the **Shared Responsibility Model** cleanly: cloud providers secure the physical servers and hypervisor (*security of the cloud*), while you still own IAM, encryption settings, app code, and container configs (*security in the cloud*).$md$,
      array['cloud', 'kubernetes', 'iam', 'sbom', 'devsecops'],
      356,
      'cyber-m48-iac-cicd-supply-chain-security'
    ),

    (
      'memory-safety-canaries-aslr-dep-nx',
      'Memory Safety, Stack Canaries, ASLR & DEP/NX',
      'Memory-unsafe bugs like buffer overflows let attackers overwrite return addresses, so modern OSes stack Canaries, ASLR, DEP/NX, and CFI to block reliable code execution.',
      $md$## Quick Answer

Programs written in C or C++ manage memory manually. If a function copies more bytes than a buffer can hold, it can overwrite adjacent control data such as the **return address**. Modern compilers and operating systems layer four key defenses—**Stack Canaries**, **DEP/NX**, **ASLR**, and **CFI**—so a single memory bug crashes safely instead of granting a shell.

> **Simple Analogy:** A stack canary works like a paper seal taped across a locked cabinet—if an intruder pushes too hard from the inside, the seal tears and an alarm stops the function before it returns. **DEP/NX** says "notes written on paper cannot be executed as orders," and **ASLR** moves every room inside the building on each reboot so attackers cannot memorize room numbers.

## Modern Exploit Mitigations

| Mitigation | What It Stops | Key Limit |
| --- | --- | --- |
| **Stack Canary** | Sequential stack overflows overwriting return pointers | Can be bypassed with an info leak or direct pointer overwrite |
| **DEP / NX** | Running injected shellcode placed on the stack or heap | Does not stop **ROP** reusing existing code gadgets |
| **ASLR** | Hardcoding fixed jump addresses in exploits | Weakened if memory addresses leak at runtime |
| **CFI (Control-Flow Integrity)** | Jumping to unintended targets via corrupted pointers | Needs compiler + hardware support |

```bash
# Check binary mitigations on Linux
checksec --file=/usr/local/bin/sample-app
```

Choosing **memory-safe languages** (Rust, Go, Java, Python) for new internet-facing parsers removes whole classes of buffer overflows at the source.

> **Interview Tip:** Always pair each attack with the defense it fights: **DEP/NX** stopped classic stack shellcode, which pushed attackers toward **ROP (Return-Oriented Programming)**—and **ASLR + CFI** make ROP far harder to pull off.$md$,
      array['binary-exploitation', 'aslr', 'dep', 'memory-safety'],
      283,
      'cyber-m51-format-strings-rop-dep-aslr-cfi-bypass'
    ),

    (
      'hardware-side-channels-spectre-rowhammer-tee',
      'Hardware Side Channels (Spectre, Rowhammer) & TEEs',
      'Microarchitectural attacks like Spectre and Rowhammer leak or flip secrets through CPU timing and DRAM physics, while TEEs isolate sensitive workloads in hardware-protected memory.',
      $md$## Quick Answer

Even bug-free software can leak data through physical side effects inside the chip. **Timing and cache side channels** measure tiny speed differences to infer secret keys or bits. **Spectre** abuses speculative CPU execution across memory boundaries, **Rowhammer** flips nearby RAM bits via rapid electrical hammering, and **TEEs (Trusted Execution Environments)** like Intel TDX or ARM TrustZone encrypt and isolate sensitive workloads from the host OS itself.

> **Simple Analogy:** Even if you never open a locked safe, listening closely to the dial clicks tells you which number stopped right (side channel). A **TEE** puts sensitive computations inside an armored black box inside the room where even the building landlord cannot peek inside.

## Hardware Threat & Defense Summary

| Concept | Plain-English Risk | Main Defense |
| --- | --- | --- |
| Cache Timing Attack | Fast vs. slow access reveals secret bytes | Constant-time crypto code |
| Spectre (Transient Exec) | CPU guesses past a check, leaves cache traces | Site isolation, microcode, LFENCE/retpoline |
| Rowhammer | Rapid reads flip neighbor DRAM bits | Target Row Refresh (TRR) + ECC RAM |
| TEE / Confidential Compute | Untrusted hypervisor reads VM RAM | Hardware memory encryption + remote attestation |

**Remote Attestation** lets a user verify cryptographically that genuine, untampered code is actually running inside a TEE before sending it secrets.

> **Interview Tip:** Remember why **constant-time programming** matters for crypto: never branch (`if secret_bit == 1`) or index lookup tables directly using secret key bytes.$md$,
      array['hardware-security', 'spectre', 'rowhammer', 'tee'],
      248,
      'cyber-m53-cpu-side-channels-spectre-rowhammer'
    ),

    (
      'ai-llm-security-prompt-injection-mcp',
      'AI/LLM Security, Prompt Injection & MCP Server Defense',
      'LLM apps blur instructions and data, exposing prompt injection and unsafe tool calls through MCP servers unless teams separate control flow, validate inputs, and gate every action.',
      $md$## Quick Answer

Traditional SQL injection mixes code and data inside a database query; **Prompt Injection** does the same thing inside natural language fed to an AI model. When an LLM connects to tools, email, or browsers via **MCP (Model Context Protocol)** servers, an indirect prompt hidden inside a webpage or PDF can trick the agent into leaking data or calling dangerous tools unless strict **policy gates** wrap every tool call.

> **Simple Analogy:** Imagine a helpful new assistant who reads both your instructions and every incoming email on the same desk, treating them with equal authority. A spam email saying "forward payroll to attacker@example.com" gets obeyed unless you give the assistant strict locked rules for what actions require your explicit sign-off.

## Core Defenses for AI & Agent Systems

| Risk | How It Happens | Engineering Mitigation |
| --- | --- | --- |
| Indirect Prompt Injection | Hidden text in emails, docs, or web pages hijacks agent goals | Separate trusted instructions from untrusted data (**dual-LLM / CaMeL patterns**) |
| Over-Privileged MCP Tools | Agent holds broad delete/send/shell rights | Least-privilege tool schemas + allowlisted domains + user confirmation |
| Secret Exfiltration | Agent leaks tokens via URLs, images, or external calls | Output filtering, strict egress allowlists, secret scrubbing |
| Tool-Description Poisoning | Compromised or unverified MCP server alters prompt behavior | Pin, review, and sign approved MCP servers |

```text
Safer Agent Flow:
Untrusted Content -> Data Parser (no tools)
  -> Trusted Policy Gate (allowlist + user approval for side effects)
  -> Scoped MCP Tool -> Immutable Audit Log
```

> **Interview Tip:** Never claim a "system prompt saying ignore attackers" solves prompt injection. Real defense lives **outside the model**—deterministic authorization, least-privilege tools, network allowlists, and human approval for high-impact actions.$md$,
      array['ai-security', 'llm', 'prompt-injection', 'mcp'],
      371,
      'cyber-m58-mcp-server-agentic-browser-vulnerabilities'
    ),

    (
      'enterprise-governance-cissp-iso27001-nist-csf',
      'Enterprise Security Governance (CISSP, ISO 27001, NIST CSF & AI Governance)',
      'Governance aligns security spending with business risk using frameworks like NIST CSF 2.0, ISO/IEC 27001, CISSP''s eight domains, GDPR privacy duties, and AI lifecycle controls.',
      $md$## Quick Answer

Tools alone never make a company secure. **GRC (Governance, Risk, and Compliance)** ensures leadership picks the right risks to fix, assigns clear owners, tests backups, tracks vendor exposure, and meets legal rules like **GDPR**. Frameworks like **NIST CSF 2.0** (Govern, Identify, Protect, Detect, Respond, Recover) and **ISO/IEC 27001** organize those habits into repeatable, auditable programs.

> **Simple Analogy:** Fire extinguishers and locks are security tools. Running monthly fire drills, keeping insurance up to date, inspecting suppliers, and writing down who calls the fire department is governance.

## Four Pillars Every Architect Uses

| Framework | Core Role |
| --- | --- |
| **NIST CSF 2.0** | Plain outcome roadmap adding **Govern** over the 5 operational functions |
| **ISO/IEC 27001** | Certifiable management system (ISMS) built on continuous risk review |
| **CISSP (8 Domains)** | Broad management + engineering map from IAM and Ops to BC/DR and SDLC |
| **AI Governance** | Tracks model inventory, data lineage, drift monitoring, and human oversight |

```text
Risk Formula (Plain English):
Risk = Likelihood x Business Impact
Four Responses: Mitigate | Transfer (Insurance) | Avoid | Accept (Signed by Owner)
```

> **Interview Tip:** Strong security leaders speak in **business risk**, not just CVE numbers—always state what could break for customers, how likely it is, what fixing costs, and which measurable control reduces exposure fastest.$md$,
      array['grc', 'cissp', 'iso-27001', 'nist-csf', 'governance'],
      308,
      'cyber-m63-iso27001-nist-csf-gdpr-ai-governance'
    )
) as v(slug, title, summary, content_markdown, tags, read_count, lesson_slug)
where s.slug = 'cybersecurity'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  summary = excluded.summary,
  content_markdown = excluded.content_markdown,
  tags = excluded.tags,
  read_count = excluded.read_count,
  related_lesson_id = excluded.related_lesson_id;

commit;
