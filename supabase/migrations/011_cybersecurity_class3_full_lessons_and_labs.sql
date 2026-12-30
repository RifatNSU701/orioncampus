-- OrionCampus Cybersecurity Class 3 (M33-M48) Full Textbook Lessons & 16 Dedicated Labs
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades all 16 Cybersecurity Class 3 lessons (Phases 9-12, matching exact slugs from 007)
-- with plain-English textbook Markdown lessons, Simple Analogy and Interview Tip callouts,
-- defensive/architectural concepts (pentest scoping, AD hygiene, purple-team governance,
-- cloud IAM/SCC, Kubernetes isolation, BeyondProd/SBOM supply chain), and 16 dedicated labs.
-- All CTF/CLI flags are stored strictly as SHA-256 hex digests in public.labs.flag_sha256.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade Cybersecurity Class 3 Lessons (M33 - M48)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- M33: Engagement Scoping, RoE & Recon
    -- =========================================================================
    (
      33,
      'cyber-m33-engagement-scoping-roe-nmap-masscan',
      'Engagement Scoping, RoE & Controlled Discovery',
      $md$## Plain-English Overview

Professional penetration testing begins with paperwork, communication, and calm planning—never frantic scanning. Defining exact **Rules of Engagement (RoE)** protects production uptime and legal compliance, while gentle **network discovery** (understanding tools like Nmap and Masscan at a defensive level) verifies which hosts, ports, and services are genuinely exposed so organizations can retire surprises before attackers notice them.

> **Simple Analogy:** Before construction crews dig a trench near a hospital, city surveyors stake exact property markers, check utility maps, and confirm emergency shutoff numbers. Scoping and RoE serve the exact same purpose during an authorized security assessment.

## How It Works Step-by-Step

1. **Finalize signed authorization and RoE.** Document exact in-scope subnets/domains, excluded fragile hosts (medical gear, ICS/OT, legacy printers), allowed testing windows, and two emergency stop contacts.
2. **Separate passive inventory from active discovery.** Review DNS records, cloud asset lists, and CMDB inventories first before sending any active probes.
3. **Pace active port discovery conservatively.** Aggressive burst rates (such as misconfigured high-rate Masscan jobs) can knock over fragile switches or trigger noisy outages; use gentle timing and narrow port lists on authorized staging or production windows.
4. **Compare exposed services against business need.** Every open listening port needs an owner and clear justification; forgotten debug, SMB, or database ports get flagged for closure immediately.
5. **Keep clean timestamped notes.** Log every discovery window so SOC teams can correlate authorized test traffic separately from real alerts.

| Concept | Purpose in Assessment | Key Safety Guardrail |
| --- | --- | --- |
| **Rules of Engagement** | Legal and operational boundaries | Signed by asset owner + exclusions listed |
| **Passive Inventory** | Identify known public footprint safely | Zero active traffic toward fragile hosts |
| **Controlled Discovery** | Confirm open services & banners | Conservative timing + approved time window |
| **Exposure Register** | Track forgotten open ports | Assign owner + close unneeded listeners |

## Real-World Commands / Configuration Example

A clean, gentle defensive asset-verification checklist and sample RoE authorization block:

```yaml
engagement_roe:
  client: "Orion Staging Lab"
  authorized_range: "10.80.1.0/24"
  excluded_assets:
    - "10.80.1.1 (Core Gateway)"
    - "10.80.1.250 (Backup Appliance)"
  allowed_window_utc: "02:00-05:00"
  emergency_contact: "noc-oncall@company.internal"
  rate_limit_policy: "gentle-non-disruptive"
```

```bash
# Safe read-only service check on an authorized local interface
ss -lntup | awk '{print $1, $5, $7}' | column -t
```

> **Interview Tip:** Interviewers love asking: "What should happen if an unexpected host crashes or loses responsiveness during a scoped test?" Answer calmly: **pause all testing immediately**, notify the emergency stop contact named in the Rules of Engagement, share exact timestamps of what ran, and resume only after written confirmation.$md$,
      '["Signed written authorization and crisp Rules of Engagement always precede any active network discovery.","Always list excluded fragile systems, safe testing windows, and emergency stop contacts explicitly.","Combine passive asset inventories with gentle, scoped discovery to avoid saturating links or legacy devices.","Every exposed open port should map to a justified business owner; close forgotten services promptly.","Maintain UTC activity logs so defensive SOC teams distinguish authorized assessments from real incidents."]'
    ),

    -- =========================================================================
    -- M34: Vulnerability Validation & Fixing Public Exploits
    -- =========================================================================
    (
      34,
      'cyber-m34-vulnerability-validation-fixing-public-exploits',
      'Vulnerability Validation & Safe Code Review',
      $md$## Plain-English Overview

Automated vulnerability scanners save time by flagging outdated banners and known CVEs, yet they frequently produce **false positives**—especially when operating systems apply silent security backports without changing a version string. **Vulnerability validation** means verifying real risk carefully inside isolated environments, inspecting public proof-of-concept references defensively without blindly executing untrusted code, and translating technical findings into clear fixes developers can ship rapidly.

> **Simple Analogy:** A building smoke sensor going off in the hallway demands a calm check before calling in a demolition crew. Sometimes it is burnt toast in the breakroom; sometimes it is real wiring heat. Validation separates real hazards from noisy alarms.

## How It Works Step-by-Step

1. **Check vendor backports and patch levels first.** Linux distributions routinely patch critical bugs while keeping base package numbers unchanged; verify exact package changelogs before writing a critical alert.
2. **Never run untrusted third-party scripts blindly.** Public proof-of-concept code found online can contain bugs, destructive calls, or hidden malicious logic; inspect every line carefully offline inside a disposable lab sandbox.
3. **Evaluate compensating controls.** Ask whether MFA, WAF rules, private subnet isolation, or disabled features already prevent exposure while patching is scheduled.
4. **Rank verified risk honestly.** Combine exploitability, asset sensitivity, and business blast radius rather than blindly forwarding raw scanner severity grades.
5. **Write remediation-first reports.** State *what is affected*, *how you verified it safely*, *exact patched version or config change*, and *how to retest once fixed*.

| Finding State | Evidence Needed | Recommended Next Step |
| --- | --- | --- |
| **Raw Scanner Alert** | Version banner guess only | Check OS patch history & configuration |
| **False Positive** | Confirmed backport or disabled feature | Document evidence & suppress cleanly |
| **Mitigated Exposure** | Vulnerable code present, blocked by controls | Schedule standard patch window |
| **Verified Critical** | Reproducible risk on exposed asset | Trigger expedited fix & retest verification |

## Real-World Commands / Configuration Example

Verify whether a Linux OS vendor has already backported a security fix before raising a false critical finding:

```bash
# Confirm exact package version and Debian/Ubuntu security changelog history
dpkg -l openssl
zgrep -i "CVE-" /usr/share/doc/openssl/changelog.Debian.gz | head -n 5

# Inspect RPM vendor changelog entries on RHEL/Fedora systems
rpm -q --changelog openssl | grep -i "CVE-" | head -n 5
```

> **Interview Tip:** Interviewers frequently ask: "What is the biggest danger of blindly running public proof-of-concept scripts from the internet?" Answer plainly: **two major risks**—causing unintended crashes/data loss on client systems *and* executing buggy or trojanized code on your own workstation. Always read code carefully offline and validate strictly inside isolated labs.$md$,
      '["Automated scanners routinely produce false positives because OS vendors backport patches without bumping base version strings.","Always read public proof-of-concept references statically offline inside isolated labs rather than executing untrusted code blindly.","Verify compensating controls such as MFA, network isolation, and disabled features when ranking real risk.","Translate every verified vulnerability into clear, testable remediation steps and retest confirmations.","Check OS package changelogs before escalating banner-based warnings to emergency status."]'
    ),

    -- =========================================================================
    -- M35: Password Attacks (Hashcat/Argon2) & Metasploit Concepts
    -- =========================================================================
    (
      35,
      'cyber-m35-password-attacks-hashcat-metasploit',
      'Authentication Auditing, Password Hygiene & Framework Safety',
      $md$## Plain-English Overview

Weak human passwords remain one of the simplest routes into corporate systems. Authorized authentication audits measure how well password policies resist offline guessing (understanding conceptually how GPU auditors like Hashcat evaluate weak hashes versus memory-hard **Argon2id**), while structured assessment frameworks (like Metasploit) highlight why unpatched services, weak defaults, and missing MFA collapse under real testing.

> **Simple Analogy:** Testing a warehouse padlock in daylight with the owner's permission does not make the inspector a burglar—it reveals whether a cheap luggage lock is guarding million-dollar inventory so the owner upgrades to hardened steel before trouble arrives.

## How It Works Step-by-Step

1. **Understand why hash design dominates cracking cost.** Fast legacy hashes (MD5, SHA-1, NTLM) let modern GPUs test massive volumes of guesses per second, whereas salted memory-hard **Argon2id** makes offline guessing prohibitively expensive.
2. **Assess password quality ethically.** During authorized reviews, check policies against breached-password deny-lists rather than storing or exposing real employee plaintext passwords inside shared reports.
3. **Recognize how frameworks structure lab validation.** Tools like Metasploit bundle modules, checks, and post-test logging cleanly; always use non-destructive check modes inside scoped labs and document every test timestamp.
4. **Prioritize phishing-resistant MFA over complex rotation myths.** Short passwords changed every 30 days encourage predictable patterns (`Spring2026!`); long unique passphrases plus **WebAuthn/FIDO2 MFA** stop both stuffing and spraying.
5. **Pair rate limits with lockout safety.** Use smart risk-based throttling and impossible-travel alerts rather than harsh lockouts that accidentally let outsiders lock out legitimate staff.

| Password Storage | Relative Offline Cost | Enterprise Verdict |
| --- | --- | --- |
| **Plaintext / MD5 / SHA-1** | Trivial (extremely fast) | **Forbidden** — migrate immediately |
| **NTLM (Legacy Windows)** | Very low on modern GPUs | Phase out; enforce Kerberos & gMSA |
| **bcrypt / scrypt** | Strong (tunable CPU/memory) | Acceptable existing baseline |
| **Argon2id (Unique Salt)** | Highest (memory + CPU hard) | **Recommended** modern standard |

## Real-World Commands / Configuration Example

Review a clean password-policy baseline aligned with modern NIST SP 800-63B guidance:

```yaml
authentication_policy:
  min_length: 14                   # Length beats forced awkward symbols
  breached_password_check: true    # Block known leaked passwords on signup/reset
  periodic_rotation: "on_breach"   # Avoid forced 30-day predictable swaps
  storage_algorithm: "Argon2id"
  mfa_requirement: "WebAuthn/FIDO2 preferred for all privileged accounts"
```

> **Interview Tip:** Interviewers love testing modern NIST guidance: "Is forcing employees to change 8-character complex passwords every 60 days good security?" Answer clearly: **no**—modern NIST guidance favors **longer passphrases (14+ chars)**, checking against **known breached password lists**, **Argon2id storage**, and **MFA**, rotating passwords when compromise is suspected rather than on arbitrary short calendars.$md$,
      '["Fast unsalted hashes (MD5, SHA-1, NTLM) collapse under GPU auditing; salted memory-hard Argon2id resists offline guessing strongly.","Modern NIST guidance prioritizes password length, breached-password screening, and MFA over frequent forced rotation.","Assessment frameworks require strict scope, non-destructive verification, and clean timestamp logs.","Never store recovered plaintext user passwords inside unprotected reports or ticketing attachments.","Combine risk-based login throttling with anomaly alerts to stop credential stuffing without locking out real staff."]'
    ),

    -- =========================================================================
    -- M36: Linux/Windows Privilege Escalation & Multi-Hop Pivoting
    -- =========================================================================
    (
      36,
      'cyber-m36-privesc-multi-hop-pivoting',
      'Privilege Escalation Hygiene & Network Segmentation',
      $md$## Plain-English Overview

Initial access rarely starts with administrator rights—it usually lands on a standard user workstation or low-privilege service account. **Privilege escalation** asks whether misconfigured permissions, stale services, or excessive tokens let that limited account gain full control of the host. **Multi-hop pivoting** checks whether internal firewalls and VLANs actually contain one compromised zone from reaching finance, backups, or core servers.

> **Simple Analogy:** Getting past a building's lobby door into the mailroom should never let a visitor grab a maintenance master key off an unlocked pegboard (**privilege escalation**) or walk unchallenged straight through unlocked back corridors into the executive vault (**pivoting**).

## How It Works Step-by-Step

1. **Harden common Linux escalation paths.** Audit overly broad `sudo` rules (especially unrestricted interpreters), writable cron scripts, unnecessary SUID/SGID binaries, excessive Linux capabilities, and outdated kernels.
2. **Harden common Windows escalation paths.** Quote service binary paths cleanly, lock down ACLs on service folders, minimize accounts holding sensitive token privileges, and enforce prompt patch management.
3. **Contain blast radius with micro-segmentation.** Separate user workstations, application servers, databases, and admin jump hosts using strict east-west firewall rules—blocking direct workstation-to-workstation SSH, RDP, and SMB.
4. **Enforce dedicated management planes.** Admin consoles (SSH, WinRM, hypervisors, backup vaults) belong behind hardened bastion hosts requiring phishing-resistant MFA and short-lived session certificates.
5. **Monitor lateral hops actively.** Alert on unexpected internal port sweeps, abnormal remote-management sessions, and sudden outbound proxy tunnels from standard workstations.

| Risk Area | Common Misconfiguration | Defensive Hardening Control |
| --- | --- | --- |
| **Linux Privileges** | Broad `NOPASSWD` sudo, writable cron scripts | Narrow exact sudo commands + root-owned scripts |
| **Windows Services** | Unquoted paths or writable service folders | Quoted paths + strict folder ACLs |
| **Workstation Mesh** | Flat LAN allowing peer-to-peer RDP/SMB | Client isolation + east-west firewall policies |
| **Admin Planes** | Domain admin logging into email PCs | Tiered bastion jump hosts + short-lived access |

## Real-World Commands / Configuration Example

Run these safe, read-only Linux hygiene checks to spot overly permissive files or unexpected SUID/sudo entries during baseline hardening:

```bash
# Inspect current sudo rules cleanly (read-only)
sudo -l

# Review system cron directories for unexpected writable permissions
ls -la /etc/cron.d /etc/cron.daily

# Find non-standard world-writable files inside /opt (ignore symlinks)
find /opt -xdev -type f -perm -0002 -ls 2>/dev/null
```

> **Interview Tip:** A classic pentest/defense interview question asks: "What is the best single network control to limit **multi-hop pivoting** after one laptop is compromised?" Answer clearly: **strict east-west segmentation** (blocking unnecessary workstation-to-workstation SMB, RDP, and WinRM traffic) paired with **dedicated hardened bastion hosts** for admin access.$md$,
      '["Audit Linux systems for broad sudo rules, writable cron jobs, unneeded SUID binaries, and outdated kernels.","Audit Windows endpoints for unquoted service paths, weak folder ACLs, and excessive token privileges.","Strong east-west network segmentation prevents a single compromised laptop from pivoting across departments.","Block unnecessary peer-to-peer SMB, RDP, and WinRM traffic directly between standard employee workstations.","Route all administrative access through hardened bastion jump hosts protected by phishing-resistant MFA."]'
    ),

    -- =========================================================================
    -- M37: AD Enumeration with LDAP, PowerView & BloodHound
    -- =========================================================================
    (
      37,
      'cyber-m37-ad-enumeration-ldap-powerview-bloodhound',
      'Active Directory Architecture, LDAP & Graph Hygiene',
      $md$## Plain-English Overview

In enterprise networks, **Active Directory (AD)** acts as the central identity directory controlling who can sign into thousands of laptops, file shares, and servers. Flat spreadsheets of users and groups hide tangled nested permissions. Graph-based review tools (such as **BloodHound**) read directory relationships over **LDAP** to show defenders the exact multi-hop permission paths leading toward **Tier 0** (Domain Admin / Domain Controllers) so teams can prune dangerous shortcuts cleanly.

> **Simple Analogy:** Reading a phonebook page by page will never show you how three connecting subway lines turn a quiet suburb into a five-minute trip to downtown. **BloodHound** draws the subway map of AD permissions so admins immediately spot—and shut down—unintended express tracks.

## How It Works Step-by-Step

1. **Understand core AD building blocks.** Users, computers, security groups, **Organizational Units (OUs)**, **Group Policy Objects (GPOs)**, and domain trusts organize access rules across an enterprise forest.
2. **Adopt Microsoft's Tiered Administration Model (Tier 0 / 1 / 2).**
   - **Tier 0:** Domain Controllers, identity servers, ADCS, PKI (highest crown jewels).
   - **Tier 1:** Enterprise servers, databases, application hosts.
   - **Tier 2:** Standard user laptops and office workstations (never let Tier 0 admins sign in here!).
3. **Review directory hygiene regularly via LDAP & graph audits.** Run authorized read-only posture reviews to flag nested groups, stale admin accounts, excessive local admin reuse, and unmanaged GPO link permissions.
4. **Harden LDAP security.** Enforce **LDAPS** / LDAP signing and channel binding so directory queries stay encrypted and protected from interception or relay.
5. **Break attack paths rather than chasing symptoms.** Removing one misplaced group membership or password-reset right often severs dozens of indirect privilege chains at once.

| Tier Level | Assets Protected | Hard Sign-In Rule |
| --- | --- | --- |
| **Tier 0 (Control Plane)** | Domain Controllers, Entra Connect, ADCS | Dedicated PAW hardware; never browse web/email |
| **Tier 1 (Servers)** | App servers, SQL, file shares | Separate server-admin creds only |
| **Tier 2 (Workstations)** | Employee laptops & kiosks | Standard non-admin daily user accounts |

## Real-World Commands / Configuration Example

Run safe, read-only PowerShell Active Directory hygiene checks to review privileged group membership and stale accounts:

```powershell
# List direct members of Domain Admins (keep this list tiny and audited!)
Get-ADGroupMember -Identity "Domain Admins" |
  Select-Object Name, SamAccountName, ObjectClass

# Identify enabled user accounts inactive for 90+ days
$cutoff = (Get-Date).AddDays(-90)
Get-ADUser -Filter {Enabled -eq $true -and LastLogonDate -lt $cutoff} -Properties LastLogonDate |
  Select-Object SamAccountName, LastLogonDate
```

> **Interview Tip:** Interviewers love asking: "Why do attackers and defenders both care about **graph analysis (BloodHound)** in Active Directory?" Answer directly: humans struggle to trace five nested groups, GPO edits, and delegation edges in flat tables. **Graph visualization** immediately highlights the shortest unintended privilege chains to Tier 0 so defenders can break them efficiently.$md$,
      '["Active Directory centralizes identities, groups, GPOs, and trusts across enterprise Windows environments.","Graph review tools (such as BloodHound) expose indirect multi-hop permission chains invisible in flat lists.","Enforce strict Tier 0 / Tier 1 / Tier 2 administrative separation so Tier 0 credentials never touch standard laptops.","Enable LDAP signing, LDAPS, and channel binding to protect directory queries from interception or relay.","Pruning stale accounts and overly nested privileged groups breaks entire escalation graphs cleanly."]'
    ),

    -- =========================================================================
    -- M38: Kerberoasting, AS-REP & NTLM Relay
    -- =========================================================================
    (
      38,
      'cyber-m38-kerberoasting-asrep-ntlm-relay',
      'Kerberos Security, NTLM Relay Risks & Modern Hardening',
      $md$## Plain-English Overview

Enterprise Windows authentication relies on two protocols: modern **Kerberos** (ticket-based) and legacy **NTLM** (challenge-response). Understanding their core flows helps defenders explain why **weak service-account passwords** expose Kerberos tickets to offline testing (**Kerberoasting** / **AS-REP** risks) and why unsigned legacy NTLM handshakes can be relayed to another server. Fortunately, modern hardening closes every single one of those flaws cleanly.

> **Simple Analogy:** Imagine a concert venue issuing sealed VIP wristbands (**Kerberos tickets**). If the backstage office locks its stamp machine with a four-letter dictionary word, someone inspecting a stamped wristband offline can keep guessing until they match the ink. Locking that stamp with a randomly rotated 120-character code (**gMSA**) ends the guessing game completely.

## How It Works Step-by-Step

1. **Trace Kerberos conceptually (TGT -> TGS).** A user proves identity to the KDC to receive a **TGT (Ticket-Granting Ticket)**. Next, the user requests a **TGS (Service Ticket)** for an app registered with a **Service Principal Name (SPN)**. Because that ticket is encrypted with the service account's secret, weak service passwords invite offline guessing (**Kerberoasting**).
2. **Enforce Kerberos pre-authentication everywhere.** Disabling pre-auth (`DONT_REQ_PREAUTH`) lets anyone request initial encrypted material offline (**AS-REP** risk). Audit and require pre-auth on every user account.
3. **Migrate service accounts to gMSA.** **Group Managed Service Accounts (gMSA)** automatically rotate long, random, high-entropy passwords—eliminating offline cracking practically forever.
4. **Stop NTLM relay attacks with signing and channel binding.** Legacy NTLM lacks mutual server binding by default. Enforce **SMB signing**, **LDAP signing**, **EPA (Extended Protection for Authentication)**, and progressively disable NTLM wherever Kerberos works.
5. **Enforce modern encryption types.** Disable legacy RC4/DES Kerberos encryption types in favor of **AES-256** and place privileged users inside the **Protected Users** security group.

| Risk Concept | Root Cause | Permanent Defensive Control |
| --- | --- | --- |
| **Kerberoasting** | Weak human password on SPN service account | **gMSA** (or 32+ char random secret) + AES-256 |
| **AS-REP Risk** | Kerberos pre-authentication turned off | Audit & re-enable pre-authentication globally |
| **NTLM Relay** | Unsigned SMB/LDAP/HTTP legacy auth | Enforce SMB/LDAP signing, EPA & retire NTLM |
| **RC4 Ticket Weakness** | Legacy weak Kerberos ciphers allowed | Enforce AES-128/256 + Protected Users group |

## Real-World Commands / Configuration Example

Run safe, read-only PowerShell audit checks to detect accounts with pre-authentication disabled or legacy SPN user accounts requiring migration to gMSA:

```powershell
# Audit for any AD user accounts with Kerberos pre-authentication disabled
Get-ADUser -Filter {DoesNotRequirePreAuth -eq $true} |
  Select-Object SamAccountName, Enabled

# Identify standard user accounts carrying SPNs (candidates to migrate to gMSA)
Get-ADUser -Filter {ServicePrincipalName -like "*"} -Properties ServicePrincipalName |
  Select-Object SamAccountName, Enabled
```

> **Interview Tip:** Interviewers frequently ask: "What is the cleanest permanent fix for **Kerberoasting**?" Answer firmly: migrate human-managed SPN accounts to **Group Managed Service Accounts (gMSA)** with automatic long random password rotation, disable legacy RC4 encryption in favor of **AES-256**, and alert on unusual bursts of service-ticket requests.$md$,
      '["Kerberos uses TGT and TGS tickets; weak human passwords on SPN service accounts expose tickets to offline guessing.","Always require Kerberos pre-authentication to eliminate AS-REP risks across all directory accounts.","Migrating service accounts to gMSA provides long, automatically rotated secrets that stop Kerberoasting cleanly.","Block NTLM relay by enforcing SMB signing, LDAP signing, EPA channel binding, and phasing out NTLM.","Move Tier 0 and sensitive admins into Protected Users and enforce AES-256 Kerberos encryption."]'
    ),

    -- =========================================================================
    -- M39: DACL/ACE & Delegation Abuse
    -- =========================================================================
    (
      39,
      'cyber-m39-dacl-ace-delegation-abuse',
      'Active Directory DACLs, ACEs & Delegation Safety',
      $md$## Plain-English Overview

Not every dangerous Active Directory privilege wears the obvious label "Domain Admin." Hidden inside every object's **DACL (Discretionary Access Control List)** are individual **ACE (Access Control Entry)** permissions granting rights like `GenericAll`, `WriteDacl`, or `ForceChangePassword`. Paired with overly broad **Kerberos delegation** settings, a seemingly ordinary account or server can silently control high-value groups or impersonate users across the domain.

> **Simple Analogy:** Imagine an office badge policy stating Maya is *not* a Security Director—yet giving her permission to edit who belongs on the Security Director roster (**WriteDacl / GenericAll**). She effectively holds the exact same keys indirectly until someone cleans up the permission slip.

## How It Works Step-by-Step

1. **Audit high-risk ACE permissions.** Flag non-Tier-0 accounts holding `GenericAll`, `GenericWrite`, `WriteDacl`, `WriteOwner`, or `ForceChangePassword` over sensitive groups, GPOs, or admin objects.
2. **Understand the three Kerberos delegation modes:**
   - **Unconstrained Delegation:** Lets a server reuse any incoming user's TGT widely — **avoid completely** outside Domain Controllers!
   - **Constrained Delegation:** Restricts impersonation strictly to named target services.
   - **Resource-Based Constrained Delegation (RBCD):** Lets the *target resource* decide who may delegate to it — guard write rights carefully!
3. **Protect sensitive accounts explicitly.** Check "Account is sensitive and cannot be delegated" or add Tier 0 accounts to the **Protected Users** group.
4. **Watch directory modification logs continuously.** Monitor AD audit events for unexpected DACL edits, new delegation flags, or sudden changes to AdminSDHolder and GPO links.
5. **Apply least privilege to service desks.** Scope help-desk password resets strictly to Tier 2 user OUs—never domain-wide or over admin accounts.

| Setting / Permission | Why It Needs Review | Safe Hardening Target |
| --- | --- | --- |
| **`GenericAll` / `WriteDacl`** | Indirect full control of target object | Restrict exclusively to Tier 0 admins |
| **Unconstrained Delegation** | Broad credential-forwarding exposure | Eliminate on member servers; use constrained only |
| **RBCD Write Rights** | Unexpected server impersonation path | Lock down computer object write permissions |
| **Protected Users Group** | Blocks legacy delegation & caching | Add all Tier 0 / privileged admin accounts |

## Real-World Commands / Configuration Example

Run safe, read-only PowerShell checks to spot any non-DC computers configured with risky unconstrained delegation:

```powershell
# Find non-Domain-Controller computer objects trusting Unconstrained Delegation
Get-ADComputer -Filter {TrustedForDelegation -eq $true -and PrimaryGroupID -ne 516} |
  Select-Object Name, DNSHostName, Enabled

# Verify Protected Users group membership
Get-ADGroupMember -Identity "Protected Users" |
  Select-Object Name, SamAccountName
```

> **Interview Tip:** Interviewers love asking: "Which **Kerberos delegation** type poses the widest risk on a standard member server?" Answer directly: **Unconstrained Delegation**, because any user authenticating to that server allows the server to cache and reuse their TGT across the domain. Reserve delegation strictly to narrow **Constrained** designs and protect Tier 0 admins with **Protected Users**.$md$,
      '["AD DACLs contain individual ACE entries; rights like GenericAll and WriteDacl confer indirect full takeover power.","Never leave Unconstrained Delegation enabled on standard member servers outside Domain Controllers.","Guard write permissions on computer objects tightly to prevent unauthorized Resource-Based Constrained Delegation.","Place Tier 0 and privileged admins inside the Protected Users group to block risky delegation and legacy auth.","Monitor directory audit logs continuously for unexpected ACL, GPO, and delegation attribute edits."]'
    ),

    -- =========================================================================
    -- M40: ADCS Templates, Cross-Forest Trusts & MSSQL/Exchange/SCCM
    -- =========================================================================
    (
      40,
      'cyber-m40-adcs-trusts-mssql-exchange-sccm',
      'ADCS, Cross-Forest Trusts & Connected Enterprise Systems',
      $md$## Plain-English Overview

Even when Domain Controllers look tidy, enterprises rely on tightly connected side platforms: **ADCS** (Active Directory Certificate Services), **cross-forest trusts**, **MSSQL** database links, **Exchange** mail permissions, and **SCCM / ConfigMgr** software deployment. Because these platforms often run with high privileges and separate admin teams, one overlooked template or trust boundary quietly bypasses your main gate.

> **Simple Analogy:** Imagine securing a bank's front marble vault flawlessly while forgetting that a side maintenance hallway connects the cafeteria, mailroom, and parking office straight behind the teller desk. Enterprise security requires guarding *every* connected bridge equally.

## How It Works Step-by-Step

1. **Harden ADCS certificate templates carefully.** Audit templates permitting low-privileged enrollment *combined with* caller-supplied Subject Alternative Names (SANs) and client-authentication EKUs; enforce manager approval and restrict template edit permissions strictly to Tier 0.
2. **Enforce strict boundaries on cross-forest trusts.** Enable **SID filtering (Quarantine)**, use **Selective Authentication** where full trust is unnecessary, and audit foreign group memberships quarterly.
3. **Treat SCCM / ConfigMgr as Tier 0.** Software deployment servers push commands to every laptop in the company; restrict admin roles, require signed HTTPS client communication, and remove stored high-privilege push accounts.
4. **Lock down MSSQL links and Exchange permissions.** Replace overly broad cross-server SQL links with scoped service roles and review Exchange mailbox/delegate rights regularly.
5. **Unite platform owners under one risk view.** Coordinate Windows, Identity, PKI, Database, and Endpoint teams so connected systems follow identical MFA and tiering standards.

| Enterprise Platform | High-Value Blind Spot | Primary Hardening Control |
| --- | --- | --- |
| **ADCS (PKI)** | Overly open templates allowing arbitrary SANs | Manager approval + strict enrollment & edit ACLs |
| **Cross-Forest Trusts** | Unfiltered cross-domain SIDs | Enable SID filtering + Selective Authentication |
| **SCCM / ConfigMgr** | Wide client-push admin creds | Treat as Tier 0 + HTTPS + minimal admin roles |
| **MSSQL / Exchange** | Over-privileged links & broad mailbox rights | Least-privilege scoped roles + periodic audits |

## Real-World Commands / Configuration Example

Example read-only PowerShell inventory reviewing active AD forest trusts and checking SID-filtering posture:

```powershell
# List domain/forest trusts cleanly for quarterly architecture review
Get-ADTrust -Filter * |
  Select-Object Name, Direction, TrustType, SelectiveAuthentication, SIDFilteringQuarantined
```

```text
# Tier 0 Boundary Checklist for Connected Systems
- ADCS Certificate Authority treated as Tier 0?        [Verify]
- SCCM / ConfigMgr admins isolated from Tier 2?        [Verify]
- Foreign forest trusts use Selective Auth + Filtering?[Verify]
```

> **Interview Tip:** Interviewers frequently ask: "Why must **ADCS** and **SCCM** be protected at the exact same **Tier 0** level as Domain Controllers?" Answer crisply: ADCS issues authentication certificates trusted domain-wide, and SCCM deploys privileged software across the entire fleet—compromising either grants indirect control over identities and endpoints everywhere.$md$,
      '["Connected platforms like ADCS, SCCM, Exchange, and MSSQL often act as hidden paths into Tier 0 control.","Audit ADCS templates tightly to prevent low-privileged users from requesting certificates with arbitrary subject names.","Enable SID filtering and Selective Authentication across cross-forest trusts to bound lateral trust.","Protect SCCM/ConfigMgr with Tier 0 isolation, HTTPS-only client channels, and least-privilege RBAC.","Review MSSQL links and Exchange delegation privileges regularly alongside identity and platform owners."]'
    ),

    -- =========================================================================
    -- M41: Client-Side Execution & HTML Smuggling Concepts
    -- =========================================================================
    (
      41,
      'cyber-m41-client-side-execution-html-smuggling',
      'Client-Side Delivery Risks & HTML Smuggling Defense',
      $md$## Plain-English Overview

Traditional email gateways scan attached `.exe` or `.zip` files right at the corporate border. Modern client-side delivery concepts—such as **HTML smuggling**—illustrate why attachment-only checks fall short: benign-looking HTML files can reconstruct content directly *inside the user's browser* locally, bypassing simple gateway file filters. Strong defense combines browser controls, **Mark-of-the-Web (MotW)** enforcement, script restrictions, and email hardening.

> **Simple Analogy:** Imagine a mailroom scanning every incoming crate for assembled bicycles. Sending flat disconnected metal parts wrapped inside normal cardboard boxes slips past a simple shape scanner—until assembled inside the lobby. Inspecting assembly instructions and restricting risky tools stops it cleanly.

## How It Works Step-by-Step

1. **Understand the delivery concept high-level.** Static HTML pages with embedded data can trigger client-side downloads via standard browser APIs without transferring the final binary directly across proxy filters.
2. **Never rely on attachment blocking alone.** Layer safe email link rewriting, HTML-attachment inspection/isolation, and strict blocking of unexpected scriptable or disk-image file formats (`.iso`, `.lnk`, `.js`, `.hta`) at the gateway.
3. **Preserve and enforce Mark-of-the-Web (MotW).** Windows tags files downloaded from the internet with an alternate data stream warning SmartScreen, Office, and EDR to block risky macros and untrusted launches automatically.
4. **Harden browser and Office attack surface.** Disable Office macros from internet sources, block legacy script hosts where unneeded, and deploy Attack Surface Reduction (ASR) rules.
5. **Validate controls via calm purple-team drills.** Test benign dummy markers (never live malware!) during scheduled exercises to confirm alerts trigger inside proxy, email, and EDR consoles.

| Defense Layer | Role Against Client-Side Risks | Operational Control |
| --- | --- | --- |
| **Email / Web Gateway** | Flags suspicious HTML attachments & downloads | Isolate/sandbox HTML & block risky extensions |
| **Browser Policy** | Limits unexpected file-save patterns | Managed enterprise browser policies & isolation |
| **OS / Mark-of-the-Web** | Preserves origin trust warning | Enforce SmartScreen + macro-from-web blocks |
| **EDR / ASR Rules** | Halts risky script/office child processes | Deploy tested Attack Surface Reduction policies |

## Real-World Commands / Configuration Example

Check whether Windows Mark-of-the-Web (`Zone.Identifier`) metadata is preserved on a downloaded file during a benign defensive test:

```powershell
# Inspect Zone.Identifier stream on a benign downloaded test file (read-only)
Get-Item -Path "$env:USERPROFILE\Downloads\benign_test.txt" -Stream Zone.Identifier -ErrorAction SilentlyContinue |
  Get-Content

# Expected ZoneId=3 means "Internet zone" (protected by SmartScreen & Office macro blocks)
```

> **Interview Tip:** Interviewers love asking: "Why do organizations block internet-sourced Office macros *even* when they run an email gateway?" Answer directly: **defense in depth**—techniques like HTML smuggling or password-protected archives can bypass simple gateway scans, so endpoint controls (MotW, SmartScreen, macro blocks, ASR) form the vital second lock.$md$,
      '["HTML smuggling illustrates conceptually why scanning only raw email attachments misses browser-reconstructed downloads.","Block unexpected HTML attachments and high-risk script/container extensions at mail and web gateways.","Mark-of-the-Web (ZoneId=3) signals SmartScreen and Office to apply strict internet-origin protections.","Disable untrusted Office macros from the internet and enforce Attack Surface Reduction rules on workstations.","Verify detection coverage calmly using harmless benign test markers during coordinated purple-team exercises."]'
    ),

    -- =========================================================================
    -- M42: Process Injection & Process Hollowing Concepts
    -- =========================================================================
    (
      42,
      'cyber-m42-process-injection-process-hollowing',
      'Process Isolation, Injection Concepts & EDR Detection',
      $md$## Plain-English Overview

Operating systems isolate every running program inside its own private **virtual memory space** so a bug in a chat app cannot crash your browser. **Process injection** and **process hollowing** describe classes of behavior where untrusted code attempts to operate *inside* the memory space of a legitimate, trusted process to blend in. Understanding these concepts at an OS-architecture level equips defenders to read EDR telemetry accurately and harden endpoints cleanly.

> **Simple Analogy:** Think of every office department working inside its own locked glass suite. If a stranger steps into the Finance suite wearing a borrowed Finance jacket so lobby cameras think they belong there, a smart security team watches *who unlocked the suite door* rather than just reading the jacket label.

## How It Works Step-by-Step

1. **Understand OS virtual memory boundaries.** Each process holds isolated virtual pages tagged with permissions (`Read`, `Write`, `Execute`). Healthy applications rarely hold writable *and* executable memory pages simultaneously (`RWX`).
2. **Distinguish the two concepts cleanly:**
   - **Process Injection:** Writing or loading code inside an *already running* legitimate process and invoking execution inside it.
   - **Process Hollowing:** Starting a legitimate program in a suspended state, replacing its intended memory image before resuming, so its visible name looks ordinary.
3. **Spot high-signal defensive telemetry.** EDR sensors and Sysmon watch unusual cross-process handle requests, remote memory modifications, suspicious `RWX` page allocations, and unexpected unbacked executable threads.
4. **Harden modern operating systems.** Enable hardware-enforced mitigations (DEP/NX, ASLR, Control Flow Guard, Arbitrary Code Guard where compatible) and keep endpoints patched cleanly.
5. **Correlate memory anomalies with behavior.** Always review parent-child process lineage, outbound network sockets, and user context—avoiding knee-jerk blocks on legitimate debuggers or managed runtimes (like browsers/JIT compilers) without verification.

| Concept | Architectural Pattern | Primary Defensive Signal |
| --- | --- | --- |
| **Virtual Memory Isolation** | Per-process private page tables | `Read/Write` separated from `Execute` (no `RWX`) |
| **Process Injection** | Cross-process memory/thread interaction | Unusual cross-process handle & unbacked threads |
| **Process Hollowing** | Suspended launch + image replacement | Disk-vs-memory mismatch & odd parent lineage |
| **OS Mitigations** | Enforce strict code integrity | DEP/NX, ASLR, CFG, ACG, signed drivers |

## Real-World Commands / Configuration Example

Inspect active Windows Exploit Protection status safely using built-in PowerShell (read-only defensive check):

```powershell
# Review system-wide OS exploit mitigations (DEP, ASLR, CFG)
Get-ProcessMitigation -System | Select-Object Dep, Aslr, Cfg, SeHop
```

> **Interview Tip:** Interviewers frequently ask: "How do defenders notice code hiding inside a legitimate process like `explorer.exe`?" Answer crisply: **behavioral telemetry and memory integrity**—EDR and Volatility look for *unusual cross-process access*, *unbacked executable memory regions*, *image mismatches against the signed file on disk*, and *unexpected outbound connections* coming from a process that normally never talks to the internet.$md$,
      '["Operating systems isolate processes in separate virtual memory spaces with strict page permissions (Read, Write, Execute).","Process injection inserts activity into a running process; process hollowing swaps a suspended process image before launch.","Defenders monitor abnormal cross-process handles, RWX/unbacked memory pages, and disk-vs-memory mismatches.","Enable DEP/NX, ASLR, CFG, and modern OS exploit protections across managed endpoints.","Always verify telemetry against known benign JIT browsers and developer tools to avoid noisy false alarms."]'
    ),

    -- =========================================================================
    -- M43: AV/EDR & AppLocker/WDAC Evasion Concepts
    -- =========================================================================
    (
      43,
      'cyber-m43-av-edr-applocker-wdac-evasion',
      'Endpoint Defense Architecture: EDR, AppLocker & WDAC',
      $md$## Plain-English Overview

Early antivirus checked simple file hashes—so changing a single harmless byte bypassed the check completely. Modern endpoint security layers **behavioral EDR** (watching *what* processes do in real time) with **application allow-listing** (**AppLocker** and **WDAC / App Control for Business**) so unknown, untrusted binaries and scripts cannot execute at all. Evaluating blind spots thoughtfully helps defenders close gaps without blocking everyday engineering work.

> **Simple Analogy:** Traditional block-listing works like a nightclub bouncer checking a printed poster of banned troublemakers—anyone wearing a new hat walks right in. **Allow-listing (WDAC/AppLocker)** flips the rule to a verified guest list: if your badge is not signed by the host, you stay outside.

## How It Works Step-by-Step

1. **Compare legacy AV vs. behavioral EDR.** Signature scanners match known bad files quickly; EDR tracks process trees, script activity, memory permissions, registry changes, and network sockets to catch *novel* behavior.
2. **Deploy allow-listing in Audit Mode first.** Start AppLocker or WDAC in **Audit Mode** across pilot teams so legitimate business apps, updaters, and developer tools appear cleanly in logs before switching to **Enforce Mode**.
3. **Prefer publisher/signature rules over fragile paths.** File-path rules break if users hold write access to a folder; signing-certificate rules survive app updates cleanly while blocking untrusted copies.
4. **Harden scripting engines alongside binaries.** Lock down PowerShell with **Constrained Language Mode** and **Script Block Logging** so scripts cannot bypass allow-listing effortlessly.
5. **Measure gaps honestly through purple teaming.** Every gap noticed in an authorized test becomes a concrete policy rule, alert upgrade, or telemetry fix rather than a dramatic slide deck.

| Defense Approach | Rule Style | Biggest Strength | Operational Watch-Out |
| --- | --- | --- | --- |
| **Signature AV** | Block-list known bad | Fast low-cost baseline | Easily missed by brand-new variants |
| **Behavioral EDR** | Activity telemetry | Spots novel tactics & chains | Needs strong alert tuning & health checks |
| **AppLocker / WDAC** | Explicit allow-list | Stops unknown untrusted code cold | Pilot in Audit Mode to avoid breaking apps |

## Real-World Commands / Configuration Example

Check Windows AppLocker / WDAC enforcement posture safely via read-only PowerShell commands:

```powershell
# Confirm whether WDAC / Code Integrity policies are active (read-only)
Get-CimInstance -Namespace root/Microsoft/Windows/DeviceGuard -ClassName Win32_DeviceGuard |
  Select-Object CodeIntegrityPolicyEnforcementStatus, UsermodeCodeIntegrityPolicyEnforcementStatus

# Inspect configured AppLocker policy summary if deployed
Get-AppLockerPolicy -Effective -Xml | Select-String -Pattern "EnforcementMode"
```

> **Interview Tip:** Interviewers love asking: "What is the biggest operational mistake teams make when rolling out **AppLocker or WDAC**?" Answer directly: **turning on Enforce Mode on day one without piloting Audit Mode**. Always run Audit Mode across representative departments first, whitelist signed publishers cleanly, and keep an emergency rollback policy ready.$md$,
      '["Signature antivirus matches known threats, whereas behavioral EDR monitors runtime process, script, and network actions.","AppLocker and WDAC flip security from block-listing known bad to allow-listing only trusted signed code.","Always deploy application allow-listing in Audit Mode first so legitimate apps and updaters stay healthy.","Prefer cryptographic publisher/signature rules over loose folder-path allow rules.","Pair allow-listing with PowerShell Script Block Logging and Constrained Language Mode for layered endpoint safety."]'
    ),

    -- =========================================================================
    -- M44: Sliver C2 Operations & Artifact Cleanup (Purple-Team Governance)
    -- =========================================================================
    (
      44,
      'cyber-m44-sliver-c2-operations-artifact-cleanup',
      'Purple-Team C2 Emulation Governance & Cleanup',
      $md$## Plain-English Overview

Mature security programs test whether their SOC, SIEM, and EDR *actually catch* coordinated intrusions—not merely whether firewalls are plugged in. Authorized **purple-team emulations** (using structured frameworks such as Sliver in strictly scoped lab/approved engagements) simulate realistic post-access telemetry safely alongside defenders. What defines true professionalism is **transparent coordination, precise timestamp logging, and 100% artifact cleanup** when the exercise wraps up.

> **Simple Analogy:** Think of a theater company running a full fire-drill rehearsal after hours. Every prop is logged on a clipboard, the safety marshals time every alarm, and when rehearsal finishes, the stage crew sweeps the floor clean so nobody confuses a fake smoke box for a real emergency tomorrow.

## How It Works Step-by-Step

1. **Co-author an explicit emulation test plan.** Name target hosts, approved test window, blue-team observers (or blind-test approval from leadership), stop triggers, and exact success metrics (Mean Time to Detect / Contain).
2. **Track every artifact in a live ledger.** Log every temporary test file, account, scheduled task, hash, IP, and UTC timestamp in one shared log so nothing is ever forgotten.
3. **Measure real detection quality—not ego.** Score whether logs arrived, alerts fired, triage steps worked, and containment succeeded within SLA.
4. **Execute verified post-test cleanup.** Terminate all temporary test sessions, revoke exercise tokens, remove test files/tasks, verify hashes are gone, and restore modified configs cleanly.
5. **Close the loop with permanent fixes.** Turn every missed alert into a tested Sigma rule, tuning ticket, or hardening control and re-run only the failed check after shipping the fix.

| Lifecycle Step | Key Discipline | Measurable Outcome |
| --- | --- | --- |
| **Pre-Exercise** | Written plan + kill-switch contacts | Safe scope & clear goals |
| **Execution** | Live UTC ledger of every test action | Accurate correlation against SIEM |
| **Debrief** | Joint red + blue timeline review | Exact MTTD / gap inventory |
| **Cleanup** | Remove & verify zero leftover artifacts | Clean production baseline confirmed |

## Real-World Commands / Configuration Example

Example shared **Artifact Cleanup Ledger** verified jointly by assessment leads and blue-team owners at closeout:

```yaml
exercise_id: PT-2026-Q4-01
cleanup_verification:
  - host: "10.80.5.9"
    artifact_type: "benign_test_marker_file"
    path: "C:\\ProgramData\\orion_drill_marker.txt"
    created_utc: "2026-12-30T10:15:00Z"
    removed_utc: "2026-12-30T12:05:11Z"
    verified_absent_by: "blue-team-lead"
  - host: "10.80.5.9"
    artifact_type: "temp_service_account"
    account: "drill_temp_ro"
    status: "deleted_and_verified"
signoff_complete: true
```

> **Interview Tip:** Interviewers frequently ask: "What is the most critical closing step of an authorized red-team or C2 emulation?" Answer clearly: **complete, verified artifact cleanup and joint debrief**. Leaving stray test accounts, scripts, or lingering sessions behind creates real risk for the client—and a written cleanup verification signed off with defenders proves professionalism.$md$,
      '["Authorized purple-team emulations measure real SOC detection and containment speed against realistic scenarios.","Always maintain a live UTC ledger tracking every file, account, config change, and timestamp created in an exercise.","Evaluate success by detection gaps closed and controls improved rather than treating tests as competitions.","Verify complete removal of every temporary artifact, session, and account jointly with defenders after closeout.","Follow every debrief with prioritized Sigma detections, logging fixes, and targeted retests."]'
    ),

    -- =========================================================================
    -- M45: AWS, Azure, GCP IAM & M365 Security
    -- =========================================================================
    (
      45,
      'cyber-m45-cloud-iam-m365-attacks',
      'Multi-Cloud IAM & Microsoft 365 Identity Security',
      $md$## Plain-English Overview

In the cloud, **identity is the perimeter**. A single over-privileged **AWS IAM role**, **Azure Managed Identity**, **GCP service account**, or risky **Microsoft 365 OAuth app consent** can expose storage buckets, secrets, and billing controls across an entire company—even behind spotless firewalls. Mastering least-privilege cloud IAM, short-lived workload tokens, and conditional access stops most cloud breaches before they begin.

> **Simple Analogy:** Cloud IAM is the master electrical breaker panel for a skyscraper. Leaving one switch labeled "Everything — Always On" unlocked lets a single mistake cut power or open doors across all forty floors simultaneously. Clean IAM labels and scopes every floor individually.

## How It Works Step-by-Step

1. **Eliminate static long-lived cloud keys.** Replace hardcoded AWS access keys or downloaded GCP JSON key files with short-lived federated roles (**OIDC workload identity**, managed identities, SSO).
2. **Enforce strict least privilege on every IAM role.** Never grant `*` wildcard admin actions to application workloads; scope permissions explicitly to the exact bucket, table, or queue required.
3. **Protect cloud instance metadata endpoints.** Enforce session-oriented metadata checks (such as **IMDSv2** on AWS) so SSRF vulnerabilities cannot effortlessly steal workload tokens.
4. **Lock down Microsoft 365 & SaaS OAuth consents.** Require admin approval for third-party OAuth apps requesting broad mail or file scopes, enforce phishing-resistant MFA, and review sign-in anomalies via Conditional Access.
5. **Audit cross-account and public exposure regularly.** Review shared storage buckets, public IAM trust policies, and unused break-glass admin accounts continuously.

| Cloud Platform | High-Impact IAM Risk | Core Hardening Control |
| --- | --- | --- |
| **AWS** | Wildcard `*:*` roles, long-lived keys, IMDSv1 | Least-privilege policies, IAM Identity Center, IMDSv2 |
| **Azure / M365** | Broad OAuth app consent, missing MFA | Conditional Access, admin consent workflow, PIM |
| **GCP** | Downloaded service-account JSON keys | Workload Identity Federation + narrow IAM roles |

## Real-World Commands / Configuration Example

Read-only cloud CLI posture check examples verifying metadata protection and service-account hygiene:

```bash
# AWS: Confirm an EC2 instance requires IMDSv2 session tokens (read-only)
aws ec2 describe-instances \
  --query "Reservations[].Instances[].[InstanceId,MetadataOptions.HttpTokens]" \
  --output table

# GCP: List IAM policy bindings at project level for least-privilege review
gcloud projects get-iam-policy YOUR_PROJECT_ID --format="table(bindings.role,bindings.members)"
```

> **Interview Tip:** Interviewers love asking: "Why are **downloaded cloud service-account JSON keys** discouraged?" Answer plainly: **they are long-lived static secrets** that easily leak inside Git repos, laptops, or backups and remain valid until manually rotated. Prefer **Workload Identity Federation / short-lived OIDC tokens** that expire automatically in minutes.$md$,
      '["In cloud environments, IAM identity permissions define your primary security boundary across APIs and data.","Replace long-lived static access keys and JSON key files with short-lived federated workload identities.","Enforce least-privilege IAM bindings instead of broad wildcard roles for application workloads.","Mandate IMDSv2-style metadata protections so SSRF bugs cannot steal cloud workload tokens easily.","Require admin approval for M365 OAuth app consents paired with phishing-resistant MFA and Conditional Access."]'
    ),

    -- =========================================================================
    -- M46: Cloud Defense & Google Cloud SCC
    -- =========================================================================
    (
      46,
      'cyber-m46-cloud-defense-google-cloud-scc',
      'Cloud Defense Architecture & Google Cloud SCC',
      $md$## Plain-English Overview

Cloud teams deploy dozens of new databases, buckets, and serverless functions every week. Manual quarterly spreadsheets cannot keep up with that speed. Strong cloud defense combines **preventative guardrails** (organization policies that block public buckets automatically), **centralized posture visibility** (such as **Google Cloud Security Command Center (SCC)**), and **tamper-resistant audit logging** so exposures get caught and routed for repair in minutes.

> **Simple Analogy:** Think of a modern skyscraper's automated fire-safety console. Building rules prevent anyone from wiring a stove beside a paint locker (**Org Policies**). Meanwhile, a single central dashboard flags any propped-open rooftop door across twenty buildings instantaneously (**Google Cloud SCC**).

## How It Works Step-by-Step

1. **Apply organization-wide preventative guardrails.** Use **Org Policies** (GCP), **SCPs** (AWS), or **Azure Policies** to enforce uniform baselines: block public storage by default, forbid external key downloads, and restrict allowed regions.
2. **Centralize findings inside Security Command Center (SCC).** SCC aggregates misconfigurations, vulnerability findings, IAM recommendations, and threat alerts into one prioritized posture dashboard across every project.
3. **Stream immutable audit logs outside application projects.** Export Cloud Audit Logs, VPC Flow Logs, and DNS logs into a dedicated locked-down security logging project with strict retention locks.
4. **Automate safe remediation workflows.** Route high-severity exposures (public bucket, wide SSH `0.0.0.0/0` rule) directly into engineering ticket queues with clear Terraform fix links.
5. **Measure posture drift continuously.** Track mean time to close critical cloud misconfigurations just like software outages.

| Defense Pillar | Example Control | Security Outcome |
| --- | --- | --- |
| **Preventative Guardrails** | Org Policies / SCPs blocking public buckets | Stops risky deployments before launch |
| **Posture Management** | Google Cloud SCC continuous scanning | Flags drift across all projects in one view |
| **Immutable Audit Logs** | Centralized locked logging project | Preserves trustworthy incident evidence |
| **Automated Triage** | Route critical findings to owner tickets | Cuts exposure window from weeks to hours |

## Real-World Commands / Configuration Example

Inspect active GCP organization policy constraints and list high-severity Security Command Center findings (read-only):

```bash
# Review effective uniform bucket-level access guardrail on a GCP project
gcloud resource-manager org-policies describe constraints/storage.uniformBucketLevelAccess \
  --project=YOUR_PROJECT_ID --effective

# List active HIGH or CRITICAL SCC findings (read-only)
gcloud scc findings list YOUR_ORG_ID \
  --filter='state="ACTIVE" AND (severity="HIGH" OR severity="CRITICAL")' \
  --page-size=10
```

> **Interview Tip:** Interviewers frequently ask: "What is the key difference between a **preventative guardrail** (Org Policy / SCP) and a **detective control** (SCC finding)?" Answer succinctly: **preventative guardrails block bad changes *before* they happen** (even if someone has Editor rights), while **detective controls spot drift and active anomalies quickly** across deployed assets so teams fix them fast.$md$,
      '["Use Org Policies, SCPs, or Azure Policies as preventative guardrails blocking risky defaults before deployment.","Centralize posture drift, IAM alerts, and vulnerability findings across projects using Google Cloud SCC.","Stream cloud audit and VPC flow logs into a separate, restricted, immutable security project.","Route critical misconfigurations straight into owner ticket queues with concrete IaC fix guidance.","Pair preventative guardrails with continuous detective monitoring to keep pace with fast cloud teams."]'
    ),

    -- =========================================================================
    -- M47: Container & Kubernetes Isolation Security
    -- =========================================================================
    (
      47,
      'cyber-m47-container-kubernetes-escapes',
      'Container & Kubernetes Security Hardening',
      $md$## Plain-English Overview

Containers package apps cleanly and scale effortlessly, yet beginners often mistake them for full virtual machines. Containers **share the host Linux kernel**—relying on **namespaces** (what a container can *see*) and **cgroups** (how much CPU/RAM it can *use*) for isolation. Misconfiguring a **Kubernetes** pod as `privileged`, mounting host folders, or granting broad RBAC rights weakens those thin walls dramatically.

> **Simple Analogy:** Virtual machines are separate detached houses with their own plumbing and roofs. Containers are apartments inside one shared building: quiet and fast when walls stay sealed—but punching a hole through a shared utility pipe (**privileged host mount**) lets trouble reach the whole building.

## How It Works Step-by-Step

1. **Understand container isolation clearly.** Linux namespaces isolate PIDs, filesystems, and networks; cgroups cap resource exhaustion. Always keep host kernels patched promptly.
2. **Enforce Pod Security Standards (`restricted`).** Block `privileged: true`, forbid `hostPath` / `hostNetwork` mounts, run containers as **non-root UID**, drop unneeded Linux capabilities, and use read-only root filesystems.
3. **Shrink images and remove unnecessary shells.** Minimal distroless images carry far fewer vulnerabilities and tools than bulky full-OS base images.
4. **Lock down Kubernetes RBAC and Secrets.** Grant narrow namespace-scoped roles—never hand `cluster-admin` to application pods—and disable auto-mounting service-account tokens where unneeded.
5. **Apply east-west NetworkPolicies.** By default, every pod can talk to every other pod in a cluster; add explicit `NetworkPolicy` allow-lists isolating databases from frontend namespaces.

| Risky Setting | Impact on Cluster | Safe Hardening Default |
| --- | --- | --- |
| **`privileged: true`** | Breaks container isolation boundary | Forbidden under `restricted` policy |
| **`hostPath: /`** | Exposes underlying node filesystem | Remove host mounts; use managed volumes |
| **Root container UID 0** | Raises impact of runtime bugs | `runAsNonRoot: true` + drop capabilities |
| **Wide `cluster-admin` RBAC** | Full cluster control from one pod | Narrow namespace `Role` + least privilege |

## Real-World Commands / Configuration Example

A clean, hardened Kubernetes Pod security specification following least-privilege defaults:

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
```

```bash
# Audit cluster for any privileged pods (read-only)
kubectl get pods --all-namespaces -o jsonpath='{range .items[?(@.spec.containers[*].securityContext.privileged==true)]}{.metadata.namespace}{"/"}{.metadata.name}{"\n"}{end}'
```

> **Interview Tip:** Interviewers love asking: "How does a **container** differ from a **virtual machine** in security isolation?" Answer cleanly: **VMs run separate guest kernels** on a hypervisor (stronger boundary, heavier footprint), whereas **containers share the host Linux kernel** via namespaces and cgroups (lighter and faster, making non-root settings, dropping capabilities, and kernel patching essential).$md$,
      '["Containers share the host Linux kernel using namespaces and cgroups, making them lighter but less isolated than full VMs.","Forbid privileged pods, hostPath mounts, and root containers by enforcing Kubernetes restricted Pod Security Standards.","Use minimal distroless images and read-only root filesystems to shrink both attack surface and CVE counts.","Scope Kubernetes RBAC strictly per namespace and disable automatic service-account token mounts when unnecessary.","Add explicit NetworkPolicies because Kubernetes allows pod-to-pod traffic cluster-wide by default."]'
    ),

    -- =========================================================================
    -- M48: IaC, CI/CD & Software Supply Chain Security (SBOM/VEX, BeyondProd)
    -- =========================================================================
    (
      48,
      'cyber-m48-iac-cicd-supply-chain-security',
      'IaC, CI/CD & Software Supply Chain Security',
      $md$## Plain-English Overview

Even spotless application code ships unsafely if a **Terraform** template opens a bucket publicly, a **CI/CD pipeline** leaks deploy secrets, or an upstream open-source library is compromised. Modern **DevSecOps** and Google's **BeyondProd** philosophy secure the entire factory floor: scanning Infrastructure-as-Code in pull requests, running ephemeral hardened build runners, generating **SBOMs & VEX** advisories, and requiring signed build provenance before anything enters production.

> **Simple Analogy:** Inspecting every loaf of bread *after* it hits store shelves catches problems too late. Securing the flour supplier (**dependencies**), sealing the oven line (**CI/CD runners**), and stamping tamper-proof batch seals on every box (**signed provenance & SBOM**) protects every customer automatically.

## How It Works Step-by-Step

1. **Shift IaC checks left into pull requests.** Scan Terraform/Kubernetes templates automatically for public storage, overly wide firewall CIDRs (`0.0.0.0/0`), unencrypted disks, and hardcoded secrets before merging.
2. **Harden CI/CD pipelines and build runners.** Require branch protection + peer review on `main`, use **ephemeral single-use runners**, pin third-party pipeline actions to immutable commit SHAs, and swap static deploy keys for **OIDC federation**.
3. **Track dependencies with SBOMs and VEX.** A **Software Bill of Materials (SBOM)** lists every package inside a release; **VEX (Vulnerability Exploitability eXchange)** tells consumers accurately whether a listed CVE is actually reachable/affected or not.
4. **Verify build provenance (BeyondProd / SLSA mindset).** Cryptographically sign built containers and enforce admission controllers so production clusters accept *only* verified builds produced by trusted CI pipelines.
5. **Prepare rapid dependency response.** Automated lockfiles and Dependabot/Renovate alerts turn newly announced upstream bugs into clean one-click upgrade PRs.

| Supply Chain Control | Problem Prevented | Practical Tooling Pattern |
| --- | --- | --- |
| **IaC Scanning in PRs** | Deploying public buckets / wide CIDRs | `checkov` / `tfsec` checks on pull requests |
| **Hardened CI/CD** | Stolen secrets & untrusted PR builds | OIDC auth, branch protection, pinned SHAs |
| **SBOM + VEX** | Blind panic during upstream CVE alerts | Automated inventory + exploitability notes |
| **Signed Provenance** | Tampered or rogue images in production | Sigstore/Cosign signing + admission policy |

## Real-World Commands / Configuration Example

A clean Terraform security default plus defensive pull-request supply-chain checklist:

```hcl
# Terraform: enforce private access and encryption by default on object storage
resource "aws_s3_bucket_public_access_block" "app_assets" {
  bucket                  = aws_s3_bucket.app_assets.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

```text
# BeyondProd / CI/CD Verification Gate Checklist
[1] Branch protection + mandatory peer review enabled on main
[2] Pipeline uses short-lived OIDC tokens (zero static cloud keys)
[3] Third-party actions pinned to immutable commit SHAs
[4] SBOM generated + container image signed before production admission
```

> **Interview Tip:** Interviewers love asking: "How do **SBOM** and **VEX** work together?" Give a crisp plain-English answer: an **SBOM** is the *ingredient label* listing every library inside your software, while **VEX** adds *context* confirming whether a vulnerable ingredient actually affects your product or is unreachable—saving teams from chasing hundreds of irrelevant alerts.$md$,
      '["Scan Terraform and IaC templates inside pull requests so public buckets and wide CIDRs never reach production.","Harden CI/CD pipelines using branch protection, peer review, ephemeral runners, pinned commit SHAs, and OIDC auth.","SBOMs list every packaged dependency while VEX clarifies whether a given upstream CVE actually impacts the product.","Follow BeyondProd principles by verifying cryptographically signed build provenance before deploying to production.","Automated lockfiles and dependency updates shrink upstream vulnerability exposure windows dramatically."]'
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
-- 2. Seed 16 Dedicated Hands-On Labs/CTFs for Cybersecurity Class 3 (M33-M48)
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
    -- M33: Scoping & RoE (Quiz)
    (
      33,
      'lab-cyber-m33-roe-scoping-quiz',
      'Pentest Scoping, RoE & Discovery Quiz',
      'quiz',
      'Verify safe scoping habits, Rules of Engagement requirements, gentle discovery pacing, and emergency stop procedures across five scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm33q1",
            "topic": "Emergency Stop",
            "question": "A fragile production printer stops responding during an authorized subnet check. What should you do immediately?",
            "options": [
              "Pause testing, notify the RoE emergency contact, and log exact timestamps",
              "Scan the printer faster to check if it reboots",
              "Keep silent and finish the rest of the week"
            ],
            "correctIndex": 0,
            "explanation": "Immediate transparent communication prevents small hiccups from becoming major outages."
          },
          {
            "id": "cm33q2",
            "topic": "RoE Elements",
            "question": "Which item is essential inside every Rules of Engagement document?",
            "options": [
              "Exact in-scope ranges, excluded fragile assets, testing hours, and stop contacts",
              "Your personal home Wi-Fi password",
              "Instructions to skip all documentation"
            ],
            "correctIndex": 0,
            "explanation": "Explicit boundaries keep both testers and operations teams protected."
          },
          {
            "id": "cm33q3",
            "topic": "Pacing",
            "question": "Why should active port discovery use conservative rate limits on corporate networks?",
            "options": [
              "Aggressive bursts can overwhelm older switches, firewalls, or embedded devices",
              "Slow scans hide the client domain name forever",
              "TCP packets fail under 100 Mbps"
            ],
            "correctIndex": 0,
            "explanation": "Gentle pacing gathers clean inventory safely without disrupting live business traffic."
          },
          {
            "id": "cm33q4",
            "topic": "Passive First",
            "question": "Why review DNS and cloud inventories before starting active checks?",
            "options": [
              "You spot owned assets safely without sending unnecessary traffic to fragile endpoints",
              "It deletes open firewall rules automatically",
              "It replaces written permission"
            ],
            "correctIndex": 0,
            "explanation": "Passive baselines focus active testing strictly where justified."
          },
          {
            "id": "cm33q5",
            "topic": "Exposure Hygiene",
            "question": "What should happen to a forgotten listening port discovered with no business owner?",
            "options": [
              "Assign ownership for review and close/restrict it cleanly",
              "Leave it open to the public internet",
              "Ignore it until next year"
            ],
            "correctIndex": 0,
            "explanation": "Reducing unneeded listeners shrinks overall attack surface permanently."
          }
        ]
      }',
      null
    ),

    -- M34: Vulnerability Validation (Quiz)
    (
      34,
      'lab-cyber-m34-vuln-validation-quiz',
      'Vulnerability Validation & Backport Audit Quiz',
      'quiz',
      'Separate false positives from verified exposures across five real-world scanner triage and code-review scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm34q1",
            "topic": "Backports",
            "question": "Why do Linux vulnerability scanners sometimes report false positives on patched OpenSSL packages?",
            "options": [
              "OS vendors backport security fixes without changing the base upstream version banner",
              "Linux never patches security bugs",
              "Scanners only check desktop icons"
            ],
            "correctIndex": 0,
            "explanation": "Always inspect package manager changelogs before escalating version-only warnings."
          },
          {
            "id": "cm34q2",
            "topic": "PoC Safety",
            "question": "What must you do before touching any public proof-of-concept script from the internet?",
            "options": [
              "Inspect it statically line by line offline inside a disposable isolated lab",
              "Run it immediately as root on production",
              "Email it to all staff"
            ],
            "correctIndex": 0,
            "explanation": "Untrusted scripts may crash hosts or hide unintended malicious behavior."
          },
          {
            "id": "cm34q3",
            "topic": "Context",
            "question": "Which factor matters MOST alongside CVSS when prioritizing patching?",
            "options": [
              "Real internet exposure, asset value, and active compensating controls",
              "How scary the CVE name sounds",
              "Alphabetical package order"
            ],
            "correctIndex": 0,
            "explanation": "Risk depends on actual exposure and business impact, not a raw score alone."
          },
          {
            "id": "cm34q4",
            "topic": "Reporting",
            "question": "What helps developers fix a verified finding fastest?",
            "options": [
              "Exact affected asset, safe verification evidence, target fix/version, and retest criteria",
              "A 400-page raw unedited scanner PDF",
              "Removing severity ratings"
            ],
            "correctIndex": 0,
            "explanation": "Focused actionable guidance cuts remediation turnaround dramatically."
          },
          {
            "id": "cm34q5",
            "topic": "Closure",
            "question": "When is a verified vulnerability truly closed?",
            "options": [
              "After the patch deploys and a targeted retest confirms the exposure is gone",
              "When someone writes probably fixed in chat",
              "Thirty days after the alert arrived"
            ],
            "correctIndex": 0,
            "explanation": "Verification retesting ensures the fix actually took effect on every affected node."
          }
        ]
      }',
      null
    ),

    -- M35: Password Hygiene & Auth Auditing (Quiz)
    (
      35,
      'lab-cyber-m35-password-hygiene-quiz',
      'Authentication Policy & Hash Hygiene Quiz',
      'quiz',
      'Confirm modern NIST password guidance, Argon2id vs legacy hash resistance, and safe framework practices.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm35q1",
            "topic": "Hashing Cost",
            "question": "Why does Argon2id protect leaked password databases far better than NTLM or MD5?",
            "options": [
              "Unique salts plus tunable memory and CPU hardness slow GPU guessing sharply",
              "Argon2id turns passwords into short 4-digit PINs",
              "MD5 requires paid hardware"
            ],
            "correctIndex": 0,
            "explanation": "Memory-hard hashing neutralizes cheap parallel GPU cracking speed advantages."
          },
          {
            "id": "cm35q2",
            "topic": "NIST Policy",
            "question": "Which password policy matches modern NIST SP 800-63B guidance best?",
            "options": [
              "14+ character passphrases, breached-password screening, and MFA without forced short rotation",
              "8-character passwords changed every 30 days",
              "Shared team admin passwords stored in chat"
            ],
            "correctIndex": 0,
            "explanation": "Long unique passphrases plus MFA resist both offline guessing and credential stuffing."
          },
          {
            "id": "cm35q3",
            "topic": "Data Handling",
            "question": "During an authorized audit, how should weak credential findings be handled in reports?",
            "options": [
              "Mask/redact real values and document policy counts without dumping plaintext secrets",
              "Paste all employee passwords into a public PDF",
              "Post examples in company-wide Slack"
            ],
            "correctIndex": 0,
            "explanation": "Audit reports prove risk safely without creating a brand-new credential leak."
          },
          {
            "id": "cm35q4",
            "topic": "Throttling",
            "question": "Why prefer smart risk-based throttling over aggressive indefinite account lockouts?",
            "options": [
              "It blocks guessing bursts while preventing attackers from intentionally locking out real employees",
              "It disables audit logs",
              "It removes MFA prompts"
            ],
            "correctIndex": 0,
            "explanation": "Smart backoff preserves both security and employee availability."
          },
          {
            "id": "cm35q5",
            "topic": "Frameworks",
            "question": "What keeps structured assessment frameworks safe during authorized testing?",
            "options": [
              "Using verified scope, non-destructive check modes, and clear UTC action logs",
              "Running random modules across unrelated subnets",
              "Skipping approval"
            ],
            "correctIndex": 0,
            "explanation": "Controlled execution gives clean findings without collateral damage."
          }
        ]
      }',
      null
    ),

    -- M36: Privilege Escalation & Segmentation Audit (CLI Terminal)
    (
      36,
      'lab-cyber-m36-privesc-audit-cli',
      'Privilege Hygiene & Segmentation Audit Lab',
      'cli_terminal',
      'Run safe read-only audit checks to spot the Linux host carrying an overly broad NOPASSWD sudo misconfiguration, then submit the verification flag.',
      '{
        "device": "linux",
        "console_name": "Baseline Hardening Audit Shell",
        "prompt_prefix": "audit@jump:~$",
        "privileged_prefix": "audit@jump:#",
        "suggested_commands": [
          "help",
          "check sudo-audit",
          "check east-west",
          "check bastions",
          "clear"
        ],
        "objectives": [
          { "id": "sudo", "command_match": "check sudo-audit", "label": "Inspect Linux sudoers posture across staging hosts" },
          { "id": "ew", "command_match": "check east-west", "label": "Verify east-west workstation segmentation rules" },
          { "id": "bastion", "command_match": "check bastions", "label": "Check admin jump-host MFA requirements" }
        ],
        "command_responses": {
          "check sudo-audit": "10.80.1.10   sudo_scope=exact_readonly   [OK]\n10.80.1.15   sudo_scope=NOPASSWD_ALL     [ALERT: prune immediately!]",
          "check east-west": "Workstation -> Workstation SMB/RDP/WinRM: BLOCKED [OK]",
          "check bastions": "Bastion SSH/RDP MFA: WebAuthn enforced [OK]"
        },
        "flag_instruction": "Audit complete! Replace dots with underscores in the flagged host IP: ORION{SUDO_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{SUDO_10_80_1_15}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M37: AD Enumeration & Tiering Review (CLI Terminal)
    (
      37,
      'lab-cyber-m37-ad-graph-review-cli',
      'Active Directory Tiering & Graph Review Lab',
      'cli_terminal',
      'Inspect summarized LDAP/BloodHound posture outputs to identify the workstation violating Tier 0 administrative separation, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "AD Posture Graph Console",
        "prompt_prefix": "iam@ad-audit:~$",
        "privileged_prefix": "iam@ad-audit:#",
        "suggested_commands": [
          "help",
          "ad check-tier0",
          "ad check-ldap",
          "ad check-stale",
          "clear"
        ],
        "objectives": [
          { "id": "tier0", "command_match": "ad check-tier0", "label": "Review Tier 0 sign-in boundary violations" },
          { "id": "ldap", "command_match": "ad check-ldap", "label": "Verify LDAP signing and channel binding" },
          { "id": "stale", "command_match": "ad check-stale", "label": "Confirm inactive privileged account audit" }
        ],
        "command_responses": {
          "ad check-tier0": "Host          Role          Alert\n10.80.2.10    Tier2-Laptop  ALERT: Domain Admin session cached on workstation\n10.80.2.2     PAW-01        OK: Dedicated hardened Tier 0 console",
          "ad check-ldap": "LDAP Signing: Required | Channel Binding: Enforced [OK]",
          "ad check-stale": "Inactive privileged accounts (>90d): 0 [OK]"
        },
        "flag_instruction": "Review complete! Replace dots with underscores in the Tier 2 host IP with the violation: ORION{TIER0_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{TIER0_10_80_2_10}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M38: Kerberoasting, AS-REP & NTLM Relay Defense (Quiz)
    (
      38,
      'lab-cyber-m38-kerberos-ntlm-quiz',
      'Kerberos Hardening & NTLM Relay Defense Quiz',
      'quiz',
      'Verify defensive controls closing Kerberoasting, AS-REP, RC4 encryption, and NTLM relay risks across five enterprise scenarios.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm38q1",
            "topic": "Kerberoasting Fix",
            "question": "Which account type permanently eliminates weak human passwords on Windows SPN service accounts?",
            "options": [
              "Group Managed Service Account (gMSA) with automatic rotation",
              "Shared standard user with 8-character password",
              "Guest account"
            ],
            "correctIndex": 0,
            "explanation": "gMSAs use long, randomly generated secrets rotated automatically by Active Directory."
          },
          {
            "id": "cm38q2",
            "topic": "AS-REP Defense",
            "question": "Which setting must stay enabled on AD user accounts to prevent AS-REP offline risk?",
            "options": [
              "Kerberos pre-authentication",
              "Anonymous SMB guest access",
              "Plaintext Telnet"
            ],
            "correctIndex": 0,
            "explanation": "Pre-authentication forces identity verification before the KDC issues encrypted ticket material."
          },
          {
            "id": "cm38q3",
            "topic": "NTLM Relay",
            "question": "Which pair of controls blocks classic NTLM relay chains effectively?",
            "options": [
              "SMB/LDAP signing plus Extended Protection for Authentication (EPA)",
              "Disabling Windows Defender",
              "Opening port 445 publicly"
            ],
            "correctIndex": 0,
            "explanation": "Message signing and channel binding prevent replaying captured handshakes to another host."
          },
          {
            "id": "cm38q4",
            "topic": "Cipher Hygiene",
            "question": "Which Kerberos encryption family should enterprises standardize on while retiring RC4?",
            "options": ["AES-256", "DES", "ROT13"],
            "correctIndex": 0,
            "explanation": "AES-256 replaces legacy RC4/DES with modern strong encryption."
          },
          {
            "id": "cm38q5",
            "topic": "Protected Users",
            "question": "Who belongs inside the Active Directory Protected Users security group?",
            "options": [
              "Privileged Tier 0 and sensitive administrative accounts",
              "Guest lobby kiosks only",
              "Printer queues"
            ],
            "correctIndex": 0,
            "explanation": "Protected Users blocks NTLM fallback, weak ciphers, and risky credential delegation."
          }
        ]
      }',
      null
    ),

    -- M39: DACL/ACE & Delegation Triage (CTF)
    (
      39,
      'lab-cyber-m39-dacl-delegation-triage',
      'AD DACL & Delegation Posture Challenge',
      'ctf',
      'Review the Active Directory permission audit table below to pinpoint the object exposing an unsafe unconstrained delegation or broad ACL risk, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "AD Permission & Delegation Audit Snapshot",
        "alerts": [
          { "host": "10.80.3.12", "service": "ACL", "status": "CRITICAL", "metric": "GenericAll + Unconstrained Delegation on Member Server", "tone": "amber", "note": "Non-DC server can cache incoming TGTs and edit privileged group ACL." },
          { "host": "10.80.3.2", "service": "DC01", "status": "HEALTHY", "metric": "Domain Controller (Protected baseline)", "tone": "verified", "note": "Expected DC configuration." },
          { "host": "10.80.3.5", "service": "HELPDESK", "status": "HEALTHY", "metric": "Password reset scoped strictly to Tier 2 OU", "tone": "verified", "note": "Least privilege verified." },
          { "host": "10.80.3.9", "service": "AUTH", "status": "HEALTHY", "metric": "All Tier 0 admins in Protected Users", "tone": "verified", "note": "Legacy delegation blocked." }
        ],
        "diagnosis": {
          "service_options": ["ACL", "DC01", "HELPDESK", "AUTH"],
          "host_options": ["10.80.3.12", "10.80.3.2", "10.80.3.5", "10.80.3.9"],
          "expected_service": "ACL",
          "expected_host": "10.80.3.12",
          "success_message": "Risky AD object confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Identify the CRITICAL row combining GenericAll with Unconstrained Delegation."
        },
        "hints": [
          "Focus on the CRITICAL member server row.",
          "The label is ACL on host 10.80.3.12.",
          "Replace dots with underscores: ORION{SERVICE_10_80_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{ACL_10_80_3_12}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M40: ADCS, Trusts & Enterprise Platforms (Quiz)
    (
      40,
      'lab-cyber-m40-adcs-trusts-quiz',
      'ADCS, Cross-Forest Trusts & SCCM Security Quiz',
      'quiz',
      'Test your knowledge of PKI template safety, trust boundaries, SCCM Tier 0 hygiene, and database/mail permissions.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm40q1",
            "topic": "ADCS Templates",
            "question": "Which ADCS certificate template combination poses the highest impersonation risk?",
            "options": [
              "Low-privileged enrollment plus caller-supplied subject names and client auth EKU",
              "Manager approval required with strict Tier 0 ACLs",
              "Expired revoked certificate list"
            ],
            "correctIndex": 0,
            "explanation": "Allowing arbitrary SANs on user-enrollable auth certificates lets callers impersonate privileged accounts."
          },
          {
            "id": "cm40q2",
            "topic": "Forest Trusts",
            "question": "Which setting limits cross-forest trust access strictly to explicitly approved users?",
            "options": ["Selective Authentication + SID Filtering", "Anonymous guest trust", "Disabling firewalls"],
            "correctIndex": 0,
            "explanation": "Selective Auth and SID Filtering prevent unintended forest-wide identity sprawl."
          },
          {
            "id": "cm40q3",
            "topic": "SCCM Hygiene",
            "question": "Why should SCCM / ConfigMgr be governed as Tier 0 infrastructure?",
            "options": [
              "It can push privileged commands and software across nearly every managed endpoint",
              "It prints cafeteria menus",
              "It only stores PNG wallpapers"
            ],
            "correctIndex": 0,
            "explanation": "Endpoint management tools carry fleet-wide control equivalent to domain admins."
          },
          {
            "id": "cm40q4",
            "topic": "MSSQL Links",
            "question": "How should cross-server database links be restricted?",
            "options": [
              "Dedicated least-privilege read/write roles limited to needed views",
              "Mapping every link directly to sa sysadmin",
              "Opening TCP 1433 publicly"
            ],
            "correctIndex": 0,
            "explanation": "Scoped database roles keep one app bug from crossing into unrelated servers."
          },
          {
            "id": "cm40q5",
            "topic": "Governance",
            "question": "Who should align on Tier 0 boundary rules for PKI, SCCM, and Exchange?",
            "options": [
              "Jointly across Identity, Endpoint, Database, and Security Architecture owners",
              "Only summer interns",
              "Nobody until after an outage"
            ],
            "correctIndex": 0,
            "explanation": "Shared tiering standards close blind spots between siloed platform teams."
          }
        ]
      }',
      null
    ),

    -- M41: Client-Side & HTML Smuggling Defense (CTF Log Triage)
    (
      41,
      'lab-cyber-m41-html-smuggling-triage',
      'Client-Side Delivery & MotW Triage Challenge',
      'ctf',
      'Review the email and endpoint gateway table below to identify the workstation flagging an HTML attachment download lacking Mark-of-the-Web checks, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Mail Gateway & Endpoint MotW Telemetry",
        "alerts": [
          { "host": "10.80.4.21", "service": "MOTW", "status": "CRITICAL", "metric": "Suspicious HTML attachment reconstructed local file · MotW missing", "tone": "amber", "note": "Recommend gateway HTML isolation and ASR rule enforcement." },
          { "host": "10.80.4.5", "service": "MAIL", "status": "HEALTHY", "metric": "DMARC reject + extension block active", "tone": "verified", "note": "Risky script attachments blocked." },
          { "host": "10.80.4.9", "service": "OFFICE", "status": "HEALTHY", "metric": "Internet macros disabled via policy", "tone": "verified", "note": "Compliant workstation." },
          { "host": "10.80.4.12", "service": "BROWSER", "status": "HEALTHY", "metric": "Managed isolation policy enforced", "tone": "verified", "note": "Safe download scanning active." }
        ],
        "diagnosis": {
          "service_options": ["MOTW", "MAIL", "OFFICE", "BROWSER"],
          "host_options": ["10.80.4.21", "10.80.4.5", "10.80.4.9", "10.80.4.12"],
          "expected_service": "MOTW",
          "expected_host": "10.80.4.21",
          "success_message": "Alert confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL endpoint where MotW metadata was missing."
        },
        "hints": [
          "Focus on the CRITICAL row noting HTML local reconstruction.",
          "The label is MOTW on host 10.80.4.21.",
          "Replace dots with underscores: ORION{SERVICE_10_80_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{MOTW_10_80_4_21}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M42: Process Isolation & EDR Telemetry (Quiz)
    (
      42,
      'lab-cyber-m42-process-telemetry-quiz',
      'Process Isolation & EDR Behavioral Quiz',
      'quiz',
      'Verify core OS virtual memory boundaries, injection vs hollowing concepts, and high-signal EDR detections.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm42q1",
            "topic": "Memory Pages",
            "question": "Which memory page permission combination draws close scrutiny from EDR sensors on standard native apps?",
            "options": ["Simultaneous Read-Write-Execute (RWX)", "Read-only data pages", "Normal unmapped guard pages"],
            "correctIndex": 0,
            "explanation": "Writable executable memory rarely appears outside managed JIT engines and flags potential runtime code modification."
          },
          {
            "id": "cm42q2",
            "topic": "Concept Contrast",
            "question": "How does process hollowing differ from classic injection into an already-running app?",
            "options": [
              "Hollowing starts a legitimate process suspended and replaces its memory before resuming",
              "Hollowing only changes desktop wallpaper colors",
              "They happen exclusively inside printers"
            ],
            "correctIndex": 0,
            "explanation": "Hollowing creates a mismatch between the benign signed disk file and its modified in-memory code."
          },
          {
            "id": "cm42q3",
            "topic": "Mitigations",
            "question": "Which trio of OS protections hardens endpoints against memory-corruption execution?",
            "options": ["DEP/NX, ASLR, and Control Flow Guard (CFG)", "Telnet, FTP, and SMBv1", "Disable updates permanently"],
            "correctIndex": 0,
            "explanation": "Layered OS protections block executing data pages and randomize layout targets."
          },
          {
            "id": "cm42q4",
            "topic": "False Positives",
            "question": "Why must analysts consider legitimate browsers and developer runtimes when hunting RWX memory?",
            "options": [
              "JIT compilers legitimately create dynamic code pages and require context before alerting",
              "Browsers never use RAM",
              "Developer laptops do not run OS kernels"
            ],
            "correctIndex": 0,
            "explanation": "Correlating process name, signing, parent lineage, and network activity avoids noisy false alarms."
          },
          {
            "id": "cm42q5",
            "topic": "Network Clue",
            "question": "Which event strengthens suspicion around a normal system binary showing odd memory flags?",
            "options": [
              "Unexpected external network sockets initiated by a binary that never normally browses online",
              "Normal local display resolution refresh",
              "Scheduled OS backup verification"
            ],
            "correctIndex": 0,
            "explanation": "Combining memory integrity clues with behavioral network anomalies delivers high-confidence detection."
          }
        ]
      }',
      null
    ),

    -- M43: AppLocker & WDAC Allow-Listing (Quiz)
    (
      43,
      'lab-cyber-m43-wdac-applocker-quiz',
      'AppLocker, WDAC & Allow-Listing Design Quiz',
      'quiz',
      'Test your ability to roll out behavioral EDR and application allow-listing safely without breaking business workflows.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm43q1",
            "topic": "Rollout Hygiene",
            "question": "What should always come BEFORE enabling AppLocker or WDAC Enforce Mode company-wide?",
            "options": [
              "Running Audit Mode on pilot groups to log legitimate software and updaters cleanly",
              "Turning off Enforce logging permanently",
              "Blocking OS updates"
            ],
            "correctIndex": 0,
            "explanation": "Audit Mode prevents painful accidental lockouts of critical line-of-business software."
          },
          {
            "id": "cm43q2",
            "topic": "Rule Quality",
            "question": "Why are cryptographic publisher/signature rules safer than user-writable folder path rules?",
            "options": [
              "Signatures remain valid across updates and cannot be spoofed by dropping unknown files in an allowed folder",
              "Path rules require zero testing",
              "Signatures disable TLS"
            ],
            "correctIndex": 0,
            "explanation": "Trusting verified signatures avoids writable-path bypasses completely."
          },
          {
            "id": "cm43q3",
            "topic": "Scripting",
            "question": "Which PowerShell controls pair best with binary allow-listing?",
            "options": [
              "Script Block Logging and Constrained Language Mode",
              "Allowing unsigned remote downloads",
              "Disabling execution history"
            ],
            "correctIndex": 0,
            "explanation": "Full visibility and narrowed script capabilities reinforce allow-listing policies."
          },
          {
            "id": "cm43q4",
            "topic": "Core Concept",
            "question": "What is the main advantage of allow-listing over legacy block-listing?",
            "options": [
              "Unknown untrusted programs fail closed even before any antivirus signature exists",
              "It eliminates the need for backups",
              "It encrypts Wi-Fi automatically"
            ],
            "correctIndex": 0,
            "explanation": "Allow-listing stops brand-new unseen binaries by default."
          },
          {
            "id": "cm43q5",
            "topic": "Feedback Loop",
            "question": "How should teams respond when an authorized test finds an allow-list gap?",
            "options": [
              "Narrow the rule, update policy in Audit then Enforce, and verify the gap closes",
              "Disable WDAC forever",
              "Hide the report"
            ],
            "correctIndex": 0,
            "explanation": "Iterative tuning steadily strengthens real endpoint posture."
          }
        ]
      }',
      null
    ),

    -- M44: Purple-Team Emulation & Cleanup Verification (CLI Terminal)
    (
      44,
      'lab-cyber-m44-purple-cleanup-cli',
      'Purple-Team Debrief & Artifact Cleanup Lab',
      'cli_terminal',
      'Verify closeout cleanup logs after a scoped purple-team exercise to identify the single host still missing artifact removal sign-off, then submit the flag.',
      '{
        "device": "linux",
        "console_name": "Purple-Team Closeout Console",
        "prompt_prefix": "lead@purple:~$",
        "privileged_prefix": "lead@purple:#",
        "suggested_commands": [
          "help",
          "ledger check-files",
          "ledger check-accounts",
          "ledger check-sessions",
          "clear"
        ],
        "objectives": [
          { "id": "files", "command_match": "ledger check-files", "label": "Confirm temporary marker file cleanup status" },
          { "id": "accts", "command_match": "ledger check-accounts", "label": "Verify exercise test account deletion" },
          { "id": "sess", "command_match": "ledger check-sessions", "label": "Ensure zero active emulation sessions remain" }
        ],
        "command_responses": {
          "ledger check-files": "10.80.5.3   orion_drill_marker.txt  REMOVED [Verified]\n10.80.5.9   orion_drill_marker.txt  PENDING CLEANUP [ALERT]",
          "ledger check-accounts": "drill_temp_ro: DELETED & VERIFIED across all hosts [OK]",
          "ledger check-sessions": "Active emulation sessions: 0 [OK]"
        },
        "flag_instruction": "Closeout check complete! Replace dots with underscores in the host IP still pending cleanup: ORION{CLEAN_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{CLEAN_10_80_5_9}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M45: Multi-Cloud IAM & M365 Posture (CTF Log Triage)
    (
      45,
      'lab-cyber-m45-cloud-iam-triage',
      'Cloud IAM & M365 Exposure Triage Challenge',
      'ctf',
      'Inspect the multi-cloud identity posture table below to pinpoint the resource running wildcard IAM permissions with static long-lived keys, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "Multi-Cloud IAM & Identity Posture Snapshot",
        "alerts": [
          { "host": "10.90.1.8", "service": "IAM", "status": "CRITICAL", "metric": "Wildcard *:* role + static JSON key + IMDSv1", "tone": "amber", "note": "Migrate immediately to Workload Identity Federation and least privilege." },
          { "host": "10.90.1.2", "service": "M365", "status": "HEALTHY", "metric": "Conditional Access + WebAuthn MFA enforced", "tone": "verified", "note": "Admin consent required for OAuth apps." },
          { "host": "10.90.1.5", "service": "SSO", "status": "HEALTHY", "metric": "Short-lived OIDC federation active", "tone": "verified", "note": "Zero static keys found." },
          { "host": "10.90.1.14", "service": "VAULT", "status": "HEALTHY", "metric": "Automated secret rotation every 24h", "tone": "verified", "note": "Compliant workload." }
        ],
        "diagnosis": {
          "service_options": ["IAM", "M365", "SSO", "VAULT"],
          "host_options": ["10.90.1.8", "10.90.1.2", "10.90.1.5", "10.90.1.14"],
          "expected_service": "IAM",
          "expected_host": "10.90.1.8",
          "success_message": "High-risk cloud identity confirmed! Format the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Find the CRITICAL row combining wildcard permissions with static keys."
        },
        "hints": [
          "Focus on the CRITICAL row flagging IMDSv1 and static JSON keys.",
          "The label is IAM on host 10.90.1.8.",
          "Replace dots with underscores: ORION{SERVICE_10_90_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{IAM_10_90_1_8}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M46: Cloud Defense & Google Cloud SCC (Quiz)
    (
      46,
      'lab-cyber-m46-gcp-scc-defense-quiz',
      'Cloud Guardrails & Google Cloud SCC Quiz',
      'quiz',
      'Check your mastery of preventative Org Policies, centralized SCC detection, immutable audit logging, and automated drift remediation.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "cm46q1",
            "topic": "Guardrails vs Detection",
            "question": "How do preventative Org Policies/SCPs complement detective tools like Google Cloud SCC?",
            "options": [
              "Org Policies block unsafe configs before deployment; SCC flags drift and active threats across live resources",
              "Org Policies delete SCC findings permanently",
              "Both only scan physical office printers"
            ],
            "correctIndex": 0,
            "explanation": "Layered prevention plus rapid continuous detection keeps pace with dynamic cloud environments."
          },
          {
            "id": "cm46q2",
            "topic": "Immutable Logs",
            "question": "Why export Cloud Audit Logs into a separate locked-down security project?",
            "options": [
              "So app-project compromises cannot delete or alter historical evidence",
              "To lower DNS TTL automatically",
              "To bypass MFA on admin logins"
            ],
            "correctIndex": 0,
            "explanation": "Separating log custody protects forensic timelines cleanly."
          },
          {
            "id": "cm46q3",
            "topic": "Automation",
            "question": "What cuts cloud exposure windows from weeks to hours most effectively?",
            "options": [
              "Routing high-severity SCC findings straight to resource owners with IaC fix links",
              "Reviewing CSV spreadsheets once a year",
              "Turning off alerting during deployments"
            ],
            "correctIndex": 0,
            "explanation": "Fast owner-routed feedback turns alerts into quick pull-request fixes."
          },
          {
            "id": "cm46q4",
            "topic": "Key Policy",
            "question": "Which Org Policy sharply lowers static credential leak risk in GCP?",
            "options": [
              "Disabling service-account JSON key creation across projects",
              "Enabling public buckets globally",
              "Allowing unrestricted SSH 0.0.0.0/0"
            ],
            "correctIndex": 0,
            "explanation": "Blocking long-lived key creation steers teams cleanly toward Workload Identity Federation."
          },
          {
            "id": "cm46q5",
            "topic": "Visibility",
            "question": "What does a single SCC posture dashboard replace for multi-project orgs?",
            "options": [
              "Blind spots from checking dozens of siloed cloud consoles manually",
              "Encrypting laptops at rest",
              "Patching physical Wi-Fi routers"
            ],
            "correctIndex": 0,
            "explanation": "Unified visibility surfaces the highest-risk misconfigurations instantaneously."
          }
        ]
      }',
      null
    ),

    -- M47: Container & Kubernetes Isolation Audit (CLI Terminal)
    (
      47,
      'lab-cyber-m47-k8s-hardening-cli',
      'Kubernetes Pod Security & RBAC Audit Lab',
      'cli_terminal',
      'Run safe read-only kubectl audit checks to pinpoint the namespace/pod running privileged with a host mount, then submit the verification flag.',
      '{
        "device": "linux",
        "console_name": "K8s Cluster Security Console",
        "prompt_prefix": "sec@k8s-audit:~$",
        "privileged_prefix": "sec@k8s-audit:#",
        "suggested_commands": [
          "help",
          "k8s check-pods",
          "k8s check-rbac",
          "k8s check-netpol",
          "clear"
        ],
        "objectives": [
          { "id": "pods", "command_match": "k8s check-pods", "label": "Scan pod securityContext for privileged or hostPath flags" },
          { "id": "rbac", "command_match": "k8s check-rbac", "label": "Verify namespace RBAC least-privilege scoping" },
          { "id": "netpol", "command_match": "k8s check-netpol", "label": "Confirm east-west NetworkPolicies isolate databases" }
        ],
        "command_responses": {
          "k8s check-pods": "NodeIP       Pod                Flags\n10.90.2.10   web-frontend       non-root, readOnlyFS [OK]\n10.90.2.14   legacy-debug-pod   privileged=true, hostPath=/ [ALERT]",
          "k8s check-rbac": "Application pods bound to cluster-admin: 0 [OK]",
          "k8s check-netpol": "Database namespace default-deny ingress: ACTIVE [OK]"
        },
        "flag_instruction": "Cluster audit complete! Replace dots with underscores in the alerted node IP: ORION{POD_<IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{POD_10_90_2_14}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M48: CI/CD & Supply Chain Security (CTF Log Triage)
    (
      48,
      'lab-cyber-m48-cicd-supplychain-triage',
      'CI/CD, SBOM/VEX & Provenance Audit Challenge',
      'ctf',
      'Review the software supply-chain pipeline audit table to locate the single service missing signed build provenance and SBOM generation, then submit the flag.',
      '{
        "mode": "log_triage",
        "difficulty": "intermediate",
        "table_title": "CI/CD Supply Chain & BeyondProd Compliance Snapshot",
        "alerts": [
          { "host": "10.90.3.25", "service": "SBOM", "status": "CRITICAL", "metric": "Unsigned container image · Unpinned CI actions · No SBOM", "tone": "amber", "note": "Block production admission until image signing and SBOM/VEX attach cleanly." },
          { "host": "10.90.3.4", "service": "OIDC", "status": "HEALTHY", "metric": "Short-lived federated pipeline tokens active", "tone": "verified", "note": "Zero static deploy keys." },
          { "host": "10.90.3.9", "service": "IAC", "status": "HEALTHY", "metric": "PR Terraform policy scanning enforced", "tone": "verified", "note": "Public buckets blocked pre-merge." },
          { "host": "10.90.3.12", "service": "SIGN", "status": "HEALTHY", "metric": "Cosign provenance verified at admission", "tone": "verified", "note": "BeyondProd compliant." }
        ],
        "diagnosis": {
          "service_options": ["SBOM", "OIDC", "IAC", "SIGN"],
          "host_options": ["10.90.3.25", "10.90.3.4", "10.90.3.9", "10.90.3.12"],
          "expected_service": "SBOM",
          "expected_host": "10.90.3.25",
          "success_message": "Supply chain gap confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Look for the CRITICAL pipeline row missing signed provenance and SBOM."
        },
        "hints": [
          "Spot the CRITICAL row with unsigned images and unpinned CI actions.",
          "The label is SBOM on host 10.90.3.25.",
          "Replace dots with underscores: ORION{SERVICE_10_90_X_Y}."
        ]
      }',
      encode(digest(convert_to('ORION{SBOM_10_90_3_25}', 'UTF8'), 'sha256'), 'hex')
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
