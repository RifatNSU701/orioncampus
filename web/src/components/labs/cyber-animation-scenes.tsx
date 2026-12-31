import type { ReactNode } from "react";
import type { AnimationKey } from "@/lib/animation-map";

export interface CyberAnimationStep {
  headline: string;
  explanation: string;
  delta: string;
  tone?: "cobalt" | "verified" | "amber";
}

export type CyberAnimationKey =
  | "cia-threat-model"
  | "tls-pki-handshake"
  | "web-request-defense"
  | "soc-siem-pipeline"
  | "ad-identity-graph"
  | "cloud-k8s-isolation"
  | "memory-stack-defenses"
  | "ai-llm-guardrail";

export const CYBER_STEPS_BY_KEY: Record<
  CyberAnimationKey,
  CyberAnimationStep[]
> = {
  "cia-threat-model": [
    {
      headline: "Incoming request reaches the perimeter edge",
      explanation:
        "Every user action starts outside the trust boundary. Instead of trusting the network automatically, defense in depth places multiple simple checkpoints between outsiders and sensitive assets.",
      delta: "Boundary: Untrusted External -> Perimeter Firewall",
      tone: "cobalt",
    },
    {
      headline: "Perimeter & identity check authenticates the caller",
      explanation:
        "Firewalls allow only approved ports (like HTTPS 443), while MFA and email checks (SPF, DKIM, DMARC) verify identity before traffic steps further inside.",
      delta: "AAA Step 1: Authentication verified  |  Ports 23/3389 blocked",
      tone: "cobalt",
    },
    {
      headline: "OS permissions enforce least privilege",
      explanation:
        "On Linux or Windows hosts, strict POSIX modes (like chmod 600 on keys), scoped sudo rules, and non-admin daily accounts stop one mistake from unlocking the whole machine.",
      delta: "AAA Step 2: Least Privilege active  |  Only needed files accessible",
      tone: "cobalt",
    },
    {
      headline: "Input validation protects core data integrity",
      explanation:
        "Before touching a database, applications separate untrusted data from instructions using parameterized queries—protecting Confidentiality, Integrity, and Availability.",
      delta: "CIA Protected: Parameterized query blocks unexpected syntax",
      tone: "verified",
    },
    {
      headline: "Immutable audit log records the action",
      explanation:
        "Every allowed and denied check writes a timestamped UTC entry to central logs (Accounting). If a later alert fires, analysts reconstruct what happened cleanly.",
      delta: "AAA Step 3: Accounting logged  |  All 4 layers active",
      tone: "verified",
    },
  ],
  "tls-pki-handshake": [
    {
      headline: "Browser opens ClientHello with hybrid key share",
      explanation:
        "Your browser starts a TLS 1.3 handshake asking for modern AEAD ciphers and offering both a classical curve share (X25519) and a post-quantum share (ML-KEM-768).",
      delta: "ClientHello: TLS 1.3  |  X25519 + ML-KEM-768",
      tone: "cobalt",
    },
    {
      headline: "Server presents its PKI certificate chain",
      explanation:
        "The web server responds with its domain certificate issued by a trusted Certificate Authority (renewed automatically via ACME) plus its matching hybrid key share.",
      delta: "ServerHello: Cert signed by Root CA  |  Hybrid key reply",
      tone: "cobalt",
    },
    {
      headline: "Browser validates domain, expiry, and CA trust",
      explanation:
        "Before sending any password or cookie, the browser checks three facts: the domain name matches, dates are valid, and the certificate chains back to a trusted Root CA.",
      delta: "PKI Chain: Verified OK  |  Impersonation blocked",
      tone: "verified",
    },
    {
      headline: "Shared session keys derive with forward secrecy",
      explanation:
        "Combining classical X25519 with post-quantum ML-KEM protects today's traffic against both current eavesdroppers and future harvest-now, decrypt-later threats.",
      delta: "Key Agreement: X25519 + ML-KEM -> Fresh ephemeral secret",
      tone: "verified",
    },
    {
      headline: "Encrypted AEAD tunnel protects bulk traffic",
      explanation:
        "Application data now flows smoothly inside AES-256-GCM or ChaCha20-Poly1305 frames. Any tampering breaks the authentication tag and drops the packet immediately.",
      delta: "Channel Active: TLS 1.3 AEAD  |  Integrity + Privacy ON",
      tone: "verified",
    },
  ],
  "web-request-defense": [
    {
      headline: "Browser applies Same-Origin Policy and CORS",
      explanation:
        "Each website tab stays isolated by scheme, host, and port. Cross-origin API calls succeed only when CORS headers explicitly allow that exact trusted origin.",
      delta: "SOP Active  |  CORS allow-list matched",
      tone: "cobalt",
    },
    {
      headline: "CSP and CSRF tokens guard the browser session",
      explanation:
        "Content Security Policy blocks untrusted scripts and framing (clickjacking), while SameSite cookies and anti-CSRF tokens stop forged state-changing requests.",
      delta: "CSP + HttpOnly + SameSite=Lax + CSRF token verified",
      tone: "cobalt",
    },
    {
      headline: "API verifies object ownership (stops IDOR)",
      explanation:
        "Even with valid login cookies, the server checks that the signed-in user actually owns the requested invoice or record ID before returning any data.",
      delta: "AuthZ Check: owner_id === user.id  -> ALLOWED",
      tone: "verified",
    },
    {
      headline: "Parameterized SQL keeps data separate from code",
      explanation:
        "Incoming search or login strings bind strictly as typed parameters inside prepared statements so untrusted input can never rewrite database queries.",
      delta: "Query Safe: SELECT ... WHERE email = $1",
      tone: "verified",
    },
    {
      headline: "SSRF allowlist protects internal services",
      explanation:
        "When the backend fetches an external webhook or preview URL, it blocks loopback, private subnets, and cloud metadata IPs (169.254.169.254) unconditionally.",
      delta: "Egress Filtered: Private/metadata IPs DENIED",
      tone: "amber",
    },
  ],
  "soc-siem-pipeline": [
    {
      headline: "Endpoints stream Sysmon and OS telemetry",
      explanation:
        "Workstations and servers emit structured UTC events covering process creation, network connections, DNS lookups, and Windows Security Event IDs.",
      delta: "Telemetry: Sysmon + EVTX + Zeek -> Collector",
      tone: "cobalt",
    },
    {
      headline: "SIEM normalizes logs into one timeline",
      explanation:
        "Splunk or Elastic standardizes differing vendor names into shared fields (src_ip, user, host) synchronized via NTP so cross-tool searches line up accurately.",
      delta: "Normalized UTC Schema: Firewall + Identity + Endpoint",
      tone: "cobalt",
    },
    {
      headline: "Sigma and YARA rules flag high-signal alerts",
      explanation:
        "Curated Sigma log rules and YARA file patterns scan events continuously, surfacing genuine anomalies while tuned exclusions keep false-positive noise low.",
      delta: "Alert Triggered: Event 1102 / Suspicious PID (High)",
      tone: "amber",
    },
    {
      headline: "Analyst triages scope with KAPE & Volatility",
      explanation:
        "Instead of cloning huge disks blindly, responders collect targeted artifacts (KAPE), inspect live RAM (Volatility), and run Hayabusa timelines to confirm exact impact.",
      delta: "Triage Complete: 1 affected host scoped (WS-09)",
      tone: "cobalt",
    },
    {
      headline: "Containment, recovery, and lessons learned",
      explanation:
        "Defenders isolate the host, revoke tokens, rebuild cleanly from trusted images, patch root cause, and feed a new tuned detection rule straight back into the SIEM.",
      delta: "Resolved: Isolated -> Rebuilt -> Rule updated",
      tone: "verified",
    },
  ],
  "ad-identity-graph": [
    {
      headline: "Client signs in and requests a Kerberos TGT",
      explanation:
        "Instead of sending a raw password to every server, the workstation proves identity to the Key Distribution Center (KDC) using pre-authentication and receives a sealed TGT.",
      delta: "Client <-> KDC: Pre-auth OK -> TGT issued (AES-256)",
      tone: "cobalt",
    },
    {
      headline: "KDC issues a scoped Service Ticket (TGS)",
      explanation:
        "To access an internal file or SQL app, the client trades its TGT for a Service Ticket encrypted for that SPN. Using gMSA auto-rotated secrets stops offline guessing.",
      delta: "TGS Issued  |  Service protected by gMSA",
      tone: "cobalt",
    },
    {
      headline: "Signing and EPA stop NTLM relay attempts",
      explanation:
        "SMB signing, LDAP signing, and Extended Protection for Authentication (EPA) ensure captured legacy handshakes cannot be replayed against a different server.",
      delta: "Relay Blocked: SMB/LDAP Signing + EPA ON",
      tone: "verified",
    },
    {
      headline: "Tiered AD boundary blocks lateral jump to Tier 0",
      explanation:
        "Because Tier 0 admins belong to Protected Users and sign in only from hardened PAW devices, a compromised Tier 2 laptop holds zero reusable admin path.",
      delta: "Blocked: Tier 2 Laptop -> X -> Tier 0 Domain Controller",
      tone: "amber",
    },
    {
      headline: "Graph review verifies clean least-privilege paths",
      explanation:
        "Periodic BloodHound-style graph audits confirm no unintended GenericAll, WriteDacl, or unconstrained delegation edges sneak back toward Domain Admins.",
      delta: "Graph Verified: 0 unintended paths to Tier 0",
      tone: "verified",
    },
  ],
  "cloud-k8s-isolation": [
    {
      headline: "Developer opens a reviewed Git commit",
      explanation:
        "Supply-chain safety starts before deployment. Branch protection enforces peer review, while automated IaC scans catch public buckets and wide firewall CIDRs inside the pull request.",
      delta: "PR Gate: Peer Review + IaC Scan Passed",
      tone: "cobalt",
    },
    {
      headline: "Hardened CI builds image and attaches SBOM",
      explanation:
        "An ephemeral build runner using short-lived OIDC tokens (zero static cloud keys) compiles the container and generates a Software Bill of Materials (SBOM) with VEX context.",
      delta: "CI/CD: Ephemeral Runner -> Image + SBOM Generated",
      tone: "cobalt",
    },
    {
      headline: "Artifact signing stamps build provenance",
      explanation:
        "Before touching production, the pipeline signs the container cryptographically. Admission policies reject any unsigned or tampered image automatically.",
      delta: "Provenance Verified: Cosign signature valid",
      tone: "verified",
    },
    {
      headline: "Kubernetes runs pod inside a hardened sandbox",
      explanation:
        "Linux namespaces and cgroups isolate the app as a non-root UID with a read-only filesystem, dropped capabilities, no privileged host mounts, and strict NetworkPolicies.",
      delta: "K8s Pod: non-root · readOnlyFS · privileged=false",
      tone: "verified",
    },
    {
      headline: "Least-privilege cloud IAM scopes API calls",
      explanation:
        "Short-lived workload identity tokens grant access strictly to the one needed bucket or table, while Google Cloud SCC watches continuously for posture drift.",
      delta: "Cloud IAM: Narrow role + SCC Monitoring Active",
      tone: "verified",
    },
  ],
  "memory-stack-defenses": [
    {
      headline: "Function creates an isolated stack frame",
      explanation:
        "When a native function starts, the CPU tracks local variables below RSP, places a secret Stack Canary right beside the saved return address, and prepares clean return flow.",
      delta: "Stack Layout: [Local Buffer] [Canary] [Saved RIP]",
      tone: "cobalt",
    },
    {
      headline: "Stack Canary detects buffer overflow immediately",
      explanation:
        "If missing bounds checks cause data to spill past the buffer edge, the canary word changes first. Before returning, the program notices the mismatch and aborts safely.",
      delta: "Alert: Canary altered -> Safe abort (no hijack)",
      tone: "amber",
    },
    {
      headline: "DEP/NX marks data pages non-executable",
      explanation:
        "Hardware page tables separate Read/Write data from Execute instructions. Even if stray bytes land on the stack or heap, the CPU refuses to run them directly.",
      delta: "Page Flag: Stack/Heap = RW (Execute BLOCKED)",
      tone: "verified",
    },
    {
      headline: "ASLR & CFI shield code-reuse targets",
      explanation:
        "ASLR randomizes base addresses on every launch, while Control Flow Integrity (and hardware shadow stacks like Intel CET) blocks unexpected indirect jump targets.",
      delta: "ASLR Randomized  |  CFI Validating Return Paths",
      tone: "verified",
    },
    {
      headline: "Hardware TEE protects secrets below the OS",
      explanation:
        "For high-value keys and sensitive AI workloads, TPMs and Confidential Computing TEEs (like Intel TDX) encrypt RAM and anchor trust directly in silicon.",
      delta: "Hardware Root: Memory Encrypted + Attested",
      tone: "verified",
    },
  ],
  "ai-llm-guardrail": [
    {
      headline: "Untrusted external content enters the pipeline",
      explanation:
        "Emails, web pages, PDFs, and tool outputs may carry hidden indirect prompt injections. Every external input receives an explicit untrusted-data label at entry.",
      delta: "Input Tag: origin = untrusted_document",
      tone: "amber",
    },
    {
      headline: "CaMeL separates control planning from reading",
      explanation:
        "Instead of mixing orders and untrusted text inside one privileged prompt, a quarantined reader extracts safe structured facts with zero access to sensitive tools.",
      delta: "Isolated: Quarantined Reader has 0 write/send tools",
      tone: "cobalt",
    },
    {
      headline: "Deterministic MCP policy gate checks tool calls",
      explanation:
        "Outside the LLM, application code verifies narrow MCP server scopes, pinned digests, egress allow-lists, and human confirmation rules before any side effect executes.",
      delta: "Policy Gate: Scope checked  |  High-risk needs human OK",
      tone: "cobalt",
    },
    {
      headline: "Output filtering & privacy guardrails run",
      explanation:
        "Before returning answers, deterministic checks redact secrets, enforce data minimization, and monitor query patterns for extraction spikes or model drift.",
      delta: "Guardrails: Secrets redacted  |  Drift watch active",
      tone: "verified",
    },
    {
      headline: "Audited response delivered with UTC log trail",
      explanation:
        "The user receives a clean, grounded answer while an immutable audit log records exact tool calls, approvals, origins, and timestamps for GRC governance.",
      delta: "Delivered & Logged: Traceable, scoped, compliant",
      tone: "verified",
    },
  ],
};

function CyberNode({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  state = "idle",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle: string;
  state?: "idle" | "active" | "verified" | "amber";
}) {
  const stroke =
    state === "active"
      ? "#1B3B8C"
      : state === "verified"
        ? "#15803D"
        : state === "amber"
          ? "#B45309"
          : "#CBD5E1";
  const fill =
    state === "active"
      ? "#EFF4FC"
      : state === "verified"
        ? "#F0FDF4"
        : state === "amber"
          ? "#FFFBEB"
          : "#FFFFFF";

  return (
    <g className="transition-all duration-700 ease-in-out">
      {state !== "idle" && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={12}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.28}
          strokeWidth={3}
        />
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={9}
        fill={fill}
        stroke={stroke}
        strokeWidth={state === "idle" ? 1.4 : 2}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 - 4}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={600}
        fill="#0F172A"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {title}
      </text>
      <text
        x={x + w / 2}
        y={y + h / 2 + 13}
        textAnchor="middle"
        fontSize={10}
        fill="#475569"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {subtitle}
      </text>
    </g>
  );
}

function TokenBadge({
  x,
  y,
  label,
  color = "#1B3B8C",
  width = 64,
}: {
  x: number;
  y: number;
  label: string;
  color?: string;
  width?: number;
}) {
  return (
    <g
      style={{
        transform: `translate(${x - width / 2}px, ${y}px)`,
        transition: "transform 700ms ease-in-out",
      }}
    >
      <rect x={0} y={0} width={width} height={22} rx={6} fill={color} />
      <text
        x={width / 2}
        y={14.5}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        fill="#FFFFFF"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {label}
      </text>
    </g>
  );
}

function renderCiaThreatModel(step: number) {
  const layers = [
    { x: 35, title: "Perimeter", sub: "Firewall & MFA", active: step >= 1 },
    { x: 225, title: "OS Perms", sub: "Least Privilege", active: step >= 2 },
    { x: 415, title: "Validation", sub: "Prepared SQL", active: step >= 3 },
    { x: 605, title: "Audit Log", sub: "UTC Accounting", active: step >= 4 },
  ];
  const tokenX = [72, 115, 305, 495, 685][step] ?? 115;

  return (
    <g>
      <rect x={22} y={50} width={756} height={198} rx={14} fill="#FAF9F6" stroke="#E2E8F0" strokeWidth={1.3} />
      <text x={400} y={76} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        CONCENTRIC DEFENSE-IN-DEPTH &amp; AAA VERIFICATION
      </text>

      {layers.slice(0, 3).map((l, idx) => (
        <line
          key={l.title}
          x1={l.x + 158}
          y1={146}
          x2={layers[idx + 1].x}
          y2={146}
          stroke={layers[idx + 1].active ? "#15803D" : "#CBD5E1"}
          strokeWidth={layers[idx + 1].active ? 3 : 2}
          className="transition-all duration-700 ease-in-out"
        />
      ))}

      {layers.map((l, idx) => (
        <CyberNode
          key={l.title}
          x={l.x}
          y={108}
          w={158}
          h={76}
          title={l.title}
          subtitle={l.sub}
          state={
            step === idx + 1
              ? "active"
              : l.active
                ? "verified"
                : "idle"
          }
        />
      ))}

      <TokenBadge
        x={tokenX}
        y={204}
        label={step >= 3 ? "ALLOWED" : "REQUEST"}
        color={step >= 3 ? "#15803D" : "#1B3B8C"}
        width={76}
      />

      {/* CIA Footer Strip */}
      {[
        { x: 140, label: "Confidentiality", ok: step >= 2 },
        { x: 340, label: "Integrity", ok: step >= 3 },
        { x: 540, label: "Availability", ok: step >= 4 },
      ].map((p) => (
        <g key={p.label}>
          <rect
            x={p.x}
            y={264}
            width={150}
            height={26}
            rx={6}
            fill={p.ok ? "#F0FDF4" : "#FFFFFF"}
            stroke={p.ok ? "#BBF7D0" : "#CBD5E1"}
          />
          <text
            x={p.x + 75}
            y={281}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={600}
            fill={p.ok ? "#15803D" : "#475569"}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {p.label}: {p.ok ? "OK" : "CHECK"}
          </text>
        </g>
      ))}
    </g>
  );
}

function renderTlsPki(step: number) {
  const tunnelOn = step >= 4;
  return (
    <g>
      {/* Tunnel background */}
      {tunnelOn && (
        <rect x={182} y={108} width={436} height={68} rx={12} fill="#F0FDF4" stroke="#15803D" strokeWidth={2} strokeDasharray="6 4" />
      )}

      {/* Handshake messages */}
      <line x1={180} y1={126} x2={620} y2={126} stroke={step >= 0 ? "#1B3B8C" : "#CBD5E1"} strokeWidth={step === 0 || tunnelOn ? 3 : 2} />
      <line x1={620} y1={156} x2={180} y2={156} stroke={step >= 1 ? "#15803D" : "#CBD5E1"} strokeWidth={step === 1 || step === 2 || tunnelOn ? 3 : 1.8} />

      <CyberNode x={40} y={102} w={140} h={80} title="Browser Client" subtitle="Checks CA & TLS" state={step === 0 || step === 2 ? "active" : tunnelOn ? "verified" : "idle"} />
      <CyberNode x={620} y={102} w={140} h={80} title="Web Server" subtitle="ACME Certificate" state={step === 1 ? "active" : tunnelOn ? "verified" : "idle"} />
      <CyberNode x={320} y={24} w={160} h={52} title="Root CA (PKI)" subtitle="Trust Chain Anchor" state={step === 2 ? "verified" : step === 1 ? "active" : "idle"} />
      <line x1={480} y1={50} x2={670} y2={102} stroke={step >= 1 ? "#15803D" : "#CBD5E1"} strokeWidth={1.8} strokeDasharray="4 4" />

      <TokenBadge
        x={step === 0 ? 320 : step === 1 ? 470 : step === 2 ? 250 : 400}
        y={130}
        width={step === 0 ? 156 : step === 3 ? 172 : step === 4 ? 176 : 148}
        label={
          step === 0
            ? "ClientHello + ML-KEM"
            : step === 1
              ? "ServerHello + Cert"
              : step === 2
                ? "CA Chain Verified"
                : step === 3
                  ? "X25519 + ML-KEM-768"
                  : "AES-256-GCM TUNNEL"
        }
        color={step >= 2 ? "#15803D" : "#1B3B8C"}
      />

      {/* Hybrid Key Derivation Box */}
      <rect x={140} y={214} width={520} height={68} rx={10} fill="#FAF9F6" stroke="#E2E8F0" strokeWidth={1.3} />
      <text x={400} y={236} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        HYBRID POST-QUANTUM KEY AGREEMENT (FORWARD SECRECY)
      </text>
      <rect x={170} y={246} width={140} height={24} rx={5} fill={step >= 3 ? "#EFF4FC" : "#FFFFFF"} stroke="#1B3B8C" />
      <text x={240} y={262} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        X25519 (Classic)
      </text>
      <text x={328} y={262} textAnchor="middle" fontSize={13} fontWeight={700} fill="#475569">
        +
      </text>
      <rect x={346} y={246} width={140} height={24} rx={5} fill={step >= 3 ? "#EFF4FC" : "#FFFFFF"} stroke="#1B3B8C" />
      <text x={416} y={262} textAnchor="middle" fontSize={10} fontWeight={600} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        ML-KEM-768 (PQC)
      </text>
      <text x={505} y={262} textAnchor="middle" fontSize={13} fontWeight={700} fill="#475569">
        =
      </text>
      <rect x={522} y={246} width={118} height={24} rx={5} fill={tunnelOn ? "#F0FDF4" : "#FFFFFF"} stroke={tunnelOn ? "#15803D" : "#CBD5E1"} />
      <text x={581} y={262} textAnchor="middle" fontSize={10} fontWeight={700} fill={tunnelOn ? "#15803D" : "#64748B"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        AEAD KEY
      </text>
    </g>
  );
}

function renderWebDefense(step: number) {
  const gates = [
    { x: 30, title: "SOP / CORS", sub: "Exact Origin", state: step === 0 ? "active" : step > 0 ? "verified" : "idle" },
    { x: 185, title: "CSP / CSRF", sub: "Cookie Flags", state: step === 1 ? "active" : step > 1 ? "verified" : "idle" },
    { x: 340, title: "AuthZ (IDOR)", sub: "Owner Check", state: step === 2 ? "active" : step > 2 ? "verified" : "idle" },
    { x: 495, title: "Prepared SQL", sub: "Typed Params", state: step === 3 ? "active" : step > 3 ? "verified" : "idle" },
    { x: 650, title: "Backend DB", sub: "Protected", state: step >= 4 ? "verified" : "idle" },
  ] as const;
  const tokenX = [90, 245, 400, 555, 710][step] ?? 90;

  return (
    <g>
      {gates.slice(0, 4).map((g, idx) => (
        <line
          key={g.title}
          x1={g.x + 120}
          y1={122}
          x2={gates[idx + 1].x}
          y2={122}
          stroke={step > idx ? "#15803D" : "#CBD5E1"}
          strokeWidth={step > idx ? 3 : 2}
        />
      ))}

      {gates.map((g) => (
        <CyberNode key={g.title} x={g.x} y={84} w={120} h={76} title={g.title} subtitle={g.sub} state={g.state} />
      ))}

      <TokenBadge x={tokenX} y={48} label={step >= 3 ? "SAFE REQ" : "HTTP REQ"} color={step >= 3 ? "#15803D" : "#1B3B8C"} width={76} />

      {/* SSRF Egress Guard below Backend */}
      <rect x={210} y={208} width={380} height={70} rx={10} fill={step === 4 ? "#FFFBEB" : "#FAF9F6"} stroke={step === 4 ? "#B45309" : "#CBD5E1"} strokeWidth={step === 4 ? 2 : 1.2} />
      <text x={400} y={232} textAnchor="middle" fontSize={11} fontWeight={700} fill={step === 4 ? "#B45309" : "#0F172A"} fontFamily="Inter, system-ui, sans-serif">
        SSRF OUTBOUND URL ALLOW-LIST GUARD
      </text>
      <text x={400} y={252} textAnchor="middle" fontSize={10} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        169.254.169.254 / 127.0.0.1 / 10.0.0.0/8 -&gt; BLOCKED
      </text>
      <text x={400} y={268} textAnchor="middle" fontSize={9.5} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
        HTTPS approved external hooks only
      </text>
    </g>
  );
}

function renderSocPipeline(step: number) {
  const nodes = [
    { x: 35, title: "Endpoints", sub: "Sysmon / EVTX", state: step === 0 ? "active" : step > 0 ? "verified" : "idle" },
    { x: 225, title: "SIEM (UTC)", sub: "SPL / KQL", state: step === 1 ? "active" : step > 1 ? "verified" : "idle" },
    { x: 415, title: "Detections", sub: "Sigma / YARA", state: step === 2 ? "amber" : step > 2 ? "verified" : "idle" },
    { x: 605, title: "IR & DFIR", sub: "KAPE / Vol3", state: step === 3 ? "active" : step >= 4 ? "verified" : "idle" },
  ] as const;

  return (
    <g>
      {nodes.slice(0, 3).map((n, idx) => (
        <line
          key={n.title}
          x1={n.x + 158}
          y1={126}
          x2={nodes[idx + 1].x}
          y2={126}
          stroke={step > idx ? (idx === 1 && step === 2 ? "#B45309" : "#15803D") : "#CBD5E1"}
          strokeWidth={step > idx ? 3 : 2}
        />
      ))}

      {nodes.map((n) => (
        <CyberNode key={n.title} x={n.x} y={88} w={158} h={76} title={n.title} subtitle={n.sub} state={n.state} />
      ))}

      <TokenBadge
        x={[114, 304, 494, 684, 494][step] ?? 114}
        y={48}
        label={step === 2 ? "ALERT 1102" : step === 3 ? "TRIAGE" : step === 4 ? "RULE TUNED" : "UTC EVENTS"}
        color={step === 2 ? "#B45309" : step >= 4 ? "#15803D" : "#1B3B8C"}
        width={90}
      />

      {/* Feedback loop to SIEM */}
      <path
        d="M 684 166 L 684 226 L 304 226 L 304 168"
        fill="none"
        stroke={step >= 4 ? "#15803D" : "#CBD5E1"}
        strokeWidth={step >= 4 ? 2.8 : 1.5}
        strokeDasharray="6 4"
      />
      <rect x={360} y={212} width={270} height={26} rx={6} fill={step >= 4 ? "#F0FDF4" : "#FAF9F6"} stroke={step >= 4 ? "#BBF7D0" : "#E2E8F0"} />
      <text x={495} y={229} textAnchor="middle" fontSize={10} fontWeight={700} fill={step >= 4 ? "#15803D" : "#475569"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        {step >= 4 ? "LESSONS LEARNED -> NEW SIGMA RULE" : "Post-incident feedback loop"}
      </text>

      <text x={400} y={272} textAnchor="middle" fontSize={11} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        Collect high-signal telemetry, alert accurately, triage fast, contain calmly, and close gaps.
      </text>
    </g>
  );
}

function renderAdIdentity(step: number) {
  return (
    <g>
      <line x1={180} y1={108} x2={325} y2={108} stroke={step >= 0 ? "#1B3B8C" : "#CBD5E1"} strokeWidth={step === 0 || step === 1 ? 3 : 2} />
      <line x1={475} y1={108} x2={610} y2={108} stroke={step >= 1 ? "#15803D" : "#CBD5E1"} strokeWidth={step === 1 || step === 2 ? 3 : 2} />

      {/* Blocked Tier 2 -> Tier 0 boundary */}
      <line x1={110} y1={146} x2={110} y2={228} stroke="#B45309" strokeWidth={2} strokeDasharray="5 4" />
      <line x1={110} y1={228} x2={325} y2={228} stroke="#B45309" strokeWidth={2.5} strokeDasharray="5 4" />

      <CyberNode x={40} y={70} w={140} h={74} title="Tier 2 Client" subtitle="Standard User" state={step === 0 ? "active" : step === 3 ? "amber" : "idle"} />
      <CyberNode x={325} y={70} w={150} h={74} title="KDC (AD)" subtitle="AES-256 Tickets" state={step === 0 || step === 1 ? "active" : step === 4 ? "verified" : "idle"} />
      <CyberNode x={610} y={70} w={150} h={74} title="App Server" subtitle="gMSA + Signing" state={step === 2 ? "verified" : step === 1 ? "active" : "idle"} />
      <CyberNode x={325} y={194} w={150} h={68} title="Tier 0 Admin" subtitle="Protected Users" state={step >= 3 ? "verified" : "idle"} />

      {/* Stop shield between Tier 2 and Tier 0 */}
      <rect x={165} y={214} width={128} height={28} rx={6} fill={step >= 3 ? "#FFFBEB" : "#FFFFFF"} stroke="#B45309" strokeWidth={step >= 3 ? 2 : 1.3} />
      <text x={229} y={232} textAnchor="middle" fontSize={10} fontWeight={700} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
        BLOCKED LATERAL
      </text>

      {/* Graph Check Badge */}
      <rect x={540} y={204} width={220} height={48} rx={8} fill={step >= 4 ? "#F0FDF4" : "#FAF9F6"} stroke={step >= 4 ? "#15803D" : "#CBD5E1"} />
      <text x={650} y={224} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={step >= 4 ? "#15803D" : "#475569"} fontFamily="Inter, system-ui, sans-serif">
        BLOODHOUND GRAPH HYGIENE
      </text>
      <text x={650} y={240} textAnchor="middle" fontSize={9.5} fill={step >= 4 ? "#166534" : "#64748B"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        {step >= 4 ? "0 unintended Tier 0 paths" : "Audit ACLs & Delegation"}
      </text>

      <TokenBadge
        x={step === 0 ? 252 : step === 1 ? 542 : 400}
        y={32}
        label={step === 0 ? "TGT ISSUED" : step === 1 ? "TGS (gMSA)" : step === 2 ? "EPA + SIGN OK" : "TIERED AD"}
        color={step >= 2 ? "#15803D" : "#1B3B8C"}
        width={98}
      />
    </g>
  );
}

function renderCloudK8s(step: number) {
  const stages = [
    { x: 25, title: "Git Commit", sub: "PR + IaC Scan", state: step === 0 ? "active" : step > 0 ? "verified" : "idle" },
    { x: 185, title: "CI/CD + SBOM", sub: "OIDC Runner", state: step === 1 ? "active" : step > 1 ? "verified" : "idle" },
    { x: 345, title: "Signed Image", sub: "Provenance OK", state: step === 2 ? "active" : step > 2 ? "verified" : "idle" },
    { x: 505, title: "K8s Sandbox", sub: "Non-Root Pod", state: step === 3 ? "active" : step > 3 ? "verified" : "idle" },
    { x: 665, title: "Cloud IAM", sub: "Least Priv", state: step >= 4 ? "verified" : "idle" },
  ] as const;

  return (
    <g>
      {stages.slice(0, 4).map((s, idx) => (
        <line
          key={s.title}
          x1={s.x + 118}
          y1={126}
          x2={stages[idx + 1].x}
          y2={126}
          stroke={step > idx ? "#15803D" : "#CBD5E1"}
          strokeWidth={step > idx ? 3 : 2}
        />
      ))}

      {stages.map((s) => (
        <CyberNode key={s.title} x={s.x} y={88} w={118} h={76} title={s.title} subtitle={s.sub} state={s.state} />
      ))}

      <TokenBadge
        x={[84, 244, 404, 564, 724][step] ?? 84}
        y={48}
        label={step === 1 ? "SBOM+VEX" : step === 2 ? "SIGNED" : step === 3 ? "ISOLATED" : step === 4 ? "SCC OK" : "COMMIT"}
        color={step >= 2 ? "#15803D" : "#1B3B8C"}
        width={80}
      />

      {/* Pod isolation pill strip */}
      <rect x={140} y={208} width={520} height={62} rx={10} fill="#FAF9F6" stroke="#E2E8F0" strokeWidth={1.2} />
      <text x={400} y={230} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        BEYONDPROD SUPPLY CHAIN &amp; RUNTIME GUARANTEES
      </text>
      <text x={400} y={252} textAnchor="middle" fontSize={10} fill={step >= 3 ? "#15803D" : "#475569"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        readOnlyRootFS  |  drop ALL caps  |  No static keys  |  NetworkPolicy
      </text>
    </g>
  );
}

function renderMemoryStack(step: number) {
  return (
    <g>
      {/* Left: Stack Frame Diagram */}
      <rect x={55} y={40} width={280} height={224} rx={12} fill="#FAF9F6" stroke="#CBD5E1" strokeWidth={1.4} />
      <text x={195} y={64} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        STACK FRAME (ASLR RANDOMIZED)
      </text>

      <rect x={80} y={82} width={230} height={44} rx={7} fill={step >= 3 ? "#F0FDF4" : "#FFFFFF"} stroke={step >= 3 ? "#15803D" : "#CBD5E1"} strokeWidth={1.8} />
      <text x={195} y={108} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
        Saved Return (CFI / CET)
      </text>

      <rect x={80} y={136} width={230} height={40} rx={7} fill={step === 1 ? "#FFFBEB" : "#EFF4FC"} stroke={step === 1 ? "#B45309" : "#1B3B8C"} strokeWidth={step === 1 ? 2.4 : 1.6} />
      <text x={195} y={160} textAnchor="middle" fontSize={11} fontWeight={700} fill={step === 1 ? "#B45309" : "#1B3B8C"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        {step === 1 ? "CANARY ALTERED -> ABORT" : "Stack Canary Guard"}
      </text>

      <rect x={80} y={186} width={230} height={54} rx={7} fill={step === 0 ? "#EFF4FC" : step === 2 ? "#F0FDF4" : "#FFFFFF"} stroke={step === 0 ? "#1B3B8C" : "#CBD5E1"} strokeWidth={1.6} />
      <text x={195} y={210} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
        Local Buffer (RSP)
      </text>
      <text x={195} y={226} textAnchor="middle" fontSize={9.5} fill={step >= 2 ? "#15803D" : "#64748B"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        DEP/NX: Read/Write Only
      </text>

      {/* Right: Layered Protection Stack */}
      <CyberNode x={410} y={48} w={330} h={46} title="DEP / NX Non-Executable Data" subtitle="Blocks running stack/heap bytes" state={step === 2 ? "verified" : step > 2 ? "verified" : "idle"} />
      <CyberNode x={410} y={108} w={330} h={46} title="ASLR + PIE Address Randomization" subtitle="Unique layout on every launch" state={step === 3 ? "active" : step > 3 ? "verified" : "idle"} />
      <CyberNode x={410} y={168} w={330} h={46} title="CFI &amp; Hardware Shadow Stacks" subtitle="Verifies valid return targets" state={step === 3 ? "verified" : step > 3 ? "verified" : "idle"} />
      <CyberNode x={410} y={228} w={330} h={46} title="TPM 2.0 &amp; Confidential TEE (TDX)" subtitle="Encrypted RAM + measured boot" state={step >= 4 ? "verified" : "idle"} />
    </g>
  );
}

function renderAiGuardrail(step: number) {
  const nodes = [
    { x: 25, title: "External Text", sub: "Untrusted Tag", state: step === 0 ? "amber" : "idle" },
    { x: 215, title: "CaMeL Split", sub: "No Tools on Read", state: step === 1 ? "active" : step > 1 ? "verified" : "idle" },
    { x: 405, title: "MCP Gate", sub: "Scope + Approval", state: step === 2 ? "active" : step > 2 ? "verified" : "idle" },
    { x: 595, title: "Safe Output", sub: "Logged UTC", state: step >= 4 ? "verified" : step === 3 ? "active" : "idle" },
  ] as const;

  return (
    <g>
      {nodes.slice(0, 3).map((n, idx) => (
        <line
          key={n.title}
          x1={n.x + 165}
          y1={124}
          x2={nodes[idx + 1].x}
          y2={124}
          stroke={step > idx ? "#15803D" : "#CBD5E1"}
          strokeWidth={step > idx ? 3 : 2}
        />
      ))}

      {nodes.map((n) => (
        <CyberNode key={n.title} x={n.x} y={86} w={165} h={76} title={n.title} subtitle={n.sub} state={n.state} />
      ))}

      <TokenBadge
        x={[107, 297, 487, 677, 677][step] ?? 107}
        y={46}
        label={step === 0 ? "UNTRUSTED" : step === 1 ? "QUARANTINED" : step === 2 ? "POLICY OK" : step === 3 ? "REDACTED" : "AUDITED"}
        color={step === 0 ? "#B45309" : step >= 3 ? "#15803D" : "#1B3B8C"}
        width={94}
      />

      {/* Deterministic Governance Strip */}
      <rect x={85} y={208} width={630} height={66} rx={10} fill="#FAF9F6" stroke={step >= 3 ? "#15803D" : "#CBD5E1"} strokeWidth={step >= 3 ? 1.8 : 1.2} />
      <text x={400} y={232} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
        DETERMINISTIC AI GOVERNANCE CONTROLS (OUTSIDE THE MODEL)
      </text>
      <text x={400} y={254} textAnchor="middle" fontSize={10} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        Ephemeral Browser  |  Pinned MCP SHA  |  Human OK  |  Drift Alerts
      </text>
    </g>
  );
}

export function renderCyberScene(
  animationKey: AnimationKey,
  stepIndex: number
): ReactNode {
  switch (animationKey) {
    case "cia-threat-model":
      return renderCiaThreatModel(stepIndex);
    case "tls-pki-handshake":
      return renderTlsPki(stepIndex);
    case "web-request-defense":
      return renderWebDefense(stepIndex);
    case "soc-siem-pipeline":
      return renderSocPipeline(stepIndex);
    case "ad-identity-graph":
      return renderAdIdentity(stepIndex);
    case "cloud-k8s-isolation":
      return renderCloudK8s(stepIndex);
    case "memory-stack-defenses":
      return renderMemoryStack(stepIndex);
    case "ai-llm-guardrail":
      return renderAiGuardrail(stepIndex);
    default:
      return null;
  }
}
