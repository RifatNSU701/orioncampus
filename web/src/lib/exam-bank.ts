import "server-only";

export interface ExamQuestion {
  id: string;
  phase: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface PublicExamQuestion {
  id: string;
  phase: string;
  prompt: string;
  options: [string, string, string, string];
}

export const EXAM_PASSING_SCORE = 75;
export const EXAM_DURATION_MINUTES = 45;
export const EXAM_COURSE_SLUG = "complete-networking-mastery";

export const FINAL_EXAM_BANK: ExamQuestion[] = [
  // Phase 1: Networking Foundations (4)
  {
    id: "q01",
    phase: "Phase 1: Networking Foundations",
    prompt:
      "A company wants to host a public website that anyone on the internet can visit, while keeping payroll servers completely cut off from strangers. Where should the web server sit?",
    options: [
      "Inside the DMZ between the edge firewall and internal LAN",
      "Directly on the internal staff payroll VLAN",
      "Plugged into the office guest Wi-Fi switch",
      "Inside the core backbone with no firewall",
    ],
    correctIndex: 0,
    explanation:
      "A DMZ works like a supervised lobby: outside visitors can reach the public website, while firewall rules prevent them from crossing into internal payroll or employee networks.",
  },
  {
    id: "q02",
    phase: "Phase 1: Networking Foundations",
    prompt:
      "Which Layer 4 protocol checks for missing pieces and resends lost packets so web pages and file downloads arrive complete and in order?",
    options: ["UDP", "TCP", "ICMP", "ARP"],
    correctIndex: 1,
    explanation:
      "TCP is connection-oriented and reliable, using sequence numbers and acknowledgments to guarantee delivery. UDP prioritizes speed without acknowledgments.",
  },
  {
    id: "q03",
    phase: "Phase 1: Networking Foundations",
    prompt:
      "You need to connect two campus buildings that sit 600 meters apart at high speed with zero electrical interference. Which cable should you choose?",
    options: [
      "Cat6 copper cable",
      "Fiber optic cable",
      "Phone line twisted pair",
      "Coaxial TV splitter",
    ],
    correctIndex: 1,
    explanation:
      "Copper Cat6 is limited to roughly 100 meters per run. Fiber optic carries light pulses over glass strands for kilometers and ignores electrical interference.",
  },
  {
    id: "q04",
    phase: "Phase 1: Networking Foundations",
    prompt:
      "When a laptop knows the IP address of its local default gateway (192.168.10.1) but needs the gateway hardware MAC address, which protocol finds it?",
    options: ["DNS", "ARP", "DHCP", "SNMP"],
    correctIndex: 1,
    explanation:
      "ARP broadcasts a quick local question asking which device owns a specific IPv4 address, then saves the returned MAC address inside the ARP cache.",
  },

  // Phase 2: Switching Operations (4)
  {
    id: "q05",
    phase: "Phase 2: Switching Operations",
    prompt:
      "How does an Ethernet switch learn which physical port leads to each connected computer?",
    options: [
      "By reading the source MAC address of incoming frames",
      "By reading the destination IP address of packets",
      "By pinging every computer every second",
      "By querying a public DNS server",
    ],
    correctIndex: 0,
    explanation:
      "A switch records the source MAC address and entry port of each arriving frame into its MAC address table, then forwards replies directly using the destination MAC.",
  },
  {
    id: "q06",
    phase: "Phase 2: Switching Operations",
    prompt:
      "What is the main reason office networks split staff laptops and guest Wi-Fi visitors into separate VLANs on the same switch?",
    options: [
      "To double the length of Cat6 cables",
      "To isolate traffic for safety and contain broadcasts",
      "To replace the need for IP addresses",
      "To turn off password protection on Wi-Fi",
    ],
    correctIndex: 1,
    explanation:
      "VLANs act like separate virtual switches inside one physical box, keeping guest broadcasts and traffic isolated from internal staff devices.",
  },
  {
    id: "q07",
    phase: "Phase 2: Switching Operations",
    prompt:
      "Which standard stamps a 4-byte VLAN tag onto frames so dozens of VLANs can travel over one shared uplink cable between two switches?",
    options: ["IEEE 802.1Q", "WPA2-AES", "PPPoE", "NTP"],
    correctIndex: 0,
    explanation:
      "802.1Q trunking inserts a small VLAN ID tag so the receiving switch knows exactly which VLAN each frame belongs to.",
  },
  {
    id: "q08",
    phase: "Phase 2: Switching Operations",
    prompt:
      "Two switches connect with backup cables using STP at default priority 32768. Switch A has a lower MAC address than Switch B. Which switch becomes the Root Bridge?",
    options: [
      "Switch B because its MAC address is higher",
      "Switch A because lower Bridge ID wins",
      "Whichever switch was powered on last",
      "Neither switch unless LACP is turned off",
    ],
    correctIndex: 1,
    explanation:
      "STP elects the lowest Bridge ID: lowest Priority first (default 32768), with the lowest MAC address breaking any tie.",
  },

  // Phase 3: Routing Operations (4)
  {
    id: "q09",
    phase: "Phase 3: Routing Operations",
    prompt:
      "A router knows 10.20.0.0/24 via a Static route (AD 1) and 10.20.0.128/25 via OSPF (AD 110). Which route does it choose for destination 10.20.0.135?",
    options: [
      "The Static /24 because AD 1 is smaller",
      "The OSPF /25 because it is the most specific prefix match",
      "It drops the packet because the routes conflict",
      "It forwards out every interface at once",
    ],
    correctIndex: 1,
    explanation:
      "Longest Prefix Match always beats Administrative Distance. AD only breaks ties between two routes with the exact same prefix length.",
  },
  {
    id: "q10",
    phase: "Phase 3: Routing Operations",
    prompt:
      "Which IPv4 route acts as the catch-all gateway of last resort pointing unknown internet traffic toward your ISP?",
    options: ["127.0.0.1/8", "255.255.255.255/32", "0.0.0.0/0", "169.254.0.0/16"],
    correctIndex: 2,
    explanation:
      "0.0.0.0/0 matches every IPv4 destination that does not have a more specific route in the routing table.",
  },
  {
    id: "q11",
    phase: "Phase 3: Routing Operations",
    prompt:
      "When splitting a large OSPF network into Areas 0, 10, and 20, which design rule must you follow?",
    options: [
      "Every non-backbone area must connect to Area 0",
      "Area 10 must never touch Area 0",
      "OSPF only allows hop counts up to 15",
      "All routers must share identical Router IDs",
    ],
    correctIndex: 0,
    explanation:
      "Area 0 is the central backbone in OSPF. Non-backbone areas exchange inter-area routing updates through routers connected to Area 0.",
  },
  {
    id: "q12",
    phase: "Phase 3: Routing Operations",
    prompt:
      "What is the golden rule when allocating subnets with VLSM so blocks fit cleanly without overlapping?",
    options: [
      "Assign the smallest /30 links first",
      "Sort requirements from largest host count to smallest",
      "Give every department a /24 regardless of size",
      "Pick random starting IP numbers",
    ],
    correctIndex: 1,
    explanation:
      "Sorting largest-to-smallest keeps every subnet cleanly aligned on binary boundaries and prevents gaps or overlapping IP ranges.",
  },

  // Phase 4: Network Services, ACLs & Monitoring (4)
  {
    id: "q13",
    phase: "Phase 4: Network Services, ACLs & Monitoring",
    prompt:
      "A central DHCP server lives in VLAN 100 while client laptops sit in VLAN 10. Which router command lets those DHCP broadcasts reach the server?",
    options: [
      "ip helper-address 10.0.100.10",
      "switchport port-security maximum 1",
      "spanning-tree mode rapid-pvst",
      "service password-encryption",
    ],
    correctIndex: 0,
    explanation:
      "Routers block broadcast traffic between VLANs. Configuring ip helper-address forwards DHCP broadcasts as unicast packets straight to the server.",
  },
  {
    id: "q14",
    phase: "Phase 4: Network Services, ACLs & Monitoring",
    prompt:
      "How does PAT (NAT Overload) allow 200 office computers to browse the internet simultaneously using only one public IPv4 address?",
    options: [
      "By giving every computer a different MAC address on the web server",
      "By tracking each conversation with a unique Layer 4 port number",
      "By turning off DNS lookups inside the office",
      "By assigning each laptop a permanent public IP every hour",
    ],
    correctIndex: 1,
    explanation:
      "PAT stores each private IP and source port paired with a unique public port number in the NAT table so incoming replies go straight back to the right laptop.",
  },
  {
    id: "q15",
    phase: "Phase 4: Network Services, ACLs & Monitoring",
    prompt:
      "Where is the best place to apply an Extended ACL that blocks Guest Wi-Fi users from reaching a specific database server port?",
    options: [
      "As close to the source as possible so blocked traffic drops early",
      "Only on the public internet web server",
      "After the implicit deny line at the bottom of the ACL",
      "Only on unused shutdown switch ports",
    ],
    correctIndex: 0,
    explanation:
      "Extended ACLs filter by IP, protocol, and port, so placing them close to the source prevents unwanted traffic from wasting bandwidth across the network.",
  },
  {
    id: "q16",
    phase: "Phase 4: Network Services, ACLs & Monitoring",
    prompt:
      "Why do security engineers treat NTP (clock sync) as an essential network requirement rather than a nice-to-have?",
    options: [
      "Without matching clocks, Syslog timelines mismatch and TLS/Kerberos checks fail",
      "NTP automatically doubles fiber optic speed",
      "NTP replaces the need for subnet masks",
      "NTP assigns IP addresses to new phones",
    ],
    correctIndex: 0,
    explanation:
      "Accurate timestamps let engineers correlate logs across firewalls, switches, and servers during an incident and keep time-sensitive authentication working.",
  },

  // Phase 5: Network Security Essentials (4)
  {
    id: "q17",
    phase: "Phase 5: Network Security Essentials",
    prompt:
      "An outdated router running old software with a known bug is best described as which security term?",
    options: ["Vulnerability", "Firewall", "SIEM", "Baseline"],
    correctIndex: 0,
    explanation:
      "A vulnerability is a weakness (like unpatched software or a default password). A threat is something that could exploit it, and risk is the likelihood of harm.",
  },
  {
    id: "q18",
    phase: "Phase 5: Network Security Essentials",
    prompt:
      "How does an IPS differ from a passive IDS?",
    options: [
      "IPS sits inline and can actively drop malicious traffic in real time",
      "IPS only sends monthly email summaries",
      "IDS blocks traffic faster than a firewall",
      "IDS replaces Ethernet switches entirely",
    ],
    correctIndex: 0,
    explanation:
      "An IDS watches a mirrored copy of traffic and only raises alerts. An IPS sits directly inline so it can block harmful packets before they reach servers.",
  },
  {
    id: "q19",
    phase: "Phase 5: Network Security Essentials",
    prompt:
      "Why should administrators disable Telnet (TCP 23) and require SSHv2 (TCP 22) on every router and switch?",
    options: [
      "Telnet sends usernames and passwords in readable plain text",
      "SSH uses no IP addresses",
      "Telnet blocks ICMP ping checks",
      "SSH removes the need for privileged mode",
    ],
    correctIndex: 0,
    explanation:
      "Anyone capturing packets can read Telnet credentials easily. SSH encrypts the entire remote management session from end to end.",
  },
  {
    id: "q20",
    phase: "Phase 5: Network Security Essentials",
    prompt:
      "Which AAA protocol encrypts the entire packet over TCP 49 and allows checking individual CLI commands run by network engineers?",
    options: ["RADIUS", "TACACS+", "DHCP", "SNMPv1"],
    correctIndex: 1,
    explanation:
      "TACACS+ separates Authentication, Authorization, and Accounting with full-packet encryption and per-command control—ideal for router/switch admin access.",
  },

  // Phase 6: Automation, SDN & Troubleshooting (3)
  {
    id: "q21",
    phase: "Phase 6: Automation, SDN & Troubleshooting",
    prompt:
      "Inside a network switch, what is the job of the Data Plane compared with the Control Plane?",
    options: [
      "Data Plane forwards packets quickly; Control Plane calculates routes and rules",
      "Data Plane writes Syslog reports; Control Plane powers wall outlets",
      "Data Plane handles SSH logins only; Control Plane sends Ethernet voltage",
      "Both planes only exist inside cloud Wi-Fi routers",
    ],
    correctIndex: 0,
    explanation:
      "The Control Plane builds routing and switching tables, while the Data Plane uses those tables to move frames and packets at wire speed.",
  },
  {
    id: "q22",
    phase: "Phase 6: Automation, SDN & Troubleshooting",
    prompt:
      "Before pushing a new Python Netmiko configuration script to 50 office switches, what is the safest engineering step?",
    options: [
      "Run it across all 50 switches immediately during peak hours",
      "Store SSH passwords directly in a public repository",
      "Test in read-only mode or against one isolated lab device first",
      "Disable SSH verification on every switch",
    ],
    correctIndex: 2,
    explanation:
      "Automation amplifies mistakes just as fast as fixes. Always test on a lab device and use environment variables or secrets managers for credentials.",
  },
  {
    id: "q23",
    phase: "Phase 6: Automation, SDN & Troubleshooting",
    prompt:
      "A staff computer can successfully ping 8.8.8.8, yet opening any website by name fails in the browser. What should you inspect first?",
    options: [
      "Ethernet cable length",
      "DNS lookup settings",
      "STP Root Bridge priority",
      "Port Security sticky MAC limit",
    ],
    correctIndex: 1,
    explanation:
      "Pinging 8.8.8.8 proves physical link, VLAN, gateway, and routing work. Failing only on domain names points directly to DNS.",
  },

  // Phase 7: MikroTik & ISP Networking (4)
  {
    id: "q24",
    phase: "Phase 7: MikroTik & ISP Networking",
    prompt:
      "You forgot the IP address of a MikroTik router sitting on your desk. Which tool lets you connect directly by Layer 2 MAC address on the same LAN?",
    options: ["Winbox Neighbor Discovery", "DNS resolver", "BGP peering", "Static NAT"],
    correctIndex: 0,
    explanation:
      "Winbox can discover and log into RouterOS devices via MAC address, making setup and recovery fast even before IP settings are working.",
  },
  {
    id: "q25",
    phase: "Phase 7: MikroTik & ISP Networking",
    prompt:
      "In MikroTik RouterOS, which NAT action automatically adapts when an ISP changes your dynamic public WAN IP address?",
    options: ["action=masquerade", "action=drop", "action=passthrough", "action=redirect"],
    correctIndex: 0,
    explanation:
      "Src-NAT masquerade dynamically picks up the current IP on the outbound WAN interface and clears stale entries if that IP changes.",
  },
  {
    id: "q26",
    phase: "Phase 7: MikroTik & ISP Networking",
    prompt:
      "In `/queue simple add target=192.168.50.0/24 max-limit=10M/20M`, what speed limits are configured?",
    options: [
      "10 Mbps download and 20 Mbps upload",
      "10 Mbps upload and 20 Mbps download",
      "30 Mbps total reserved for DNS only",
      "Unlimited speed for 10 devices",
    ],
    correctIndex: 1,
    explanation:
      "RouterOS Simple Queues always list upload limit first and download limit second for the target subnet.",
  },
  {
    id: "q27",
    phase: "Phase 7: MikroTik & ISP Networking",
    prompt:
      "Which 2.4 GHz Wi-Fi channels should you use indoors so neighboring access points never overlap and cause retry storms?",
    options: [
      "Channels 2, 5, and 8",
      "Channels 1, 6, and 11",
      "Channels 3, 7, and 10",
      "Channels 4, 8, and 12",
    ],
    correctIndex: 1,
    explanation:
      "At 20 MHz channel width on 2.4 GHz, only channels 1, 6, and 11 are completely non-overlapping.",
  },

  // Phase 8: Hybrid Capstone & Cloud Networking (3)
  {
    id: "q28",
    phase: "Phase 8: Hybrid Capstone & Cloud Networking",
    prompt:
      "Why can a Cisco Layer 3 core switch exchange routes smoothly with a MikroTik edge router across a /30 transit link?",
    options: [
      "Both vendors implement open standards like IPv4, 802.1Q, and OSPF",
      "Cisco switches secretly run Windows internally",
      "OSPF only works if both boxes have the same brand logo",
      "MikroTik converts every IP packet to Telnet first",
    ],
    correctIndex: 0,
    explanation:
      "Open RFC standards keep multi-vendor networks interoperable as long as subnet masks, VLAN tags, OSPF Area IDs, timers, and MTU match.",
  },
  {
    id: "q29",
    phase: "Phase 8: Hybrid Capstone & Cloud Networking",
    prompt:
      "In AWS VPC or Azure VNet design, what specifically turns a subnet into a Public Subnet?",
    options: [
      "Giving the subnet the word public in its description",
      "Its Route Table directs 0.0.0.0/0 to an Internet Gateway (IGW)",
      "Using a /30 mask instead of /24",
      "Opening TCP port 23 to the entire world",
    ],
    correctIndex: 1,
    explanation:
      "A subnet is public when its associated Route Table sends default internet traffic (0.0.0.0/0) straight to an Internet Gateway.",
  },
  {
    id: "q30",
    phase: "Phase 8: Hybrid Capstone & Cloud Networking",
    prompt:
      "Private cloud database servers need outbound software updates without allowing strangers on the internet to initiate inbound connections. Which gateway provides that safely?",
    options: [
      "NAT Gateway (placed inside a public subnet)",
      "Plain-text FTP relay",
      "Unencrypted Telnet proxy",
      "Default VLAN 1 bridge",
    ],
    correctIndex: 0,
    explanation:
      "A NAT Gateway lets private-subnet instances reach out for patches while dropping unsolicited inbound connections from the public internet.",
  },
];

export function getPublicExamQuestions(): PublicExamQuestion[] {
  return FINAL_EXAM_BANK.map(({ id, phase, prompt, options }) => ({
    id,
    phase,
    prompt,
    options,
  }));
}
