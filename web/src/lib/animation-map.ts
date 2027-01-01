export type AnimationKey =
  // Networking (8 existing — untouched)
  | "packet_flow"
  | "arp_resolution"
  | "vlan_trunking"
  | "routing_ospf"
  | "dhcp_nat"
  | "acl_firewall"
  | "automation_sdn"
  | "mikrotik_cloud"
  // Cybersecurity Classes 1-4 (8 existing)
  | "cia-threat-model"
  | "tls-pki-handshake"
  | "web-request-defense"
  | "soc-siem-pipeline"
  | "ad-identity-graph"
  | "cloud-k8s-isolation"
  | "memory-stack-defenses"
  | "ai-llm-guardrail"
  // Systems Analysis & Design Classes 1-2 (8 new)
  | "sdlc-feasibility-flow"
  | "cpm-pert-network"
  | "requirements-usecase"
  | "activity-swimlane-flow"
  | "state-class-uml"
  | "sequence-interaction-flow"
  | "arch-dfd-flow"
  | "evm-risk-dashboard";

export interface AnimationMeta {
  key: AnimationKey;
  title: string;
  subtitle: string;
  badge: string;
}

export const CYBER_ANIMATION_KEYS: ReadonlySet<AnimationKey> = new Set([
  "cia-threat-model",
  "tls-pki-handshake",
  "web-request-defense",
  "soc-siem-pipeline",
  "ad-identity-graph",
  "cloud-k8s-isolation",
  "memory-stack-defenses",
  "ai-llm-guardrail",
]);

export const ISAD_ANIMATION_KEYS: ReadonlySet<AnimationKey> = new Set([
  "sdlc-feasibility-flow",
  "cpm-pert-network",
  "requirements-usecase",
  "activity-swimlane-flow",
  "state-class-uml",
  "sequence-interaction-flow",
  "arch-dfd-flow",
  "evm-risk-dashboard",
]);

export const ANIMATION_META: Record<AnimationKey, AnimationMeta> = {
  // Networking
  packet_flow: {
    key: "packet_flow",
    title: "How a Packet Wraps and Travels",
    subtitle: "Watch Data, TCP, IP, and MAC headers stack and unwrap across hops.",
    badge: "Layers 1–7",
  },
  arp_resolution: {
    key: "arp_resolution",
    title: "ARP Lookup & Local MAC Discovery",
    subtitle: "See how a broadcast question fills the local ARP cache table.",
    badge: "Layer 2 / 3",
  },
  vlan_trunking: {
    key: "vlan_trunking",
    title: "802.1Q VLAN Trunking & STP Loop Guard",
    subtitle: "Track tagged VLAN 10/20 frames while STP holds a backup path safe.",
    badge: "Switching",
  },
  routing_ospf: {
    key: "routing_ospf",
    title: "OSPF Lowest-Cost Path & Failover",
    subtitle: "Watch traffic pick the fastest route and detour when a link drops.",
    badge: "Dynamic Routing",
  },
  dhcp_nat: {
    key: "dhcp_nat",
    title: "DHCP DORA Lease & NAT/PAT Sharing",
    subtitle: "Follow automatic IP leasing and private-to-public port translation.",
    badge: "IP Services",
  },
  acl_firewall: {
    key: "acl_firewall",
    title: "Top-Down ACL & Firewall Rule Filtering",
    subtitle: "Test HTTPS, SSH, and Telnet traffic against ordered permit/deny rules.",
    badge: "Security",
  },
  automation_sdn: {
    key: "automation_sdn",
    title: "SDN & Python Netmiko Parallel Sync",
    subtitle: "Push one verified config update cleanly to four devices at once.",
    badge: "Automation",
  },
  mikrotik_cloud: {
    key: "mikrotik_cloud",
    title: "MikroTik Edge to AWS / Azure Cloud",
    subtitle: "Trace PPPoE, queue shaping, IGW, and NAT Gateway traffic end to end.",
    badge: "ISP & Cloud",
  },

  // Cybersecurity Classes 1-4
  "cia-threat-model": {
    key: "cia-threat-model",
    title: "Defense-in-Depth & Least-Privilege Layers",
    subtitle: "Follow a request across perimeter, OS permissions, input checks, and audit logs.",
    badge: "Class 1 · M01–M08",
  },
  "tls-pki-handshake": {
    key: "tls-pki-handshake",
    title: "TLS 1.3 Handshake & Hybrid ML-KEM",
    subtitle: "Watch PKI verification and hybrid post-quantum key exchange open an AEAD tunnel.",
    badge: "Class 1 · M09–M16",
  },
  "web-request-defense": {
    key: "web-request-defense",
    title: "Web Request Security Pipeline",
    subtitle: "See SOP, CORS, CSP, CSRF tokens, prepared SQL, and SSRF allowlists protect backends.",
    badge: "Class 2 · M17–M24",
  },
  "soc-siem-pipeline": {
    key: "soc-siem-pipeline",
    title: "SOC Telemetry & Incident Response Flow",
    subtitle: "Trace endpoint logs through SIEM Sigma/YARA correlation to triage and recovery.",
    badge: "Class 2 · M25–M32",
  },
  "ad-identity-graph": {
    key: "ad-identity-graph",
    title: "Kerberos Authentication & Tiered AD",
    subtitle: "Follow TGT and Service Tickets while Tier 0 segmentation blocks lateral jumps.",
    badge: "Class 3 · M33–M40",
  },
  "cloud-k8s-isolation": {
    key: "cloud-k8s-isolation",
    title: "Cloud IAM, Supply Chain & K8s Sandbox",
    subtitle: "Move from Git commit through SBOM signing into isolated pods and least-privilege IAM.",
    badge: "Class 3 · M41–M48",
  },
  "memory-stack-defenses": {
    key: "memory-stack-defenses",
    title: "Memory Layout & Hardware Protections",
    subtitle: "Inspect stack frames, canaries, ASLR, DEP/NX non-executable pages, and TEE isolation.",
    badge: "Class 4 · M49–M56",
  },
  "ai-llm-guardrail": {
    key: "ai-llm-guardrail",
    title: "AI/LLM Security & Governance Pipeline",
    subtitle: "Separate untrusted text from control flow, enforce MCP policy gates, and log calls.",
    badge: "Class 4 · M57–M64",
  },

  // Systems Analysis & Design Classes 1-2
  "sdlc-feasibility-flow": {
    key: "sdlc-feasibility-flow",
    title: "SDLC Lifecycle, WBS & 4-Pillar Feasibility",
    subtitle: "Move from Planning through Maintenance while checking Technical, Economic, Operational, and Schedule gates.",
    badge: "Class 1 · M01–M04",
  },
  "cpm-pert-network": {
    key: "cpm-pert-network",
    title: "CPM Forward/Backward Pass & PERT Math",
    subtitle: "Calculate ES/EF and LS/LF, highlight zero-slack critical tasks, and trace PERT expected time.",
    badge: "Class 1 · M05–M06",
  },
  "requirements-usecase": {
    key: "requirements-usecase",
    title: "Requirements to UML Use Case Modeling",
    subtitle: "Connect FR/NFR statements to actors, boundaries, mandatory include, and optional extend links.",
    badge: "Class 1 · M07–M09",
  },
  "activity-swimlane-flow": {
    key: "activity-swimlane-flow",
    title: "UML Activity Diagram with Swimlanes & Concurrency",
    subtitle: "Trace actions across 3 lanes using guarded decisions, parallel Fork/Join bars, and final nodes.",
    badge: "Class 1 · M10–M12",
  },
  "state-class-uml": {
    key: "state-class-uml",
    title: "State Lifecycle & Class Relationships",
    subtitle: "Pair guarded state transitions with Association, Aggregation, Composition, and Inheritance.",
    badge: "Class 2 · M13–M15",
  },
  "sequence-interaction-flow": {
    key: "sequence-interaction-flow",
    title: "UML Sequence Diagram & Fragments",
    subtitle: "Follow lifelines, activation bars, sync calls, dashed replies, and alt/loop frames.",
    badge: "Class 2 · M16–M17",
  },
  "arch-dfd-flow": {
    key: "arch-dfd-flow",
    title: "Architecture Nodes & Balanced DFD Flow",
    subtitle: "Link Component/Deployment tiers with legal External Entity -> Process -> Data Store flows.",
    badge: "Class 2 · M18–M20",
  },
  "evm-risk-dashboard": {
    key: "evm-risk-dashboard",
    title: "EVM Curves & Risk Exposure Mitigation",
    subtitle: "Read PV, EV, AC, SPI/CPI indices beside Probability x Impact risk response tracking.",
    badge: "Class 2 · M21–M25",
  },
};

export function resolveIsadAnimationByModule(moduleNumber: number): AnimationKey {
  if (moduleNumber <= 4) return "sdlc-feasibility-flow";
  if (moduleNumber <= 6) return "cpm-pert-network";
  if (moduleNumber <= 9) return "requirements-usecase";
  if (moduleNumber <= 12) return "activity-swimlane-flow";
  if (moduleNumber <= 15) return "state-class-uml";
  if (moduleNumber <= 17) return "sequence-interaction-flow";
  if (moduleNumber <= 20) return "arch-dfd-flow";
  return "evm-risk-dashboard";
}

function parseIsadModuleFromSlug(slug?: string | null): number | null {
  if (typeof slug !== "string") return null;
  const normalized = slug.trim().toLowerCase();
  const match = normalized.match(/^(?:lab-)?isad-m(\d{2})-/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return Number.isFinite(num) && num >= 1 && num <= 25 ? num : null;
}

export function resolveCyberAnimationByModule(moduleNumber: number): AnimationKey {
  if (moduleNumber <= 8) return "cia-threat-model";
  if (moduleNumber <= 16) return "tls-pki-handshake";
  if (moduleNumber <= 24) return "web-request-defense";
  if (moduleNumber <= 32) return "soc-siem-pipeline";
  if (moduleNumber <= 40) return "ad-identity-graph";
  if (moduleNumber <= 48) return "cloud-k8s-isolation";
  if (moduleNumber <= 56) return "memory-stack-defenses";
  return "ai-llm-guardrail";
}

function parseCyberModuleFromSlug(slug?: string | null): number | null {
  if (typeof slug !== "string") return null;
  const normalized = slug.trim().toLowerCase();
  const match = normalized.match(/^(?:lab-)?cyber-m(\d{2})-/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return Number.isFinite(num) && num >= 1 && num <= 64 ? num : null;
}

export function resolveAnimationKey(
  moduleNumber?: number | null,
  configAnimationType?: string | null,
  slug?: string | null
): AnimationKey {
  // 1. Honor explicit config override (supports both Networking & Cybersecurity keys)
  if (typeof configAnimationType === "string") {
    const normalized = configAnimationType.trim().toLowerCase();
    switch (normalized) {
      case "packet_flow":
        return "packet_flow";
      case "arp_resolution":
        return "arp_resolution";
      case "vlan_trunking":
        return "vlan_trunking";
      case "routing_ospf":
      case "ospf_routing":
        return "routing_ospf";
      case "dhcp_nat":
        return "dhcp_nat";
      case "acl_firewall":
        return "acl_firewall";
      case "automation_sdn":
        return "automation_sdn";
      case "mikrotik_cloud":
      case "pppoe_nat":
        return "mikrotik_cloud";
      case "cia-threat-model":
      case "cia_threat_model":
        return "cia-threat-model";
      case "tls-pki-handshake":
      case "tls_pki_handshake":
        return "tls-pki-handshake";
      case "web-request-defense":
      case "web_request_defense":
        return "web-request-defense";
      case "soc-siem-pipeline":
      case "soc_siem_pipeline":
        return "soc-siem-pipeline";
      case "ad-identity-graph":
      case "ad_identity_graph":
        return "ad-identity-graph";
      case "cloud-k8s-isolation":
      case "cloud_k8s_isolation":
        return "cloud-k8s-isolation";
      case "memory-stack-defenses":
      case "memory_stack_defenses":
        return "memory-stack-defenses";
      case "ai-llm-guardrail":
      case "ai_llm_guardrail":
        return "ai-llm-guardrail";
      case "sdlc-feasibility-flow":
      case "sdlc_feasibility_flow":
        return "sdlc-feasibility-flow";
      case "cpm-pert-network":
      case "cpm_pert_network":
        return "cpm-pert-network";
      case "requirements-usecase":
      case "requirements_usecase":
        return "requirements-usecase";
      case "activity-swimlane-flow":
      case "activity_swimlane_flow":
        return "activity-swimlane-flow";
      case "state-class-uml":
      case "state_class_uml":
        return "state-class-uml";
      case "sequence-interaction-flow":
      case "sequence_interaction_flow":
        return "sequence-interaction-flow";
      case "arch-dfd-flow":
      case "arch_dfd_flow":
        return "arch-dfd-flow";
      case "evm-risk-dashboard":
      case "evm_risk_dashboard":
        return "evm-risk-dashboard";
      default:
        break;
    }
  }

  // 2. Cybersecurity lesson or lab slug (M01-M64)
  const cyberModuleNum = parseCyberModuleFromSlug(slug);
  if (cyberModuleNum !== null) {
    return resolveCyberAnimationByModule(cyberModuleNum);
  }

  // 3. Systems Analysis & Design lesson or lab slug (M01-M25)
  const isadModuleNum = parseIsadModuleFromSlug(slug);
  if (isadModuleNum !== null) {
    return resolveIsadAnimationByModule(isadModuleNum);
  }

  // 4. Existing Networking module mapping (100% preserved)
  if (typeof moduleNumber === "number" && Number.isFinite(moduleNumber)) {
    if (moduleNumber <= 2) return "packet_flow";
    if (moduleNumber === 3) return "arp_resolution";
    if (moduleNumber <= 6) return "vlan_trunking";
    if (moduleNumber <= 9) return "routing_ospf";
    if (moduleNumber === 10 || moduleNumber === 12) return "dhcp_nat";
    if (moduleNumber === 11 || moduleNumber === 13 || moduleNumber === 14) {
      return "acl_firewall";
    }
    if (moduleNumber === 15 || moduleNumber === 16) return "automation_sdn";
    if (moduleNumber >= 17) return "mikrotik_cloud";
  }

  return "packet_flow";
}
