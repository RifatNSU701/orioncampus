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
  | "evm-risk-dashboard"
  // Elementary Physics Phase 1 (M01-M10) & Phase 2 (M11-M21)
  | PhysicsPhase1AnimationKey
  | PhysicsPhase2AnimationKey;

export type PhysicsPhase1AnimationKey =
  | "phys-measurement-vernier"
  | "phys-vectors-boat-river"
  | "phys-dynamics-projectile"
  | "phys-newtonian-banking"
  | "phys-work-energy-roller"
  | "phys-gravitation-orbit"
  | "phys-matter-bernoulli"
  | "phys-periodic-shm"
  | "phys-waves-standing"
  | "phys-gas-kinetic";

export type PhysicsPhase2AnimationKey =
  | "phys-thermo-carnot"
  | "phys-electrostatics-capacitor"
  | "phys-current-wheatstone"
  | "phys-magnetism-lorentz"
  | "phys-induction-ac"
  | "phys-geom-optics-prism"
  | "phys-phys-optics-doubleslit"
  | "phys-modern-photoelectric"
  | "phys-atomic-bohr"
  | "phys-electronics-diode"
  | "phys-astrophysics-hubble";

export type PhysicsAnimationKey =
  | PhysicsPhase1AnimationKey
  | PhysicsPhase2AnimationKey;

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

export const PHYSICS_PHASE1_ANIMATION_KEYS: ReadonlySet<PhysicsPhase1AnimationKey> =
  new Set([
    "phys-measurement-vernier",
    "phys-vectors-boat-river",
    "phys-dynamics-projectile",
    "phys-newtonian-banking",
    "phys-work-energy-roller",
    "phys-gravitation-orbit",
    "phys-matter-bernoulli",
    "phys-periodic-shm",
    "phys-waves-standing",
    "phys-gas-kinetic",
  ]);

export function isPhysicsPhase1AnimationKey(
  key: AnimationKey
): key is PhysicsPhase1AnimationKey {
  return PHYSICS_PHASE1_ANIMATION_KEYS.has(key as PhysicsPhase1AnimationKey);
}

export const PHYSICS_PHASE2_ANIMATION_KEYS: ReadonlySet<PhysicsPhase2AnimationKey> =
  new Set([
    "phys-thermo-carnot",
    "phys-electrostatics-capacitor",
    "phys-current-wheatstone",
    "phys-magnetism-lorentz",
    "phys-induction-ac",
    "phys-geom-optics-prism",
    "phys-phys-optics-doubleslit",
    "phys-modern-photoelectric",
    "phys-atomic-bohr",
    "phys-electronics-diode",
    "phys-astrophysics-hubble",
  ]);

export function isPhysicsPhase2AnimationKey(
  key: AnimationKey
): key is PhysicsPhase2AnimationKey {
  return PHYSICS_PHASE2_ANIMATION_KEYS.has(key as PhysicsPhase2AnimationKey);
}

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

  // Elementary Physics Phase 1 (Modules 1-10)
  "phys-measurement-vernier": {
    key: "phys-measurement-vernier",
    title: "Interactive Vernier Caliper",
    subtitle: "Slide the movable jaw to inspect main scale, Vernier coincidence, and 0.01 cm least count.",
    badge: "Phase 1 · M01",
  },
  "phys-vectors-boat-river": {
    key: "phys-vectors-boat-river",
    title: "Boat-River Vector Resolution",
    subtitle: "Adjust boat heading, boat speed, and river current to compare crossing time and drift.",
    badge: "Phase 1 · M02",
  },
  "phys-dynamics-projectile": {
    key: "phys-dynamics-projectile",
    title: "Parabolic Projectile Simulator",
    subtitle: "Watch horizontal and vertical velocity vectors evolve across flight time, apex, and range.",
    badge: "Phase 1 · M03",
  },
  "phys-newtonian-banking": {
    key: "phys-newtonian-banking",
    title: "Banked Curve Force Diagram",
    subtitle: "Tune speed and turn radius to resolve normal force into centripetal and vertical support.",
    badge: "Phase 1 · M04",
  },
  "phys-work-energy-roller": {
    key: "phys-work-energy-roller",
    title: "Mechanical Energy Conservation",
    subtitle: "Track kinetic, potential, and constant total energy along a roller track or spring-mass.",
    badge: "Phase 1 · M05",
  },
  "phys-gravitation-orbit": {
    key: "phys-gravitation-orbit",
    title: "Satellite Orbits & Escape Speed",
    subtitle: "Compare sub-orbital, circular, elliptical, and escape trajectories around Earth.",
    badge: "Phase 1 · M06",
  },
  "phys-matter-bernoulli": {
    key: "phys-matter-bernoulli",
    title: "Venturi Pipe & Capillary Rise",
    subtitle: "Explore Bernoulli pressure drops across a throat and meniscus rise inside narrow tubes.",
    badge: "Phase 1 · M07",
  },
  "phys-periodic-shm": {
    key: "phys-periodic-shm",
    title: "Pendulum, Reference Circle & SHM",
    subtitle: "Synchronize angular swings with phasor projection and live displacement/velocity waves.",
    badge: "Phase 1 · M08",
  },
  "phys-waves-standing": {
    key: "phys-waves-standing",
    title: "Standing Waves & Acoustic Beats",
    subtitle: "Switch between harmonic modes (n = 1..4) with nodes/antinodes and beat interference.",
    badge: "Phase 1 · M09",
  },
  "phys-gas-kinetic": {
    key: "phys-gas-kinetic",
    title: "Ideal Gas Chamber & Kinetic Theory",
    subtitle: "Adjust Kelvin temperature and piston volume to observe particle speed and wall pressure.",
    badge: "Phase 1 · M10",
  },

  // Elementary Physics Phase 2 (Modules 11-21)
  "phys-thermo-carnot": {
    key: "phys-thermo-carnot",
    title: "Carnot Engine & P-V Indicator Loop",
    subtitle: "Synchronize all four reversible strokes with T_H and T_C sliders updating maximum efficiency.",
    badge: "Phase 2 · M11",
  },
  "phys-electrostatics-capacitor": {
    key: "phys-electrostatics-capacitor",
    title: "Parallel-Plate Capacitor & Dielectric",
    subtitle: "Slide a dielectric slab into the uniform field to watch capacitance and stored energy climb.",
    badge: "Phase 2 · M12",
  },
  "phys-current-wheatstone": {
    key: "phys-current-wheatstone",
    title: "Balanced Wheatstone Bridge",
    subtitle: "Tune resistor R until P/Q = R/S and watch the central galvanometer needle swing to zero.",
    badge: "Phase 2 · M13",
  },
  "phys-magnetism-lorentz": {
    key: "phys-magnetism-lorentz",
    title: "Cyclotron Motion & Lorentz Force",
    subtitle: "Vary speed and magnetic field B to inspect perpendicular v, F, and orbital radius r = mv/qB.",
    badge: "Phase 2 · M14",
  },
  "phys-induction-ac": {
    key: "phys-induction-ac",
    title: "AC Generator & Transformer Ratios",
    subtitle: "Sync coil rotation with sinusoidal EMF and toggle to step-up / step-down transformer coupling.",
    badge: "Phase 2 · M15",
  },
  "phys-geom-optics-prism": {
    key: "phys-geom-optics-prism",
    title: "Prism Dispersion & Thin-Lens Rays",
    subtitle: "Compare red-to-violet angular spreading with real-time convex lens ray tracing and magnification.",
    badge: "Phase 2 · M16",
  },
  "phys-phys-optics-doubleslit": {
    key: "phys-phys-optics-doubleslit",
    title: "Young's Double-Slit Interference",
    subtitle: "Adjust wavelength and slit spacing to watch coherent wavefronts reshape fringe width beta.",
    badge: "Phase 2 · M17",
  },
  "phys-modern-photoelectric": {
    key: "phys-modern-photoelectric",
    title: "Photoelectric Effect Chamber",
    subtitle: "Test metals and light frequencies to check threshold f0, kinetic energy K_max, and stopping voltage.",
    badge: "Phase 2 · M18",
  },
  "phys-atomic-bohr": {
    key: "phys-atomic-bohr",
    title: "Bohr Transitions & Half-Life Decay",
    subtitle: "Trigger hydrogen electron jumps across spectral series or explore exponential radioactive decay.",
    badge: "Phase 2 · M19",
  },
  "phys-electronics-diode": {
    key: "phys-electronics-diode",
    title: "Bridge Rectifier & Digital Logic Gates",
    subtitle: "Compare AC-to-DC full-wave rectification with interactive AND/OR/NAND/NOR/XOR truth tables.",
    badge: "Phase 2 · M20",
  },
  "phys-astrophysics-hubble": {
    key: "phys-astrophysics-hubble",
    title: "Hubble Expansion & Stellar Lifecycle",
    subtitle: "Observe distance-scaled galactic redshift and step through star evolution from birth to black hole.",
    badge: "Phase 2 · M21",
  },
};

export function resolvePhysicsAnimationByModule(
  moduleNumber: number
): PhysicsAnimationKey | null {
  switch (moduleNumber) {
    case 1:
      return "phys-measurement-vernier";
    case 2:
      return "phys-vectors-boat-river";
    case 3:
      return "phys-dynamics-projectile";
    case 4:
      return "phys-newtonian-banking";
    case 5:
      return "phys-work-energy-roller";
    case 6:
      return "phys-gravitation-orbit";
    case 7:
      return "phys-matter-bernoulli";
    case 8:
      return "phys-periodic-shm";
    case 9:
      return "phys-waves-standing";
    case 10:
      return "phys-gas-kinetic";
    case 11:
      return "phys-thermo-carnot";
    case 12:
      return "phys-electrostatics-capacitor";
    case 13:
      return "phys-current-wheatstone";
    case 14:
      return "phys-magnetism-lorentz";
    case 15:
      return "phys-induction-ac";
    case 16:
      return "phys-geom-optics-prism";
    case 17:
      return "phys-phys-optics-doubleslit";
    case 18:
      return "phys-modern-photoelectric";
    case 19:
      return "phys-atomic-bohr";
    case 20:
      return "phys-electronics-diode";
    case 21:
      return "phys-astrophysics-hubble";
    default:
      return null;
  }
}

function parsePhysicsModuleFromSlug(slug?: string | null): number | null {
  if (typeof slug !== "string") return null;
  const normalized = slug.trim().toLowerCase();
  const overviewMatch = normalized.match(/^(?:lab-)?ep-m(\d{2})-/);
  if (overviewMatch) {
    const num = Number.parseInt(overviewMatch[1], 10);
    return Number.isFinite(num) && num >= 1 && num <= 21 ? num : null;
  }
  const subMatch = normalized.match(/^(?:lab-)?ep-(\d{1,2})-/);
  if (subMatch) {
    const num = Number.parseInt(subMatch[1], 10);
    return Number.isFinite(num) && num >= 1 && num <= 21 ? num : null;
  }
  return null;
}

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
      case "phys-measurement-vernier":
      case "phys_measurement_vernier":
        return "phys-measurement-vernier";
      case "phys-vectors-boat-river":
      case "phys_vectors_boat_river":
        return "phys-vectors-boat-river";
      case "phys-dynamics-projectile":
      case "phys_dynamics_projectile":
        return "phys-dynamics-projectile";
      case "phys-newtonian-banking":
      case "phys_newtonian_banking":
        return "phys-newtonian-banking";
      case "phys-work-energy-roller":
      case "phys_work_energy_roller":
        return "phys-work-energy-roller";
      case "phys-gravitation-orbit":
      case "phys_gravitation_orbit":
        return "phys-gravitation-orbit";
      case "phys-matter-bernoulli":
      case "phys_matter_bernoulli":
        return "phys-matter-bernoulli";
      case "phys-periodic-shm":
      case "phys_periodic_shm":
        return "phys-periodic-shm";
      case "phys-waves-standing":
      case "phys_waves_standing":
        return "phys-waves-standing";
      case "phys-gas-kinetic":
      case "phys_gas_kinetic":
        return "phys-gas-kinetic";
      case "phys-thermo-carnot":
      case "phys_thermo_carnot":
        return "phys-thermo-carnot";
      case "phys-electrostatics-capacitor":
      case "phys_electrostatics_capacitor":
        return "phys-electrostatics-capacitor";
      case "phys-current-wheatstone":
      case "phys_current_wheatstone":
        return "phys-current-wheatstone";
      case "phys-magnetism-lorentz":
      case "phys_magnetism_lorentz":
        return "phys-magnetism-lorentz";
      case "phys-induction-ac":
      case "phys_induction_ac":
        return "phys-induction-ac";
      case "phys-geom-optics-prism":
      case "phys_geom_optics_prism":
        return "phys-geom-optics-prism";
      case "phys-phys-optics-doubleslit":
      case "phys_phys_optics_doubleslit":
        return "phys-phys-optics-doubleslit";
      case "phys-modern-photoelectric":
      case "phys_modern_photoelectric":
        return "phys-modern-photoelectric";
      case "phys-atomic-bohr":
      case "phys_atomic_bohr":
        return "phys-atomic-bohr";
      case "phys-electronics-diode":
      case "phys_electronics_diode":
        return "phys-electronics-diode";
      case "phys-astrophysics-hubble":
      case "phys_astrophysics_hubble":
        return "phys-astrophysics-hubble";
      default:
        break;
    }
  }

  // 1b. Elementary Physics lesson, sub-module, or overview slug (M01-M21)
  const physicsModuleNum = parsePhysicsModuleFromSlug(slug);
  if (physicsModuleNum !== null) {
    const physKey = resolvePhysicsAnimationByModule(physicsModuleNum);
    if (physKey) return physKey;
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
