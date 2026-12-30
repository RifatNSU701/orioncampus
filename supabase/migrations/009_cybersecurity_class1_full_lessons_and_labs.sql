-- OrionCampus Cybersecurity Class 1 (M01-M16) Full Textbook Lessons & 16 Dedicated Labs
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades all 16 Cybersecurity Class 1 lessons (Phases 1-4, matching exact slugs from 007)
-- with plain-English textbook Markdown lessons, Simple Analogy and Interview Tip callouts,
-- defensive real-world commands/logs, and seeds 16 dedicated hands-on labs/CTFs (1-to-1).
-- All CTF/CLI flags are stored strictly as SHA-256 hex digests in public.labs.flag_sha256.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade Cybersecurity Class 1 Lessons (M01 - M16)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- M01: CIA/AAA & Threat Modeling
    -- =========================================================================
    (
      1,
      'cyber-m01-cia-aaa-threat-modeling',
      'CIA/AAA & Threat Modeling: How Defenders Think First',
      $md$## Plain-English Overview

Every security decision in government, healthcare, banking, and software engineering comes back to two classic checklists: **CIA** (what you are trying to protect) and **AAA** (how people prove who they are and what they are allowed to touch). Before buying firewalls or writing detection rules, skilled analysts also practice **threat modeling**—calmly asking what assets matter most, who might harm them, and which simple design fixes remove the biggest risks early.

> **Simple Analogy:** Think of protecting a neighborhood bank vault. Thick steel walls and locked drawers keep balances private (**Confidentiality**). Tamper-proof printed ledgers stop anyone from quietly editing deposits (**Integrity**). Keeping teller windows open during business hours lets real customers withdraw cash (**Availability**). Checking photo IDs (**Authentication**), matching keys to specific drawers (**Authorization**), and recording security camera logs (**Accounting**) form the AAA guard desk.

## How It Works Step-by-Step

1. **Identify what breaks when CIA fails.** A leaked patient spreadsheet breaks **Confidentiality**. A quietly altered payroll total breaks **Integrity**. A ransomware outage knocking a hospital offline breaks **Availability**.
2. **Trace identity using AAA.** Every modern login system confirms identity first (**Authentication**), checks permissions second (**Authorization**), and writes immutable audit logs third (**Accounting**).
3. **Map data flows and trust boundaries.** Draw where untrusted inputs enter (public web forms, email, Wi-Fi guests) and where sensitive data rests (databases, admin consoles, backups).
4. **Apply STRIDE threat modeling systematically.** Walk through each boundary looking for **Spoofing**, **Tampering**, **Repudiation**, **Information Disclosure**, **Denial of Service**, and **Elevation of Privilege**.
5. **Prioritize fixes before writing code.** Changing a design on a whiteboard costs minutes; repairing an exposed production database after launch costs weeks.

| Concept | Core Question | Everyday Security Control |
| --- | --- | --- |
| **Confidentiality** | Who can read this? | Encryption, ACLs, least privilege |
| **Integrity** | Has this been altered? | SHA-256 checksums, digital signatures, immutable logs |
| **Availability** | Can users reach this when needed? | Backups, redundancy, rate limits, DDoS protection |
| **Authentication** | Who are you? | Passwords + MFA, passkeys, SSH keys |
| **Authorization** | What may you do? | Role-Based Access Control (RBAC), sudo rules |
| **Accounting** | What did you do and when? | Centralized audit logs, SIEM timelines |

## Real-World Commands / Configuration Example

Analysts document threat models clearly inside version-controlled design files alongside the system so every engineer reviews risks before deployment:

```yaml
service: student-portal-api
trust_boundary: internet -> api-gateway -> private-db
cia_priority:
  confidentiality: high   # Student records and tokens
  integrity: high         # Exam scores and certificates
  availability: medium    # 99.5% uptime target
stride_checks:
  - threat: Spoofing
    control: OAuth2 + MFA session validation
  - threat: Tampering
    control: Parameterized queries and audit logs
  - threat: Elevation_of_Privilege
    control: Server-side RBAC check on every admin route
```

> **Interview Tip:** Interviewers love asking: "Explain the difference between **Authentication** and **Authorization** with a real example." Answer plainly: **Authentication** verifies *who* you are (signing into a portal with your email and MFA code). **Authorization** decides *what* you can do afterward (viewing your own grades versus opening the admin user table).$md$,
      '["Confidentiality protects secrecy, Integrity protects accuracy, and Availability protects reliable access.","AAA divides access control into Authentication (identity), Authorization (permissions), and Accounting (audit trails).","Threat modeling reviews assets, trust boundaries, and data flows before systems go live.","STRIDE turns vague worry into six repeatable checks: Spoofing, Tampering, Repudiation, Information Disclosure, DoS, and Elevation of Privilege.","Fixing a security gap at design time is dramatically cheaper and calmer than patching after an incident."]'
    ),

    -- =========================================================================
    -- M02: Adversary Cost/Reward & CVE Lifecycle
    -- =========================================================================
    (
      2,
      'cyber-m02-adversary-cost-reward-cve-lifecycle',
      'Adversary Cost/Reward & the CVE Lifecycle',
      $md$## Plain-English Overview

No organization has unlimited money, time, or engineers, so defenders must think realistically about **economics**. Attackers weigh the **cost** (effort, tools, risk of getting caught) against the **reward** (stolen data, ransom, disruption). Your job is to raise attacker cost high enough that opportunistic threats move on while focusing scarce patch time on the highest-risk weaknesses tracked through the **CVE lifecycle**.

> **Simple Analogy:** Imagine two bicycles parked side by side on a bright street. One has a flimsy twist-tie and the other has a hardened U-lock bolted to a steel rack under a camera. The hardened lock is not mathematically impossible to defeat, but it raises effort and noise so sharply that thieves walk right past it.

## How It Works Step-by-Step

1. **Balance risk using likelihood and impact.** A minor flaw on an offline test printer matters far less than a critical remote bug sitting directly on an internet-facing login gateway.
2. **Track known software flaws through CVE records.** When a researcher discovers a reproducible vulnerability, a CVE Numbering Authority assigns a unique ID (such as `CVE-2026-12345`) so vendors, scanners, and defenders refer to the exact same bug.
3. **Read CVSS scores carefully alongside real context.** CVSS rates technical severity (0.0 to 10.0), but always ask: Is this service exposed to the internet? Does a reliable patch exist? Is active exploitation known (such as CISA KEV)?
4. **Prioritize patching by exposure, not raw count.** Patching ten critical internet-facing services within 48 hours reduces more real risk than chasing fifty low-severity internal warnings.
5. **Measure remediation speed (MTTR).** Healthy security teams track how long vulnerabilities remain open and automate inventory alerts so forgotten old packages never linger.

| Lifecycle Stage | What Happens | Defender Action |
| --- | --- | --- |
| **Discovery** | Researcher or vendor finds a bug | Keep inventories current so exposure is visible |
| **Coordinated Disclosure** | Vendor develops fix privately | Monitor trusted vendor advisories |
| **CVE Assignment** | Unique ID and advisory published | Map affected versions across your fleet |
| **Active Exploitation** | Opportunistic scanning increases | Apply emergency mitigations or isolate exposed hosts |
| **Patch & Verify** | Fix deployed and rescanned | Confirm version upgrade and close tracking ticket |

## Real-World Commands / Configuration Example

Use built-in package managers and version checks to compare installed software against security advisories before prioritizing updates:

```bash
# Check installed OpenSSL version on Linux
openssl version

# List pending security updates on Debian/Ubuntu systems
apt list --upgradable 2>/dev/null | grep -i security

# Inspect software inventory output in JSON for triage
dpkg-query -W -f='{"package":"${Package}","version":"${Version}"}\n' | head -n 5
```

> **Interview Tip:** A classic Security+ and analyst question asks: "You see two vulnerabilities: a **CVSS 9.8** bug on an air-gapped lab PC and a **CVSS 7.5** bug on your public checkout API. Which do you patch first?" Always answer: the **public checkout API** first, because real-world exposure and business impact outweigh a raw severity number in isolation.$md$,
      '["Security economics focuses on raising attacker cost and lowering exposed reward with limited defender resources.","Every widely known software flaw receives a standardized CVE ID so vendors and defenders track the exact same issue.","CVSS measures baseline technical severity, but real priority depends on internet exposure, data value, and active exploitation.","Patching critical internet-facing services quickly prevents far more incidents than clearing low-risk internal noise.","Maintaining accurate software inventories lets teams confirm exposure in minutes instead of days."]'
    ),

    -- =========================================================================
    -- M03: Ethics & Legal Rules of Engagement
    -- =========================================================================
    (
      3,
      'cyber-m03-ethics-legal-rules-of-engagement',
      'Ethics, Law, and Rules of Engagement',
      $md$## Plain-English Overview

Technical skill without legal discipline ends careers quickly. Knowing how networks fail does not give anyone permission to probe a company server, test a friend's school portal, or peek inside private databases. Ethical cybersecurity professionals operate strictly under **written authorization**, clear **Rules of Engagement (RoE)**, privacy-respecting data handling, and **coordinated disclosure** when reporting bugs discovered in the wild.

> **Simple Analogy:** A licensed locksmith carries tools capable of opening almost any front door. What separates a respected locksmith from a burglar is not the tool in their pocket—it is the signed permission slip from the homeowner specifying the exact door, date, and purpose.

## How It Works Step-by-Step

1. **Obtain explicit written permission first.** Never run port scans, vulnerability checks, or phishing drills against any system you do not own unless signed authorization names the exact IP ranges, domains, and dates.
2. **Define crisp Rules of Engagement (RoE).** Document in-scope assets, excluded production systems, safe testing windows, approved techniques, and an emergency stop contact.
3. **Practice data minimization during testing.** If you accidentally verify access to sensitive records, stop immediately, capture the minimum masked proof needed to confirm the issue, and never download bulk customer data.
4. **Understand core legal boundaries.** Laws such as the U.S. CFAA, UK Computer Misuse Act, and global data protection laws (such as GDPR) criminalize unauthorized access and mishandling of personal records even when someone claims "good intentions."
5. **Use coordinated vulnerability disclosure.** Report real findings privately through the vendor's `security.txt` contact or bug bounty portal, giving engineers reasonable time to patch before sharing educational summaries.

| Document | Primary Purpose | Key Contents |
| --- | --- | --- |
| **Written Authorization** | Legal permission to test | Signed approval from asset owner and exact dates |
| **Rules of Engagement (RoE)** | Safe operational limits | In-scope IPs, exclusions, hours, emergency stop contact |
| **Non-Disclosure Agreement (NDA)** | Protects sensitive findings | Handling rules for reports, logs, and customer data |
| **Coordinated Disclosure Policy** | Safe reporting of outside bugs | Official contact, response timeline, safe-harbor terms |

## Real-World Commands / Configuration Example

Check whether an organization publishes an official security reporting policy (`security.txt`) safely before reporting an accidentally noticed misconfiguration:

```text
# Standard RFC 9116 disclosure file hosted by organizations
GET https://example.org/.well-known/security.txt

Contact: mailto:security@example.org
Policy: https://example.org/security-policy
Preferred-Languages: en
Expires: 2027-01-01T00:00:00Z

# Sample minimal RoE header saved before an authorized lab audit
Scope-Approved: 10.20.30.0/24 (Staging Lab ONLY)
Excluded-Hosts: 10.20.30.1, 10.20.30.250 (Core Infra)
Emergency-Contact: soc-lead@company.internal
```

> **Interview Tip:** If an interviewer asks, "You find a serious bug on your bank's public website while checking your balance. What do you do?" Answer calmly: **do not probe further, do not access anyone else's data, document only what you already saw, and report it privately** through the bank's official security contact or bug bounty program.$md$,
      '["Written authorization from the rightful system owner is mandatory before any active security testing.","Rules of Engagement define exact in-scope assets, excluded fragile systems, safe hours, and emergency stop contacts.","Laws worldwide penalize unauthorized access regardless of whether a tester claims helpful intentions.","Data minimization requires stopping at proof of risk and never storing unnecessary personal records.","Coordinated disclosure gives vendors time to fix bugs privately before public educational write-ups."]'
    ),

    -- =========================================================================
    -- M04: Social Engineering & Phishing Defense
    -- =========================================================================
    (
      4,
      'cyber-m04-social-engineering-phishing-defense',
      'Social Engineering & Phishing Defense',
      $md$## Plain-English Overview

Even perfectly patched servers fail if an employee hands over a login code or wires company funds to an impersonator. **Social engineering** targets human habits—politeness, urgency, curiosity, and fear of disappointing a boss. Modern **phishing defense** never relies solely on telling staff "be careful"; it combines technical mail authentication (**SPF, DKIM, DMARC**), phishing-resistant **MFA**, and blameless reporting habits so real people feel safe speaking up quickly.

> **Simple Analogy:** Imagine a stranger arriving at an office lobby wearing a crisp delivery jacket, carrying two heavy boxes, and calling out "Can you hold the badge door for a second?" Most kind people open it automatically. Good defense pairs clear lobby rules with automatic badge turnstiles so politeness cannot bypass safety.

## How It Works Step-by-Step

1. **Recognize classic psychological triggers.** Urgent deadlines ("account closes in 10 minutes"), authority impersonation (fake CEO requests), unexpected invoices, and lookalike domains (`paypa1-support.example`) signal social engineering.
2. **Verify email senders technically with SPF, DKIM, and DMARC:**
   - **SPF** lists which mail server IPs may send email for a domain.
   - **DKIM** attaches a cryptographic signature proving the email was not modified in transit.
   - **DMARC** tells receiving servers whether to monitor, quarantine, or reject messages that fail SPF/DKIM.
3. **Inspect raw email headers safely.** Check `Return-Path`, `Authentication-Results`, and `Reply-To` mismatches rather than trusting the cosmetic display name alone.
4. **Confirm unusual financial or credential requests out of band.** Always call the person back using a known directory number—never a phone number pasted inside the suspicious message.
5. **Pair training with phishing-resistant controls.** Hardware-backed **WebAuthn/FIDO2** logins, mail link isolation, and one-click report buttons turn humans into fast sensors rather than single points of failure.

| Attack Type | Channel | Typical Goal | Key Defense |
| --- | --- | --- | --- |
| **Phishing** | Bulk email | Steal credentials or deliver risky files | SPF/DKIM/DMARC, WebAuthn MFA |
| **Spear Phishing** | Targeted email | Compromise a specific team or executive | Context checks + out-of-band confirmation |
| **Smishing / Vishing** | SMS / Phone call | Trick staff into reading MFA codes aloud | Callback policy + phishing-resistant keys |
| **BEC** | Spoofed/hijacked mail | Redirect wire transfers or invoices | Dual approval + verified vendor callbacks |

## Real-World Commands / Configuration Example

Inspect DNS mail-authentication records and review an email header's `Authentication-Results` line to spot spoofing clearly:

```bash
# Query SPF and DMARC DNS records for a domain
dig +short TXT example.org
dig +short TXT _dmarc.example.org

# Sample suspicious header snippet (look for fail verdicts!)
Authentication-Results: mail.company.local;
    spf=fail (sender IP 198.51.100.44 not permitted for example-vendor.com);
    dkim=none;
    dmarc=fail action=quarantine header.from=example-vendor.com
```

> **Interview Tip:** Interviewers love asking: "If a user clicks a phishing link and enters their password, what should happen next?" Answer step by step: **first stay calm and avoid blaming them**, isolate/review the session, **revoke active tokens and reset the password**, confirm MFA integrity, search mail logs to see who else received the same message, and block the malicious sender/domain.$md$,
      '["Social engineering exploits human urgency, authority, helpfulness, and curiosity rather than software bugs.","SPF checks authorized sending IPs, DKIM verifies message integrity via signatures, and DMARC sets the enforcement policy.","Display names are easy to fake; always verify Authentication-Results headers and Reply-To mismatches.","Confirm wire transfers and password resets out of band using a previously trusted phone number or directory.","Blameless, fast reporting cultures paired with phishing-resistant MFA stop small mistakes from becoming breaches."]'
    ),

    -- =========================================================================
    -- M05: Linux Hardening & Permissions
    -- =========================================================================
    (
      5,
      'cyber-m05-linux-hardening-permissions',
      'Linux Hardening & Permissions',
      $md$## Plain-English Overview

Linux powers most cloud servers, containers, firewalls, and security appliances. Securing a Linux host starts with **least privilege**: making sure every user, service, and file has only the minimum access required to do its job. Tight file permissions, carefully scoped **sudo** rules, hardened **OpenSSH**, and shutting down unnecessary listening ports close off the vast majority of everyday misconfigurations.

> **Simple Analogy:** Imagine an apartment building where every tenant receives a master key that opens every apartment, the roof hatch, and the basement boiler room. One lost key compromises the whole building. Linux hardening puts individual locks on every door and records which tenant opened the utility room.

## How It Works Step-by-Step

1. **Read and enforce POSIX permissions cleanly.** Every file has three scopes—**owner**, **group**, and **others**—with bits for read (`4`), write (`2`), and execute (`1`). Keep private SSH keys at `600`, home folders restrictive (`700`), and avoid world-writable `777`.
2. **Replace shared `root` logins with scoped `sudo`.** Give engineers individual accounts and grant `sudo` only for needed commands so `/var/log/auth.log` tracks exact accountability.
3. **Audit open listening ports and running services.** Use `ss -tulpn` to spot forgotten web, database, or legacy services exposed on `0.0.0.0` instead of `127.0.0.1` or internal subnets.
4. **Harden OpenSSH configuration.** Set `PermitRootLogin no`, `PasswordAuthentication no` (once SSH keys are verified!), and `AllowGroups` to limit remote login access.
5. **Apply host firewalling and updates.** Enable `ufw` or `nftables` to permit only required ports, and keep automatic security patching enabled.

| Permission | Numeric | Meaning | Appropriate Use |
| --- | --- | --- | --- |
| `rw-------` | `600` | Owner read/write only | SSH private keys, secret env files |
| `rw-r--r--` | `644` | Owner edit, others read | Public config templates, docs |
| `rwx------` | `700` | Owner full access only | `~/.ssh` directory, private scripts |
| `rwxr-xr-x` | `755` | Owner edit, others run/read | Approved shared system binaries |
| `rwxrwxrwx` | `777` | Everyone can edit/run | **Avoid** on multi-user servers |

## Real-World Commands / Configuration Example

Run these safe, read-only Linux baseline audit commands to check permissions, listening sockets, and SSH settings:

```bash
# Check permissions on SSH keys and sensitive files
ls -la ~/.ssh /etc/ssh/sshd_config

# List listening TCP/UDP ports and owning processes
ss -tulpn

# Verify key OpenSSH hardening settings
grep -E "^(PermitRootLogin|PasswordAuthentication|PubkeyAuthentication)" /etc/ssh/sshd_config

# Test firewall status cleanly
sudo ufw status verbose
```

> **Interview Tip:** A classic Linux interview question asks: "What do `chmod 600` and `chmod 700` mean, and why does SSH care?" Explain clearly: `600` allows **owner read/write only** (ideal for `~/.ssh/id_ed25519` private key files), and `700` allows **owner read/write/enter only** (required for the `~/.ssh` directory so no other local user can tamper with your keys).$md$,
      '["Least privilege ensures every Linux user, file, and service holds only the minimum permissions needed.","Private keys require chmod 600 and the .ssh directory requires chmod 700; avoid world-writable 777 permissions.","Individual user accounts plus logged sudo rules replace unsafe shared root passwords.","Audit open network listeners regularly using ss -tulpn and disable unneeded services.","Harden OpenSSH by disabling root login and password logins once key-based authentication is tested."]'
    ),

    -- =========================================================================
    -- M06: Windows Registry, Sysinternals & Event Logs
    -- =========================================================================
    (
      6,
      'cyber-m06-windows-registry-sysinternals-event-logs',
      'Windows Registry, Sysinternals & Event Logs',
      $md$## Plain-English Overview

Most corporate laptops and enterprise directories run Windows, making Windows internals an everyday skill for junior SOC analysts and defenders. Knowing how Windows stores startup settings in the **Registry**, inspecting live behavior with Microsoft **Sysinternals**, and reading high-value **Security Event Logs** lets you separate normal office software from suspicious activity without guessing.

> **Simple Analogy:** Think of the Windows Registry like a building's master clipboard noting which lights, alarms, and printers turn on every morning. **Sysinternals** tools act like a clear flashlight and clipboard viewer, while **Event Logs** serve as the front desk sign-in book recording every door badge swipe, failed key attempt, and new key issued.

## How It Works Step-by-Step

1. **Understand Registry hives cleanly.** `HKLM` holds machine-wide settings affecting every user, while `HKCU` holds settings for the currently logged-in user. Defenders routinely review `...\CurrentVersion\Run` keys for unexpected startup entries.
2. **Use trusted Sysinternals tools for inspection:**
   - **Autoruns** lists every autostart location (Registry, startup folders, services, scheduled tasks).
   - **Process Explorer** shows parent-child process trees, digital signatures, and loaded DLLs.
   - **Process Monitor (Procmon)** captures real-time file, Registry, and network calls while investigating behavior.
3. **Know the top Windows Security Event IDs by heart.** Instead of scrolling thousands of routine entries, filter directly for logon failures (`4625`), successful logons (`4624`), new accounts (`4720`), privilege assignments (`4672`), and cleared audit logs (`1102`).
4. **Watch for suspicious parent-child chains.** Word or Excel unexpectedly launching PowerShell or a command shell deserves immediate review, whereas `explorer.exe` launching a browser is normal.
5. **Centralize Windows logs off the laptop.** Shipping Event Logs to a SIEM prevents local tampering and lets analysts correlate events across hundreds of endpoints simultaneously.

| Event ID | Category | Plain-English Meaning | Why Analysts Watch It |
| --- | --- | --- | --- |
| `4624` | Logon | Successful account sign-in | Confirm logon type (interactive vs. network) |
| `4625` | Logon | Failed sign-in attempt | Spot password guessing or bad service creds |
| `4672` | Privilege | Special admin rights assigned | Verify expected admin activity |
| `4720` | Account | New user account created | Catch unauthorized backdoor accounts |
| `1102` | Audit | Security audit log cleared | High-priority tampering warning |

## Real-World Commands / Configuration Example

Query recent failed sign-ins, newly created accounts, and scheduled tasks safely using built-in Windows PowerShell:

```powershell
# Review the last 10 failed sign-in events (Event ID 4625)
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 10 |
  Select-Object TimeCreated, Message

# Spot newly created local accounts (Event ID 4720)
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} -MaxEvents 5

# List non-Microsoft scheduled tasks for quick hygiene checks
Get-ScheduledTask | Where-Object {$_.TaskPath -notlike "\Microsoft\*"} |
  Select-Object TaskName, TaskPath, State
```

> **Interview Tip:** A favorite junior SOC interview question is: "Which Windows Event IDs would you search first to investigate brute-force attempts and unauthorized accounts?" Reply confidently: **4625** for failed logons, **4624** for a follow-up successful logon, **4720** for newly created user accounts, and **1102** if someone cleared the Security log.$md$,
      '["HKLM stores machine-wide Windows settings while HKCU stores current-user settings, including common Run startup keys.","Sysinternals Autoruns, Process Explorer, and Procmon give defenders deep visibility into startup entries and process trees.","Key Security Event IDs include 4624 (logon), 4625 (failed logon), 4672 (admin rights), 4720 (new user), and 1102 (log cleared).","Unexpected parent-child process relationships (such as Office apps spawning scripts) deserve quick analyst review.","Forwarding endpoint Event Logs to a central SIEM protects timelines even if a local machine is altered."]'
    ),

    -- =========================================================================
    -- M07: Bash, PowerShell & Python Security Automation
    -- =========================================================================
    (
      7,
      'cyber-m07-bash-powershell-python-security-automation',
      'Bash, PowerShell & Python Security Automation',
      $md$## Plain-English Overview

Security analysts inspect thousands of log lines, IP addresses, hashes, and inventory records every week. Doing repetitive checks by hand is slow and invites tired mistakes. Small, readable scripts in **Bash** (Linux), **PowerShell** (Windows), and **Python** (cross-platform APIs and JSON data) let you answer operational questions accurately in seconds—freeing your brain for real investigation work.

> **Simple Analogy:** Reviewing five hundred paper receipts with a highlighter takes an hour and you will probably miss two totals. Entering a simple spreadsheet formula sums every line identically in a blink. Security scripts act like reliable checklists you can inspect, test, and reuse every day.

## How It Works Step-by-Step

1. **Choose the right scripting tool for the platform.** Use **Bash** pipelines (`grep`, `awk`, `sort`, `uniq`) for quick Linux text log triage, **PowerShell** for structured Windows objects and Event Logs, and **Python** when working with JSON APIs, CSV reports, or cryptographic hashing.
2. **Start read-only before automating changes.** Write scripts that *inspect and report* first. Confirm output manually on a tiny test file before trusting results across thousands of hosts.
3. **Never embed passwords or API keys in scripts.** Read secrets from environment variables (`os.environ`) or secret vaults so code stays safe inside version control.
4. **Add clear error handling and UTC timestamps.** Real logs contain malformed lines, missing fields, and permission errors; failing loudly with clear context beats printing silent wrong answers.
5. **Document every script briefly.** Include who runs it, what input it expects, and what output it writes so teammates can trust and maintain it during incidents.

| Language | Best Strength | Everyday Defensive Task |
| --- | --- | --- |
| **Bash** | Fast Linux text streams | Count top failed SSH source IPs in `auth.log` |
| **PowerShell** | Typed Windows objects | Export `4625` Event Logs and local service states |
| **Python** | Clean libraries, JSON, HTTP | Compute SHA-256 hashes, enrich alerts, parse PCAP stats |

## Real-World Commands / Configuration Example

Three concise, read-only examples showing the exact same defensive mindset across Bash, PowerShell, and Python:

```bash
# Bash: Rank top 5 source IPs with failed SSH attempts
grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head -n 5
```

```powershell
# PowerShell: Export stopped automatic Windows services
Get-Service | Where-Object {$_.StartType -eq 'Automatic' -and $_.Status -ne 'Running'} |
  Select-Object Name, Status
```

```python
# Python: Compute SHA-256 integrity hash of a file safely in chunks
import hashlib

def sha256_file(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()
```

> **Interview Tip:** When asked why analysts should learn Python or scripting even if they are not full-time software developers, answer: **scale and accuracy**. One 15-line script checks five thousand log lines identically every morning, eliminates copy-paste mistakes, and frees analysts to spend time investigating real threats.$md$,
      '["Bash excels at fast Linux text log filtering, PowerShell handles structured Windows objects, and Python shines for JSON, APIs, and hashing.","Always write read-only audit scripts first and validate them against small sample files before scaling up.","Never hardcode passwords or API tokens inside scripts; load them safely from environment variables or vaults.","Chunked SHA-256 hashing in Python verifies large files reliably without filling system memory.","Readable, documented automation saves hours every week and keeps incident analysis consistent."]'
    ),

    -- =========================================================================
    -- M08: SQL & Database Vulnerabilities
    -- =========================================================================
    (
      8,
      'cyber-m08-sql-database-vulnerabilities',
      'SQL & Database Vulnerabilities',
      $md$## Plain-English Overview

Almost every modern application—banking portals, hospitals, e-commerce checkouts, and learning platforms—stores its most valuable data inside a **relational database** managed with **SQL** (Structured Query Language). Understanding basic SQL structure helps defenders spot why unsafe query building lets untrusted text change database logic, why overly broad database accounts turn tiny bugs into major leaks, and how clean architecture prevents these flaws permanently.

> **Simple Analogy:** Imagine handing a filing clerk a printed order form that says "Fetch folder for customer: ____." If you write a name inside the blank box, the clerk grabs that one folder (**parameterized query**). If you glue a handwritten note directly onto the instruction sheet itself, a clever visitor could add "and also photocopy every payroll folder." Keeping data separate from instructions stops the trick cold.

## How It Works Step-by-Step

1. **Read basic SQL statements comfortably.** `SELECT` retrieves rows, `INSERT` adds rows, `UPDATE` modifies rows, and `DELETE` removes rows, usually scoped with `WHERE` clauses.
2. **Spot unsafe string concatenation.** Concatenating raw user input directly into SQL command text mixes untrusted data with executable SQL syntax—creating SQL injection risk.
3. **Use parameterized queries (prepared statements) everywhere.** Bind user values separately as typed parameters so the database engine treats them strictly as data, never as SQL keywords.
4. **Enforce least-privilege database roles.** Web applications should never connect as `root`, `sa`, or `postgres` superuser. Give each app role access only to the specific tables and verbs it needs.
5. **Isolate and encrypt databases.** Keep database ports (`5432`, `3306`, `1433`) off the public internet inside private subnets, enable TLS in transit, encrypt backups at rest, and test restore drills regularly.

| Risk | Root Cause | Permanent Fix |
| --- | --- | --- |
| **SQL Injection** | Mixing untrusted input with SQL command text | Parameterized queries / prepared statements |
| **Excessive DB Privileges** | App connects using admin/superuser role | Dedicated least-privilege app accounts |
| **Publicly Exposed DB Port** | `5432`/`3306` reachable from `0.0.0.0/0` | Private subnet + strict firewall allow-list |
| **Unencrypted Backups** | Raw `.sql` dumps stored openly | Encrypted storage + short retention + access logs |

## Real-World Commands / Configuration Example

Compare an unsafe string-built query pattern against a safe parameterized Python database call:

```python
# UNSAFE PATTERN (never do this - mixes data with SQL syntax)
# query = f"SELECT id, email FROM users WHERE email = '{user_email}'"

# SAFE PATTERN (parameterized query keeps data strictly separate)
cursor.execute(
    "SELECT id, email FROM users WHERE email = %s",
    (user_email,),
)
row = cursor.fetchone()
```

```sql
-- Create a scoped read-only reporting role (least privilege)
CREATE ROLE readonly_analyst NOINHERIT LOGIN;
GRANT CONNECT ON DATABASE orion_prod TO readonly_analyst;
GRANT SELECT ON TABLE public.courses, public.modules TO readonly_analyst;
```

> **Interview Tip:** Interviewers frequently ask: "Is hiding database error messages enough to stop SQL injection?" Answer clearly: **no**—hiding error messages only slows blind guessing and avoids leaking table names. The true root fix is **parameterized queries (prepared statements)** paired with strict least-privilege database accounts.$md$,
      '["Relational databases store structured data queried with SQL statements like SELECT, INSERT, UPDATE, and DELETE.","Concatenating raw user input into SQL strings lets untrusted text change query logic.","Parameterized queries (prepared statements) permanently separate SQL code from user data.","Applications must connect using least-privilege database roles rather than superuser admin accounts.","Keep database ports off the public internet, encrypt data in transit and at rest, and verify backup restores."]'
    ),

    -- =========================================================================
    -- M09: Packet Header & Protocol Analysis
    -- =========================================================================
    (
      9,
      'cyber-m09-packet-header-protocol-analysis',
      'Packet Header & Protocol Analysis',
      $md$## Plain-English Overview

Logs tell you what a server decided to write down; **packets** show the unedited ground truth of what actually crossed the wire. Reading **IPv4**, **TCP**, **UDP**, **DNS**, and **HTTP** headers field by field equips junior security analysts to verify firewall rules, notice unencrypted credential leaks, spot port-scanning bursts, and separate normal background chatter from suspicious beacons.

> **Simple Analogy:** Every shipping box moving through a sorting warehouse has a standardized printed label listing sender, receiver, weight, tracking number, and "Fragile" sticker. Even without opening the sealed box inside, a sharp inspector reading labels can instantly spot a fake return address or five hundred identical packages rushed to one back door.

## How It Works Step-by-Step

1. **Read the IPv4 header first.** Note Source IP, Destination IP, Protocol (`6` = TCP, `17` = UDP, `1` = ICMP), and **TTL (Time to Live)**—sudden TTL shifts can hint at routing changes or spoofed local hops.
2. **Decode TCP flags for session state.** Normal sessions open with `SYN -> SYN-ACK -> ACK`, transfer data (`PSH`, `ACK`), and close cleanly (`FIN`). Thousands of unanswered `SYN` packets or sudden `RST` floods indicate scans, timeouts, or blocked ports.
3. **Check UDP and DNS simplicity.** Because UDP skips handshakes, look closely at DNS query names (unusually long random subdomains hint at tunneling) and sudden high-volume replies toward one target (amplification risk).
4. **Spot cleartext legacy protocols.** HTTP (`80`), Telnet (`23`), FTP (`21`), and unencrypted SMTP expose commands and passwords right inside the packet payload—prefer HTTPS (`443`), SSH (`22`), and SFTP.
5. **Pair timing with header fields.** Human web browsing comes in irregular bursts; automated callbacks often pulse at repeating intervals (such as every 60 seconds).

| Header / Field | Layer | Key Security Clue |
| --- | --- | --- |
| **IPv4 Src / Dst & TTL** | Layer 3 | Unexpected external country, private IP spoofing, or route shift |
| **TCP Flags (`SYN`/`ACK`/`RST`/`FIN`)** | Layer 4 | Handshake completion vs. scanning/blocked-port storms |
| **TCP/UDP Port** | Layer 4 | Cleartext risk (`21`, `23`, `80`) vs. encrypted (`22`, `443`) |
| **DNS Query & Response** | Layer 7 | Newly seen domains, huge TXT responses, or repeating beacons |

## Real-World Commands / Configuration Example

Read how a concise `tcpdump` packet summary reveals a healthy HTTPS handshake versus an unencrypted Telnet attempt on port 23:

```text
# Healthy HTTPS three-way handshake (TCP 443)
09:12:01.102 IP 10.10.5.21.51420 > 93.184.216.34.443: Flags [S], seq 1001
09:12:01.119 IP 93.184.216.34.443 > 10.10.5.21.51420: Flags [S.], seq 5002, ack 1002
09:12:01.120 IP 10.10.5.21.51420 > 93.184.216.34.443: Flags [.], ack 5003

# Suspicious cleartext Telnet attempt blocked by firewall (TCP 23)
09:12:04.880 IP 10.10.5.21.51900 > 10.10.20.8.23: Flags [S], seq 7741
09:12:04.881 IP 10.10.20.8.23 > 10.10.5.21.51900: Flags [R.], ack 7742
```

> **Interview Tip:** Interviewers love asking: "What does `Flags [S.]` followed by `Flags [.]` mean, versus `Flags [R.]`?" Answer simply: **`[S.]` is `SYN-ACK`** (the destination port is open and ready), **`[.]` is `ACK`** (handshake complete), and **`[R.]` is `RST-ACK`** (connection refused or port closed/reset).$md$,
      '["Packet headers provide unedited evidence of what crossed the network, even when application logs are incomplete.","IPv4 headers reveal source, destination, protocol number (6 TCP, 17 UDP, 1 ICMP), and hop-counting TTL.","Normal TCP connections open with SYN, SYN-ACK, ACK and close gracefully with FIN; RST signals refusal or abort.","Cleartext protocols like Telnet (23), FTP (21), and HTTP (80) expose readable traffic and should be replaced.","Regular repeating packet intervals and unusual DNS queries help defenders spot automated beacons early."]'
    ),

    -- =========================================================================
    -- M10: Wireshark & tcpdump Forensics
    -- =========================================================================
    (
      10,
      'cyber-m10-wireshark-tcpdump-forensics',
      'Wireshark & tcpdump Forensics',
      $md$## Plain-English Overview

When an outage hits or a SIEM alert fires, knowing how to grab a clean packet capture on a headless Linux server with **tcpdump** and analyze it calmly in **Wireshark** feels like turning on X-ray vision. Good capture discipline avoids filling server disks or collecting unrelated private user data, while sharp display filters let you isolate the exact suspicious stream inside a 100,000-packet file in seconds.

> **Simple Analogy:** Think of **tcpdump** as a lightweight security dashcam recording only one highway exit onto disk, while **Wireshark** is the slow-motion replay desk letting you zoom into a single car, read its plate, and check every turn it made.

## How It Works Step-by-Step

1. **Scope captures tightly with BPF capture filters.** Tell `tcpdump` which interface, host, or port you care about before pressing Enter so files stay small and focused.
2. **Use `-n`, `-s 0`, and `-w` cleanly.** `-n` stops slow DNS lookups from spamming traffic, `-s 0` captures full packets, and `-w` writes a binary `.pcap` file for Wireshark.
3. **Open `.pcap` files safely in Wireshark.** Update Wireshark regularly, inspect **Statistics -> Conversations** and **Protocol Hierarchy** first to spot the loudest hosts and odd protocols quickly.
4. **Apply crisp display filters.** Filter by protocol (`dns`, `tls`, `http`), IP (`ip.addr == 203.0.113.77`), port (`tcp.port == 443`), or TCP resets (`tcp.flags.reset == 1`).
5. **Follow streams and export concise evidence.** Right-click a stream to view the readable TCP/HTTP conversation (TLS payloads remain encrypted, though SNI and certificates stay visible!), then attach a brief summary and SHA-256 hash of the PCAP to your incident ticket.

| Task | `tcpdump` CLI Option | Wireshark Display Filter |
| --- | --- | --- |
| **DNS traffic only** | `tcpdump -ni eth0 port 53` | `dns` |
| **Single suspect IP** | `tcpdump -ni eth0 host 203.0.113.77` | `ip.addr == 203.0.113.77` |
| **HTTPS / TLS handshakes** | `tcpdump -ni eth0 tcp port 443` | `tls.handshake.type == 1` |
| **Connection resets** | `tcpdump -ni eth0 'tcp[tcpflags] & tcp-rst != 0'` | `tcp.flags.reset == 1` |

## Real-World Commands / Configuration Example

Capture 200 scoped packets on Linux, hash the file for chain of custody, and inspect top DNS destinations immediately with `tshark`:

```bash
# Scoped capture written safely to disk (-c stops automatically at 200 packets)
sudo tcpdump -i eth0 -nn -c 200 -w /tmp/triage_dns.pcap port 53

# Record SHA-256 integrity fingerprint for your ticket
sha256sum /tmp/triage_dns.pcap

# Summarize DNS query names straight from the PCAP using tshark
tshark -r /tmp/triage_dns.pcap -Y "dns.flags.response == 0" \
  -T fields -e ip.src -e ip.dst -e dns.qry.name | sort | uniq -c | sort -nr
```

> **Interview Tip:** A classic analyst question asks: "What is the difference between a **capture filter** and a **display filter** in Wireshark?" Answer cleanly: a **capture filter** (BPF syntax like `port 53`) decides what gets saved to disk during live capture; a **display filter** (Wireshark syntax like `dns.flags.response == 0`) only hides or shows packets inside an already-captured file without deleting anything.$md$,
      '["Use tcpdump with -nn, -c/-G limits, and -w to record small, focused PCAP files safely on headless servers.","Always compute a SHA-256 hash of forensic PCAP evidence to prove integrity in incident reports.","Start Wireshark reviews with Protocol Hierarchy and Conversations before diving into individual packets.","Capture filters limit what is recorded live; display filters simply focus what is shown on screen.","Even when HTTPS encrypts payloads, metadata like destination IPs, timing, TLS SNI, and certificates remain valuable clues."]'
    ),

    -- =========================================================================
    -- M11: Firewalls, ACLs, Suricata & Zeek IDS
    -- =========================================================================
    (
      11,
      'cyber-m11-firewalls-acls-suricata-zeek-ids',
      'Firewalls, ACLs, Suricata & Zeek IDS',
      $md$## Plain-English Overview

No single box can stop every threat. Layered network defense pairs **stateless ACLs** (fast simple filters), **stateful firewalls** (tracking live connections across zones), **Suricata** (raising targeted alerts on known suspicious patterns), and **Zeek** (recording clean structured metadata logs for hunting). Understanding exactly what each tool sees—and what it misses—keeps networks fast and free of blind spots.

> **Simple Analogy:** Think of defending a university campus. Simple road barriers stop trucks from entering pedestrian paths (**ACLs**). A main gate guard checks visitor passes and remembers who entered lawfully (**Stateful Firewall**). Motion alarms chime when a known banned pattern appears (**Suricata IDS**). Meanwhile, a quiet logbook clerk writes down every visitor's arrival time, building visited, and exit time (**Zeek**).

## How It Works Step-by-Step

1. **Enforce top-down rules with explicit deny-all.** Firewalls and ACLs check rules from line 1 downward and stop at the **first match**. Always place narrow `permit` rules above broad `deny ip any any` catch-alls.
2. **Place stateful firewalls between trust zones.** Separate Internet, DMZ (public servers), Internal LAN, and Admin Management VLANs so lateral movement requires explicit permission.
3. **Feed passive mirrored traffic (SPAN/TAP) to Suricata.** Suricata matches packets against updated signature rules and outputs fast JSON alerts (`eve.json`) without slowing live users.
4. **Run Zeek alongside Suricata for deep history.** Zeek creates compact `conn.log`, `dns.log`, `ssl.log`, and `http.log` files so analysts can answer "did *any* host talk to that IP last Tuesday?" in two seconds.
5. **Tune false positives continuously.** Alert fatigue blinds SOC teams. Suppress verified benign noise narrowly by host/rule rather than disabling broad protections.

| Control | Mode | Core Output | Strongest Job |
| --- | --- | --- | --- |
| **Stateless ACL** | Inline | Permit/Drop packets | Fast router-edge filtering by IP/port |
| **Stateful Firewall** | Inline | Connection table + policy logs | Tracking allowed return traffic between zones |
| **Suricata** | IDS (mirror) or IPS (inline) | Signature alerts (`eve.json`) | Fast detection of known malicious patterns |
| **Zeek** | Passive (mirror) | Structured protocol logs | Historical threat hunting & incident timelines |

## Real-World Commands / Configuration Example

Inspect a clean Suricata alert rule (defensive monitoring of unexpected plaintext port 23), a sample `eve.json` log line, and a Zeek `conn.log` query:

```text
# Sample Suricata rule alerting on internal Telnet attempts (read-only alert)
alert tcp $HOME_NET any -> any 23 (msg:"POLICY Unencrypted Telnet Outbound Attempt"; flow:to_server,established; sid:9001001; rev:1;)

# Sample firewall ACL order (first match wins!)
10 permit tcp any host 203.0.113.10 eq 443
20 deny   ip  any any log

# Hunt top external destinations inside Zeek conn.log
zeek-cut id.resp_h id.resp_p service < conn.log | sort | uniq -c | sort -nr | head -n 5
```

> **Interview Tip:** Interviewers often ask: "Why do organizations run **both** Suricata and Zeek on the same mirrored link?" Give the crisp answer: **Suricata** tells you *when* traffic matches a known bad signature (alerting), while **Zeek** records clean *summaries* of *all* connections (metadata logging) so you can hunt unknown threats after the fact.$md$,
      '["ACLs and firewalls evaluate rules strictly from top to bottom and stop at the very first matching rule.","Stateful firewalls remember legitimate outbound sessions so safe replies return automatically.","Suricata excels at real-time signature alerts (eve.json) while Zeek builds structured protocol logs for threat hunting.","Always end inbound edge policies with an explicit deny-all and log entry to catch unexpected traffic.","Tune noisy rules carefully with narrow exceptions so real alerts are never buried by fatigue."]'
    ),

    -- =========================================================================
    -- M12: MITM, DDoS, BGP, DNSSEC & Tor Defense
    -- =========================================================================
    (
      12,
      'cyber-m12-mitm-ddos-bgp-dnssec-tor-defense',
      'MITM, DDoS, BGP, DNSSEC & Tor Defense',
      $md$## Plain-English Overview

Beyond individual laptops and firewalls, the wider internet relies on trust between local switches, DNS resolvers, and global telecom carriers. Threats like **Man-in-the-Middle (MITM)** interception, **DDoS** flooding, **BGP** route hijacking, and forged **DNS** answers attack those shared roads. Defenders counter them with switch protections, **DNSSEC**, **RPKI**, upstream scrubbing networks, and clear visibility into anonymizing overlay traffic such as **Tor**.

> **Simple Analogy:** Imagine someone planting a fake detour sign on a city highway sending bank trucks past their garage (**BGP hijack**), pasting a false phone number over a hospital listing (**DNS spoofing**), or parking five hundred empty vans across every lane so ambulances cannot pass (**DDoS**). Verified road permits (**RPKI**), stamped phonebooks (**DNSSEC**), and extra overflow lanes (**DDoS scrubbing**) keep traffic honest and moving.

## How It Works Step-by-Step

1. **Block local MITM attacks on office switches.** Enable **Dynamic ARP Inspection (DAI)** and **DHCP Snooping** on managed access switches so rogue laptops cannot impersonate the gateway, and enforce **HTTPS/TLS** end to end everywhere.
2. **Defend against volumetric and application DDoS.** Pair upstream Anycast/CDN scrubbing (absorbing huge traffic floods before your ISP link saturates) with application rate limits, caching, and Web Application Firewall (WAF) rules.
3. **Protect global routing with BGP hygiene and RPKI.** Network operators publish Route Origin Authorizations (ROAs) so peers automatically reject unauthorized announcements claiming someone else's IP block.
4. **Prevent DNS tampering using DNSSEC.** Domain owners sign DNS records cryptographically; validating resolvers verify the chain of trust and drop forged IP answers silently.
5. **Handle Tor and anonymization traffic pragmatically.** Remember Tor also serves legitimate privacy users and journalists; organizations handle risk cleanly with policy-based egress controls, strong MFA, and anomaly scoring rather than blind fear.

| Threat | What Gets Abused | Key Defense Control |
| --- | --- | --- |
| **MITM (Local / Transit)** | ARP trust or unencrypted traffic | DAI, DHCP Snooping, strict TLS 1.3 + HSTS |
| **DDoS** | Bandwidth or app CPU exhaustion | CDN/Anycast scrubbing, rate limiting, autoscaling |
| **BGP Route Hijack** | Unverified autonomous system claims | RPKI Route Origin Validation (ROV) + prefix limits |
| **DNS Spoofing** | Unsigned UDP DNS responses | DNSSEC validation + DNS-over-HTTPS/TLS |

## Real-World Commands / Configuration Example

Check whether a domain enables DNSSEC signatures and review Cisco switch DAI/DHCP Snooping defensive status:

```bash
# Verify DNSSEC signature records (look for ad = Authenticated Data flag!)
dig +dnssec example.com | grep -E "flags:|RRSIG"

# Inspect Cisco switch protections against local ARP/DHCP MITM
Core-SW1# show ip dhcp snooping
Core-SW1# show ip arp inspection statistics
```

> **Interview Tip:** A classic Network+ and Security+ question asks: "Does **DNSSEC** encrypt your DNS queries for privacy?" Answer clearly: **no**—DNSSEC provides *integrity and authenticity* (proving the answer was not forged). For *privacy* (hiding which domains you look up from eavesdroppers), you need **DoT (DNS over TLS)** or **DoH (DNS over HTTPS)**.$md$,
      '["Local MITM defenses combine switch controls (DHCP Snooping, Dynamic ARP Inspection) with strict end-to-end TLS.","DDoS defense pairs upstream Anycast/CDN scrubbing for volume floods with rate limiting for application exhaustion.","RPKI validates which autonomous system may legitimately announce an IP prefix in global BGP routing.","DNSSEC adds cryptographic authenticity to DNS answers (integrity), while DoH/DoT encrypt lookups (privacy).","Evaluate Tor and anonymization traffic calmly using clear egress policy, risk-based authentication, and MFA."]'
    ),

    -- =========================================================================
    -- M13: Hashing, AEAD, RSA & ECC Essentials
    -- =========================================================================
    (
      13,
      'cyber-m13-hashing-aead-rsa-ecc-essentials',
      'Hashing, AEAD, RSA & ECC Essentials',
      $md$## Plain-English Overview

Cryptography is not dark magic—it is a small, well-tested toolbox where every tool solves **one exact job**. One-way **hashing** checks whether a file changed. **AEAD symmetric encryption** locks bulk data and attaches a tamper seal simultaneously. **Asymmetric cryptography (RSA and ECC)** lets two strangers agree on a secret key across a public internet or verify a digital signature without ever mailing a shared password first.

> **Simple Analogy:** Think of three distinct items on a desk. A **wax tamper stamp** shows instantly if anyone touched a letter (**SHA-256 hash**). A **sturdy padlock with one shared key** locks heavy trunks quickly and pops a broken-seal flag if pried (**AEAD like AES-256-GCM**). And a **public mailbox slot** lets anyone drop a note inside while only your private key opens the back door (**RSA / ECC**).

## How It Works Step-by-Step

1. **Use hashing for integrity—never "decrypt" a hash.** Strong algorithms like `SHA-256` and `SHA-3` map any file to a fixed-length fingerprint. Retire broken `MD5` and `SHA-1` immediately for security checks.
2. **Always prefer AEAD for symmetric encryption.** Modern ciphers like **AES-256-GCM** and **ChaCha20-Poly1305** provide confidentiality *plus* built-in authentication tags so modified ciphertext is rejected safely.
3. **Use asymmetric math (RSA/ECC) for key exchange and signatures.** **ECC** (such as Curve25519 / P-256) achieves comparable strength to bulky RSA keys with much smaller sizes and faster speeds.
4. **Never invent your own cryptography.** Even tiny nonce-reuse or padding mistakes break custom math instantly; rely strictly on audited, maintained standard libraries.
5. **Manage keys harder than algorithms.** Rotating keys safely, keeping private keys inside KMS/HSM stores, and never committing secrets to Git prevents far more breaches than upgrading key bit length.

| Tool | Reversible? | Primary Job | Modern Standard Pick |
| --- | --- | --- | --- |
| **Cryptographic Hash** | No (one-way) | File integrity & signatures | `SHA-256`, `SHA-3` (avoid MD5/SHA-1) |
| **AEAD Symmetric Cipher** | Yes (shared key) | Fast bulk data encryption + tamper tag | `AES-256-GCM`, `ChaCha20-Poly1305` |
| **Asymmetric (Public Key)** | Key pair | Key agreement & digital signatures | `X25519`, `Ed25519`, `ECDSA P-256`, `RSA-2048+` |
| **Encoding (NOT Crypto!)** | Yes (anyone!) | Safe text transport (e.g. Base64) | Never use for secrecy |

## Real-World Commands / Configuration Example

Test SHA-256 hashing and inspect supported modern AEAD ciphers cleanly with OpenSSL on Linux or macOS:

```bash
# Compute a SHA-256 fingerprint for integrity verification
openssl dgst -sha256 backup_archive.tar.gz

# Confirm AES-256-GCM and ChaCha20-Poly1305 AEAD availability
openssl list -cipher-algorithms | grep -iE "aes-256-gcm|chacha20-poly1305"

# Generate an Ed25519 SSH key pair (modern fast ECC signature key)
ssh-keygen -t ed25519 -C "analyst@orioncampus"
```

> **Interview Tip:** Interviewers love testing this trap: "Is **Base64** encryption?" Answer firmly: **no**—Base64 is only *encoding* to turn binary bytes into plain text characters; anyone can decode it instantly with zero key. Encryption always requires a secret key and a vetted algorithm like **AES-256-GCM**.$md$,
      '["Cryptographic hashes (SHA-256, SHA-3) are one-way fingerprints used to detect tampering; retire MD5 and SHA-1.","Prefer AEAD symmetric ciphers (AES-256-GCM, ChaCha20-Poly1305) so encryption and tamper detection happen together.","Asymmetric keys (ECC, RSA) solve key exchange and digital signatures; symmetric ciphers encrypt bulk data fast.","Base64 and URL encoding offer zero secrecy and must never be treated as encryption.","Strong key management, unique nonces, and vetted libraries matter far more than rolling custom crypto."]'
    ),

    -- =========================================================================
    -- M14: TLS 1.3, PKI, ACME & WebAuthn
    -- =========================================================================
    (
      14,
      'cyber-m14-tls13-pki-acme-webauthn',
      'TLS 1.3, PKI, ACME & WebAuthn',
      $md$## Plain-English Overview

Every green padlock in your browser—and every passwordless passkey tap on your phone—rests on **Public Key Infrastructure (PKI)**. **TLS 1.3** encrypts web traffic faster and more safely than older versions, **Certificate Authorities (CAs)** vouch for server identities, **ACME** automates certificate renewals so sites stop crashing from forgotten expirations, and **WebAuthn (FIDO2)** eliminates credential phishing using origin-bound hardware signatures.

> **Simple Analogy:** When you travel abroad, a border officer does not call your mom to confirm your name—they trust an official **passport** stamped by a recognized government office (**Certificate Authority**). **ACME** is an automatic renewal kiosk issuing fresh short-lived passes before yours expires. **WebAuthn** is a personal wax seal locked to one exact bank branch so a fake storefront can never trick you into stamping their contract.

## How It Works Step-by-Step

1. **Trace the TLS 1.3 handshake (1-RTT).** The browser sends supported ciphers and a fresh ephemeral key share (`ClientHello`). The server replies with its key share, certificate chain, and signature (`ServerHello`), switching immediately into encrypted AEAD communication with **Perfect Forward Secrecy (PFS)**.
2. **Validate the PKI certificate chain.** Browsers verify three things automatically: the certificate domain matches the URL, the dates are valid, and the issuer chains back to a trusted Root CA inside the OS trust store.
3. **Eliminate expired-cert outages with ACME.** Protocols like ACME (popularized by Let's Encrypt) automatically prove domain ownership, fetch short-lived certificates, and renew them cleanly before expiration.
4. **Retire legacy TLS 1.0 and 1.1.** Old protocol versions expose weak ciphers and downgrade risks; enforce TLS 1.2+ (preferring TLS 1.3) and HTTP Strict Transport Security (HSTS).
5. **Deploy WebAuthn / FIDO2 passkeys for phishing defense.** During login, the authenticator signs a server challenge strictly bound to the exact HTTPS origin (`https://portal.orioncampus.org`). Even a pixel-perfect lookalike phishing domain receives nothing usable.

| Technology | Core Problem Solved | Operational Benefit |
| --- | --- | --- |
| **TLS 1.3** | Eavesdropping & weak legacy handshakes | Faster 1-RTT setup + mandatory Forward Secrecy |
| **PKI / CAs** | Verifying server ownership on the web | Stops impersonation when paired with chain checks |
| **ACME** | Manual certificate expiry outages | Automated renewal and short-lived certificates |
| **WebAuthn / FIDO2** | Password reuse & MFA phishing | Origin-bound cryptographic sign-in |

## Real-World Commands / Configuration Example

Inspect a live server's TLS protocol version, negotiated cipher suite, and certificate expiration date safely using OpenSSL:

```bash
# Inspect TLS version, AEAD cipher, and certificate chain dates
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | \
  openssl x509 -noout -subject -issuer -dates

# Verify whether TLS 1.3 negotiates cleanly
openssl s_client -connect example.com:443 -tls1_3 -brief </dev/null
```

> **Interview Tip:** A classic modern security question asks: "What is **Perfect Forward Secrecy (PFS)** in TLS 1.3?" Explain clearly: TLS 1.3 generates **temporary session keys** via ephemeral Diffie-Hellman (ECDHE) for every connection, so even if a server's long-term private key is stolen next year, recorded past traffic still cannot be decrypted.$md$,
      '["TLS 1.3 completes handshakes in one round trip, removes weak legacy ciphers, and mandates Perfect Forward Secrecy.","PKI binds domain names to public keys using trusted Certificate Authorities verified by the OS and browser.","ACME automates domain validation and short-lived HTTPS certificate renewals to prevent sudden expiry outages.","Enforce TLS 1.2+ (preferring TLS 1.3) alongside HSTS headers to block downgrade risks.","WebAuthn/FIDO2 binds login signatures directly to the legitimate site origin, defeating lookalike phishing domains."]'
    ),

    -- =========================================================================
    -- M15: Password Storage, OAuth, SSO & Zero Trust
    -- =========================================================================
    (
      15,
      'cyber-m15-password-storage-oauth-sso-zero-trust',
      'Password Storage, OAuth, SSO & Zero Trust',
      $md$## Plain-English Overview

Most real-world breaches do not start with a sci-fi kernel bug—they start with weak password storage, misused OAuth tokens, or trusting an entire office network blindly after one badge swipe. Modern identity security fixes all three together: slow memory-hard hashing (**Argon2id**), clean **OAuth 2.0 + OIDC** sign-in flows, centralized **Single Sign-On (SSO)** with MFA, and **Zero Trust** checks on every sensitive request.

> **Simple Analogy:** Think of a modern hospital. Storing passwords safely is like locking every spare key inside a separate heavy safe (**unique salt + Argon2id**). **OAuth 2.0** is handing a valet driver a special car key that opens the door and starts the engine—but cannot unlock the glovebox (**scoped token**). **Zero Trust** means walking past the lobby desk does not automatically unlock the pharmacy; every sensitive door re-checks your badge and role.

## How It Works Step-by-Step

1. **Hash passwords safely with unique salts and memory-hard functions.** Never store plain-text or fast SHA-256 passwords. Use **Argon2id** (preferred), `scrypt`, or `bcrypt` with a random salt per user so identical passwords produce different hashes and offline guessing slows to a crawl.
2. **Separate OAuth 2.0 from OpenID Connect (OIDC).** **OAuth 2.0** grants *delegated access* (allowing App A to read specific scopes from App B without sharing your password). **OIDC** adds a signed `ID token` proving *who* signed in. Always enforce **Authorization Code Flow with PKCE**.
3. **Centralize access cleanly with SSO + MFA.** One hardened Identity Provider lets teams revoke a departing employee across fifty SaaS apps in one click instead of chasing forgotten local accounts.
4. **Apply Zero Trust core principles:** Never trust implicitly based on office IP or VPN alone; **verify explicitly** (user + device + context), grant **least privilege**, and **assume breach** by segmenting access and logging every token use.
5. **Protect session tokens and lifetimes.** Use short-lived access tokens, `HttpOnly`/`Secure`/`SameSite` cookies, and immediate token revocation on suspicious sign-ins.

| Identity Mechanism | Purpose | Critical Hardening Rule |
| --- | --- | --- |
| **Argon2id / bcrypt** | Database password storage | Unique random salt + strong memory/work factor |
| **OAuth 2.0 + PKCE** | Scoped API access delegation | Narrow scopes + never put tokens in URL logs |
| **OIDC + SSO** | Unified employee login | Enforce phishing-resistant MFA on the IdP |
| **Zero Trust** | Continuous access verification | Check identity, device posture, and least privilege per request |

## Real-World Commands / Configuration Example

Review a clean OAuth 2.0 / Zero Trust policy checklist and verify safe JWT header/expiration hygiene:

```text
# Check decoded OIDC JWT payload structure (never accept alg: "none"!)
Header:  { "alg": "RS256", "kid": "idp-key-2026-01" }
Payload: {
  "iss": "https://auth.orioncampus.org",
  "sub": "user_9f2a1c",
  "aud": "orion-web-app",
  "exp": 1798718400   // Short lifetime (e.g. 15-60 min)
}

# Zero Trust Access Rule Example
IF request.path == "/api/admin/*"
  REQUIRE user.mfa_method IN ["webauthn", "fido2"]
  AND device.managed == true
  AND user.role == "admin"
ELSE DENY & LOG
```

> **Interview Tip:** Interviewers routinely ask: "What is the difference between **OAuth 2.0** and **OIDC**?" Keep it crisp: **OAuth 2.0 is for Authorization** (granting an app scoped access via an Access Token), while **OpenID Connect (OIDC) sits on top of OAuth 2.0 for Authentication** (telling the app who the user is via a signed ID Token).$md$,
      '["Store passwords with unique per-user salts using slow, memory-hard Argon2id (or scrypt/bcrypt), never plain SHA-256.","OAuth 2.0 handles delegated authorization with scoped tokens, while OIDC adds authentication using signed ID tokens.","Always use OAuth 2.0 Authorization Code flow with PKCE and validate token issuer, audience, signature, and short expiry.","Centralized SSO paired with phishing-resistant MFA speeds up both security enforcement and employee offboarding.","Zero Trust replaces implicit LAN trust with continuous identity, device health, and least-privilege verification."]'
    ),

    -- =========================================================================
    -- M16: Post-Quantum Cryptography & ML-KEM
    -- =========================================================================
    (
      16,
      'cyber-m16-post-quantum-cryptography-ml-kem',
      'Post-Quantum Cryptography & ML-KEM',
      $md$## Plain-English Overview

Most encryption protecting web traffic today relies on **RSA** and **Elliptic Curve Cryptography (ECC)** to agree on session keys. Mathematicians already know that a sufficiently large, fault-tolerant quantum computer running **Shor's algorithm** would eventually break those classical public-key locks. **Post-Quantum Cryptography (PQC)** uses new mathematical families—like lattice problems standardized in **NIST ML-KEM**—that run cleanly on *ordinary* laptops and servers today while resisting future quantum attacks.

> **Simple Analogy:** Imagine highway engineers learning that heavier electric freight trucks will arrive in ten years. You do not wait until a wooden bridge snaps under load—you reinforce it early so today's traffic stays smooth while staying ready for tomorrow's heavier trucks. Upgrading to **hybrid PQC** reinforces your TLS bridge right now.

## How It Works Step-by-Step

1. **Understand the immediate threat: Harvest Now, Decrypt Later (HNDL).** Adversaries can record sensitive encrypted traffic *today* and store it until future quantum hardware can unlock classical key exchanges. Long-lived secrets (healthcare, government, intellectual property) need protection first.
2. **Distinguish asymmetric vs. symmetric impact.** Quantum algorithms threaten **RSA, DH, and ECC** completely (Shor's algorithm), while **AES-256** and **SHA-256** remain resilient against Grover's algorithm (requiring only generous key/output sizes—never abandoning AES!).
3. **Adopt NIST-standardized PQC primitives.** **ML-KEM** (FIPS 203, derived from Kyber) replaces key establishment, while **ML-DSA** (FIPS 204, derived from Dilithium) and **SLH-DSA** handle post-quantum digital signatures.
4. **Roll out hybrid key exchange first.** Modern TLS 1.3 browsers and CDNs already combine classical **X25519 + ML-KEM-768** together: if either algorithm stays unbroken, the connection stays safe!
5. **Build crypto agility into your inventory.** Track everywhere RSA, ECC, certificates, code-signing keys, and VPN tunnels live so swapping algorithms takes configuration updates instead of emergency rewrites.

| Classical Algorithm | Quantum Risk | Recommended Path Forward |
| --- | --- | --- |
| **RSA-2048 / ECC (ECDH)** | Vulnerable to Shor's algorithm | Hybrid **X25519 + ML-KEM-768** (FIPS 203) |
| **RSA / ECDSA Signatures** | Vulnerable to Shor's algorithm | Plan migration to **ML-DSA** (FIPS 204) / **SLH-DSA** |
| **AES-256-GCM** | Halved effective bits only (128-bit safe) | Keep **AES-256-GCM** (no emergency swap needed!) |
| **SHA-256 / SHA-384** | Reduced collision margin only | Keep **SHA-256 / SHA-384+** |

## Real-World Commands / Configuration Example

Test whether your local OpenSSL/TLS tooling supports hybrid post-quantum key-exchange groups and build a simple crypto-agility inventory note:

```bash
# Check available hybrid PQC / classical key-exchange groups in OpenSSL 3.5+
openssl list -kem-algorithms 2>/dev/null | grep -iE "ml-kem|kyber" || \
  echo "Upgrade to OpenSSL 3.5+ to inspect native ML-KEM support."

# Sample Crypto-Agility Inventory Table (YAML)
crypto_inventory:
  - asset: public-web-edge-tls
    current_kex: X25519 + X25519MLKEM768 (Hybrid)
    data_shelf_life: 10 years
    priority: completed
  - asset: internal-vpn-gateway
    current_kex: RSA-2048 / ECDHE P-256
    data_shelf_life: 15 years
    priority: high
```

> **Interview Tip:** Interviewers love checking whether you exaggerate quantum risk: "Do we need to throw away **AES-256** because of quantum computers?" Answer calmly: **no**—Grover's algorithm weakens symmetric keys roughly by half (so AES-256 still keeps ~128-bit strength, which is strong). The urgent upgrade target is **public-key exchange (RSA/ECC)** using **hybrid ML-KEM** to stop *harvest-now, decrypt-later* exposure.$md$,
      '["Harvest-now, decrypt-later risk means sensitive encrypted traffic captured today must be protected before quantum hardware arrives.","Shor algorithm breaks RSA, DH, and ECC, whereas AES-256 and SHA-256 remain strong against quantum search.","NIST standardized ML-KEM (FIPS 203) for key establishment and ML-DSA (FIPS 204) for digital signatures.","Hybrid key exchange (e.g., X25519 + ML-KEM-768) delivers strong protection during the global transition.","Crypto agility inventories where classical keys live so teams upgrade smoothly instead of rewriting apps in crisis."]'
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
-- 2. Seed 16 Dedicated Hands-On Labs/CTFs for Cybersecurity Class 1 (M01-M16)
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
    -- M01: CIA/AAA & Threat Modeling (Quiz)
    (
      1,
      'lab-cyber-m01-cia-aaa-threat-model',
      'CIA, AAA & STRIDE Threat Modeling Quiz',
      'quiz',
      'Classify five realistic enterprise incidents using the CIA triad, AAA access control steps, and STRIDE threat modeling concepts.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm1q1",
            "topic": "CIA Triad",
            "question": "Someone silently alters student exam grades inside a database without leaking them publicly. Which CIA principle was violated?",
            "options": ["Integrity", "Availability", "Confidentiality"],
            "correctIndex": 0,
            "explanation": "Integrity ensures records stay accurate and untampered with. Unauthorized modifications break integrity directly."
          },
          {
            "id": "cm1q2",
            "topic": "AAA Model",
            "question": "After a user signs in with MFA, the API checks whether their role allows deleting invoices. Which AAA step is that?",
            "options": ["Authentication", "Authorization", "Accounting"],
            "correctIndex": 1,
            "explanation": "Authorization controls what actions an authenticated identity is permitted to perform."
          },
          {
            "id": "cm1q3",
            "topic": "Availability",
            "question": "A flood of traffic prevents real patients from booking clinic visits online for three hours. Which CIA principle failed?",
            "options": ["Confidentiality", "Integrity", "Availability"],
            "correctIndex": 2,
            "explanation": "Availability means authorized users can reach systems reliably when needed."
          },
          {
            "id": "cm1q4",
            "topic": "STRIDE",
            "question": "Which STRIDE threat occurs when a user denies submitting a wire transfer because no signed audit log exists?",
            "options": ["Repudiation", "Spoofing", "Information Disclosure"],
            "correctIndex": 0,
            "explanation": "Accounting logs and digital signatures stop Repudiation by keeping verifiable records of actions."
          },
          {
            "id": "cm1q5",
            "topic": "Threat Modeling",
            "question": "When is the most cost-effective moment to run a threat modeling review for a new service?",
            "options": [
              "During design before writing production code",
              "Only after a public breach occurs",
              "Three years after launch when retiring the app"
            ],
            "correctIndex": 0,
            "explanation": "Catching missing trust boundaries on a whiteboard costs minutes compared to rebuilding live systems."
          }
        ]
      }',
      null
    ),

    -- M02: Adversary Cost/Reward & CVE Lifecycle (CTF Log Triage)
    (
      2,
      'lab-cyber-m02-cve-lifecycle-triage',
      'CVE Exposure & Patch Priority Triage Challenge',
      'ctf',
      'Inspect the vulnerability inventory snapshot below, pinpoint the single highest-priority internet-facing unpatched service, and submit the incident triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Weekly Vulnerability Exposure Snapshot",
        "alerts": [
          { "host": "10.0.20.14", "service": "OPENSSL", "status": "CRITICAL", "metric": "Internet-Facing · Patch Age: 42 days (CVSS 9.1)", "tone": "amber", "note": "Public TLS edge gateway running vulnerable OpenSSL build with active scanning observed." },
          { "host": "10.0.20.88", "service": "PRINTER", "status": "LOW", "metric": "Offline Lab VLAN · Patch Age: 15 days (CVSS 8.4)", "tone": "neutral", "note": "Isolated test printer unreachable from staff LAN or internet." },
          { "host": "10.0.20.31", "service": "NGINX", "status": "HEALTHY", "metric": "Internet-Facing · Patched 2 days ago", "tone": "verified", "note": "Up to date and verified clean after vendor advisory." },
          { "host": "10.0.20.42", "service": "SSH", "status": "HEALTHY", "metric": "Internal VPN Only · Key Auth Enforced", "tone": "verified", "note": "Restricted to admin bastion subnet." }
        ],
        "diagnosis": {
          "service_options": ["OPENSSL", "PRINTER", "NGINX", "SSH"],
          "host_options": ["10.0.20.14", "10.0.20.88", "10.0.20.31", "10.0.20.42"],
          "expected_service": "OPENSSL",
          "expected_host": "10.0.20.14",
          "success_message": "Priority confirmed! Combine the failing service and host IP with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL internet-facing host with the longest overdue patch window."
        },
        "hints": [
          "Compare real internet exposure against the offline lab printer.",
          "Look at the row marked CRITICAL with a 42-day overdue patch.",
          "Format the flag in uppercase replacing dots in the IP with underscores: ORION{SERVICE_10_0_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{OPENSSL_10_0_20_14}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M03: Ethics & Legal Rules of Engagement (Quiz)
    (
      3,
      'lab-cyber-m03-ethics-roe-audit',
      'Ethics, Law & Rules of Engagement Quiz',
      'quiz',
      'Test your professional judgment across five scenarios involving written authorization, testing scope, privacy handling, and coordinated disclosure.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm3q1",
            "topic": "Authorization",
            "question": "A friend asks you to test their employer website without management knowing. What must you do?",
            "options": [
              "Politely refuse until the rightful owner provides signed written authorization",
              "Run a quick scan late at night",
              "Test only from a public cafe"
            ],
            "correctIndex": 0,
            "explanation": "Only the authorized asset owner can legally grant testing permission; informal favors risk criminal charges."
          },
          {
            "id": "cm3q2",
            "topic": "Data Minimization",
            "question": "During an authorized audit, you verify a flaw that exposes a customer table. What is the ethical next step?",
            "options": [
              "Download the whole table to keep on your laptop",
              "Stop immediately, record minimal masked evidence, and notify the client contact",
              "Share screenshots on social media"
            ],
            "correctIndex": 1,
            "explanation": "Professionals prove impact with the least sensitive data possible and never stockpile private records."
          },
          {
            "id": "cm3q3",
            "topic": "Rules of Engagement",
            "question": "Which item belongs inside every penetration test Rules of Engagement document?",
            "options": [
              "In-scope IPs, excluded fragile hosts, testing hours, and an emergency stop contact",
              "Your personal gaming usernames",
              "A clause removing all legal responsibility"
            ],
            "correctIndex": 0,
            "explanation": "Clear scope boundaries and emergency contacts keep operations safe for both testers and defenders."
          },
          {
            "id": "cm3q4",
            "topic": "Coordinated Disclosure",
            "question": "Where should you look first to responsibly report a misconfiguration noticed on a public company site?",
            "options": [
              "/.well-known/security.txt or the official security contact page",
              "A public leak forum",
              "Random employee LinkedIn DMs with raw screenshots"
            ],
            "correctIndex": 0,
            "explanation": "RFC 9116 security.txt directs researchers straight to the team equipped to triage and fix reports privately."
          },
          {
            "id": "cm3q5",
            "topic": "Scope Discipline",
            "question": "A hostname in scope resolves to a third-party SaaS provider not listed in your signed agreement. What should you do?",
            "options": [
              "Pause testing that target and confirm written scope with the client first",
              "Scan the SaaS provider aggressively anyway",
              "Ignore the agreement"
            ],
            "correctIndex": 0,
            "explanation": "Third-party cloud vendors are rarely covered by a customer unilateral authorization; verify scope first."
          }
        ]
      }',
      null
    ),

    -- M04: Social Engineering & Phishing Defense (CTF Log Triage)
    (
      4,
      'lab-cyber-m04-phishing-header-triage',
      'Phishing Email Header & DMARC Triage Challenge',
      'ctf',
      'Inspect the mail gateway Authentication-Results snapshot to spot the spoofed relay failing SPF and DMARC checks, then submit the triage flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Mail Gateway Authentication-Results Snapshot",
        "alerts": [
          { "host": "198.51.100.44", "service": "DMARC", "status": "CRITICAL", "metric": "spf=fail · dkim=none · dmarc=fail", "tone": "amber", "note": "Sender claims CEO wire request with urgent Reply-To mismatch." },
          { "host": "203.0.113.10", "service": "SPF", "status": "HEALTHY", "metric": "spf=pass · dkim=pass · dmarc=pass", "tone": "verified", "note": "Authorized corporate newsletter relay." },
          { "host": "192.0.2.25", "service": "DKIM", "status": "HEALTHY", "metric": "spf=pass · dkim=pass · dmarc=pass", "tone": "verified", "note": "Verified payroll provider domain signature." },
          { "host": "10.0.10.5", "service": "INTERNAL", "status": "HEALTHY", "metric": "Authenticated internal relay", "tone": "verified", "note": "Routine HR policy update." }
        ],
        "diagnosis": {
          "service_options": ["DMARC", "SPF", "DKIM", "INTERNAL"],
          "host_options": ["198.51.100.44", "203.0.113.10", "192.0.2.25", "10.0.10.5"],
          "expected_service": "DMARC",
          "expected_host": "198.51.100.44",
          "success_message": "Spoofed relay confirmed! Format the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Check which row shows spf=fail, dkim=none, and dmarc=fail."
        },
        "hints": [
          "Focus on the CRITICAL row where all three email authentication checks failed.",
          "The external IP uses the 198.51.100.x documentation range.",
          "Replace dots with underscores: ORION{DMARC_198_51_100_XX}."
        ]
      }',
      encode(digest(convert_to('ORION{DMARC_198_51_100_44}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M05: Linux Hardening & Permissions (CLI Terminal)
    (
      5,
      'lab-cyber-m05-linux-hardening-cli',
      'Linux Permissions & SSH Hardening Audit',
      'cli_terminal',
      'Run safe read-only Linux audit commands to inspect SSH private key permissions, open listening ports, and sshd_config settings, then submit the hardening flag.',
      '{
        "device": "linux",
        "console_name": "ubuntu-bastion Audit Shell",
        "prompt_prefix": "analyst@bastion:~$",
        "privileged_prefix": "analyst@bastion:#",
        "suggested_commands": [
          "help",
          "ls -la ~/.ssh",
          "ss -tulpn",
          "cat /etc/ssh/sshd_config",
          "clear"
        ],
        "objectives": [
          { "id": "sshperms", "command_match": "ls -la ~/.ssh", "label": "Inspect private key file permissions inside ~/.ssh" },
          { "id": "ports", "command_match": "ss -tulpn", "label": "Audit listening TCP/UDP services with ss -tulpn" },
          { "id": "sshd", "command_match": "cat /etc/ssh/sshd_config", "label": "Check PermitRootLogin and PasswordAuthentication in sshd_config" }
        ],
        "command_responses": {
          "ls -la ~/.ssh": "total 16\ndrwx------ 2 analyst analyst 4096 Dec 10 09:00 .\n-rw-r--r-- 1 analyst analyst  411 Dec 10 09:00 id_ed25519   <-- WARNING: too open! Should be 600\n-rw-r--r-- 1 analyst analyst  102 Dec 10 09:00 id_ed25519.pub",
          "ss -tulpn": "Netid State  Local Address:Port  Process\ntcp   LISTEN 0.0.0.0:22          sshd\ntcp   LISTEN 127.0.0.1:5432      postgres (loopback only - safe)",
          "cat /etc/ssh/sshd_config": "PermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nAllowGroups sec-analysts\n# Finding: sshd_config is hardened; fix id_ed25519 mode to 600."
        },
        "flag_instruction": "Audit complete! Assemble the flag using the required numeric chmod mode for the private SSH key: ORION{CHMOD_<MODE>_SSH}."
      }',
      encode(digest(convert_to('ORION{CHMOD_600_SSH}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M06: Windows Registry, Sysinternals & Event Logs (CLI Terminal)
    (
      6,
      'lab-cyber-m06-windows-event-triage',
      'Windows Event Log & Task Triage Lab',
      'cli_terminal',
      'Use read-only PowerShell triage commands to check failed sign-ins, newly created local accounts, and non-Microsoft scheduled tasks, then submit the Event ID flag.',
      '{
        "device": "powershell",
        "console_name": "WIN-WS04 PowerShell Triage",
        "prompt_prefix": "PS C:\\Triage>",
        "privileged_prefix": "PS C:\\Triage>",
        "suggested_commands": [
          "help",
          "get-winevent -id 4625",
          "get-winevent -id 4720",
          "get-scheduledtask",
          "clear"
        ],
        "objectives": [
          { "id": "ev4625", "command_match": "get-winevent -id 4625", "label": "Inspect recent failed sign-in events (4625)" },
          { "id": "ev4720", "command_match": "get-winevent -id 4720", "label": "Check for newly created local user accounts (4720)" },
          { "id": "tasks", "command_match": "get-scheduledtask", "label": "Review non-Microsoft scheduled tasks" }
        ],
        "command_responses": {
          "get-winevent -id 4625": "TimeCreated           Id    Account        Status\n2026-12-30 09:04:11   4625  backup_svc     Bad password (count: 3)\n2026-12-30 09:04:19   4625  backup_svc     Bad password (count: 4)",
          "get-winevent -id 4720": "TimeCreated           Id    NewAccount     Creator\n2026-12-30 09:11:02   4720  temp_support   admin_maya\n\n[Alert] Verify ticket approval for Event ID 4720 account creation immediately.",
          "get-scheduledtask": "TaskName                TaskPath        State\nNightlyLogVerify        \\SecOps\\        Ready\nDiskHealthReport        \\IT\\            Ready"
        },
        "flag_instruction": "Triage complete! Submit the flag using the Event ID that alerted on new local account creation: ORION{WIN_<EVENT_ID>_AUDIT}."
      }',
      encode(digest(convert_to('ORION{WIN_4720_AUDIT}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M07: Bash, PowerShell & Python Security Automation (Quiz)
    (
      7,
      'lab-cyber-m07-automation-script-quiz',
      'Security Automation: Bash, PowerShell & Python Quiz',
      'quiz',
      'Answer five practical scripting questions covering Linux text pipelines, PowerShell filtering, safe secret storage, and chunked Python hashing.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm7q1",
            "topic": "Secret Hygiene",
            "question": "Where should a Python security automation script load its API token from before running in production?",
            "options": [
              "Environment variables or a secure secret vault",
              "Hard-coded directly in line 3 of the script",
              "Pasted inside a public README file"
            ],
            "correctIndex": 0,
            "explanation": "Loading secrets from env vars or vaults prevents leaking credentials into Git repositories and screenshots."
          },
          {
            "id": "cm7q2",
            "topic": "Python Hashing",
            "question": "Why should Python scripts read large ISO or PCAP files in 64KB chunks when computing SHA-256?",
            "options": [
              "To avoid loading a multi-gigabyte file into RAM all at once",
              "Because SHA-256 cannot hash files over 1MB otherwise",
              "To change the resulting hash value"
            ],
            "correctIndex": 0,
            "explanation": "Streaming chunks produces the exact same SHA-256 digest while keeping memory usage tiny and constant."
          },
          {
            "id": "cm7q3",
            "topic": "Bash Pipelines",
            "question": "Which Bash command sequence counts duplicate IP addresses and ranks the highest count first?",
            "options": [
              "sort | uniq -c | sort -nr",
              "rm -i | echo",
              "cd /tmp | ls -a"
            ],
            "correctIndex": 0,
            "explanation": "uniq requires sorted input to group identical lines, -c counts occurrences, and sort -nr sorts numerically descending."
          },
          {
            "id": "cm7q4",
            "topic": "Safe Rollout",
            "question": "You write a script to audit 200 servers. What should you do first?",
            "options": [
              "Run it in read-only mode on one test host and inspect output",
              "Immediately enable destructive edits across all 200 hosts",
              "Delete log output so it finishes faster"
            ],
            "correctIndex": 0,
            "explanation": "Validating read-only output on a small pilot catches edge cases before scaling across production."
          },
          {
            "id": "cm7q5",
            "topic": "PowerShell",
            "question": "What makes PowerShell pipelines especially convenient on Windows endpoints?",
            "options": [
              "Cmdlets pass structured objects rather than brittle plain text strings",
              "It disables all Windows Event Logs automatically",
              "It only accepts 3-letter filenames"
            ],
            "correctIndex": 0,
            "explanation": "Filtering directly on object properties like Status and StartType avoids fragile whitespace parsing."
          }
        ]
      }',
      null
    ),

    -- M08: SQL & Database Vulnerabilities (Quiz)
    (
      8,
      'lab-cyber-m08-sql-safety-quiz',
      'SQL & Database Security Hardening Quiz',
      'quiz',
      'Verify your grasp of parameterized queries, least-privilege DB roles, private network isolation, and backup safety across five plain-English scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm8q1",
            "topic": "Query Safety",
            "question": "What permanently prevents untrusted user input from altering SQL query logic?",
            "options": [
              "Parameterized queries (prepared statements)",
              "Hiding error messages only",
              "Filtering spaces solely inside browser JavaScript"
            ],
            "correctIndex": 0,
            "explanation": "Prepared statements bind input separately as data so the database never interprets it as SQL keywords."
          },
          {
            "id": "cm8q2",
            "topic": "Least Privilege",
            "question": "Which database account should a public web storefront use to serve product pages?",
            "options": [
              "A dedicated low-privilege app role limited to required tables",
              "The database superuser (postgres / root / sa)",
              "An anonymous admin login shared with developers"
            ],
            "correctIndex": 0,
            "explanation": "Scoped roles contain blast radius sharply if any application endpoint has a bug."
          },
          {
            "id": "cm8q3",
            "topic": "Network Exposure",
            "question": "Should TCP port 5432 (PostgreSQL) or 3306 (MySQL) listen directly on the public internet for an internal app?",
            "options": [
              "No — place databases inside private subnets reachable only by approved servers",
              "Yes — so anyone can run backups quickly",
              "Yes — as long as the table names are lowercase"
            ],
            "correctIndex": 0,
            "explanation": "Keeping databases off the public internet eliminates direct scanning and brute-force exposure."
          },
          {
            "id": "cm8q4",
            "topic": "Error Handling",
            "question": "Why should production APIs log full SQL errors privately while returning generic error messages to visitors?",
            "options": [
              "To help engineers debug without leaking schema names or query syntax publicly",
              "To speed up network fiber links",
              "Because generic messages replace prepared statements"
            ],
            "correctIndex": 0,
            "explanation": "Detailed internal logs aid triage while clean external errors avoid handing clues to outsiders."
          },
          {
            "id": "cm8q5",
            "topic": "Backup Security",
            "question": "What makes a database backup strategy resilient against both leaks and ransomware?",
            "options": [
              "Encrypted backups stored separately with restricted access and regular restore tests",
              "Leaving plain .sql dumps inside the public web root",
              "Never testing restores until an outage occurs"
            ],
            "correctIndex": 0,
            "explanation": "Encryption guards secrecy, isolation guards availability, and restore drills prove backups actually work."
          }
        ]
      }',
      null
    ),

    -- M09: Packet Header & Protocol Analysis (CLI Terminal)
    (
      9,
      'lab-cyber-m09-packet-header-analysis',
      'Packet Header & TCP Flags Triage Lab',
      'cli_terminal',
      'Inspect captured IPv4, TCP flag, and port summaries to spot the unsafe cleartext protocol receiving blocked SYN probes, then submit the flag.',
      '{
        "device": "linux",
        "animation_type": "packet_flow",
        "console_name": "Sensor-01 Packet Header Viewer",
        "prompt_prefix": "analyst@sensor01:~$",
        "privileged_prefix": "analyst@sensor01:#",
        "suggested_commands": [
          "help",
          "show tcp-summary",
          "show port-stats",
          "show cleartext-check",
          "clear"
        ],
        "objectives": [
          { "id": "tcpsum", "command_match": "show tcp-summary", "label": "Inspect TCP handshake flags in the capture summary" },
          { "id": "ports", "command_match": "show port-stats", "label": "Check destination port counts to spot anomalies" },
          { "id": "clear", "command_match": "show cleartext-check", "label": "Review cleartext legacy protocol warning" }
        ],
        "command_responses": {
          "show tcp-summary": "09:12:01  10.10.5.21 -> 93.184.216.34:443  [S] -> [S.] -> [.]   (Healthy HTTPS)\n09:12:04  10.10.5.21 -> 10.10.20.8:23      [S] -> [R.]          (Blocked Telnet SYN)\n09:12:05  10.10.5.21 -> 10.10.20.8:23      [S] -> [R.]          (Blocked Telnet SYN)",
          "show port-stats": "Port   Protocol   Packets   Verdict\n443    TCP/TLS    1420      Allowed\n53     UDP/DNS    318       Allowed\n23     TCP        94        ALERT (Unencrypted Telnet SYN probes)",
          "show cleartext-check": "[Summary] Legacy port 23 (Telnet) should stay blocked; migrate admin sessions to SSH port 22."
        },
        "flag_instruction": "Analysis complete! Assemble the flag using the flagged cleartext TCP port number: ORION{PORT_<PORT>_SYN}."
      }',
      encode(digest(convert_to('ORION{PORT_23_SYN}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M10: Wireshark & tcpdump Forensics (CLI Terminal)
    (
      10,
      'lab-cyber-m10-wireshark-tcpdump-cli',
      'Wireshark & tcpdump DNS Forensics Lab',
      'cli_terminal',
      'Run scoped tcpdump, SHA-256 chain-of-custody, and tshark DNS display-filter commands to pinpoint the anomalous external resolver IP, then submit the flag.',
      '{
        "device": "linux",
        "animation_type": "arp_resolution",
        "console_name": "PCAP Forensics Workstation",
        "prompt_prefix": "analyst@pcap-box:~$",
        "privileged_prefix": "analyst@pcap-box:#",
        "suggested_commands": [
          "help",
          "sha256sum triage_dns.pcap",
          "tshark -r triage_dns.pcap dns",
          "tcpdump -r triage_dns.pcap stats",
          "clear"
        ],
        "objectives": [
          { "id": "hash", "command_match": "sha256sum", "label": "Verify the SHA-256 integrity hash of triage_dns.pcap" },
          { "id": "tshark", "command_match": "tshark -r triage_dns.pcap dns", "label": "Filter DNS queries inside the PCAP to spot repeating anomalies" },
          { "id": "stats", "command_match": "tcpdump -r triage_dns.pcap stats", "label": "Confirm packet counts and anomalous destination IP" }
        ],
        "command_responses": {
          "sha256sum triage_dns.pcap": "9e81c7a44a20d822e16f49e1c4b2d8a3f90b77c2e110a9432d9c54b82e123456  triage_dns.pcap\n[Integrity] Evidence fingerprint logged for incident ticket.",
          "tshark -r triage_dns.pcap dns": "SrcIP          DstIP           Count   Query\n10.10.5.19     10.10.0.10      12      orioncampus.org (Corporate DNS - normal)\n10.10.5.19     203.0.113.77    88      every-60s-beacon.example (ANOMALOUS)",
          "tcpdump -r triage_dns.pcap stats": "reading from file triage_dns.pcap\n100 packets captured, 0 dropped\nTop external anomalous DNS target: 203.0.113.77 (UDP/53, 88 packets)"
        },
        "flag_instruction": "Forensics complete! Replace dots with underscores in the anomalous external DNS IP: ORION{DNS_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{DNS_203_0_113_77}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M11: Firewalls, ACLs, Suricata & Zeek IDS (CTF ACL Tester)
    (
      11,
      'lab-cyber-m11-suricata-zeek-firewall',
      'Edge Firewall & Suricata Policy Challenge',
      'ctf',
      'Review the edge ACL table feeding your Suricata and Zeek monitoring segment. Add the exact rule needed to allow encrypted HTTPS web traffic before the deny-all line and submit the flag.',
      '{
        "mode": "acl_tester",
        "difficulty": "beginner",
        "animation_type": "acl_firewall",
        "table_title": "Edge Firewall Inbound Policy (Above Suricata Sensor)",
        "rules": [
          { "number": "10", "action": "deny", "protocol": "tcp", "port": "23 (Telnet)", "effect": "Blocked cleartext legacy admin (Suricata sid:9001001)", "tone": "amber" },
          { "number": "20", "action": "permit", "protocol": "tcp", "port": "80 (HTTP)", "effect": "Redirects legacy web visitors", "tone": "verified" },
          { "number": "30", "action": "deny", "protocol": "ip", "port": "any", "effect": "Explicit deny-all catches HTTPS 443!", "tone": "amber" }
        ],
        "rule_tester": {
          "expected_action": "permit",
          "expected_protocol": "tcp",
          "expected_port": "443",
          "success_message": "Rule accepted! HTTPS traffic flows cleanly while Telnet stays blocked. Assemble the flag: ORION{<ACTION>_<PROTOCOL>_<PORT>}.",
          "failure_message": "Still blocked. Make sure you permit TCP traffic on HTTPS port 443 before rule 30."
        },
        "hints": [
          "Firewalls stop at the first match from top to bottom.",
          "Encrypted HTTPS runs over TCP port 443.",
          "Submit uppercase using the tested action, protocol, and port: ORION{<ACTION>_<PROTOCOL>_<PORT>}."
        ]
      }',
      encode(digest(convert_to('ORION{PERMIT_TCP_443}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M12: MITM, DDoS, BGP, DNSSEC & Tor Defense (Quiz)
    (
      12,
      'lab-cyber-m12-bgp-dnssec-ddos-quiz',
      'MITM, DDoS, BGP, DNSSEC & Tor Defense Quiz',
      'quiz',
      'Verify your understanding of internet-scale and local link defenses across five real-world troubleshooting questions.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm12q1",
            "topic": "DNSSEC",
            "question": "Does DNSSEC encrypt DNS queries to hide visited domains from eavesdroppers?",
            "options": [
              "No — DNSSEC proves authenticity/integrity; DoH or DoT encrypts DNS for privacy",
              "Yes — DNSSEC hides everything inside AES automatically",
              "No — DNSSEC only boosts Wi-Fi speed"
            ],
            "correctIndex": 0,
            "explanation": "DNSSEC verifies signatures so answers cannot be forged, while DoH/DoT adds encryption."
          },
          {
            "id": "cm12q2",
            "topic": "BGP / RPKI",
            "question": "What does RPKI Route Origin Validation stop inside global BGP routing?",
            "options": [
              "Unauthorized autonomous systems falsely announcing another company IP prefix",
              "Weak local laptop passwords",
              "Expired SSL logos"
            ],
            "correctIndex": 0,
            "explanation": "ROAs cryptographically tie IP prefixes to their rightful autonomous system."
          },
          {
            "id": "cm12q3",
            "topic": "Local MITM",
            "question": "Which pair of managed switch features helps block rogue laptops from spoofing your local gateway?",
            "options": [
              "DHCP Snooping and Dynamic ARP Inspection (DAI)",
              "Telnet and open guest HTTP",
              "Disabling STP everywhere"
            ],
            "correctIndex": 0,
            "explanation": "DHCP Snooping tracks trusted leases while DAI validates ARP replies against that binding table."
          },
          {
            "id": "cm12q4",
            "topic": "DDoS Defense",
            "question": "Why can a single office firewall not stop a massive volumetric DDoS flood alone?",
            "options": [
              "The upstream ISP pipe fills up before packets even reach the firewall",
              "Firewalls ignore UDP packets completely",
              "Volume floods only happen over USB"
            ],
            "correctIndex": 0,
            "explanation": "Upstream Anycast/CDN scrubbing absorbs huge floods across distributed capacity before local links saturate."
          },
          {
            "id": "cm12q5",
            "topic": "Tor Policy",
            "question": "What is the most balanced enterprise approach toward anonymizing overlay traffic like Tor?",
            "options": [
              "Clear policy-based egress controls, MFA, and anomaly monitoring (recognizing legitimate privacy uses exist)",
              "Disable HTTPS across the whole company",
              "Remove all authentication checks"
            ],
            "correctIndex": 0,
            "explanation": "Measured policy controls reduce risk cleanly without confusing privacy tools with malware automatically."
          }
        ]
      }',
      null
    ),

    -- M13: Hashing, AEAD, RSA & ECC Essentials (CLI Terminal)
    (
      13,
      'lab-cyber-m13-crypto-openssl-cli',
      'OpenSSL Hashing & AEAD Cipher Verification Lab',
      'cli_terminal',
      'Run OpenSSL defensive audit checks to verify file integrity with SHA-256, confirm approved AEAD cipher support, and inspect Ed25519 key options.',
      '{
        "device": "linux",
        "console_name": "OpenSSL Crypto Verification Shell",
        "prompt_prefix": "analyst@crypto-lab:~$",
        "privileged_prefix": "analyst@crypto-lab:#",
        "suggested_commands": [
          "help",
          "openssl dgst -sha256 report.pdf",
          "openssl list -cipher-algorithms",
          "openssl version",
          "clear"
        ],
        "objectives": [
          { "id": "dgst", "command_match": "openssl dgst -sha256", "label": "Compute a SHA-256 integrity hash with openssl dgst" },
          { "id": "aead", "command_match": "openssl list -cipher-algorithms", "label": "Verify modern AEAD cipher availability" },
          { "id": "ver", "command_match": "openssl version", "label": "Confirm maintained OpenSSL library version" }
        ],
        "command_responses": {
          "openssl dgst -sha256 report.pdf": "SHA2-256(report.pdf)= 3b5d5c3712955042212316173ccf37be800aa5b2501414189d8b5946950c93f4",
          "openssl list -cipher-algorithms": "Approved AEAD Ciphers:\n  AES-256-GCM           [RECOMMENDED - confidentiality + integrity tag]\n  ChaCha20-Poly1305     [RECOMMENDED - fast on mobile CPUs]\nLegacy Deprecated:\n  DES / RC4             [DISABLED]",
          "openssl version": "OpenSSL 3.5.0 (FIPS-aligned library checks active)"
        },
        "flag_instruction": "Verification complete! Assemble the flag using the recommended 256-bit AES AEAD cipher name (underscores): ORION{<CIPHER_NAME>}."
      }',
      encode(digest(convert_to('ORION{AES_256_GCM}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M14: TLS 1.3, PKI, ACME & WebAuthn (Quiz)
    (
      14,
      'lab-cyber-m14-tls-pki-webauthn-quiz',
      'TLS 1.3, PKI, ACME & WebAuthn Quiz',
      'quiz',
      'Check your mastery of TLS 1.3 forward secrecy, certificate chain validation, ACME automation, and phishing-resistant WebAuthn passkeys.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm14q1",
            "topic": "Forward Secrecy",
            "question": "Why does TLS 1.3 enforce ephemeral key exchange (Perfect Forward Secrecy)?",
            "options": [
              "So stealing a server private key later cannot decrypt previously recorded sessions",
              "To let browsers skip certificate checks",
              "To send plain HTTP faster"
            ],
            "correctIndex": 0,
            "explanation": "Fresh session keys per connection isolate past traffic from future key compromise."
          },
          {
            "id": "cm14q2",
            "topic": "ACME",
            "question": "What major operational headache does ACME automation solve?",
            "options": [
              "Unexpected outages from forgotten expired HTTPS certificates",
              "Broken Ethernet patch cables",
              "Slow SQL joins"
            ],
            "correctIndex": 0,
            "explanation": "Automated short-lived issuance and renewal keep HTTPS trustworthy without calendar reminders."
          },
          {
            "id": "cm14q3",
            "topic": "WebAuthn",
            "question": "Why do FIDO2/WebAuthn passkeys stop lookalike phishing sites reliably?",
            "options": [
              "The cryptographic signature binds strictly to the real website origin",
              "They email a 4-digit code to users",
              "They store passwords inside HTML headers"
            ],
            "correctIndex": 0,
            "explanation": "A counterfeit domain fails origin binding and cannot trigger a valid credential assertion."
          },
          {
            "id": "cm14q4",
            "topic": "PKI Chain",
            "question": "When checking a website TLS certificate, what does a browser verify automatically?",
            "options": [
              "Domain match, valid date window, and trusted chain back to a Root CA",
              "The office printer MAC address",
              "The developer favorite font"
            ],
            "correctIndex": 0,
            "explanation": "All three checks must pass to confirm you reached the authentic server."
          },
          {
            "id": "cm14q5",
            "topic": "Legacy TLS",
            "question": "Which protocol versions should modern public websites retire completely?",
            "options": [
              "TLS 1.0 and TLS 1.1",
              "TLS 1.3",
              "HTTP/2 over TLS 1.3"
            ],
            "correctIndex": 0,
            "explanation": "Retiring TLS 1.0/1.1 removes weak ciphers and legacy downgrade flaws."
          }
        ]
      }',
      null
    ),

    -- M15: Password Storage, OAuth, SSO & Zero Trust (CTF Log Triage)
    (
      15,
      'lab-cyber-m15-iam-zerotrust-triage',
      'IAM, OAuth & Zero Trust Sign-In Triage Challenge',
      'ctf',
      'Inspect the Identity Provider sign-in health table to pinpoint the misconfigured legacy service missing MFA and PKCE enforcement, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "table_title": "Identity Provider & Zero Trust Policy Snapshot",
        "alerts": [
          { "host": "10.40.12.9", "service": "OAUTH", "status": "CRITICAL", "metric": "PKCE disabled · Static 30-day bearer token · No MFA", "tone": "amber", "note": "Legacy partner app bypassing modern Zero Trust conditional access." },
          { "host": "10.40.12.2", "service": "SSO", "status": "HEALTHY", "metric": "OIDC + WebAuthn MFA enforced · 30m token", "tone": "verified", "note": "Primary corporate portal." },
          { "host": "10.40.12.5", "service": "ARGON2", "status": "HEALTHY", "metric": "Salted Argon2id password verifier active", "tone": "verified", "note": "Credential service healthy." },
          { "host": "10.40.12.20", "service": "SCIM", "status": "HEALTHY", "metric": "Automated offboarding sync running", "tone": "verified", "note": "Deprovisions departing staff within 5 min." }
        ],
        "diagnosis": {
          "service_options": ["OAUTH", "SSO", "ARGON2", "SCIM"],
          "host_options": ["10.40.12.9", "10.40.12.2", "10.40.12.5", "10.40.12.20"],
          "expected_service": "OAUTH",
          "expected_host": "10.40.12.9",
          "success_message": "Policy violation confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL service running without PKCE, MFA, or short token lifetimes."
        },
        "hints": [
          "Find the row highlighted as CRITICAL with a 30-day static bearer token.",
          "The service name is OAUTH on internal IP 10.40.12.9.",
          "Replace dots with underscores: ORION{OAUTH_10_40_12_X}."
        ]
      }',
      encode(digest(convert_to('ORION{OAUTH_10_40_12_9}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M16: Post-Quantum Cryptography & ML-KEM (Quiz)
    (
      16,
      'lab-cyber-m16-pqc-mlkem-readiness',
      'Post-Quantum Cryptography & ML-KEM Readiness Quiz',
      'quiz',
      'Confirm your understanding of harvest-now-decrypt-later risks, quantum impact on RSA vs AES-256, NIST ML-KEM, and hybrid rollout planning.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm16q1",
            "topic": "HNDL Threat",
            "question": "What does Harvest Now, Decrypt Later mean in post-quantum planning?",
            "options": [
              "Capturing encrypted data today hoping future quantum computers can break classical key exchanges later",
              "Deleting server backups before upgrading SSL",
              "Waiting until a breach occurs before patching"
            ],
            "correctIndex": 0,
            "explanation": "Data that must stay confidential for 10+ years needs quantum-resistant key exchange well before quantum machines mature."
          },
          {
            "id": "cm16q2",
            "topic": "NIST Standard",
            "question": "Which NIST FIPS 203 standard handles post-quantum key establishment?",
            "options": ["ML-KEM (derived from Kyber)", "MD5", "RC4"],
            "correctIndex": 0,
            "explanation": "ML-KEM provides lattice-based key encapsulation designed to resist quantum decryption."
          },
          {
            "id": "cm16q3",
            "topic": "AES Impact",
            "question": "Does a team need to throw away AES-256-GCM immediately because of quantum computers?",
            "options": [
              "No — AES-256 retains roughly 128-bit effective strength against Grover search",
              "Yes — switch immediately to Base64",
              "Yes — turn off encryption on disks"
            ],
            "correctIndex": 0,
            "explanation": "Public-key RSA/ECC face urgent replacement; generous symmetric AES-256 remains strong."
          },
          {
            "id": "cm16q4",
            "topic": "Hybrid Mode",
            "question": "Why do browsers and CDNs deploy hybrid X25519 + ML-KEM-768 instead of ML-KEM alone during rollout?",
            "options": [
              "So traffic stays protected as long as either classical OR post-quantum math holds",
              "To make certificates expire faster",
              "To disable TLS 1.3"
            ],
            "correctIndex": 0,
            "explanation": "Hybrid key agreement eliminates single-algorithm gamble risk while the world validates new standards."
          },
          {
            "id": "cm16q5",
            "topic": "Crypto Agility",
            "question": "What is the best first practical step for an organization starting its PQC roadmap today?",
            "options": [
              "Build an inventory mapping where RSA, ECC, certificates, and long-lived encrypted data sit",
              "Replace every network switch cable with yellow jackets",
              "Delete all internal root CAs overnight"
            ],
            "correctIndex": 0,
            "explanation": "You cannot upgrade cryptography safely without first knowing which assets hold the longest-lived secrets."
          }
        ]
      }',
      null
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
