-- OrionCampus Complete Networking Course Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT ... DO UPDATE).
-- Populates 1 flagship course, 8 phases, 23 modules, 23 plain-English lessons, and 5 starter labs.

begin;

set local search_path = public, extensions;

-- ---------------------------------------------------------------------------
-- 1. Ensure Networking Sector Exists & Upsert Flagship Course
-- ---------------------------------------------------------------------------

insert into public.sectors (slug, title, subtitle, status, display_order)
values (
  'networking',
  'Networking',
  'How devices connect, address each other, and move data reliably across local networks and the internet.',
  'active',
  1
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  status = excluded.status,
  display_order = excluded.display_order;

insert into public.courses (sector_id, slug, title, description, level_range, is_published)
select
  s.id,
  'complete-networking-mastery',
  'Complete Networking Mastery: Zero to Advanced',
  'One clear, step-by-step course that takes you from zero networking experience to enterprise Cisco switching and routing, MikroTik ISP setups, network automation, and cloud networking. Every lesson uses plain English and everyday analogies.',
  'Zero to Advanced',
  true
from public.sectors s
where s.slug = 'networking'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  description = excluded.description,
  level_range = excluded.level_range,
  is_published = excluded.is_published;

-- ---------------------------------------------------------------------------
-- 2. All 23 Modules Across 8 Phases
-- ---------------------------------------------------------------------------

insert into public.modules (course_id, phase_title, module_number, title, summary, estimated_minutes)
select c.id, v.phase_title, v.module_number, v.title, v.summary, v.estimated_minutes
from public.courses c
cross join (
  values
    -- Phase 1: Networking Foundations
    ('Phase 1: Networking Foundations', 1, 'Network Architecture', 'Understand LAN, WAN, MAN, and WLAN networks, physical layouts, 3-tier enterprise design, and why companies use a DMZ.', 40),
    ('Phase 1: Networking Foundations', 2, 'How Data Travels', 'Learn the OSI and TCP/IP step-by-step models, how messages are wrapped for delivery, and when to use copper or fiber cables.', 45),
    ('Phase 1: Networking Foundations', 3, 'Network Addressing & Packet Delivery', 'See the difference between MAC and IP addresses, public vs private IPv4 ranges, and how ARP and ICMP keep devices talking.', 45),

    -- Phase 2: Switching Operations
    ('Phase 2: Switching Operations', 4, 'Switching Basics & Cisco IOS', 'Learn how switches build MAC address tables, forward traffic smoothly, split offices with VLANs, and run basic Cisco IOS commands.', 50),
    ('Phase 2: Switching Operations', 5, 'Inter-VLAN Communication & IPv4 Subnetting', 'Connect separate VLANs with 802.1Q trunks and Router-on-a-Stick, then divide IPv4 networks cleanly using CIDR subnetting.', 60),
    ('Phase 2: Switching Operations', 6, 'Advanced Switching & Layer 2 Redundancy', 'Stop network loops with STP, combine links with EtherChannel LACP, and lock down unused switch ports with Port Security.', 50),

    -- Phase 3: Routing Operations
    ('Phase 3: Routing Operations', 7, 'Routing Fundamentals', 'Understand how routers choose paths using static and default routes, plus the key difference between RIPv2 and smarter routing.', 45),
    ('Phase 3: Routing Operations', 8, 'Dynamic Routing Protocols', 'Explore OSPF Router ID, DR/BDR elections, and cost, alongside EIGRP fundamentals and how BGP connects the wider internet.', 55),
    ('Phase 3: Routing Operations', 9, 'Advanced Routing & VLSM Design', 'Keep gateways alive with FHRP/HSRP failover, size networks efficiently with VLSM instead of FLSM, and plan city-scale MAN designs.', 55),

    -- Phase 4: Network Services, ACLs & Monitoring
    ('Phase 4: Network Services, ACLs & Monitoring', 10, 'DHCP, NAT & PAT', 'Follow the four-step DHCP DORA process, relay requests across routers, and share one public IP with many devices using NAT and PAT.', 50),
    ('Phase 4: Network Services, ACLs & Monitoring', 11, 'Access Control Lists', 'Write wildcard masks, build Standard and Extended ACLs to filter traffic by IP or port, and place rules where they work best.', 50),
    ('Phase 4: Network Services, ACLs & Monitoring', 12, 'Network Services & Monitoring', 'Learn how DNS, FTP, NTP, and SNMP support daily operations, and how baselines and threshold alerts spot slowdowns early.', 45),

    -- Phase 5: Network Security Essentials
    ('Phase 5: Network Security Essentials', 13, 'Network Security Fundamentals', 'Separate threats, risks, and vulnerabilities in plain language, and understand firewalls, IDS vs IPS, and SIEM dashboards.', 45),
    ('Phase 5: Network Security Essentials', 14, 'Device Hardening & Access Control', 'Replace unsafe Telnet with SSH, secure device passwords, and centralize staff logins using AAA with TACACS+ and RADIUS.', 50),

    -- Phase 6: Automation, SDN & Troubleshooting
    ('Phase 6: Automation, SDN & Troubleshooting', 15, 'Network Automation & SDN', 'See how control and data planes split apart in Software-Defined Networking and push repeatable changes with Python and Netmiko.', 50),
    ('Phase 6: Automation, SDN & Troubleshooting', 16, 'Structured Troubleshooting & Career Readiness', 'Use a calm step-by-step Layer 2 and Layer 3 checklist, essential show/debug commands, and learn how NOC teams operate.', 55),

    -- Phase 7: MikroTik & ISP Networking
    ('Phase 7: MikroTik & ISP Networking', 17, 'MikroTik RouterOS Fundamentals', 'Navigate Winbox, WebFig, and the CLI, set up interfaces, compare bridge and switch modes, and assign IP addresses and gateways.', 50),
    ('Phase 7: MikroTik & ISP Networking', 18, 'ISP-Style Routing, NAT & PPPoE', 'Configure Src-NAT masquerade for subscriber internet access and run a PPPoE server with profiles, IP pools, and client accounts.', 55),
    ('Phase 7: MikroTik & ISP Networking', 19, 'Bandwidth Management & QoS', 'Control download and upload speeds fairly using Simple Queues, PCQ fair sharing, Mangle rules, and Queue Trees.', 50),
    ('Phase 7: MikroTik & ISP Networking', 20, 'Wireless & Captive Portal Hotspot', 'Pick clean wireless channels, lock down Wi-Fi security, set up AP Bridge mode, and build a guest login Hotspot portal.', 45),
    ('Phase 7: MikroTik & ISP Networking', 21, 'Advanced ISP Concepts', 'Keep an ISP online with Multi-WAN load balancing and automatic failover, plus VLANs and OSPF routing on MikroTik RouterOS.', 55),

    -- Phase 8: Hybrid Capstone & Cloud Networking
    ('Phase 8: Hybrid Capstone & Cloud Networking', 22, 'Hybrid Enterprise + ISP Capstone', 'Connect a Cisco enterprise core to a MikroTik ISP edge router and verify traffic end to end with structured checks.', 60),
    ('Phase 8: Hybrid Capstone & Cloud Networking', 23, 'Cloud Networking', 'Map your campus skills directly to AWS VPC, Azure VNet, subnets, route tables, NAT gateways, security rules, and Site-to-Site VPNs.', 55)
) as v(phase_title, module_number, title, summary, estimated_minutes)
where c.slug = 'complete-networking-mastery'
on conflict (course_id, module_number) do update set
  phase_title = excluded.phase_title,
  title = excluded.title,
  summary = excluded.summary,
  estimated_minutes = excluded.estimated_minutes;

-- ---------------------------------------------------------------------------
-- 3. All 23 Plain-English Lessons
-- ---------------------------------------------------------------------------

insert into public.lessons (module_id, slug, title, content_markdown, key_takeaways, order_index)
select m.id, v.slug, v.title, v.content_markdown, v.key_takeaways::jsonb, 1
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    -- Module 1
    (
      1,
      'm01-network-architecture',
      'Network Architecture: From Home Wi-Fi to Enterprise Campuses',
      $md$## Real-World Analogy

Think of a computer network like a city road system. Your driveway and living room are your home network. Roads linking buildings across town form a city network. Highways connecting distant cities act like the wide area network that carries traffic across countries.

## Network Sizes Made Simple

- **LAN (Local Area Network):** Devices connected inside one home, classroom, or office building.
- **WLAN (Wireless LAN):** A LAN that uses Wi-Fi radio waves instead of cables so phones and laptops can roam freely.
- **MAN (Metropolitan Area Network):** Multiple buildings in the same city linked together, such as a university campus or bank branches.
- **WAN (Wide Area Network):** Long-distance links connecting offices in different cities or countries, usually provided by telecom companies.

## Physical Shapes (Topologies)

Most modern offices use a **star topology**: every computer plugs into one central switch. If a single laptop cable breaks, nobody else loses internet. Large backbones also add **mesh links** so traffic has a backup road if a cable gets cut.

## The 3-Tier Enterprise Design and DMZ

Big companies organize switches into three clear jobs:

1. **Access Layer:** Where laptops, printers, and phones plug in.
2. **Distribution Layer:** Gathers traffic from many access switches and applies rules.
3. **Core Layer:** Moves large amounts of data quickly between floors or data centers.

When a company hosts a public website, it places that server inside a **DMZ (Demilitarized Zone)**—a supervised front lobby between the internet and the private office. Visitors can reach the website without ever walking into payroll or employee files.

```text
Internet --> Firewall --> [ DMZ: Public Web Server ]
                      \-> [ Core -> Distribution -> Access -> Office PCs ]
```

Take a moment to look at your own home or workplace today: your router combines access, basic switching, and a doorway to your ISP's WAN.$md$,
      '["LAN covers one building, WLAN adds Wi-Fi, MAN spans a city, and WAN connects distant locations.","Star topology keeps one broken cable from bringing down an entire office.","The 3-tier model splits work into Access, Distribution, and Core layers for easier growth.","A DMZ isolates public-facing servers so outsiders cannot reach private internal devices."]'
    ),

    -- Module 2
    (
      2,
      'm02-how-data-travels',
      'How Data Travels: OSI, TCP/IP, Encapsulation, and Cabling',
      $md$## Real-World Analogy

Imagine mailing a fragile mug to a friend. You write a note, wrap the mug in bubble wrap, place it in a box, write the street address, and hand it to a postal truck. Each person along the route only checks their own label. Networks move messages the exact same way.

## Two Maps for the Same Journey

Engineers use two checklists to explain network communication:

| Step | TCP/IP Model | OSI Model | Plain-English Job |
| --- | --- | --- | --- |
| Top | Application | Application, Presentation, Session | Creates the web page, email, or chat message |
| Middle | Transport | Transport (Layer 4) | Splits data into pieces and chooses TCP (reliable) or UDP (fast) |
| Routing | Internet | Network (Layer 3) | Adds source and destination IP addresses for long trips |
| Local | Network Access | Data Link (Layer 2) & Physical (Layer 1) | Adds local MAC addresses and turns bits into signals on wire or air |

## Wrapping and Unwrapping (Encapsulation)

When you open a website, your message moves down the list and picks up wrappers—this is called **encapsulation**. A **segment** gains an IP header to become a **packet**, then gains a local header to become a **frame**, and finally becomes raw **bits** on a wire. At the destination, the receiving device unwraps each layer in reverse order (**decapsulation**).

## Copper vs. Fiber Cabling

- **Copper (Twisted Pair, such as Cat6):** Carries electrical signals. Affordable and ideal for connecting office desks up to 100 meters.
- **Fiber Optic:** Carries pulses of light through thin glass strands. Immune to electrical interference and able to travel kilometers between buildings or ISP hubs at very high speed.

```text
Send:    Data -> Segment (TCP) -> Packet (IP) -> Frame (MAC) -> Bits (Wire/Light)
Receive: Bits -> Frame -> Packet -> Segment -> Readable Web Page
```$md$,
      '["The OSI (7-layer) and TCP/IP (4-layer) models describe the exact same message journey in different detail.","TCP focuses on reliable delivery, while UDP focuses on speed for voice and live video.","Encapsulation wraps data in headers on the way out; decapsulation strips them on arrival.","Use Cat6 copper for short desk runs under 100 meters and fiber optic cables for long, fast backbone links."]'
    ),

    -- Module 3
    (
      3,
      'm03-network-addressing-and-packet-delivery',
      'Network Addressing & Packet Delivery: MAC, IP, ARP, and ICMP',
      $md$## Real-World Analogy

Your full legal name stays with you wherever you move, just like a device's hardware **MAC address**. Your street mailing address changes when you move to a new apartment, just like an **IP address** changes when your laptop joins a different Wi-Fi network.

## MAC vs. IPv4 Addresses

- **MAC Address (Layer 2):** A permanent 48-bit identifier printed into a network card, such as `A4:5E:60:C1:22:09`. It only matters inside the local network segment.
- **IPv4 Address (Layer 3):** A logical 32-bit address written as four numbers from 0 to 255, such as `192.168.10.25`. Routers read IP addresses to carry traffic across networks.

## Public vs. Private IPv4 Ranges

Because the world ran low on IPv4 addresses, homes and offices reuse **private addresses** inside their own walls:

- `10.0.0.0` to `10.255.255.255`
- `172.16.0.0` to `172.31.255.255`
- `192.168.0.0` to `192.168.255.255`

Private addresses cannot travel directly across the public internet. Your router swaps them for a **public IP** assigned by your ISP.

## How ARP and ICMP Help

When your laptop knows a printer's IP (`192.168.1.50`) but not its MAC address, it shouts across the local network using **ARP (Address Resolution Protocol)**: "Who owns `192.168.1.50`?" The printer replies with its MAC address, and your laptop saves it briefly in its ARP cache.

**ICMP** sends simple status messages instead of user files. The familiar `ping` command uses ICMP Echo Requests to check if another device is reachable and how fast it answers:

```text
ping 192.168.1.1
Reply from 192.168.1.1: bytes=32 time=2ms TTL=64
```$md$,
      '["MAC addresses identify hardware locally, while IPv4 addresses locate devices across routed networks.","Private IP ranges (10.x, 172.16-31.x, 192.168.x) are reused freely inside homes and offices.","ARP translates a known local IP address into its matching hardware MAC address.","ICMP powers diagnostic tools like ping to test reachability and delay."]'
    ),

    -- Module 4
    (
      4,
      'm04-switching-basics-and-cisco-ios',
      'Switching Basics & Cisco IOS: MAC Tables and VLANs',
      $md$## Real-World Analogy

A network switch works like a sharp office receptionist. On day one, the receptionist does not know which desk belongs to whom, so they ask everyone. Once someone answers from Desk 4, the receptionist writes it in a notebook so future calls go straight to Desk 4.

## MAC Tables and Frame Forwarding

A switch listens to the **source MAC address** of every arriving frame and records which physical port it came from. When sending a frame:

1. **Known Destination:** Sent out only the matching port.
2. **Unknown Destination or Broadcast:** Flooded out all other ports in the same group so the right device can reply.

## Why VLANs Matter

A **VLAN (Virtual LAN)** splits one physical switch into separate, isolated mini-networks. Staff in Accounting and visitors on Guest Wi-Fi can plug into the exact same switch while staying completely separated for safety and less background noise.

You can also assign a **Management SVI (Switch Virtual Interface)** so engineers can manage the switch remotely over IP without walking to the wiring closet.

## First Steps in Cisco IOS

Cisco switches use three common command modes: User EXEC (`>`), Privileged EXEC (`#`), and Global Configuration (`(config)#`). Here is how you create VLAN 10 and give it a clear name:

```text
Switch> enable
Switch# configure terminal
Switch(config)# vlan 10
Switch(config-vlan)# name Office_Staff
Switch(config-vlan)# exit
Switch(config)# interface fastEthernet 0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config-if)# end
Switch# show vlan brief
```

Always run `copy running-config startup-config` when you finish so your changes survive a power restart.$md$,
      '["Switches learn where devices live by recording source MAC addresses and port numbers in a MAC table.","VLANs divide one physical switch into separate virtual networks for security and cleaner traffic.","A management SVI gives a switch an IP address for remote administration.","Save Cisco IOS changes to startup-config so settings are not lost after a reboot."]'
    ),

    -- Module 5
    (
      5,
      'm05-inter-vlan-and-ipv4-subnetting',
      'Inter-VLAN Communication & IPv4 Subnetting',
      $md$## Real-World Analogy

Think of VLANs as sealed rooms in an office building. Nobody can pass paperwork between the Sales room and the Engineering room unless there is a hallway doorway with a receptionist checking badges. In networking, a **trunk link** carries multiple VLANs over one cable, and a **router** acts as the controlled doorway.

## 802.1Q Trunking and Router-on-a-Stick

Instead of running a separate cable for every VLAN between two switches, **802.1Q trunking** adds a tiny 4-byte VLAN tag onto each frame. The receiving switch reads the tag and drops the frame into the right VLAN.

With **Router-on-a-Stick**, one physical router port connects to a switch trunk and splits into virtual subinterfaces—one default gateway for each VLAN:

```text
Router(config)# interface gigabitEthernet 0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.0
```

## IPv4 Subnetting Without Fear

**CIDR notation** (like `/24` or `/26`) simply tells you how many of the 32 IPv4 bits belong to the network name instead of individual devices.

| Prefix | Subnet Mask | Total Addresses | Usable Host IPs | Typical Use |
| --- | --- | --- | --- | --- |
| `/24` | `255.255.255.0` | 256 | 254 | Standard office floor |
| `/25` | `255.255.255.128` | 128 | 126 | Medium department |
| `/26` | `255.255.255.192` | 64 | 62 | Small team or lab |
| `/27` | `255.255.255.224` | 32 | 30 | Server room segment |
| `/30` | `255.255.255.252` | 4 | 2 | Link between two routers |

We subtract 2 from total addresses because the very first address names the **network** and the very last address is the **broadcast** address sent to everyone in that subnet. For example, in `192.168.10.0/26`, usable devices go from `192.168.10.1` to `192.168.10.62`, and `192.168.10.63` is the broadcast.$md$,
      '["802.1Q trunking tags frames so multiple VLANs can share a single cable between switches or routers.","Router-on-a-Stick uses virtual subinterfaces to let devices in different VLANs communicate safely.","CIDR prefixes count network bits; every +1 to the prefix cuts the subnet size in half.","Subtract 2 from every subnet total to reserve the network address and the broadcast address."]'
    ),

    -- Module 6
    (
      6,
      'm06-advanced-switching-and-redundancy',
      'Advanced Switching & Layer 2 Redundancy: STP, LACP & Port Security',
      $md$## Real-World Analogy

Having two bridges across a river is great when one bridge closes for repairs. However, if confused drivers keep looping in circles across both bridges forever, traffic locks up completely. Switches face the exact same risk when you plug in backup cables.

## Stopping Loops with STP (Spanning Tree Protocol)

Because Ethernet frames have no countdown timer, a single loop between two switches causes broadcasts to spin forever until the network crashes. **STP** solves this automatically by electing one **Root Bridge** switch and temporarily blocking backup paths. If the active cable fails, STP wakes up the backup port within seconds (especially with faster **Rapid STP / RSTP**).

## Combining Cables with EtherChannel (LACP)

What if you want two cables active at the same time for double the speed and automatic backup? **EtherChannel** using **LACP (Link Aggregation Control Protocol)** bundles multiple physical ports into one logical highway. STP treats the bundle as a single link, so neither cable gets blocked.

```text
Switch(config)# interface range gigabitEthernet 0/1 - 2
Switch(config-if-range)# channel-group 1 mode active
Switch(config-if-range)# exit
Switch(config)# interface port-channel 1
Switch(config-if)# switchport mode trunk
```

## Protecting Wall Jacks with Port Security

In a public hallway or empty conference room, anyone could unplug a printer and plug in an unknown laptop. **Port Security** limits how many MAC addresses a switch port will accept—usually just one—and can shut down or restrict the port if an unauthorized device appears.

```text
Switch(config-if)# switchport port-security
Switch(config-if)# switchport port-security maximum 1
Switch(config-if)# switchport port-security violation restrict
```$md$,
      '["Backup switch cables create deadly Layer 2 loops unless STP blocks redundant paths automatically.","Rapid STP recovers quickly when a primary link fails.","EtherChannel with LACP merges multiple physical links into one faster, redundant logical channel.","Port Security blocks unauthorized devices from piggybacking on office wall jacks."]'
    ),

    -- Module 7
    (
      7,
      'm07-routing-fundamentals',
      'Routing Fundamentals: Static, Default, and Distance Vector Routing',
      $md$## Real-World Analogy

Think of a router as a postal sorting center at a highway junction. It does not memorize every house in the country. Instead, it keeps a clean table of directions: "To reach the North district, use Exit 2. If you do not recognize the city, put it on the highway toward the main hub."

## Reading a Routing Table

Every router checks its **routing table** to decide where to forward an incoming packet. The most specific match always wins.

- **Static Route:** Manually typed by an engineer. Reliable and uses zero background chatter, making it ideal for small offices with one or two paths.
- **Default Route (`0.0.0.0/0`):** The catch-all "last resort" route, usually pointing toward your ISP so unknown internet addresses have somewhere to go.

```text
Router(config)# ip route 10.20.0.0 255.255.0.0 192.168.1.2
Router(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1
```

## Distance Vector vs. Link State

When a network grows to dozens of routers, typing static routes everywhere becomes painful. **Dynamic routing protocols** share directions automatically:

- **Distance Vector (such as RIPv2):** Routers only talk to direct neighbors and count **hops** (how many routers away a network sits). Simple, but RIPv2 maxes out at 15 hops and treats slow dial-up links the same as fast fiber.
- **Link State (such as OSPF):** Every router builds a full map of the network and chooses the fastest real path based on link speed.

Learning static and default routes first makes every dynamic protocol much easier to trust and debug later.$md$,
      '["Routers forward packets using the most specific matching entry in their routing table.","Static routes are predictable and lightweight; a default route (0.0.0.0/0) handles unknown internet destinations.","Distance vector protocols like RIPv2 choose paths by hop count, ignoring actual link speed.","Link-state protocols build a complete map so they pick faster, smarter routes automatically."]'
    ),

    -- Module 8
    (
      8,
      'm08-dynamic-routing-protocols',
      'Dynamic Routing Protocols: OSPF, EIGRP, and BGP Concepts',
      $md$## Real-World Analogy

If RIPv2 is asking a friend for directions around the block, **OSPF** is opening a live traffic map of the whole city, **EIGRP** is a fast highway assistant popular in Cisco networks, and **BGP** is the treaty system connecting different countries' highway agencies together.

## OSPF Essentials

**OSPF (Open Shortest Path First)** is the most widely used routing protocol inside company networks and ISPs because it is open-standard and fast:

- **Router ID:** Each router's unique name tag (formatted like an IPv4 address).
- **Cost:** OSPF prefers higher-bandwidth paths by assigning a lower cost to faster links.
- **Areas:** Large networks divide routers into areas anchored by **Area 0 (the backbone)** to keep updates tidy.
- **DR and BDR:** On shared Ethernet links, routers elect a Designated Router (DR) and Backup (BDR) so everyone reports updates to one coordinator instead of flooding each other.

```text
Router(config)# router ospf 1
Router(config-router)# router-id 1.1.1.1
Router(config-router)# network 10.0.0.0 0.255.255.255 area 0
```

## EIGRP Basics

**EIGRP** blends easy setup with smart route calculations. It tracks both a best path and a ready backup path, allowing very fast failover if a cable is cut.

## BGP: Routing the Global Internet

While OSPF and EIGRP run *inside* one organization, **BGP (Border Gateway Protocol)** connects completely separate networks—called **Autonomous Systems (AS)**—such as ISPs, cloud providers, and large universities. BGP focuses on business policy and stability rather than just counting hops.$md$,
      '["OSPF uses a full network map, chooses lowest-cost (fastest) paths, and organizes routers around Area 0.","DR and BDR elections cut down duplicate OSPF chatter on shared Ethernet segments.","EIGRP keeps fast backup paths ready and is widely seen in Cisco enterprise environments.","BGP links independent Autonomous Systems across the global internet using routing policies."]'
    ),

    -- Module 9
    (
      9,
      'm09-advanced-routing-and-vlsm-design',
      'Advanced Routing & VLSM Design: HSRP and Right-Sized IP Plans',
      $md$## Real-World Analogy

Imagine renting a 250-seat stadium for a 6-person meeting. That wastes space fast. **VLSM** lets you book a cozy 10-seat room for a tiny team and a big hall only for departments that truly need it. Meanwhile, **HSRP** gives your office two front doors that share one street number—if Door A jams, Door B opens automatically.

## FHRP and HSRP Gateway Redundancy

A computer normally stores just one **default gateway** IP. If that single router loses power, the whole floor loses access even if a second router sits right next to it. **HSRP (Hot Standby Router Protocol)** solves this by letting two routers share one **virtual IP address**. The Active router handles traffic while the Standby router listens quietly and takes over in seconds if the Active router stops responding.

```text
RouterA(config-if)# standby 10 ip 192.168.10.1
RouterA(config-if)# standby 10 priority 110
RouterA(config-if)# standby 10 preempt
```

## FLSM vs. VLSM

- **FLSM (Fixed Length Subnet Mask):** Every department receives the exact same subnet size—simple to draw, but wastes lots of IP addresses on small point-to-point links.
- **VLSM (Variable Length Subnet Mask):** You sort departments from **largest to smallest** and assign each one a tight subnet size that fits its real headcount plus room to grow.

For example, inside `192.168.20.0/24`:
- Staff Floor (100 devices): `192.168.20.0/25` (126 usable)
- Printers & Servers (25 devices): `192.168.20.128/27` (30 usable)
- Router Link (2 devices): `192.168.20.160/30` (2 usable)

When designing a multi-site **MAN**, pairing tidy VLSM blocks with HSRP gateways keeps routes easy to summarize and highly resilient.$md$,
      '["HSRP lets two routers share one virtual gateway IP so clients stay online if a router fails.","Always set higher priority and preempt on the router you want to lead during normal operation.","FLSM gives every subnet equal size; VLSM matches each subnet size to real device counts.","Always carve VLSM subnets from largest requirement down to smallest to avoid overlapping ranges."]'
    ),

    -- Module 10
    (
      10,
      'm10-dhcp-nat-and-pat',
      'DHCP, NAT & PAT: Automatic Addressing and Sharing Internet Access',
      $md$## Real-World Analogy

When you walk into a hotel, the front desk hands you a temporary room number and key card—that is **DHCP**. When you mail a letter from inside a large apartment building, the front desk puts the building's single public return address on the envelope and notes your apartment number inside—that is **PAT (NAT Overload)**.

## The DHCP DORA Process

Devices request an IP address, subnet mask, default gateway, and DNS server automatically in four quick messages:

1. **Discover:** "Is there a DHCP server out there?"
2. **Offer:** "Yes! You can rent `192.168.10.50`."
3. **Request:** "Great, I will take `192.168.10.50`."
4. **Acknowledge:** "Confirmed! Keep it for 8 hours."

If your DHCP server sits in another VLAN, routers block broadcasts by default. Adding a **DHCP Relay** (`ip helper-address 10.0.100.10`) tells the router to forward the request directly to the central server.

## Static NAT, Dynamic NAT, and PAT

- **Static NAT:** Permanently pairs one private IP with one public IP (handy for a web or mail server).
- **Dynamic NAT:** Picks an available public IP from a small pool temporarily.
- **PAT (Port Address Translation / Overload):** Lets hundreds of office devices share **one** public IP by tracking unique source port numbers for every conversation.

```text
Router(config)# ip nat inside source list 1 interface gigabitEthernet 0/1 overload
```

Without PAT, the internet would have run out of IPv4 addresses years ago.$md$,
      '["DHCP hands out IP settings automatically using the four-step DORA conversation.","Use a DHCP relay (ip helper-address) when the DHCP server lives in a different subnet or VLAN.","Static NAT maps one-to-one for servers, while Dynamic NAT draws from a pool of public IPs.","PAT lets an entire home or office share a single public IP by tracking unique port numbers."]'
    ),

    -- Module 11
    (
      11,
      'm11-access-control-lists',
      'Access Control Lists: Filtering Traffic with Wildcard Masks',
      $md$## Real-World Analogy

An **ACL (Access Control List)** is a security guard standing at a doorway holding a numbered clipboard. The guard reads rules from top to bottom and stops at the very first matching line. If your name matches nothing on the clipboard, the hidden last line says: "Deny everyone else."

## Wildcard Masks in Plain English

An ACL **wildcard mask** looks like the flip side of a subnet mask:
- `0` means **must match exactly**.
- `255` means **do not care**.

Quick shortcut: subtract the normal subnet mask from `255.255.255.255`. So `/24` (`255.255.255.0`) becomes wildcard `0.0.0.255`.

## Standard vs. Extended ACLs

- **Standard ACL (1–99):** Checks **source IP only**. Place it **close to the destination** so you do not accidentally block a user from reaching other valid places.
- **Extended ACL (100–199):** Checks source IP, destination IP, protocol (`tcp`, `udp`, `icmp`), and port (`80`, `443`, `22`). Place it **close to the source** so unwanted traffic is dropped right away instead of wasting bandwidth.

```text
Router(config)# access-list 110 permit tcp 192.168.10.0 0.0.0.255 any eq 443
Router(config)# access-list 110 deny ip any any
Router(config)# interface gigabitEthernet 0/0
Router(config-if)# ip access-group 110 in
```

Remember the **implicit deny** at the bottom of every ACL: if you forget to add a permit line for normal traffic, nothing will get through.$md$,
      '["ACLs read top to bottom and stop immediately on the first matching rule.","Every ACL ends with an invisible deny-all rule, so always verify what should be permitted.","Place Standard ACLs close to the destination and Extended ACLs close to the source.","Convert any subnet mask to a wildcard mask by subtracting each number from 255."]'
    ),

    -- Module 12
    (
      12,
      'm12-network-services-and-monitoring',
      'Network Services & Monitoring: DNS, NTP, SNMP, and Baselines',
      $md$## Real-World Analogy

Imagine running a busy café without a menu board, a wall clock, or a temperature gauge on the fridge. You would not know when something is warming up until the milk spoils. Everyday network services and monitoring tools play those exact roles for IT teams.

## Four Everyday Network Services

- **DNS (Domain Name System, Port 53):** Acts as the internet's phonebook, turning human names like `orioncampus.org` into numeric IP addresses computers understand.
- **FTP / SFTP (Ports 21 / 22):** Transfers files between devices. Prefer encrypted **SFTP** whenever files or passwords matter.
- **NTP (Network Time Protocol, Port 123):** Keeps every router, switch, and server clock matched to the exact second so troubleshooting logs line up properly.
- **SNMP (Simple Network Management Protocol, Port 161):** Lets monitoring dashboards politely ask routers: "How busy is your CPU? Is interface 2 up or down?"

## Baselines and Threshold Alerts

You can only recognize an unusual traffic spike if you know what a normal Tuesday looks like. A **baseline** records typical bandwidth, CPU, and latency numbers over a calm week.

Once you know normal behavior, you configure **threshold alerts**—for example, sending a warning when an uplink stays above 80% usage for 10 minutes or when a core switch stops answering SNMP checks.

```text
Router(config)# ntp server 216.239.35.0
Router(config)# snmp-server community ReadOnlyRO ro
```

Fixing a warning at 80% load is far calmer than answering frantic calls during an outage.$md$,
      '["DNS translates website names into IP addresses so people do not have to memorize numbers.","NTP keeps logs synchronized across every device, which is critical when investigating incidents.","SNMP gathers health metrics such as interface status, bandwidth use, and CPU load.","Recording a normal traffic baseline makes threshold alerts reliable and actionable."]'
    ),

    -- Module 13
    (
      13,
      'm13-network-security-fundamentals',
      'Network Security Fundamentals: Firewalls, IDS, IPS, and SIEM',
      $md$## Real-World Analogy

Protecting a network works like protecting a bank building. Strong walls and locked doors keep strangers out (**Firewall**). Motion cameras sound an alarm for guards (**IDS**). Automatic security gates stop an intruder on the spot (**IPS**). A central control room watches every alarm screen at once (**SIEM**).

## Threats, Risks, and Vulnerabilities

These three words get mixed up often, so keep them simple:

- **Vulnerability:** A weakness, like an unlocked window or outdated router software.
- **Threat:** Something that could cause harm, like a hacker, malware, or even a power cut.
- **Risk:** The real chance that a threat exploits a vulnerability and hurts your business.

## Defensive Layers Working Together

- **Firewall:** Inspects traffic coming in and out and enforces strict rules about which apps and addresses are allowed.
- **IDS (Intrusion Detection System):** Copies and watches traffic passively, then raises an alert when something looks suspicious.
- **IPS (Intrusion Prevention System):** Sits directly *in line* with traffic and can actively block harmful packets before they reach servers.
- **SIEM (Security Information and Event Management):** Collects logs from firewalls, switches, and servers into one searchable timeline so teams spot coordinated attacks quickly.

Relying on just one lock never works well. Layering firewalls, updates, monitoring, and smart staff habits—called **defense in depth**—gives you real safety.$md$,
      '["A vulnerability is a weakness, a threat is a potential harm, and risk is the likelihood of damage.","Firewalls enforce traffic rules at network borders and between sensitive zones.","IDS watches passively and alerts; IPS sits inline and actively blocks suspicious traffic.","SIEM tools gather logs from across the network so security teams see the full story in one place."]'
    ),

    -- Module 14
    (
      14,
      'm14-device-hardening-and-access-control',
      'Device Hardening & Access Control: SSH, AAA, TACACS+, and RADIUS',
      $md$## Real-World Analogy

Writing one shared sticky-note password for ten office workers means you never know who unlocked the supply room—and when someone leaves, you must change the lock everywhere. Central badge systems fix that by checking each person's own badge and logging the time they opened the door.

## Replacing Telnet with SSH

Older networks used **Telnet (Port 23)** to manage routers remotely. The problem: Telnet sends usernames and passwords as readable plain text anyone watching the wire could copy. Always replace it with **SSH (Secure Shell, Port 22)**, which encrypts the entire session.

```text
Router(config)# hostname Edge-R1
Edge-R1(config)# ip domain-name lab.local
Edge-R1(config)# crypto key generate rsa modulus 2048
Edge-R1(config)# username admin secret StrongPass!23
Edge-R1(config)# line vty 0 4
Edge-R1(config-line)# transport input ssh
Edge-R1(config-line)# login local
```

## Basic Hardening Habits

Always use `enable secret` instead of older weak password commands, encrypt visible passwords in configs with `service password-encryption`, shut down unused ports, and display a clear legal warning banner before login.

## Centralized Control with AAA

**AAA** stands for:
- **Authentication:** Who are you?
- **Authorization:** What commands are you allowed to run?
- **Accounting:** What did you change, and when?

Companies use **TACACS+** (popular for network admin CLI logins, encrypting the whole packet and checking individual commands) or **RADIUS** (common for Wi-Fi and VPN user logins, encrypting only the password).$md$,
      '["Never use Telnet in production; SSH encrypts remote logins and commands over Port 22.","Always protect privileged mode with enable secret and disable unused physical switch ports.","AAA provides individual Authentication, Authorization, and Accounting records for every user.","TACACS+ shines for network device command control; RADIUS is widely used for Wi-Fi and VPN logins."]'
    ),

    -- Module 15
    (
      15,
      'm15-network-automation-and-sdn',
      'Network Automation & SDN: Control Planes and Python Netmiko',
      $md$## Real-World Analogy

Updating 50 routers by typing the same command 50 times is like writing 50 invitations by hand. It is slow and easy to make a typo. Network automation uses a short script—like a mail merge—so every single device gets the exact same tested update in seconds.

## Control Plane vs. Data Plane in SDN

Traditional switches and routers combine two jobs inside one metal box:
- **Data Plane:** The fast conveyor belt that actually forwards packets out ports.
- **Control Plane:** The brain that calculates routes and decides the rules.

**SDN (Software-Defined Networking)** moves the control plane brain into one central software controller. Instead of logging into devices one by one, engineers tell the controller what outcome they want, and it programs every switch consistently.

## Pushing Safe Configs with Python and Netmiko

Even without a full SDN controller, engineers save hours using **Python** and the **Netmiko** library, which signs in over SSH and runs commands cleanly across a list of devices:

```python
from netmiko import ConnectHandler

device = {
    "device_type": "cisco_ios",
    "host": "192.168.10.2",
    "username": "netops",
    "password": "replace-with-env-secret",
}

with ConnectHandler(**device) as conn:
    print(conn.send_command("show ip interface brief"))
```

Automation does not replace networking fundamentals—you still must know *why* a command works before telling a script to apply it to 50 devices at once!$md$,
      '["The data plane forwards packets fast, while the control plane decides where packets should go.","SDN centralizes the control plane into software so engineers manage the network from one place.","Python with Netmiko automates repeatable SSH checks and config updates across many devices.","Always test automation scripts on one lab device and read outputs carefully before scaling up."]'
    ),

    -- Module 16
    (
      16,
      'm16-structured-troubleshooting-and-career',
      'Structured Troubleshooting & Career Readiness',
      $md$## Real-World Analogy

When a car will not start, a good mechanic does not immediately replace the engine. They check the simple things in order: battery power, fuel, then spark. Strong network engineers troubleshoot outages the exact same calm way.

## A Simple Layer 2 + Layer 3 Checklist

Always work from the bottom up and test one change at a time:

1. **Check the Cable & Link (Layer 1):** Is the port plugged in, powered on, and showing a link light?
2. **Check Switch & VLAN (Layer 2):** Is the port in the right VLAN? Is it error-disabled by Port Security?
3. **Check IP & Gateway (Layer 3):** Does the PC have a valid IP, subnet mask, and default gateway?
4. **Trace the Path:** Ping your own gateway first, then a remote IP, then a website name to isolate routing vs. DNS.

## Go-To Show Commands

Before reaching for noisy `debug` commands on a busy router, start with safe `show` commands:

```text
show ip interface brief
show vlan brief
show mac address-table
show ip route
show running-config
```

## Inside a NOC (Network Operations Center)

Entry-level networking jobs often start in a **NOC**, monitoring alerts, verifying fiber cuts with ISPs, opening clear tickets, and escalating tricky issues cleanly. Writing down *what you tested, what you observed, and what changed* turns every outage into proof of your reliability during interviews.$md$,
      '["Troubleshoot bottom-up: physical link first, then VLAN/MAC layer, then IP/routing, then DNS.","Ping your local gateway first to separate office LAN problems from ISP or internet outages.","Prefer safe show commands over heavy debug commands on live production routers.","Clear documentation of steps taken and results observed is a standout skill in NOC roles."]'
    ),

    -- Module 17
    (
      17,
      'm17-mikrotik-routeros-fundamentals',
      'MikroTik RouterOS Fundamentals: Winbox, Bridges, and Gateways',
      $md$## Real-World Analogy

If Cisco IOS is like driving a commercial cargo truck, **MikroTik RouterOS** is a nimble Swiss Army knife loved by local ISPs and small businesses because one affordable box can route, firewall, manage Wi-Fi, and shape bandwidth all at once.

## Three Ways to Manage RouterOS

- **Winbox:** A lightweight desktop app that can connect even by MAC address before an IP is configured.
- **WebFig:** A clean web browser interface requiring zero software installation.
- **CLI (Terminal):** Fast text commands ideal for copying repeatable setups and scripting.

## Bridge vs. Switch Chip

A **Bridge** joins multiple ports into one software Layer 2 group using the router's CPU when needed (giving you great filtering options). A **hardware Switch chip** handles local port-to-port forwarding directly in silicon for full wire speed. Modern RouterOS combines both neatly with **hardware offloading**.

## Setting an IP and Default Gateway via CLI

Here is how you assign a LAN IP on a bridge and point the router toward an ISP gateway:

```text
/ip address add address=192.168.88.1/24 interface=bridge-lan
/ip route add dst-address=0.0.0.0/0 gateway=203.0.113.1
/ip dns set servers=1.1.1.1,8.8.8.8 allow-remote-requests=yes
/ip address print
```

Notice how readable RouterOS menus are: every command mirrors the exact folder path you click inside Winbox.$md$,
      '["Winbox lets you recover and configure MikroTik routers by MAC address even without an IP.","Use hardware-offloaded bridging when you want fast Layer 2 switching across LAN ports.","RouterOS CLI commands follow the same menu tree as Winbox and WebFig.","Always verify IP addresses, default route (0.0.0.0/0), and DNS settings right after setup."]'
    ),

    -- Module 18
    (
      18,
      'm18-isp-routing-nat-and-pppoe',
      'ISP-Style Routing, NAT & PPPoE Subscriber Access',
      $md$## Real-World Analogy

Think of a neighborhood ISP like a private water utility. Instead of letting every house tap straight into the main city pipe without a meter, each home connects with its own account login (**PPPoE**) so the ISP knows who is online, which IP they hold, and how much speed their plan allows.

## Src-NAT Masquerade for Internet Sharing

Just like PAT on Cisco routers, MikroTik uses **masquerade** when your public WAN IP might change dynamically (for example, from an upstream modem):

```text
/ip firewall nat add chain=srcnat out-interface=ether1-wan action=masquerade
```

## How PPPoE Works

**PPPoE (Point-to-Point Protocol over Ethernet)** creates a private, authenticated tunnel between a customer's home router and the ISP's MikroTik box over normal fiber or Ethernet cables.

Setting up an ISP-style PPPoE server takes four clean pieces:

1. **IP Pool:** A block of addresses handed to connected homes (for example, `10.50.0.2-10.50.0.254`).
2. **PPPoE Profile:** Defines the gateway IP, DNS servers, and speed package.
3. **PPPoE Server:** Enabled on the customer-facing LAN interface.
4. **PPP Secrets:** Each customer's username, password, and assigned profile.

```text
/ip pool add name=pppoe-pool ranges=10.50.0.2-10.50.0.254
/ppp profile add name=plan-20m local-address=10.50.0.1 remote-address=pppoe-pool rate-limit=20M/20M
/interface pppoe-server server add interface=ether2-customers service-name=OrionISP default-profile=plan-20m disabled=no
/ppp secret add name=home001 password=ChangeMe123 service=pppoe profile=plan-20m
```$md$,
      '["Use Src-NAT masquerade on the WAN interface so private subscriber IPs can reach the public internet.","PPPoE authenticates each customer router with a personal username and password.","A complete PPPoE server combines an IP Pool, Profile, Server binding, and PPP Secrets.","Speed plans attach cleanly right inside the PPP Profile using rate-limit rules."]'
    ),

    -- Module 19
    (
      19,
      'm19-bandwidth-management-and-qos',
      'Bandwidth Management & QoS: Simple Queues, PCQ, and Queue Trees',
      $md$## Real-World Analogy

Suppose 10 roommates share one kitchen faucet. If one person fills a giant tub nonstop, nobody else gets a glass of water. **Bandwidth management** keeps one heavy download from freezing everyone else's video calls or online classes.

## Simple Queues

A **Simple Queue** is the fastest way to cap upload and download speed for one device or one subnet inside MikroTik:

```text
/queue simple add name=Guest-Limit target=192.168.50.0/24 max-limit=10M/20M
```

In RouterOS, `max-limit` is written as **upload/download** (here, 10 Mbps up and 20 Mbps down).

## Fair Sharing with PCQ

Creating 100 individual Simple Queues slows down a busy router and takes forever to maintain. **PCQ (Per Connection Queue)** solves that with one smart rule that automatically divides available bandwidth **equally** among whichever users are active right now. If only 2 people are online, each gets plenty; when 20 join, everyone shares smoothly.

## Mangle and Queue Tree Prioritization

Sometimes fairness alone is not enough—a choppy voice call feels far worse than a large file download taking 2 extra seconds. Using **Firewall Mangle** rules, you label different types of traffic (DNS, gaming, voice, bulk downloads). Then a **Queue Tree** gives urgent packets **higher priority** so calls stay crisp even when the line is busy.$md$,
      '["Simple Queues cap upload and download rates quickly for a single IP or subnet.","In MikroTik Simple Queues, max-limit lists upload speed first and download speed second.","PCQ divides bandwidth fairly among active users using just one lightweight queue rule.","Pair Mangle traffic markers with Queue Trees to prioritize urgent DNS, voice, and video traffic."]'
    ),

    -- Module 20
    (
      20,
      'm20-wireless-and-captive-portal-hotspot',
      'Wireless & Captive Portal Hotspot: Channels, AP Mode & Guest Logins',
      $md$## Real-World Analogy

Wi-Fi works like people chatting inside one room. If everyone shouts on the same spot, words blur together. Picking a clean **channel** moves your conversation to a quieter corner of the room. A **captive portal** acts like a café sign-in sheet: you join the Wi-Fi, see a friendly welcome page, enter a voucher or login, and then step onto the internet.

## Clean Channels and Security

- On **2.4 GHz**, stick strictly to non-overlapping channels **1, 6, and 11**. Neighboring channels bleed into each other and cause mystery slowdowns.
- Use **5 GHz** whenever possible for shorter-range, faster, less crowded connections.
- Always secure private Wi-Fi with **WPA2-AES** (or **WPA3** on modern devices). Avoid legacy WEP or TKIP completely.

## AP Bridge Mode

When configuring a MikroTik wireless device to act as a central access point for phones and laptops, set its mode to **`ap bridge`** (for point-to-multipoint connections). Attach it to your LAN bridge so wireless users receive DHCP addresses cleanly.

## Captive Portal Hotspot

Cafés, hotels, and campus libraries love RouterOS's built-in **Hotspot** feature. It redirects unauthenticated web browsers to a simple login screen until the visitor enters valid credentials or a timed voucher code, while keeping guests isolated from internal office computers.

```text
/ip hotspot print
/ip hotspot active print
```

Remember to place Hotspot guests on their own VLAN or subnet with strict firewall rules so they can browse safely without peeking at staff files.$md$,
      '["Use only channels 1, 6, or 11 on 2.4 GHz to prevent overlapping wireless interference.","Prefer 5 GHz for higher speed and secure private networks with WPA2-AES or WPA3.","AP Bridge mode turns a wireless interface into a standard access point for client devices.","Isolate Hotspot guest logins onto a separate subnet so visitors cannot reach internal staff devices."]'
    ),

    -- Module 21
    (
      21,
      'm21-advanced-isp-concepts',
      'Advanced ISP Concepts: Multi-WAN Failover, VLANs & RouterOS OSPF',
      $md$## Real-World Analogy

A grocery store never relies on a single delivery truck if customers count on fresh milk every morning. Running **two ISP uplinks** keeps your network standing when one fiber line gets accidentally cut down the street.

## Failover vs. Load Balancing

- **Failover (Active/Backup):** All traffic uses ISP-1 while it is healthy. Using a simple route **distance** (for example, `distance=1` on ISP-1 and `distance=2` on ISP-2) plus `check-gateway=ping`, RouterOS switches to ISP-2 automatically if ISP-1 stops answering.
- **Load Balancing (PCC):** Uses both ISP lines simultaneously by hashing traffic streams so no single connection breaks mid-download while overall capacity increases.

```text
/ip route add dst-address=0.0.0.0/0 gateway=198.51.100.1 distance=1 check-gateway=ping
/ip route add dst-address=0.0.0.0/0 gateway=203.0.113.1 distance=2 check-gateway=ping
```

## VLANs and OSPF on RouterOS

As an ISP grows beyond one neighborhood tower, putting every customer on one flat network invites broadcast storms and outages. Adding **VLAN interfaces** keeps PPPoE segments and management traffic isolated on the same fiber trunks.

Running **OSPF** between your MikroTik distribution routers removes manual static-route updates: when a tower link drops, OSPF automatically steers customers around the break onto the surviving backbone path.$md$,
      '["Lower route distance wins: pair check-gateway=ping with distance 1 and 2 for automatic failover.","Multi-WAN load balancing uses both ISP lines at once to raise total usable throughput.","VLANs keep management interfaces separated from customer PPPoE traffic across fiber trunks.","RouterOS OSPF automatically reroutes ISP backbone traffic around damaged tower links."]'
    ),

    -- Module 22
    (
      22,
      'm22-hybrid-enterprise-isp-capstone',
      'Hybrid Enterprise + ISP Capstone: Cisco Core Meets MikroTik Edge',
      $md$## Real-World Analogy

In many real offices across the world, two different brands sit side by side inside the same rack—like pairing a heavy-duty train engine with a flexible local shuttle. Knowing how to connect **Cisco enterprise switches** to a **MikroTik edge router** proves you understand networking *concepts*, not just one company's buttons.

## Architecture Blueprint

A classic hybrid setup connects like this:

```text
[ ISP Upstream ]
       |
[ MikroTik Edge Router ]  (NAT Masquerade, Failover, QoS, PPPoE/Guest Hotspot)
       |  (/30 Transit Link: 10.255.0.1 <-> 10.255.0.2, OSPF Area 0)
[ Cisco L3 Core Switch ]  (VLANs 10/20/30, HSRP/SVIs, ACLs, Port Security)
       |
[ Staff PCs | Printers | IP Phones | Servers ]
```

Because **OSPF**, **VLAN tags (802.1Q)**, **IPv4 subnets**, and **DNS** are open standards, Cisco and MikroTik speak to each other seamlessly as soon as timers, masks, and route areas match.

## End-to-End Verification Checklist

Never call a build finished just because lights turn green. Test every layer in order:

1. Check `/30` transit ping between Cisco Core (`10.255.0.2`) and MikroTik Edge (`10.255.0.1`).
2. Confirm OSPF neighbor state reaches **Full** on both vendors.
3. Verify a staff PC gets a DHCP address in VLAN 10 and can ping its SVI gateway.
4. Confirm guest traffic stays blocked from internal staff subnets while reaching the internet cleanly.
5. Unplug the primary WAN cable during a controlled test and confirm failover completes within seconds.

When you can trace a packet across two vendors cleanly, you are ready for real field engineering work.$md$,
      '["Open standards like 802.1Q, IPv4, and OSPF let Cisco and MikroTik devices work together seamlessly.","Keep the Cisco core focused on VLANs, security, and local switching while MikroTik handles edge NAT and QoS.","Connect the two layers with a tight /30 transit subnet and verify OSPF reaches the Full neighbor state.","Always test end-to-end: gateway ping, DHCP lease, ACL isolation, internet access, and failover."]'
    ),

    -- Module 23
    (
      23,
      'm23-cloud-networking',
      'Cloud Networking: AWS VPC, Azure VNet, Subnets, and Site-to-Site VPN',
      $md$## Real-World Analogy

Building a cloud network is like renting an empty office floor inside a giant high-security skyscraper. You do not plug in physical cables, yet you still draw rooms (**Subnets**), post doorway rules (**Security Groups / NSGs**), hang hallway signs (**Route Tables**), and build a locked elevator straight to your main office (**Site-to-Site VPN**).

## Mapping Campus Skills to AWS and Azure

| Campus Concept | AWS Equivalent | Azure Equivalent |
| --- | --- | --- |
| Private Office LAN | VPC (Virtual Private Cloud) | VNet (Virtual Network) |
| VLAN / IP Block | Public or Private Subnet | Subnet |
| Routing Table | VPC Route Table | Route Table |
| Edge Router to Internet | Internet Gateway (IGW) | Default Internet Routing |
| Outbound PAT for Private Servers | NAT Gateway | Azure NAT Gateway |
| Device / Subnet Firewall | Security Group & NACL | NSG (Network Security Group) |

## Public vs. Private Cloud Subnets

Web load balancers live in a **public subnet** whose route table sends `0.0.0.0/0` to an **Internet Gateway**. Databases live inside a **private subnet** with no direct public IP—if they need software updates, outbound requests pass safely through a **NAT Gateway**.

## Connecting Office to Cloud with Site-to-Site VPN

To let office staff access private cloud servers without exposing them to the whole internet, engineers build an encrypted **Site-to-Site IPsec VPN** tunnel between the office edge router (Cisco or MikroTik) and the cloud VPC/VNet gateway. Every IPv4 subnetting, routing, and ACL skill you built across Modules 1–22 transfers directly here.$md$,
      '["Every cloud concept mirrors a physical network piece you already know: VPC/VNet is your private LAN.","Public subnets route 0.0.0.0/0 to an Internet Gateway; private subnets stay hidden behind a NAT Gateway.","Security Groups and NSGs work like smart firewalls controlling inbound and outbound ports.","A Site-to-Site VPN creates an encrypted tunnel linking your physical office directly to your cloud network."]'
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
-- 4. Five Starter Interactive Practice Lab Records (Modules 2, 4, 5, 11, 16)
-- ---------------------------------------------------------------------------

insert into public.labs (module_id, slug, title, lab_type, instructions_markdown, config, flag_sha256)
select m.id, v.slug, v.title, v.lab_type, v.instructions_markdown, v.config::jsonb, v.flag_sha256
from public.modules m
join public.courses c on c.id = m.course_id
join (
  values
    (
      2,
      'lab-m02-packet-flow',
      'Trace a Web Request Step by Step',
      'packet_flow',
      'Walk through each step of sending a web request from a student laptop to a remote web server. Identify where TCP, IP, and MAC headers are wrapped and unwrapped.',
      '{"steps":["Application","Transport","Internet","Network Access","Wire"],"scenario":"http_request"}',
      null
    ),
    (
      4,
      'lab-m04-cisco-vlan-cli',
      'Create and Verify VLAN 10 in Cisco IOS',
      'cli_terminal',
      'Use Cisco IOS commands to create VLAN 10 named Office_Staff, assign port FastEthernet0/1 to VLAN 10, and run show vlan brief to capture the lab verification flag.',
      '{"device":"cisco_ios","target_vlan":10,"target_name":"Office_Staff","port":"FastEthernet0/1"}',
      encode(digest(convert_to('ORION{VLAN_10_READY}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      5,
      'lab-m05-ipv4-subnetting',
      'Office IPv4 Subnetting Drill',
      'subnetting',
      'Calculate the network address, first usable host, last usable host, and broadcast address for common office CIDR blocks such as /24, /25, /26, and /27.',
      '{"cidrs":["/24","/25","/26","/27","/30"],"questions_count":5}',
      null
    ),
    (
      11,
      'lab-m11-acl-firewall-ctf',
      'Challenge: Fix the Blocked Web Server ACL',
      'ctf',
      'Review an extended Access Control List that accidentally blocks HTTPS web traffic on port 443. Spot the rule error, permit TCP port 443, and submit the recovered flag.',
      '{"difficulty":"beginner","hint":"Check the TCP port used by HTTPS and watch for the implicit deny."}',
      encode(digest(convert_to('ORION{PERMIT_TCP_443}', 'UTF8'), 'sha256'), 'hex')
    ),
    (
      16,
      'lab-m16-troubleshooting-quiz',
      'Structured Troubleshooting & NOC Readiness Quiz',
      'quiz',
      'Answer five short plain-English scenarios covering link lights, VLAN mismatches, default gateways, DNS lookup checks, and safe show commands.',
      '{"passing_score":80,"questions_count":5}',
      null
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
