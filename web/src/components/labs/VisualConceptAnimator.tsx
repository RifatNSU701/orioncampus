"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  ANIMATION_META,
  CYBER_ANIMATION_KEYS,
  ISAD_ANIMATION_KEYS,
  isPhysicsPhase1AnimationKey,
  isPhysicsPhase2AnimationKey,
  type AnimationKey,
  type PhysicsAnimationKey,
} from "@/lib/animation-map";
import { PhysicsVisualizersPhase1 } from "@/components/PhysicsVisualizersPhase1";
import { PhysicsVisualizersPhase2 } from "@/components/PhysicsVisualizersPhase2";
import {
  CYBER_STEPS_BY_KEY,
  renderCyberScene,
} from "@/components/labs/cyber-animation-scenes";
import {
  ISAD_STEPS_BY_KEY,
  renderIsadScene,
} from "@/components/labs/isad-animation-scenes";

interface VisualConceptAnimatorProps {
  animationKey: AnimationKey;
}

interface AnimationStep {
  headline: string;
  explanation: string;
  delta: string;
  tone?: "cobalt" | "verified" | "amber";
}

const SPEED_OPTIONS: Array<{ label: string; value: number }> = [
  { label: "0.5x", value: 0.5 },
  { label: "1x", value: 1 },
  { label: "1.5x", value: 1.5 },
];

type StepBasedAnimationKey = Exclude<AnimationKey, PhysicsAnimationKey>;

const STEPS_BY_KEY: Record<StepBasedAnimationKey, AnimationStep[]> = {
  ...CYBER_STEPS_BY_KEY,
  ...ISAD_STEPS_BY_KEY,
  packet_flow: [
    {
      headline: "Browser creates the web request",
      explanation:
        "You type a website address on your laptop. The Application layer builds a plain HTTP GET message asking for the page, before any network addresses are added.",
      delta: "PDU: [Data]  |  GET /course HTTP/1.1",
      tone: "cobalt",
    },
    {
      headline: "TCP wraps data with port numbers",
      explanation:
        "The Transport layer splits the message into reliable segments and attaches source and destination port numbers so the server knows this belongs to its web service.",
      delta: "Stacked: [TCP 51422 -> 443] [Data]",
      tone: "cobalt",
    },
    {
      headline: "IP adds logical addresses and enters the Switch",
      explanation:
        "The Network layer adds your laptop IP and the remote server IP. The Data Link layer adds local MAC addresses so the switch can forward the frame toward the router.",
      delta: "Stacked: [MAC] [IP .10 -> 93.184.216.34] [TCP] [Data]",
      tone: "cobalt",
    },
    {
      headline: "Router swaps only the outer MAC header",
      explanation:
        "At Layer 3, the router strips the old local MAC header, reads the destination IP, checks its routing table, and attaches a new MAC frame for the next hop across the internet.",
      delta: "IP unchanged  |  MAC rewritten: Router -> Web Server",
      tone: "cobalt",
    },
    {
      headline: "Web server verifies and strips each wrapper",
      explanation:
        "When raw bits arrive at the server network card, the server checks the MAC address, confirms the IP matches itself, and removes headers in reverse order.",
      delta: "Unwrapped: [MAC] removed -> [IP] removed -> [TCP] checked",
      tone: "verified",
    },
    {
      headline: "Clean request delivered to the web app",
      explanation:
        "All transport wrappers are gone and the web application reads the exact HTTP GET message. It can now prepare the web page to travel back home.",
      delta: "Delivered: [Data] GET /course ready for reply",
      tone: "verified",
    },
  ],
  arp_resolution: [
    {
      headline: "Laptop knows the IP, not the hardware MAC",
      explanation:
        "Your laptop wants to send a packet to its default gateway 192.168.1.1. Before it can build an Ethernet frame, it checks its local ARP cache and finds the table empty.",
      delta: "ARP Cache: empty  |  Need MAC for 192.168.1.1",
      tone: "amber",
    },
    {
      headline: "ARP Request broadcasts across the whole room",
      explanation:
        "Your laptop shouts a Layer 2 broadcast (FF:FF:FF:FF:FF:FF) asking every device on the same LAN: Who owns 192.168.1.1? All three local hosts hear the question.",
      delta: "Broadcast: Who has 192.168.1.1? Tell 192.168.1.10",
      tone: "cobalt",
    },
    {
      headline: "Other hosts ignore the request silently",
      explanation:
        "The office printer and coworker PC compare 192.168.1.1 against their own IP addresses. Because they do not match, they simply drop the question and stay quiet.",
      delta: "Host .20 & Printer .50: No match -> Ignored",
      tone: "cobalt",
    },
    {
      headline: "Default gateway sends a focused unicast reply",
      explanation:
        "Only the real owner—router 192.168.1.1—answers straight back to the laptop with its 48-bit MAC address. Nobody else receives this private reply.",
      delta: "Unicast Reply: 192.168.1.1 is at D4:CA:6D:11:22:01",
      tone: "verified",
    },
    {
      headline: "ARP cache saves the entry for fast forwarding",
      explanation:
        "Your laptop writes the IP-to-MAC match into memory for a short timer. Future packets to the gateway leave immediately without repeating the broadcast.",
      delta: "ARP Cache Updated: 192.168.1.1 -> D4:CA:6D:11:22:01",
      tone: "verified",
    },
  ],
  vlan_trunking: [
    {
      headline: "Switches start with two VLANs and a loop guard",
      explanation:
        "Both switches carry VLAN 10 (Sales) and VLAN 20 (HR). Two cables link the switches for safety, so STP holds the bottom backup link in Blocking state to stop endless loops.",
      delta: "Trunk Port: Forwarding  |  Backup Link: STP Blocking",
      tone: "amber",
    },
    {
      headline: "Sales PC sends a frame tagged for VLAN 10",
      explanation:
        "Switch A receives traffic from Sales PC on an access port in VLAN 10. Before sending it across the shared 802.1Q trunk cable, Switch A attaches a tiny 4-byte VLAN 10 tag.",
      delta: "802.1Q Tag Added: [VLAN 10 | Sales Frame]",
      tone: "cobalt",
    },
    {
      headline: "HR PC shares the same trunk cable safely",
      explanation:
        "At the same time, HR PC traffic enters the trunk stamped with a VLAN 20 tag. Both departments share one physical wire without ever mixing or overhearing each other.",
      delta: "802.1Q Tag Added: [VLAN 20 | HR Frame]",
      tone: "cobalt",
    },
    {
      headline: "Switch B strips tags and separates delivery",
      explanation:
        "Switch B reads each 4-byte tag, removes it, and drops Sales traffic strictly out VLAN 10 ports and HR traffic strictly out VLAN 20 ports. Broadcasts stay isolated.",
      delta: "VLAN 10 -> Sales Desk  |  VLAN 20 -> HR Desk",
      tone: "verified",
    },
    {
      headline: "Backup link remains ready for instant recovery",
      explanation:
        "While the primary trunk stays healthy, STP keeps the alternate cable blocked so frames never loop in circles. If the top cable fails, STP promotes the backup link in seconds.",
      delta: "Loop Prevention Active  |  Redundant path standing by",
      tone: "verified",
    },
  ],
  routing_ospf: [
    {
      headline: "OSPF builds a map of link costs",
      explanation:
        "All four routers (R1, R2, R3, R4) exchange hello messages and link-state maps inside Area 0. Fast fiber links receive a lower OSPF cost (10) than slower backup links (50).",
      delta: "Path R1->R2->R4 cost = 20  |  Path R1->R3->R4 cost = 100",
      tone: "cobalt",
    },
    {
      headline: "Traffic picks the lowest-cost highway",
      explanation:
        "Because 20 is far lower than 100, R1 installs the upper route through R2 as its best path to R4 and forwards packets smoothly along the fast fiber links.",
      delta: "Active Route: R1 -> R2 -> R4 (Total Cost: 20)",
      tone: "verified",
    },
    {
      headline: "Primary fiber link drops unexpectedly",
      explanation:
        "A construction cut interrupts the link between R1 and R2. Both routers detect missing hello packets, mark the link DOWN, and flood a fresh update to their neighbors.",
      delta: "Alert: Link R1 <-> R2 is DOWN (Amber)",
      tone: "amber",
    },
    {
      headline: "OSPF recalculates shortest surviving path",
      explanation:
        "Running Shortest Path First again on the updated map, R1 discovers that the lower route through R3 is now the cleanest path to reach R4—with zero manual typing.",
      delta: "New Best Route: R1 -> R3 -> R4 (Total Cost: 100)",
      tone: "cobalt",
    },
    {
      headline: "Packets resume flowing over the backup path",
      explanation:
        "Traffic shifts automatically across R1, R3, and R4 while engineers repair the damaged upper cable. Redundancy and dynamic routing keep the campus online.",
      delta: "Failover Complete: 0% manual static-route edits",
      tone: "verified",
    },
  ],
  dhcp_nat: [
    {
      headline: "DORA Step 1 — Discover",
      explanation:
        "A newly connected laptop has no IP address yet, so it sends a DHCP Discover broadcast asking every device on the LAN if a DHCP server is available.",
      delta: "Client 0.0.0.0 -> Broadcast: DHCP DISCOVER",
      tone: "cobalt",
    },
    {
      headline: "DORA Step 2 — Offer",
      explanation:
        "The DHCP server checks its pool and replies with an Offer proposing IP address 192.168.1.25 along with subnet mask, gateway, and DNS settings.",
      delta: "Server -> Client: OFFER 192.168.1.25/24",
      tone: "cobalt",
    },
    {
      headline: "DORA Step 3 — Request",
      explanation:
        "The laptop politely broadcasts a Request accepting 192.168.1.25 so any other DHCP servers on the network know they can keep their offered addresses free.",
      delta: "Client -> Server: REQUEST 192.168.1.25",
      tone: "cobalt",
    },
    {
      headline: "DORA Step 4 — Acknowledge",
      explanation:
        "The server saves the lease and sends an Acknowledge confirmation. The laptop activates 192.168.1.25 and is ready to reach the internet.",
      delta: "Lease Active: 192.168.1.25 bound (8 hours)",
      tone: "verified",
    },
    {
      headline: "PAT translates private IP to public IP",
      explanation:
        "When the laptop visits a website, the edge router rewrites private source 192.168.1.25:51420 to public IP 203.0.113.5:51420 and logs the pairing in its live NAT table.",
      delta: "NAT Entry: 192.168.1.25:51420 <-> 203.0.113.5:51420",
      tone: "cobalt",
    },
    {
      headline: "Reply returns to the exact private laptop",
      explanation:
        "The website replies to 203.0.113.5:51420. Checking its NAT table by port number, the router swaps the destination back to 192.168.1.25:51420 and delivers the page cleanly.",
      delta: "Translated Back: -> 192.168.1.25:51420 (Delivered)",
      tone: "verified",
    },
  ],
  acl_firewall: [
    {
      headline: "Packet hits Rule 10 from the top down",
      explanation:
        "Access Control Lists check rules strictly in order from top to bottom and stop at the very first matching line. First up, a visitor sends secure HTTPS traffic on TCP port 443.",
      delta: "Incoming Packet: TCP :443 (HTTPS)",
      tone: "cobalt",
    },
    {
      headline: "Rule 10 matches HTTPS and permits it",
      explanation:
        "Rule 10 explicitly says permit tcp any eq 443. The packet receives a green PERMIT badge and passes smoothly through the shield toward the web server.",
      delta: "Rule 10 Match -> PERMIT (TCP 443 passed)",
      tone: "verified",
    },
    {
      headline: "Rule 20 checks and permits encrypted SSH",
      explanation:
        "Next, an admin connects using encrypted SSH on TCP port 22. It skips Rule 10, matches Rule 20 (permit tcp any eq 22), and passes safely inside.",
      delta: "Rule 20 Match -> PERMIT (TCP 22 passed)",
      tone: "verified",
    },
    {
      headline: "Rule 30 catches plain-text Telnet",
      explanation:
        "Now an unsafe Telnet request on TCP port 23 arrives. It misses Rules 10 and 20, matches Rule 30 (deny tcp any eq 23), and stops dead at the shield.",
      delta: "Rule 30 Match -> DENY (TCP 23 blocked)",
      tone: "amber",
    },
    {
      headline: "Implicit deny catches anything unlisted",
      explanation:
        "Any unknown traffic that fails to match Rules 10, 20, or 30 falls through to the invisible deny-all rule at the very bottom, keeping unexpected ports shut.",
      delta: "Implicit Rule 99 -> DENY ip any any",
      tone: "amber",
    },
  ],
  automation_sdn: [
    {
      headline: "Controller holds one verified configuration",
      explanation:
        "Instead of logging into four devices one by one by hand, the SDN / Python Netmiko controller prepares a single tested VLAN and SSH policy change while all four devices show Pending.",
      delta: "Controller Ready  |  4 devices Pending sync",
      tone: "cobalt",
    },
    {
      headline: "Parallel SSH / API push launches simultaneously",
      explanation:
        "With one click or script run, the controller sends the identical config payload in parallel across encrypted SSH/API channels to SW-Floor1, SW-Floor2, R-Branch1, and R-Branch2.",
      delta: "Sending verified payload -> 4 endpoints in parallel",
      tone: "cobalt",
    },
    {
      headline: "Each device validates and confirms the update",
      explanation:
        "All four switches and routers verify syntax cleanly, apply the exact same change with zero copy-paste typos, and report success back to the central controller.",
      delta: "Checks Passed: 4 / 4 devices acknowledged",
      tone: "verified",
    },
    {
      headline: "Entire fleet synced in seconds",
      explanation:
        "Every device flips to green Synced status and logs an audit timestamp. What used to take forty tedious minutes of manual CLI typing finishes reliably in seconds.",
      delta: "Fleet Status: 4 / 4 Synced  |  0 configuration drift",
      tone: "verified",
    },
  ],
  mikrotik_cloud: [
    {
      headline: "Subscriber connects through MikroTik Edge",
      explanation:
        "A customer or branch office dials into the MikroTik router over PPPoE. The router authenticates the account, assigns an internal IP, and passes traffic into its queue meter.",
      delta: "PPPoE Active  |  Queue Limit: 20M Up / 50M Down",
      tone: "cobalt",
    },
    {
      headline: "Multi-WAN edge checks primary ISP health",
      explanation:
        "MikroTik applies Src-NAT masquerade and monitors both ISP uplinks. Healthy traffic exits over ISP-1 (distance 1), with ISP-2 (distance 2) standing ready for instant failover.",
      delta: "Edge NAT: Active  |  ISP-1 UP (ISP-2 Standby)",
      tone: "verified",
    },
    {
      headline: "Traffic crosses the Cloud Internet Gateway",
      explanation:
        "Packets travel safely over the internet (or encrypted Site-to-Site VPN) into your AWS VPC / Azure VNet (10.50.0.0/16) through its Internet Gateway (IGW).",
      delta: "Route: 0.0.0.0/0 -> Internet Gateway (IGW)",
      tone: "cobalt",
    },
    {
      headline: "Public subnet routes outbound via NAT Gateway",
      explanation:
        "Public web servers sit in 10.50.1.0/24 facing the IGW. When the private app server needs software updates, it routes outbound quietly through the NAT Gateway inside the public subnet.",
      delta: "Public: 10.50.1.0/24  |  NAT GW shielding private tier",
      tone: "cobalt",
    },
    {
      headline: "Private app server stays shielded from outsiders",
      explanation:
        "Security Groups / NSGs allow only trusted HTTPS requests to reach the public tier and app ports inside 10.50.10.0/24—keeping private databases unreachable from the open internet.",
      delta: "Private Subnet 10.50.10.0/24 Protected  |  End-to-End OK",
      tone: "verified",
    },
  ],
};

const NODE_STYLE = {
  fill: "#FFFFFF",
  stroke: "#CBD5E1",
  activeStroke: "#1B3B8C",
  verifiedStroke: "#15803D",
  amberStroke: "#B45309",
};

function SvgNode({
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
      ? NODE_STYLE.activeStroke
      : state === "verified"
        ? NODE_STYLE.verifiedStroke
        : state === "amber"
          ? NODE_STYLE.amberStroke
          : NODE_STYLE.stroke;
  const fill =
    state === "active"
      ? "#EFF4FC"
      : state === "verified"
        ? "#F0FDF4"
        : state === "amber"
          ? "#FFFBEB"
          : NODE_STYLE.fill;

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
        fontSize={13}
        fontWeight={600}
        fill="#0F172A"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {title}
      </text>
      <text
        x={x + w / 2}
        y={y + h / 2 + 14}
        textAnchor="middle"
        fontSize={10.5}
        fill="#475569"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {subtitle}
      </text>
    </g>
  );
}

function renderPacketFlow(step: number) {
  const packetX = [95, 95, 290, 495, 695, 695][step] ?? 95;
  const packetY = [108, 108, 108, 108, 108, 108][step] ?? 108;
  const badges = [
    ["Data"],
    ["TCP", "Data"],
    ["MAC", "IP", "TCP", "Data"],
    ["MAC*", "IP", "TCP", "Data"],
    ["IP", "TCP", "Data"],
    ["Data"],
  ][step] ?? ["Data"];

  return (
    <g>
      {/* Wires */}
      <line
        x1={160}
        y1={145}
        x2={230}
        y2={145}
        stroke={step >= 2 ? "#1B3B8C" : "#CBD5E1"}
        strokeWidth={step === 2 ? 3.5 : 2}
        className="transition-all duration-700 ease-in-out"
      />
      <line
        x1={355}
        y1={145}
        x2={430}
        y2={145}
        stroke={step >= 3 ? "#1B3B8C" : "#CBD5E1"}
        strokeWidth={step === 3 ? 3.5 : 2}
        className="transition-all duration-700 ease-in-out"
      />
      <line
        x1={560}
        y1={145}
        x2={630}
        y2={145}
        stroke={step >= 4 ? "#15803D" : "#CBD5E1"}
        strokeWidth={step === 4 ? 3.5 : 2}
        className="transition-all duration-700 ease-in-out"
      />

      <SvgNode
        x={30}
        y={112}
        w={130}
        h={66}
        title="Laptop"
        subtitle="192.168.1.10"
        state={step <= 1 ? "active" : "idle"}
      />
      <SvgNode
        x={230}
        y={112}
        w={125}
        h={66}
        title="Switch (L2)"
        subtitle="MAC Table"
        state={step === 2 ? "active" : "idle"}
      />
      <SvgNode
        x={430}
        y={112}
        w={130}
        h={66}
        title="Router (L3)"
        subtitle="Rewrites MAC"
        state={step === 3 ? "active" : "idle"}
      />
      <SvgNode
        x={630}
        y={112}
        w={140}
        h={66}
        title="Web Server"
        subtitle="93.184.216.34"
        state={step >= 4 ? "verified" : "idle"}
      />

      {/* Moving packet token */}
      <g
        style={{
          transform: `translate(${packetX - 18}px, ${packetY - 40}px)`,
          transition: "transform 700ms ease-in-out",
        }}
      >
        <rect
          x={0}
          y={0}
          width={36}
          height={22}
          rx={6}
          fill={step >= 4 ? "#15803D" : "#1B3B8C"}
        />
        <text
          x={18}
          y={15}
          textAnchor="middle"
          fontSize={10}
          fontWeight={700}
          fill="#FFFFFF"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          PKT
        </text>
      </g>

      {/* Header encapsulation stack bar */}
      <g>
        <rect
          x={110}
          y={220}
          width={580}
          height={64}
          rx={10}
          fill="#FAF9F6"
          stroke="#E2E8F0"
          strokeWidth={1.2}
        />
        <text
          x={132}
          y={242}
          fontSize={10.5}
          fontWeight={700}
          fill="#475569"
          fontFamily="Inter, system-ui, sans-serif"
        >
          ACTIVE PACKET HEADERS
        </text>
        {badges.map((badge, idx) => {
          const isMac = badge.startsWith("MAC");
          const isIp = badge === "IP";
          const fill = isMac ? "#EFF4FC" : isIp ? "#1B3B8C" : "#FFFFFF";
          const textFill = isIp ? "#FFFFFF" : "#0F172A";
          const bx = 132 + idx * 112;
          return (
            <g key={badge} className="transition-all duration-700 ease-in-out">
              <rect
                x={bx}
                y={251}
                width={98}
                height={24}
                rx={5}
                fill={fill}
                stroke={isIp ? "#1B3B8C" : "#CBD5E1"}
              />
              <text
                x={bx + 49}
                y={267}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill={textFill}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
              >
                {badge}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}

function renderArp(step: number) {
  const showWave = step === 1;
  const showReply = step === 3;
  const cacheFilled = step >= 4;

  return (
    <g>
      {/* Links from Laptop to Switch/LAN */}
      <line x1={170} y1={140} x2={290} y2={140} stroke={showWave || showReply ? "#1B3B8C" : "#CBD5E1"} strokeWidth={2.5} />
      <line x1={290} y1={140} x2={440} y2={62} stroke={showWave || showReply ? "#1B3B8C" : "#CBD5E1"} strokeWidth={showReply ? 3.5 : 2} />
      <line x1={290} y1={140} x2={440} y2={140} stroke={showWave ? "#1B3B8C" : "#CBD5E1"} strokeWidth={showWave ? 2.5 : 1.5} strokeDasharray={step === 2 ? "4 4" : undefined} />
      <line x1={290} y1={140} x2={440} y2={218} stroke={showWave ? "#1B3B8C" : "#CBD5E1"} strokeWidth={showWave ? 2.5 : 1.5} strokeDasharray={step === 2 ? "4 4" : undefined} />

      <circle cx={290} cy={140} r={showWave ? 42 : 16} fill="#EFF4FC" stroke="#1B3B8C" strokeOpacity={showWave ? 0.55 : 0.25} strokeWidth={showWave ? 2 : 1} className="transition-all duration-700 ease-in-out" />
      <text x={290} y={144} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        LAN
      </text>

      <SvgNode x={40} y={108} w={130} h={64} title="Laptop" subtitle="192.168.1.10" state={step === 0 || step === 1 || cacheFilled ? "active" : "idle"} />
      <SvgNode x={440} y={32} w={145} h={60} title="Gateway Router" subtitle="192.168.1.1" state={showReply || cacheFilled ? "verified" : showWave ? "active" : "idle"} />
      <SvgNode x={440} y={110} w={145} h={60} title="Coworker PC" subtitle="192.168.1.20" state={step === 2 ? "amber" : showWave ? "active" : "idle"} />
      <SvgNode x={440} y={188} w={145} h={60} title="Office Printer" subtitle="192.168.1.50" state={step === 2 ? "amber" : showWave ? "active" : "idle"} />

      {/* Live packet labels */}
      {showWave && (
        <g>
          <rect x={165} y={62} width={205} height={24} rx={6} fill="#1B3B8C" />
          <text x={267} y={78} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
            Who has 192.168.1.1?
          </text>
        </g>
      )}
      {showReply && (
        <g>
          <rect x={198} y={40} width={215} height={24} rx={6} fill="#15803D" />
          <text x={305} y={56} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
            Reply: D4:CA:6D:11:22:01
          </text>
        </g>
      )}

      {/* Live ARP Cache Table */}
      <g>
        <rect x={612} y={78} width={166} height={134} rx={10} fill="#FAF9F6" stroke={cacheFilled ? "#15803D" : "#CBD5E1"} strokeWidth={cacheFilled ? 1.8 : 1.2} />
        <text x={695} y={100} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          LAPTOP ARP CACHE
        </text>
        <line x1={624} y1={110} x2={766} y2={110} stroke="#E2E8F0" />
        <text x={628} y={132} fontSize={10} fill="#64748B" fontFamily="JetBrains Mono, ui-monospace, monospace">
          IP Address   MAC
        </text>
        {cacheFilled ? (
          <>
            <rect x={622} y={142} width={146} height={38} rx={6} fill="#F0FDF4" stroke="#BBF7D0" />
            <text x={695} y={158} textAnchor="middle" fontSize={10} fontWeight={700} fill="#15803D" fontFamily="JetBrains Mono, ui-monospace, monospace">
              192.168.1.1
            </text>
            <text x={695} y={172} textAnchor="middle" fontSize={9.5} fill="#166534" fontFamily="JetBrains Mono, ui-monospace, monospace">
              D4:CA:6D:11:22:01
            </text>
          </>
        ) : (
          <text x={695} y={162} textAnchor="middle" fontSize={10.5} fill="#94A3B8" fontFamily="JetBrains Mono, ui-monospace, monospace">
            (empty — waiting)
          </text>
        )}
      </g>
    </g>
  );
}

function renderVlan(step: number) {
  const pkt10X = step === 0 ? 100 : step === 1 ? 395 : step >= 3 ? 695 : 310;
  const pkt20X = step <= 1 ? 100 : step === 2 ? 395 : step >= 3 ? 695 : 310;

  return (
    <g>
      {/* Active 802.1Q Trunk */}
      <line x1={295} y1={120} x2={505} y2={120} stroke="#1B3B8C" strokeWidth={4} />
      <rect x={342} y={96} width={116} height={20} rx={5} fill="#EFF4FC" stroke="#1B3B8C" />
      <text x={400} y={110} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        802.1Q TRUNK
      </text>

      {/* Redundant STP Blocked Link */}
      <line x1={295} y1={174} x2={505} y2={174} stroke="#B45309" strokeWidth={2.5} strokeDasharray="6 5" />
      <rect x={338} y={182} width={124} height={20} rx={5} fill="#FFFBEB" stroke="#FDE68A" />
      <text x={400} y={196} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#B45309" fontFamily="JetBrains Mono, ui-monospace, monospace">
        STP: BLOCKING
      </text>

      {/* Host links */}
      <line x1={135} y1={90} x2={195} y2={122} stroke="#1B3B8C" strokeWidth={1.8} />
      <line x1={135} y1={210} x2={195} y2={172} stroke="#475569" strokeWidth={1.8} />
      <line x1={605} y1={122} x2={665} y2={90} stroke="#1B3B8C" strokeWidth={1.8} />
      <line x1={605} y1={172} x2={665} y2={210} stroke="#475569" strokeWidth={1.8} />

      <SvgNode x={25} y={60} w={110} h={58} title="Sales PC" subtitle="VLAN 10" state={step === 1 ? "active" : "idle"} />
      <SvgNode x={25} y={182} w={110} h={58} title="HR PC" subtitle="VLAN 20" state={step === 2 ? "active" : "idle"} />
      <SvgNode x={195} y={102} w={100} h={90} title="Switch A" subtitle="Access/Trunk" state={step === 1 || step === 2 ? "active" : "idle"} />
      <SvgNode x={505} y={102} w={100} h={90} title="Switch B" subtitle="Trunk/Access" state={step >= 3 ? "verified" : "idle"} />
      <SvgNode x={665} y={60} w={110} h={58} title="Sales Desk" subtitle="VLAN 10" state={step >= 3 ? "verified" : "idle"} />
      <SvgNode x={665} y={182} w={110} h={58} title="HR Desk" subtitle="VLAN 20" state={step >= 3 ? "verified" : "idle"} />

      {/* Animated VLAN 10 Tag */}
      {step >= 1 && (
        <g style={{ transform: `translate(${pkt10X - 32}px, 108px)`, transition: "transform 700ms ease-in-out" }}>
          <rect x={0} y={0} width={64} height={22} rx={5} fill="#1B3B8C" />
          <text x={32} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
            VLAN 10
          </text>
        </g>
      )}

      {/* Animated VLAN 20 Tag */}
      {step >= 2 && (
        <g style={{ transform: `translate(${pkt20X - 32}px, 134px)`, transition: "transform 700ms ease-in-out" }}>
          <rect x={0} y={0} width={64} height={22} rx={5} fill="#334155" />
          <text x={32} y={14.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
            VLAN 20
          </text>
        </g>
      )}

      <text x={400} y={272} textAnchor="middle" fontSize={11} fill="#475569" fontFamily="Inter, system-ui, sans-serif">
        Both VLANs share one active 802.1Q trunk while STP prevents loops on the backup cable.
      </text>
    </g>
  );
}

function renderOspf(step: number) {
  const topDown = step >= 2;
  const usingBackup = step >= 3;
  const packetPos =
    step === 0
      ? { x: 110, y: 155 }
      : step === 1
        ? { x: 400, y: 74 }
        : step === 2
          ? { x: 245, y: 114 }
          : step === 3
            ? { x: 400, y: 234 }
            : { x: 690, y: 155 };

  return (
    <g>
      {/* Upper Fast Path */}
      <line
        x1={165}
        y1={138}
        x2={340}
        y2={74}
        stroke={topDown ? "#B45309" : step === 1 ? "#15803D" : "#1B3B8C"}
        strokeWidth={step === 1 ? 4 : 2.5}
        strokeDasharray={topDown ? "6 5" : undefined}
      />
      <line
        x1={460}
        y1={74}
        x2={635}
        y2={138}
        stroke={topDown ? "#CBD5E1" : step === 1 ? "#15803D" : "#1B3B8C"}
        strokeWidth={step === 1 ? 4 : 2.5}
      />

      {/* Lower Backup Path */}
      <line
        x1={165}
        y1={174}
        x2={340}
        y2={236}
        stroke={usingBackup ? "#15803D" : "#CBD5E1"}
        strokeWidth={usingBackup ? 4 : 2.2}
      />
      <line
        x1={460}
        y1={236}
        x2={635}
        y2={174}
        stroke={usingBackup ? "#15803D" : "#CBD5E1"}
        strokeWidth={usingBackup ? 4 : 2.2}
      />

      {/* Cost labels */}
      <rect x={210} y={76} width={76} height={20} rx={4} fill={topDown ? "#FFFBEB" : "#EFF4FC"} stroke={topDown ? "#FDE68A" : "#DBEAFE"} />
      <text x={248} y={90} textAnchor="middle" fontSize={10} fontWeight={700} fill={topDown ? "#B45309" : "#1B3B8C"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        {topDown ? "LINK DOWN" : "Cost: 10"}
      </text>

      <rect x={515} y={76} width={66} height={20} rx={4} fill="#EFF4FC" stroke="#DBEAFE" />
      <text x={548} y={90} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
        Cost: 10
      </text>

      <rect x={215} y={214} width={66} height={20} rx={4} fill={usingBackup ? "#F0FDF4" : "#FAF9F6"} stroke={usingBackup ? "#BBF7D0" : "#E2E8F0"} />
      <text x={248} y={228} textAnchor="middle" fontSize={10} fontWeight={700} fill={usingBackup ? "#15803D" : "#475569"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        Cost: 50
      </text>

      <rect x={515} y={214} width={66} height={20} rx={4} fill={usingBackup ? "#F0FDF4" : "#FAF9F6"} stroke={usingBackup ? "#BBF7D0" : "#E2E8F0"} />
      <text x={548} y={228} textAnchor="middle" fontSize={10} fontWeight={700} fill={usingBackup ? "#15803D" : "#475569"} fontFamily="JetBrains Mono, ui-monospace, monospace">
        Cost: 50
      </text>

      <SvgNode x={45} y={125} w={120} h={62} title="R1" subtitle="Area 0 Edge" state="active" />
      <SvgNode x={340} y={42} w={120} h={62} title="R2" subtitle="Fast Fiber" state={topDown ? "amber" : step === 1 ? "verified" : "idle"} />
      <SvgNode x={340} y={206} w={120} h={62} title="R3" subtitle="Backup Path" state={usingBackup ? "verified" : "idle"} />
      <SvgNode x={635} y={125} w={120} h={62} title="R4" subtitle="Destination" state={step === 4 || step === 1 ? "verified" : "idle"} />

      {/* Moving packet */}
      <g style={{ transform: `translate(${packetPos.x - 18}px, ${packetPos.y - 11}px)`, transition: "transform 700ms ease-in-out" }}>
        <rect x={0} y={0} width={36} height={22} rx={6} fill={step === 2 ? "#B45309" : usingBackup ? "#15803D" : "#1B3B8C"} />
        <text x={18} y={14.5} textAnchor="middle" fontSize={10} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          PKT
        </text>
      </g>
    </g>
  );
}

function renderDhcpNat(step: number) {
  const isNatPhase = step >= 4;
  const label = ["DISCOVER", "OFFER .25", "REQUEST", "ACK .25", "PAT :51420", "RETURN .25"][step] ?? "DHCP";
  const goingRight = step === 0 || step === 2 || step === 4;
  const tokenX = isNatPhase ? (step === 4 ? 500 : 120) : goingRight ? 345 : 120;

  return (
    <g>
      <line x1={170} y1={130} x2={340} y2={130} stroke="#1B3B8C" strokeWidth={2.5} />
      <line x1={470} y1={130} x2={615} y2={130} stroke={isNatPhase ? "#1B3B8C" : "#CBD5E1"} strokeWidth={isNatPhase ? 3 : 2} />

      <SvgNode
        x={40}
        y={98}
        w={130}
        h={64}
        title="Client Laptop"
        subtitle={step >= 3 ? "192.168.1.25" : "0.0.0.0"}
        state={step >= 3 ? "verified" : "active"}
      />
      <SvgNode
        x={340}
        y={98}
        w={130}
        h={64}
        title="DHCP / NAT"
        subtitle="203.0.113.5"
        state={isNatPhase ? "active" : step === 1 || step === 3 ? "verified" : "idle"}
      />
      <SvgNode
        x={615}
        y={98}
        w={145}
        h={64}
        title="Web Server"
        subtitle="Internet :443"
        state={isNatPhase ? "verified" : "idle"}
      />

      {/* Moving step badge */}
      <g style={{ transform: `translate(${tokenX}px, 60px)`, transition: "transform 700ms ease-in-out" }}>
        <rect x={0} y={0} width={104} height={24} rx={6} fill={step === 3 || step === 5 ? "#15803D" : "#1B3B8C"} />
        <text x={52} y={16} textAnchor="middle" fontSize={10} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          {label}
        </text>
      </g>

      {/* Live NAT / DHCP State Table */}
      <g>
        <rect x={140} y={196} width={520} height={84} rx={10} fill="#FAF9F6" stroke={isNatPhase ? "#1B3B8C" : "#E2E8F0"} strokeWidth={1.4} />
        <text x={164} y={220} fontSize={10.5} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          {isNatPhase ? "LIVE NAT / PAT TRANSLATION TABLE" : "DHCP DORA STATE"}
        </text>
        {isNatPhase ? (
          <>
            <rect x={164} y={232} width={472} height={32} rx={6} fill="#EFF4FC" stroke="#DBEAFE" />
            <text x={400} y={252} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#1B3B8C" fontFamily="JetBrains Mono, ui-monospace, monospace">
              Inside: 192.168.1.25:51420  &lt;--&gt;  Public: 203.0.113.5:51420
            </text>
          </>
        ) : (
          <g>
            {["Discover", "Offer", "Request", "Acknowledge"].map((stageName, i) => {
              const active = i <= step;
              const bx = 164 + i * 119;
              return (
                <g key={stageName}>
                  <rect x={bx} y={232} width={108} height={30} rx={6} fill={active ? "#EFF4FC" : "#FFFFFF"} stroke={active ? "#1B3B8C" : "#CBD5E1"} />
                  <text x={bx + 54} y={251} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={active ? "#1B3B8C" : "#64748B"} fontFamily="Inter, system-ui, sans-serif">
                    {stageName}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </g>
    </g>
  );
}

function renderAcl(step: number) {
  const activeRule = step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : step === 4 ? 3 : -1;
  const permit = step === 1 || step === 2;
  const packetText =
    step <= 1 ? "HTTPS :443" : step === 2 ? "SSH :22" : step === 3 ? "Telnet :23" : "Unknown :999";
  const packetX = permit ? 707 : step === 0 ? 92 : 228;

  const rules = [
    { text: "10  permit tcp any eq 443", status: "PERMIT", tone: "verified" },
    { text: "20  permit tcp any eq 22", status: "PERMIT", tone: "verified" },
    { text: "30  deny   tcp any eq 23", status: "DENY", tone: "amber" },
    { text: "99  implicit deny ip any", status: "DENY", tone: "amber" },
  ];

  return (
    <g>
      <line x1={155} y1={146} x2={260} y2={146} stroke="#CBD5E1" strokeWidth={2.5} />
      <line x1={545} y1={146} x2={645} y2={146} stroke={permit ? "#15803D" : "#CBD5E1"} strokeWidth={permit ? 3 : 2} />

      <SvgNode x={30} y={114} w={125} h={64} title="Visitor / Admin" subtitle={packetText} state="active" />
      <SvgNode x={645} y={114} w={125} h={64} title="Protected LAN" subtitle="Web & Core" state={permit ? "verified" : "idle"} />

      {/* Center ACL rule list card */}
      <g>
        <rect x={260} y={42} width={285} height={212} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.6} />
        <text x={402} y={66} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
          ACL / FIREWALL RULE LIST (TOP-DOWN)
        </text>
        {rules.map((r, i) => {
          const isMatched = i === activeRule;
          const ry = 82 + i * 40;
          const fill = !isMatched ? "#FAF9F6" : r.tone === "verified" ? "#F0FDF4" : "#FFFBEB";
          const stroke = !isMatched ? "#E2E8F0" : r.tone === "verified" ? "#15803D" : "#B45309";
          const badgeColor = r.tone === "verified" ? "#15803D" : "#B45309";
          return (
            <g key={r.text}>
              <rect x={274} y={ry} width={257} height={32} rx={6} fill={fill} stroke={stroke} strokeWidth={isMatched ? 2 : 1} />
              <text x={284} y={ry + 20} fontSize={10.5} fontWeight={isMatched ? 700 : 500} fill="#0F172A" fontFamily="JetBrains Mono, ui-monospace, monospace">
                {r.text}
              </text>
              {isMatched && (
                <text x={522} y={ry + 20} textAnchor="end" fontSize={9.5} fontWeight={700} fill={badgeColor} fontFamily="JetBrains Mono, ui-monospace, monospace">
                  {r.status}
                </text>
              )}
            </g>
          );
        })}
      </g>

      {/* Packet token */}
      <g style={{ transform: `translate(${packetX}px, 266px)`, transition: "transform 700ms ease-in-out" }}>
        <rect x={-48} y={0} width={96} height={24} rx={6} fill={permit ? "#15803D" : step >= 3 ? "#B45309" : "#1B3B8C"} />
        <text x={0} y={16} textAnchor="middle" fontSize={10} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          {packetText}
        </text>
      </g>
    </g>
  );
}

function renderAutomation(step: number) {
  const synced = step >= 2;
  const targets = [
    { x: 560, y: 28, title: "SW-Floor1", ip: "192.168.10.2" },
    { x: 560, y: 98, title: "SW-Floor2", ip: "192.168.10.3" },
    { x: 560, y: 168, title: "R-Branch1", ip: "192.168.20.1" },
    { x: 560, y: 238, title: "R-Branch2", ip: "192.168.30.1" },
  ];

  return (
    <g>
      {targets.map((t) => (
        <g key={t.title}>
          <line
            x1={250}
            y1={160}
            x2={t.x}
            y2={t.y + 27}
            stroke={synced ? "#15803D" : step === 1 ? "#1B3B8C" : "#CBD5E1"}
            strokeWidth={step === 1 ? 3 : 2}
            className="transition-all duration-700 ease-in-out"
          />
          <g
            style={{
              transform: `translate(${step === 0 ? 270 : step === 1 ? 405 : 535}px, ${step === 0 ? 150 : t.y + 17}px)`,
              opacity: step === 0 ? 0 : 1,
              transition: "all 700ms ease-in-out",
            }}
          >
            <circle cx={0} cy={10} r={6} fill={synced ? "#15803D" : "#1B3B8C"} />
          </g>
          <SvgNode
            x={t.x}
            y={t.y}
            w={170}
            h={54}
            title={t.title}
            subtitle={synced ? "Synced OK" : "Pending"}
            state={synced ? "verified" : step === 1 ? "active" : "idle"}
          />
        </g>
      ))}

      <SvgNode
        x={48}
        y={114}
        w={202}
        h={92}
        title="SDN / Netmiko"
        subtitle={step === 3 ? "4 / 4 Fleet Synced" : "Single Verified Script"}
        state={step === 3 ? "verified" : "active"}
      />
    </g>
  );
}

function renderMikrotikCloud(step: number) {
  const activeIdx = Math.min(4, step);
  const nodes = [
    { x: 24, y: 112, w: 116, h: 68, title: "Client", subtitle: "PPPoE User" },
    { x: 170, y: 106, w: 132, h: 80, title: "MikroTik Edge", subtitle: "NAT + Queue" },
    { x: 334, y: 112, w: 118, h: 68, title: "Cloud IGW", subtitle: "VPN / HTTPS" },
    { x: 484, y: 112, w: 130, h: 68, title: "Public Subnet", subtitle: "10.50.1.0/24" },
    { x: 646, y: 112, w: 130, h: 68, title: "Private App", subtitle: "10.50.10.0/24" },
  ];
  const pktX = nodes[activeIdx].x + nodes[activeIdx].w / 2;

  return (
    <g>
      {/* Cloud region frame */}
      <rect x={320} y={62} width={470} height={170} rx={12} fill="#FAF9F6" stroke="#CBD5E1" strokeDasharray="5 4" />
      <text x={338} y={84} fontSize={10} fontWeight={700} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
        AWS VPC / AZURE VNET  (10.50.0.0/16)
      </text>

      {nodes.slice(0, -1).map((n, i) => (
        <line
          key={n.title}
          x1={n.x + n.w}
          y1={146}
          x2={nodes[i + 1].x}
          y2={146}
          stroke={activeIdx > i ? "#15803D" : activeIdx === i ? "#1B3B8C" : "#CBD5E1"}
          strokeWidth={activeIdx === i ? 3 : 2}
          className="transition-all duration-700 ease-in-out"
        />
      ))}

      {nodes.map((n, i) => (
        <SvgNode
          key={n.title}
          x={n.x}
          y={n.y}
          w={n.w}
          h={n.h}
          title={n.title}
          subtitle={n.subtitle}
          state={i === activeIdx ? (activeIdx === 4 ? "verified" : "active") : i < activeIdx ? "verified" : "idle"}
        />
      ))}

      {/* Bandwidth queue meter below MikroTik Edge */}
      <g>
        <rect x={170} y={200} width={132} height={24} rx={5} fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x={174} y={204} width={step >= 1 ? 88 : 28} height={16} rx={3} fill="#1B3B8C" className="transition-all duration-700 ease-in-out" />
        <text x={236} y={240} textAnchor="middle" fontSize={9.5} fill="#475569" fontFamily="JetBrains Mono, ui-monospace, monospace">
          Queue: 20M/50M
        </text>
      </g>

      {/* Moving packet */}
      <g style={{ transform: `translate(${pktX - 18}px, 250px)`, transition: "transform 700ms ease-in-out" }}>
        <rect x={0} y={0} width={36} height={22} rx={6} fill={activeIdx === 4 ? "#15803D" : "#1B3B8C"} />
        <text x={18} y={14.5} textAnchor="middle" fontSize={10} fontWeight={700} fill="#FFFFFF" fontFamily="JetBrains Mono, ui-monospace, monospace">
          PKT
        </text>
      </g>
    </g>
  );
}

export function VisualConceptAnimator({
  animationKey,
}: VisualConceptAnimatorProps) {
  if (isPhysicsPhase1AnimationKey(animationKey)) {
    return <PhysicsVisualizersPhase1 animationKey={animationKey} />;
  }
  if (isPhysicsPhase2AnimationKey(animationKey)) {
    return <PhysicsVisualizersPhase2 animationKey={animationKey} />;
  }

  return <StepConceptAnimator animationKey={animationKey} />;
}

function StepConceptAnimator({
  animationKey,
}: {
  animationKey: StepBasedAnimationKey;
}) {
  const steps = STEPS_BY_KEY[animationKey];
  const meta = ANIMATION_META[animationKey];

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) return;

    const delayMs = Math.round(2700 / speed);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        const next = prev + 1;
        if (next >= steps.length - 1) {
          setIsPlaying(false);
          return steps.length - 1;
        }
        return next;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, speed, stepIndex, steps.length]);

  const currentStep = steps[stepIndex] ?? steps[0];

  function handleTogglePlay() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  }

  function handlePrev() {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }

  function handleNext() {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  }

  function handleReset() {
    setIsPlaying(false);
    setStepIndex(0);
  }

  function renderScene() {
    switch (animationKey) {
      case "packet_flow":
        return renderPacketFlow(stepIndex);
      case "arp_resolution":
        return renderArp(stepIndex);
      case "vlan_trunking":
        return renderVlan(stepIndex);
      case "routing_ospf":
        return renderOspf(stepIndex);
      case "dhcp_nat":
        return renderDhcpNat(stepIndex);
      case "acl_firewall":
        return renderAcl(stepIndex);
      case "automation_sdn":
        return renderAutomation(stepIndex);
      case "mikrotik_cloud":
        return renderMikrotikCloud(stepIndex);
      default:
        if (ISAD_ANIMATION_KEYS.has(animationKey)) {
          return renderIsadScene(animationKey, stepIndex);
        }
        return renderCyberScene(animationKey, stepIndex);
    }
  }

  const deltaToneClass =
    currentStep.tone === "verified"
      ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
      : currentStep.tone === "amber"
        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
        : "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]";

  return (
    <div className="space-y-4">
      {/* Header + Controls Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-base font-semibold text-[#0F172A]">
            {meta.title}
          </p>
          <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
            Step {stepIndex + 1} of {steps.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E]"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={handlePrev}
            aria-label="Previous step"
            className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] p-1.5 text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={stepIndex >= steps.length - 1}
            onClick={handleNext}
            aria-label="Next step"
            className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] p-1.5 text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset animation"
            className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <div
            className="flex items-center rounded-md border border-[#E2E8F0] bg-[#FAF9F6] p-0.5"
            role="group"
            aria-label="Playback speed"
          >
            {SPEED_OPTIONS.map((opt) => {
              const active = speed === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSpeed(opt.value)}
                  className={`rounded px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? "bg-[#1B3B8C] text-[#FFFFFF]"
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Responsive SVG Stage */}
      <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FFFFFF]">
        <svg
          viewBox="0 0 800 310"
          role="img"
          aria-label={`${meta.title} — ${currentStep.headline}`}
          className="h-auto w-full select-none"
          style={{
            backgroundImage:
              "radial-gradient(#E2E8F0 0.9px, transparent 0.9px)",
            backgroundSize: "18px 18px",
          }}
        >
          {renderScene()}
        </svg>

        {/* Clickable Step Dots */}
        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[#E2E8F0] bg-[#FAF9F6] px-4 py-2.5">
          {steps.map((s, idx) => {
            const active = idx === stepIndex;
            const past = idx < stepIndex;
            return (
              <button
                key={s.headline}
                type="button"
                aria-label={`Jump to step ${idx + 1}: ${s.headline}`}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
                className={`h-2.5 rounded-full transition-all ${
                  active
                    ? "w-7 bg-[#1B3B8C]"
                    : past
                      ? "w-2.5 bg-[#93B0E8] hover:bg-[#1B3B8C]"
                      : "w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Plain-English Live Narration Box */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
            {stepIndex + 1}. {currentStep.headline}
          </h3>
          <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Live Narration
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#334155]">
          {currentStep.explanation}
        </p>
        <div className="mt-3.5">
          <span className="mb-1 block text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
            {CYBER_ANIMATION_KEYS.has(animationKey) ||
            ISAD_ANIMATION_KEYS.has(animationKey)
              ? "What changed in this step"
              : "What changed in the network"}
          </span>
          <div
            className={`inline-flex max-w-full items-center rounded-md border px-3 py-1.5 font-mono text-xs break-words ${deltaToneClass}`}
          >
            {currentStep.delta}
          </div>
        </div>
      </div>
    </div>
  );
}
