export type AnimationKey =
  | "packet_flow"
  | "arp_resolution"
  | "vlan_trunking"
  | "routing_ospf"
  | "dhcp_nat"
  | "acl_firewall"
  | "automation_sdn"
  | "mikrotik_cloud";

export interface AnimationMeta {
  key: AnimationKey;
  title: string;
  subtitle: string;
  badge: string;
}

export const ANIMATION_META: Record<AnimationKey, AnimationMeta> = {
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
};

export function resolveAnimationKey(
  moduleNumber?: number | null,
  configAnimationType?: string | null
): AnimationKey {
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
      default:
        break;
    }
  }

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
