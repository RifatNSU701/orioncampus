-- OrionCampus Modules 1-12 Full Mastery Upgrade & 1-to-1 Lab Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Upgrades Lessons M01-M12 to structured plain-English mastery lessons (~450-650 words each)
-- and ensures every single module from M01 to M12 has its own dedicated interactive lab.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Upgrade Lessons M01 - M12 (Exact slugs matching 002_networking_course_seed.sql)
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- =========================================================================
    -- Module 1: Network Architecture
    -- =========================================================================
    (
      1,
      'm01-network-architecture',
      'Network Architecture: From Home Wi-Fi to Enterprise Campuses',
      $md$## Plain-English Overview

A computer network is simply a group of devices connected together so they can share files, printers, apps, and internet access. Whether you are setting up Wi-Fi in a small coffee shop or designing a multi-floor hospital network, the first job of every network engineer is **architecture**: deciding what size the network is, how cables are laid out, and where sensitive servers should live. Good architecture keeps a network fast, predictable, easy to fix, and safe when something breaks or an outsider tries to sneak in.

> **Simple Analogy:** Think of a computer network like a city road system. Your driveway connects your home garage to the street (LAN). Neighborhood roads tie schools and shops together across one city (MAN). Long highways link distant cities across states or countries (WAN). A public website server sits in a supervised lobby near the city gate (DMZ) so visitors can pick up information without walking into private family rooms.

## How It Works Step-by-Step

1. **Match the network type to the physical area you need to cover.** Small indoor setups stay inside a LAN or WLAN, multi-building campuses in one city become a MAN, and branches separated by miles rely on WAN links leased from telecom providers.
2. **Choose a reliable physical shape (topology).** Offices almost always plug every desk into a central switch (**star topology**) so a single damaged patch cable affects only one person instead of knocking the whole floor offline. Important backbone switches add redundant **mesh links** so data has a detour if a fiber cable is cut.
3. **Separate campus switches into the 3-tier enterprise model.** Instead of connecting every device randomly, large networks assign clear roles to Access, Distribution, and Core layers so upgrades and troubleshooting stay calm.
4. **Isolate public-facing systems inside a DMZ.** Any web server, mail relay, or API that strangers on the internet must reach goes into a separate Demilitarized Zone protected by firewall rules on both sides.

| Term | Scope or Role | Everyday Example |
| --- | --- | --- |
| **LAN** | One room, home, or office building | Office PCs plugged into floor switches |
| **WLAN** | Wireless local network using Wi-Fi | Phones and laptops roaming in a library |
| **MAN** | Multiple buildings across one city | University campus linked by dark fiber |
| **WAN** | Offices across cities or countries | Telecom link connecting Dhaka to Singapore |
| **Access Layer** | Connects end-user devices | Wall jacks, printers, Wi-Fi access points |
| **Distribution Layer** | Aggregates access switches and applies policy | Floor switch enforcing VLAN routing and ACLs |
| **Core Layer** | Ultra-fast backbone switching | High-speed fiber links between buildings |
| **DMZ** | Semi-trusted zone for public servers | Company website reachable from the internet |

## Real-World Commands / Configuration Example

A healthy enterprise blueprint maps every zone clearly before any cable is plugged in. You can inspect this layout and verify reachable zones during onboarding:

```text
[ Internet / ISP WAN ]
          |
   [ Edge Firewall ]
     /           \
[ DMZ Zone ]   [ Core Layer (Fast Fiber Backbone) ]
  Web Server           |
  Mail Relay   [ Distribution Layer (Policy & Routing) ]
                       |
               [ Access Layer (User Ports & Wi-Fi APs) ]
                 Staff PCs | IP Phones | Printers

# Quick Linux host check to confirm LAN IP and gateway boundary
ip addr show eth0
ip route show default
```

> **Interview Tip:** Interviewers frequently ask, "Where should you place a public web server, and why?" Always answer: place it in the **DMZ**, never directly on the internal LAN. That way, even if an attacker compromises the website, firewall rules block them from reaching internal employee PCs, payroll systems, and private databases.$md$,
      '["LAN covers one building, WLAN adds Wi-Fi, MAN connects sites across a city, and WAN bridges distant cities or countries.","Star topology isolates single cable failures to one device, while mesh links give core backbones automatic detours.","The 3-tier enterprise model splits switches into Access (user ports), Distribution (aggregation and policy), and Core (high-speed backbone).","Always place public-facing servers in a DMZ so outside visitors cannot directly reach internal staff systems.","Clear network architecture diagrams save hours during outages and help teams grow without redesigning from scratch."]'
    ),

    -- =========================================================================
    -- Module 2: How Data Travels
    -- =========================================================================
    (
      2,
      'm02-how-data-travels',
      'How Data Travels: OSI, TCP/IP, Encapsulation, and Cabling',
      $md$## Plain-English Overview

Every time you click a link, stream a song, or send an email, your message goes through an invisible assembly line before leaving your laptop. It is chopped into manageable pieces, labeled with port numbers and addresses, packed into a local frame, and turned into electrical pulses, light flashes, or radio waves. Engineers describe this assembly line using two layered maps—the **OSI model** and the **TCP/IP model**—and choose between **copper** or **fiber** cabling to carry the signal safely.

> **Simple Analogy:** Imagine mailing a fragile ceramic mug to a friend in another city. You write a note, wrap the mug in bubble wrap, seal it inside a cardboard box with your friend's street address, and put it into a local mail bag for the postal truck. Each worker along the route reads only the outer label meant for their job. Network devices handle packets the exact same way.

## How It Works Step-by-Step

1. **Create the message (Application layer).** Your browser prepares an HTTP or HTTPS request for a web page.
2. **Add port numbers and delivery style (Transport layer).** Your device creates a **segment** (TCP) or datagram (UDP). **TCP** checks for missing pieces and resends them for accuracy (web pages, file transfers). **UDP** sends without waiting for receipts so live audio and video stay smooth.
3. **Wrap with IP addresses (Network / Internet layer).** The segment receives source and destination IP addresses, becoming a **packet** that routers can steer across the internet.
4. **Wrap with local MAC addresses (Data Link layer).** The packet receives a local Ethernet header (and trailer check), becoming a **frame** addressed to the next hop on the wire.
5. **Transmit as raw signals (Physical layer).** Bits travel across copper wire, glass fiber, or Wi-Fi airwaves. At the destination, the receiving server unwraps every label in reverse order (**decapsulation**).

| OSI Layer | Name | TCP/IP Layer | Data Unit (PDU) | Plain-English Job |
| --- | --- | --- | --- | --- |
| 7, 6, 5 | Application, Presentation, Session | Application | Data | Creates user data, formatting, encryption, and sessions |
| 4 | Transport | Transport | Segment / Datagram | Port numbers and TCP reliability vs. UDP speed |
| 3 | Network | Internet | Packet | Logical IP addresses and cross-network routing |
| 2 | Data Link | Network Access | Frame | Local MAC addresses, VLAN tags, and error checking |
| 1 | Physical | Network Access | Bits | Electrical pulses (copper), light (fiber), or radio (Wi-Fi) |

Choosing the right cable keeps Layer 1 healthy: **Cat6 twisted-pair copper** is inexpensive and ideal for office desk runs up to **100 meters**, while **fiber optic** sends pulses of light across glass strands for kilometers between buildings or data centers without suffering electrical interference.

## Real-World Commands / Configuration Example

This quick trace shows how a single web request wraps on departure (**encapsulation**) and unwraps on arrival (**decapsulation**), plus how to check a physical link in Linux and Cisco IOS:

```text
Send:    [HTTP Data] -> [TCP | Data] -> [IP | TCP | Data] -> [MAC | IP | TCP | Data | FCS] -> Bits
Receive: Bits -> [MAC checked & stripped] -> [IP checked & stripped] -> [TCP reassembled] -> HTTP Data

# Verify Layer 1 physical speed, duplex, and link errors on a switch
Switch# show interfaces gigabitEthernet 0/1 status
Switch# show interfaces gigabitEthernet 0/1 | include CRC|duplex|input errors

# Verify active link carrier on Linux
ethtool eth0
```

> **Interview Tip:** A classic CCNA and help-desk question asks: "What is the difference between TCP and UDP, and which layer do they work at?" Answer clearly: both operate at **Layer 4 (Transport)**; **TCP** is connection-oriented and reliable (uses acknowledgments and retransmissions for HTTPS, SSH, email), while **UDP** is connectionless and lightweight (ideal for DNS lookups, VoIP voice calls, and live video).$md$,
      '["The 7-layer OSI model and 4-layer TCP/IP model describe the exact same journey from app message to physical signal.","Encapsulation wraps outgoing data from Data to Segment to Packet to Frame to Bits; decapsulation unwraps it on arrival.","TCP provides reliable, ordered delivery with acknowledgments, while UDP favors low delay for voice, video, and quick queries.","Use Cat6 copper for short office runs up to 100 meters and fiber optic cables for long, fast, interference-free backbone links.","Checking Layer 1 link lights, duplex settings, and CRC errors first prevents wasting time on upper-layer guesses."]'
    ),

    -- =========================================================================
    -- Module 3: Network Addressing & Packet Delivery
    -- =========================================================================
    (
      3,
      'm03-network-addressing-and-packet-delivery',
      'Network Addressing & Packet Delivery: MAC, IP, ARP, and ICMP',
      $md$## Plain-English Overview

For a message to reach the right computer inside an office—or halfway across the planet—devices rely on **two** different addresses working as a team. A hardware **MAC address** handles the last few meters inside a local room, while a logical **IPv4 address** guides packets across routers worldwide. Two helper protocols keep the system smooth: **ARP** connects IP addresses to MAC addresses locally, and **ICMP** checks whether devices are actually reachable.

> **Simple Analogy:** Your full legal name stays attached to you wherever you travel, just like a network card's **MAC address**. Your apartment street address changes whenever you move to a new city, just like an **IP address** changes when your laptop joins a different Wi-Fi network. **ARP** is like calling across an office room: "Hey, which desk belongs to Maya today?" **ICMP ping** is knocking on the door to hear if someone answers.

## How It Works Step-by-Step

1. **Check whether the target IP is local or remote.** Your computer compares the destination IP against its own subnet mask. Same subnet means deliver directly; different subnet means hand the packet to your **default gateway** router.
2. **Translate the next-hop IP into a MAC address using ARP.** If the target MAC is missing from the local cache, your PC sends a Layer 2 broadcast asking every device on the subnet: "Who has this IP?" Only the real owner replies with its 48-bit MAC address.
3. **Reuse private IPv4 ranges indoors.** Homes and companies use RFC 1918 private addresses internally so they never run out of public addresses, letting their edge router swap private IPs for a public IP when traffic exits to the internet.
4. **Verify reachability with ICMP.** Tools like `ping` send ICMP Echo Requests and wait for Echo Replies to measure delay and packet loss. `traceroute` (or `tracert` on Windows) lists every router hop along the path.

| Feature | MAC Address (Layer 2) | IPv4 Address (Layer 3) |
| --- | --- | --- |
| **Length & Format** | 48 bits, hexadecimal (`A4:5E:60:C1:22:09`) | 32 bits, dotted decimal (`192.168.10.25`) |
| **Assigned By** | Manufacturer on the network card | Network admin or DHCP server |
| **Changes on Move?** | Usually stays fixed | Changes on each new network |
| **Scope** | Local subnet only (replaced every router hop) | End-to-end across routed networks |

**Private IPv4 Ranges (never routed on the public internet):**
- `10.0.0.0` to `10.255.255.255` (`10.0.0.0/8`)
- `172.16.0.0` to `172.31.255.255` (`172.16.0.0/12`)
- `192.168.0.0` to `192.168.255.255` (`192.168.0.0/16`)

## Real-World Commands / Configuration Example

Use these everyday checks on Windows, Linux, or Cisco IOS to inspect IP addresses, ARP entries, and hop-by-hop delivery:

```text
# Inspect IP-to-MAC pairings learned locally
arp -a
Switch# show arp

# Test reachability to your local gateway before testing the internet
ping 192.168.10.1
Reply from 192.168.10.1: bytes=32 time=1ms TTL=64

# Trace every router hop toward a remote IP
traceroute 8.8.8.8
  1   1 ms  192.168.10.1   (Local Default Gateway)
  2   4 ms  203.0.113.1    (ISP Edge Router)
```

> **Interview Tip:** Interviewers love asking: "When a packet crosses three routers on its way to a website, do the source and destination **IP** or **MAC** addresses change?" Remember: the **IP addresses stay the same** end to end (aside from NAT), while the **MAC addresses change at every single router hop** to match the next local link.$md$,
      '["MAC addresses are 48-bit local hardware labels; IPv4 addresses are 32-bit logical addresses used by routers.","Three private IPv4 ranges (10.x, 172.16-31.x, 192.168.x) are reused inside homes and offices worldwide.","ARP broadcasts locally to map a known IPv4 address to its matching hardware MAC address and caches the result.","ICMP powers ping and traceroute to verify reachability, delay, packet loss, and router hops.","During routing, IP headers remain end-to-end while Layer 2 MAC headers are rewritten at every router hop."]'
    ),

    -- =========================================================================
    -- Module 4: Switching Basics & Cisco IOS
    -- =========================================================================
    (
      4,
      'm04-switching-basics-and-cisco-ios',
      'Switching Basics & Cisco IOS: MAC Tables and VLANs',
      $md$## Plain-English Overview

A network switch connects all the computers, printers, and Wi-Fi access points inside an office floor. Unlike an old-fashioned hub that blindly shouted every message out every port, a modern switch learns exactly which desk connects to which socket and sends traffic only where it belongs. By adding **VLANs (Virtual LANs)**, one physical switch can act like several completely isolated mini-networks—saving money while keeping departments cleanly separated.

> **Simple Analogy:** Imagine a sharp office receptionist sitting at a central desk. On day one, the receptionist does not know where anyone sits, so when a call arrives they briefly ask the whole floor. The moment Maya answers from Desk 4, the receptionist writes "Maya = Desk 4" in a notebook. From then on, Maya's calls go straight to Desk 4. **VLANs** work like soundproof glass dividers so Accounting and Guest Wi-Fi share the same floor without overhearing each other.

## How It Works Step-by-Step

1. **Learn source MAC addresses.** Whenever a frame enters a switch port, the switch reads the **source MAC** and saves `MAC -> Port` in its MAC address table (CAM table).
2. **Forward smartly.** If the **destination MAC** is already in the table, the switch sends the frame out that one exact port. If it is unknown or a broadcast (`FF:FF:FF:FF:FF:FF`), the switch floods it out all other ports in the **same VLAN**.
3. **Segment ports with VLANs.** Access ports belong to a single VLAN (for example, VLAN 10 for Staff, VLAN 20 for Guests). Broadcasts stay trapped inside their own VLAN, lowering noise and improving safety.
4. **Manage the switch remotely using an SVI.** Assigning an IP address to a Switch Virtual Interface (`interface vlan 99`) lets admins connect over SSH from their desk instead of walking to the wiring closet with a console cable.

| Cisco IOS Mode | Prompt | Purpose |
| --- | --- | --- |
| **User EXEC** | `Switch>` | Basic view with limited safe read-only commands |
| **Privileged EXEC** | `Switch#` | Full `show`, `ping`, `copy`, and diagnostic checks |
| **Global Config** | `Switch(config)#` | Create VLANs, hostnames, passwords, and global features |
| **Interface / VLAN Config** | `Switch(config-if)#` | Configure one specific port or range of ports |

## Real-World Commands / Configuration Example

Follow this clean Cisco IOS workflow to create VLAN 10, assign a staff desk port, verify your work, and save the configuration so it survives a reboot:

```text
Switch> enable
Switch# configure terminal
Switch(config)# hostname Core-SW1
Core-SW1(config)# vlan 10
Core-SW1(config-vlan)# name Office_Staff
Core-SW1(config-vlan)# exit
Core-SW1(config)# interface fastEthernet 0/1
Core-SW1(config-if)# description Staff-Desk-01
Core-SW1(config-if)# switchport mode access
Core-SW1(config-if)# switchport access vlan 10
Core-SW1(config-if)# end
Core-SW1# show vlan brief
Core-SW1# show mac address-table dynamic
Core-SW1# copy running-config startup-config
```

> **Interview Tip:** A favorite beginner interview question is: "How does a switch populate its MAC address table—using the **source** or **destination** MAC address?" Always answer: the switch **learns from the source MAC** of incoming frames and **forwards using the destination MAC**. Also remember that `running-config` lives in RAM and vanishes on reboot unless saved to `startup-config`.$md$,
      '["Switches learn device locations from the source MAC address of incoming frames and forward based on the destination MAC.","Unknown unicast and broadcast frames are flooded only within the same VLAN, keeping other departments quiet.","VLANs turn one physical switch into multiple isolated logical networks for stronger security and lower clutter.","An SVI gives a managed switch an IP address so engineers can maintain it remotely over SSH.","Always run copy running-config startup-config after changes so settings survive a power cycle."]'
    ),

    -- =========================================================================
    -- Module 5: Inter-VLAN Communication & IPv4 Subnetting
    -- =========================================================================
    (
      5,
      'm05-inter-vlan-and-ipv4-subnetting',
      'Inter-VLAN Communication & IPv4 Subnetting',
      $md$## Plain-English Overview

Once you place Sales in VLAN 10 and Engineering in VLAN 20, those two groups can no longer talk directly—even if they share the same switch. Real offices need controlled communication between departments (for example, letting both teams reach a shared printer server). **802.1Q trunking** and **Router-on-a-Stick** provide that doorway, while **IPv4 CIDR subnetting** splits your address space cleanly so each VLAN receives the right number of IP addresses without overlap.

> **Simple Analogy:** Imagine VLANs as locked conference rooms along a hallway. You do not need to build a separate hallway for every room. Instead, one main corridor (**trunk link**) carries labeled name badges (**802.1Q tags**) identifying which room each visitor belongs to, and a receptionist at the desk (**router or Layer 3 switch**) checks rules before letting someone cross from Sales into Engineering. Subnetting is simply dividing a pizza into neat equal slices matching the size of each group.

## How It Works Step-by-Step

1. **Configure 802.1Q trunk links between switches and routers.** An access port carries one VLAN; a trunk port stamps a tiny 4-byte VLAN tag onto Ethernet frames so dozens of VLANs share one cable safely.
2. **Route between VLANs using subinterfaces (Router-on-a-Stick) or Layer 3 SVIs.** One physical router cable connects to the switch trunk and splits into virtual subinterfaces (such as `Gi0/0.10` and `Gi0/0.20`), acting as the default gateway for each VLAN.
3. **Decode CIDR prefix length.** A notation like `/26` means 26 of the 32 IPv4 bits name the **network**, leaving `32 - 26 = 6` **host bits** for devices.
4. **Compute total and usable hosts.** Total addresses equal `2^(host bits)` (for `/26`, `2^6 = 64`). Always subtract **2**—the very first IP is the **network address** and the very last IP is the **broadcast address**.

| CIDR | Dotted Mask | Block Size (Total IPs) | Usable Host IPs | Common Use |
| --- | --- | --- | --- | --- |
| `/24` | `255.255.255.0` | 256 | 254 | Standard office floor |
| `/25` | `255.255.255.128` | 128 | 126 | Half floor or large team |
| `/26` | `255.255.255.192` | 64 | 62 | Department or classroom |
| `/27` | `255.255.255.224` | 32 | 30 | Small server cluster |
| `/28` | `255.255.255.240` | 16 | 14 | Tiny branch or printer pool |
| `/30` | `255.255.255.252` | 4 | 2 | Point-to-point router link |

Example: In `192.168.10.0/26`, the network address is `192.168.10.0`, usable devices range from `192.168.10.1` to `192.168.10.62`, and the broadcast address is `192.168.10.63`.

## Real-World Commands / Configuration Example

This snippet configures an 802.1Q trunk on a switch and a Router-on-a-Stick subinterface on a Cisco router:

```text
# Switch uplink carrying VLANs 10 and 20
Core-SW1(config)# interface gigabitEthernet 0/1
Core-SW1(config-if)# switchport mode trunk
Core-SW1(config-if)# switchport trunk allowed vlan 10,20

# Router subinterfaces serving as default gateways
Edge-R1(config)# interface gigabitEthernet 0/0
Edge-R1(config-if)# no shutdown
Edge-R1(config)# interface gigabitEthernet 0/0.10
Edge-R1(config-subif)# encapsulation dot1Q 10
Edge-R1(config-subif)# ip address 192.168.10.1 255.255.255.0
Edge-R1(config)# interface gigabitEthernet 0/0.20
Edge-R1(config-subif)# encapsulation dot1Q 20
Edge-R1(config-subif)# ip address 192.168.20.1 255.255.255.0
```

> **Interview Tip:** Expect fast mental subnetting questions like: "Which subnet contains `172.16.4.38/27`, and what is its broadcast?" Count in blocks of 32 (`0, 32, 64, 96`). Because `38` sits between `32` and `63`, the network is **`172.16.4.32`**, first usable is `.33`, last usable is `.62`, and broadcast is **`.63`**. Also remember native VLAN mismatch warnings on 802.1Q trunks.$md$,
      '["802.1Q trunking stamps a 4-byte VLAN tag on frames so many VLANs can travel over one shared uplink cable.","Router-on-a-Stick splits one physical router port into virtual subinterfaces that act as gateways for each VLAN.","Each +1 to a CIDR prefix cuts the subnet block size in half; count total addresses with 2^(32 - prefix).","Subtract 2 from every subnet total to reserve the first IP (network ID) and last IP (broadcast address).","Practice /24 through /30 block sizes (256, 128, 64, 32, 16, 4) until you can solve them mentally in seconds."]'
    ),

    -- =========================================================================
    -- Module 6: Advanced Switching & Layer 2 Redundancy
    -- =========================================================================
    (
      6,
      'm06-advanced-switching-and-redundancy',
      'Advanced Switching & Layer 2 Redundancy: STP, LACP & Port Security',
      $md$## Plain-English Overview

Business networks cannot go dark because one janitor accidentally snags an uplink cable. Engineers run backup links between switches to keep traffic moving—yet redundant Layer 2 cables create dangerous infinite loops unless switches coordinate carefully. Three features solve this cleanly: **STP** breaks loops safely, **EtherChannel (LACP)** bundles parallel cables into one faster pipe, and **Port Security** stops unauthorized devices from plugging into open wall jacks.

> **Simple Analogy:** Imagine two bridges crossing a river between two busy towns. If signs fail and confused drivers drive in circles over both bridges nonstop, traffic jams completely (**broadcast storm**). **STP** puts a gatekeeper on one bridge who keeps a reserve gate closed unless the main bridge closes for repairs. **EtherChannel** merges two narrow lanes side by side into a single two-lane highway so both lanes stay open together. **Port Security** is a lobby pass reader that only unlocks a desk for registered employee laptops.

## How It Works Step-by-Step

1. **Elect a Root Bridge in STP (Spanning Tree Protocol).** Switches exchange small greeting frames called **BPDUs**. The switch with the **lowest Bridge ID** (lowest priority number first, tie-broken by lowest MAC address) wins and becomes the center reference point.
2. **Block redundant loop paths.** Every other switch picks its shortest path to the Root Bridge (**Root Port**) and places extra loop-forming links into **Blocking / Alternate** mode. Rapid STP (**RSTP / 802.1w**) reconverges in just a couple of seconds instead of 30–50 seconds.
3. **Bundle parallel links with EtherChannel (LACP).** Using open-standard **LACP** (`mode active`), switches combine 2 to 8 equal-speed links into one logical `Port-Channel`. STP sees one pipe, so every cable forwards traffic simultaneously.
4. **Lock down user ports with Port Security.** Limit each access port to 1 (or 2) trusted MAC addresses. Choose how the switch reacts to an intruder: `protect` (silent drop), `restrict` (drop and log alert), or `shutdown` (err-disable the port).

| Feature | Problem Solved | Key Setting to Watch |
| --- | --- | --- |
| **STP / RSTP** | Broadcast storms and MAC table flapping | Root Bridge priority (default `32768`; lower wins) |
| **EtherChannel (LACP)** | Wasted blocked backup cables | Both ends must match speed, duplex, VLANs, and `mode active` |
| **Port Security** | Rogue laptops or unauthorized mini-switches | `maximum 1` plus violation mode (`restrict` or `shutdown`) |

## Real-World Commands / Configuration Example

Configure RSTP, manually pin your core switch as Root Bridge, bundle two trunks with LACP, and protect an access port:

```text
# Ensure Core-SW1 becomes Root Bridge for VLAN 10
Core-SW1(config)# spanning-tree mode rapid-pvst
Core-SW1(config)# spanning-tree vlan 10 priority 4096

# Bundle Gi0/1 and Gi0/2 with open-standard LACP
Core-SW1(config)# interface range gigabitEthernet 0/1 - 2
Core-SW1(config-if-range)# channel-group 1 mode active
Core-SW1(config-if-range)# exit
Core-SW1(config)# interface port-channel 1
Core-SW1(config-if)# switchport mode trunk

# Lock down user jack Fa0/5 to one learned MAC address
Core-SW1(config)# interface fastEthernet 0/5
Core-SW1(config-if)# switchport mode access
Core-SW1(config-if)# switchport port-security
Core-SW1(config-if)# switchport port-security maximum 1
Core-SW1(config-if)# switchport port-security mac-address sticky
Core-SW1(config-if)# switchport port-security violation restrict
Core-SW1# show spanning-tree summary
Core-SW1# show etherchannel summary
```

> **Interview Tip:** Always know the STP Root Bridge tiebreaker: **lowest Priority first** (default `32768`, configured in steps of `4096`), then **lowest MAC address**. When asked why a switch port turned into `err-disabled`, think immediately of **Port Security** `shutdown` violations or BPDU Guard catching a rogue switch plugged into a desk jack.$md$,
      '["Ethernet frames have no TTL counter, so unblocked Layer 2 loops cause broadcast storms that crash switches rapidly.","STP elects the switch with the lowest Bridge ID (priority, then MAC) as Root Bridge and blocks extra loop ports.","Rapid STP (802.1w) recovers failed links in seconds, far faster than legacy STP.","EtherChannel with LACP (mode active) bonds matching physical ports into one active, higher-bandwidth logical link.","Port Security restricts how many MAC addresses can use a wall jack and protects access ports from rogue devices."]'
    ),

    -- =========================================================================
    -- Module 7: Routing Fundamentals
    -- =========================================================================
    (
      7,
      'm07-routing-fundamentals',
      'Routing Fundamentals: Static, Default, and Distance Vector Routing',
      $md$## Plain-English Overview

Switches move frames inside one local office. **Routers** connect completely separate networks—linking branch offices, VLANs, and the public internet. Every router keeps a **routing table**: a clean map listing known destination networks and the exact next router (or exit port) to send packets toward. Mastering **static routes**, **default routes**, and how **longest prefix match** works gives you the foundation to troubleshoot any routing outage on earth.

> **Simple Analogy:** Think of a router like a highway postal sorting center. Workers do not memorize every single street corner in the country. They glance at a crisp board: "Mail for zip code `10.20.*` goes on Truck East. Mail for `10.20.5.*` goes on Express Van 3. Anything not listed on the board goes on the Main Highway truck to the national hub (`0.0.0.0/0`)."

## How It Works Step-by-Step

1. **Read the destination IP on an arriving packet.** The router strips the incoming MAC frame header and looks up the destination IPv4 address in its routing table.
2. **Choose the most specific route (Longest Prefix Match).** A `/26` entry beats a `/24`, and a `/24` beats the catch-all `/0` default route—even if the wider route came from a faster protocol.
3. **Add static or default routes where paths rarely change.** A **static route** tells the router one exact destination path manually. A **default route** (`0.0.0.0/0`) is the "gateway of last resort" pointing toward your ISP edge router.
4. **Compare static vs. Distance Vector (RIPv2).** Small hubs love static routes for zero overhead. Older dynamic protocols like **RIPv2** share routes with neighbors every 30 seconds and judge distance solely by **hop count** (maximum 15 hops; 16 means unreachable)—ignoring actual cable speed!

| Route Code | Meaning | Typical Administrative Distance |
| --- | --- | --- |
| `C` | Directly connected interface | `0` (most trusted) |
| `S` | Static route typed by an admin | `1` |
| `S*` | Static default route (`0.0.0.0/0`) | `1` |
| `D` | EIGRP learned route | `90` |
| `O` | OSPF learned route | `110` |
| `R` | RIPv2 learned route (hop count max 15) | `120` |

## Real-World Commands / Configuration Example

Add a specific static route to a branch subnet and a default route toward the ISP, then verify the routing table:

```text
Edge-R1(config)# ip route 10.20.0.0 255.255.0.0 192.168.1.2
Edge-R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1
Edge-R1(config)# end
Edge-R1# show ip route

Codes: C - connected, S - static, * - candidate default
S*   0.0.0.0/0 [1/0] via 203.0.113.1
C    192.168.10.0/24 is directly connected, GigabitEthernet0/0
C    203.0.113.0/30 is directly connected, GigabitEthernet0/1
S    10.20.0.0/16 [1/0] via 192.168.1.2

# Remember: check BOTH directions! The branch router also needs a return route.
ping 8.8.8.8 source 192.168.10.1
```

> **Interview Tip:** Interviewers frequently test **two** rules here: first, **longest prefix match always beats Administrative Distance** (a `/25` RIP route beats a `/24` static route). Second, routing is a **two-way street**: if `ping` fails across a static route, always check whether the *remote* router has a return route back to your source subnet.$md$,
      '["Routers consult their routing table and always select the longest, most specific matching prefix first.","A default route (0.0.0.0/0) acts as the gateway of last resort for internet traffic and unknown destinations.","Administrative Distance breaks ties between different routing sources for the exact same prefix (Connected 0, Static 1, OSPF 110, RIP 120).","RIPv2 is a simple distance-vector protocol limited to 15 hops that ignores true bandwidth speed.","Always verify return routes on the far side when troubleshooting one-way static routing timeouts."]'
    ),

    -- =========================================================================
    -- Module 8: Dynamic Routing Protocols
    -- =========================================================================
    (
      8,
      'm08-dynamic-routing-protocols',
      'Dynamic Routing Protocols: OSPF, EIGRP, and BGP Concepts',
      $md$## Plain-English Overview

Typing static routes across 40 branch routers—and updating them every time a fiber line drops—does not scale. **Dynamic routing protocols** let routers discover neighbors automatically, advertise reachable subnets, and steer around broken cables within seconds. Inside one company or ISP you will see **OSPF** (open standard) and **EIGRP** (popular in Cisco shops). Connecting separate organizations across the global internet runs on **BGP**.

> **Simple Analogy:** Think of **RIPv2** as asking a neighbor which turn looks fewer blocks away. **OSPF** is opening a live city traffic map where every intersection shares road speeds so you pick the fastest highway. **EIGRP** is a smart co-pilot who always keeps a second-best exit memorized before you even hit traffic. **BGP** is the treaty agreement connecting independent airlines across countries based on business policy and trust.

## How It Works Step-by-Step

1. **Form OSPF neighbor adjacencies.** Routers sharing a subnet send Hello packets. Key values must match: **Area ID**, Hello/Dead timers, subnet mask, and authentication. Each router picks a unique **Router ID** (highest loopback IP wins, else highest active IP, unless manually set).
2. **Elect DR and BDR on multi-access Ethernet links.** Instead of ten routers spamming updates directly at each other, they elect a **Designated Router (DR)** and **Backup (BDR)** (highest OSPF priority, then highest Router ID) to collect and distribute updates tidily.
3. **Calculate shortest path using Cost.** OSPF gives faster fiber links a **lower cost** (`Reference Bandwidth / Interface Bandwidth`) and organizes large networks around **Area 0 (the backbone)**.
4. **Understand EIGRP and BGP roles.** **EIGRP** maintains a Best Path (*Successor*) and a ready-to-go Backup (*Feasible Successor*) for ultra-fast failover (AD `90`). **BGP** exchanges prefixes between separate **Autonomous Systems (AS)** using path attributes and policy (external BGP AD `20`) rather than raw link speed.

| Protocol | Type | Metric | Admin Distance | Primary Role |
| --- | --- | --- | --- | --- |
| **OSPF** | Link-state (open standard) | Cost (bandwidth-based) | `110` | Inside enterprises, campuses, and ISPs |
| **EIGRP** | Advanced distance vector | Composite (bandwidth + delay) | `90` | Cisco-heavy enterprise networks |
| **BGP** | Path-vector | AS-Path and business policies | `20` (eBGP) / `200` (iBGP) | Linking ISPs, clouds, and the global internet |

## Real-World Commands / Configuration Example

Enable single-area OSPF (`Area 0`) with a deterministic Router ID and verify neighbor state reaches `FULL`:

```text
Core-R1(config)# router ospf 1
Core-R1(config-router)# router-id 1.1.1.1
Core-R1(config-router)# passive-interface default
Core-R1(config-router)# no passive-interface gigabitEthernet 0/1
Core-R1(config-router)# network 10.0.0.0 0.255.255.255 area 0
Core-R1(config-router)# auto-cost reference-bandwidth 10000
Core-R1(config-router)# end

Core-R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:34    10.255.0.2      GigabitEthernet0/1

Core-R1# show ip route ospf
```

> **Interview Tip:** A classic CCNA question asks: "Why do OSPF neighbors stay stuck in `EXSTART`, `INIT`, or fail to form?" Check **matching Area ID, matching subnet mask, matching Hello/Dead timers, MTU mismatch, unique Router IDs, and passive-interface settings**. Also remember: every non-backbone OSPF area must connect to **Area 0**.
$md$,
      '["OSPF is an open-standard link-state protocol that chooses the lowest-cost (highest-bandwidth) path and anchors networks around Area 0.","DR and BDR elections reduce duplicate LSA flooding on shared Ethernet segments.","EIGRP stores both a primary Successor and loop-free Feasible Successor for rapid failover.","BGP connects independent Autonomous Systems across the global internet using routing policies instead of link speed.","Always verify OSPF neighbor states reach FULL and configure passive-interface on user-facing LANs."]'
    ),

    -- =========================================================================
    -- Module 9: Advanced Routing & VLSM Design
    -- =========================================================================
    (
      9,
      'm09-advanced-routing-and-vlsm-design',
      'Advanced Routing & VLSM Design: HSRP and Right-Sized IP Plans',
      $md$## Plain-English Overview

Real enterprise designs solve two everyday headaches at once: **avoiding single points of failure** when a gateway router dies, and **avoiding wasted IP addresses** across departments of wildly different sizes. **FHRP / HSRP** lets two routers act as one shared default gateway so staff never lose internet if one box crashes. **VLSM (Variable Length Subnet Mask)** carves one IP block cleanly to match each team's true headcount, keeping growing campus and MAN designs neat and easy to summarize.

> **Simple Analogy:** Imagine booking meeting rooms for a conference. With **FLSM**, you rent a 200-seat ballroom for every group—even a 2-person interview—burning through your budget immediately. With **VLSM**, you book the ballroom only for the big keynote, a 30-seat room for engineering, and a tiny 2-person booth for a quick sync. Meanwhile, **HSRP** puts two doors behind a single lobby desk number: if Door A jams, Door B swings open automatically without guests changing their badge.

## How It Works Step-by-Step

1. **List every subnet requirement from LARGEST to SMALLEST.** Never allocate small `/30` links first—starting with the biggest department prevents awkward gaps and overlapping ranges.
2. **Round each requirement up to the next power of 2 (plus 2 reserved IPs).** Need 100 staff IPs? `2^7 = 128` (`126` usable) gives `/25`. Need 25 servers? `2^5 = 32` (`30` usable) gives `/27`. Need a router link (2 IPs)? `2^2 = 4` (`2` usable) gives `/30`.
3. **Assign blocks sequentially without overlap.** Move the next network address right past the previous broadcast address.
4. **Add HSRP redundancy on dual distribution routers.** Configure both routers with the same **Virtual IP** (for example `192.168.10.1`), give your preferred leader a higher **priority** (default `100`, e.g., `110`), and enable **`preempt`** so it reclaims leadership cleanly after rebooting.

| Requirement in `192.168.40.0/24` | Needed Hosts | Prefix & Mask | Network Range | Broadcast |
| --- | --- | --- | --- | --- |
| **Staff Floor** | 100 hosts | `/25` (`255.255.255.128`) | `.0` – `.127` (126 usable) | `192.168.40.127` |
| **IT & Servers** | 25 hosts | `/27` (`255.255.255.224`) | `.128` – `.159` (30 usable) | `192.168.40.159` |
| **Conference Wi-Fi** | 12 hosts | `/28` (`255.255.255.240`) | `.160` – `.175` (14 usable) | `192.168.40.175` |
| **WAN Transit Link** | 2 routers | `/30` (`255.255.255.252`) | `.176` – `.179` (2 usable) | `192.168.40.179` |

## Real-World Commands / Configuration Example

Configure Active/Standby HSRP gateways (`RouterA` active with priority `110`, `RouterB` standby with default `100`):

```text
# Router A (Real IP .2, Preferred Active Gateway)
RouterA(config)# interface gigabitEthernet 0/0
RouterA(config-if)# ip address 192.168.10.2 255.255.255.0
RouterA(config-if)# standby 10 ip 192.168.10.1
RouterA(config-if)# standby 10 priority 110
RouterA(config-if)# standby 10 preempt

# Router B (Real IP .3, Automatic Standby Backup)
RouterB(config)# interface gigabitEthernet 0/0
RouterB(config-if)# ip address 192.168.10.3 255.255.255.0
RouterB(config-if)# standby 10 ip 192.168.10.1

RouterA# show standby brief
```

> **Interview Tip:** Always state the #1 rule of VLSM first: **"Sort requirements from largest to smallest before assigning any block."** For HSRP, remember **highest priority wins** (opposite of STP, where lowest wins!), and without **`preempt`**, a recovered primary router stays politely in Standby instead of taking back Active duty.$md$,
      '["Always sort VLSM subnets from largest host count down to smallest so blocks align cleanly without overlapping.","VLSM prevents wasting address space compared to FLSM by sizing each network to real device demand plus growth room.","HSRP lets two routers share one virtual default gateway IP so clients stay online if one router loses power.","In HSRP, highest priority wins (default 100)—the exact opposite of STP Root Bridge election.","Enable preempt on the preferred HSRP Active router if you want it to resume leadership after recovering from a reboot."]'
    ),

    -- =========================================================================
    -- Module 10: DHCP, NAT & PAT
    -- =========================================================================
    (
      10,
      'm10-dhcp-nat-and-pat',
      'DHCP, NAT & PAT: Automatic Addressing and Sharing Internet Access',
      $md$## Plain-English Overview

Nobody wants to type an IP address, subnet mask, gateway, and DNS server into 300 employee laptops by hand. **DHCP** hands those settings out automatically the moment a device connects. Then, when those private office devices try to visit public websites, **NAT** and **PAT (NAT Overload)** translate their private RFC 1918 addresses into public IPv4 addresses—allowing an entire company or campus to share even a **single** public IP safely.

> **Simple Analogy:** Walking into a hotel is **DHCP**: the front desk hands you a temporary room number and key card for the night (**lease**). Mailing letters from a 200-unit apartment building is **PAT**: the mailroom stamps the building's one public street address on every outgoing envelope and jots your apartment number in a ledger so replies return to the right mailbox.

## How It Works Step-by-Step

1. **Follow the 4-step DHCP DORA lease:**
   - **Discover:** New device broadcasts "Is any DHCP server on this LAN?"
   - **Offer:** Server replies "Here is available IP `192.168.10.50`."
   - **Request:** Device says "I would like to rent `192.168.10.50`."
   - **Acknowledge:** Server confirms the lease, subnet mask, gateway, DNS, and lease timer.
2. **Bridge remote VLANs with DHCP Relay.** Routers block broadcasts, so if your central DHCP server sits in VLAN 100 while laptops sit in VLAN 10, add **`ip helper-address 10.0.100.10`** on VLAN 10's gateway interface. The router turns the broadcast into a unicast packet sent directly to the DHCP server.
3. **Choose the right NAT translation style.** Use **Static NAT** when an internal server (like a web host) needs a permanent public IP, **Dynamic NAT** when drawing from a small pool of public IPs, and **PAT (Overload)** to share one public IP among hundreds of clients using unique TCP/UDP port numbers.

| Translation Type | Mapping | Typical Real-World Use |
| --- | --- | --- |
| **Static NAT** | 1 private IP <-> 1 fixed public IP | Public web server or mail server inside a DMZ |
| **Dynamic NAT** | Many private IPs <-> Pool of public IPs | Rare legacy pools (stops when pool fills up) |
| **PAT (NAT Overload)** | Many private IPs <-> 1 public IP + unique ports | Homes, schools, offices, and ISP routers |

## Real-World Commands / Configuration Example

Configure a DHCP pool with excluded static addresses, a cross-VLAN relay, and PAT overload on a Cisco edge router:

```text
# Exclude gateway/server IPs, then define the staff DHCP pool
Edge-R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.20
Edge-R1(config)# ip dhcp pool STAFF_LAN
Edge-R1(dhcp-config)# network 192.168.10.0 255.255.255.0
Edge-R1(dhcp-config)# default-router 192.168.10.1
Edge-R1(dhcp-config)# dns-server 1.1.1.1 8.8.8.8

# Forward DHCP requests from another VLAN to a central server
Core-SW1(config)# interface vlan 20
Core-SW1(config-if)# ip helper-address 10.0.100.10

# Share one public WAN interface (PAT / Overload)
Edge-R1(config)# access-list 1 permit 192.168.10.0 0.0.0.255
Edge-R1(config)# interface gigabitEthernet 0/0
Edge-R1(config-if)# ip nat inside
Edge-R1(config)# interface gigabitEthernet 0/1
Edge-R1(config-if)# ip nat outside
Edge-R1(config)# ip nat inside source list 1 interface gigabitEthernet 0/1 overload

Edge-R1# show ip dhcp binding
Edge-R1# show ip nat translations
```

> **Interview Tip:** Expect two quick questions: "What does DORA stand for?" (**Discover, Offer, Request, Acknowledge**) and "How does PAT keep 200 office laptops separate on one public IP?" Answer: **PAT tracks each conversation by a unique Layer 4 source port number** in the NAT translation table.$md$,
      '["DHCP automates IP, subnet mask, gateway, and DNS assignment using the four-step DORA process.","Routers block broadcasts, so use ip helper-address (DHCP Relay) whenever clients and the DHCP server sit in different VLANs.","Always exclude gateway, printer, and server IPs from a DHCP pool to prevent IP address conflicts.","Static NAT maps one-to-one for public servers; Dynamic NAT borrows from a pool; PAT shares one public IP using port numbers.","Use show ip dhcp binding and show ip nat translations to verify active leases and live address mappings."]'
    ),

    -- =========================================================================
    -- Module 11: Access Control Lists
    -- =========================================================================
    (
      11,
      'm11-access-control-lists',
      'Access Control Lists: Filtering Traffic with Wildcard Masks',
      $md$## Plain-English Overview

Not every computer on your network should reach every server. Guest Wi-Fi visitors should browse the web freely without opening your accounting database, and firewalls should block risky remote-login ports from the open internet. **ACLs (Access Control Lists)** are ordered rule lists placed on router interfaces that inspect passing packets and decide—line by line—whether to **permit** or **deny** them.

> **Simple Analogy:** Think of an ACL as a security guard at an office door reading a numbered clipboard from top to bottom. The moment a visitor matches **one** line, the guard acts immediately and stops reading the rest of the page. At the very bottom of every clipboard sits an invisible red line that says: **"Deny everyone else who did not match above."**

## How It Works Step-by-Step

1. **Calculate wildcard masks quickly.** ACLs use wildcard masks (the exact inverse of subnet masks). **`0`** means "this bit must match exactly"; **`255`** means "ignore this octet." Shortcut: subtract every octet of the subnet mask from `255.255.255.255`. Example: `/24` (`255.255.255.0`) becomes `0.0.0.255`; `/26` (`255.255.255.192`) becomes `0.0.0.63`.
2. **Pick Standard vs. Extended ACL.**
   - **Standard ACL (`1–99`):** Checks **source IP only**. Place it **closest to the destination** so you do not accidentally block that user from reaching other legitimate networks.
   - **Extended ACL (`100–199`):** Checks source IP, destination IP, protocol (`tcp`, `udp`, `icmp`), and port (`80`, `443`, `22`, `53`). Place it **closest to the source** so unwanted packets drop right away instead of wasting bandwidth.
3. **Order specific rules before broad rules.** Because processing stops at the **first match**, a broad `deny ip any any` or `permit ip any any` placed too high hides everything below it.
4. **Account for the implicit deny.** Every ACL ends with an invisible `deny ip any any`. If you create an ACL to block one bad IP and forget `permit ip any any` afterward, **all** traffic stops!

| ACL Type | Numbers | Matches On | Recommended Placement |
| --- | --- | --- | --- |
| **Standard** | `1–99`, `1300–1999` | Source IP only | Close to the **destination** |
| **Extended** | `100–199`, `2000–2699` | Source IP, Destination IP, Protocol, Port | Close to the **source** |

## Real-World Commands / Configuration Example

Allow internal staff HTTP and HTTPS web browsing, explicitly block Guest Wi-Fi from reaching Payroll, and apply inbound on the right interface:

```text
# Extended ACL allowing HTTPS (TCP 443) and DNS (UDP 53), blocking Telnet (TCP 23)
Edge-R1(config)# ip access-list extended WEB_FILTER
Edge-R1(config-ext-nacl)# remark Allow secure web and DNS before implicit deny
Edge-R1(config-ext-nacl)# permit tcp 192.168.10.0 0.0.0.255 any eq 443
Edge-R1(config-ext-nacl)# permit udp 192.168.10.0 0.0.0.255 any eq 53
Edge-R1(config-ext-nacl)# deny tcp any any eq 23 log
Edge-R1(config-ext-nacl)# permit ip 192.168.10.0 0.0.0.255 any

Edge-R1(config)# interface gigabitEthernet 0/0
Edge-R1(config-if)# ip access-group WEB_FILTER in

Edge-R1# show access-lists
```

> **Interview Tip:** One of the most common exam traps is forgetting the **implicit deny** or placing rules backward. Always double-check two things: (1) **"Standard close to destination, Extended close to source,"** and (2) **"Top-down, first-match-wins, invisible deny-all at the bottom."**$md$,
      '["ACLs evaluate packets strictly top-down and stop at the very first matching line.","An invisible implicit deny-all sits at the end of every ACL, blocking anything not explicitly permitted.","Place Standard ACLs (source IP only) near the destination and Extended ACLs (IP, protocol, port) near the source.","Subtract each octet of a subnet mask from 255 to get the matching wildcard mask quickly (for example, /24 -> 0.0.0.255).","Check hit counters with show access-lists to confirm whether a rule is actually catching traffic."]'
    ),

    -- =========================================================================
    -- Module 12: Network Services & Monitoring
    -- =========================================================================
    (
      12,
      'm12-network-services-and-monitoring',
      'Network Services & Monitoring: DNS, NTP, SNMP, and Baselines',
      $md$## Plain-English Overview

A network can have flawless fiber cables, clean VLANs, and perfect OSPF routes—yet feel completely broken if users cannot look up website names, log timestamps disagree by five minutes, or nobody notices an uplink hitting 98% load until phones start ringing. Everyday **network services** (**DNS**, **FTP/SFTP**, **NTP**, **SNMP**) keep business operations steady, while **baselines**, **Syslog**, and **threshold alerts** warn engineers *before* small hiccups become major outages.

> **Simple Analogy:** Think of running a busy restaurant kitchen. **DNS** is the menu board turning dish names into kitchen ticket numbers. **FTP/SFTP** is the pantry delivery cart moving recipes and files safely. **NTP** is synchronizing every wall clock so orders cook in the right order. **SNMP and Syslog** are the fridge temperature gauge and incident notebook that buzz the chef when milk starts warming up—before it spoils!

## How It Works Step-by-Step

1. **Name resolution with DNS (UDP/TCP 53).** Your device asks a DNS resolver to turn `orioncampus.org` into its numeric IP address. When `ping 8.8.8.8` succeeds but browsers fail, check DNS first.
2. **File transfers with FTP (TCP 20/21) vs. SFTP (TCP 22).** Legacy FTP sends logins in readable plain text; prefer encrypted **SFTP** over SSH for router backups, firmware, and sensitive files.
3. **Time synchronization with NTP (UDP 123).** Security audits and outage timelines fail if Switch A thinks it is `10:02` and Firewall B thinks it is `10:07`. Point every device to a trusted NTP server hierarchy (measured in **Stratum** levels; lower stratum is closer to the reference atomic clock).
4. **Health polling with SNMP (UDP 161/162) and event logging with Syslog (UDP 514).** A monitoring tool polls switches over SNMP for CPU, memory, and bandwidth while Syslog collects timestamped alerts. Compare numbers against a calm **baseline** week so **threshold alerts** (such as CPU > 85% or link > 80%) fire accurately instead of spamming false alarms.

| Service | Port | Plain-English Purpose | Operational Tip |
| --- | --- | --- | --- |
| **DNS** | `UDP/TCP 53` | Translates names to IP addresses | Test separately from IP routing (`nslookup`) |
| **FTP / SFTP** | `TCP 21 / 22` | Transfers config backups and files | Always prefer encrypted SFTP in production |
| **NTP** | `UDP 123` | Syncs clocks to the exact second | Essential for Syslog, Kerberos, and TLS certs |
| **SNMP** | `UDP 161 / 162` | Tracks device CPU, RAM, and link load | Prefer authenticated SNMPv3 over legacy v2c |
| **Syslog** | `UDP 514` | Centralizes timestamped device logs | Severities range `0` (Emergency) to `7` (Debug) |

## Real-World Commands / Configuration Example

Configure reliable NTP, read-only SNMP polling, and centralized Syslog on a Cisco router, then verify clock sync:

```text
Core-R1(config)# ntp server 10.0.20.14 prefer
Core-R1(config)# snmp-server community OrionReadOnly ro
Core-R1(config)# logging host 10.0.20.20
Core-R1(config)# logging trap informational
Core-R1(config)# service timestamps log datetime msec
Core-R1(config)# end

Core-R1# show ntp status
Clock is synchronized, stratum 2, reference is 10.0.20.14

Core-R1# show logging
# Quick DNS check from a laptop or jump host
nslookup orioncampus.org
```

> **Interview Tip:** Interviewers love asking: "Why is **NTP** considered a *security* requirement, not just a convenience?" Without synchronized clocks, engineers cannot correlate Syslog events across firewalls and servers during an incident, and **time-sensitive protocols like Kerberos logins and TLS certificates can fail completely**. Also know that SNMPv3 adds encryption and user authentication.$md$,
      '["DNS translates human-friendly names into IP addresses; test it with nslookup whenever ping to an IP works but browsing fails.","Always prefer encrypted SFTP (port 22) over plain-text FTP (port 21) when moving files or backups.","NTP (UDP 123) synchronizes clocks across devices so Syslog timelines match and certificate/login checks succeed.","SNMP polls CPU, memory, and interface bandwidth; prefer SNMPv3 for authenticated, encrypted monitoring.","Collect a calm weekly baseline first so threshold alerts catch real problems early without alert fatigue."]'
    )
) as v(module_number, slug, title, content_markdown, key_takeaways)
  on m.module_number = v.module_number
where c.slug = 'complete-networking-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  content_markdown = excluded.content_markdown,
  key_takeaways = excluded.key_takeaways,
  order_index = excluded.order_index;

-- ---------------------------------------------------------------------------
-- 2. Seed Dedicated Hands-On Labs for EVERY Module M01 - M12 (12 Labs Total)
--    Zero plaintext flags stored inside config JSONB; flags exist ONLY as
--    SHA-256 digests in public.labs.flag_sha256.
-- ---------------------------------------------------------------------------

insert into public.labs (module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256)
select m.id, v.slug, v.title, v.lab_type, v.instructions_markdown, v.config::jsonb, v.flag_sha256
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- M1: Topology & Enterprise Architecture (Quiz)
    (
      1,
      'lab-m01-topology-architecture',
      'Enterprise Architecture & DMZ Placement Quiz',
      'quiz',
      'Solve five plain-English design scenarios covering LAN/WAN/MAN scope, star vs. mesh topologies, the 3-tier Access/Distribution/Core model, and safe DMZ placement.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "m1q1",
            "topic": "DMZ Placement",
            "question": "A hospital plans to host an online appointment website that patients visit from the public internet. Where should that web server be placed?",
            "options": [
              "Inside the DMZ between the edge firewall and the private LAN",
              "On the same switch VLAN as payroll and patient databases",
              "Directly on a staff laptop plugged into Guest Wi-Fi"
            ],
            "correctIndex": 0,
            "explanation": "A DMZ acts like a supervised lobby: public visitors can reach the website while firewall rules block them from entering internal databases and staff computers."
          },
          {
            "id": "m1q2",
            "topic": "Network Scope",
            "question": "A university connects four campus buildings spread across the same city using leased dark fiber lines. Which network type best describes this layout?",
            "options": ["PAN", "MAN", "USB"],
            "correctIndex": 1,
            "explanation": "A MAN (Metropolitan Area Network) ties multiple buildings together across one city or campus region."
          },
          {
            "id": "m1q3",
            "topic": "3-Tier Design",
            "question": "In the 3-tier enterprise model, which layer provides the wall-jack ports where employee laptops, IP phones, and printers plug in directly?",
            "options": ["Core Layer", "Distribution Layer", "Access Layer"],
            "correctIndex": 2,
            "explanation": "The Access Layer connects end-user devices. Distribution gathers those switches and enforces policy, and Core moves heavy traffic fast between blocks."
          },
          {
            "id": "m1q4",
            "topic": "Topology Choice",
            "question": "Why do modern office floors favor a star topology over daisy-chaining every computer in one single line?",
            "options": [
              "A single broken cable only disconnects one desk instead of the whole floor",
              "Star topology removes the need for switches altogether",
              "Star topology uses no Ethernet cables"
            ],
            "correctIndex": 0,
            "explanation": "In a star layout, every device has its own run back to the central switch, isolating cable faults cleanly."
          },
          {
            "id": "m1q5",
            "topic": "Core Backbone",
            "question": "Two data-center core switches have dual fiber paths across different conduits so traffic survives a cable cut. Which topology concept does this add?",
            "options": ["Redundant mesh links", "Bus terminator", "Single-point ring"],
            "correctIndex": 0,
            "explanation": "Mesh links give backbone switches alternate physical routes so one damaged fiber cable cannot isolate the campus."
          }
        ]
      }',
      null
    ),

    -- M2: Packet Flow & Encapsulation (Matches existing slug lab-m02-packet-flow)
    (
      2,
      'lab-m02-packet-flow',
      'Trace a Web Request Step by Step',
      'packet_flow',
      'Walk through each step of wrapping and unwrapping data across the OSI and TCP/IP layers—from typing a web address on a laptop to arriving over copper or fiber.',
      '{
        "animation_type": "packet_flow",
        "steps": ["Application", "Transport", "Internet", "Network Access", "Wire"],
        "scenario": "http_request"
      }',
      null
    ),

    -- M3: ARP, MAC, IP & ICMP Trace (CLI Terminal)
    (
      3,
      'lab-m03-arp-icmp-trace',
      'Trace Local ARP, Ping & Gateway Hops',
      'cli_terminal',
      'Inspect a workstation diagnostic console to confirm its local ARP table, verify gateway reachability with ping, and trace the hop-1 gateway IP exiting to the internet. Assemble and submit the verification flag once all three checks pass.',
      '{
        "animation_type": "arp_resolution",
        "device": "workstation_diag",
        "console_name": "Desk-PC1 Diagnostic Console",
        "prompt_prefix": "Desk-PC1>",
        "privileged_prefix": "Desk-PC1#",
        "gateway_ip": "192.168.10.1",
        "suggested_commands": [
          "help",
          "show arp",
          "ping 192.168.10.1",
          "traceroute 8.8.8.8",
          "ipconfig",
          "clear"
        ],
        "objectives": [
          { "id": "arp", "command_match": "show arp", "label": "Run show arp to map local IP addresses to hardware MAC addresses" },
          { "id": "ping", "command_match": "ping", "label": "Run ping 192.168.10.1 to verify local gateway reachability" },
          { "id": "trace", "command_match": "traceroute", "label": "Run traceroute 8.8.8.8 to confirm Hop 1 gateway IP" }
        ],
        "command_responses": {
          "show arp": "Internet Address     Physical Address      Type\n192.168.10.1         d4:ca:6d:99:11:01     dynamic (Default Gateway)\n192.168.10.50        00:1a:2b:3c:4d:50     dynamic (Office Printer)\n\n[Note] ARP resolved the local MAC address for 192.168.10.1.",
          "arp -a": "Internet Address     Physical Address      Type\n192.168.10.1         d4:ca:6d:99:11:01     dynamic (Default Gateway)\n192.168.10.50        00:1a:2b:3c:4d:50     dynamic (Office Printer)\n\n[Note] ARP resolved the local MAC address for 192.168.10.1.",
          "ipconfig": "Ethernet adapter LAN0:\n  IPv4 Address. . . : 192.168.10.25\n  Subnet Mask . . . : 255.255.255.0\n  Default Gateway . : 192.168.10.1\n  MAC Address . . . : a4:5e:60:c1:22:09",
          "traceroute 8.8.8.8": "Tracing route to 8.8.8.8 over max 10 hops:\n  1   1 ms   192.168.10.1   (Local Default Gateway)\n  2   4 ms   203.0.113.1    (ISP Edge Router)\n  3  12 ms   198.51.100.14  (Upstream Peer)\n  4  19 ms   8.8.8.8\nTrace complete. Notice how the IP destination stayed 8.8.8.8 end to end."
        },
        "flag_instruction": "All checks complete. Form the flag by replacing dots in your verified Hop 1 gateway IP with underscores: ORION{GW_<GATEWAY_IP_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{GW_192_168_10_1}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M4: Cisco IOS Switch & VLAN Check (Matches existing slug lab-m04-cisco-vlan-cli)
    (
      4,
      'lab-m04-cisco-vlan-cli',
      'Create and Verify VLAN 10 in Cisco IOS',
      'cli_terminal',
      'Use safe Cisco IOS diagnostic commands to inspect interface status, locate the misassigned port for VLAN 10 (Office_Staff), confirm the routing table, and submit the lab verification flag.',
      '{
        "device": "cisco_ios",
        "console_name": "Core-SW1 Console",
        "prompt_prefix": "Core-SW1>",
        "privileged_prefix": "Core-SW1#",
        "target_vlan": 10,
        "target_name": "Office_Staff",
        "port": "FastEthernet0/1",
        "suggested_commands": [
          "help",
          "enable",
          "show ip interface brief",
          "show vlan brief",
          "show ip route",
          "clear"
        ],
        "objectives": [
          { "id": "ifbrief", "command_match": "show ip interface brief", "label": "Run show ip interface brief to verify interface status" },
          { "id": "vlan", "command_match": "show vlan brief", "label": "Run show vlan brief to inspect VLAN 10 (Office_Staff) and FastEthernet0/1" },
          { "id": "route", "command_match": "show ip route", "label": "Run show ip route to confirm the default gateway path" }
        ],
        "flag_instruction": "All checks complete. Assemble the verification flag using the target VLAN number you inspected: ORION{VLAN_<VLAN_ID>_READY}."
      }',
      encode(digest(convert_to('ORION{VLAN_10_READY}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M5: IPv4 CIDR Subnetting Explorer & Drill (Matches existing slug lab-m05-ipv4-subnetting)
    (
      5,
      'lab-m05-ipv4-subnetting',
      'Office IPv4 Subnetting Drill',
      'subnetting',
      'Use the visual 32-bit subnet explorer and complete the five-question head-office CIDR drill covering /24, /25, /26, /27, and /30 subnets.',
      '{
        "mode": "cidr",
        "cidrs": ["/24", "/25", "/26", "/27", "/30"],
        "questions_count": 5,
        "title": "Head Office CIDR Drill",
        "description": "Answer five everyday IPv4 subnetting questions. Score 80% or higher (4 of 5) to pass."
      }',
      null
    ),

    -- M6: STP, LACP EtherChannel & Port Security (Quiz)
    (
      6,
      'lab-m06-stp-port-security',
      'STP, EtherChannel LACP & Port Security Quiz',
      'quiz',
      'Troubleshoot five real-world Layer 2 switching scenarios covering STP Root Bridge elections, RSTP failover, LACP link bundling, and Port Security violations.',
      '{
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "m6q1",
            "topic": "STP Root Bridge",
            "question": "Two switches connect in a loop with default STP priority 32768. Switch A has MAC 00:01:AA:00:00:02 and Switch B has MAC 00:01:AA:00:00:01. Which switch becomes the Root Bridge?",
            "options": [
              "Switch B because it has the lower MAC address",
              "Switch A because it has the higher MAC address",
              "Neither switch—both reboot automatically"
            ],
            "correctIndex": 0,
            "explanation": "STP chooses the lowest Bridge ID: lowest Priority first, then lowest MAC address as the tiebreaker."
          },
          {
            "id": "m6q2",
            "topic": "EtherChannel LACP",
            "question": "You want two Gigabit links between switches to stay active together using open-standard LACP. Which channel-group mode should you configure on both ends?",
            "options": ["mode active on both ends", "mode passive on both ends", "mode off on both ends"],
            "correctIndex": 0,
            "explanation": "LACP active actively negotiates bundling. Two passive ends wait politely for each other forever and never form a bundle."
          },
          {
            "id": "m6q3",
            "topic": "Rapid STP",
            "question": "Why do modern campuses prefer Rapid STP (802.1w) over legacy STP (802.1D)?",
            "options": [
              "It converges in seconds after a link failure instead of 30 to 50 seconds",
              "It replaces IP addresses with MAC addresses",
              "It disables VLAN tagging across trunks"
            ],
            "correctIndex": 0,
            "explanation": "RSTP moves backup links into forwarding almost immediately after a primary link drops, minimizing user downtime."
          },
          {
            "id": "m6q4",
            "topic": "Port Security",
            "question": "A user unplugs an office printer and connects an unapproved home router into a wall jack with Port Security maximum 1 and violation shutdown. What happens to that switch port?",
            "options": [
              "It enters err-disabled state and shuts down until cleared by an admin",
              "It automatically creates a new guest VLAN",
              "It doubles port speed to 2 Gbps"
            ],
            "correctIndex": 0,
            "explanation": "The default shutdown violation mode disables the port immediately and logs a security alert so unauthorized gear cannot join."
          },
          {
            "id": "m6q5",
            "topic": "Layer 2 Loops",
            "question": "Why does an accidental cable loop between two switches crash a network so quickly when STP is disabled?",
            "options": [
              "Ethernet frames have no countdown timer (TTL), so broadcasts loop forever",
              "Copper cables overheat in two seconds",
              "DHCP stops offering subnet masks"
            ],
            "correctIndex": 0,
            "explanation": "Unlike IP packets, Layer 2 frames lack a TTL field. Without STP blocking one side, broadcasts multiply endlessly."
          }
        ]
      }',
      null
    ),

    -- M7: Static & Default Routing Diagnosis (CLI Terminal)
    (
      7,
      'lab-m07-static-default-routing',
      'Diagnose a Missing Default Route',
      'cli_terminal',
      'Branch staff can reach local office resources, but cannot reach 8.8.8.8 on the internet. Inspect the router interfaces, routing table, and ping tests to identify the ISP next-hop IP missing from the default route.',
      '{
        "device": "cisco_ios",
        "console_name": "Branch-R1 Console",
        "prompt_prefix": "Branch-R1>",
        "privileged_prefix": "Branch-R1#",
        "suggested_commands": [
          "help",
          "enable",
          "show ip interface brief",
          "show ip route",
          "show running-config",
          "ping 8.8.8.8",
          "clear"
        ],
        "objectives": [
          { "id": "route", "command_match": "show ip route", "label": "Run show ip route to verify whether a 0.0.0.0/0 default route exists" },
          { "id": "ping", "command_match": "ping", "label": "Run ping 8.8.8.8 to confirm internet traffic fails without a default route" },
          { "id": "config", "command_match": "show running-config", "label": "Run show running-config to spot the documented ISP next-hop gateway" }
        ],
        "command_responses": {
          "show ip interface brief": "Interface              IP-Address      OK? Method Status   Protocol\nGigabitEthernet0/0     192.168.30.1    YES manual up       up\nGigabitEthernet0/1     203.0.113.2     YES manual up       up\n\n[Note] WAN link is 203.0.113.0/30. Local interface is .2; peer ISP edge is .1.",
          "show ip route": "Codes: C - connected, S - static, * - candidate default\nGateway of last resort is not set\n\nC    192.168.30.0/24 is directly connected, GigabitEthernet0/0\nC    203.0.113.0/30 is directly connected, GigabitEthernet0/1\n\n[Finding] No static default route (0.0.0.0/0) is installed!",
          "show running-config": "hostname Branch-R1\n!\ninterface GigabitEthernet0/1\n description Uplink to ISP-GW 203.0.113.1\n ip address 203.0.113.2 255.255.255.252\n!\n! Missing: ip route 0.0.0.0 0.0.0.0 203.0.113.1",
          "ping 8.8.8.8": "Sending 5, 100-byte ICMP Echos to 8.8.8.8, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5) - No gateway of last resort in routing table."
        },
        "flag_instruction": "Root cause confirmed: missing default route. Assemble the flag using the ISP next-hop IP with underscores: ORION{ROUTE_<ISP_GW_WITH_UNDERSCORES>}."
      }',
      encode(digest(convert_to('ORION{ROUTE_203_0_113_1}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M8: OSPF, EIGRP & BGP Dynamic Routing (Quiz)
    (
      8,
      'lab-m08-ospf-eigrp-routing',
      'OSPF, EIGRP & BGP Routing Decisions Quiz',
      'quiz',
      'Apply OSPF Area 0, Router ID, DR/BDR, Administrative Distance, EIGRP backup path, and BGP concepts across five practical engineering scenarios.',
      '{
        "animation_type": "ospf_routing",
        "passing_score": 80,
        "questions_count": 5,
        "questions": [
          {
            "id": "m8q1",
            "topic": "Longest Prefix vs AD",
            "question": "A router learns 10.50.0.0/24 via Static (AD 1) and 10.50.0.128/25 via OSPF (AD 110). Which route is used for a packet going to 10.50.0.140?",
            "options": [
              "The OSPF /25 route because it is a more specific prefix match",
              "The Static /24 route because AD 1 always overrides prefix length",
              "The packet is split evenly between both routes"
            ],
            "correctIndex": 0,
            "explanation": "Routers always apply Longest Prefix Match first. Administrative Distance only breaks ties between two identical prefixes."
          },
          {
            "id": "m8q2",
            "topic": "OSPF Cost",
            "question": "Two paths reach the data center in OSPF: Path A uses 10 Gbps fiber, and Path B uses 100 Mbps copper. Which path does OSPF prefer?",
            "options": [
              "Path A because higher bandwidth produces a lower OSPF cost",
              "Path B because OSPF only counts hops like RIPv2",
              "Whichever interface number is smaller"
            ],
            "correctIndex": 0,
            "explanation": "OSPF calculates cost from bandwidth (higher speed = lower cost), steering traffic onto faster fiber automatically."
          },
          {
            "id": "m8q3",
            "topic": "OSPF Area Design",
            "question": "When splitting a large campus OSPF deployment into Areas 0, 10, and 20, which rule must be followed?",
            "options": [
              "Every non-backbone area must connect to Area 0 (the backbone)",
              "Area 10 and Area 20 must ignore Area 0 completely",
              "Only one router is allowed in Area 0"
            ],
            "correctIndex": 0,
            "explanation": "Area 0 is the central OSPF backbone. Non-backbone areas exchange inter-area routes through ABRs connected to Area 0."
          },
          {
            "id": "m8q4",
            "topic": "DR / BDR Election",
            "question": "Why do OSPF routers on a shared Ethernet switch segment elect a DR and BDR?",
            "options": [
              "To prevent duplicate routing floods by reporting updates through one coordinator",
              "To assign DHCP addresses to employee laptops",
              "To replace NAT on the internet link"
            ],
            "correctIndex": 0,
            "explanation": "Electing a Designated Router and Backup DR cuts down unnecessary neighbor chatter from every router talking to every other router."
          },
          {
            "id": "m8q5",
            "topic": "BGP vs OSPF",
            "question": "Which protocol connects independent ISPs, universities, and cloud providers (Autonomous Systems) across the global internet?",
            "options": ["BGP", "RIPv2", "ARP"],
            "correctIndex": 0,
            "explanation": "BGP (Border Gateway Protocol) links separate Autonomous Systems globally using routing policies rather than just link cost."
          }
        ]
      }',
      null
    ),

    -- M9: VLSM Subnet Design & HSRP Redundancy (Subnetting Workbench)
    (
      9,
      'lab-m09-vlsm-hsrp-design',
      'VLSM Campus Plan & HSRP Gateway Drill',
      'subnetting',
      'Design right-sized VLSM subnets inside 192.168.40.0/24 from largest department to smallest, then verify HSRP Active/Standby gateway behavior.',
      '{
        "mode": "vlsm",
        "cidrs": ["/25", "/27", "/28", "/30"],
        "title": "VLSM & HSRP Design Drill",
        "description": "Allocate 192.168.40.0/24 without overlap: Staff (100 hosts), Servers (25 hosts), Wi-Fi (12 hosts), and a router link (2 routers), then check HSRP failover rules.",
        "questions": [
          {
            "id": "vlsm-staff-cidr",
            "cidrBlock": "192.168.40.0/24 -> Staff (100 hosts)",
            "prompt": "What is the tightest CIDR prefix (example: /25) that fits 100 staff devices?",
            "answer": "/25",
            "placeholder": "Example: /25",
            "explanation": "A /25 offers 128 total addresses and 126 usable hosts—enough for 100 staff devices with room to grow, without wasting a full /24."
          },
          {
            "id": "vlsm-servers-net",
            "cidrBlock": "Next block -> Servers (25 hosts)",
            "prompt": "Right after 192.168.40.0/25 (.0-.127), what is the network address of the /27 server subnet?",
            "answer": "192.168.40.128",
            "placeholder": "Example: 192.168.40.128",
            "explanation": "Because the Staff /25 ends at .127 broadcast, the Servers /27 (30 usable hosts) starts cleanly at 192.168.40.128 (.128-.159)."
          },
          {
            "id": "vlsm-wifi-bcast",
            "cidrBlock": "Next block -> Wi-Fi (12 hosts, /28)",
            "prompt": "What is the broadcast address of the Conference Wi-Fi block 192.168.40.160/28?",
            "answer": "192.168.40.175",
            "placeholder": "Example: 192.168.40.175",
            "explanation": "A /28 holds 16 addresses (14 usable). Starting at .160, the range spans .160 through .175, making .175 the broadcast address."
          },
          {
            "id": "vlsm-wan-mask",
            "cidrBlock": "Final block -> Router Link (2 routers)",
            "prompt": "What dotted-decimal subnet mask fits a point-to-point /30 link (192.168.40.176/30)?",
            "answer": "255.255.255.252",
            "placeholder": "Example: 255.255.255.252",
            "explanation": "A /30 leaves 2 host bits (block size 4, 2 usable router IPs). 256 - 4 = 252, giving 255.255.255.252."
          },
          {
            "id": "hsrp-priority",
            "cidrBlock": "HSRP Gateway Redundancy",
            "prompt": "Router A has HSRP priority 110 with preempt; Router B has default priority 100. Which router is Active (type A or B)?",
            "answer": "A",
            "placeholder": "Example: A",
            "explanation": "Unlike STP, HSRP picks the HIGHEST priority as Active. Router A (110) leads during normal operation and reclaims control after rebooting thanks to preempt."
          }
        ]
      }',
      null
    ),

    -- M10: DHCP DORA & NAT/PAT Walkthrough (Packet Flow Simulator)
    (
      10,
      'lab-m10-dhcp-nat-pat',
      'DHCP DORA & NAT/PAT Translation Walkthrough',
      'packet_flow',
      'Step through the 4-step DHCP DORA lease process (including relay across VLANs) and watch how PAT lets hundreds of office devices share one public IP using unique ports.',
      '{
        "animation_type": "dhcp_nat",
        "scenarios": [
          {
            "id": "dhcp_dora",
            "title": "DHCP 4-Step DORA Lease",
            "subtitle": "How a new laptop receives an IP, mask, gateway, and DNS automatically.",
            "stages": [
              {
                "step": 1,
                "layerTitle": "D — Discover",
                "location": "New Laptop -> Local LAN",
                "summary": "The laptop has no IP yet (0.0.0.0), so it broadcasts UDP port 67 asking every listener: Is there a DHCP server on this subnet?",
                "headers": [
                  { "label": "DHCP Message", "detail": "DISCOVER (Looking for server)", "emphasis": "cobalt" },
                  { "label": "Source / Dest", "detail": "0.0.0.0:68 -> 255.255.255.255:67", "emphasis": "slate" }
                ]
              },
              {
                "step": 2,
                "layerTitle": "Optional Relay Hop",
                "location": "Router (ip helper-address)",
                "summary": "If the DHCP server lives in VLAN 100, the router catches the broadcast and forwards it directly as a unicast packet to 10.0.100.10.",
                "headers": [
                  { "label": "Relay Forward", "detail": "Src 192.168.10.1 -> Dst 10.0.100.10", "emphasis": "cobalt" },
                  { "label": "Origin Subnet", "detail": "giaddr = 192.168.10.1 (picks right pool)", "emphasis": "neutral" }
                ]
              },
              {
                "step": 3,
                "layerTitle": "O — Offer",
                "location": "DHCP Server -> Laptop",
                "summary": "The server checks excluded addresses, picks a free IP (192.168.10.50), and proposes a lease with mask, default gateway, and DNS.",
                "headers": [
                  { "label": "DHCP Message", "detail": "OFFER 192.168.10.50/24", "emphasis": "cobalt" },
                  { "label": "Options Included", "detail": "GW .1 | DNS 1.1.1.1 | Lease 8h", "emphasis": "slate" }
                ]
              },
              {
                "step": 4,
                "layerTitle": "R — Request",
                "location": "Laptop -> DHCP Server",
                "summary": "If two DHCP servers replied, this message politely confirms which offer the laptop chose so the other server puts its IP back in the pool.",
                "headers": [
                  { "label": "DHCP Message", "detail": "REQUEST 192.168.10.50", "emphasis": "cobalt" },
                  { "label": "Status", "detail": "Waiting for final confirmation", "emphasis": "neutral" }
                ]
              },
              {
                "step": 5,
                "layerTitle": "A — Acknowledge",
                "location": "DHCP Server -> Laptop",
                "summary": "The server records the MAC-to-IP binding and sends ACK. The laptop activates 192.168.10.50 and can now browse immediately.",
                "headers": [
                  { "label": "DHCP Message", "detail": "ACK (Lease Active)", "emphasis": "cobalt" },
                  { "label": "Binding Saved", "detail": "192.168.10.50 bound for 8 hours", "emphasis": "slate" }
                ]
              }
            ]
          },
          {
            "id": "pat_overload",
            "title": "PAT (NAT Overload) Sharing One Public IP",
            "subtitle": "Watch how two laptops share 203.0.113.10 using unique port numbers.",
            "stages": [
              {
                "step": 1,
                "layerTitle": "Laptop A Sends HTTPS Request",
                "location": "Inside Office LAN",
                "summary": "Laptop A (192.168.10.25) opens a website using random source port 51422 toward destination port 443.",
                "headers": [
                  { "label": "Private Source", "detail": "192.168.10.25:51422", "emphasis": "cobalt" },
                  { "label": "Public Dest", "detail": "93.184.216.34:443", "emphasis": "slate" }
                ]
              },
              {
                "step": 2,
                "layerTitle": "Edge Router Rewrites Source",
                "location": "PAT Translation Table",
                "summary": "Private IPs cannot cross the internet. The router swaps 192.168.10.25 for its public WAN IP 203.0.113.10 and remembers port 51422 in the NAT table.",
                "headers": [
                  { "label": "Inside Local", "detail": "192.168.10.25:51422", "emphasis": "neutral" },
                  { "label": "Inside Global", "detail": "203.0.113.10:40001 (mapped)", "emphasis": "cobalt" }
                ]
              },
              {
                "step": 3,
                "layerTitle": "Laptop B Joins Simultaneously",
                "location": "PAT Translation Table",
                "summary": "Laptop B (192.168.10.26) happens to pick the same port 51422! The router assigns a different public port (40002) so neither user collides.",
                "headers": [
                  { "label": "Laptop A Entry", "detail": ".25:51422 <-> 203.0.113.10:40001", "emphasis": "neutral" },
                  { "label": "Laptop B Entry", "detail": ".26:51422 <-> 203.0.113.10:40002", "emphasis": "cobalt" }
                ]
              },
              {
                "step": 4,
                "layerTitle": "Replies Return to the Right Laptop",
                "location": "Edge Router Inbound",
                "summary": "When the web server replies to 203.0.113.10:40002, the router looks up port 40002 and hands the reply exclusively back to Laptop B.",
                "headers": [
                  { "label": "Incoming Reply", "detail": "Dst 203.0.113.10:40002", "emphasis": "slate" },
                  { "label": "Delivered To", "detail": "192.168.10.26:51422 (Laptop B)", "emphasis": "cobalt" }
                ]
              }
            ]
          }
        ],
        "concept_questions": [
          {
            "id": "dq1",
            "question": "Which command lets a router forward DHCP broadcasts from VLAN 20 to a central server in VLAN 100?",
            "options": ["ip helper-address 10.0.100.10", "spanning-tree portfast", "switchport mode access"],
            "correctIndex": 0,
            "explanation": "Routers block broadcasts by default. ip helper-address converts DHCP broadcasts into unicast packets sent straight to the server."
          },
          {
            "id": "dq2",
            "question": "What is the exact order of the four DHCP lease messages?",
            "options": ["Offer, Discover, Request, Acknowledge", "Discover, Offer, Request, Acknowledge", "Request, Discover, Acknowledge, Offer"],
            "correctIndex": 1,
            "explanation": "DORA stands for Discover, Offer, Request, Acknowledge."
          },
          {
            "id": "dq3",
            "question": "How does PAT keep two laptops separated when both share a single public IPv4 address?",
            "options": ["By assigning each conversation a unique port number in the NAT table", "By turning off TCP", "By switching laptops to MAC-only browsing"],
            "correctIndex": 0,
            "explanation": "PAT tracks each inside-local IP and port against a unique inside-global port number so replies always go to the right laptop."
          }
        ]
      }',
      null
    ),

    -- M11: Access Control Lists & Wildcard Filtering (Matches existing slug lab-m11-acl-firewall-ctf)
    (
      11,
      'lab-m11-acl-firewall-ctf',
      'Challenge: Fix the Blocked Web Server ACL',
      'ctf',
      'Review an extended Access Control List (ACL 110) that accidentally drops secure HTTPS visitors because of the implicit deny rule. Insert the missing permit rule at Rule #15, verify HTTPS access is restored, and submit the recovered flag.',
      '{
        "mode": "acl_tester",
        "difficulty": "beginner",
        "hint": "Check the TCP port used by secure HTTPS websites and insert a permit rule before Rule #20.",
        "table_title": "Current Firewall Rules (ACL 110 — Inbound on Edge Interface)",
        "rules": [
          { "number": "10", "action": "permit", "protocol": "tcp", "port": "80 (HTTP)", "effect": "Unencrypted web traffic allowed", "tone": "verified" },
          { "number": "20", "action": "deny", "protocol": "ip", "port": "any", "effect": "Blocks HTTPS visitors (deny-all line)", "tone": "amber" }
        ],
        "rule_tester": {
          "title": "Test a Missing Rule (Inserted at Rule #15)",
          "subtitle": "Build the rule that lets secure web visitors reach the server.",
          "expected_action": "permit",
          "expected_protocol": "tcp",
          "expected_port": "443",
          "success_message": "HTTPS traffic restored (HTTP 200 OK). Assemble the flag in uppercase as ORION{<ACTION>_<PROTOCOL>_<PORT>}.",
          "failure_message": "Connection still blocked. Make sure your rule permits TCP traffic on port 443 before the deny-all line."
        },
        "hints": [
          "Check the TCP port used by HTTPS and watch for the implicit deny.",
          "Regular HTTP uses TCP port 80. Secure HTTPS traffic requires TCP port 443.",
          "Test permit + tcp + 443 at Rule #15, then format those three parts inside ORION{...} in uppercase."
        ]
      }',
      encode(digest(convert_to('ORION{PERMIT_TCP_443}', 'UTF8'), 'sha256'), 'hex')
    ),

    -- M12: DNS, NTP, SNMP & Syslog Incident Triage (CTF)
    (
      12,
      'lab-m12-dns-ntp-monitoring',
      'Challenge: Pinpoint the Failing Monitoring Service',
      'ctf',
      'Inspect the morning SNMP, NTP, and Syslog dashboard snapshot below. One core service fell out of sync and triggered cascading certificate and log-order warnings. Identify the failing service and IP address, verify your diagnosis, and submit the incident flag.',
      '{
        "mode": "log_triage",
        "difficulty": "beginner",
        "hint": "Look for the server with CRITICAL clock drift and Stratum 16 status.",
        "table_title": "Core Services Health Snapshot (08:15 UTC)",
        "alerts": [
          { "host": "10.0.20.11", "service": "DNS", "status": "HEALTHY", "metric": "Lookup 9ms | 0% loss", "tone": "verified", "note": "Normal baseline (8-12ms)" },
          { "host": "10.0.20.12", "service": "DHCP", "status": "HEALTHY", "metric": "Pool 42% used", "tone": "verified", "note": "DORA leases active" },
          { "host": "10.0.20.14", "service": "NTP", "status": "CRITICAL", "metric": "Clock drift +184s | Stratum 16", "tone": "amber", "note": "Syslog timestamps out of order; TLS warnings" },
          { "host": "10.0.20.15", "service": "SNMP", "status": "WARNING", "metric": "Skewed trap time", "tone": "neutral", "note": "Downstream symptom of upstream clock drift" }
        ],
        "diagnosis": {
          "title": "Confirm Root Cause",
          "subtitle": "Pick the failing core service and its IP address from the snapshot above.",
          "service_options": ["DNS", "DHCP", "NTP", "SNMP"],
          "host_options": ["10.0.20.11", "10.0.20.12", "10.0.20.14", "10.0.20.15"],
          "expected_service": "NTP",
          "expected_host": "10.0.20.14",
          "success_message": "Root cause confirmed: NTP clock drift on 10.0.20.14 (Stratum 16 unsynchronized). Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.",
          "failure_message": "Not the root cause. Look for the CRITICAL server reporting Stratum 16 and +184s drift."
        },
        "hints": [
          "SNMP is only complaining about skewed trap timestamps—that is a symptom, not the root cause.",
          "Stratum 16 in NTP means a clock server has lost synchronization with its reference source.",
          "Combine the root-cause service name and its IP with underscores inside ORION{...}."
        ]
      }',
      encode(digest(convert_to('ORION{NTP_10_0_20_14}', 'UTF8'), 'sha256'), 'hex')
    )
) as v(module_number, slug, title, lab_type, instructions_markdown, config, flag_sha256)
  on m.module_number = v.module_number
where c.slug = 'complete-networking-mastery'
on conflict (slug) do update set
  module_id = excluded.module_id,
  title = excluded.title,
  lab_type = excluded.lab_type,
  instructions_markdown = excluded.instructions_markdown,
  config = excluded.config,
  flag_sha256 = excluded.flag_sha256;

commit;
