import { CYBER_INTERVIEW_BANK } from "./interview-bank-cyber";
import { ISAD_INTERVIEW_BANK } from "./interview-bank-isad";
import { PHYSICS_INTERVIEW_BANK } from "./interview-bank-physics";
import { AI_INTERVIEW_BANK } from "./interview-bank-ai";

export type InterviewSector =
  | "networking"
  | "cybersecurity"
  | "systems-analysis-design"
  | "physics"
  | "artificial-intelligence";

export type NetworkingInterviewRole =
  | "junior-network-engineer"
  | "noc-engineer"
  | "ccna-enterprise"
  | "mikrotik-isp";

export type CybersecurityInterviewRole =
  | "soc-analyst"
  | "appsec-bug-bounty"
  | "pentester-red-team"
  | "cloud-security-architect";

export type IsadInterviewRole =
  | "systems-analyst"
  | "uml-solutions-architect"
  | "it-project-risk-manager";

export type PhysicsInterviewRole =
  | "physics-mechanics-waves"
  | "physics-thermo-em"
  | "physics-optics-modern-electronics";

export type AiInterviewRole =
  | "ai-engineer"
  | "ml-engineer"
  | "cv-engineer"
  | "ai-research-scientist";

export type InterviewRole =
  | NetworkingInterviewRole
  | CybersecurityInterviewRole
  | IsadInterviewRole
  | PhysicsInterviewRole
  | AiInterviewRole;

export type InterviewDifficulty = "Foundational" | "Intermediate" | "Scenario";

export interface InterviewQuestion {
  id: string;
  sector?: InterviewSector;
  role: InterviewRole;
  difficulty: InterviewDifficulty;
  question: string;
  modelAnswer: string;
  keyTalkingPoints?: string[];
  deepDive: string;
  followUpTrap: string;
  relatedLessonSlug: string;
}

export const INTERVIEW_SECTOR_META: Record<
  InterviewSector,
  { label: string; shortLabel: string; description: string }
> = {
  networking: {
    label: "Networking",
    shortLabel: "Networking",
    description:
      "40 plain-English questions for Junior NetEng, NOC L1/L2, CCNA Enterprise, and MikroTik ISP roles.",
  },
  cybersecurity: {
    label: "Cybersecurity",
    shortLabel: "Cybersecurity",
    description:
      "40 plain-English questions for SOC & IR, AppSec & Bug Bounty, Pentest & Red Team, and Cloud Security Architect roles.",
  },
  "systems-analysis-design": {
    label: "Systems Analysis & Design",
    shortLabel: "ISAD",
    description:
      "30 plain-English questions for Systems/Business Analyst, UML Solutions Architect, and IT Project & Risk Manager roles.",
  },
  physics: {
    label: "Elementary Physics",
    shortLabel: "Physics",
    description:
      "40 conceptual and problem-solving Q&As across Classical Mechanics & Waves, Thermodynamics & EM, and Optics, Modern Physics & Electronics.",
  },
  "artificial-intelligence": {
    label: "Artificial Intelligence",
    shortLabel: "AI & ML",
    description:
      "40 rigorous Q&As for AI Engineer, Machine Learning Engineer, Computer Vision Engineer, and Research Scientist tracks.",
  },
};

export const INTERVIEW_ROLE_META: Record<
  InterviewRole,
  {
    sector: InterviewSector;
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  "junior-network-engineer": {
    sector: "networking",
    label: "Junior Network Engineer",
    shortLabel: "Junior NetEng",
    description:
      "Core OSI/TCP-IP troubleshooting, addressing, DHCP, DNS, VLANs, and NAT fundamentals.",
  },
  "noc-engineer": {
    sector: "networking",
    label: "NOC Engineer L1 / L2",
    shortLabel: "NOC L1 / L2",
    description:
      "Alert triage, link diagnostics, packet loss isolation, STP incidents, and calm escalation.",
  },
  "ccna-enterprise": {
    sector: "networking",
    label: "CCNA & Enterprise Routing/Switching",
    shortLabel: "CCNA Enterprise",
    description:
      "OSPF, AD vs metric, HSRP failover, ACL placement, LACP EtherChannel, and AAA hardening.",
  },
  "mikrotik-isp": {
    sector: "networking",
    label: "MikroTik & ISP Operations",
    shortLabel: "MikroTik & ISP",
    description:
      "PPPoE sessions, Simple Queue/PCQ/Queue Tree QoS, masquerade NAT, Multi-WAN, Hotspot, and hybrid designs.",
  },
  "soc-analyst": {
    sector: "cybersecurity",
    label: "SOC Analyst & Incident Responder (Tier 1–2)",
    shortLabel: "SOC & IR",
    description:
      "Windows/Sysmon logs, SIEM triage, MITRE ATT&CK, Sigma/YARA rules, packet hunting, DFIR, and Volatility.",
  },
  "appsec-bug-bounty": {
    sector: "cybersecurity",
    label: "Application Security & Bug Bounty Engineer",
    shortLabel: "AppSec & Bounty",
    description:
      "SOP/CORS/CSP, SQLi, XSS/CSRF, IDOR, SSRF, race conditions, cache/smuggling flaws, and CVSS v4.0 reports.",
  },
  "pentester-red-team": {
    sector: "cybersecurity",
    label: "Penetration Tester & Red Team Specialist",
    shortLabel: "Pentest & Red Team",
    description:
      "Scoping/RoE, exploit validation, Linux/Windows privesc, pivoting, Active Directory, ADCS, and purple teaming.",
  },
  "cloud-security-architect": {
    sector: "cybersecurity",
    label: "Cloud & Enterprise Security Architect",
    shortLabel: "Cloud & Architect",
    description:
      "Shared responsibility, multi-cloud guardrails, Kubernetes, SBOM supply chain, Zero Trust, PQC, TEEs, AI/MCP, and GRC.",
  },
  "systems-analyst": {
    sector: "systems-analysis-design",
    label: "Systems Analyst & Business Analyst",
    shortLabel: "Systems Analyst",
    description:
      "SDLC, feasibility, requirements, SRS, Use Case modeling, Activity swimlanes, and balanced DFDs.",
  },
  "uml-solutions-architect": {
    sector: "systems-analysis-design",
    label: "Software & UML Solutions Architect",
    shortLabel: "UML Architect",
    description:
      "State Machines, Class design quality, Sequence consistency, Component interfaces, and Deployment topology.",
  },
  "it-project-risk-manager": {
    sector: "systems-analysis-design",
    label: "IT Project & Risk Manager",
    shortLabel: "Project & Risk",
    description:
      "WBS scoping, CPM critical path, PERT variance, EVM SPI/CPI/EAC forecasting, risk handling, and analyst ethics.",
  },
  "physics-mechanics-waves": {
    sector: "physics",
    label: "Classical Mechanics & Waves",
    shortLabel: "Mechanics & Waves",
    description:
      "Vectors, projectiles, road banking, energy & pumps, satellites, fluids, SHM, beats, and kinetic gas theory.",
  },
  "physics-thermo-em": {
    sector: "physics",
    label: "Thermodynamics & Electromagnetism",
    shortLabel: "Thermo & EM",
    description:
      "Carnot efficiency, entropy, Gauss's law, capacitors, Kirchhoff bridges, Lorentz force, Faraday/Lenz, and AC RLC circuits.",
  },
  "physics-optics-modern-electronics": {
    sector: "physics",
    label: "Optics, Modern Physics & Electronics",
    shortLabel: "Optics & Modern",
    description:
      "TIR, prisms, lenses, interference, polarization, relativity, photoelectric effect, Bohr/nuclear decay, diodes, logic gates, and Hubble expansion.",
  },
  "ai-engineer": {
    sector: "artificial-intelligence",
    label: "AI Engineer",
    shortLabel: "AI Engineer",
    description:
      "Intelligent agents, uninformed/heuristic search, planning, annealing, CSPs, alpha-beta, game theory, logic, and diagnosis.",
  },
  "ml-engineer": {
    sector: "artificial-intelligence",
    label: "Machine Learning Engineer",
    shortLabel: "ML Engineer",
    description:
      "Bayes' rule, Naive Bayes smoothing, Bayesian Networks, HMMs, Kalman filters, bias-variance, optimizers, imbalance, and SHAP/LIME.",
  },
  "cv-engineer": {
    sector: "artificial-intelligence",
    label: "Computer Vision Engineer",
    shortLabel: "CV Engineer",
    description:
      "CNNs, receptive fields, ResNets, MobileNet, transfer learning, Vision Transformers, attention, Grad-CAM, and edge latency budgets.",
  },
  "ai-research-scientist": {
    sector: "artificial-intelligence",
    label: "AI Research Scientist",
    shortLabel: "Research Scientist",
    description:
      "Scaled dot-product proofs, UCT bounds, treewidth, Markov ergodicity, convexity, GraphPlan heuristics, Shapley axioms, and ablations.",
  },
};

export const INTERVIEW_ROLES_BY_SECTOR: Record<
  InterviewSector,
  InterviewRole[]
> = {
  networking: [
    "junior-network-engineer",
    "noc-engineer",
    "ccna-enterprise",
    "mikrotik-isp",
  ],
  cybersecurity: [
    "soc-analyst",
    "appsec-bug-bounty",
    "pentester-red-team",
    "cloud-security-architect",
  ],
  "systems-analysis-design": [
    "systems-analyst",
    "uml-solutions-architect",
    "it-project-risk-manager",
  ],
  physics: [
    "physics-mechanics-waves",
    "physics-thermo-em",
    "physics-optics-modern-electronics",
  ],
  "artificial-intelligence": [
    "ai-engineer",
    "ml-engineer",
    "cv-engineer",
    "ai-research-scientist",
  ],
};

const NETWORKING_INTERVIEW_BANK: InterviewQuestion[] = [
  // =========================================================================
  // Role 1: Junior Network Engineer (10)
  // =========================================================================
  {
    id: "jne-01",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "Can you explain the difference between the OSI model and the TCP/IP model in plain English?",
    modelAnswer:
      "Both models describe the exact same journey a message takes from an application to a wire or Wi-Fi signal. OSI breaks it into seven detailed teaching steps, which makes troubleshooting easy, while TCP/IP groups those same steps into four practical layers that real internet protocols actually use.",
    deepDive:
      "Analogy: OSI is a seven-line packing checklist for mailing a fragile mug; TCP/IP merges the top three steps into one 'pack the item' step. In interviews, highlight Layer 2 (MAC/frames), Layer 3 (IP/packets), and Layer 4 (TCP/UDP/ports).",
    followUpTrap:
      "Follow-up: Which layer do ping and routers work at? Answer: Both ICMP (ping) and routers operate at Layer 3 (Network / Internet).",
    relatedLessonSlug: "m02-how-data-travels",
  },
  {
    id: "jne-02",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "A user can ping 8.8.8.8, yet cannot open any website by name in the browser. How do you explain and fix it?",
    modelAnswer:
      "If pinging 8.8.8.8 works, the physical cable, VLAN, default gateway, and internet routing are all healthy. The issue is almost certainly DNS, because browsers need DNS to turn website names into IP addresses. I would check the device DNS settings and test a lookup with nslookup.",
    deepDive:
      "Quick CLI check:\nnslookup orioncampus.org\nIf it times out, test nslookup orioncampus.org 1.1.1.1 to see whether the internal DNS server is down.",
    followUpTrap:
      "Follow-up: What port does DNS normally use? Answer: UDP port 53 for standard lookups, and TCP port 53 for zone transfers or very large responses.",
    relatedLessonSlug: "m12-network-services-and-monitoring",
  },
  {
    id: "jne-03",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "What is the difference between a MAC address and an IP address, and when does each one change?",
    modelAnswer:
      "A MAC address is a 48-bit hardware label baked into the network card for local delivery inside the same subnet. An IP address is a logical 32-bit address used by routers to deliver packets across different networks. As a packet crosses routers, the IP usually stays end-to-end while the MAC header is rewritten at every hop.",
    deepDive:
      "Analogy: Your name stays fixed like a MAC address; your street mailing address changes when you move cities like an IP address.",
    followUpTrap:
      "Follow-up: Which protocol connects a local IP address to its MAC address? Answer: ARP broadcasts the question locally and caches the reply.",
    relatedLessonSlug: "m03-network-addressing-and-packet-delivery",
  },
  {
    id: "jne-04",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "Walk me through the four steps of DHCP when a fresh laptop joins an office network.",
    modelAnswer:
      "DHCP uses a four-step conversation called DORA: Discover, Offer, Request, and Acknowledge. The laptop broadcasts Discover to find a server, the server proposes an IP in Offer, the laptop accepts it in Request, and the server locks in the lease with Acknowledge along with the mask, gateway, and DNS.",
    deepDive:
      "If the DHCP server lives in a different VLAN, add `ip helper-address <dhcp-server-ip>` on the router interface because routers block broadcasts.",
    followUpTrap:
      "Follow-up: What IP does Windows or macOS assign itself if no DHCP server responds? Answer: A link-local APIPA address in 169.254.0.0/16.",
    relatedLessonSlug: "m10-dhcp-nat-and-pat",
  },
  {
    id: "jne-05",
    role: "junior-network-engineer",
    difficulty: "Intermediate",
    question:
      "How many usable IP addresses are in a /26 subnet, and why do we subtract two?",
    modelAnswer:
      "A /26 leaves 6 host bits, giving 64 total addresses because 2 to the power of 6 is 64. We subtract 2 because the very first address names the network itself and the very last address is the broadcast address, leaving 62 usable host IPs.",
    deepDive:
      "Example for 192.168.10.0/26:\nNetwork: .0 | First usable: .1 | Last usable: .62 | Broadcast: .63 | Mask: 255.255.255.192",
    followUpTrap:
      "Follow-up: What about a /30 link between two routers? Answer: 4 total addresses minus 2 leaves exactly 2 usable IPs—one for each router end.",
    relatedLessonSlug: "m05-inter-vlan-and-ipv4-subnetting",
  },
  {
    id: "jne-06",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "What is the difference between a VLAN access port and a trunk port?",
    modelAnswer:
      "An access port connects to an end device like a laptop or printer and carries traffic for just one VLAN without tags. A trunk port connects switches to switches or routers and uses 802.1Q tags so many VLANs can share a single cable safely without mixing traffic.",
    deepDive:
      "Cisco IOS check:\nshow interfaces trunk\nshow vlan brief",
    followUpTrap:
      "Follow-up: What happens if one side of a trunk link has a different Native VLAN? Answer: You get native VLAN mismatch warnings and untagged frames can leak into the wrong VLAN.",
    relatedLessonSlug: "m05-inter-vlan-and-ipv4-subnetting",
  },
  {
    id: "jne-07",
    role: "junior-network-engineer",
    difficulty: "Intermediate",
    question:
      "How does NAT/PAT allow an entire office of 100 laptops to share a single public IPv4 address?",
    modelAnswer:
      "PAT, also called NAT Overload, replaces each laptop's private IP with the router's single public IP while tracking every conversation by a unique Layer 4 source port number. When a reply arrives on that port, the router checks its translation table and sends the packet strictly back to the right laptop.",
    deepDive:
      "CLI check on Cisco:\nshow ip nat translations\nYou will see Inside Local (private IP:port) paired with Inside Global (public IP:port).",
    followUpTrap:
      "Follow-up: When would you use Static NAT instead of PAT? Answer: When hosting an internal server like a public website inside a DMZ that needs a permanent one-to-one public IP.",
    relatedLessonSlug: "m10-dhcp-nat-and-pat",
  },
  {
    id: "jne-08",
    role: "junior-network-engineer",
    difficulty: "Scenario",
    question:
      "A single PC can talk to coworkers on the same floor, yet cannot reach any server in another subnet or on the internet. What is the first setting you check?",
    modelAnswer:
      "Since local communication works, the cable, switch port, VLAN, and subnet mask are fine for talking inside the same LAN. I would immediately check whether the default gateway IP is missing, mistyped, or unreachable, because packets need the gateway to leave the local subnet.",
    deepDive:
      "Run `ipconfig` (Windows) or `ip route` (Linux), then ping the listed default gateway directly.",
    followUpTrap:
      "Follow-up: What if the gateway replies to ping, yet remote subnets still fail? Answer: Check the router's routing table and confirm the remote side has a return route.",
    relatedLessonSlug: "m07-routing-fundamentals",
  },
  {
    id: "jne-09",
    role: "junior-network-engineer",
    difficulty: "Foundational",
    question:
      "Why do we put a company's public website inside a DMZ instead of the regular internal office LAN?",
    modelAnswer:
      "A DMZ creates a separate, supervised lobby between the internet and our private internal network. Public visitors can reach the website freely, while firewall rules stop anyone from moving sideways into employee laptops, file shares, or payroll databases if the web server is ever compromised.",
    deepDive:
      "Analogy: Guests pick up packages at the front lobby window without ever getting a key to the back office vault.",
    followUpTrap:
      "Follow-up: Should a DMZ server be allowed to open arbitrary connections inward to the LAN? Answer: No—only tightly scoped ports like a specific app-to-database rule if strictly required.",
    relatedLessonSlug: "m01-network-architecture",
  },
  {
    id: "jne-10",
    role: "junior-network-engineer",
    difficulty: "Intermediate",
    question:
      "How does ARP behave differently when your laptop talks to a local printer versus a remote website?",
    modelAnswer:
      "When talking to a printer on the same subnet, your laptop ARPs directly for the printer's own IP address. When talking to a remote website, your laptop keeps the website IP inside the packet header but ARPs for its local default gateway's MAC address so the router can forward it out.",
    deepDive:
      "Verify with `arp -a`: you will see your gateway router IP and local printers, never google.com's public IP.",
    followUpTrap:
      "Follow-up: Does ARP cross a router? Answer: No—ARP relies on Layer 2 broadcasts, which stop at every router interface.",
    relatedLessonSlug: "m03-network-addressing-and-packet-delivery",
  },

  // =========================================================================
  // Role 2: NOC Engineer L1 / L2 (10)
  // =========================================================================
  {
    id: "noc-01",
    role: "noc-engineer",
    difficulty: "Foundational",
    question:
      "In `show ip interface brief`, what is the difference between `administratively down / down`, `down / down`, and `up / down`?",
    modelAnswer:
      "Administratively down means someone deliberately typed `shutdown` on the port. Down / down points to a Layer 1 physical issue like an unplugged cable or dead device on the other end. Up / down means the physical signal is fine, yet Layer 2 negotiation or encapsulation does not match.",
    deepDive:
      "Quick summary:\nadmin down = config disabled | down/down = Layer 1 cable/power | up/down = Layer 2 framing/keepalive issue.",
    followUpTrap:
      "Follow-up: What if a port shows `err-disabled`? Answer: Check Port Security violations, BPDU Guard, or link flapping with `show interfaces status err-disabled`.",
    relatedLessonSlug: "m16-structured-troubleshooting-and-career",
  },
  {
    id: "noc-02",
    role: "noc-engineer",
    difficulty: "Scenario",
    question:
      "A monitoring screen alerts that a branch office is experiencing high packet loss and slow video calls. How do you triage it calmly?",
    modelAnswer:
      "First I check scope—is it one user, one VLAN, or the entire branch? Then I run baseline comparisons on interface utilization, CRC errors, and CPU load while tracing hops with traceroute or MTR to isolate whether loss starts on our LAN, the ISP handoff, or further upstream.",
    deepDive:
      "Remember: packet loss only on hop 2 that disappears on hop 3 is just router rate-limiting of ICMP, not real forwarding loss.",
    followUpTrap:
      "Follow-up: When should you raise a ticket with the ISP? Answer: After ruling out local LAN saturation, cable errors, and gateway CPU spikes, and attaching timestamps plus traceroute evidence.",
    relatedLessonSlug: "m16-structured-troubleshooting-and-career",
  },
  {
    id: "noc-03",
    role: "noc-engineer",
    difficulty: "Foundational",
    question:
      "What is a network baseline, and why do NOC teams configure threshold alerts against it?",
    modelAnswer:
      "A baseline records what normal CPU, memory, latency, and bandwidth usage look like during a typical week. Setting threshold alerts above that normal range—like warning when an uplink crosses 80% load for 10 minutes—lets the NOC fix slowdowns proactively before users even notice an outage.",
    deepDive:
      "Use SNMPv3 polling and Syslog severity filtering together so critical alerts stand out instead of causing alert fatigue.",
    followUpTrap:
      "Follow-up: Why is SNMPv3 preferred over SNMPv2c? Answer: SNMPv3 adds user authentication and encryption instead of sending community strings in plain text.",
    relatedLessonSlug: "m12-network-services-and-monitoring",
  },
  {
    id: "noc-04",
    role: "noc-engineer",
    difficulty: "Scenario",
    question:
      "Suddenly an entire office floor slows to a crawl, switch CPU jumps to 95%, and link lights flash nonstop in unison. What do you suspect first?",
    modelAnswer:
      "Those are classic signs of a Layer 2 broadcast storm caused by an accidental cable loop—often someone plugging both ends of a patch cable into wall jacks or connecting a small unmanaged switch. I would check spanning-tree status, locate the port flooding broadcasts, and isolate it immediately.",
    deepDive:
      "Check `show spanning-tree`, `show interfaces | include broadcasts|drops`, and look for MAC addresses flapping rapidly between two ports.",
    followUpTrap:
      "Follow-up: How do you prevent this from happening again? Answer: Enable Rapid STP with BPDU Guard on all user-facing access ports.",
    relatedLessonSlug: "m06-advanced-switching-and-redundancy",
  },
  {
    id: "noc-05",
    role: "noc-engineer",
    difficulty: "Foundational",
    question:
      "Walk me through your L1-to-L3 escalation workflow before handing an outage ticket to a senior engineer.",
    modelAnswer:
      "I confirm the scope and recent changes, check Layer 1 link lights and error counters, verify Layer 2 VLANs and MAC learning, and test Layer 3 IPs, gateway ping, and routing tables. Before escalating, I include exact timestamps, affected host count, command outputs run, and what I already ruled out.",
    deepDive:
      "A clear escalation ticket saves the senior engineer 20 minutes of repeating basic checks during a live outage.",
    followUpTrap:
      "Follow-up: Should an L1 engineer make unapproved production config changes to 'test a theory'? Answer: No—use read-only `show` checks first and follow change-approval rules.",
    relatedLessonSlug: "m16-structured-troubleshooting-and-career",
  },
  {
    id: "noc-06",
    role: "noc-engineer",
    difficulty: "Intermediate",
    question:
      "What does `ping` tell you that `traceroute` does not, and how do you use them together?",
    modelAnswer:
      "Ping measures simple reachability, round-trip delay, and packet loss to a single target IP. Traceroute maps out every router hop along the path so you can see the exact segment where traffic stops or slows down. Together they quickly separate local LAN problems from ISP outages.",
    deepDive:
      "Always ping in stages: loopback -> own IP -> local gateway -> remote IP -> DNS hostname.",
    followUpTrap:
      "Follow-up: If ping fails to a public server, does that prove the server is down? Answer: Not always—many servers and firewalls intentionally block ICMP echo requests.",
    relatedLessonSlug: "m03-network-addressing-and-packet-delivery",
  },
  {
    id: "noc-07",
    role: "noc-engineer",
    difficulty: "Intermediate",
    question:
      "Why do NOC teams avoid running `debug ip packet` on a busy core router during peak traffic?",
    modelAnswer:
      "A core router forwards thousands of packets per second, and `debug ip packet` forces the CPU to print every packet to the console in real time. That can spike CPU to 100% and crash remote management or worsen the outage. Always use lightweight `show` commands first.",
    deepDive:
      "If debugging is ever required by a senior engineer, restrict it with an ACL and keep `undebug all` ready to stop immediately.",
    followUpTrap:
      "Follow-up: What safe alternative checks traffic counts matching a rule? Answer: Hit counters via `show access-lists` or targeted flow summaries.",
    relatedLessonSlug: "m16-structured-troubleshooting-and-career",
  },
  {
    id: "noc-08",
    role: "noc-engineer",
    difficulty: "Scenario",
    question:
      "Your SIEM and Syslog server show Firewall logs arriving three minutes earlier than Switch logs for the same outage. What is wrong?",
    modelAnswer:
      "The devices are out of clock sync because NTP is misconfigured, blocked, or unreachable on one of them. Without synchronized NTP time, incident timelines cannot be correlated accurately and protocols like Kerberos or TLS certificates can fail. I would inspect `show ntp status` and confirm UDP port 123 access.",
    deepDive:
      "Healthy NTP shows `Clock is synchronized` with a low Stratum (typically 2 or 3). Stratum 16 means unsynchronized.",
    followUpTrap:
      "Follow-up: What port does NTP use? Answer: UDP port 123.",
    relatedLessonSlug: "m12-network-services-and-monitoring",
  },
  {
    id: "noc-09",
    role: "noc-engineer",
    difficulty: "Intermediate",
    question:
      "A staff member unplugs an IP phone and plugs a personal laptop into the jack, then calls saying the port went completely dead. What likely happened?",
    modelAnswer:
      "Port Security likely triggered on that access port because it saw an unauthorized MAC address beyond the maximum limit. With the default `shutdown` violation mode, the switch puts the port into `err-disabled` state to protect the office network until an administrator verifies and resets it.",
    deepDive:
      "Check `show port-security interface fa0/x` and `show interfaces status err-disabled` before running `shut` / `no shut` once authorized.",
    followUpTrap:
      "Follow-up: Which violation mode drops unknown frames and logs an alert without shutting the port down? Answer: `restrict`.",
    relatedLessonSlug: "m06-advanced-switching-and-redundancy",
  },
  {
    id: "noc-10",
    role: "noc-engineer",
    difficulty: "Foundational",
    question:
      "What is the quick difference between an IDS alert and an IPS block on your NOC security board?",
    modelAnswer:
      "An IDS sits passively on a mirrored copy of traffic, so it only sends an alert saying something suspicious occurred—it never stops the packet. An IPS sits directly inline with traffic and can actively drop malicious packets right away, so an IPS alert tells me whether a threat was actually blocked or needs review.",
    deepDive:
      "Verify IPS blocks inside the SIEM so you do not treat already-dropped automated scans as active breaches.",
    followUpTrap:
      "Follow-up: What is one risk of placing an IPS inline? Answer: A false-positive signature can briefly block legitimate user traffic.",
    relatedLessonSlug: "m13-network-security-fundamentals",
  },

  // =========================================================================
  // Role 3: CCNA & Enterprise Routing/Switching (10)
  // =========================================================================
  {
    id: "ccna-01",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "Explain why OSPF routers sometimes fail to reach the FULL neighbor state and what you check first.",
    modelAnswer:
      "OSPF neighbors will not form a FULL adjacency unless key hello parameters match on both sides. I check matching Area ID, matching subnet mask, matching Hello and Dead timers, matching authentication, unique Router IDs, and matching MTU—plus ensuring neither interface is set as passive.",
    deepDive:
      "CLI check:\nshow ip ospf neighbor\nshow ip ospf interface brief\nStuck in EXSTART usually points straight to an MTU mismatch!",
    followUpTrap:
      "Follow-up: What state do two non-DR/BDR routers settle in on a shared Ethernet segment? Answer: `2WAY/DROTHER`—that is completely normal, not broken.",
    relatedLessonSlug: "m08-dynamic-routing-protocols",
  },
  {
    id: "ccna-02",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "What is the difference between Administrative Distance, Metric, and Longest Prefix Match?",
    modelAnswer:
      "Routers always apply Longest Prefix Match first—picking the most specific subnet like /25 over /24. Only when two routes advertise the exact same prefix does Administrative Distance decide which routing protocol to trust (Static 1, EIGRP 90, OSPF 110, RIP 120). Finally, Metric picks the best path within that same single protocol.",
    deepDive:
      "Classic trick: a /26 RIP route (AD 120) STILL beats a /24 Static route (AD 1) because /26 is a more specific match.",
    followUpTrap:
      "Follow-up: What is the default Administrative Distance of eBGP vs iBGP? Answer: eBGP is 20 and iBGP is 200.",
    relatedLessonSlug: "m07-routing-fundamentals",
  },
  {
    id: "ccna-03",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "How does HSRP keep users online when their default gateway router fails, and what does `preempt` do?",
    modelAnswer:
      "HSRP lets two routers share one virtual default gateway IP address. The router with the highest priority becomes Active while the other waits as Standby and takes over within seconds if Active fails. Turning on `preempt` tells the preferred router to reclaim the Active role once it comes back online.",
    deepDive:
      "Remember the contrast: HSRP elects the HIGHEST priority (default 100), while STP elects the LOWEST priority (default 32768).",
    followUpTrap:
      "Follow-up: Does HSRP load-balance across both routers automatically? Answer: No—only the Active router forwards for that group, though you can run separate groups per VLAN to balance load.",
    relatedLessonSlug: "m09-advanced-routing-and-vlsm-design",
  },
  {
    id: "ccna-04",
    role: "ccna-enterprise",
    difficulty: "Foundational",
    question:
      "Where should you place a Standard ACL versus an Extended ACL, and why?",
    modelAnswer:
      "Place a Standard ACL close to the destination because it only checks the source IP address—putting it near the source could block that user from reaching other valid networks. Place an Extended ACL close to the source because it matches source, destination, protocol, and port, dropping unwanted traffic before it wastes bandwidth.",
    deepDive:
      "Always remember the invisible `deny ip any any` at the bottom of every ACL. Use `show access-lists` to verify rule hit counts.",
    followUpTrap:
      "Follow-up: What is the wildcard mask for a /26 subnet? Answer: 255.255.255.255 minus 255.255.255.192 gives 0.0.0.63.",
    relatedLessonSlug: "m11-access-control-lists",
  },
  {
    id: "ccna-05",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "What must match on both switches for an LACP EtherChannel bundle to come up smoothly?",
    modelAnswer:
      "Both sides must match physical speed, duplex, trunk or access mode, allowed VLANs, and native VLAN. For open-standard LACP, at least one side must be `active` (best practice is `active` on both ends)—if both are set to `passive`, the bundle will never form.",
    deepDive:
      "CLI check:\nshow etherchannel summary\nLook for `(SU)` on the Port-Channel and `(P)` on every member port.",
    followUpTrap:
      "Follow-up: Why does STP not block the second cable inside a healthy EtherChannel? Answer: STP treats the entire logical Port-Channel as one single link.",
    relatedLessonSlug: "m06-advanced-switching-and-redundancy",
  },
  {
    id: "ccna-06",
    role: "ccna-enterprise",
    difficulty: "Foundational",
    question:
      "Why do enterprise networks pick TACACS+ over RADIUS for router and switch admin logins?",
    modelAnswer:
      "TACACS+ encrypts the entire AAA packet over TCP port 49 and separates authentication, authorization, and accounting cleanly. That allows fine-grained control over every single CLI command an engineer runs, whereas RADIUS uses UDP 1812/1813, encrypts only the password, and works best for Wi-Fi and VPN users.",
    deepDive:
      "Always keep a tested local emergency fallback user in case the TACACS+ server becomes unreachable during an outage.",
    followUpTrap:
      "Follow-up: What do the three A's in AAA stand for? Answer: Authentication (who are you), Authorization (what can you do), and Accounting (what did you change and when).",
    relatedLessonSlug: "m14-device-hardening-and-access-control",
  },
  {
    id: "ccna-07",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "What is the difference between Router-on-a-Stick and Layer 3 switch SVIs for inter-VLAN routing?",
    modelAnswer:
      "Router-on-a-Stick uses one physical router port split into 802.1Q subinterfaces—great for small offices, though all VLAN traffic shares one cable. Layer 3 switching routes between VLANs directly inside high-speed switch hardware using Switch Virtual Interfaces (SVIs), which scales far better for medium and large campuses.",
    deepDive:
      "Remember on a Cisco Layer 3 switch you must run `ip routing` globally before SVIs will route between VLANs.",
    followUpTrap:
      "Follow-up: Which encapsulation command is required on each Router-on-a-Stick subinterface? Answer: `encapsulation dot1Q <vlan-id>`.",
    relatedLessonSlug: "m05-inter-vlan-and-ipv4-subnetting",
  },
  {
    id: "ccna-08",
    role: "ccna-enterprise",
    difficulty: "Intermediate",
    question:
      "Why do OSPF routers elect a DR and BDR on multi-access Ethernet segments, and does preemption apply?",
    modelAnswer:
      "Without a DR and BDR, every router would flood routing updates directly to every other router, creating duplicate chatter. Electing a Designated Router and Backup DR lets everyone report to one coordinator instead. OSPF DR election is non-preemptive—a new router with higher priority waits until the current DR fails.",
    deepDive:
      "Highest OSPF interface priority wins first (default 1; 0 means never become DR), tie-broken by highest Router ID.",
    followUpTrap:
      "Follow-up: Does a point-to-point serial or `/30` link elect a DR/BDR? Answer: No—only multi-access networks like Ethernet do.",
    relatedLessonSlug: "m08-dynamic-routing-protocols",
  },
  {
    id: "ccna-09",
    role: "ccna-enterprise",
    difficulty: "Foundational",
    question:
      "What is the difference between the Control Plane and the Data Plane in Software-Defined Networking (SDN)?",
    modelAnswer:
      "The Data Plane is the high-speed hardware engine that forwards individual packets out ports, while the Control Plane is the software brain that calculates routes and rules. SDN moves that control-plane brain into a central controller so engineers apply consistent policies across the whole network through APIs.",
    deepDive:
      "Even without a full SDN fabric, Python scripts with Netmiko automate SSH checks and configs cleanly across legacy boxes.",
    followUpTrap:
      "Follow-up: If an SDN controller briefly disconnects, does existing Data Plane traffic immediately drop on every switch? Answer: Typically no—already-programmed forwarding entries stay active while new policy changes pause.",
    relatedLessonSlug: "m15-network-automation-and-sdn",
  },
  {
    id: "ccna-10",
    role: "ccna-enterprise",
    difficulty: "Scenario",
    question:
      "You inherit a Cisco router where VTY lines allow `transport input telnet ssh` and passwords appear readable in the config. How do you harden it immediately?",
    modelAnswer:
      "I would verify SSHv2 is enabled with at least a 2048-bit RSA key, restrict VTY lines to `transport input ssh` only so Telnet port 23 is closed, set `enable secret` instead of `enable password`, enable `service password-encryption`, add an idle `exec-timeout`, and save running-config to startup-config.",
    deepDive:
      "Always test your new SSH login in a second terminal window before closing your current session so you never lock yourself out.",
    followUpTrap:
      "Follow-up: Does `service password-encryption` provide strong modern encryption? Answer: No—it only hides plain-text passwords from casual shoulder-surfing; always use `enable secret` for privileged access.",
    relatedLessonSlug: "m14-device-hardening-and-access-control",
  },

  // =========================================================================
  // Role 4: MikroTik & ISP Operations (10)
  // =========================================================================
  {
    id: "isp-01",
    role: "mikrotik-isp",
    difficulty: "Scenario",
    question:
      "A subscriber calls saying their PPPoE home router keeps disconnecting every few minutes. What do you check on the MikroTik side?",
    modelAnswer:
      "I inspect `/ppp active print` and the RouterOS system log for disconnect reasons. Common culprits include duplicate logins using the same PPP secret, unstable fiber/wireless signals causing keepalive timeouts, mismatched MTU/MRU values, or an exhausted PPPoE IP pool.",
    deepDive:
      "Check `/ip pool used print` and verify only one active session is allowed per account inside the PPP Profile (`only-one=yes`).",
    followUpTrap:
      "Follow-up: What are the four PPPoE discovery frames in order? Answer: PADI, PADO, PADR, and PADS.",
    relatedLessonSlug: "m18-isp-routing-nat-and-pppoe",
  },
  {
    id: "isp-02",
    role: "mikrotik-isp",
    difficulty: "Intermediate",
    question:
      "When should an ISP use Simple Queues, PCQ, or Mangle + Queue Tree in MikroTik RouterOS?",
    modelAnswer:
      "Simple Queues are fastest for capping a single subnet or small list of users. PCQ shines when dozens or hundreds of users share one pipe because one lightweight rule divides bandwidth evenly among active IPs. Mangle paired with Queue Trees adds priority tiers so VoIP and DNS stay snappy even during heavy downloads.",
    deepDive:
      "Remember: in Simple Queues, `max-limit=10M/20M` sets 10 Mbps upload first and 20 Mbps download second.",
    followUpTrap:
      "Follow-up: Why might a brand-new Simple Queue stay stuck at 0 bps? Answer: FastTrack in the firewall filter rules is bypassing queue processing.",
    relatedLessonSlug: "m19-bandwidth-management-and-qos",
  },
  {
    id: "isp-03",
    role: "mikrotik-isp",
    difficulty: "Intermediate",
    question:
      "What is the difference between `action=masquerade` and `action=src-nat` in MikroTik, and which should you pick?",
    modelAnswer:
      "Both rewrite private subscriber IPs to a public IP when leaving the WAN interface. Use `masquerade` when your public WAN IP is dynamic (like DHCP or PPPoE client) because it updates automatically and flushes stale entries. Use `src-nat` with a fixed `to-addresses` when your public IP is static on busy ISP routers.",
    deepDive:
      "CLI example:\n/ip firewall nat add chain=srcnat out-interface=ether1-wan action=src-nat to-addresses=198.51.100.2",
    followUpTrap:
      "Follow-up: Do you need NAT rules on internal LAN-to-LAN subnets? Answer: No—only on traffic exiting toward the public internet.",
    relatedLessonSlug: "m18-isp-routing-nat-and-pppoe",
  },
  {
    id: "isp-04",
    role: "mikrotik-isp",
    difficulty: "Scenario",
    question:
      "Your Multi-WAN failover uses `check-gateway=ping` on ISP-1, yet users stay offline when the ISP loses upstream internet while your local modem stays powered on. How do you fix it?",
    modelAnswer:
      "Standard `check-gateway=ping` only checks the local modem or first-hop gateway. To catch upstream ISP blackouts, I configure recursive routing—or Netwatch scripts—to probe reliable external IPs like 1.1.1.1 or 8.8.8.8 specifically over ISP-1, failing over to ISP-2 (distance 2) automatically when probes stop replying.",
    deepDive:
      "Verify live states via `/ip route print` (watch `AS` vs `Is`) and `/tool netwatch print`.",
    followUpTrap:
      "Follow-up: If you want both ISP lines carrying traffic simultaneously without breaking bank logins, what do you use? Answer: PCC load balancing hashing streams consistently by source/destination.",
    relatedLessonSlug: "m21-advanced-isp-concepts",
  },
  {
    id: "isp-05",
    role: "mikrotik-isp",
    difficulty: "Foundational",
    question:
      "A cafe reports full Wi-Fi bars yet terrible speeds and dropped calls on 2.4 GHz, plus guests cannot load the Captive Portal login page. Where do you look?",
    modelAnswer:
      "First I check channel selection on 2.4 GHz to ensure neighboring APs sit strictly on non-overlapping channels 1, 6, and 11 at 20 MHz width—anything in between causes high retry rates. For the Captive Portal, I verify the guest DHCP/DNS works and confirm any external login assets are allowed in the Hotspot Walled Garden.",
    deepDive:
      "Also confirm the AP runs `mode=ap-bridge` and that firewall rules block guests from reaching internal staff VLANs.",
    followUpTrap:
      "Follow-up: Should you use WPA2-AES or TKIP on a modern private SSID? Answer: Always WPA2-AES (or WPA3)—avoid legacy WEP and TKIP completely.",
    relatedLessonSlug: "m20-wireless-and-captive-portal-hotspot",
  },
  {
    id: "isp-06",
    role: "mikrotik-isp",
    difficulty: "Intermediate",
    question:
      "How do you design a clean hybrid setup pairing a Cisco Layer 3 core switch with a MikroTik edge router?",
    modelAnswer:
      "Let each box do what it does best: Cisco owns internal VLANs, SVIs, RSTP, Port Security, and internal ACL isolation, while MikroTik owns edge NAT masquerade, Multi-WAN failover, and QoS queues. Connect them with a tight /30 transit link and share routes over open-standard OSPF Area 0 with matching masks, timers, and MTU.",
    deepDive:
      "Check `show ip ospf neighbor` on Cisco and `/routing ospf neighbor print` on MikroTik until both confirm state `Full`.",
    followUpTrap:
      "Follow-up: Why do Cisco and MikroTik work smoothly together without proprietary adapters? Answer: Both speak open RFC standards like IPv4, 802.1Q, DNS, and OSPF.",
    relatedLessonSlug: "m22-hybrid-enterprise-isp-capstone",
  },
  {
    id: "isp-07",
    role: "mikrotik-isp",
    difficulty: "Foundational",
    question:
      "You lock yourself out of a MikroTik router's IP settings during maintenance. How can you regain access right away without resetting it?",
    modelAnswer:
      "Open Winbox on a laptop plugged into the same Layer 2 broadcast segment and use Neighbor Discovery to connect directly by the router's MAC address. That bypasses broken IP addresses or default routes cleanly so you can fix the typo.",
    deepDive:
      "For safety during remote edits, always turn on Winbox Safe Mode so RouterOS automatically rolls back changes if you lose connection.",
    followUpTrap:
      "Follow-up: Does Winbox MAC login work across the internet over Layer 3 routers? Answer: No—MAC access is strictly Layer 2 on the local LAN segment.",
    relatedLessonSlug: "m17-mikrotik-routeros-fundamentals",
  },
  {
    id: "isp-08",
    role: "mikrotik-isp",
    difficulty: "Intermediate",
    question:
      "What is the difference between a software Bridge and a hardware Switch chip with offloading in RouterOS?",
    modelAnswer:
      "A software Bridge groups ports inside the CPU so you can apply rich firewall and VLAN filtering rules. Hardware offloading lets the physical switch chip handle normal port-to-port LAN forwarding at full wire speed without pegging the router CPU—giving you both flexibility and high throughput.",
    deepDive:
      "Check the `H` flag inside `/interface bridge port print` to verify which ports have active hardware offloading.",
    followUpTrap:
      "Follow-up: What happens if you turn on `use-ip-firewall` on a bridge unnecessarily? Answer: It forces bridged LAN frames through the CPU, slowing throughput and breaking hardware offloading.",
    relatedLessonSlug: "m17-mikrotik-routeros-fundamentals",
  },
  {
    id: "isp-09",
    role: "mikrotik-isp",
    difficulty: "Foundational",
    question:
      "How do the four pieces of a MikroTik PPPoE server fit together when provisioning a new 20 Mbps home subscriber?",
    modelAnswer:
      "First an IP Pool holds the private IP range assigned to homes. Second a PPP Profile binds that pool, gateway, DNS, and `rate-limit=20M/20M`. Third the PPPoE Server listens on the customer interface or VLAN. Finally each PPP Secret stores the customer's login name, password, and assigned profile.",
    deepDive:
      "To verify live speed limits and tunnel IPs after login, run `/ppp active print` and `/queue simple print`.",
    followUpTrap:
      "Follow-up: Why should an ISP isolate PPPoE customers onto dedicated VLANs instead of one huge flat LAN? Answer: It shrinks broadcast domains, speeds up troubleshooting, and prevents rogue DHCP interference.",
    relatedLessonSlug: "m18-isp-routing-nat-and-pppoe",
  },
  {
    id: "isp-10",
    role: "mikrotik-isp",
    difficulty: "Scenario",
    question:
      "An ISP connects its office MikroTik router to an AWS VPC using a Site-to-Site VPN. Both sides show the tunnel UP, yet traffic still fails. What do you verify first?",
    modelAnswer:
      "First I check for overlapping CIDR blocks—if both the office and cloud VPC use 192.168.0.0/16, routing breaks cleanly. Next I verify the cloud VPC Route Table directs the office subnet to the VPN gateway, confirm Security Groups/NSGs allow the app ports, and verify the MikroTik NAT rule excludes traffic destined for the cloud VPC subnet.",
    deepDive:
      "Excluding VPN-bound traffic from `action=masquerade` prevents RouterOS from NAT-ing private cloud packets to the public WAN IP.",
    followUpTrap:
      "Follow-up: What specifically makes a cloud subnet Public instead of Private? Answer: Its Route Table points 0.0.0.0/0 to an Internet Gateway (IGW).",
    relatedLessonSlug: "m23-cloud-networking",
  },
];

export const INTERVIEW_BANK: InterviewQuestion[] = [
  ...NETWORKING_INTERVIEW_BANK.map((q) => ({
    ...q,
    sector: "networking" as const,
  })),
  ...CYBER_INTERVIEW_BANK.map((q) => ({
    ...q,
    sector: "cybersecurity" as const,
  })),
  ...ISAD_INTERVIEW_BANK.map((q) => ({
    ...q,
    sector: "systems-analysis-design" as const,
  })),
  ...PHYSICS_INTERVIEW_BANK.map((q) => ({
    ...q,
    sector: "physics" as const,
  })),
  ...AI_INTERVIEW_BANK.map((q) => ({
    ...q,
    sector: "artificial-intelligence" as const,
  })),
];
