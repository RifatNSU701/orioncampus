-- OrionCampus Networking Topic Library Seed
-- Idempotent migration: safe to re-run (uses ON CONFLICT (slug) DO UPDATE).
-- Populates 20 plain-English Networking reference topics linked to the flagship course lessons.

begin;

insert into public.topics (
  sector_id,
  slug,
  title,
  summary,
  content_markdown,
  tags,
  read_count,
  related_lesson_id
)
select
  s.id,
  v.slug,
  v.title,
  v.summary,
  v.content_markdown,
  v.tags,
  v.read_count,
  (select l.id from public.lessons l where l.slug = v.lesson_slug limit 1)
from public.sectors s
cross join (
  values
    (
      'ip-address-explained',
      'IP Address & Public vs Private',
      'An IP address identifies a device on a network so routers know where to deliver data, split into public internet addresses and reusable private ranges.',
      $md$## Quick Answer

An **IP address** (like `192.168.1.25`) is a numeric label assigned to a device so other devices and routers can find it across a network. **Public IPs** work across the global internet, while **private IPs** stay inside your home or office.

## Simple Analogy

Think of a large office building. The building has one public street address that delivery trucks use—that is your **public IP**. Inside, each desk has an internal room number like Room 204—that is a **private IP**.

## Private IPv4 Ranges to Remember

| Range | Common Use |
| --- | --- |
| `10.0.0.0` – `10.255.255.255` | Large companies and cloud VPCs |
| `172.16.0.0` – `172.31.255.255` | Medium networks and Docker |
| `192.168.0.0` – `192.168.255.255` | Homes and small offices |

```text
ipconfig         # Windows
ip addr show     # Linux
```

## In Interviews and Real Jobs

Interviewers often ask whether `172.32.1.5` or `192.168.5.10` is private. Remember that `172.32.x.x` is **public**—only `172.16` through `172.31` are private. In daily support, checking whether a PC received a valid private IP (instead of `169.254.x.x`) is one of the fastest ways to spot DHCP issues.$md$,
      array['addressing', 'ipv4', 'fundamentals'],
      412,
      'm03-network-addressing-and-packet-delivery'
    ),

    (
      'mac-address-vs-ip-address',
      'MAC Address vs IP Address',
      'A MAC address is a permanent hardware label used inside one local network, while an IP address is a changeable logical address used for routing across networks.',
      $md$## Quick Answer

A **MAC address** stays with your network card forever and helps switches deliver traffic inside the same local room. An **IP address** changes when you join a new Wi-Fi network and helps routers carry traffic across cities.

## Simple Analogy

Your full name stays the same when you move apartments—just like a **MAC address**. Your street mailing address updates every time you move—just like an **IP address**.

## Side-by-Side Comparison

| Feature | MAC Address | IP Address (IPv4) |
| --- | --- | --- |
| Layer | Layer 2 (Data Link) | Layer 3 (Network) |
| Example | `A4:5E:60:C1:22:09` | `192.168.10.25` |
| Assigned By | Manufacturer (burned in) | DHCP server or admin |
| Scope | Local network link only | End-to-end across routers |

```text
show mac address-table    # Cisco switch lookup
```

## In Interviews and Real Jobs

A classic interview question asks which address changes as a packet crosses a router. The answer: the **IP addresses stay the same**, while each router replaces the **MAC frame header** for the next local link. Engineers check MAC tables daily to trace which wall jack or switch port a rogue device is plugged into.$md$,
      array['addressing', 'layer-2', 'fundamentals'],
      284,
      'm03-network-addressing-and-packet-delivery'
    ),

    (
      'ipv4-subnetting-basics',
      'IPv4 Subnetting & CIDR',
      'Subnetting splits one large IPv4 block into smaller, tidier rooms so offices waste fewer addresses and keep department traffic organized.',
      $md$## Quick Answer

**Subnetting** divides a single IPv4 network into smaller chunks using a **CIDR prefix** like `/24` or `/26`. The higher the prefix number, the more bits name the network and the fewer devices fit inside each subnet.

## Simple Analogy

Instead of throwing 250 employees into one noisy warehouse, you build separate rooms for Sales, IT, and Guests. Each room gets only the chairs it actually needs.

## Common Office Subnet Sizes

| CIDR | Subnet Mask | Total IPs | Usable Hosts |
| --- | --- | --- | --- |
| `/24` | `255.255.255.0` | 256 | 254 |
| `/25` | `255.255.255.128` | 128 | 126 |
| `/26` | `255.255.255.192` | 64 | 62 |
| `/27` | `255.255.255.224` | 32 | 30 |
| `/30` | `255.255.255.252` | 4 | 2 |

Always subtract **2** from the total count: the first address is the **network ID** and the last address is the **broadcast address**.

## In Interviews and Real Jobs

Expect fast math questions like "How many usable hosts fit in a `/26`?" (62) or "Which mask fits a router-to-router link?" (`/30`, which gives 2 usable IPs). On the job, clean subnetting makes firewall rules, VLAN planning, and cloud VPC design straightforward.$md$,
      array['subnetting', 'ipv4', 'cidr'],
      468,
      'm05-inter-vlan-and-ipv4-subnetting'
    ),

    (
      'osi-model-7-layers',
      'The 7 Layers of the OSI Model',
      'The OSI model breaks network communication into seven plain steps so engineers can build, explain, and troubleshoot connections one layer at a time.',
      $md$## Quick Answer

The **OSI Model** is a seven-step checklist showing how a message leaves an app, travels across a cable or Wi-Fi signal, and arrives readable on another computer.

## Simple Analogy

Think of shipping a package. You write a letter (top layer), seal it in protective wrap (middle), print street addresses (Network), hand it to a local courier (Data Link), and put it on a truck (Physical).

## All 7 Layers at a Glance

| Layer | Name | Everyday Job |
| --- | --- | --- |
| 7 | Application | Web browser, email, chat apps |
| 6 | Presentation | Encryption (HTTPS/TLS) and formatting |
| 5 | Session | Opens and tracks active conversations |
| 4 | Transport | Splits data using TCP or UDP and port numbers |
| 3 | Network | Adds IP addresses and routes across networks |
| 2 | Data Link | Adds local MAC addresses for switches |
| 1 | Physical | Cables, fiber light pulses, Wi-Fi signals |

## In Interviews and Real Jobs

Teams rarely mention Layer 5 or 6 alone, but everyone says "Layer 1 issue" (unplugged cable), "Layer 2 issue" (wrong VLAN), or "Layer 3 issue" (missing route). Knowing these layers keeps troubleshooting calm and organized.$md$,
      array['osi', 'fundamentals', 'troubleshooting'],
      395,
      'm02-how-data-travels'
    ),

    (
      'tcp-vs-udp',
      'TCP vs UDP',
      'TCP checks every piece of data arrives safely and in order, while UDP sends data immediately with lower delay for live voice, video, and DNS.',
      $md$## Quick Answer

**TCP** prioritizes reliability—making sure zero bytes go missing—while **UDP** prioritizes speed and low delay when waiting for a resend would hurt the experience.

## Simple Analogy

**TCP** is certified mail requiring a signature at the door. **UDP** is a live radio broadcast: if you miss one second of sound, the station does not pause to repeat it.

## Quick Comparison

| Feature | TCP | UDP |
| --- | --- | --- |
| Connection | 3-way handshake (`SYN`, `SYN-ACK`, `ACK`) | Connectionless (no handshake) |
| Reliability | Resends lost pieces in order | No automatic resends |
| Speed | Slightly slower overhead | Very fast, lightweight |
| Common Uses | HTTPS (443), SSH (22), Email | DNS (53), Voice calls, Live video |

```text
TCP Handshake: Client --SYN--> Server --SYN-ACK--> Client --ACK--> Open
```

## In Interviews and Real Jobs

Hiring managers love asking why voice calls use UDP instead of TCP. Re-sending a missed half-second of speech arrives too late and creates choppy audio. Knowing whether a broken app runs on TCP or UDP also determines which port rules to write inside firewalls and ACLs.$md$,
      array['tcp-udp', 'transport', 'fundamentals'],
      341,
      'm02-how-data-travels'
    ),

    (
      'dns-how-domains-work',
      'How DNS Works',
      'DNS translates easy-to-remember website names like orioncampus.org into the numeric IP addresses computers actually use to connect.',
      $md$## Quick Answer

**DNS (Domain Name System)** is the phonebook of the internet. When you type a domain name into your browser, DNS looks up the matching IP address so your computer knows where to send the web request.

## Simple Analogy

Instead of memorizing dozens of 10-digit phone numbers for friends, you tap a name in your Contacts app and your phone dials the number automatically.

## Common DNS Record Types

| Record | Purpose |
| --- | --- |
| `A` | Points a name to an IPv4 address |
| `AAAA` | Points a name to an IPv6 address |
| `CNAME` | Creates an alias pointing to another domain name |
| `MX` | Directs email to the right mail servers |

```text
nslookup orioncampus.org
dig orioncampus.org A
```

## In Interviews and Real Jobs

If a user says "the internet is down," run `ping 8.8.8.8` first. If that replies but websites fail to open by name, the network path is healthy and **DNS** is the culprit. You will troubleshoot DNS records constantly during website launches, email setup, and office support tickets.$md$,
      array['dns', 'services', 'troubleshooting'],
      318,
      'm12-network-services-and-monitoring'
    ),

    (
      'dhcp-dora-process',
      'DHCP & the DORA Process',
      'DHCP automatically hands out IP addresses, subnet masks, gateways, and DNS settings using a quick four-step conversation called DORA.',
      $md$## Quick Answer

**DHCP (Dynamic Host Configuration Protocol)** saves engineers from typing IP settings manually onto every laptop and phone. New devices lease their settings automatically in four messages remembered as **DORA**.

## Simple Analogy

Checking into a hotel mirrors DHCP: you ask the front desk for a room, they offer Room 305, you accept it, and they hand you a key card that expires at checkout.

## The Four Steps of DORA

1. **Discover:** Client broadcasts, "Is any DHCP server out there?"
2. **Offer:** Server replies, "You can lease `192.168.10.50`."
3. **Request:** Client answers, "Thanks, I will take `192.168.10.50`."
4. **Acknowledge:** Server confirms the lease, mask, gateway, and DNS.

```text
Router(config-if)# ip helper-address 10.0.100.10
```

## In Interviews and Real Jobs

Interviewers often ask what happens when a laptop gets a `169.254.x.x` address (APIPA). That means DHCP failed—often because a VLAN is wrong, the pool ran out of IPs, or a **DHCP relay (`ip helper-address`)** is missing on a router separating clients from a central DHCP server.$md$,
      array['dhcp', 'services', 'ipv4'],
      264,
      'm10-dhcp-nat-and-pat'
    ),

    (
      'arp-explained',
      'ARP: Finding Devices on a Local Network',
      'ARP translates a known local IPv4 address into its matching hardware MAC address so Ethernet switches can deliver frames directly.',
      $md$## Quick Answer

When your computer knows a neighbor's **IP address** (like the office printer at `192.168.10.50`) but not its **MAC address**, it uses **ARP (Address Resolution Protocol)** to ask the local subnet who owns that IP.

## Simple Analogy

Imagine walking into a crowded room holding a note labeled "Room 12 Owner." You ask aloud, "Who owns Room 12?" Only that person raises a hand and gives you their name. You remember their face for the rest of the afternoon.

## What Happens Step by Step

1. Your laptop sends an **ARP Request** broadcast (`FF:FF:FF:FF:FF:FF`).
2. Every local device checks the target IP.
3. Only the matching device sends back a unicast **ARP Reply** with its MAC address.
4. Your laptop saves the answer temporarily in its **ARP cache**.

```text
arp -a              # View cached IP-to-MAC entries
show ip arp         # Cisco router ARP table
```

## In Interviews and Real Jobs

Remember that **ARP never crosses routers**—for remote websites, your laptop runs ARP to find the MAC address of its **default gateway**. On the job, clearing or inspecting ARP tables helps catch duplicate IP conflicts quickly.$md$,
      array['arp', 'layer-2', 'addressing'],
      198,
      'm03-network-addressing-and-packet-delivery'
    ),

    (
      'nat-and-pat',
      'NAT & PAT: Sharing One Public IP',
      'NAT translates between private and public IP addresses, while PAT lets hundreds of office devices share a single public IP using unique port numbers.',
      $md$## Quick Answer

Private IP addresses cannot travel across the public internet. **NAT** rewrites private addresses into public ones at the edge router, and **PAT (NAT Overload)** lets an entire home or office share **one** public IP safely.

## Simple Analogy

A busy apartment building uses one public street address on every outgoing letter. The mailroom notes each sender's apartment number inside a logbook so return letters go straight back to the right door.

## Three Common Forms

| Type | How It Maps | Common Use |
| --- | --- | --- |
| Static NAT | 1 private IP to 1 public IP | Public web or mail server |
| Dynamic NAT | Private IPs to a pool of public IPs | Small shared groups |
| PAT (Overload) | Many private IPs to 1 public IP + ports | Homes, offices, ISPs |

```text
Router(config)# ip nat inside source list 1 interface g0/1 overload
```

In MikroTik RouterOS, the same idea is called **masquerade**.

## In Interviews and Real Jobs

Expect to explain how PAT distinguishes two laptops visiting the exact same website simultaneously: it assigns each conversation a different **source port number**. In real setups, missing NAT rules are the number-one reason a freshly configured router can ping the ISP but LAN users have no internet.$md$,
      array['nat', 'pat', 'ipv4', 'routing'],
      376,
      'm10-dhcp-nat-and-pat'
    ),

    (
      'vlan-and-trunking',
      'VLANs & 802.1Q Trunking',
      'VLANs split one physical switch into isolated virtual networks, and 802.1Q trunking carries multiple VLANs over a single cable using small tags.',
      $md$## Quick Answer

A **VLAN** divides one physical switch into separate virtual switches for better security and cleaner traffic. **802.1Q trunking** adds a tiny 4-byte tag to each frame so many VLANs can travel together across one cable between switches.

## Simple Analogy

Think of a highway with painted lanes. Cars in the Staff lane and Guest lane travel over the same concrete road (trunk cable) without crashing into each other, while separate rooms at each exit (access ports) keep everyone sorted.

## Access vs. Trunk Ports

- **Access Port:** Connects one end device (PC, printer) and belongs to **one** VLAN.
- **Trunk Port:** Connects switch-to-switch or switch-to-router and carries **multiple** tagged VLANs.

```text
Switch(config)# vlan 10
Switch(config-vlan)# name Staff
Switch(config)# interface g0/1
Switch(config-if)# switchport mode trunk
```

## In Interviews and Real Jobs

A classic troubleshooting bug is a **VLAN mismatch** or forgetting to allow a new VLAN across a trunk link. When someone asks how to separate Guest Wi-Fi from Accounting without buying two switches, VLANs and 802.1Q trunks are always the answer.$md$,
      array['vlan', 'switching', 'trunking'],
      359,
      'm04-switching-basics-and-cisco-ios'
    ),

    (
      'router-on-a-stick',
      'Inter-VLAN Routing: Router-on-a-Stick',
      'Router-on-a-Stick lets separate VLANs communicate through a single router cable split into virtual subinterfaces—one default gateway per VLAN.',
      $md$## Quick Answer

Devices in different VLANs cannot talk directly at Layer 2. **Router-on-a-Stick** solves this in small and medium offices by connecting one physical router port to a switch trunk and slicing it into virtual **subinterfaces**.

## Simple Analogy

Imagine a single revolving doorway connecting Lobby A and Lobby B. Every visitor passes through that one controlled gate so security can inspect who crosses between rooms.

## Example Cisco Configuration

```text
Router(config)# interface g0/0
Router(config-if)# no shutdown
Router(config)# interface g0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.0
Router(config)# interface g0/0.20
Router(config-subif)# encapsulation dot1Q 20
Router(config-subif)# ip address 192.168.20.1 255.255.255.0
```

## In Interviews and Real Jobs

Interviewers often ask why Router-on-a-Stick slows down on huge campuses: all inter-VLAN traffic shares one physical cable. Large enterprises upgrade to a **Layer 3 core switch with SVIs**, while Router-on-a-Stick remains common and affordable for branch offices and labs.$md$,
      array['vlan', 'routing', 'cisco'],
      214,
      'm05-inter-vlan-and-ipv4-subnetting'
    ),

    (
      'stp-spanning-tree',
      'Spanning Tree Protocol (STP)',
      'STP prevents deadly Ethernet loops by electing a Root Bridge and temporarily blocking backup switch links until a primary cable fails.',
      $md$## Quick Answer

Plugging backup cables between switches adds safety, but it creates circles where broadcast frames spin forever and freeze the network. **STP** detects those circles automatically and puts backup ports in a safe **blocking** state.

## Simple Analogy

Two bridges over a river stay ready in case one closes for repairs. A traffic coordinator puts cones across the backup bridge during normal days so drivers never drive in endless circles, lifting the cones only if the main bridge closes.

## Key STP Terms

- **Root Bridge:** The reference switch elected using the lowest **Bridge ID** (priority + MAC).
- **Root Port:** Each non-root switch's fastest port pointing toward the Root Bridge.
- **Blocking / Alternate Port:** Held ready as a backup until a link drops.

```text
show spanning-tree vlan 10
```

## In Interviews and Real Jobs

Rapid STP (**RSTP**) cuts recovery from 30–50 seconds down to roughly 1–2 seconds. On real networks, setting an intentional low priority on your core switch ensures a tiny closet switch never accidentally becomes the Root Bridge.$md$,
      array['stp', 'switching', 'redundancy'],
      247,
      'm06-advanced-switching-and-redundancy'
    ),

    (
      'ospf-vs-eigrp',
      'OSPF vs EIGRP',
      'OSPF is an open-standard link-state routing protocol used across all vendors, while EIGRP offers fast backup paths and is popular in Cisco networks.',
      $md$## Quick Answer

Both **OSPF** and **EIGRP** teach routers how to reach remote networks automatically. **OSPF** works seamlessly across Cisco, MikroTik, and Juniper gear, making it the default choice for most multi-vendor companies and ISPs.

## Simple Analogy

**OSPF** shares a full city road map so every driver calculates the shortest highway route independently. **EIGRP** acts like a trusted local navigator tracking both a primary road and a ready detour at every corner.

## Comparison Table

| Feature | OSPF | EIGRP |
| --- | --- | --- |
| Type | Link-State | Advanced Distance Vector |
| Vendor Support | Open standard (all vendors) | Primarily Cisco environments |
| Best Path Metric | Cost (based on bandwidth) | Bandwidth + delay |
| Organization | Areas centered on Area 0 | Autonomous System numbers |

```text
show ip ospf neighbor     # Verify adjacencies reach FULL
```

## In Interviews and Real Jobs

Know that OSPF neighbors must match **Area ID**, **subnet mask**, and **Hello/Dead timers** to reach the **FULL** state. Whenever a router from Cisco meets a MikroTik or Linux box, OSPF is usually the bridge that keeps both sides speaking cleanly.$md$,
      array['ospf', 'eigrp', 'routing'],
      329,
      'm08-dynamic-routing-protocols'
    ),

    (
      'bgp-concepts',
      'BGP Basics: How the Internet Routes Traffic',
      'BGP connects independent networks such as ISPs, universities, and cloud providers so traffic can cross the global internet reliably.',
      $md$## Quick Answer

Protocols like OSPF work *inside* one company. **BGP (Border Gateway Protocol)** works *between* completely separate organizations—called **Autonomous Systems (AS)**—making it the routing glue of the global internet.

## Simple Analogy

City street signs (OSPF) guide you inside one town. International treaties and airline alliances (BGP) decide how travelers move safely between different countries.

## Core BGP Ideas

- **AS Number (ASN):** A unique ID assigned to an ISP, cloud provider, or major enterprise.
- **Policy-Based Routing:** Rather than blindly picking the fastest wire, BGP honors business agreements (cost, backup preference, peering rules).
- **AS Path:** Lists every organization a route passed through to prevent global routing loops.

```text
show ip bgp summary
```

## In Interviews and Real Jobs

You do not need deep BGP tuning for an entry-level NOC job, yet interviewers appreciate when you know **eBGP** links different ISPs while **iBGP** shares routes inside the same AS, and that dual-ISP businesses rely on BGP for automatic public IP failover.$md$,
      array['bgp', 'routing', 'isp'],
      221,
      'm08-dynamic-routing-protocols'
    ),

    (
      'acl-wildcard-masks',
      'ACLs & Wildcard Masks',
      'Access Control Lists filter traffic top to bottom using wildcard masks that tell a router which IP bits must match exactly and which to ignore.',
      $md$## Quick Answer

An **ACL** is a numbered checklist telling a router which packets to **permit** or **deny**. Every ACL stops at the first matching line and ends with an invisible **deny all** rule.

## Simple Analogy

Think of a door guard reading a guest list from top to bottom. As soon as your name matches a line, the guard decides immediately—and anyone missing from the list gets turned away at the bottom.

## Wildcard Mask Shortcut

Subtract each number of a normal subnet mask from `255.255.255.255`:

| Subnet Mask | CIDR | Wildcard Mask |
| --- | --- | --- |
| `255.255.255.0` | `/24` | `0.0.0.255` |
| `255.255.255.192` | `/26` | `0.0.0.63` |
| `255.255.255.252` | `/30` | `0.0.0.3` |

```text
access-list 110 permit tcp 192.168.10.0 0.0.0.255 any eq 443
access-list 110 deny ip any any
```

## In Interviews and Real Jobs

Always remember placement: put **Standard ACLs (source IP only)** close to the **destination**, and **Extended ACLs (IP + protocol + port)** close to the **source** so blocked junk does not waste bandwidth across your network.$md$,
      array['acl', 'security', 'firewall'],
      292,
      'm11-access-control-lists'
    ),

    (
      'hsrp-network-redundancy',
      'HSRP & Default Gateway Redundancy',
      'HSRP lets two routers share one virtual default gateway IP so office computers stay online automatically if the primary router fails.',
      $md$## Quick Answer

Most laptops store only **one** default gateway IP. **HSRP (Hot Standby Router Protocol)** teams up two routers behind a shared **virtual IP** so the backup takes over silently if the primary loses power.

## Simple Analogy

A front desk has one published phone number, answered by Desk A. If Desk A goes offline, calls automatically ring Desk B using the exact same number—nobody in the office has to memorize a new extension.

## Active and Standby Roles

- **Active Router:** Handles normal traffic and sends periodic Hello checks.
- **Standby Router:** Listens patiently and assumes the virtual IP if Hellos stop.
- **Priority & Preempt:** Higher priority wins Active status; `preempt` lets the stronger router reclaim leadership after recovery.

```text
RouterA(config-if)# standby 10 ip 192.168.10.1
RouterA(config-if)# standby 10 priority 110
RouterA(config-if)# standby 10 preempt
```

## In Interviews and Real Jobs

Know that HSRP is a **Cisco First Hop Redundancy Protocol (FHRP)**, while **VRRP** is the open-standard equivalent seen on MikroTik and multi-vendor gear. Clients never need manual IP changes during a router failure.$md$,
      array['hsrp', 'redundancy', 'routing'],
      189,
      'm09-advanced-routing-and-vlsm-design'
    ),

    (
      'ssh-vs-telnet',
      'SSH vs Telnet',
      'SSH encrypts remote router logins and commands over port 22, whereas legacy Telnet sends passwords as readable plain text over port 23.',
      $md$## Quick Answer

Both **SSH** and **Telnet** let engineers manage switches, routers, and servers from across the room. Always choose **SSH (TCP port 22)** because it encrypts every character, and disable **Telnet (TCP port 23)** completely.

## Simple Analogy

**Telnet** is writing your bank password on an open postcard anyone along the mail route can read. **SSH** locks that password inside an armored envelope only the destination can open.

## Comparison Table

| Feature | SSH | Telnet |
| --- | --- | --- |
| Default Port | TCP `22` | TCP `23` |
| Encryption | Fully encrypted | None (plain text) |
| Safe for Production | Yes | No |

```text
line vty 0 4
 transport input ssh
 login local
```

## In Interviews and Real Jobs

Disabling Telnet is almost always step one on any security checklist or device-hardening audit. You also use SSH daily inside automation scripts like **Python Netmiko** and when connecting to cloud Linux servers.$md$,
      array['ssh', 'security', 'hardening'],
      253,
      'm14-device-hardening-and-access-control'
    ),

    (
      'firewall-ids-ips',
      'Firewall vs IDS vs IPS',
      'Firewalls enforce traffic rules at borders, IDS watches passively and alerts, and IPS sits inline to actively block suspicious attacks.',
      $md$## Quick Answer

These three security tools play different jobs on the same team: a **Firewall** enforces allowed apps and ports, an **IDS** detects and alerts passively, and an **IPS** steps in immediately to block harmful traffic.

## Simple Analogy

A **Firewall** is the locked door checking IDs. An **IDS** is a security camera that wakes a guard when glass breaks. An **IPS** is an automatic metal gate that slams shut to stop an intruder on the spot.

## Quick Role Breakdown

| Tool | Placement | Primary Action |
| --- | --- | --- |
| Firewall | Border / between zones | Permits or denies by rule/policy |
| IDS (Detection) | Out-of-band (copied traffic) | Sends alerts, never blocks |
| IPS (Prevention) | Inline with live traffic | Drops malicious packets actively |

## In Interviews and Real Jobs

Interviewers often ask which tool slows down traffic if it crashes. The answer is **IPS** (or an inline firewall) because live packets pass directly through it—whereas an IDS reads a mirrored copy so a failure will not cut user internet. Pairing these tools with a **SIEM** log timeline creates solid defense in depth.$md$,
      array['security', 'firewall', 'ids-ips'],
      277,
      'm13-network-security-fundamentals'
    ),

    (
      'mikrotik-pppoe-queues',
      'MikroTik PPPoE & Bandwidth Queues',
      'Local ISPs pair MikroTik PPPoE logins with Simple Queues or PCQ rules to authenticate subscribers and share bandwidth fairly without slowdowns.',
      $md$## Quick Answer

**PPPoE** lets an ISP assign each home router its own username, password, and IP pool. **Bandwidth Queues** then keep heavy downloads from starving everyone else on the line.

## Simple Analogy

Imagine a water utility. **PPPoE** is the meter connecting each house with its own account, while a **Queue** is the flow valve matching the speed package that household pays for.

## Core Commands in RouterOS

```text
# Cap one subnet (upload/download)
/queue simple add name=Guest target=192.168.50.0/24 max-limit=10M/20M

# Create a 20 Mbps PPPoE plan
/ppp profile add name=plan-20m local-address=10.50.0.1 rate-limit=20M/20M
```

When dozens of subscribers share one trunk, **PCQ (Per Connection Queue)** divides available bandwidth equally among whoever is active right now using a single lightweight rule.

## In Interviews and Real Jobs

In MikroTik-based ISP and corporate roles, you will see `max-limit` written as **upload/download**—flipping those two numbers is one of the most common beginner mistakes when customers report slow download speeds.$md$,
      array['mikrotik', 'isp', 'pppoe', 'qos'],
      236,
      'm18-isp-routing-nat-and-pppoe'
    ),

    (
      'aws-vpc-vs-azure-vnet',
      'Cloud Networking: AWS VPC & Azure VNet',
      'An AWS VPC or Azure VNet is simply your own private virtual LAN in the cloud, built with subnets, route tables, NAT gateways, and firewall rules.',
      $md$## Quick Answer

Every cloud networking term maps directly onto the campus concepts you already know. An **AWS VPC** or **Azure VNet** acts like a private office LAN where you decide the IP ranges, subnets, routes, and firewall rules.

## Simple Analogy

Renting a cloud VPC is like leasing an empty office floor inside a secure tower. You do not pull physical cables, yet you still draw rooms (**Subnets**), post door rules (**Security Groups / NSGs**), and hang signs (**Route Tables**).

## Direct Term Mapping

| Campus Networking | AWS | Azure |
| --- | --- | --- |
| Private Office LAN | VPC | VNet |
| VLAN / CIDR Block | Subnet | Subnet |
| Routing Table | Route Table | Route Table |
| Outbound PAT | NAT Gateway | Azure NAT Gateway |
| Device Firewall | Security Group | NSG |

```text
Public Subnet:  0.0.0.0/0 -> Internet Gateway (web apps)
Private Subnet: 0.0.0.0/0 -> NAT Gateway      (databases)
```

## In Interviews and Real Jobs

Cloud roles frequently test whether you keep databases inside **private subnets** with no public IP and link headquarters back to the cloud using an encrypted **Site-to-Site VPN**. Strong IPv4 subnetting makes every cloud architecture clean from day one.$md$,
      array['cloud', 'aws', 'azure', 'vpc'],
      305,
      'm23-cloud-networking'
    )
) as v(slug, title, summary, content_markdown, tags, read_count, lesson_slug)
where s.slug = 'networking'
on conflict (slug) do update set
  sector_id = excluded.sector_id,
  title = excluded.title,
  summary = excluded.summary,
  content_markdown = excluded.content_markdown,
  tags = excluded.tags,
  read_count = excluded.read_count,
  related_lesson_id = excluded.related_lesson_id;

commit;
